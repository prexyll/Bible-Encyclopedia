# Foundation of Truth v132 — Owner local acceptance checklist

## Verified CI
At commit `669520baaccc824f31ddf89854149f176f89aa59`, GitHub Actions `FOT Hymnal browser review` and `FOT v132 media review` both passed. The Chromium test uses an invented fixture, not copyrighted hymnal lyrics. The 340 KiB initial-page size check also passed.

## Windows review worktree
Run in Windows PowerShell:

```powershell
Set-Location 'C:\Projects\Bible-Encyclopedia'
git fetch origin
git worktree add 'C:\Projects\Bible-Encyclopedia-Worktrees\fot-v132-test' origin/chatgpt/fot-v132-media-player
Set-Location 'C:\Projects\Bible-Encyclopedia-Worktrees\fot-v132-test'
Start-Process .\index.html
```

If the worktree already exists, use `Set-Location` there, then `git pull --ff-only origin chatgpt/fot-v132-media-player` only if its checkout is attached to a local branch. For a detached checkout, use `git fetch origin` followed by `git switch --detach origin/chatgpt/fot-v132-media-player` after confirming no local changes.

## Test sequence
1. Open **More → Hymnal**. Confirm English starter titles are visible, with no lyrics.
2. Load the private `ceb_hymnal_review.json` file via the file picker. Confirm 254 Cebuano titles alongside 12 English starter titles.
3. Select a private Cebuano hymn and press **Present selected private hymn** on desktop. Test Next, Previous, keyboard arrows, Escape and Exit.
4. Check that original line breaks are preserved. Hymn blocks currently use blank-line boundaries and neutral **Part 1**, **Part 2** labels. Chorus classification is not complete.
5. Test a lesson, theology lesson and Gospel presentation to ensure their controls still work.
6. Open `media-review.html` to test local audio/video and an allowed YouTube URL.
7. Run `node --test tests/*.test.mjs` and `node --test tests/speed.test.mjs`.

## Not complete
- English full lyrics and public-domain verification are pending.
- The private 254-hymn collection is not bundled into GitHub Pages or automatically seeded into the v3 master. Import/export tooling exists; local source and rights boundaries remain.
- The approved service operator interface (schedule, independent Preview/Live, standby dropdown, language-locked selection, projector) is not yet implemented.
- Full 254-hymn stanza/chorus classification and real-content visual review are pending.
- Do not merge into main without owner approval.
