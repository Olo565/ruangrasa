@php
    $activeTheme = $seasonalExperience['theme'];
    $themeId = $activeTheme['theme'] ?? 'normal';
    $context = $seasonalExperience['context'];
    $themeName = $activeTheme['label'] ?? 'Ruang untuk bernapas';
@endphp
<section class="rr-seasonal-wrap rr-seasonal-context-{{ $context }}" aria-label="Suasana RuangRasa">
    <div id="rr-season"
         class="rr-seasonal-host"
         data-view="{{ $context }}"
         data-theme="{{ $themeId }}"
         data-label="{{ $themeName }}"
         data-phase="{{ $activeTheme['phase'] ?? 'everyday' }}"
         data-date="{{ $seasonalExperience['date'] }}"
         data-status="{{ $activeTheme['status'] ?? 'everyday' }}"
         data-simulated="{{ $seasonalExperience['simulation'] ?? '' }}">
        <p class="visually-hidden">{{ $themeName }}. Suasana RuangRasa mengikuti kalender Asia/Jakarta.</p>
        <div class="rr-seasonal-fallback" aria-hidden="true"></div>
    </div>
</section>
