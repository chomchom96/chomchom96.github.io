/* 화면 전환과 밝기 전환. 주소의 #이름 하나로 홈의 구역과 작업 화면을 오간다. */
(function () {
  const { $, all } = PF;
  const home = $('#home'), panel = $('#project'), works = PF.works;
  let current = -1, returnY = 0, lastTile = 0;

  // 밝기: 기본은 시스템 설정을 따르고, 버튼으로 바꾼 값만 기억한다.
  const root = document.documentElement, themeBtn = $('#theme');
  const system = matchMedia('(prefers-color-scheme: dark)');
  const isDark = () => root.dataset.theme ? root.dataset.theme === 'dark' : system.matches;
  const label = () => { themeBtn.textContent = isDark() ? '라이트' : '다크'; };
  try { const saved = localStorage.getItem('pf-theme'); if (saved === 'dark' || saved === 'light') root.dataset.theme = saved; } catch (e) { /* 저장소를 못 쓰면 이번 방문에만 적용 */ }
  themeBtn.onclick = () => {
    root.dataset.theme = isDark() ? 'light' : 'dark';
    try { localStorage.setItem('pf-theme', root.dataset.theme); } catch (e) { /* 위와 같음 */ }
    label();
  };
  system.addEventListener('change', label);
  label();

  PF.initHome();

  function route() {
    const id = decodeURIComponent(location.hash.slice(1));
    const i = works.findIndex(w => w.id === id), from = current;
    if (from === -1 && i >= 0) returnY = scrollY;
    if (from >= 0) lastTile = from;
    current = i;
    PF.leaveStudy();
    panel.replaceChildren();
    panel.hidden = $('#pages').hidden = i < 0;
    home.hidden = $('#links').hidden = i >= 0;
    if (i < 0) {
      document.title = '조용운 포트폴리오 | 고객 현장까지 가는 프로덕트 엔지니어';
      if (from >= 0) {
        if (PF.remeasureBoard) PF.remeasureBoard();
        const tile = all('.tile')[lastTile];
        if (!id || id === 'work') {
          window.scrollTo(0, returnY);
          const r = tile.getBoundingClientRect();
          if (r.top > innerHeight || r.bottom < 70) tile.scrollIntoView({ block: 'center' });
          tile.focus({ preventScroll: true });
        } else {
          const target = document.getElementById(id);
          if (target) target.scrollIntoView();
        }
      }
      return;
    }
    const w = works[i], n = works.length;
    document.title = `${w.title} | 조용운 포트폴리오`;
    $('#prev').href = '#' + works[(i + n - 1) % n].id;
    $('#next').href = '#' + works[(i + 1) % n].id;
    w.render(w);
    window.scrollTo(0, 0);
    panel.focus({ preventScroll: true });
  }
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  addEventListener('hashchange', route);
  route();
})();
