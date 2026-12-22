<?php

namespace App\Http\Controllers;

use App\Models\SelfTest;
use App\Models\SelfTestResult;
use App\Services\ExplorationService;
use App\Support\SelfTestCatalog;
use Illuminate\Http\Request;

class SelfTestController extends Controller
{
    public function show(Request $request, string $slug, ExplorationService $service)
    {
        $testDef = SelfTestCatalog::find($slug);
        abort_if($testDef === null, 404);

        return redirect()->route('kenali-dirimu.index')->with('status', 'Tes lama sedang ditinjau dan belum tersedia untuk pengerjaan. Riwayat hasil tersimpan tetap dapat dilihat.');

        $service->ensureCatalogSynced();
        $user = $request->user();
        $history = $user->selfTestResults()
            ->where('test_slug', $slug)
            ->orderByDesc('completed_at')
            ->limit(10)
            ->get();

        return view('exploration.tests.show', [
            'test' => $testDef,
            'history' => $history,
        ]);
    }

    public function submit(Request $request, string $slug, ExplorationService $service)
    {
        $testDef = SelfTestCatalog::find($slug);
        abort_if($testDef === null, 404);

        return redirect()->route('kenali-dirimu.index')->with('status', 'Tes lama sedang ditinjau dan belum tersedia untuk pengerjaan.');

        $service->ensureCatalogSynced();
        $questions = $testDef['questions'];

        $rules = [
            'answers' => ['required', 'array', 'size:'.count($questions)],
            'duration_seconds' => ['nullable', 'integer', 'min:0', 'max:7200'],
        ];
        foreach ($questions as $idx => $q) {
            $allowed = array_map('intval', array_column($q['options'], 'value'));
            $rules['answers.'.$idx] = ['required', 'integer', 'in:'.implode(',', $allowed)];
        }

        $validated = $request->validate($rules, [
            'answers.required' => 'Mohon jawab semua pertanyaan sebelum melihat hasil.',
            'answers.size' => 'Pastikan semua pertanyaan sudah dijawab.',
            'answers.*.required' => 'Ada pertanyaan yang belum dijawab.',
        ]);

        $answers = [];
        foreach ($questions as $idx => $q) {
            $answers[$idx] = (int) $validated['answers'][$idx];
        }

        $scored = $service->scoreTest($testDef, $answers);
        $interpretation = $scored['interpretation'];
        $testModel = SelfTest::where('slug', $slug)->firstOrFail();

        /** @var SelfTestResult $result */
        $result = $request->user()->selfTestResults()->create([
            'self_test_id' => $testModel->id,
            'test_slug' => $slug,
            'total_score' => $scored['total_score'],
            'max_score' => $scored['max_score'],
            'level_key' => $interpretation['level_key'],
            'level_label' => $interpretation['level_label'],
            'answers_encrypted' => json_encode($answers, JSON_UNESCAPED_UNICODE),
            'breakdown_json' => $scored['breakdown'],
            'duration_seconds' => isset($validated['duration_seconds']) ? (int) $validated['duration_seconds'] : null,
            'completed_at' => now(),
        ]);

        $unlocked = $service->evaluateAchievements($request->user());
        $flash = 'Hasil tes refleksimu telah disimpan ke riwayat pribadimu.';
        if (count($unlocked) > 0) {
            $flash .= ' Lencana baru terbuka: '.collect($unlocked)->pluck('title')->implode(', ').'!';
        }

        return redirect()
            ->route('exploration.tests.result', [$slug, $result->id])
            ->with('status', $flash);
    }

    public function result(Request $request, string $slug, int $resultId, ExplorationService $service)
    {
        $testDef = SelfTestCatalog::find($slug);
        abort_if($testDef === null, 404);

        $service->ensureCatalogSynced();
        $result = $request->user()->selfTestResults()
            ->where('test_slug', $slug)
            ->findOrFail($resultId);

        $interpretation = ($testDef['interpret'])($result->total_score, $result->breakdown_json ?? []);

        $history = $request->user()->selfTestResults()
            ->where('test_slug', $slug)
            ->orderByDesc('completed_at')
            ->limit(10)
            ->get();

        return view('exploration.tests.result', [
            'test' => $testDef,
            'result' => $result,
            'interpretation' => $interpretation,
            'history' => $history,
        ]);
    }
}
