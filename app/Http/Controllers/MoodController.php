<?php

namespace App\Http\Controllers;

use App\Enums\Mood;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class MoodController extends Controller
{
    public function index(Request $request)
    {
        return view('mood.index', [
            'entries' => $request->user()->moodEntries()->newestFirst()->paginate(10),
        ]);
    }

    public function store(Request $request)
    {
        $data = $request->validate($this->rules());

        $request->user()->moodEntries()->create([
            'mood' => $data['mood'],
            'intensity' => $data['intensity'] ?? null,
            'note' => $data['note'] ?? null,
            'entry_date' => $data['entry_date'] ?? now()->toDateString(),
        ]);

        return redirect()->back()->with('status', 'Rasa yang kamu catat telah tersimpan. Terima kasih sudah meluangkan waktu untuk dirimu.');
    }

    public function edit(Request $request, int $id)
    {
        return view('mood.edit', ['entry' => $request->user()->moodEntries()->findOrFail($id)]);
    }

    public function update(Request $request, int $id)
    {
        $entry = $request->user()->moodEntries()->findOrFail($id);
        $data = $request->validate($this->rules());

        $entry->update([
            'mood' => $data['mood'],
            'intensity' => $data['intensity'] ?? null,
            'note' => $data['note'] ?? null,
            'entry_date' => $data['entry_date'] ?? $entry->entry_date->toDateString(),
        ]);

        return redirect()->route('history', ['tab' => 'perasaan'])->with('status', 'Catatan perasaan diperbarui.');
    }

    public function destroy(Request $request, int $id)
    {
        $request->user()->moodEntries()->findOrFail($id)->delete();

        return redirect()->route('history', ['tab' => 'perasaan'])->with('status', 'Catatan perasaan dihapus.');
    }

    private function rules(): array
    {
        return [
            'mood' => ['required', Rule::enum(Mood::class)],
            'intensity' => ['nullable', 'integer', 'between:1,5'],
            'note' => ['nullable', 'string', 'max:'.config('ruangrasa.mood.max_note_length')],
            'entry_date' => ['nullable', 'date', 'before_or_equal:today'],
        ];
    }
}
