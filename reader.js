(() => {
  const endpoint = 'https://script.google.com/macros/s/AKfycbwVb1vuCIYRCg1heQ7NfNxajCim11U4sXLd2_Wur33cAieuLpoRQB2ci10Kq3FtQqQq/exec';
  const key = 'tcj.reader.v1';
  const form = document.querySelector('#reader-form');
  const main = document.querySelector('main');
  const show = () => {
    form.hidden = true;
    main.hidden = false;
  };
  const remember = () => {
    try { localStorage.setItem(key, 'yes'); } catch {}
  };
  const registered = () => {
    try { return localStorage.getItem(key) === 'yes'; } catch { return false; }
  };
  // Use a top-level round trip so partitioned third-party storage is not needed.
  const peer = {
    'https://thaichinesejournal.org': 'https://thaichinesejournal.com',
    'https://thaichinesejournal.com': 'https://thaichinesejournal.org'
  }[location.origin];
  const page = /^\/(reprints|translations)\.html$/.exec(location.pathname);
  const pending = 'tcj.pending:' + location.pathname;
  if (location.hash?.startsWith('#tcj:')) {
    const reply = /^#tcj:([a-f0-9]{32}):([01])$/.exec(location.hash);
    let original = location.pathname + location.search;
    try {
      const saved = JSON.parse(sessionStorage.getItem(pending));
      sessionStorage.removeItem(pending);
      if (reply && saved && saved.id === reply[1] && Date.now() - saved.time < 120000) {
        original += saved.suffix;
        if (reply[2] === '1') remember();
      }
    } catch {}
    history.replaceState(history.state, '', original);
  } else if (!registered() && peer && page && window.top === window.self) {
    try {
      const id = Array.from(crypto.getRandomValues(new Uint8Array(16)), n => n.toString(16).padStart(2,'0')).join('');
      sessionStorage.setItem(pending, JSON.stringify({
        id, time: Date.now(), suffix: location.search + location.hash
      }));
      location.replace(peer + '/reader-check.html#' + page[1] + ':' + id);
      return;
    } catch { /* The local form remains usable if storage is blocked. */ }
  }
  if (registered()) return show();
  window.addEventListener('pageshow', () => { if (registered()) show(); });
  window.addEventListener('storage', e => { if (e.key === key && registered()) show(); });
  form.hidden = false;
  form.addEventListener('submit', async event => {
    event.preventDefault();
    const button = form.querySelector('button');
    const status = form.querySelector('[role=status]');
    if (button.disabled) return;
    const data = new URLSearchParams(new FormData(form));
    if (!data.get('reader').trim() || !data.get('country').trim() || !data.get('unit').trim()) {
      status.textContent = '请完整填写姓名、国家或地区以及工作单位或学校。';
      return;
    }
    data.set('site', location.hostname);
    button.disabled = true;
    status.textContent = '正在登记，请稍候……';
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 30000);
    try {
      if (!endpoint) throw Error();
      const response = await fetch(endpoint, {method:'POST', body:data, credentials:'omit', signal:controller.signal});
      if (!response.ok || (await response.json()).ok !== true) throw Error();
      remember();
      form.reset();
      show();
      main.querySelector('h1').setAttribute('tabindex','-1');
      main.querySelector('h1').focus();
    } catch {
      status.textContent = '登记未成功，请检查网络和填写内容后重试。';
    } finally {
      clearTimeout(timer);
      button.disabled = false;
    }
  });
})();
