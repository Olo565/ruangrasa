# DockHosting production verification

## Production observations

Read-only HTTP checks were made against `https://ruangrasa-app.dockhosting.cloud` on 23 December 2026:

- `/` and `/masuk` returned HTTP 200.
- The login HTML contained a CSRF token and posted to `POST /masuk` on the same HTTPS host.
- Local Bootstrap, Bootstrap Icons, application CSS, seasonal CSS, and JavaScript asset URLs returned HTTP 200.
- A guest request to `/dashboard` returned Laravel's HTML redirect page targeting `/masuk`.
- The anonymous `/masuk` response did not include a `Set-Cookie` header. This is consistent with an unavailable or non-persistent session driver and must be rechecked from a browser after deployment. The hosting environment values and application logs are not externally readable.

The code inspection found that this repository had no `config/session.php`; Laravel's framework default is the database session driver, while the app has no sessions table migration and its documented deployment uses file sessions. The Render blueprint sets `SESSION_DRIVER=file`, but DockHosting may not read `render.yaml`. The exact runtime driver on DockHosting cannot be proven without its environment panel/logs. The Docker image and entrypoint now default to file sessions and secure, encrypted cookies when the host does not override those variables. `SESSION_DOMAIN` remains unset by default so the cookie is host-only for the DockHosting hostname. Existing explicit host values continue to take precedence.

## Deployment

Deploy the latest `main` image from the commit containing these changes. Confirm the deployment log shows a successful image build and `php artisan migrate --force`. Do not rotate `APP_KEY` or clear production data. In DockHosting, verify `APP_URL=https://ruangrasa-app.dockhosting.cloud`, `APP_ENV=production`, `APP_DEBUG=false`, and that `SESSION_DRIVER` is not `array` or `null`. The container defaults to `file`, `SESSION_ENCRYPT=true`, and `SESSION_SECURE_COOKIE=true`; these settings can be overridden by host environment variables. Keep `SESSION_DOMAIN` empty unless the app is intentionally served from a parent domain.

After deployment, verify in browser developer tools that GET `/masuk` sets a Secure, HttpOnly, SameSite=Lax session cookie; POST `/masuk` returns a redirect to `/dashboard`; the cookie is sent on the dashboard request; reload remains authenticated; and logout removes authenticated access. Do not share cookie values or credentials in support logs.

## Verification limits

Local authentication, dashboard, seasonal date, and deployment-configuration tests pass. Production login with a QA account has not been attempted: no authorized QA credentials were supplied, and guessing credentials is prohibited. Production dashboard Seasonal Experience cannot be inspected behind authentication for the same reason. The public production checks confirm its stylesheet URL is live, but they do not prove the authenticated dashboard rendered the Christmas banner. A session-cookie check and successful QA login after redeployment are still required.

## Follow-up production check after push `f0cd596`

A Chrome browser check was repeated against production after the push on 2026-12-23. `/masuk` returned HTTP 200 and rendered normally; CSRF input and seasonal CSS were present. The rendered page still had no `.rr-seasonal` element, and the response still did not issue a session cookie. The screenshot is `tests/browser/evidence/login-after-push.png`. The current production page therefore does not demonstrate that `f0cd596` is deployed; the host may still be serving an older image, or a host environment override may prevent session startup. DockHosting deployment controls and runtime environment/logs were unavailable from this workspace, so the active commit and exact session driver remain unverified.

No email credentials were submitted. The email login POST/session persistence could not be tested end to end without an authorized QA account. The Google button was clicked and successfully reached Google's account selection page; no Google account or callback was tested.

Local full suite after layout/session changes: **224 passed, 2,893 assertions**. This is local evidence only and does not close the production verification gap.

## Emergency Chrome reproduction — 2026-12-23

Chrome on production captured the reported generic error page on `/`, `/masuk`, `/daftar`, `/bantuan`, and a guest request to `/dashboard` (which ended at `/masuk`). The page title was `Ada yang tidak beres | RuangRasa`. Chrome observed HTTP 200 for the custom error document and its assets, with no console errors or failed network requests. `/up` independently rendered `Application up` over HTTP 200. Therefore the production app process responds, but the route exception is concealed by the branded error view; browser evidence cannot reveal its PHP exception or stack trace.

Because `/masuk` itself renders the generic error page, there is no login form to submit in this production state. Email authentication could not be attempted. The Google button is absent from that error page, so no OAuth attempt was possible during this emergency reproduction. Previous evidence recorded the button redirecting to Google's account-selection screen before the current error state, not a completed OAuth callback.

The claimed commit `85c1d8d7` was not available in the workspace or accessible GitHub remote during this check. The clean local `main` and `origin/main` both resolved to `2b9914fcbe2b642cd7b0b216c1683e34ddfa82ed`; the remote advertised only `main` at that SHA, and `git fetch origin 85c1d8d7` failed with `couldn't find remote ref`. Thus its diff and whether DockHosting runs it cannot be verified from this clone.

### Apache access-log excerpt supplied by the owner

The owner supplied Apache access entries dated 2026-12-23 07:34–07:40 UTC, matching the Chrome 159 QA requests. They show Bootstrap, Bootstrap Icons, seasonal CSS, application CSS, and JavaScript returning HTTP 200. They also show `/dashboard`, `/eksplorasi/kenali-dirimu`, `/eksplorasi/games`, `/jurnal`, and `/curhat` returning small HTTP 200 documents, followed by requests to `/masuk`; `/bantuan`, `/daftar`, and `/lupa-password` also returned 200. This corroborates the browser observation that ordinary routes resolve to the generic error page and protected routes return to login. These access entries contain no PHP/Laravel exception, response body, or `Set-Cookie` headers, so they cannot identify the cause of the error or authenticate a session. The local `storage/logs/laravel.log` checked during this investigation is a local test log, not DockHosting's production log, and does not contain a matching production exception.

The global `SetAppLocale` middleware evaluates the seasonal calendar on every web request. The Easter event previously called PHP's `easter_date()`, which requires the optional `calendar` extension; the Dockerfile did not explicitly install that extension. This was a concrete production portability risk capable of failing the shared middleware before any page rendered. The service now uses an in-code Gregorian computus instead, with tests for 2026–2028 and a test run with `easter_date` disabled. This removes that extension dependency. It is a verified code-level hardening fix, but cannot be confirmed as the production root cause without the hidden exception or a post-deployment browser check.

To identify the hidden exception, obtain the DockHosting container log around 2026-12-23 07:36 UTC. If the container has a shell and `LOG_CHANNEL` writes to a file, inspect `tail -n 200 storage/logs/laravel.log`; if logs go to stderr, inspect the service/container logs or run `docker logs --since 1h <container> 2>&1 | tail -n 300`. Share only the exception class/message and relevant stack frames, with credentials, tokens, cookie values, and personal data redacted. Also report the active image/source SHA and the non-secret values `DB_CONNECTION`, `SESSION_DRIVER`, `LOG_CHANNEL`; state only whether `APP_KEY` is set, never its value.
