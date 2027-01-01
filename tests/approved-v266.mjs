// v266 (asked for by the owner, 2027-01-01): larger letters in the Tribulation chart (docs/v266/README.md). js/tribulation.js is new since
// v265 and not locked; of the files an older release locks, only the version number is different. Undo exactly that.
export function beforeV266(file, source) {
  return source.replaceAll('?v=266', '?v=265').replace("textContent = 'v266'", "textContent = 'v265'").replace('id="fot-version">v266<', 'id="fot-version">v265<');
}
