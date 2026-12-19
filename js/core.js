/* 공용 도구와 개인 정보. 이름과 연락처는 여기 한 곳만 고치면 된다. */
window.PF = {
  me: { name: '조용운', email: 'cyy8071@gmail.com', github: 'github.com/chomchom96', company: 'AlgorithmLABS' },
};
(function () {
  const P = window.PF;
  P.$ = (s, r = document) => r.querySelector(s);
  P.all = (s, r = document) => Array.from(r.querySelectorAll(s));
  P.seq = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
  P.esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  P.clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  P.reduced = matchMedia('(prefers-reduced-motion: reduce)');
  P.svg = (w, h, inner, mode = 'meet') =>
    `<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid ${mode}" aria-hidden="true">${inner}</svg>`;
  P.arrow = '<svg class="go" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.65" aria-hidden="true"><path d="M5 19 19 5M5 5h14v14"/></svg>';

  // 짧은 알림 한 줄
  const alertEl = document.createElement('div');
  alertEl.id = 'alert';
  alertEl.setAttribute('role', 'status');
  let timer;
  P.notify = msg => {
    if (!alertEl.isConnected) document.body.append(alertEl);
    clearTimeout(timer);
    alertEl.textContent = msg;
    timer = setTimeout(() => (alertEl.textContent = ''), 1800);
  };

  P.all('[data-me]').forEach(el => {
    const key = el.dataset.me, v = P.me[key];
    if (!v) return;
    const href = el.tagName === 'DD' && (key === 'email' ? 'mailto:' + v : key === 'github' ? 'https://' + v : '');
    if (!href) { el.textContent = v; return; }
    const a = document.createElement('a');
    a.href = href; a.textContent = v;
    if (key === 'github') { a.target = '_blank'; a.rel = 'noopener'; }
    el.replaceChildren(a);
  });
})();
