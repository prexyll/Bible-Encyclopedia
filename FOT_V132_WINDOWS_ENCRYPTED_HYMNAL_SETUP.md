# FOT v132 — Create the owner's encrypted Cebuano Hymnal on Windows

**No longer used since v267.** Set the hymnal up in the Administrator panel: docs/v267/ACTIVATION.md. The steps below are kept as a record.

**Never enter your hymnal password in chat, GitHub, PowerShell command arguments, or source code.** Choose it only in the local browser form. Keep an independent, securely stored backup of the original 254-hymn source.

## 1. Update the isolated review worktree

Open Windows PowerShell:

```powershell
Set-Location 'C:\Projects\Bible-Encyclopedia'
git fetch origin
git worktree list
```

If `fot-v132-test` does not exist:

```powershell
git worktree add 'C:\Projects\Bible-Encyclopedia-Worktrees\fot-v132-test' origin/chatgpt/fot-v132-media-player
```

If it already exists and has no local edits, open it and update safely:

```powershell
Set-Location 'C:\Projects\Bible-Encyclopedia-Worktrees\fot-v132-test'
git status -sb
git fetch origin
git switch --detach origin/chatgpt/fot-v132-media-player
```

Never reset or discard local edits without checking.

## 2. Generate the encrypted file privately

```powershell
Set-Location 'C:\Projects\Bible-Encyclopedia-Worktrees\fot-v132-test'
Start-Process .\protected-hymnal-setup.html
```

If your browser blocks Web Crypto for local files, use a localhost static server instead (Python installed):

```powershell
python -m http.server 8765 --bind 127.0.0.1
```

Open `http://127.0.0.1:8765/protected-hymnal-setup.html` in the browser.

Select your private `ceb_hymnal_review.json` with all 254 records. Enter and confirm a strong password in the form, then click **Create encrypted hymnal**. The resulting `fot-cebuano-encrypted.json` contains ciphertext, not plaintext lyrics.

**Do not put the original JSON, private SQLite database, or your password inside the Git repository.**

## 3. Test locally

Open the Foundation of Truth app, navigate to **More → Hymnal**, select `fot-cebuano-encrypted.json`, enter the password and unlock. Verify hymn #1 and #254, presentation Next/Previous, fullscreen Lock Cebuano, incorrect-password rejection, and unlock after refresh.

The online password-only mode is enabled only if the encrypted package is hosted at `data/private/fot-cebuano-encrypted.json`. This is a **publicly downloadable encrypted file**, not a private server endpoint; encryption protects the lyrics, but a strong password is essential. Do not upload it until you have verified the ciphertext and explicitly approved publication.

## 4. Offline checks

After the app has loaded, disconnect internet, then unlock with the locally selected encrypted file. Confirm that a refresh or new session requires the password again. Direct `file://` browser support varies; localhost or a packaged desktop host is the preferred fallback.

## Acceptance gate

Do not merge to `main` or publish until browser tests pass, the owner's encrypted package has been locally verified, and the owner explicitly approves. English lyrics and the full Presentation Control Center remain separate unfinished work.
