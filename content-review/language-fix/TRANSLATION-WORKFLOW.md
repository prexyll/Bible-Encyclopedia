# Proposal: translating the explanations into Tagalog and Cebuano

This is a proposal only. No explanation has been translated.

About 211,000 words of explanations are in English. Two languages make about 420,000 words.

## The rules that protect the teaching

1. **English is the master.** Translation work never changes an English row. A test compares the English
   export before and after, byte for byte.
2. **Scripture is never translated.** Where a sentence quotes the Bible, the translator copies the Ang
   Dating Biblia or Bugna wording of that verse from the app.
3. **Nothing appears until it is approved.** Drafts stay in the database and are not exported.
4. **Missing text stays English**, with a short label saying it is not yet translated.
5. **A changed English text marks its translation as out of date.** It returns to English until checked
   again.
6. **Never translated:** hymn words, source titles, author names, quotations from historical documents.

## Steps for each batch

A batch is small: one lesson, or one group of related notes.

| Step | Who | What happens |
|---|---|---|
| 1. Export | App tool | English text from SQLite, with record ID and a fingerprint of the English. |
| 2. Translate | A speaker of the language | Uses the agreed word list. A machine draft is allowed only if you say so, and is marked as a draft. |
| 3. Check automatically | App tool | Rejects the batch if a verse reference, number, Strong's number or record ID differs. |
| 4. Review | A second speaker | Compares with the English sentence by sentence: nothing added, dropped or softened. |
| 5. Doctrine check | A third person | For doctrine sentences, translates them back into English without seeing the original. |
| 6. Approve | You | Read the back-translation beside your English. Approve or return. |
| 7. Import and test | App tool | Only approved rows are exported. Verse links are checked. |

## Before the first batch

- **Word list.** Agree the Tagalog and Cebuano words for grace, faith, justification, sanctification,
  salvation, repentance, rapture, tribulation, church, Israel, baptism and similar. Take them from Ang
  Dating Biblia and Bugna where the Bible uses them.
- **Words about the King James text.** Notes that explain an English word of the King James Bible must be
  rewritten for Tagalog or Cebuano, not translated word for word. Flag these for your decision.

## Order of work

| Order | Work | Size |
|---|---|---|
| 1 | Menu words, buttons and titles | about 1,000 short items |
| 2 | Pilot: Gospel Sharing | about 1,000 words in each language |
| 3 | Bible lessons, then Bible Study Notes | about 43,000 words |
| 4 | Theology, one category at a time | about 102,000 words |
| 5 | Comparative studies, history, prophecy, calendar, other pages | the rest |

Stop after the pilot. Test it in the app, correct the word list, and then decide about the rest.

## What has to be built first

- One new table in SQLite for translations. The English tables stay as they are.
- Export to one file per language and area, loaded only when needed. The first page does not grow.
- The automatic checks of step 3.

## Your decisions

1. Who translates, who reviews and who back-translates each language?
2. Are machine drafts allowed as a starting point?
