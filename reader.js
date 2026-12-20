(() => {
  const endpoint = 'https://script.google.com/macros/s/AKfycbwVb1vuCIYRCg1heQ7NfNxajCim11U4sXLd2_Wur33cAieuLpoRQB2ci10Kq3FtQqQq/exec';
  const key = 'tcj.reader.v1';
  const form = document.querySelector('#reader-form');
  const main = document.querySelector('main');
  const show = () => {
    form.hidden = true;
    main.hidden = false;
  };
  try { if (localStorage.getItem(key) === 'yes') return show(); } catch {}
  form.hidden = false;
  form.addEventListener('submit', async event => {
    event.preventDefault();
    const button = form.querySelector('button');
    const status = form.querySelector('[role=status]');
    if (button.disabled) return;
    const data = new URLSearchParams(new FormData(form));
    if (!data.get('reader').trim() || !data.get('country').trim()) {
      status.textContent = '请填写姓名和国家或地区。';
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
      try { localStorage.setItem(key, 'yes'); } catch {}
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
