# Security assessment of v267 (OWASP)

For the owner's review. Tested on 2027-01-02, on branch `claude/v267-admin-hymnal`, only on local copies. The public website was not
tested or attacked; only its ordinary answer headers were read once.

**What this is, and is not.** It is an assessment by the developer against the OWASP Top 10:2025 and selected requirements of OWASP
ASVS 5.0.0. It is **not** a certificate and **no OWASP compliance is claimed**: no independent person tested it, and not every ASVS
requirement was checked. Section 5 lists the requirements that are known not to be met.

## 1. In short
- **One serious fault was found, and it is older than this upgrade. It is in the live version, v266.** A Presentation schedule file from
  another person could hold a harmful "YouTube" address. When that item was shown, its program ran inside the app and could read or change
  what the app keeps on that device. It is corrected in v267 in two places, and the new policy of the pages stops it a third time.
  Until v267 is published: **import schedule files only from people you trust.**
- The public app and the panel now have a Content Security Policy: only the app's own script files can run.
- Hostile words were put in every text box, import file and saved setting we know of. After the corrections they stay words.
- OWASP ZAP 2.17.1 was used. The passive scan found no high alert. The controlled active scan of the panel gave two "High" alerts.
  Both were examined, and both are false alarms (section 4).
- No known vulnerability is listed for the tools we use. The app itself uses no outside library.

## 2. What was examined
| Part | Where it runs | Who can send it something |
|---|---|---|
| Administrator panel, Master Lesson Editor, official hymnal, Activation Manager | The administrator's computer only, `127.0.0.1` | Programs and web pages on that computer |
| Presentation Editor, My Songs, Hymnal Editor | The user's browser | Files that the user imports, words that the user pastes |
| Activation | The user's browser | The password the user pastes, the locked file |
| Updates | The user's browser, from GitHub Pages | Anyone who can write to the GitHub repository |

## 3. Results
"Unit" is `tests/test_fot_admin.py`, "Panel" is `tests/test_fot_admin_security.py`, "Hostile" is `tests/security-browser.mjs` and
`tests/admin-security-browser.mjs`, "Files" is `tests/security.test.mjs`. "Hostile" runs with the page policy and again without it.

