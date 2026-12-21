<?php

namespace Tests\Feature;

use App\Models\Review;
use App\Models\ReviewReport;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ReviewsTest extends TestCase
{
    use RefreshDatabase;

    private function actingAsFreshSession(User $user): static
    {
        $this->flushSession();

        return $this->actingAs($user);
    }

    public function test_reviews_are_public_anonymous_and_linked_from_help(): void
    {
        $author = User::factory()->create(['name' => 'Nama Asli Privat']);
        Review::create([
            'user_id' => $author->id,
            'rating' => 5,
            'review' => 'Pengalaman yang menyenangkan.',
            'status' => Review::STATUS_PUBLISHED,
        ]);

        $this->get(route('help'))->assertOk()->assertSee(route('reviews.index'));
        $this->get(route('reviews.index'))
            ->assertOk()
            ->assertSee('Pengalaman yang menyenangkan.')
            ->assertSee('Teman RuangRasa')
            ->assertDontSee('Nama Asli Privat')
            ->assertSee('<title>Rating dan Ulasan RuangRasa: Suara Komunitas</title>', false)
            ->assertDontSee('AggregateRating')
            ->assertSee('rel="canonical"', false)
            ->assertHeaderMissing('X-Robots-Tag');
    }

    public function test_guest_cannot_review_and_verified_user_can_create_edit_and_delete_their_review(): void
    {
        $this->post(route('reviews.store'), ['rating' => 5, 'review' => 'Ulasan dari tamu.'])
            ->assertRedirect(route('login'));
        $this->assertDatabaseCount('reviews', 0);

        $user = User::factory()->create();
        $this->actingAsFreshSession($user)->post(route('reviews.store'), [
            'rating' => 4,
            'review' => 'Aplikasi ini terasa menenangkan.',
            'user_id' => User::factory()->create()->id,
            'status' => 'hidden',
        ])->assertRedirect(route('reviews.index'));

        $this->assertDatabaseHas('reviews', [
            'user_id' => $user->id,
            'rating' => 4,
            'review' => 'Aplikasi ini terasa menenangkan.',
            'status' => Review::STATUS_PUBLISHED,
        ]);

        $this->post(route('reviews.store'), [
            'rating' => 3,
            'review' => 'Saya memperbarui pengalaman.',
        ])->assertRedirect(route('reviews.index'));
        $this->assertDatabaseCount('reviews', 1);
        $this->assertDatabaseHas('reviews', [
            'user_id' => $user->id,
            'rating' => 3,
            'review' => 'Saya memperbarui pengalaman.',
        ]);
        $this->actingAsFreshSession($user)->get(route('reviews.index'))
            ->assertOk()
            ->assertSee('Perbarui ulasanmu')
            ->assertDontSee($user->email);

        $this->delete(route('reviews.destroy'))->assertRedirect(route('reviews.index'));
        $this->assertDatabaseCount('reviews', 0);
    }

    public function test_review_submission_requires_verified_email_and_valid_content(): void
    {
        $user = User::factory()->unverified()->create();
        $this->actingAsFreshSession($user)->post(route('reviews.store'), [
            'rating' => 4,
            'review' => 'Ulasan yang cukup panjang.',
        ])->assertRedirect(route('verification.notice'));

        $verified = User::factory()->create();
        $this->actingAsFreshSession($verified)->post(route('reviews.store'), ['rating' => 6, 'review' => 'ok'])
            ->assertSessionHasErrors(['rating', 'review']);
        $this->assertDatabaseCount('reviews', 0);
    }

    public function test_user_cannot_edit_or_delete_another_users_review(): void
    {
        $owner = User::factory()->create();
        $review = Review::create([
            'user_id' => $owner->id,
            'rating' => 3,
            'review' => 'Pengalaman pemilik ulasan.',
            'status' => Review::STATUS_PUBLISHED,
        ]);
        $otherUser = User::factory()->create();

        $this->actingAsFreshSession($otherUser)
            ->post(route('reviews.store'), ['rating' => 2, 'review' => 'Ulasan pengguna lain.'])
            ->assertRedirect(route('reviews.index'));
        $this->delete(route('reviews.destroy'))->assertRedirect(route('reviews.index'));

        $this->assertDatabaseHas('reviews', ['id' => $review->id, 'rating' => 3]);
        $this->assertDatabaseCount('reviews', 1);
    }

    public function test_rating_summary_uses_only_published_reviews_and_sorts_by_requested_option(): void
    {
        $users = User::factory()->count(3)->create();
        $first = Review::create(['user_id' => $users[0]->id, 'rating' => 5, 'review' => 'Ulasan lima bintang.', 'status' => Review::STATUS_PUBLISHED]);
        Review::create(['user_id' => $users[1]->id, 'rating' => 3, 'review' => 'Ulasan tiga bintang.', 'status' => Review::STATUS_PUBLISHED]);
        Review::create(['user_id' => $users[2]->id, 'rating' => 1, 'review' => 'Ulasan tersembunyi.', 'status' => Review::STATUS_HIDDEN]);

        $response = $this->get(route('reviews.index', ['sort' => 'highest']))->assertOk()
            ->assertSee('4,0')
            ->assertSee('2 ulasan dipublikasikan')
            ->assertSee('Ulasan lima bintang.')
            ->assertDontSee('Ulasan tersembunyi.');
        $this->assertLessThan(
            strpos($response->getContent(), 'Ulasan tiga bintang.'),
            strpos($response->getContent(), 'Ulasan lima bintang.')
        );

        $this->assertSame(5, $first->fresh()->rating);
    }

    public function test_untrusted_review_sort_input_falls_back_to_allowlisted_default(): void
    {
        $payload = "latest' OR 1=1 --";

        $response = $this->get(route('reviews.index', ['sort' => $payload]))->assertOk();

        $this->assertStringContainsString('<option value="latest" selected', $response->getContent());
        $this->assertStringNotContainsString($payload, $response->getContent());
    }

    public function test_like_is_idempotent_can_be_removed_and_cannot_be_given_to_own_review(): void
    {
        $author = User::factory()->create();
        $review = Review::create([
            'user_id' => $author->id,
            'rating' => 4,
            'review' => 'Ulasan untuk disukai.',
            'status' => Review::STATUS_PUBLISHED,
        ]);
        $liker = User::factory()->create();

        $this->actingAsFreshSession($liker);
        $this->putJson(route('reviews.like', $review))->assertOk()->assertJson(['liked' => true, 'likes_count' => 1]);
        $this->putJson(route('reviews.like', $review))->assertOk()->assertJson(['liked' => true, 'likes_count' => 1]);
        $this->assertDatabaseCount('review_likes', 1);

        $this->deleteJson(route('reviews.unlike', $review))->assertOk()->assertJson(['liked' => false, 'likes_count' => 0]);
        $this->deleteJson(route('reviews.unlike', $review))->assertOk()->assertJson(['liked' => false, 'likes_count' => 0]);

        $this->actingAsFreshSession($author)->put(route('reviews.like', $review))->assertForbidden();
        $this->assertDatabaseCount('review_likes', 0);
    }

    public function test_user_can_report_another_review_once_but_not_their_own(): void
    {
        $author = User::factory()->create();
        $review = Review::create([
            'user_id' => $author->id,
            'rating' => 2,
            'review' => 'Ulasan yang dapat dilaporkan.',
            'status' => Review::STATUS_PUBLISHED,
        ]);
        $reporter = User::factory()->create();

        $this->actingAsFreshSession($reporter);
        $payload = ['reason' => 'spam', 'description' => 'Konten berulang.'];
        $this->post(route('reviews.report', $review), $payload)->assertRedirect(route('reviews.index'));
        $this->post(route('reviews.report', $review), $payload)->assertRedirect(route('reviews.index'));
        $this->assertDatabaseCount('review_reports', 1);

        $this->post(route('reviews.report', $review), ['reason' => 'invalid'])->assertSessionHasErrors('reason');
        $this->actingAsFreshSession($author)->post(route('reviews.report', $review), $payload)->assertForbidden();
        $this->assertDatabaseCount('review_reports', 1);
    }

    public function test_moderation_is_denied_by_default_and_requires_verified_allowlisted_email(): void
    {
        config(['ruangrasa.review_moderator_emails' => []]);
        $regularUser = User::factory()->create();

        $this->actingAsFreshSession($regularUser)->get(route('reviews.moderation.index'))->assertForbidden();

        config(['ruangrasa.review_moderator_emails' => ['owner@example.test']]);
        $unverified = User::factory()->unverified()->create(['email' => 'owner@example.test']);
        $this->actingAsFreshSession($unverified)->get(route('reviews.moderation.index'))->assertRedirect(route('verification.notice'));

        $wrongEmail = User::factory()->create(['email' => 'other@example.test']);
        $this->actingAsFreshSession($wrongEmail)->get(route('reviews.moderation.index'))->assertForbidden();

        $owner = User::factory()->create(['email' => 'OWNER@example.test']);
        $this->actingAsFreshSession($owner)->get(route('reviews.moderation.index'))->assertOk();
    }

    public function test_moderator_can_reply_moderate_and_manage_reports_but_replies_are_owned(): void
    {
        config(['ruangrasa.review_moderator_emails' => ['moderator@example.test', 'second@example.test']]);
        $owner = User::factory()->create();
        $reporter = User::factory()->create();
        $review = Review::create([
            'user_id' => $owner->id,
            'rating' => 1,
            'review' => 'Kritik yang tetap sah.',
            'status' => Review::STATUS_PUBLISHED,
        ]);
        $report = ReviewReport::create([
            'review_id' => $review->id,
            'reporter_id' => $reporter->id,
            'reason' => 'other',
            'status' => 'pending',
        ]);

        $moderator = User::factory()->create(['email' => 'moderator@example.test']);
        $this->actingAsFreshSession($moderator)
            ->put(route('reviews.moderation.reply.save', $review), ['reply' => 'Terima kasih atas masukanmu.'])
            ->assertRedirect();
        $this->assertDatabaseHas('review_replies', [
            'review_id' => $review->id,
            'admin_id' => $moderator->id,
            'reply' => 'Terima kasih atas masukanmu.',
        ]);

        $secondModerator = User::factory()->create(['email' => 'second@example.test']);
        $this->actingAsFreshSession($secondModerator)
            ->put(route('reviews.moderation.reply.save', $review), ['reply' => 'Balasan moderator lain.'])
            ->assertForbidden();

        $this->actingAsFreshSession($moderator)
            ->patch(route('reviews.moderation.review.status', $review), ['status' => 'hidden'])
            ->assertRedirect();
        $this->assertDatabaseHas('reviews', ['id' => $review->id, 'status' => Review::STATUS_HIDDEN]);
        $this->get(route('reviews.index'))->assertDontSee('Kritik yang tetap sah.');

        $this->actingAsFreshSession($owner)
            ->post(route('reviews.store'), ['rating' => 2, 'review' => 'Kritik diperbarui, tetap tersembunyi.'])
            ->assertRedirect();
        $this->assertDatabaseHas('reviews', [
            'id' => $review->id,
            'status' => Review::STATUS_HIDDEN,
            'review' => 'Kritik diperbarui, tetap tersembunyi.',
        ]);

        $this->actingAsFreshSession($moderator)
            ->patch(route('reviews.moderation.review.status', $review), ['status' => 'published'])
            ->assertRedirect();
        $this->patch(route('reviews.moderation.report.update', $report), ['status' => 'dismissed'])->assertRedirect();
        $this->assertDatabaseHas('review_reports', ['id' => $report->id, 'status' => 'dismissed']);
        $this->get(route('reviews.index'))->assertSee('Kritik diperbarui, tetap tersembunyi.')->assertSee('Developer RuangRasa');

        $this->delete(route('reviews.moderation.reply.destroy', $review))->assertRedirect();
        $this->assertDatabaseMissing('review_replies', ['review_id' => $review->id]);

        $review->likes()->create(['user_id' => $reporter->id]);
        $this->delete(route('reviews.moderation.review.destroy', $review))->assertRedirect();
        $this->assertDatabaseMissing('reviews', ['id' => $review->id]);
        $this->assertDatabaseMissing('review_likes', ['review_id' => $review->id]);
        $this->assertDatabaseMissing('review_reports', ['review_id' => $review->id]);
    }

    public function test_public_review_content_is_escaped_and_pagination_is_bounded(): void
    {
        $users = User::factory()->count(11)->create();
        foreach ($users as $index => $user) {
            Review::create([
                'user_id' => $user->id,
                'rating' => 5,
                'review' => $index === 0 ? '<script>alert(1)</script>' : "Ulasan nomor {$index} yang cukup panjang.",
                'status' => Review::STATUS_PUBLISHED,
            ]);
        }

        $pageOne = $this->get(route('reviews.index'))->assertOk()
            ->assertSee('11 ulasan dipublikasikan')
            ->assertSee('class="pagination"', false);
        $this->assertSame(10, substr_count($pageOne->getContent(), 'class="rr-panel rr-review-card mt-3'));

        $pageTwo = $this->get(route('reviews.index', ['page' => 2]))->assertOk()
            ->assertSee('&lt;script&gt;alert(1)&lt;/script&gt;', false)
            ->assertDontSee('<script>alert(1)</script>', false);
        $this->assertSame(1, substr_count($pageTwo->getContent(), 'class="rr-panel rr-review-card mt-3'));
    }

    public function test_review_writes_are_rate_limited(): void
    {
        $user = User::factory()->create();
        $this->actingAsFreshSession($user);
        $payload = ['rating' => 4, 'review' => 'Ulasan perubahan berulang.'];

        $this->post(route('reviews.store'), $payload)->assertRedirect();
        $this->post(route('reviews.store'), $payload)->assertRedirect();
        $this->post(route('reviews.store'), $payload)->assertRedirect();
        $this->post(route('reviews.store'), $payload)->assertTooManyRequests();
        $this->assertDatabaseCount('reviews', 1);
    }
}
