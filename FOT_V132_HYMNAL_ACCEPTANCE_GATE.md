# Foundation of Truth v132 — Hymnal acceptance gate

## Verified automated results

Commit `6753c0f03b50ee472576a1fc3add5378f6a61679` passed:
- FOT v132 media review (full Node regressions, startup budget, media and SQLite checks).
- FOT Hymnal browser review (offline encrypted local-file unlock, hosted encrypted password-only unlock, shared projection, fullscreen lock, wrong-password rejection, visibility relock).

Automated tests used synthetic hymns. They do not validate the owner's 254 original hymn lyrics or their stanza/chorus classification.

## Owner-only work remaining

1. On the owner's Windows machine, follow `FOT_V132_WINDOWS_ENCRYPTED_HYMNAL_SETUP.md` to encrypt the original `ceb_hymnal_review.json` without revealing the password.
2. Inspect the generated encrypted file locally. Preserve a secure backup of the original hymnal and password.
3. Test #1, #127 and #254 and sample chorus/refrain formatting. Blank-line stanza detection currently uses neutral `Part N` labels and does not infer choruses.
4. Verify offline unlock with the locally selected encrypted package and online unlock against a hosted ciphertext package only after owner approval.
5. Review the public distribution rights separately from cryptographic protection.
6. The full service operator interface (service schedule, independent Preview/Live, standby dropdown, saved language per item) is still pending. English starter catalog contains 12 titles only.

## Release policy

Do not merge into main or deploy without explicit owner approval. The CI public-asset guard prevents known private files under the public `data/` directory but is not a complete secret-scanning or security-audit substitute.
