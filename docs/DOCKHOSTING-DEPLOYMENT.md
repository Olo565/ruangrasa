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
