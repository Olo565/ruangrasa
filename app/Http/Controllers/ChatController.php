<?php

namespace App\Http\Controllers;

use App\Exceptions\AiNotConfiguredException;
use App\Exceptions\AiServiceException;
use App\Models\ChatSession;
use App\Services\GeminiService;
use App\Support\CrisisDetector;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class ChatController extends Controller
{
    public function __construct(private GeminiService $gemini)
    {
    }

    public function index(Request $request)
    {
        $user = $request->user();

        return view('chat.index', [
            'sessions' => $user->chatSessions()->orderByDesc('last_message_at')->orderByDesc('id')->limit(30)->get(),
            'setting' => $user->setting(),
            'aiReady' => $this->gemini->isConfigured(),
            'aiProviders' => $this->gemini->providerNames(),
        ]);
    }

    /** Mulai percakapan baru yang riwayatnya disimpan. */
    public function store(Request $request)
    {
        $session = $request->user()->chatSessions()->create(['last_message_at' => now()]);

        return redirect()->route('chat.show', $session->id);
    }

    public function show(Request $request, int $id)
    {
        $session = $request->user()->chatSessions()->findOrFail($id);
        $messages = $session->messages()->get()
            ->map(fn ($m) => ['role' => $m->role, 'content' => $m->content])
            ->all();

        return $this->conversation($request, $messages, $session->displayTitle(), route('chat.send', $session->id), $session);
    }

    /** Percakapan sementara: tidak ditulis ke database, hanya disimpan di sesi peramban sampai dihapus/logout. */
    public function temporary(Request $request)
    {
        return $this->conversation(
            $request,
            $request->session()->get('temp_chat', []),
            'Cerita sementara',
            route('chat.temporary.send'),
            null
        );
    }

    public function send(Request $request, int $id)
    {
        $session = $request->user()->chatSessions()->findOrFail($id);

        return $this->deliver($request, $session);
    }

    public function sendTemporary(Request $request)
    {
        return $this->deliver($request, null);
    }

    public function resetTemporary(Request $request)
    {
        $request->session()->forget('temp_chat');

        return redirect()->route('chat.index')->with('status', 'Percakapan sementara telah dilepaskan.');
    }

    public function destroy(Request $request, int $id)
    {
        $request->user()->chatSessions()->findOrFail($id)->delete();

        return redirect()->route('chat.index')->with('status', 'Percakapan ini telah dilepaskan.');
    }

    public function consent(Request $request)
    {
        $request->user()->setting()->update(['ai_consent' => true, 'ai_consent_at' => now()]);

        return redirect()->back()->with('status', 'Terima kasih. Kamu bisa mencabut persetujuan kapan saja di Pengaturan.');
    }

    private function conversation(Request $request, array $messages, string $title, string $sendUrl, ?ChatSession $session)
    {
        return view('chat.conversation', [
            'messages' => $messages,
            'title' => $title,
            'sendUrl' => $sendUrl,
            'session' => $session,
            'temporary' => $session === null,
            'setting' => $request->user()->setting(),
            'aiReady' => $this->gemini->isConfigured(),
            'aiProviders' => $this->gemini->providerNames(),
        ]);
    }

    private function deliver(Request $request, ?ChatSession $session): JsonResponse|RedirectResponse
    {
        $data = $request->validate([
            'message' => ['required', 'string', 'max:'.config('ruangrasa.chat.max_message_length')],
        ]);

        $text = trim($data['message']);
        $history = $session
            ? $session->messages()->reorder('id', 'desc')->limit((int) config('ruangrasa.chat.history_limit', 20))->get()
                ->reverse()->map(fn ($m) => ['role' => $m->role, 'content' => $m->content])->values()->all()
            : $request->session()->get('temp_chat', []);
        $riskLevel = CrisisDetector::assessConversation($history, $text);
        $crisis = $riskLevel !== CrisisDetector::NONE;
        $consented = (bool) $request->user()->setting()->ai_consent;

        // Pada sinyal keadaan darurat, berikan dukungan dasar tanpa mengirim pesan ke model.
        // Jika pengguna belum menyetujui pemrosesan AI, respons lokal ini tidak disimpan.
        if ($riskLevel === CrisisDetector::IMMINENT) {
            $reply = CrisisDetector::immediateResponse($text);

            if ($consented) {
                $this->storeExchange($request, $session, $history, $text, $reply);
            }

            return $this->success($request, $reply, $riskLevel, ! $consented);
        }

        if (! $consented) {
            if ($riskLevel === CrisisDetector::UNCLEAR || $riskLevel === CrisisDetector::IDEATION) {
                // Pertanyaan keselamatan lokal tidak dikirim ke provider dan tidak disimpan.
                return $this->success($request, \App\Support\EmpathyFallback::fallback($text, $riskLevel), $riskLevel, true);
            }

            return $this->fail($request, 'Setujui dulu pemrosesan oleh layanan AI eksternal sebelum bercerita.', 403, $riskLevel);
        }

        try {
            $reply = $this->gemini->reply($history, $text, $riskLevel, app()->getLocale());
        } catch (AiNotConfiguredException) {
            return $this->fail($request, 'Fitur AI belum dikonfigurasi, jadi aku belum bisa membalas. Pemilik aplikasi perlu memeriksa pengaturan layanan AI.', 503, $riskLevel);
        } catch (AiServiceException $e) {
            return $this->fail($request, $e->getMessage(), 502, $riskLevel);
        }

        $this->storeExchange($request, $session, $history, $text, $reply);

        return $this->success($request, $reply, $riskLevel);
    }

    private function storeExchange(Request $request, ?ChatSession $session, array $history, string $text, string $reply): void
    {
        if ($session) {
            DB::transaction(function () use ($session, $text, $reply): void {
                $session->messages()->create(['role' => 'user', 'content' => $text]);
                $session->messages()->create(['role' => 'assistant', 'content' => $reply]);
                $session->update([
                    'last_message_at' => now(),
                    'title' => filled($session->title) ? $session->title : mb_substr((string) preg_replace('/\s+/u', ' ', $text), 0, 40),
                ]);
            });
        } else {
            $history[] = ['role' => 'user', 'content' => $text];
            $history[] = ['role' => 'assistant', 'content' => $reply];
            $request->session()->put('temp_chat', array_slice($history, -40));
        }
    }

    private function success(Request $request, string $reply, string $riskLevel, bool $flashReply = false): JsonResponse|RedirectResponse
    {
        if ($request->expectsJson()) {
            return response()->json([
                'reply' => $reply,
                'crisis' => $riskLevel !== CrisisDetector::NONE,
                'risk_level' => $riskLevel,
            ]);
        }

        $redirect = redirect()->back()->with('crisis', $riskLevel !== CrisisDetector::NONE);

        return $flashReply ? $redirect->with('crisis_reply', $reply) : $redirect;
    }

    private function fail(Request $request, string $message, int $status, string $riskLevel): JsonResponse|RedirectResponse
    {
        if ($request->expectsJson()) {
            return response()->json([
                'error' => $message,
                'crisis' => $riskLevel !== CrisisDetector::NONE,
                'risk_level' => $riskLevel,
            ], $status);
        }

        return redirect()->back()->withInput()->with('chat_error', $message)
            ->with('crisis', $riskLevel !== CrisisDetector::NONE)
            ->with('risk_level', $riskLevel);
    }
}
