# FOT Owner-Protected Cebuano Hymnal — security architecture

Status: **replaced by docs/v267/ACTIVATION.md** (v267): a random key instead of a shared password, one signed activation for each
installation. This page is kept as the record of the earlier design.

## Threat model
The Foundation of Truth website is published as static files on GitHub Pages. A UI-only password prompt, hidden menu, JavaScript password comparison, or password stored in SQLite/localStorage does not protect published hymn lyrics. Public GitHub repositories and Pages assets are downloadable without authentication. Never commit raw owner hymn text, private SQLite files, or encryption keys.

## Online and offline plan
1. Keep the original 254 Cebuano hymns in the owner's local/private SQLite master and an encrypted distributable package only. Separate public metadata (titles, numbers) from private lyrics.
2. Derive an encryption key from an owner-chosen strong passphrase with a vetted, audited password-based KDF (prefer Argon2id with a maintained library; PBKDF2-SHA-256 only with reviewed parameters and security tradeoffs), a random salt, and an authenticated cipher (AES-256-GCM). Use fresh random nonces per encryption and versioned envelope metadata. Never invent custom cryptography.
3. Decrypt only after explicit user interaction, using browser Web Crypto when supported. Keep plaintext in memory only for the active session; lock clears references and presentation screens. No decrypted content in Cache Storage, service workers, IndexedDB, localStorage, URLs, logs, or error reports.
4. For offline access, the encrypted package must be downloaded/cached while connected, or imported as a local file. Browser Web Crypto availability depends on secure contexts: HTTPS is supported, but file:// varies. Verify direct-file operation in the target browsers; if unavailable, use a localhost/installed desktop host rather than an insecure fallback.
5. Rate-limiting is weak in a fully offline client; encryption strength and passphrase quality are critical. Lost passwords cannot be recovered unless a separately secured recovery mechanism is designed.
6. Optional role-specific access and device revocation require a trusted server/authentication system; a shared offline password alone cannot revoke copies already distributed.
7. Encryption does not grant copyright or redistribution permission. Keep the private collection off the public deployment until rights and intended audience are settled.

## Acceptance tests
- Correct passphrase unlocks; incorrect passphrase fails without leaking content.
- Encrypted bytes contain no plaintext lyric excerpts.
- Lock, timeout, tab close and session end clear decrypted state and stop active projection.
- Browser refresh and offline reopening require unlock again.
- Public source maps, exports, JS, and service worker caches contain no plaintext lyrics or keys.
- Verify browser compatibility, backup/recovery, and full v132 regression and 340 KiB startup budget.
- Owner approval required before merge/deployment.