| Security requirement | Implementation | Test performed | Result | Remaining risk | Hosting or browser limitation |
|---|---|---|---|---|---|
| **Sign-in of the administrator** (A07; V6, V7) | One password, 10 to 200 letters, common ones refused, kept only as a scrypt hash (n 2^17, r 8, p 1). After 5 wrong ones a wait of 30 seconds, doubled each time up to 15 minutes. Sign-in ends after 2 hours without work, and after 12 hours in all. A new password ends all other sign-ins. | Unit 01–04, 16, 17; Panel | Pass | No second factor. The list of common passwords is short, and leaked-password lists are not asked. Someone who controls the computer controls the panel. | The cookie has no `Secure` mark, because the local address is `http`. Nothing leaves the computer. |
| **Authorization** (A01; V8, V3.5) | Every request needs the sign-in cookie (HttpOnly, SameSite=Strict), a secret token, the right address and the panel's own page. Publishing to the live app asks for the password again. | Unit 02, 16; Panel; Hostile: another website tried to read, change and frame the panel | Pass | There is one administrator, so no levels of permission. | – |
| **Administration apart from the public app** (A01, A06; V13) | The panel listens on `127.0.0.1` only. The public app holds one page of instructions and no function of the panel. | Unit 05; Panel | Pass | The source of the panel is public, because the repository is. It holds no secret. The preview of the app shares the address of the panel. | – |
| **Safe SQLite queries, whole saves** (A05; V1.2.4, V2.3.3) | Values are always parameters. Names of tables come from a fixed list in the code. Each save is one transaction with the earlier text. | Panel: SQL words kept letter for letter; ZAP active scan; `tests/test_fot_lesson_editor.py` | Pass | – | – |
| **Cleaning of formatted text** (A05; V1.3) | The editor stores plain marks, not HTML. Paste takes the words only. The app escapes first and then reads the few marks it knows. | Hostile: editor, paste, five views, history, published file | Pass | – | – |
| **Cross-site scripting: stored, reflected, DOM** (A05; V3.2.2) | Words are written as text. Addresses are checked against YouTube's player address. Scripts in attributes were removed. | Hostile: addresses, search, songs, schedules, slides, church details, print designs, saved settings | Pass after corrections. Failed before (section 1) | A new screen can bring a new fault. So every browser test now fails when the policy has to stop something. | Trusted Types is not used: not every browser has it. |
| **Checks of imported files** (A05, A10; V2.2, V5.2) | JSON, CSV, TXT and XLSX: at most 10 MB, 2,000 songs, 30,000 rows, 16,384 columns, 2,000 parts, 20 MB unpacked. Macro files refused. A wrong file changes nothing. | Hostile; Files: impossible column, zip bomb, half a file; `tests/fot-office.test.mjs` | Pass | A very large correct file can be slow on an old phone. | – |
| **Media files** (A05; V5.2.2) | Photos, video and sound are judged by their first bytes. SVG is refused there. A church logo may be SVG, but it is drawn again as an ordinary picture (at most 8 MB) before it is kept. Files stay on the device. | Hostile: web page and SVG with a picture's name | Pass | A file can begin correctly and be damaged later. Then the browser's own player must refuse it. No virus scan. | – |
| **Path traversal** (A01; V5.3.2) | The panel serves a fixed list of folders and judges the real place of each file. Backups are chosen only from the list. | Panel: `..`, encoded dots, backslash, drive letters, links | Pass | Windows forms were tested on Linux only. | – |
| **Content Security Policy** (A02; V3.4) | Each page: nothing by default, own script files only, no script in the page. The panel also sends headers against framing, type guessing and outside readers. | Files: each page and the hash of each allowed script; Hostile; ZAP passive | Pass | Styles in the page are allowed (`unsafe-inline`), because the app colours its pages that way. | GitHub Pages does not let us set headers. See section 5. |
| **Passwords, tokens and keys stay private** (A04; V13.3, V14.2) | No token is asked for or stored: publishing uses the Git sign-in of the computer. Signing and hymnal keys are in a vault (AES-256-GCM, PBKDF2-SHA256, 600,000 rounds) outside the project. | Unit 15, 18; `tests/fot-hymn-online-unlock.test.mjs`; search of every change of this branch | Pass: no password, key, token or protected hymn found | While the vault is open, its keys are in the memory of the panel's page. The older Cebuano file and its password passed through this chat, so **that older file must never be published.** | – |
| **Activation for one installation** (A04; V11) | The device makes a P-256 key that cannot be read out. The password is signed (ECDSA) and the hymnal key is wrapped for that device (ECDH, AES-256-GCM). | `tests/fot-hymn-online-unlock.test.mjs`; `tests/admin-hymnal-browser.mjs`: A opens, B refuses A's password | Pass | An authorized user can copy what is on the screen. A revoked device that stays offline keeps what it has. | Needs https and a modern browser. Cleared browser data needs a new password. |
| **Permanent and offline** (A06) | No end date unless chosen. No online check. | Activation tests; `tests/update-browser.mjs` keeps the key, the activation and My Songs through an update | Pass: see section 6 | – | A browser may clear storage by itself when the device is full. |
| **Integrity of publishing and updates** (A08) | Publish sends only files of a fixed list, refuses a newer text on GitHub and checks that GitHub has it. Phones take a file only when its hash is right, and open a version only when it is complete. | Unit 10–12; Panel; update tests | Pass | The list of hashes is not signed. It stops damage and mixed versions, not a person who can write to the repository. **Two-step sign-in on GitHub is the real protection.** | GitHub Pages gives https, not signed files. |
| **Outside software** (A03; V15) | The app has no outside library. The panel uses only Python itself, Git and Node.js. Playwright and pypdf are for tests only. | `npm audit`; OSV list, on 2027-01-02 | 0 known vulnerabilities in Playwright 1.66.1 and pypdf 7.4.2 | GitHub's test machines take the newest Playwright and use version names of actions, not fixed ones. They hold no secret and can only read. | – |
| **Private activity log** (A09; V16) | Sign-ins, wrong passwords, saves, restores, publishing, activations and key use, in the private folder. Lines cannot be changed through the database, and each is chained to the one before. Settings says if the chain is whole. | Panel | Pass | Someone with the computer's account can replace the whole file. Nobody is alerted. | – |
| **Backup, going back, revisions** (A08, A10) | Each save keeps the earlier text. Backups can be restored. A failed publish changes nothing. | Unit 09–14 | Pass | Backups are on the same computer. Copy them to another disk. | – |
| **Faults** (A10; V16.5) | A fault gives a general sentence; details go only to the private log. Wrong lengths, types and values are refused. | Panel; ZAP active, 4,333 requests | Pass: the master was the same, byte for byte | – | – |
| **User data and start size** | Nothing of the user is moved or renamed. | `tests/update-browser.mjs`, `tests/startup-browser.mjs` | See section 6 | – | – |

