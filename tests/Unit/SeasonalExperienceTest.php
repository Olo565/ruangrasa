<?php

namespace Tests\Unit;

use App\Support\SeasonalExperience;
use Carbon\CarbonImmutable;
use Tests\TestCase;

class SeasonalExperienceTest extends TestCase
{
    private SeasonalExperience $seasonal;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seasonal = app(SeasonalExperience::class);
    }

    public function test_fixed_events_and_year_boundaries_use_jakarta_dates(): void
    {
        $this->assertSame('christmas', $this->theme('2026-12-25')['theme']);
        $this->assertSame('newyear', $this->theme('2026-12-31')['theme']);
        $this->assertSame('preparation', $this->theme('2027-12-31')['phase']);
        $this->assertSame('celebration', $this->theme('2027-01-01')['phase']);
        $this->assertSame('newyear', $this->theme('2028-01-01')['theme']);
        $this->assertSame('newyear', $this->seasonal->activeTheme(CarbonImmutable::parse('2026-12-31T18:00:00Z'))['theme']);
        $this->assertNull($this->seasonal->activeTheme(CarbonImmutable::parse('2027-04-01 12:00:00', 'Asia/Jakarta')));
    }

    public function test_configured_hijri_and_fixed_events_win_by_priority_and_window(): void
    {
        $this->assertSame('ramadan', $this->theme('2027-02-08')['theme']);
        $this->assertSame('nuzulul', $this->theme('2027-02-24')['theme']);
        $this->assertSame('nyepi', $this->theme('2027-03-08')['theme']);
        $this->assertSame('fitri', $this->theme('2027-03-10')['theme']);
        $this->assertSame('transition', $this->theme('2027-03-13')['phase']);
        $this->assertSame('provisional', $this->theme('2027-05-17')['status']);
        $this->assertSame('waisak', $this->theme('2027-05-20')['theme']);
    }

    public function test_theme_period_has_preparation_celebration_and_transition_phases(): void
    {
        $this->assertSame('imlek', $this->theme('2027-02-07')['theme']);
        $this->assertSame('preparation', $this->theme('2027-12-21')['phase']);
        $this->assertSame('celebration', $this->theme('2027-02-08')['phase']);
        $this->assertSame('transition', $this->theme('2027-03-12')['phase']);
    }

    public function test_ruangrasa_anniversary_recurs_on_first_of_december(): void
    {
        $this->assertSame('anniversary', $this->theme('2027-12-01')['theme']);
        $this->assertSame('preparation', $this->theme('2027-11-27')['phase']);
        $this->assertSame('anniversary', $this->theme('2028-12-01')['theme']);
    }

    public function test_deepawali_uses_configured_provisional_community_dates(): void
    {
        $this->assertSame('deepawali', $this->theme('2027-10-29')['theme']);
        $this->assertSame('provisional', $this->theme('2027-10-29')['status']);
        $this->assertSame('deepawali', $this->theme('2028-10-17')['theme']);
    }

    public function test_route_contexts_are_distinct_for_application_areas(): void
    {
        foreach ([
            'home' => 'home', 'dashboard' => 'dashboard', 'chat.show' => 'chat',
            'journal.create' => 'journal', 'music.index' => 'music',
            'exploration.games.show' => 'game', 'exploration.index' => 'exploration',
            'profile' => 'account', 'settings' => 'account', 'login' => 'auth', 'help' => 'page',
        ] as $route => $context) {
            $this->assertSame($context, $this->seasonal->contextFor($route), $route);
        }
    }

    public function test_date_preview_is_available_in_testing_and_rejects_invalid_dates(): void
    {
        $preview = $this->seasonal->forRequest(simulatedDate: '2027-02-06');
        $this->assertSame('imlek', $preview['theme']['theme']);
        $this->assertSame('2027-02-06', $preview['date']);
        $this->assertSame('2027-02-06', $preview['simulation']);

        $invalid = $this->seasonal->forRequest(simulatedDate: '2027-02-30');
        $this->assertNull($invalid['simulation']);
    }

    private function theme(string $date): array
    {
        return $this->seasonal->activeTheme(CarbonImmutable::parse($date.' 12:00:00', 'Asia/Jakarta'));
    }
}
