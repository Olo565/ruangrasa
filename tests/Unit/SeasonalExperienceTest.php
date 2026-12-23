<?php

namespace Tests\Unit;

use App\Support\SeasonalExperience;
use Carbon\CarbonImmutable;
use Tests\TestCase;

class SeasonalExperienceTest extends TestCase
{
    public function test_selects_independence_theme_during_configured_window(): void
    {
        $season = app(SeasonalExperience::class)->forDate(CarbonImmutable::parse('2026-08-10', 'Asia/Jakarta'));
        $this->assertSame('independence', $season['active']['theme']);
        $this->assertSame('upcoming', $season['active']['phase']);
    }

    public function test_returns_normal_state_outside_configured_windows(): void
    {
        $season = app(SeasonalExperience::class)->forDate(CarbonImmutable::parse('2026-07-21', 'Asia/Jakarta'));
        $this->assertNull($season['active']);
    }

    public function test_priority_selects_one_primary_theme_and_keeps_overlaps(): void
    {
        $season = app(SeasonalExperience::class)->forDate(CarbonImmutable::parse('2026-12-22', 'Asia/Jakarta'));
        $this->assertSame('christmas', $season['active']['theme']);
        $this->assertSame('mother', $season['also'][0]['id']);
    }

    public function test_uses_requested_seasonal_locale(): void
    {
        $season = app(SeasonalExperience::class)->forDate(CarbonImmutable::parse('2026-12-25', 'Asia/Jakarta'), 'en');
        $this->assertSame('Merry Christmas', $season['active']['title']);
    }

    public function test_all_requested_primary_windows_select_their_own_art_direction(): void
    {
        foreach ([
            '2026-03-21' => 'eid',
            '2026-05-27' => 'eid-adha',
            '2026-01-01' => 'christmas',
            '2026-08-17' => 'independence',
            '2026-10-02' => 'batik',
            '2026-12-22' => 'christmas',
            '2026-11-12' => 'warm',
            '2026-10-10' => 'mindful',
        ] as $date => $theme) {
            $this->assertSame($theme, app(SeasonalExperience::class)->forDate(CarbonImmutable::parse($date, 'Asia/Jakarta'))['active']['theme'], $date);
        }
    }

    public function test_annual_registry_uses_verified_2027_dates_and_fails_closed_for_2028(): void
    {
        $service = app(SeasonalExperience::class);
        $this->assertSame('2027-02-06', collect($service->calendarForYear(2027))->firstWhere('id', 'lunar-new-year')['date']);
        $this->assertSame('lunar', $service->forDate(CarbonImmutable::parse('2027-02-06', 'Asia/Jakarta'))['active']['theme']);
        $eidFitri2027 = collect($service->calendarForYear(2027))->firstWhere('id', 'eid-fitr');
        $this->assertNull($eidFitri2027['date']);
        $this->assertSame('2027-03-10', $eidFitri2027['proposed_date']);
        $this->assertSame('pending-ministerial-decree', $eidFitri2027['verification_status']);
        $this->assertNull($service->forDate(CarbonImmutable::parse('2027-03-10', 'Asia/Jakarta'))['active']);

        $unverified = collect($service->calendarForYear(2028))->firstWhere('id', 'lunar-new-year');
        $this->assertNull($unverified['date']);
        $this->assertSame('unverified', $unverified['verification_status']);
        $this->assertSame('2028-01-01', collect($service->calendarForYear(2028))->firstWhere('id', 'new-year')['date']);
        $this->assertNull($service->forDate(CarbonImmutable::parse('2028-02-06', 'Asia/Jakarta'))['active']);
    }

    public function test_catalog_is_unique_and_each_event_has_bilingual_source_and_window_data(): void
    {
        $events = config('seasonal.events');
        $ids = array_column($events, 'id');
        $this->assertCount(count(array_unique($ids)), $ids);
        $this->assertGreaterThanOrEqual(110, count($events));
        foreach ($events as $event) {
            $this->assertNotEmpty($event['source'], $event['id']);
            $this->assertNotEmpty($event['category'], $event['id']);
            $this->assertNotEmpty($event['theme'], $event['id']);
            $this->assertArrayHasKey('id', $event['title'], $event['id']);
            $this->assertArrayHasKey('en', $event['title'], $event['id']);
            $this->assertArrayHasKey('before', $event, $event['id']);
            $this->assertArrayHasKey('after', $event, $event['id']);
        }
    }
    public function test_corrected_official_hindu_date_and_new_technology_theme_are_resolved(): void
    {
        $service = app(SeasonalExperience::class);
        $this->assertSame('2026-11-07', collect($service->calendarForYear(2026))->firstWhere('id', 'deepavali')['date']);
        $this->assertSame('technology', $service->forDate(CarbonImmutable::parse('2027-01-04', 'Asia/Jakarta'))['active']['theme']);
    }
    public function test_windows_cross_the_year_boundary_without_reusing_moving_dates(): void
    {
        $service = app(SeasonalExperience::class);
        $newYearsEveWindow = $service->forDate(CarbonImmutable::parse('2026-12-26', 'Asia/Jakarta'));
        $this->assertSame('christmas', $newYearsEveWindow['active']['theme']);
        $this->assertContains('new-year', collect($newYearsEveWindow['also'])->pluck('id'));

        $earlyJanuary = $service->forDate(CarbonImmutable::parse('2027-01-01', 'Asia/Jakarta'));
        $this->assertSame('after', $earlyJanuary['active']['phase']);
        $this->assertSame('2026-12-25', $earlyJanuary['active']['main_date']);
        $this->assertContains('new-year', collect($earlyJanuary['also'])->pluck('id'));
        $this->assertSame('braille', $service->forDate(CarbonImmutable::parse('2027-01-04', 'Asia/Jakarta'))['active']['id']);
    }

    public function test_christmas_is_active_on_december_23_in_jakarta(): void
    {
        $season = app(SeasonalExperience::class)->forDate(CarbonImmutable::parse('2026-12-23', 'Asia/Jakarta'));

        $this->assertSame('christmas', $season['active']['theme']);
        $this->assertSame('upcoming', $season['active']['phase']);
        $this->assertSame('2026-12-25', $season['active']['main_date']);
    }

    public function test_western_easter_dates_are_calculated_without_calendar_extension(): void
    {
        $service = app(SeasonalExperience::class);

        foreach ([2026 => '2026-04-05', 2027 => '2027-03-28', 2028 => '2028-04-16'] as $year => $expected) {
            $event = collect($service->calendarForYear($year))->firstWhere('id', 'easter');
            $this->assertSame($expected, $event['date']);
            $this->assertSame('calculated-gregorian-rule', $event['verification_status']);
        }
    }
}
