# FOT v132 Presentation Control Center — Windows dual-monitor acceptance

**Review branch only. Do not merge or deploy before owner approval.**

## Update local test worktree

In PowerShell:

```powershell
Set-Location 'C:\Projects\Bible-Encyclopedia-Worktrees\fot-v132-test'
git status -sb
git fetch origin
git switch --detach origin/chatgpt/fot-v132-media-player
```

Only switch if the worktree is clean. Run a local loopback server for this browser test (the Live window uses same-origin messaging, which is not reliable under `file://`):

```powershell
python -m http.server 8765 --bind 127.0.0.1
```

Open `http://127.0.0.1:8765/#/control` in Chrome. The local server runs entirely on your PC and does not need internet after files are present.

## Two-screen test

1. In Windows Settings → System → Display, select **Extend these displays**.
2. Open Presentation Control Center; select **Second Monitor**.
3. Add a manually entered hymn sample to the service schedule (no private hymnal import required).
4. Click **Open Live Window**. Allow popups and screen-placement permission if Chrome requests them. If automatic placement is unavailable, move the new window to monitor 2.
5. Click **Fullscreen** in the Live window. Confirm operator controls are only on monitor 1.
6. Select the scheduled item and click **Go Live**. Confirm text appears only on monitor 2.
7. Change operator Preview. Confirm Live remains unchanged until Go Live is pressed.
8. Click **Clear Live**. Confirm standby appears.
9. Click **Reconnect Live**. Confirm Go Live becomes available again.
10. Close the Live window; verify the operator screen remains usable and can reopen a new Live window.

## Single-screen test

Set **Single Screen**, open the Live window, and use it without a second monitor. Return to operator view to change Preview and send new content.

## Scope and limitations

- Live window is a separate browser window, not a native EXE or guaranteed auto-fullscreen projector.
- Popup and screen-placement permissions depend on Chrome and Windows. Auto placement must be validated on real hardware.
- Go Live is an explicit operator action; Preview does not automatically update the Live screen.
- The full lesson/media catalogs and multi-chapter Bible selection remain future work.
- Do not put the private 254-song collection into GitHub or the public website.
