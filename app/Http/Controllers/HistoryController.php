<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;

class HistoryController extends Controller
{
    public function index(Request $request)
    {
        $user = $request->user();
        $tab = in_array($request->query('tab'), ['perasaan', 'jurnal', 'curhat'], true) ? $request->query('tab') : 'perasaan';

        $date = null;
        $raw = $request->query('tanggal');
        if (is_string($raw) && preg_match('/^(\d{4})-(\d{2})-(\d{2})$/', $raw, $m) === 1 && checkdate((int) $m[2], (int) $m[3], (int) $m[1])) {
            $date = $raw;
        }

        $items = match ($tab) {
            'jurnal' => $user->journalEntries()->when($date, fn ($q) => $q->whereDate('entry_date', $date))->newestFirst()->paginate(15),
            'curhat' => $user->chatSessions()->orderByDesc('last_message_at')->orderByDesc('id')->paginate(15),
            default => $user->moodEntries()->when($date, fn ($q) => $q->whereDate('entry_date', $date))->newestFirst()->paginate(15),
        };

        return view('history.index', [
            'tab' => $tab,
            'date' => $date,
            'items' => $items->withQueryString(),
        ]);
    }
}
