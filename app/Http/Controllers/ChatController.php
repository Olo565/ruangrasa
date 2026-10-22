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

        return redirect()->route('chat.index')->with('status', 'Percakapan sementara dihapus.');
    }

    public function destroy(Request $request, int $id)
    {
        $request->user()->chatSessions()->findOrFail($id)->delete();

        return redirect()->route('chat.index')->with('status', 'Percakapan dihapus.');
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
        ]);
    }

    private function deliver(Request $request, ?ChatSession $session): JsonResponse|RedirectResponse
    {
        $data = $request->validate([
            'message' => ['required', 'string', 'max:'.config('ruangrasa.chat.max_message_length')],
        ]);

        $text = trim($data['message']);
        $crisis = CrisisDetector::detect($text);

        if (! $request->user()->setting()->ai_consent) {
            return $this->fail($request, 'Setujui dulu pemrosesan oleh layanan AI eksternal sebelum bercerita.', 403, $crisis);
        }

        $history = $session
            ? $session->messages()->get()->map(fn ($m) => ['role' => $m->role, 'content' => $m->content])->all()
            : $request->session()->get('temp_chat', []);

        try {
            $reply = $this->gemini->reply($history, $text, $crisis);
        } catch (AiNotConfiguredException) {
            return $this->fail($request, 'Fitur AI belum dikonfigurasi, jadi aku belum bisa membalas. Pemilik aplikasi perlu mengisi GEMINI_API_KEY di file .env.', 503, $crisis);
        } catch (AiServiceException $e) {
            return $this->fail($request, $e->getMessage(), 502, $crisis);
        }

        // Simpan pasangan pesan hanya setelah balasan berhasil, dalam satu transaksi.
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

        if ($request->expectsJson()) {
            return response()->json(['reply' => $reply, 'crisis' => $crisis]);
        }

        return redirect()->back()->with('crisis', $crisis);
    }

    private function fail(Request $request, string $message, int $status, bool $crisis): JsonResponse|RedirectResponse
    {
        if ($request->expectsJson()) {
            return response()->json(['error' => $message, 'crisis' => $crisis], $status);
        }

        return redirect()->back()->withInput()->with('chat_error', $message)->with('crisis', $crisis);
    }
}
