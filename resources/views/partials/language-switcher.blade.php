@php($activeLocale = app()->getLocale())
<details class="rr-language-menu">
    <summary class="rr-link" aria-label="{{ __('common.language') }}"><i class="bi bi-translate" aria-hidden="true"></i><span>{{ strtoupper($activeLocale) }}</span></summary>
    <div class="rr-language-options" role="group" aria-label="{{ __('common.select_language') }}">
        @foreach (config('locales.locales') as $code => $language)
            <form method="POST" action="{{ route('locale.update', ['locale' => $code]) }}">@csrf
                <button type="submit" class="rr-language-option {{ $activeLocale === $code ? 'is-active' : '' }}" @if($activeLocale === $code) aria-current="true" @endif>
                    <span>{{ $language['native'] }}</span><small>{{ $code }}</small>
                    @if($activeLocale === $code)<i class="bi bi-check2" aria-hidden="true"></i>@endif
                </button>
            </form>
        @endforeach
    </div>
</details>
