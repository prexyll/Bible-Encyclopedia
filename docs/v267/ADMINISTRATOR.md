# The Administrator panel

The panel corrects lessons, the official hymnal and the activation passwords. It runs only on your own computer. It is not on
the website, and it needs no server, no subscription and no installer.

## What the computer needs (once)
- This project folder from GitHub (`git clone`), and your SQLite master.
- **Python** 3.10 or newer (python.org; tick “Add to PATH”), **Git** (git-scm.com) and **Node.js** (nodejs.org).
- Git signed in to GitHub, as for any other push. The panel has no GitHub password or token of its own.

## Start
Double-click **FOT-Administrator.bat** in the project folder. On a Mac or Linux:

```bash
python3 tools/fot_admin.py
```

The browser opens by itself. In the app, **About → Administrator** also has a button to it. Close the black window to stop.

**The first time**
1. Choose your administrator password (10 letters or more). Write it down: nobody can bring it back. Do not use the old hymnal password.
2. In **Settings**, choose your SQLite master. An older master is copied, brought up to version 60 and compared with the app; the
   file you chose is not changed. You do this only once: see “The database” below.
3. In **Cebuano hymnal**, choose `fot-cebuano-encrypted.json` and type its master password, once. See [ACTIVATION.md](ACTIVATION.md).

## The database
- The panel remembers the database and opens it by itself at every start, with your saved lessons, earlier versions and unpublished changes.
- **Settings** shows its place, whether it is connected, and your last saved change.
- It asks again only when the file is missing or cannot be opened. Connect the drive, then press **Try again**.
- **Change Database…** is only for working with another file. The panel first says how many saved changes you would leave behind, and
  makes a backup. It never writes over either file. Do not choose your first, original file again: your corrections are not in it.

## Correct a lesson
1. **Lessons** → find it → open it.
2. Change the words on the left. The right side shows the real app: Reading, Teaching, Presentation, Mobile and Print.
   Bold, italic, underline and lists are in the bar above the words. **Find a verse** opens the King James Bible of the app.
3. **Save.** The lesson is checked and written in the master in one step. All five views use it. Nothing is public yet.
4. **Publish** when you are ready. Only the changed files go to GitHub.

Good to know:
- Your typing is kept as a draft every second or so. Close the window when you like; the draft is there when you come back.
- A mistake is shown at its own place, and nothing is saved until it is right.
- **Tagalog / Cebuano:** the buttons beside the title. The English stands above each box. Verses come from the English lesson. When
  the English changes later, the translation is marked “must be checked again” and the app shows the English until you save it again.
  For a small English correction, tick “the … words are still right”.
- **History** keeps every saved version. “Put back” makes an earlier text the lesson again, as a new change.
- **Backup** is made by itself at the first save of each day. Copy one to a USB drive now and then.

## Publish
- Publish goes to a **review branch** (Settings shows its name). The live app does not change until that branch is merged into main.
- “Publish straight to the live app” can be turned on in Settings. It asks for your password. Then everybody gets each Publish.
- It raises the version number, checks the changed lessons, makes the offline list again and pushes. About a quarter of a minute.
  The full tests are for changes of the program, not for corrections of words.
- `db/admin-edits.json` records each published correction with the text it replaced.

## Security
- The panel answers only to this computer (127.0.0.1) and only after the password. The password is kept as a scrypt hash. Each
  request needs the sign-in cookie and a token, and comes from the panel’s own page. After five wrong passwords you must wait.
- The panel asks for the password again after 2 hours without work, and after 12 hours in all. Your drafts stay. A new password
  ends the sign-in in every other window.
- **Settings** shows the private record: sign-ins, wrong passwords, saves, publishing and activations. It also says if somebody
  changed the record from outside. What was tested, and what remains: [SECURITY.md](SECURITY.md).
- The private folder is `FOT-Admin` in your home folder: settings, drafts, backups and the locked key vault. Never put it in
  the project folder; the panel refuses that.
- A forgotten panel password: close the panel and start it with `--new-password`. The key vault of the Cebuano hymnal still opens only
  with the old one. Without it, set the hymnal up again and give every church a new password.

## Not in the editor yet
Comparative studies, the Children and Youth lessons, the glossary and the Timeline events are still changed through the master.
Daniel’s Seventy Weeks, the Gospel outlines, church history and study notes can be corrected in English only.

## Try it without touching anything
See [REVIEW-LOCALLY.md](REVIEW-LOCALLY.md): a practice copy of the app with a practice “GitHub”, in a new folder.
