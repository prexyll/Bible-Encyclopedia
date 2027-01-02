# The Cebuano hymnal: one password for each installation

## Set up once (administrator)
1. Open the panel ([ADMINISTRATOR.md](ADMINISTRATOR.md)) → **Cebuano hymnal**.
2. Choose `fot-cebuano-encrypted.json` and type its master password. Press **Set up the hymnal**.
3. Press **Publish**. Until then the Cebuano tab of the app says that the hymnal is not in this version yet.

The panel opens the file on your computer, makes new random keys, and makes a new locked file for the app. The old file is kept as it is
in the private folder. **Never publish the old file:** its master password can open it, and that password was sent in a chat.

## Give a password
1. The user opens **Hymnal → Bisaya (Cebuano)**, presses **Copy Machine ID** and sends it to you.
2. In the panel: **Activations → + New activation**. Paste the ID, type the owner, church and device, press **Generate Password**.
3. Press **Copy with instructions** and send it. The user pastes it once and presses **Activate**.

**Copy and paste.** Use the buttons, Ctrl+C and Ctrl+V (Mac: ⌘), or right-click. On a phone, hold the box. The whole message may be
pasted: the app and the panel find the password or the Machine ID in it. If a browser does not let a button copy, a box opens with the
text already chosen. A red line says what is wrong: a part is missing, a letter is wrong, or the password is for another installation.

It is permanent unless you choose an end date. The app never asks again: not after a restart, not after an update, not offline.
The password has 208 letters and numbers because it holds the key for that one installation and your signature. It is pasted, not typed.

**A new password is needed** after the browser data is cleared, in another browser, or on another computer. Each makes a new Machine ID.
An iPhone may clear the data of a website that is not used for weeks; adding the app to the Home Screen prevents that.

## Reissue and revoke
- **Reissue:** the same installation, for a lost password or another end date.
- **Revoke:** the hymnal closes on that device at its next update after you publish. With “also change the key” (recommended), later
  versions of the hymnal cannot be opened with the old key. All other installations go on by themselves.
- A device that never comes online again cannot be reached. Nothing can close it from far away.

## How it is protected
| What | Where |
|---|---|
| Hymn words in the app | `data/fot-cebuano-locked.js`, AES-256-GCM with a random key. No password opens this file by itself. |
| Identity of an installation | A P-256 key pair made in the browser. The private key cannot be exported. The Machine ID is the public key. |
| Activation password | The hymnal key wrapped for that one public key (ECDH, HKDF, AES-GCM), signed by the administrator (ECDSA P-256). |
| Check in the app | Signature, installation, end date and revoked list, before anything is opened. |
| Signing key, hymnal keys, list of activations | Only in the key vault in the administrator’s private folder, locked with the administrator password. |

Copied to another browser, an activation password fails: that browser does not have the private key.

This is not perfect protection against copying. A person who may read the hymns can always copy what is on the screen.
