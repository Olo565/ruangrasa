<?php

namespace App\Http\Controllers;

use App\Models\Review;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class ReviewController extends Controller
{
    private const REPORT_REASONS = [
        'spam',
        'harassment',
        'inappropriate',
        'personal_information',
        'irrelevant',
        'other',
    ];

    public function index(Request $request)
    {
        $published = Review::query()->where('status', Review::STATUS_PUBLISHED);
        $count = (clone $published)->count();
        $average = (float) ((clone $published)->avg('rating') ?? 0);
        $distribution = array_fill_keys(range(1, 5), 0);

        foreach ((clone $published)->selectRaw('rating, COUNT(*) as aggregate')->groupBy('rating')->get() as $row) {
            $distribution[(int) $row->rating] = (int) $row->aggregate;
        }

        $sort = $request->query('sort', 'latest');
        if (! in_array($sort, ['latest', 'highest', 'lowest', 'popular'], true)) {
            $sort = 'latest';
        }

        $reviews = Review::query()
            ->where('status', Review::STATUS_PUBLISHED)
            ->with(['reply'])
            ->withCount('likes')
            ->when($request->user(), fn (Builder $query, $user) => $query->withExists([
                'likes as liked_by_current_user' => fn (Builder $likes) => $likes->where('user_id', $user->id),
            ]))
            ->when($sort === 'highest', fn (Builder $query) => $query->orderByDesc('rating')->orderByDesc('created_at'))
            ->when($sort === 'lowest', fn (Builder $query) => $query->orderBy('rating')->orderByDesc('created_at'))
            ->when($sort === 'popular', fn (Builder $query) => $query->orderByDesc('likes_count')->orderByDesc('created_at'))
            ->when($sort === 'latest', fn (Builder $query) => $query->orderByDesc('created_at'))
            ->orderByDesc('id')
            ->paginate(10)
            ->withQueryString();

        return view('reviews.index', [
            'average' => $average,
            'count' => $count,
            'distribution' => $distribution,
            'reviews' => $reviews,
            'sort' => $sort,
            'userReview' => $request->user()?->review,
        ]);
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'rating' => ['required', 'integer', 'between:1,5'],
            'review' => ['required', 'string', 'min:5', 'max:1500'],
        ]);

        DB::transaction(function () use ($request, $data): void {
            $user = $request->user()->newQuery()->whereKey($request->user()->id)->lockForUpdate()->firstOrFail();
            $review = $user->review()->first();

            if ($review) {
                $review->update($data);
            } else {
                $user->review()->create($data + ['status' => Review::STATUS_PUBLISHED]);
            }
        });

        return redirect()->route('reviews.index')->with('status', 'Ulasanmu berhasil disimpan.');
    }

    public function destroy(Request $request)
    {
        $review = $request->user()->review()->firstOrFail();
        $review->delete();

        return redirect()->route('reviews.index')->with('status', 'Ulasanmu berhasil dihapus.');
    }

    public function like(Request $request, Review $review)
    {
        abort_unless($review->status === Review::STATUS_PUBLISHED, 404);
        abort_if($review->user_id === $request->user()->id, 403);

        DB::table('review_likes')->insertOrIgnore([
            'review_id' => $review->id,
            'user_id' => $request->user()->id,
            'created_at' => now(),
        ]);

        return $this->likeResponse($request, $review, 'Suka ditambahkan.');
    }

    public function unlike(Request $request, Review $review)
    {
        DB::table('review_likes')
            ->where('review_id', $review->id)
            ->where('user_id', $request->user()->id)
            ->delete();

        return $this->likeResponse($request, $review, 'Suka dibatalkan.');
    }

    public function report(Request $request, Review $review)
    {
        abort_unless($review->status === Review::STATUS_PUBLISHED, 404);
        abort_if($review->user_id === $request->user()->id, 403);

        $data = $request->validate([
            'reason' => ['required', 'string', 'in:'.implode(',', self::REPORT_REASONS)],
            'description' => ['nullable', 'string', 'max:1000'],
        ]);

        $created = DB::table('review_reports')->insertOrIgnore([
            'review_id' => $review->id,
            'reporter_id' => $request->user()->id,
            'reason' => $data['reason'],
            'description' => $data['description'] ?? null,
            'status' => 'pending',
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        return redirect()->route('reviews.index')->with(
            'status',
            $created === 1
                ? 'Terima kasih. Laporanmu telah dikirim kepada pengelola.'
                : 'Kamu sudah pernah mengirim laporan untuk ulasan ini.'
        );
    }

    private function likeResponse(Request $request, Review $review, string $message)
    {
        if ($request->expectsJson()) {
            return response()->json([
                'liked' => DB::table('review_likes')
                    ->where('review_id', $review->id)
                    ->where('user_id', $request->user()->id)
                    ->exists(),
                'likes_count' => DB::table('review_likes')->where('review_id', $review->id)->count(),
            ]);
        }

        return redirect()->route('reviews.index')->with('status', $message);
    }
}
