# Multi-language foundation

## Current coverage

The app has locale resolution, a language picker on public and authenticated headers, account persistence, guest session and HTTP-only cookie persistence, locale validation, a named rate limit, HTML `lang`/`dir`, Carbon locale, and locale-aware AI prompt instructions. Locale codes and native names are in `config/locales.php`.

Only Indonesian is the complete product language today. English has a small shared navigation dictionary and Laravel auth/validation entries, while many page strings remain Indonesian. The other 18 listed locales are catalog scaffolds that currently fall back to Indonesian. They must not be represented as fully translated or production-ready. Arabic gets the correct document `dir=rtl` attribute, but page-by-page RTL visual validation is still pending.

## Translation structure

Laravel PHP dictionaries live under `lang/{locale}/{domain}.php`. Use `__('domain.key')` in Blade/controllers, keep interpolation values escaped, and add the same keys to every locale intended to be complete. `config/locales.php` contains BCP-47/HTML language tags, native display labels, and readiness status. Missing keys follow Laravel's Indonesian fallback.

## Preference behavior

`SetApplicationLocale` uses the authenticated user's `users.locale` first, then session, then `ruangrasa_locale` cookie, then Indonesian. `POST /bahasa/{locale}` accepts only configured locale codes, stores session/cookie and updates the authenticated account. Locale changes do not modify journal, mood or assessment records. Existing account deletion cascades the locale field with the user row. The locale cookie is HTTP-only, SameSite Lax and secure on HTTPS requests.

## AI and safety

Chat passes the selected locale into the system prompt and asks the configured provider to respond only in the selected language. Existing crisis instructions remain in the prompt. AI fallbacks, user-facing AI errors and crisis response resources are still Indonesian in places; use of non-Indonesian AI in a crisis therefore needs safety-specialist translation review before claiming full support. User text and personal data are not translated by application code.

## Standardized assessments

No assessment items are translated by this feature. Legacy assessments are disabled for new attempts pending instrument, license and localized validity review. Keep each validated language/version separate and require qualified review before enabling translated standardized questions.

## SEO and formatting

The document language reflects the selected locale and Arabic sets `dir=rtl`. Public pages remain on the same URL and have no locale-specific canonical/hreflang variants. They should not be indexed as distinct translated pages until localized routes and translated metadata/content exist. Currency is not currently applicable. Language selection never changes the user's timezone.

## Add and complete a language

1. Add native label, HTML tag, status and RTL direction (if needed) in `config/locales.php`.
2. Create domain dictionaries under `lang/{locale}` with the same key structure as Indonesian/English.
3. Replace hard-coded user-facing text in Blade, validation, controllers, JavaScript, mail, notification and game catalogs with translation keys.
4. Have a fluent reviewer check terminology, tone, accessibility, pluralization, date/number formatting and line length.
5. Review mental-health safety wording with qualified local specialists. Do not machine-translate standardized assessments and claim validity.
6. Add automated missing-key and rendered-page audits, and test all page types at mobile/tablet/desktop. Only then mark the locale complete.

## Testing

Run `php artisan test`. Add route tests for guest/account persistence, unsupported locales, cookie/session behavior across logout, selected AI locale, missing translation keys and locale-specific rendering. MySQL deployment migration must be applied with `php artisan migrate` after verifying the target database. Browser QA is needed for every complete locale and RTL.
