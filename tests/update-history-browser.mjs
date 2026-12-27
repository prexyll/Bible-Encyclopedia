// Readers who stayed away: every release older than the previous one updates by itself to this one.
// The steps are those of update-browser.mjs.
process.env.FOT_UPDATE = 'history';
await import('./update-browser.mjs');
