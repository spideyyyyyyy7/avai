# Security Policy

## Reporting a Vulnerability

If you discover a security vulnerability in **AVAI** (`https://avai.web.app`), please report it privately using GitHub Private Vulnerability Reporting:

- **Report privately:** https://github.com/spideyyyyyyy7/avai/security/advisories/new
- Please do **not** open a public issue for security vulnerabilities.
- Include steps to reproduce, the affected URL/file, and any relevant details. We will acknowledge reports as soon as possible and coordinate a fix before public disclosure.

## Security & Privacy Architecture

- **Static client-side app:** Hosted on Firebase Hosting (`https://avai.web.app`) with no backend server and no central user database (no Firestore, no Firebase Storage).
- **Minimal Google OAuth scopes:** Optional sync requests only `openid` (anonymous ID `sub`) and `https://www.googleapis.com/auth/drive.appdata` (hidden app folder only — cannot read other Drive files, Photos, Gmail, name, or email).
- **Minimal stored data:** Only previous quiz/paper scores and seen question IDs/results are stored in the learner's own Google Drive (`avai-progress-v1.json`). Access tokens stay in memory only.
- **No device permissions:** Zero calls to camera, microphone, location, USB, or Bluetooth APIs; enforced with `Permissions-Policy`.
- **Hardened HTTP headers:** Strict `Content-Security-Policy` (no `unsafe-inline` or `unsafe-eval`), HSTS preload, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Cross-Origin-Opener-Policy: same-origin-allow-popups`, and `Cross-Origin-Resource-Policy: same-origin`.

## Scope

In scope:
- `https://avai.web.app`
- This repository (`https://github.com/spideyyyyyyy7/avai`)

Out of scope:
- Infrastructure-level settings managed by Google/Firebase Hosting (e.g., `web.app` DNSSEC, TLS certificate chain/cipher suites, `HTTP OPTIONS` handling, SPF/DMARC on shared `*.web.app`).
