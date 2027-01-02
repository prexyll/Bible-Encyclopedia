# How to try v267 on your own computer

Nothing here changes the live app. Use the practice copy first, then your own master.

## What you need (once)
Python 3.10 or newer (tick “Add to PATH”), Git and Node.js. See [ADMINISTRATOR.md](ADMINISTRATOR.md).

## 1. Get the review version
Open a black window (Command Prompt) in the project folder. Type these, one after another:

```bash
git fetch origin
```
```bash
git switch claude/v267-admin-hymnal
```

To go back later: `git switch main`.

## 2. Try the panel on a practice copy
This cannot reach GitHub or your master. On Windows:

```bash
py -3 tests\admin-serve.py ..\fot-practice --bible
```

On a Mac or Linux: `python3 tests/admin-serve.py ../fot-practice --bible`

After a short time it shows three places: **Open in the browser**, **Practice master** and **Practice app**. Copy the first one into the
browser. Keep the black window open; Ctrl+C stops it. Start it again with the
same folder name to go on where you were.

Then look at these things:

| Try | What you should see |
|---|---|
| Choose a password. In **Settings**, choose the practice master. | The lessons appear in **Lessons**. |
| Open a lesson and change one sentence. | “Draft kept” appears, and the right side shows your words at once. |
| Press Reading, Teaching, Presentation, Mobile and Print. | The same words in all five, without more work. |
| Press **Save**, then **History**. | Click the change in the list. “Put back the text before this change” brings the earlier text back. |
| Close the window before Save, and open it again. | Your draft is still there. |
| Press **Publish**. | It is sent to the practice “GitHub” only. |

## 3. Try the Cebuano hymnal with two browsers
Still in the practice panel:
1. **Cebuano hymnal:** choose your encrypted file and type its master password. If it asks, type your
   panel password too. Press **Set up the hymnal**. Then open **Publish** and press the button.
2. Open the **Practice app** file (`index.html`) with Chrome. Go to **Hymnal → Bisaya (Cebuano)** and press **Copy Machine ID**.
3. **Activations → New activation:** paste the ID, type the owner, press **Generate Password**, copy it, and paste it in Chrome.
4. Close Chrome, turn off the internet, and open the app again. The hymnal must still be open, without a question.
5. Open the same `index.html` in Edge or Firefox and paste the **same** password. It must be refused. A new one for that browser must work.

The practice folder now holds keys that open the hymnal. Delete the folder when you are finished.

## 4. Try My Songs
In **Hymnal → + Add Song**, paste a whole song with “Verse 1”, “Chorus” and so on. Check the sections under it. Try **Save to My Songs**,
**Save and Add to Presentation Schedule** and **Present Now**. Close the app and open it again: the song must still be there.

## 5. Try it with your own master
Double-click **FOT-Administrator.bat**. Choose your SQLite master in **Settings**, the first time only. The panel copies it; your file is not changed.
Save a lesson, close the black window, and start the panel again: **Settings** must say **Connected**, and the lesson must still be there.
**Publish** in this panel is real: it sends the changes to the review branch on GitHub, not to the live app. Do not turn on “Publish
straight to the live app” before you have approved v267.

## What I could not try for you
A real Windows computer, a real iPhone or Android phone, a real projector, and your own SQLite master.