## 4. OWASP ZAP
ZAP 2.17.1, its checksum compared with the one ZAP publishes. Everything ran on one computer against copies.

**Passive scan** of the app (19 places) and the signed-in panel (8 places): 1,382 messages, 62 rules.

| Risk | Alert | Where | Judgement |
|---|---|---|---|
| High | none | – | – |
| Medium | Missing anti-clickjacking header; CSP without `frame-ancestors` | App | True. Browsers accept these only as a header, and GitHub Pages cannot send it. The panel does send it. |
| Medium | CSP allows `unsafe-inline` styles | App, panel | True and accepted. It allows colours, not scripts. |
| Low | No `X-Content-Type-Options` | App | True, same reason. The panel does send it. |
| Information | "Suspicious" comments, modern application, session found | App, panel | Looked at. No secret. |

**Active scan** of the panel's own requests only, on a practice master: 4,333 requests in 56 seconds.

| Risk | Alert | Judgement |
|---|---|---|
| High | SQL injection in `/api/draft` | **False alarm.** Each answer holds another time of day, and ZAP took that for a difference. Two opposite conditions are both kept letter for letter and nothing is deleted. A test now checks this. |
| High | Spring4Shell | **False alarm.** That is a fault of a Java product. This is Python, and the words after the question mark are not read. Checked in the same test. |
| Low | Script words in a JSON answer | The answer is marked as JSON and cannot be opened as a page. The words are escaped where they are shown. |

## 5. Known requirements that are not met
- **ASVS 3.4.3, 3.4.4, 3.4.6 for the public app:** the policy stands in the page, not in a header. Another website can show the app in a
  frame. The app has no accounts or payments, but a trick could make a person click something in their own copy. HTTPS and HSTS are given by GitHub.
- **ASVS 6.3.3:** no second factor in the panel. **6.2.4 and 6.2.12:** no large list of common or leaked passwords.
- **ASVS 3.3.1 and 3.3.3:** no `Secure` and `__Host-` cookie, because the panel has a local `http` address.
- **ASVS 3.5.4:** the preview and the panel share one address. The preview runs only the app's own scripts.
- **ASVS 5.4.3:** no virus scan of imported files.

## 6. Broader tests
The full list, with each failure and what was done about it, is in [TEST-REPORT.md](TEST-REPORT.md). In short, on commit `9d440925`,
in a clean copy of the repository, on one Linux computer with Chromium:

| Test | Result |
|---|---|
| Full regression | 100 of 100 passed, 45 min 16 s |
| Low-end devices and slow internet | 2 of 2 passed |
| Stress | 2 of 2 passed |
| Automatic updates, from v266 and from every older release on the list | Passed (part of the full regression) |
| Start size, every request counted, limit 340 KB | 300 KB front page; 290 Timeline and Prophecy; 246 Print Studio; 225 Teach |
| The harmful YouTube address in a schedule file | v266: the program ran. v267: the file is refused and the schedule does not change |
| Old hymnal file, its password, keys or plain Cebuano hymns in the repository | None found in 17,364 stored objects of all branches (1.15 GB); the search did find a known word put in as a control |
| Activation: open once, close the browser, no internet, open again | Opens without a question |
| Password of installation A in installation B | Refused. B opens with its own password |

**The security work first made the start slower, and this was corrected.** With a policy in the page, Chrome asked for the scripts one by
one. On a weak signal the first visit took 6.7 s instead of 2.7 s. It is 2.7 s again, and `tests/network-lowend.mjs` now checks it.

## 7. What the owner should do
1. Turn on two-step sign-in (2FA) for the GitHub account, and protect the `main` branch.
2. Use a long password for the panel, and a computer account that others do not use.
3. Keep the `FOT-Admin` folder private, with a copy on another disk.
4. Never publish or send the older file `fot-cebuano-encrypted.json`.

## 8. Rules for later work
- No script inside a page and none in an attribute. Words of a person go through `esc()` or `textContent`.
- Every new import has a size limit, checks each field and changes nothing when the file is wrong. Add it to `tests/security-browser.mjs`.
- When a browser test fails with "Content Security Policy", correct the page, not the policy.
- Before a release: `node tests/run.mjs targeted security`, and `npm audit` for the test tools. A known serious fault in a tool is corrected before the release.

Sources: OWASP Top 10:2025, owasp.org/Top10/2025. OWASP ASVS 5.0.0, May 2025, github.com/OWASP/ASVS.
