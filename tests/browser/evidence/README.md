# Production browser evidence

Captured with headless Chrome against `https://ruangrasa-app.dockhosting.cloud` on 2026-12-23. Screenshots are actual rendered production pages, not local mocks. `production-public-browser-check.json` records requested paths, final public URLs (query strings removed), page titles, seasonal element visibility, asset paths, HTTP statuses, and redacted cookie metadata. It contains no credential or cookie values.

The public landing/login/register/forgot-password/help/guide pages rendered without Seasonal banners in the production build observed at capture time. Requests to dashboard/exploration/games/journal/chat as a guest ended at the login page. The Google button was clicked and opened Google's account selection screen; no Google account was entered and no callback was attempted. Email login was not submitted because no authorized QA account was available.

These screenshots record the pre-global-layout production state. They are evidence of the reported issue and must not be presented as proof that later pushed changes are live. Re-capture after DockHosting reports deployment of the latest commit.

After pushing `f0cd596`, another Chrome check still found no banner on the production login page and no session cookie in its response. The latest evidence screenshot is `login-after-push.png`. This indicates the production page has not yet demonstrated the pushed layout/session changes. Production email login was not submitted because no authorized QA credentials were available.
