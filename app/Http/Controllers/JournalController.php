<?php

namespace App\Http\Controllers;

use App\Enums\Mood;
use App\Models\JournalEntry;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class JournalController extends Controller
{
    public function index(Request $request)
    {
        $filter = $request->validate(['mood' => ['nullable', Rule::enum(Mood::class)]]);

        $entries = $request->user()->journalEntries()
            ->when($filter['mood'] ?? null, fn ($q, $mood) => $q->where('mood', $mood))
            ->newestFirst()
            ->paginate(10)
            ->withQueryString();

        return view('journal.index', ['entries' => $entries, 'activeMood' => $filter['mood'] ?? null]);
    }

    public function create(Request $request)
    {
        $prompt = $request->query('prompt', '');
        $prompt = is_string($prompt)
            ? mb_substr(trim($prompt), 0, (int) config('ruangrasa.journal.max_length'))
            : '';

        return view('journal.form', ['entry' => new JournalEntry([
            'entry_date' => now()->toDateString(),
            'body' => $prompt,
        ])]);
    }

    public function store(Request $request)
    {
        $data = $request->validate($this->rules());

        $entry = $request->user()->journalEntries()->create([
            'title' => $data['title'] ?? null,
            'body' => $data['body'],
            'mood' => $data['mood'] ?? null,
            'entry_date' => $data['entry_date'] ?? now()->toDateString(),
        ]);

        return redirect()->route('journal.show', $entry->id)->with('status', 'Ceritamu telah tersimpan dengan baik.');
    }

    public function show(Request $request, int $id)
    {
        return view('journal.show', ['entry' => $request->user()->journalEntries()->findOrFail($id)]);
    }

    public function edit(Request $request, int $id)
    {
        return view('journal.form', ['entry' => $request->user()->journalEntries()->findOrFail($id)]);
    }

    public function update(Request $request, int $id)
    {
        $entry = $request->user()->journalEntries()->findOrFail($id);
        $data = $request->validate($this->rules());

        $entry->update([
            'title' => $data['title'] ?? null,
            'body' => $data['body'],
            'mood' => $data['mood'] ?? null,
            'entry_date' => $data['entry_date'] ?? $entry->entry_date->toDateString(),
        ]);

        return redirect()->route('journal.show', $entry->id)->with('status', 'Perubahanmu telah tersimpan.');
    }

    public function destroy(Request $request, int $id)
    {
        $request->user()->journalEntries()->findOrFail($id)->delete();

        return redirect()->route('journal.index')->with('status', 'Cerita ini telah dilepaskan dari jurnalmu.');
    }

    private function rules(): array
    {
        return [
            'title' => ['nullable', 'string', 'max:120'],
            'body' => ['required', 'string', 'max:'.config('ruangrasa.journal.max_length')],
            'mood' => ['nullable', Rule::enum(Mood::class)],
            'entry_date' => ['nullable', 'date', 'before_or_equal:today'],
        ];
    }
}
