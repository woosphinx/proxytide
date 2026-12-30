# Security Fixes, Upgrade Guide and Compatibility Notes

This document summarizes the security and reliability changes in the ProxyTide hardening release. It is written for self-hosting administrators. It intentionally omits exploit payloads and reproducible attack details.

## Upgrade summary

- Management authentication and subscription access are now fully separated. The management login page, failed login responses and logout flow never contain the subscription token.
- The management session is signed without using the subscription `TOKEN` as a secret, and the subscription token is no longer accepted as an administrator credential.
- Subscription access requires a non-empty, non-predictable `TOKEN`. If `TOKEN` is missing or still uses a weak/default value, subscription routes return HTTP 503 instead of serving data.
- Login rate limiting is persisted in KV (`ADMIN_LOGIN_FAIL:*`) in addition to per-isolate memory, and login/logout/admin state-changing requests validate same-origin requests.
- The dashboard loads its QR code library from a same-origin Worker route; external font and CDN dependencies were removed. Security headers (CSP, Referrer-Policy, X-Frame-Options, Permissions-Policy, nosniff, no-store) are applied to management pages and APIs.
- Dynamic dashboard content and inline JavaScript strings are context-escaped.
- Optional Telegram notifications are disabled unless `TG=1` with `TGTOKEN`/`TGID`; they no longer call a third-party IP lookup service, and messages are redacted. Subscription URLs, tokens and node credentials are not logged or sent externally by default.
- External conversion fallback is disabled by default. When configured, certificate verification is not disabled unconditionally (`scv=false`), and internal SubAPI is called through the Service Binding by default.
- VPS Relay adds DNS-rebinding-safe connections to the validated IP, per-redirect re-validation, full private/reserved address filtering, request/response size limits, total deadlines and concurrency limits, sanitized errors, and optional nonce-based replay protection.
- Subscription retrieval uses a per-source adaptive direct/relay preference, bounded concurrency, per-request time budgets, in-flight de-duplication, streaming response size limits and explicit HTTP error classification.
- Clash conversion output is validated as structured YAML in Personal SubAPI. Flow-style `proxies: [{...}]` input is accepted, `proxy-providers`-only input is rejected with a clear error, and partial source failures are reported instead of being treated as full success.
- Custom Full configurations support write serialization, optimistic conflict detection (`409 CONFLICT`), history snapshots (last 5) and rollback, and cleanup of obsolete VFS config files. Custom policy groups remain in their own KV key and are not overwritten by scheduled upstream rebuilds.

## Upgrade guide

### 1. Back up first

- Export or snapshot the Pages KV namespace and the `SUBAPI_VFS` KV namespace.
- Record the current Pages deployment and SubAPI Worker version so you can roll back.
- Keep your existing `TOKEN`, `ADMIN_PASSWORD`, `SUBAPI_KEY` and `RELAY_SECRET` values out of tickets, screenshots and commits.

### 2. Update Personal SubAPI

```powershell
cd .\personal-subapi
npm ci
npm test
npx --yes wrangler deploy --config wrangler.jsonc
```

The new SubAPI dependency `yaml` is pinned in `personal-subapi/package-lock.json`. No KV migration or re-seed is required.

### 3. Update the Pages Worker

The tracked plaintext source is `pages/_worker.js`; deployment payloads are generated from it and verified by SHA-256.

```powershell
node .\scripts\restore-pages-worker.mjs
node --check .\pages\_worker.js
npx --yes wrangler pages deploy pages --project-name <project-name> --branch main --commit-dirty=true
```

If you edit `pages/_worker.js` yourself, run `node .\scripts\pack-pages-worker.mjs` afterwards so the split payloads and `payloads/pages-worker.js.sha256.json` stay in sync. Do not deploy an unverified payload.

### 4. Update the optional VPS Relay (if used)

Keep the existing Python standard-library implementation, `RELAY_SECRET`, Cloudflare Tunnel and `127.0.0.1` listener. Replace `vps-relay/relay.py` and restart the service; no Tunnel or public-port changes are required. The new Relay accepts both the legacy v1 signature and the new v2 nonce signature, so it works with both old and updated Workers.

### 5. Verify after deploying

1. Open `/` in a private window: the page must be the login page and must not show the subscription token.
2. Try an incorrect password and logout: neither response may expose the token or redirect to an external URL.
3. Log in and confirm existing sources, regions, aliases, subscription name, guest subscription and custom groups still load.
4. Refresh an existing client subscription without changing its URL. Check Clash/Mihomo, Sing-box and PassWall Base64 outputs.
5. Run `node --test tests/worker.test.mjs`, `python3 -m unittest discover -s vps-relay -p 'test_*.py'` and `npm --prefix personal-subapi test` in CI or locally.

## Compatibility notes

The following interfaces and behaviors are intentionally preserved:

- Existing `/sub?token=...` URLs, token and format parameters, and historical compatible subscription entry points.
- PassWall-only mode priority: `PASSWALL_MODE=true` / `SUB_FORMAT=base64` still forces Base64 output.
- Web 1 / Web 2 auto-USA node classification and Web 2 Hysteria2 automatic port hopping `34000-35000`, without overwriting explicitly configured `ports`.
- Existing Cloudflare Pages + Workers + KV + Personal SubAPI architecture; optional VPS Relay and Cloudflare Tunnel.
- Existing KV keys and formats, including legacy custom groups stored in `CUSTOM_FULL_CONFIG.txt` (read/migrated lazily to `CUSTOM_FULL_CUSTOM_GROUPS.txt` without losing data).
- Existing management password, dashboard features, ACL4SSR default profile, weekly scheduled rebuild and custom policy groups.

New KV keys are additive and safely ignored by older code if you roll back: `CUSTOM_FULL_HISTORY.txt`, `SOURCE_FETCH_MODE:*`, `ADMIN_LOGIN_FAIL:*` and `CUSTOM_FULL_CUSTOM_GROUPS.txt`.

## Credential rotation reminder

This release does **not** rotate production credentials automatically. If the previous login/logout behavior exposed a subscription token, evaluate rotating `TOKEN` yourself in Cloudflare Pages settings and update client subscription URLs if you rotate it. Also consider whether `ADMIN_PASSWORD` or `RELAY_SECRET` appear in old logs. Existing subscription URLs do not need to be changed as part of the upgrade itself.

## Known limitations and manual verification

Automated tests use fictional nodes and mocked sources. Before production rollout, verify on a staging deployment:

- Actual Clash/Mihomo, FlClash, Sing-box and PassWall clients with real subscriptions.
- Real VPS Relay + Cloudflare Tunnel connectivity and old/new Relay compatibility.
- Behavior of nodes with protocol-specific options not covered by the mock fixtures (Reality, TUIC, gRPC/WebSocket edge cases).
- Cloudflare free-plan request/subrequest limits under your typical number of sources.
- Browser cookie/session behavior after password change and on mobile clients.

## Rollback plan

- Pages: re-deploy the previous successful deployment (or restore the previous `_worker.js` and payloads from the previous commit).
- Personal SubAPI: deploy the previous Worker version; `yaml` validation is output-side only and does not change stored VFS data.
- Relay: restore the previous `relay.py` and restart; the Worker keeps sending the legacy v1 signature so the old Relay remains compatible.
- KV: no destructive migration is performed. If you need to undo lazy migration, restore the backed-up KV snapshot. New keys can be deleted without affecting old keys.