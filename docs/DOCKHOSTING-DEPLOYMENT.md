# DockHosting deployment notes

The container uses `SESSION_DRIVER=file`, encrypted cookies, and secure cookies by default. Host environment values can override these defaults. Keep `SESSION_DOMAIN` unset for the host-only cookie on `ruangrasa-app.dockhosting.cloud` unless the application is intentionally served from a parent domain.

Keep `APP_DEBUG=false` in production and do not rotate `APP_KEY` during routine redeploys. The Docker entrypoint runs `php artisan migrate --force`; inspect pending migrations before deployment and do not clear production data.

After deployment, use an authorized QA account to verify the email login flow: GET `/masuk` issues a session cookie, POST `/masuk` redirects to `/dashboard`, the cookie is sent on the dashboard request, refresh remains authenticated, and logout clears authenticated access. Do not include credentials, cookie values, tokens, or key material in logs or support messages.

Google OAuth requires the production callback URL to match the configured provider redirect URI. Verify the full callback with an authorized QA Google account; reaching Google's sign-in page alone does not prove application login succeeded.
