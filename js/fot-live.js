// The congregation's screen: projected content only. It takes its picture from the Control Center window that opened it.
(() => {
  const CHANNEL = 'fot-live-v1';
  const local = location.protocol === 'file:';
  const target = local ? '*' : location.origin;
  const fullscreen = document.getElementById('fullscreen'), tools = document.getElementById('tools'), help = document.getElementById('help');
  const screen = FOTSlides.create(document.getElementById('stage'), { muted: false, follow: true });
  screen.set({ standby: { kind: 'logo' } });
  // Tells the operator what is really on this screen.
  let now = { screen: 'slide', content: 'standby' };
  // The size of this screen goes with it, so the text can be divided to suit it.
  const size = () => ({ width: innerWidth, height: innerHeight });
  const report = () => window.opener?.postMessage({ channel: CHANNEL, action: 'shown', ...now, ...size() }, target);
  let resting;
  const resized = () => { clearTimeout(resting); resting = setTimeout(report, 100); };
  addEventListener('resize', resized); document.addEventListener('fullscreenchange', resized);
  const letters = step => window.opener?.postMessage({ channel: CHANNEL, action: 'zoom', step }, target);
  document.getElementById('smaller').onclick = () => letters(-1);
  document.getElementById('larger').onclick = () => letters(1);
  addEventListener('keydown', e => { if (e.key === '+' || e.key === '=') letters(1); else if (e.key === '-') letters(-1); });

  fullscreen.onclick = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch { fullscreen.textContent = 'Fullscreen unavailable'; }
  };
  document.addEventListener('fullscreenchange', () => { fullscreen.textContent = document.fullscreenElement ? 'Exit Fullscreen' : 'Fullscreen'; });

  let timer;
  const wake = () => {
    tools.classList.remove('quiet'); document.body.classList.remove('quiet'); clearTimeout(timer);
    timer = setTimeout(() => { tools.classList.add('quiet'); document.body.classList.add('quiet'); }, 3000);
  };
  addEventListener('mousemove', wake); addEventListener('keydown', wake); wake();

  addEventListener('message', event => {
    if (!window.opener || event.source !== window.opener || event.data?.channel !== CHANNEL) return;
    if (!local && event.origin !== location.origin) return;
    const data = event.data;
    if (data.action === 'pair') window.opener.postMessage({ channel: CHANNEL, action: 'ready', ...size() }, target);
    else if (data.action === 'state' && data.state) {
      screen.set(data.state);
      now = { screen: data.state.screen, content: data.state.standby ? 'standby' : data.state.slide ? 'slide' : 'none' };
      report();
    } else if (data.action === 'ping') report();
    else if (data.action === 'media') screen.toggleMedia();
  });
  addEventListener('pagehide', () => window.opener?.postMessage({ channel: CHANNEL, action: 'bye' }, target));
  if (window.opener) window.opener.postMessage({ channel: CHANNEL, action: 'hello' }, target);
  else help.textContent = 'Open this screen from the Presentation Control Center.';
})();
