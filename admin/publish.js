// Publish, Backup and Settings.
(() => {
  const { h, api, say, ask, sure, when, many, job, field, pages } = Panel;
  const WHAT = { new: 'New', changed: 'Changed', removed: 'Deleted' }, LANG_NAME = { en: '', tl: 'Tagalog', ceb: 'Cebuano' };

  pages.publish = async box => {
    const now = await api('status'), { changes, conflicts, hymnal } = now.pending, total = changes.length + (hymnal ? 1 : 0), out = h('div.job', { hidden: true, role: 'status' });
    const note = h('input', { type: 'text', maxLength: 300, placeholder: 'For example: corrected two references' }), target = now.live ? 'the live app, for everybody' : `the review branch “${now.branch}”`;
    const { kinds } = now.master.ready ? await api('listing') : { kinds: {} };
    const go = h('button.btn.main', { onclick: async () => {
      if (now.live && !await sure('Publish to the live app?', 'Everybody receives these changes with the next update.', 'Publish', false)) return;
      go.disabled = true;
      try {
        const r = await job('publish', { note: note.value }, out);
        out.append(...(r.nothing ? [h('p', h('b', 'There was nothing new to publish.'))] : [h('p', h('b', `Published ${many(r.changes + (r.hymnal ? 1 : 0), 'change')} to ${r.branch} as version ${r.version}.`)), h('p', r.branch === 'main' ? 'The live app shows it in a few minutes. Each device then updates by itself.' : 'The live app is not changed. It changes when this branch is merged into main.'), h('p.hint', `Commit ${r.commit.slice(0, 8)}`), r.compare ? h('p', h('a', { href: r.compare, target: '_blank', rel: 'noreferrer' }, 'See it on GitHub')) : null].filter(Boolean)));
        list.replaceChildren(); state.textContent = 'Everything you saved is published.'; say('Published.');
      } catch (error) { say(error.message, true); go.disabled = false; }
    } }, 'Publish');
    const state = h('p', total ? `${many(total, 'saved change')} ${total === 1 ? 'is' : 'are'} not published yet.` : 'Everything you saved is published.');
    const list = h('ul.rows', ...changes.map(c => h('li', h('a.row', { href: c.what === 'removed' ? '#/history' : Lessons.href(c.kind, c.item, c.language) }, h('b.no', WHAT[c.what]), h('span', h('b', Words.plain(c.title)), h('small', [kinds[c.kind]?.one, LANG_NAME[c.language]].filter(Boolean).join(', ')))))), hymnal ? h('li', h('a.row', { href: '#/cebuano' }, h('b.no', 'New'), h('span', h('b', 'Cebuano hymnal (locked file)')))) : null);
    box.replaceChildren(h('div.page', h('h1', 'Publish'), now.problem ? h('div.banner', h('p', now.problem), h('button.btn', { onclick: async () => { await job('refresh', {}, out).catch(() => {}); Panel.open(); } }, 'Try again')) : null,
      state, list,
      conflicts.length ? h('div.banner', h('p', 'The app has a newer text of these than your master, so they are not published: ' + conflicts.map(c => Words.plain(c.title)).join(', ') + '.')) : null,
      now.drafts.length ? h('p.hint', `${many(now.drafts.length, 'lesson')} still ${now.drafts.length === 1 ? 'has' : 'have'} unsaved changes. Those are not published.`) : null,
      total ? h('div.viewbox', field('A note for the record (not needed)', note), h('p', `It goes to ${target}. Only the files of these changes are sent.`), now.node && now.git ? null : h('p.wrong', `${now.git ? 'Node.js' : 'Git'} was not found on this computer. Publishing needs it.`), h('div.tools', go, h('a.btn', { href: '/app/', target: '_blank' }, 'Try the app with these changes'))) : h('p', h('a.btn', { href: '/app/', target: '_blank' }, 'Open the app as it is now')), out));
  };

  pages.backup = async box => {
    const { backups, folder } = await api('backup'), size = n => n > 1e6 ? (n / 1e6).toFixed(0) + ' MB' : Math.round(n / 1e3) + ' KB';
    const back = async b => {
      const lessons = h('input', { type: 'checkbox', checked: true }), hymns = h('input', { type: 'checkbox' }), has = b.holds.includes('vault.json');
      const ok = await ask({ title: 'Put this backup back?', danger: true, ok: 'Put back', body: [h('p', b.name), h('label.still', lessons, ' The lessons and English hymns (the master)'), has ? h('label.still', hymns, ' The Cebuano hymnal, its keys and the list of activations') : null, h('p', 'What you have now is kept as a new backup first.')], go: async () => { const parts = [lessons.checked && 'lessons', hymns.checked && 'hymnal'].filter(Boolean); if (!parts.length) throw Error('Choose what to put back.'); await api('backup', { restore: b.name, parts }); if (hymns.checked) Panel.lockVault(); return true; } });
      if (ok) { say('The backup is in use again.'); Panel.open(); }
    };
    const make = h('button.btn.main', { onclick: async () => { make.disabled = true; try { await api('backup', { make: true }); say('Backup made and checked.'); Panel.open(); } catch (error) { say(error.message, true); make.disabled = false; } } }, 'Make a backup now');
    box.replaceChildren(h('div.page', h('div.headrow', h('h1', 'Backup'), make), h('p.hint', 'The panel makes one by itself at the first save of each day, and keeps the last seven of those. Backups you make stay until you delete them yourself.'), h('p', 'They are in this folder. Copy one to a USB drive now and then: ', h('code', folder)),
      h('ul.rows', ...backups.map(b => h('li.row', h('span', h('b', b.name), h('small', `${size(b.size)}${b.holds.includes('vault.json') ? ', with the Cebuano hymnal and activations (locked)' : ''}`)), h('button.btn', { onclick: () => back(b) }, 'Put back…')))), backups.length ? null : h('p', 'No backup yet.')));
  };

  pages.settings = async box => {
    const now = await api('status'), { log, whole } = await api('log'), out = h('div.job', { hidden: true, role: 'status' });
    const db = now.master, place = value => h('input', { type: 'text', value, placeholder: 'C:\\…\\fot-master.sqlite', spellcheck: false });
    const pick = input => h('button.btn', { type: 'button', onclick: async () => { try { const { path: p } = await api('pick'); if (p) { input.value = p; input.focus(); } } catch (error) { say(error.message, true); } } }, 'Choose a file…');
    // Asked at the first set-up, and again only when the database is missing or cannot be opened.
    const path = place(db.path), use = async () => { try { await api('master', { path: path.value }); say('This database is connected. The panel opens it by itself from now on.'); Panel.open(); } catch (error) { say(error.message, true); } };
    const other = async () => {
      const next = place('');
      const to = await ask({ title: 'Change Database', ok: 'Change', body: [h('p', 'Only for working with another database. Your saved lessons are in the one that is connected now:'), h('p', h('code', db.path)), h('p', 'That file stays as it is, and a backup of it is made first.'), field('Place of the other database', next), pick(next)], go: async () => {
        if (!next.value.trim()) throw Error('Choose the other database first.');
        const { lost } = await api('master', { compare: next.value });
        if (!lost) await api('master', { path: next.value, change: true });
        return { path: next.value, lost };
      } });
      if (!to) return;
      if (to.lost) {
        if (!await sure('Leave your saved changes behind?', `${many(to.lost, 'saved change')} of the connected database ${to.lost === 1 ? 'is' : 'are'} not in the file you chose. You will not see ${to.lost === 1 ? 'it' : 'them'} there.`, 'Change all the same')) return;
        await api('master', { path: to.path, change: true });
      }
      say('The other database is connected.'); Panel.open();
    };
    const update = h('button.btn.main', { onclick: async () => { update.disabled = true; try { await job('update', {}, out); say('The database is up to date and connected.'); Panel.open(); } catch (error) { say(error.message, true); update.disabled = false; } } }, 'Bring it up to date');
    const branch = h('input', { type: 'text', value: now.branch === 'main' ? '' : now.branch, placeholder: 'content-review', spellcheck: false });
    const live = async on => {
      if (!on) { await api('settings', { live: false }); return Panel.open(); }
      const password = h('input', { type: 'password', autocomplete: 'current-password', required: true });
      const ok = await ask({ title: 'Publish straight to the live app?', ok: 'Turn on', danger: true, body: [h('p', 'Every Publish then goes to everybody. Without this, Publish goes to a review branch, and the live app stays as it is.'), field('Administrator password', password)], go: async () => { await api('settings', { live: true, password: password.value }); return true; } });
      if (ok) Panel.open();
    };
    const change = async () => {
      const old = h('input', { type: 'password', autocomplete: 'current-password', required: true }), one = h('input', { type: 'password', autocomplete: 'new-password', required: true, minLength: 10 }), two = h('input', { type: 'password', autocomplete: 'new-password', required: true });
      const ok = await ask({ title: 'Change the administrator password', ok: 'Change', body: [field('Password now', old), field('New password', one, 'At least 10 letters.'), field('The same again', two)], go: async () => {
        if (one.value !== two.value) throw Error('The two new passwords are not the same.');
        let next = {}; if (now.vault) { Panel.password ||= old.value; next = await Hymnal.newPassword(one.value); }
        await api('password', { old: old.value, new: one.value, box: next.box }); next.use?.(); Panel.password = one.value; return true;
      } });
      if (ok) say('The password is changed.');
    };
    box.replaceChildren(h('div.page', h('h1', 'Settings'),
      h('section.viewbox.database', h('h2', 'Database (SQLite master)'),
        db.path ? h('p', h(`b.db-${db.ready ? 'on' : 'off'}`, { connected: 'Connected', old: 'Must be brought up to date', missing: 'Not found', unreadable: 'Cannot be opened' }[db.state])) : null, db.path ? h('p', h('code', db.path)) : null,
        h(db.state === 'missing' || db.state === 'unreadable' ? 'p.wrong' : 'p', db.text, db.ready ? ` ${db.revisions ? `${many(db.revisions, 'saved change')}, the last on ${when(db.last)}.` : 'No change is saved yet.'}` : ''),
        db.ready ? h('p.hint', 'The panel opens this database by itself each time it starts.') : null,
        db.state === 'none' || db.state === 'missing' || db.state === 'unreadable' ? [field('Place of the file on this computer', path), h('div.tools', pick(path), h('button.btn.main', { onclick: use }, 'Use this file'), db.path ? h('button.btn', { onclick: async () => { await job('refresh', {}, out).catch(() => {}); Panel.open(); } }, 'Try again') : null)]
          : h('div.tools', db.state === 'old' ? update : null, h('button.btn', { onclick: () => other().catch(e => say(e.message, true)) }, 'Change Database…')),
        db.state === 'old' ? h('p.hint', 'A new file is made and compared with the app. The file you chose is not changed.') : null, out),
      h('section.viewbox', h('h2', 'Where Publish sends the changes'), h('p', now.live ? 'To the live app (main): everybody receives them.' : 'To a review branch. The live app does not change.'), field('Name of the review branch', branch), h('div.tools', h('button.btn', { onclick: async () => { try { await api('settings', { branch: branch.value }); say('Saved.'); Panel.open(); } catch (error) { say(error.message, true); } } }, 'Use this branch'), h('button.btn', { onclick: () => live(!now.live).catch(e => say(e.message, true)) }, now.live ? 'Publish to the review branch again' : 'Publish straight to the live app…')),
        now.problem ? h('p.wrong', now.problem) : null, h('p.hint', `Git: ${now.git ? 'found' : 'not found'}. Node.js: ${now.node ? 'found' : 'not found'}. The sign-in to GitHub is the one of Git on this computer; the panel keeps no GitHub password or token.`)),
      h('section.viewbox', h('h2', 'Administrator password'), h('p', 'It opens this panel and the key vault of the Cebuano hymnal.'), h('button.btn', { onclick: change }, 'Change the password…'), h('p.hint', 'Private folder: ', h('code', now.folder))),
      h('section.viewbox', h('details', h('summary', h('b', 'What was done in this panel')), whole ? h('p.hint', 'Private: it stays on this computer, and nothing in it can be changed or removed from here.') : h('p.wrong', 'This record was changed from outside the panel. Compare it with an earlier backup.'), h('ul.plain', ...log.map(x => h('li', `${when(x.at)}: ${x.what}`)))))));
  };
})();
