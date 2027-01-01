// v264 (hotfix asked for by the owner, 2027-01-01): every reading plan begins with Genesis 1-3 (docs/v264/README.md).
// No file that an older release locks has other changes than the version number. Undo exactly that.
export function beforeV264(file, source) {
  return source.replaceAll('?v=264', '?v=263').replace("textContent = 'v264'", "textContent = 'v263'").replace('id="fot-version">v264<', 'id="fot-version">v263<');
}
