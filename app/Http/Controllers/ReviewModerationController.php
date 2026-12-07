<?php

namespace App\Http\Controllers;

use App\Models\Review;
use App\Models\ReviewReport;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class ReviewModerationController extends Controller
{
    public function index()
    {
        return view('reviews.moderation', [
            'reports' => ReviewReport::query()
                ->with(['review.reply'])
                ->latest()
                ->paginate(10, ['*'], 'reports_page'),
            'reviews' => Review::query()
                ->with('reply')
                ->withCount('reports')
                ->latest()
                ->paginate(10, ['*'], 'reviews_page'),
        ]);
    }

    public function saveReply(Request $request, Review $review)
    {
        $data = $request->validate([
            'reply' => ['required', 'string', 'min:2', 'max:1500'],
        ]);

        DB::transaction(function () use ($request, $review, $data): void {
            $lockedReview = Review::query()->whereKey($review->id)->lockForUpdate()->firstOrFail();
            $reply = $lockedReview->reply()->first();

            if ($reply && $reply->admin_id !== $request->user()->id) {
                abort(403);
            }

            if ($reply) {
                $reply->update($data);
            } else {
                $lockedReview->reply()->create($data + ['admin_id' => $request->user()->id]);
            }
        });

        return back()->with('status', 'Balasan resmi berhasil disimpan.');
    }

    public function destroyReply(Request $request, Review $review)
    {
        $reply = $review->reply()->firstOrFail();
        abort_unless($reply->admin_id === $request->user()->id, 403);
        $reply->delete();

        return back()->with('status', 'Balasan resmi berhasil dihapus.');
    }

    public function setReviewStatus(Request $request, Review $review)
    {
        $data = $request->validate([
            'status' => ['required', 'in:published,hidden'],
        ]);

        $review->update($data);

        return back()->with('status', $data['status'] === Review::STATUS_HIDDEN
            ? 'Ulasan disembunyikan dari halaman publik.'
            : 'Ulasan ditampilkan kembali.');
    }

    public function destroyReview(Review $review)
    {
        $review->delete();

        return back()->with('status', 'Ulasan dan data terkait berhasil dihapus.');
    }

    public function updateReport(Request $request, ReviewReport $report)
    {
        $data = $request->validate([
            'status' => ['required', 'in:pending,reviewed,dismissed,resolved'],
        ]);

        $report->update($data);

        return back()->with('status', 'Status laporan diperbarui.');
    }
}
