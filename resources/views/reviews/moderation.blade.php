@extends('layouts.app')
@section('title', 'Moderasi ulasan')
@section('content')
<div class="rr-reviews">
    <a class="rr-review-back" href="{{ route('reviews.index') }}"><i class="bi bi-arrow-left" aria-hidden="true"></i> Kembali ke Rating &amp; Ulasan</a>
    <header class="rr-page-heading rr-review-heading">
        <div>
            <span class="rr-eyebrow">Khusus moderator</span>
            <h1 class="rr-h h2 mb-2">Moderasi ulasan</h1>
            <p class="text-muted mb-0">Tinjau laporan dan kelola konten. Kritik negatif yang wajar bukan alasan untuk menyembunyikan ulasan.</p>
        </div>
    </header>

    <section aria-labelledby="reports-title">
        <h2 class="rr-h h4 mb-3" id="reports-title">Laporan pengguna</h2>
        @forelse ($reports as $report)
            <article class="rr-panel rr-moderation-card mb-3">
                <div class="rr-moderation-report-heading">
                    <div>
                        <strong>Laporan #{{ $report->id }} · Ulasan #{{ $report->review_id }}</strong>
                        <span class="rr-badge">{{ ['pending' => 'Menunggu', 'reviewed' => 'Ditinjau', 'dismissed' => 'Ditolak', 'resolved' => 'Selesai'][$report->status] }}</span>
                        <p class="small text-muted mb-1">{{ ['spam' => 'Spam', 'harassment' => 'Pelecehan atau penghinaan', 'inappropriate' => 'Konten tidak pantas', 'personal_information' => 'Informasi pribadi', 'irrelevant' => 'Konten tidak relevan', 'other' => 'Lainnya'][$report->reason] }} · {{ $report->created_at->translatedFormat('d M Y H:i') }}</p>
                        @if ($report->description)
                            <p class="mb-2">{{ $report->description }}</p>
                        @endif
                    </div>
                </div>
                <p class="rr-moderation-quoted-review mb-3">{{ $report->review->review }}</p>
                <form method="POST" action="{{ route('reviews.moderation.report.update', $report) }}" class="rr-moderation-inline-form">
                    @csrf
                    @method('PATCH')
                    <label class="form-label mb-0" for="report-status-{{ $report->id }}">Status laporan</label>
                    <select class="form-select form-select-sm" id="report-status-{{ $report->id }}" name="status">
                        @foreach (['pending' => 'Menunggu', 'reviewed' => 'Ditinjau', 'dismissed' => 'Ditolak', 'resolved' => 'Selesai'] as $value => $label)
                            <option value="{{ $value }}" @selected($report->status === $value)>{{ $label }}</option>
                        @endforeach
                    </select>
                    <button class="btn btn-outline-primary btn-sm" type="submit">Simpan status</button>
                </form>
            </article>
        @empty
            <div class="rr-panel rr-review-empty mb-4"><p class="text-muted mb-0">Belum ada laporan pengguna.</p></div>
        @endforelse
        @if ($reports->hasPages())
            <div class="mb-4">{{ $reports->links() }}</div>
        @endif
    </section>

    <section class="mt-4" aria-labelledby="manage-reviews-title">
        <h2 class="rr-h h4 mb-3" id="manage-reviews-title">Kelola ulasan</h2>
        @forelse ($reviews as $review)
            <article class="rr-panel rr-moderation-card mb-3" id="moderate-review-{{ $review->id }}">
                <div class="rr-moderation-report-heading">
                    <div>
                        <strong>Ulasan #{{ $review->id }}</strong>
                        <span class="rr-badge">{{ $review->status === 'published' ? 'Terbit' : 'Disembunyikan' }}</span>
                        <span class="small text-muted">{{ $review->rating }}/5 · {{ $review->reports_count }} laporan</span>
                    </div>
                    <div class="d-flex flex-wrap gap-2">
                        <form method="POST" action="{{ route('reviews.moderation.review.status', $review) }}">
                            @csrf
                            @method('PATCH')
                            <input type="hidden" name="status" value="{{ $review->status === 'published' ? 'hidden' : 'published' }}">
                            <button class="btn btn-outline-primary btn-sm" type="submit">{{ $review->status === 'published' ? 'Sembunyikan' : 'Tampilkan kembali' }}</button>
                        </form>
                        <form method="POST" action="{{ route('reviews.moderation.review.destroy', $review) }}" data-confirm="Hapus ulasan ini beserta suka, laporan, dan balasannya secara permanen?">
                            @csrf
                            @method('DELETE')
                            <button class="btn btn-outline-danger btn-sm" type="submit">Hapus</button>
                        </form>
                    </div>
                </div>
                <p class="rr-moderation-quoted-review">{{ $review->review }}</p>
                @if ($review->reply && $review->reply->admin_id !== auth()->id())
                    <aside class="rr-review-reply mb-3"><strong>Balasan moderator lain</strong><p class="mb-0">{{ $review->reply->reply }}</p></aside>
                @else
                    <form method="POST" action="{{ route('reviews.moderation.reply.save', $review) }}">
                        @csrf
                        @method('PUT')
                        <label class="form-label" for="reply-{{ $review->id }}">Balasan resmi Developer RuangRasa</label>
                        <textarea class="form-control" id="reply-{{ $review->id }}" name="reply" rows="3" maxlength="1500" required>{{ old('reply', $review->reply?->reply) }}</textarea>
                        @error('reply')<div class="text-danger small mt-1">{{ $message }}</div>@enderror
                        <button class="btn btn-primary btn-sm mt-2" type="submit">{{ $review->reply ? 'Simpan perubahan balasan' : 'Kirim balasan' }}</button>
                    </form>
                    @if ($review->reply)
                        <form method="POST" action="{{ route('reviews.moderation.reply.destroy', $review) }}" class="mt-2" data-confirm="Hapus balasan resmi ini?">
                            @csrf
                            @method('DELETE')
                            <button class="btn btn-outline-danger btn-sm" type="submit">Hapus balasan</button>
                        </form>
                    @endif
                @endif
            </article>
        @empty
            <div class="rr-panel rr-review-empty"><p class="text-muted mb-0">Belum ada ulasan untuk dikelola.</p></div>
        @endforelse
        @if ($reviews->hasPages())
            <div class="mt-4">{{ $reviews->links() }}</div>
        @endif
    </section>
</div>
@endsection
