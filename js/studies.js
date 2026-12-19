/* 작업 네 건의 화면. 조작, 결과, 근거를 같은 틀로 반복한다.
   화면에서 도는 계산은 모두 이 페이지를 위해 새로 쓴 코드이고 제품 코드를 옮긴 것이 아니다. */
(function () {
  const { $, all, seq, esc, svg, clamp, reduced } = PF;
  const MONO = "ui-monospace,'SFMono-Regular',Menlo,Consolas,monospace";
  let leave = [];                      // 화면을 떠날 때 정리할 것들
  PF.leaveStudy = () => { leave.forEach(f => f()); leave = []; };

  /* ---------- 표지 그림 ---------- */
  function portalArt() {
    const tile = (x, y, w, h, kind) => kind === 'me'
      ? `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="5" fill="#55e0c7"/>`
      : `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="5" fill="none" stroke="${kind === 'des' ? '#d3c2ff' : '#ffd0a3'}" stroke-width="2.4" stroke-dasharray="${kind === 'des' ? '2 6' : '10 7'}"/>`;
    const apps = ['me', 'me', 'me', 'me', 'other', 'other', 'other'];
    return svg(1060, 460, `
      <rect x="150" y="58" width="600" height="342" rx="7" fill="none" stroke="#fff" stroke-width="2.4"/>
      ${tile(166, 74, 568, 42, 'me')}${tile(166, 128, 120, 256, 'me')}
      <rect x="298" y="128" width="436" height="256" rx="6" fill="none" stroke="#ffffff80" stroke-width="2" stroke-dasharray="5 6"/>
      ${apps.map((k, i) => tile(312 + (i % 4) * 104, 142 + Math.floor(i / 4) * 116, 92, 104, k)).join('')}
      ${[['me', 58], ['me', 128], ['me', 198], ['me', 268], ['des', 338]].map(([k, y]) => tile(800, y, 150, 56, k)).join('')}
      <path d="M750 156H800M750 226H800" stroke="#fff" stroke-width="2"/>
      <g font-family="${MONO}" font-size="15" fill="#fff" letter-spacing="2"><text x="150" y="42">PORTAL = 1 NODE</text><text x="950" y="437" text-anchor="end">26 / 31</text></g>
      ${seq(31, i => `<rect x="${150 + i * 19.4}" y="424" width="13" height="13" rx="2" ${i < 26 ? 'fill="#d5ff2a"' : 'fill="none" stroke="#d5ff2a" stroke-width="1.6"'}/>`)}`, 'slice');
  }
  function poster(i, detail = false) {
    const title = PF.docs[i].title;
    const mark = (x, y) => `<g stroke="#151316" fill="none" transform="translate(${x} ${y})"><path d="M-16 0H16M0 -16V16" stroke-width="2"/><circle r="9"/></g>`;
    const font = "'Wanted Sans Variable','Apple SD Gothic Neo','Malgun Gothic','Noto Sans KR',sans-serif";
    const glyph = (pos, j, stroke, fill) => `<text font-family="${font}" font-weight="900" font-size="308" x="${pos}" y="318" text-anchor="middle" stroke="${stroke}" stroke-width="${fill === 'none' ? 1.35 : 6}" fill="${fill}">${title[j]}</text>`;
    return svg(1000, 430, `<defs><pattern id="halftone${+detail}" width="6" height="6" patternUnits="userSpaceOnUse"><circle r="1.55" cx="3" cy="3" fill="#191621"/></pattern></defs>
      <g font-family="${MONO}" font-weight="600" font-size="17" letter-spacing="1" fill="#151316">
      <text x="122" y="47">TYPE SPECIMEN</text><text x="873" y="47" text-anchor="end">문자의 구조</text></g>
      ${seq(5, n => glyph(231 + n * 17, 0, '#12121c', 'none') + glyph(761 - n * 17, 1, '#e8300f', 'none'))}
      ${glyph(332, 0, '#161216', '#161216') + glyph(665, 1, '#e8300f', '#e8300f')}
      <rect x="114" y="368" width="772" height="35" fill="url(#halftone${+detail})"/>
      <rect x="465" y="366" width="70" height="41" fill="#e8300f"/>
      <path d="M478 385h44m-9 -9 10 9-10 9" stroke="#fff" fill="none" stroke-width="3"/>
      ${mark(57, 46) + mark(943, 46) + mark(57, 385) + mark(943, 385)}`, detail ? 'meet' : 'slice');
  }
  function digitsArt() {
    const row = (y, tail, extra) => `<text x="952" y="${y}" ${extra}>1203632984716502${tail}</text>`;
    return svg(1000, 430, `
      <g font-family="${MONO}" font-weight="700" font-size="172" text-anchor="end" textLength="1830">
        ${seq(4, n => `<text x="${952 - (3 - n) * 12}" y="${190 - (3 - n) * 10}" fill="none" stroke="#c4d0ff" stroke-width="1.3" opacity="${.28 + n * .24}">120363298471650238</text>`)}
        <rect x="744" y="232" width="212" height="158" rx="4" fill="#d5ff2a"/>
        ${row(366, '<tspan fill="#14217b">40</tspan>', 'fill="#fff"')}
      </g>
      <g font-family="${MONO}" font-size="16" fill="#fff" letter-spacing="1.5"><text x="48" y="44">JSON.PARSE</text><text x="952" y="44" text-anchor="end">FLOAT64</text></g>`, 'slice');
  }
  function raceArt() {
    const x0 = 90, W = 820, sw = W / 16, pw = W * 0.395 / 2.08;
    return svg(1000, 430, `
      ${seq(16, i => `<rect x="${x0 + i * sw}" y="${66 + i * 9}" width="${sw - 3}" height="6" rx="2" fill="#8cafff"/>`)}
      ${seq(16, i => `<rect x="${x0}" y="${246 + i * 9}" width="${pw}" height="6" rx="2" fill="#d5ff2a"/>`)}
      <path d="M${x0} 50V398M${x0 + W} 50V398" stroke="#ffffff55" stroke-dasharray="3 5"/>
      <g font-family="${MONO}" font-size="15" fill="#fff" letter-spacing="1.5"><text x="${x0 + 12}" y="228">SEQUENTIAL 2.08s</text><text x="${x0 + pw + 14}" y="320">PARALLEL 0.395s</text><text x="${x0 + W - 10}" y="392" text-anchor="end">16 SECRETS</text></g>`, 'slice');
  }

  /* ---------- 공통 틀 ---------- */
  function frame(w, controls) {
    // logic과 proof는 [라벨, 문장] 목록이면 짝으로 끊어 그리고, 문자열이면 그대로 둔다
    const pts = (x, cls) => Array.isArray(x) ? `<dl class="pts${cls ? ' ' + cls : ''}">${x.map(([k, v]) => `<div${k === '돌아보면' ? ' class="back"' : ''}><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>` : (x || '');
    const i = PF.works.indexOf(w), next = PF.works[(i + 1) % PF.works.length];
    $('#project').innerHTML = `<div class="top" style="--ground:${w.ground};--fg:${w.fg}${w.em ? `;--em:${w.em}` : ''}"><div class="wrap">
      <div class="spread"><h1>${w.h1}</h1><div class="mono">${w.kind}<br>${w.tags.join('　/　')}</div></div>
      <p class="intro">${w.intro}</p></div>
      ${w.art ? '<div class="visual art" id="visual" aria-hidden="true"></div>' : '<div class="wrap"><div class="visual" id="visual"></div></div>'}
      <div class="wrap artnote spread"><span id="status" role="status"></span><span class="mono">${w.stamp}</span></div></div>
      <div class="wrap" style="--main:${w.main}"><div class="tools">${controls}</div>
      <div class="notes"><section>
        <div class="over">문제</div><h2>${w.question}</h2>${w.desc}
        <h3>푼 방법</h3><div class="flow">${w.steps.map(s => `<b>${s}</b>`).join('<span aria-hidden="true">→</span>')}</div>
        ${pts(w.logic)}${w.extra || ''}
      </section><section>
        <div class="over">결과</div><div id="readings" aria-live="polite"></div>
        <div class="over proof">근거</div>${w.proofTop || ''}${pts(w.proof, 'small')}
      </section></div>
      <div class="pagefoot"><a href="#work">↖ 작업 목록</a><a href="#${next.id}">${next.title}　→</a></div></div>`;
  }
  const press = (buttons, on) => buttons.forEach((b, j) => b.setAttribute('aria-pressed', on(j)));

  /* ---------- 1. Carry-In ---------- */
  const OWN = { me: '직접 만든 부분', other: '다른 팀의 앱', des: '디자이너' };
  const parts = {
    shell: ['포털 셸', '샌드박스 노드 1개', 'me', '화면 전체가 캔버스의 샌드박스 노드 하나에 들어가는 바닐라 웹 앱입니다. 기능 파트를 6개에서 47개로 키웠고, 조립 스크립트가 문법 검사를 거쳐 한 파일로 합칩니다.'],
    head: ['머리줄, 로그인', '공용 셸', 'me', '모든 앱이 복사해 싣는 공용 셸의 일부입니다. 시작할 때 사용자에 묶인 세션을 받아 와서, 앱을 옮겨 다녀도 대화가 이어집니다.'],
    menu: ['좌측 메뉴', '공용 셸 애드온', 'me', '다른 팀 앱을 고치지 않고 메뉴를 넣는 방법입니다. 포털이 메뉴 목록을 게시하고 셸이 읽어 그립니다. 현장 화면 31개 중 26개에 넣었고 실패는 0건입니다.'],
    admin: ['관리 화면', '8개 영역', 'me', '사용 현황, 권한, 사용자, 공지, 안내서, 피드백, 채팅 지침, 대화 내역을 다루는 화면입니다.'],
    mail: ['메일 요약', '업무 앱', 'me', '요약에 원문에 없는 단어가 섞이는 원인을 글자 인코딩 문제로 좁혔습니다. 읽지 못한 글자가 조용히 지워지고 모델이 그 빈칸을 메우고 있었습니다.'],
    dart: ['공시 요약', '업무 앱', 'me', '조회용 워크플로우 3개와 분석 워크플로우로 구성했습니다. 목록이 검색 조건을 무시하던 원인은 현장 화면과 직접 호출 결과를 대조해 찾았습니다.'],
    doc: ['문서 비교', '업무 앱', 'me', '문서를 비교하고 초안을 쓰는 에이전트 앱입니다. 캔버스 워크플로우로 직접 구성했습니다.'],
    chat: ['홈 채팅', '업무 앱', 'me', '전체, 부서, 개인 단위 지침을 조합해 사용자마다 다르게 적용하는 포털 홈의 채팅입니다.'],
    rule: ['사내 문서 검색', '다른 팀', 'other', '코드는 건드리지 않았습니다. 공용 셸만 실어서 메뉴, 권한, 사용 기록이 포털과 이어지게 했습니다.'],
    kid: ['서식 검토', '다른 팀', 'other', '개정 문서를 원본 서식째 고치는 도구를 만들어 붙였습니다. 작업 목록의 In Print가 그 도구입니다.'],
    draft: ['초안 작성', '다른 팀', 'other', '셸 교체 안내 페이지를 따로 만들어, 담당 팀이 자기 앱에 직접 실을 수 있게 했습니다.'],
    perm: ['권한 확인 API', '워크플로우', 'me', '앱이 열릴 때 권한을 묻는 API입니다. 부서 단위 부여와 회수 뒤 재확인까지 포털과 API에 반영했습니다.'],
    usage: ['사용 현황 집계', '워크플로우', 'me', '앱은 한 줄 호출로 기록을 남기고, 집계는 새벽에 접어 정리합니다. 10만 행을 덮어쓰다 워커가 메모리 초과로 죽는 것을 보고 하루치 원본과 새벽 접기로 나눴습니다.'],
    addr: ['주소 설정', '데이터셋', 'me', '폐쇄망에 반입할 기회가 제한돼 있어서, 포털을 다시 게시하지 않고도 연결 주소를 바꿀 수 있게 설정을 데이터셋으로 뺐습니다.'],
    figma: ['Figma 시안', '디자이너', 'des', '시안은 디자이너의 몫입니다. 구현한 화면을 편집 가능한 Figma 레이어로 재현해 돌려줘서, 시안과 실제 화면이 어긋나지 않게 했습니다.'],
  };
  // 포털 축소판에 쓰는 예시 데이터. 사람, 부서, 문서, 수치는 모두 지어낸 것이다.
  const MENU = [['law', '사내 문서 검색', 'rule'], ['mail', '메일 요약', 'mail'], ['docs', '문서 비교', 'doc'], ['dart', '공시 요약', 'dart'], ['draft', '초안 작성', 'draft'], ['product', '서식 검토', 'kid']];
  const ADMIN = [['dash', '대시보드', 'admin'], ['perm', '권한 관리', 'perm']];
  const VIEWERS = [{ name: '한서윤', dept: '기획팀', admin: true, label: '관리자' }, { name: '문지호', dept: '영업팀', admin: false, label: '일반 직원' }];
  const DEPTS = ['기획팀', '영업팀', '분석팀', '검토팀'];
  const ASKS = ['이 포털에서 어떤 업무를 도와받을 수 있습니까?', '첨부한 문서를 세 줄로 요약해 주십시오.'];
  const MAILS = [
    { from: '정하윤', dept: '분석팀', title: '주간 보고 자료 검토 요청', gist: '주간 보고 자료 초안 검토 요청', topic: '검토 요청', todo: '보고 자료 검토 의견 회신', due: '금요일' },
    { from: '오세민', dept: '지원팀', title: '개정 업무 기준 안내', gist: '업무 기준 개정, 다음 달 1일 시행', topic: '규정 안내', todo: '부서 교육 일정 회신', due: '다음 주 수요일' },
    { from: '정하윤', dept: '분석팀', title: '분기 보고서 표 수정본', gist: '보고서 표 두 개의 수치 정정', topic: '검토 요청' },
    { from: '배도현', dept: '운영팀', title: '주말 시스템 점검 공지', gist: '토요일 밤 시스템 점검, 조치 불필요', topic: '시스템 공지' },
  ];
  const SUMS = ['발신자별', '업무별', '할 일 중심'];
  const FILINGS = [['한빛전자', '분기보고서', '11월 14일'], ['서해건설', '사업보고서', '3월 21일'], ['누리바이오', '반기보고서', '8월 14일']];
  const DOCOUT = [
    ['변경 요약', '<ul><li>보고 기한이 5영업일에서 3영업일로 줄었습니다.</li><li>점검 주기가 반기에서 분기로 바뀌었습니다.</li><li>제7조에 위임 전결 조항이 새로 생겼습니다.</li></ul>'],
    ['신구 대비표', '<table><thead><tr><th>조항</th><th>개정 전</th><th>개정 후</th></tr></thead><tbody><tr><td>제4조 보고 기한</td><td>5영업일 이내</td><td><mark>3영업일</mark> 이내</td></tr><tr><td>제6조 점검 주기</td><td>반기 1회</td><td><mark>분기</mark> 1회</td></tr><tr><td>제7조 위임 전결</td><td>없음</td><td><mark>신설</mark></td></tr></tbody></table>'],
    ['숫자·기한 변경', '<ul><li>5영업일 → 3영업일 (제4조)</li><li>반기 1회 → 분기 1회 (제6조)</li></ul>'],
  ];
  const SERIES = [[31, 36, 34, 41, 45, 43, 52], Array.from({ length: 30 }, (_, i) => Math.round(23 + i * .95 + 5 * Math.sin(i * 1.3)))];
  const USAGE = [['메일 요약', 41, 132], ['공시 요약', 23, 71], ['문서 비교', 19, 44]];

  function carry(w) {
    const btn = id => `<button type="button" class="part ${parts[id][2]} p-${id}" data-id="${id}" aria-pressed="false">${parts[id][0]}<small>${parts[id][1]}</small></button>`;
    frame(w, `<div class="group" role="group" aria-label="보기"><button class="btn" type="button" data-view="0">포털 화면</button><button class="btn" type="button" data-view="1">구조도</button></div>
      <div class="group" id="viewers" role="group" aria-label="보는 사람"><span class="glabel">보는 사람</span>${VIEWERS.map((p, k) => `<button class="btn" type="button" data-viewer="${k}">${p.label}</button>`).join('')}</div>
      <div class="legend"><span class="k-me"><i></i>직접 제작</span><span class="k-other"><i></i>다른 팀</span><span class="k-des"><i></i>디자이너</span></div>`);
    $('#visual').innerHTML = `<div class="mapwrap"><div>
      <div class="mini" id="mini">
        <div class="m-side"><button type="button" class="m-logo" data-go="home">AI 포털</button><nav id="m-nav" aria-label="포털 메뉴"></nav></div>
        <div class="m-head"><span>공지 2</span><span>안내서</span><span>피드백</span><span class="m-user" id="m-user"></span></div>
        <div class="m-main" id="m-main"></div>
      </div>
      <div class="map" id="map" hidden>
        <div class="frame">${btn('shell')}${btn('head')}<div class="p-col">${btn('menu')}${btn('admin')}</div>
          <div class="slot"><div class="cap">가운데 칸에 뜨는 배포 앱</div>${['mail', 'dart', 'doc', 'chat', 'rule', 'kid', 'draft'].map(btn).join('')}</div></div>
        <div class="side"><div class="cap">화면 뒤에서 받치는 것</div>${['perm', 'usage', 'addr', 'figma'].map(btn).join('')}</div>
      </div></div><div><div class="info" id="info"></div>
        <div class="owners" id="owners" role="group" aria-label="지금 보이는 화면에서 누가 만든 부분인지"></div></div></div>`;
    const mini = $('#mini'), main = $('#m-main'), viewBtns = all('[data-view]'), viewerBtns = all('[data-viewer]');
    const fast = () => reduced.matches;
    const perms = { law: null, mail: null, docs: null, dart: ['기획팀', '분석팀'], draft: null, product: ['검토팀'] };   // null은 전체 허용
    const can = (k, who) => !perms[k] || perms[k].includes(who.dept);
    const menuOf = who => MENU.filter(m => can(m[0], who));
    const partOf = k => k === 'home' ? 'chat' : MENU.concat(ADMIN).find(m => m[0] === k)[2];
    const picked = new Set([0, 1, 2]);
    let view = 'home', v = 0, sumMode = 0, mailOut = '', filing = 0, analyzed = false, docOut = -1, days = 0, thread = null, timer = 0, typing = 0;
    leave.push(() => { clearTimeout(timer); clearInterval(typing); });

    function pick(id, zone) {
      const [name, , own, text] = parts[id];
      all('.part', $('#visual')).forEach(b => b.setAttribute('aria-pressed', b.dataset.id === id));
      mini.dataset.hl = zone || '';
      mini.dataset.own = own;
      $('#info').innerHTML = `<div class="who">${OWN[own]}</div><h3>${name}</h3><p>${text}</p>`;
      $('#status').textContent = `${name}　/　${OWN[own]}`;
    }
    function drawNav(fresh) {
      const me = VIEWERS[v], item = ([k, name]) => `<button type="button" data-go="${k}"${view === k ? ' aria-current="page"' : ''}${k === fresh ? ' class="fresh"' : ''}>${name}</button>`;
      $('#m-nav').innerHTML = menuOf(me).map(item).join('') + (me.admin ? `<div class="m-grp">관리</div>${ADMIN.map(item).join('')}` : '');
      $('#m-user').innerHTML = `<b>${me.name}</b> ${me.dept}`;
    }
    function drawOwners() {
      const cur = partOf(view);
      $('#owners').innerHTML = [['head', 'head'], ['menu', 'side'], [cur, 'main']].map(([id, zone]) =>
        `<button type="button" class="part ${parts[id][2]}" data-id="${id}" data-zone="${zone}" aria-pressed="false">${zone === 'main' ? '지금 화면: ' : ''}${parts[id][0]}<small>${OWN[parts[id][2]]}</small></button>`).join('');
    }
    function summary() {
      const list = MAILS.filter((_, i) => picked.has(i));
      if (sumMode === 2) {
        const todo = list.filter(x => x.todo);
        return todo.map(x => `<li><b><i class="box"></i>${x.todo}</b><span>${x.due}까지, ${x.from}</span></li>`).join('')
          + (list.length - todo.length ? `<li><span>조치할 것이 없는 메일 ${list.length - todo.length}통</span></li>` : '');
      }
      const groups = new Map();
      list.forEach(x => { const key = sumMode ? x.topic : `${x.from} (${x.dept})`; groups.set(key, (groups.get(key) || []).concat(x)); });
      return Array.from(groups, ([name, xs]) => `<li><b>${name} ${xs.length}통</b><span>${xs.map(x => x.gist).join('. ')}.</span></li>`).join('');
    }
    const line = (data, wd, ht) => {
      const max = Math.max(...data), x = i => 4 + i * (wd - 8) / (data.length - 1), y = n => ht - 6 - (n / max) * (ht - 20);
      return `<svg viewBox="0 0 ${wd} ${ht}" role="img" aria-label="일별 활성 사용자 예시. 마지막 날 ${data[data.length - 1]}명"><path d="M4 ${ht - 6}H${wd - 4}" stroke="#dfe3e8"/><polyline points="${data.map((n, i) => `${x(i).toFixed(1)},${y(n).toFixed(1)}`).join(' ')}" fill="none" stroke="#2146f6" stroke-width="2" stroke-linejoin="round"/><circle cx="${x(data.length - 1)}" cy="${y(data[data.length - 1])}" r="3.5" fill="#2146f6" stroke="#fff" stroke-width="2"/></svg>`;
    };
    const heat = (d, h) => Math.max(Math.exp(-((h - 2) ** 2) / 3), .85 * Math.exp(-((h - 6.5) ** 2) / 4)) * (1 - d * .07);
    const screens = {
      home: () => `<div class="m-home"><h4><b>${VIEWERS[v].name}님,</b> 무엇을 도와드릴까요?</h4>
        <div class="m-asks">${ASKS.map((q, k) => `<button type="button" data-ask="${k}">${q}</button>`).join('')}</div>
        <div class="m-thread" aria-live="polite">${thread ? `<p class="q">${esc(thread.q)}</p><p class="a"><span id="m-a">${thread.done ? esc(thread.a) : ''}</span>${thread.done ? thread.links.map(([k, name]) => `<button type="button" data-go="${k}">${name}</button>`).join('') : ''}</p>` : ''}</div>
        <form class="m-form" id="m-form"><label class="sr" for="m-q">질문</label><input id="m-q" autocomplete="off" maxlength="60"><button type="submit">보내기</button></form></div>`,
      mail: () => `<div class="m-two"><div>
          <div class="m-sub">받은 메일 ${MAILS.length}</div>
          ${MAILS.map((m, i) => `<label class="m-mail"><input type="checkbox" data-mail="${i}"${picked.has(i) ? ' checked' : ''}><span><b>${m.from}</b> ${m.dept}<em>${m.title}</em></span></label>`).join('')}
        </div><div>
          <div class="m-sub">요약 방식</div>
          <div class="m-seg" role="group" aria-label="요약 방식">${SUMS.map((s, k) => `<button type="button" data-sum="${k}" aria-pressed="${sumMode === k}">${s}</button>`).join('')}</div>
          <button type="button" class="m-go" data-act="sum"${picked.size ? '' : ' disabled'}>${picked.size ? `${picked.size}통 요약하기` : '메일을 고르세요'}</button>
          <div class="m-out" aria-live="polite">${mailOut === 'wait' ? '<div class="m-skel"><i></i><i></i><i></i></div>' : mailOut ? `<ul class="m-sum">${mailOut}</ul>` : '<p class="m-empty">메일을 고르고 방식을 정한 뒤 요약하기를 누르세요.</p>'}</div>
        </div></div>`,
      dart: () => `<div class="m-three"><div>
          <div class="m-sub">공시 찾기</div>
          ${FILINGS.map(([co, kind, day], i) => `<button type="button" class="m-row" data-filing="${i}" aria-pressed="${filing === i}"><b>${co}</b>${kind}<em>${day}</em></button>`).join('')}
        </div><div class="m-doc">
          <b>${FILINGS[filing][0]} ${FILINGS[filing][1]}</b><small>원문</small>
          <div class="m-lines"><i></i><i></i><i style="width:70%"></i><i class="tb"></i><i></i><i style="width:55%"></i></div>
        </div><div>
          <div class="m-sub">AI 분석</div>
          ${analyzed === 'wait' ? '<div class="m-skel"><i></i><i></i><i></i></div>' : analyzed ? `<ul class="m-sum"><li><b>핵심 사실</b><span>주력 부문 매출이 지난해 같은 기간보다 늘었습니다.</span><span class="src">근거: 사업의 내용</span></li><li><b>눈여겨볼 점</b><span>차입금 만기가 내년 상반기에 몰려 있습니다.</span><span class="src">근거: 재무에 관한 사항</span></li></ul><button type="button" class="m-go line" data-act="analyze">다시 분석</button>` : '<p class="m-empty">이 공시를 AI로 정리합니다.</p><button type="button" class="m-go" data-act="analyze">분석 시작</button>'}
        </div></div>`,
      docs: () => `<div class="m-docs"><div class="m-sub">첨부 2개: 업무 기준 개정 전, 개정 후</div>
        <div class="m-seg" role="group" aria-label="바로 쓰기">${DOCOUT.map(([name], k) => `<button type="button" data-doc="${k}" aria-pressed="${docOut === k}">${name}</button>`).join('')}</div>
        <div class="m-out" aria-live="polite">${docOut < 0 ? '<p class="m-empty">위에서 바로 쓰기를 누르면 개정 전후 문서를 비교한 결과가 나옵니다.</p>' : `<div class="m-result">${DOCOUT[docOut][1]}</div>`}</div></div>`,
      other: () => `<div class="m-other"><b>다른 팀이 만든 앱입니다</b><p>남의 화면이라 여기에는 싣지 않았습니다. 이 앱 안에서 직접 만든 것은 머리줄과 좌측 메뉴, 사용 기록을 포털과 잇는 공용 셸입니다.</p></div>`,
      dash: () => `<div class="m-dash"><div class="m-bar"><div class="m-sub">사용 현황</div><div class="m-seg" role="group" aria-label="기간">${['7일', '30일'].map((s, k) => `<button type="button" data-days="${k}" aria-pressed="${days === k}">${s}</button>`).join('')}</div></div>
        <dl class="m-nums"><div><dt>오늘 사용자</dt><dd>52명</dd></div><div><dt>7일 활성 사용자</dt><dd>118명</dd></div><div><dt>호출 실패율</dt><dd>0.8%</dd></div><div><dt>연동 상태</dt><dd>정상</dd></div></dl>
        <div class="m-charts"><figure><figcaption>일별 활성 사용자</figcaption>${line(SERIES[days], 300, 96)}</figure>
          <figure><figcaption>시간대별 사용자, 8시부터 19시</figcaption><div class="m-heat" role="img" aria-label="요일과 시간대별 사용자 예시. 오전 10시와 오후 2시 무렵이 가장 붐빔">${seq(5, d => seq(12, h => `<i style="opacity:${(.1 + .9 * heat(d, h)).toFixed(2)}"></i>`))}</div></figure></div>
        <table><thead><tr><th>에이전트</th><th class="n">사용자</th><th class="n">실행</th></tr></thead><tbody>${USAGE.map(([a, b, c]) => `<tr><td>${a}</td><td class="n">${b}명</td><td class="n">${c}회</td></tr>`).join('')}</tbody></table></div>`,
      perm: () => `<div class="m-perm"><div class="m-sub">에이전트별 사용 권한</div>
        ${MENU.map(([k, name]) => `<div class="m-prow"><b>${name}</b>
          <span class="m-seg" role="group" aria-label="${name} 사용 범위"><button type="button" data-scope="${k}:all" aria-pressed="${!perms[k]}">전체</button><button type="button" data-scope="${k}:some" aria-pressed="${!!perms[k]}">지정</button></span>
          <span class="m-depts">${perms[k] ? DEPTS.map(d => `<button type="button" data-dept="${k}:${d}" aria-pressed="${perms[k].includes(d)}">${d}</button>`).join('') : '<em>모든 부서</em>'}</span></div>`).join('')}
        <p class="m-check">${VIEWERS[1].label} ${VIEWERS[1].name}(${VIEWERS[1].dept})에게 보이는 메뉴 ${menuOf(VIEWERS[1]).length}개: ${menuOf(VIEWERS[1]).map(m => m[1]).join(', ') || '없음'}</p></div>`,
    };
    const body = () => (screens[view] || screens.other)();
    // 같은 화면 안에서 상태만 바뀔 때. 누른 단추에 초점을 돌려준다.
    function refresh(t) {
      const key = t && Object.keys(t.dataset)[0], q = key && `[data-${key}="${t.dataset[key]}"]`;
      main.innerHTML = body();
      const again = q && main.querySelector(q);
      if (again) again.focus({ preventScroll: true });
    }
    function show(k, quiet) {
      const me = VIEWERS[v], moved = (ADMIN.some(a => a[0] === k) && !me.admin) || (MENU.some(m => m[0] === k) && !can(k, me));
      view = moved ? 'home' : k;
      clearInterval(typing);
      if (thread) thread.done = true;
      drawNav();
      main.innerHTML = body();
      main.scrollTop = 0;
      if (!quiet && !fast()) main.firstElementChild.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 280, easing: 'cubic-bezier(.16,1,.3,1)' });
      drawOwners();
      pick(partOf(view), 'main');
      if (moved) $('#status').textContent = `${me.name}님에게는 그 메뉴의 권한이 없어 홈으로 돌아왔습니다`;
    }
    function ask(q, a, links) {
      clearInterval(typing);
      thread = { q, a, links, done: fast() };
      refresh();
      if (thread.done) return;
      let n = 0;
      const mine = thread;
      typing = setInterval(() => {
        const el = $('#m-a');
        if (!el || thread !== mine) return clearInterval(typing);
        el.textContent = a.slice(0, n += 2);
        if (n >= a.length) { clearInterval(typing); mine.done = true; refresh(); }
      }, 20);
    }
    function later(set, t) {          // 잠깐 뼈대를 보였다가 결과를 낸다
      clearTimeout(timer);
      set('wait'); refresh(t);
      timer = setTimeout(() => { if (!main.isConnected) return; set(true); refresh(t); }, fast() ? 0 : 520);
    }
    mini.addEventListener('click', e => {
      const t = e.target.closest('button');
      if (!t) return;
      const d = t.dataset, me = VIEWERS[v];
      if (d.go) return show(d.go);
      if (d.ask === '0') { const h = hello(); ask(h.q, h.a, h.links); }
      else if (d.ask === '1') ask(ASKS[1], '이 축소판에서는 첨부를 받지 않습니다. 개정 전후 문서를 비교하는 화면은 여기서 볼 수 있습니다.', can('docs', me) ? [['docs', '문서 비교']] : []);
      else if (d.sum) { sumMode = +d.sum; mailOut = ''; refresh(t); }
      else if (d.act === 'sum') later(s => { mailOut = s === 'wait' ? s : summary(); }, t);
      else if (d.filing) { filing = +d.filing; analyzed = false; refresh(t); }
      else if (d.act === 'analyze') later(s => { analyzed = s; }, t);
      else if (d.doc) { docOut = +d.doc; refresh(t); }
      else if (d.days) { days = +d.days; refresh(t); }
      else if (d.scope || d.dept) {
        const [k, what] = (d.scope || d.dept).split(':'), name = MENU.find(m => m[0] === k)[1], had = can(k, me);
        if (d.scope) perms[k] = what === 'all' ? null : (perms[k] || [me.dept]);
        else perms[k] = perms[k].includes(what) ? perms[k].filter(x => x !== what) : perms[k].concat(what);
        const has = can(k, me);
        drawNav(has && !had ? k : '');
        refresh(t);
        $('#status').textContent = d.scope ? `${name}: ${perms[k] ? '지정한 부서만 사용' : '전체 사용'}` : `${name}: ${what} ${perms[k].includes(what) ? '부여' : '회수'}`;
        if (has !== had) $('#status').textContent += `　/　${me.name}님 메뉴에서 ${has ? '다시 보입니다' : '사라졌습니다'}`;
      }
    });
    mini.addEventListener('change', e => {
      const i = e.target.dataset.mail;
      if (i === undefined) return;
      if (e.target.checked) picked.add(+i); else picked.delete(+i);
      mailOut = '';
      refresh(e.target);
    });
    mini.addEventListener('submit', e => {
      e.preventDefault();
      const q = $('#m-q').value.trim();
      if (q) ask(q, '이 화면은 축소판이라 위의 예시 질문 두 개에만 답합니다.', []);
    });
    $('#visual').addEventListener('click', e => {
      const b = e.target.closest('.part');
      if (b) pick(b.dataset.id, b.dataset.zone);
    });
    function mode(i) {
      press(viewBtns, j => j === i);
      mini.hidden = $('#owners').hidden = !!i;
      $('#map').hidden = !i;
      $('#viewers').hidden = !!i;
      pick(i ? 'shell' : partOf(view), i ? '' : 'main');
    }
    viewBtns.forEach((b, i) => b.onclick = () => mode(i));
    viewerBtns.forEach((b, i) => b.onclick = () => {
      v = i; thread = hello();
      press(viewerBtns, j => j === i);
      show(view);
      if (view !== 'home' || !$('#status').textContent.includes('권한')) $('#status').textContent = `${VIEWERS[v].name}(${VIEWERS[v].dept})으로 보는 중　/　메뉴 ${menuOf(VIEWERS[v]).length + (VIEWERS[v].admin ? ADMIN.length : 0)}개`;
    });
    const hello = () => ({ q: ASKS[0], a: `지금 권한으로 쓸 수 있는 업무는 ${menuOf(VIEWERS[v]).length}가지입니다. 눌러서 바로 열 수 있습니다.`, links: menuOf(VIEWERS[v]).map(m => [m[0], m[1]]), done: true });
    press(viewerBtns, j => j === 0);
    thread = hello();
    show('home', true);
    mode(0);

    $('#readings').innerHTML = `<p class="lead2">현장 화면 31개 중 26개에 메뉴 삽입, 실패 0</p>
      <div class="units" style="--per:16;margin-top:16px" role="img" aria-label="31개 중 26개">${seq(31, i => `<i${i < 26 ? ' class="hot"' : ''}></i>`)}</div>
      <p class="fine">남은 5개는 끼울 구간이 없는 화면이었고, 교체 도구가 이를 구분해 보고합니다.</p>
      <ul class="facts" style="margin-top:22px">
        <li><b>파트 6개 → 47개</b><span>9월 30일에서 12월 5일까지. AI 코딩 에이전트와 함께 작성하고 범위와 구조, 반입 여부는 직접 결정</span></li>
        <li><b>회귀 시험 137건</b><span>브라우저 e2e 스크립트와 함께 반입 전에 돌리는 검증</span></li>
        <li><b>55건 중 48건</b><span>이 현장에서 나와 공용 제품에 머지된 PR</span></li>
      </ul>`;
  }

  /* ---------- 2. In Print ---------- */
  // ZIP 읽기와 쓰기. 바뀐 항목만 다시 압축하고 나머지는 원본의 압축 바이트를 그대로 옮긴다.
  const DOCXML = 'word/document.xml';
  const pipe = async (bytes, stream) => new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(stream)).arrayBuffer());
  async function unzip(u8) {
    const dv = new DataView(u8.buffer, u8.byteOffset, u8.byteLength);
    const u16 = p => dv.getUint16(p, true), u32 = p => dv.getUint32(p, true);
    let e = u8.length - 22;
    while (e >= 0 && u32(e) !== 0x06054b50) e--;
    if (e < 0) throw new Error('ZIP 끝 표식 없음');
    const out = [];
    let p = u32(e + 16);
    for (let i = u16(e + 10); i > 0; i--) {
      const method = u16(p + 10), nl = u16(p + 28), off = u32(p + 42);
      const name = new TextDecoder().decode(u8.subarray(p + 46, p + 46 + nl));
      const start = off + 30 + u16(off + 26) + u16(off + 28);
      const raw = u8.subarray(start, start + u32(p + 20));
      out.push({ name, method, stamp: u32(p + 12), crc: u32(p + 16), raw, data: method ? await pipe(raw, new DecompressionStream('deflate-raw')) : raw });
      p += 46 + nl + u16(p + 30) + u16(p + 32);
    }
    return out;
  }
  let crcTable;
  function crc32(u8) {
    crcTable = crcTable || Uint32Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; });
    let c = ~0;
    for (let i = 0; i < u8.length; i++) c = crcTable[(c ^ u8[i]) & 255] ^ (c >>> 8);
    return ~c >>> 0;
  }
  async function zip(entries) {
    const enc = new TextEncoder(), files = [], dir = [];
    let at = 0;
    for (const en of entries) {
      const name = enc.encode(en.name);
      const head = new DataView(new ArrayBuffer(30)), cen = new DataView(new ArrayBuffer(46));
      head.setUint32(0, 0x04034b50, true); head.setUint16(4, 20, true); head.setUint16(6, 0x800, true); head.setUint16(8, en.method, true);
      head.setUint32(10, en.stamp, true); head.setUint32(14, en.crc, true); head.setUint32(18, en.raw.length, true); head.setUint32(22, en.data.length, true);
      head.setUint16(26, name.length, true);
      cen.setUint32(0, 0x02014b50, true); cen.setUint16(4, 20, true); cen.setUint16(6, 20, true); cen.setUint16(8, 0x800, true); cen.setUint16(10, en.method, true);
      cen.setUint32(12, en.stamp, true); cen.setUint32(16, en.crc, true); cen.setUint32(20, en.raw.length, true); cen.setUint32(24, en.data.length, true);
      cen.setUint16(28, name.length, true); cen.setUint32(42, at, true);
      files.push(head.buffer, name, en.raw);
      dir.push(cen.buffer, name);
      at += 30 + name.length + en.raw.length;
    }
    const end = new DataView(new ArrayBuffer(22));
    end.setUint32(0, 0x06054b50, true); end.setUint16(8, entries.length, true); end.setUint16(10, entries.length, true);
    end.setUint32(12, dir.reduce((s, x) => s + x.byteLength, 0), true); end.setUint32(16, at, true);
    return new Uint8Array(await new Blob([...files, ...dir, end.buffer]).arrayBuffer());
  }
  const sameBytes = (a, b) => a.length === b.length && a.every((v, k) => v === b[k]);

  // 본문 XML을 문자열 그대로 다룬다. 글자가 든 자리만 바꾸므로 나머지 바이트는 건드리지 않는다.
  const unx = s => s.replace(/&(lt|gt|amp|quot|apos);/g, (_, k) => ({ lt: '<', gt: '>', amp: '&', quot: '"', apos: "'" }[k]));
  const enx = s => s.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
  const TNODE = /(<w:t(?:\s[^>]*)?>)([^<]*)<\/w:t>/g;
  const plain = frag => Array.from(frag.matchAll(TNODE), m => unx(m[2])).join('');
  function scan(xml) {
    return Array.from(xml.matchAll(/<w:p[ >][\s\S]*?<\/w:p>/g), pm => {
      const nodes = Array.from(pm[0].matchAll(TNODE), tm => ({ openAt: pm.index + tm.index, open: tm[1], at: pm.index + tm.index + tm[1].length, len: tm[2].length, text: unx(tm[2]) }));
      return { nodes, text: nodes.map(n => n.text).join('') };
    });
  }
  function locate(paras, word) {
    const hits = [];
    if (!word) return hits;
    paras.forEach((p, pi) => {
      for (let s = p.text.indexOf(word); s >= 0; s = p.text.indexOf(word, s + word.length)) {
        const runs = [];
        let from = 0;
        p.nodes.forEach((n, k) => { const to = from + n.text.length; if (to > from && from < s + word.length && to > s) runs.push(k); from = to; });
        hits.push({ p: pi, s, e: s + word.length, runs });
      }
    });
    return hits;
  }
  // 글자만 교체: 겹치는 첫 조각에 새 말을 넣고, 뒤 조각에서는 겹친 글자만 뺀다.
  function swapText(xml, word, next) {
    const paras = scan(xml), hits = locate(paras, word), writes = [], fresh = [];
    paras.forEach((p, pi) => {
      const mine = hits.filter(h => h.p === pi);
      let from = 0;
      mine.forEach((h, k) => fresh.push({ p: pi, s: h.s + k * (next.length - word.length), e: h.s + k * (next.length - word.length) + next.length }));
      if (mine.length) p.nodes.forEach((n, k) => {
        const to = from + n.text.length;
        let out = '', cur = from;
        for (const h of mine) {
          if (h.e <= from || h.s >= to) continue;
          out += p.text.slice(cur, Math.max(h.s, from)) + (h.s >= from ? next : '');
          cur = Math.min(h.e, to);
        }
        out += p.text.slice(cur, to);
        if (out !== n.text) writes.push({ n, k, p: pi, out });
        from = to;
      });
    });
    const lines = writes.map(w => ({ del: `<w:t>${enx(w.n.text)}</w:t>`, add: `<w:t>${enx(w.out)}</w:t>` }));
    writes.sort((a, b) => b.n.at - a.n.at).forEach(({ n, out }) => {
      const open = /^\s|\s$/.test(out) && !n.open.includes('xml:space') ? n.open.replace(/>$/, ' xml:space="preserve">') : n.open;
      xml = xml.slice(0, n.openAt) + open + enx(out) + xml.slice(n.at + n.len);
    });
    return { xml, hits, fresh, lines };
  }
  // 새로 쓰기: 글자만 뽑아 서식 없는 문단으로 다시 적는다. 처음 에이전트가 낸 결과를 축소해 재현한 것.
  function rewriteText(xml, word, next) {
    const hits = locate(scan(xml), word);
    const a = xml.indexOf('<w:body>') + 8, sect = xml.indexOf('<w:sectPr', a), b = sect > 0 ? sect : xml.indexOf('</w:body>');
    const rows = [];
    for (const m of xml.slice(a, b).matchAll(/<w:tbl>[\s\S]*?<\/w:tbl>|<w:p[ >][\s\S]*?<\/w:p>/g)) {
      if (m[0].startsWith('<w:tbl')) for (const r of m[0].matchAll(/<w:tr[ >][\s\S]*?<\/w:tr>/g)) rows.push(Array.from(r[0].matchAll(/<w:tc>[\s\S]*?<\/w:tc>/g), c => plain(c[0])).join(' | '));
      else rows.push(plain(m[0]));
    }
    const fresh = [];
    const body = rows.map((t, pi) => {
      for (let s = t.indexOf(word), k = 0; s >= 0; s = t.indexOf(word, s + word.length), k++) {
        const at = s + k * (next.length - word.length);
        fresh.push({ p: pi, s: at, e: at + next.length });
      }
      return `<w:p><w:r><w:t>${enx(t.split(word).join(next))}</w:t></w:r></w:p>`;
    }).join('');
    return { xml: xml.slice(0, a) + body + xml.slice(b), hits, fresh, lines: [] };
  }
  // 미리보기와 집계에 쓰는 구조. 여기서만 XML 파서를 쓴다.
  const WNS = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main';
  function readDoc(xml) {
    const doc = new DOMParser().parseFromString(xml, 'application/xml');
    const tag = (n, t) => Array.from(n.getElementsByTagNameNS(WNS, t));
    const paras = [];
    const para = (p, where) => {
      const runs = tag(p, 't').map(t => {
        const g = x => tag(t.parentNode, x)[0];
        return { text: t.textContent, color: g('color') ? g('color').getAttributeNS(WNS, 'val') : '', bold: !!g('b'), size: g('sz') ? +g('sz').getAttributeNS(WNS, 'val') / 2 : 0 };
      });
      const it = { i: paras.length, head: !!tag(p, 'pStyle').length, runs, where: where || `${paras.filter(x => !x.cell).length + 1}번째 문단`, cell: !!where };
      paras.push(it);
      return it;
    };
    const blocks = Array.from(tag(doc, 'body')[0].children).map(n =>
      n.localName === 'p' ? para(n)
        : n.localName === 'tbl' ? { rows: tag(n, 'tr').map((r, y) => tag(r, 'tc').map((c, x) => tag(c, 'p').map(p => para(p, `표 ${y + 1}행 ${x + 1}열`)))) }
          : null).filter(Boolean);
    const styled = paras.flatMap(p => p.runs).filter(r => r.color || r.bold || r.size);
    return { blocks, paras, tables: blocks.filter(b => b.rows).length, styled: styled.length, kinds: new Set(styled.map(r => `${r.color}/${r.bold}/${r.size}`)).size };
  }
  const STEPS = [['문단 탐색', '글자 범위 계산', '텍스트 교체', 'DOCX 저장'], ['글자만 추출', '문서 새로 작성', '서식 소실', 'DOCX 저장']];
  const QUICK = ['가을', '겨울', '봄날'];

  function print(w) {
    frame(w, `<div class="group" role="group" aria-label="고치는 방식"><button class="btn" type="button" data-mode="0">글자만 교체</button><button class="btn" type="button" data-mode="1">새로 쓰기</button></div>
      <span class="modehelp" id="modehelp"></span>
      <button class="btn" type="button" id="reset">원본으로</button>`);
    $('#visual').innerHTML = `<div class="press">
        <div class="editor">
          <form class="edit" id="edit" novalidate>
            <div class="f"><label for="find">찾을 말</label><input id="find" value="여름" maxlength="20" autocomplete="off" spellcheck="false" enterkeyhint="done"></div>
            <span class="to" aria-hidden="true">→</span>
            <div class="f"><label for="put">바꿀 말</label><input id="put" placeholder="예: 가을" maxlength="20" autocomplete="off" spellcheck="false" enterkeyhint="done" aria-describedby="edithelp"></div>
            <span class="quick">바로 넣기${QUICK.map(q => `<button type="button" data-q="${q}">${q}</button>`).join('')}</span>
            <p class="line" id="edithelp" role="status"></p>
          </form>
          <div class="paper" id="paper"><div class="sheet" id="sheet"><div class="skel" aria-hidden="true"><i></i><i></i><i></i><i></i></div></div><div class="scan" aria-hidden="true"></div></div>
        </div>
        <div class="bench">
          <ol class="ticker" id="steps"></ol>
          <div class="cap" id="piececap">예제 Word 파일을 푸는 중</div>
          <div class="pieces" id="pieces"></div>
          <div class="cap">본문 XML에서 바뀐 줄</div>
          <pre class="xmldiff" id="xmldiff" aria-live="polite"></pre>
        </div></div>`;
    const find = $('#find'), put = $('#put'), form = $('#edit'), help = $('#edithelp'), box = $('#readings');
    const modes = all('[data-mode]'), fast = () => reduced.matches;
    let base, baseXml, baseInfo, xml, mode = 0, token = 0, focus = 1, lost = false, lastLines = null, rows = null, size = 0, shown = '';
    let was = { active: false, next: '', key: '' }, wasChanged = false;
    leave.push(() => { token++; });

    const hex = c => /^[0-9a-f]{6}$/i.test(c) ? '#' + c : '';
    const coda = s => { const c = s.charCodeAt(s.length - 1) - 0xac00; return c >= 0 && c <= 11171 && c % 28 !== 0; };
    // 문단 글자 범위(ranges)를 조각 경계에 맞춰 잘라 표시한다. keep보다 뒤에 놓인 새 글자만 등장 전환을 받는다.
    function paraHTML(p, ranges, cls, keep) {
      const mine = ranges.filter(r => r.p === p.i);
      let from = 0;
      const runs = p.runs.map((r, k) => {
        const to = from + r.text.length;
        let out = '', cur = from;
        for (const m of mine) {
          if (m.e <= from || m.s >= to) continue;
          const a = Math.max(m.s, from), b = Math.min(m.e, to);
          out += esc(r.text.slice(cur - from, a - from)) + `<mark class="${cls}">${cls === 'new' ? Array.from(r.text.slice(a - from, b - from), (ch, j) => { const n = a - m.s + j; return `<i${n >= keep ? ` class="in" style="--n:${n - keep}"` : ''}>${esc(ch)}</i>`; }).join('') : esc(r.text.slice(a - from, b - from))}</mark>`;
          cur = b;
        }
        out += esc(r.text.slice(cur - from));
        from = to;
        const css = (hex(r.color) ? `color:${hex(r.color)};` : '') + (r.bold ? 'font-weight:800;' : '') + (r.size ? `font-size:calc(${r.size}*var(--u));line-height:1.25;` : '');
        return `<span class="run" data-k="${p.i}-${k}" style="${css}">${out}</span>`;
      }).join('');
      return `<p class="${p.head ? 'h' : ''}${p.runs.length > 1 ? ' multi' : ''}" data-b="${p.i}">${runs || '&nbsp;'}</p>`;
    }
    function sheetHTML(info, ranges, cls, keep) {
      return info.blocks.map(b => b.rows
        ? `<table data-b="t">${b.rows.map(r => `<tr>${r.map(c => `<td>${c.map(p => paraHTML(p, ranges, cls, keep)).join('')}</td>`).join('')}</tr>`).join('')}</table>`
        : paraHTML(b, ranges, cls, keep)).join('');
    }
    function piecesHTML(info, hot) {
      const p = info.paras[focus] || info.paras[0];
      $('#piececap').textContent = `${p.where}의 조각 ${p.runs.length}개`;
      return p.runs.map((r, k) => `<div class="piece${r.text ? '' : ' void'}${hot.includes(k) ? ' hit' : ''}" data-k="${k}">
        <b style="${r.text && hex(r.color) ? `color:${hex(r.color)}` : ''}">${r.text ? esc(r.text) : '비움'}</b>
        <small>${r.color || r.bold || r.size ? `${hex(r.color) ? `<i style="background:${hex(r.color)}"></i>${r.color} ` : ''}${r.bold ? '굵게 ' : ''}${r.size ? r.size + 'pt' : ''}` : '서식 없음'}</small></div>`).join('');
    }
    function steps(at) {
      $('#steps').innerHTML = STEPS[mode].map((s, k) => `<li class="${k < at ? 'done' : k === at ? 'on' : ''}">${s}</li>`).join('');
    }
    function diffHTML() {
      if (lastLines === null) return '<span class="dim">아직 고친 곳이 없습니다</span>';
      if (!lastLines.length) return `<span class="del">- 서식 있는 조각 ${baseInfo.styled}개, 표 ${baseInfo.tables}개</span>\n<span class="add">+ 서식 없는 문단만 남음</span>`;
      return lastLines.slice(0, 4).map(l => `<span class="del">- ${esc(l.del)}</span>\n<span class="add">+ ${esc(l.add)}</span>`).join('\n') + (lastLines.length > 4 ? `\n<span class="dim">외 ${lastLines.length - 4}줄</span>` : '');
    }
    function readings(animate) {
      const info = readDoc(xml);
      if (!rows) { box.innerHTML = `<p class="lead2">묶는 중</p><div class="zip" aria-hidden="true">${seq(17, () => '<i class="wait"></i>')}</div>`; return; }
      const kept = rows.filter(r => r.same).length, changed = rows.length - kept;
      const cur = new TextEncoder().encode(xml), org = base.find(e => e.name === DOCXML).data;
      let pre = 0, suf = 0;
      while (pre < org.length && pre < cur.length && org[pre] === cur[pre]) pre++;
      while (suf < org.length - pre && suf < cur.length - pre && org[org.length - 1 - suf] === cur[cur.length - 1 - suf]) suf++;
      const num = v => v.toLocaleString('ko-KR');
      const row = (name, a, b) => `<tr><td>${name}</td><td class="n">${a}</td><td class="n">${a === b ? b : `<span class="chg${lost ? ' bad' : ''}">${b}</span>`}</td></tr>`;
      box.innerHTML = `<p class="lead2">${!changed ? '원본과 같은 파일' : lost ? '글자는 맞지만 서식과 표가 사라짐' : changed === 1 ? '본문 XML 한 개만 변경' : `${changed}개 항목 변경`}</p>
        <div class="zip${animate ? ' check' : ''}" role="img" aria-label="ZIP 항목 ${rows.length}개 중 ${kept}개가 원본과 같음">${rows.map((r, k) => `<i class="${r.same ? '' : 'diff'}" style="--n:${k}" title="${esc(r.name)}"></i>`).join('')}</div>
        <p class="fine">${changed ? `고친 문서를 이 브라우저에서 다시 묶어 ${num(size)}바이트짜리 DOCX를 만들고, 그 파일을 다시 풀어 원본과 비교했습니다. ZIP 항목 <b>${rows.length}개 중 ${kept}개</b>가 바이트 단위로 같습니다.` : '말을 바꾸면 고친 문서를 다시 묶고, 그 파일을 풀어 원본과 바이트 단위로 비교합니다.'}</p>
        <table class="runs"><thead><tr><th>원본과 비교</th><th class="n">원본</th><th class="n">지금</th></tr></thead><tbody>
          ${row('표', baseInfo.tables + '개', info.tables + '개')}
          ${row('서식 있는 조각', baseInfo.styled + '개', info.styled + '개')}
          ${row('글자 서식 종류', baseInfo.kinds + '종', info.kinds + '종')}
          <tr><td>본문 XML</td><td class="n">${num(org.length)}B</td><td class="n">${num(cur.length)}B</td></tr>
        </tbody></table>
        <p class="fine">${changed ? `본문 XML은 앞 ${num(pre)}바이트와 뒤 ${num(suf)}바이트가 원본 그대로이고, 그 사이 ${num(cur.length - pre - suf)}바이트만 다릅니다.` : '본문 XML도 원본과 같습니다.'}</p>
        <ul class="ziplist">${rows.map(r => `<li class="${r.same ? '' : 'diff'}"><span>${esc(r.name)}</span><span>${r.same ? '같음' : '다름'}　${num(r.size)}B</span></li>`).join('')}</ul>`;
    }
    // 고친 본문으로 DOCX를 다시 묶고, 그 파일을 풀어 원본과 항목별로 비교한다.
    async function save() {
      const snap = xml;
      const entries = snap === baseXml ? base : await Promise.all(base.map(async e => {
        if (e.name !== DOCXML) return e;
        const data = new TextEncoder().encode(snap);
        return { ...e, method: 8, data, crc: crc32(data), raw: await pipe(data, new CompressionStream('deflate-raw')) };
      }));
      const file = await zip(entries), back = await unzip(file);
      if (snap !== xml) return false;
      size = file.length;
      rows = base.map(e => { const y = back.find(z => z.name === e.name); return { name: e.name, size: y ? y.data.length : 0, same: !!y && sameBytes(e.data, y.data) }; });
      return true;
    }
    // 입력이 바뀔 때마다 원본에서 다시 계산해 바로 그린다. 기다리는 단계가 없고, 전환은 그린 뒤에 얹는다.
    function update(how) {
      if (!baseXml) return;
      const word = find.value, next = put.value.replace(/[\u0000-\u001f]/g, '');
      const hits = locate(scan(baseXml), word);
      const active = !!(word && next && hits.length && word !== next);
      const res = active ? (mode ? rewriteText : swapText)(baseXml, word, next) : null;
      const sheet = $('#sheet'), paper = $('#paper'), move = !fast() && how !== 'init';
      const where = move ? new Map(all('[data-k], [data-b]', sheet).map(el => [el.dataset.k || 'b' + el.dataset.b, el.getBoundingClientRect()])) : null;
      const wasLost = lost, key = word + '\n' + mode;
      xml = active ? res.xml : baseXml;
      lost = active && !!mode;
      lastLines = active ? res.lines : null;
      shown = active ? `${word} → ${next}${hits.length > 1 ? ` ${hits.length}곳` : ''}` : '';
      all('.ghost', paper).forEach(g => g.remove());
      let ghost;
      if (move && wasLost !== lost) { ghost = sheet.cloneNode(true); ghost.removeAttribute('id'); ghost.classList.add('ghost'); paper.append(ghost); }
      const info = readDoc(xml), marks = active ? res.fresh : hits;
      if (marks.length) focus = marks[0].p;
      if (focus >= info.paras.length) focus = Math.min(1, info.paras.length - 1);
      // 이어서 치는 글자만 새로 등장시킨다. 조합 중이거나 지우는 중이면 등장 전환을 걸지 않는다.
      const keep = !active || fast() ? Infinity : !was.active || was.key !== key ? 0 : next.length > was.next.length ? was.next.length : Infinity;
      sheet.innerHTML = sheetHTML(info, marks, active ? 'new' : 'hit', keep);
      const now = info.paras[focus], org = baseInfo.paras[focus];
      const hot = !active ? (hits.find(h => h.p === focus) || { runs: [] }).runs
        : lost || !org || org.runs.length !== now.runs.length ? [] : now.runs.map((r, k) => r.text !== org.runs[k].text ? k : -1).filter(k => k >= 0);
      $('#pieces').innerHTML = piecesHTML(info, hot);
      $('#xmldiff').innerHTML = diffHTML();
      steps(active ? 3 : -1);
      $('#status').textContent = !active ? '원본 그대로' : lost ? `${shown}　/　서식과 표를 잃었습니다` : `${shown}　/　서식과 표는 그대로`;
      let msg, bad = false;
      if (!word) msg = '찾을 말을 입력하세요.';
      else if (!hits.length) { msg = `원본 문서에는 '${word}'${coda(word) ? '이라는' : '라는'} 말이 없습니다.`; bad = true; }
      else if (word === next) msg = '찾을 말과 바꿀 말이 같습니다.';
      else {
        const h = hits[0], span = h.runs.length, at = `${baseInfo.paras[h.p].where}${hits.length > 1 ? ` 등 ${hits.length}곳` : ''}`;
        msg = !next ? `${at}에 있고, 조각 ${span}개에 ${span > 1 ? '걸쳐' : '들어'} 있습니다. 바꿀 말을 치면 바로 바뀝니다.`
          : mode ? `${at}의 말을 바꾸면서 문서를 통째로 새로 썼습니다.`
            : span > 1 ? `${at}에서 바꿨습니다. 새 말은 첫 조각에 넣고, 걸쳐 있던 뒤 조각은 비웠습니다.` : `${at}에서 조각 안의 글자만 바꿨습니다.`;
      }
      help.textContent = msg;
      help.classList.toggle('bad', bad);
      $('#modehelp').textContent = mode ? '새로 쓰기는 처음 에이전트가 낸 결과를 축소해 재현한 것입니다.' : '';
      $('#reset').disabled = find.value === '여름' && !put.value && !mode;
      all('[data-q]').forEach(b => b.setAttribute('aria-pressed', put.value === b.dataset.q));
      if (move) {
        if (ghost) {
          ghost.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, easing: 'ease-out' }).finished.then(() => ghost.remove(), () => ghost.remove());
          sheet.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, easing: 'ease-out' });
        } else all('[data-k], [data-b]', sheet).forEach(el => {     // 자리가 밀리는 조각과 문단은 이전 위치에서 옮겨 보인다
          const a = where.get(el.dataset.k || 'b' + el.dataset.b), b = el.getBoundingClientRect();
          if (!a || el.querySelector('mark') || (Math.abs(a.left - b.left) < 1 && Math.abs(a.top - b.top) < 1)) return;
          el.animate([{ transform: `translate(${a.left - b.left}px,${a.top - b.top}px)` }, { transform: 'none' }], { duration: 200, easing: 'cubic-bezier(.16,1,.3,1)' });
        });
        if (how !== 'type' || was.active !== active) {
          all('.piece').forEach((el, k) => el.animate([{ opacity: .4, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 220, delay: k * 35, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' }));
          if (how !== 'type') $('.scan', paper).animate([{ transform: 'translateY(0)', opacity: 1 }, { transform: `translateY(${paper.clientHeight}px)`, opacity: .2 }], { duration: 300, easing: 'ease-in' });
        }
      }
      was = { active, next, key };
      readings();
      const mine = ++token;
      save().then(ok => {
        if (mine !== token || !$('#sheet')) return;
        if (ok) { const changed = rows.some(r => !r.same); readings(!fast() && changed !== wasChanged); wasChanged = changed; }
        else if (!rows) box.innerHTML = '<p class="lead2">다시 묶지 못했습니다</p><p class="fine">이 브라우저에서 압축에 실패했습니다. 문서 미리보기와 조각 표시는 그대로 쓸 수 있습니다.</p>';
        if (active) steps(4);
      }, () => {});
    }
    form.onsubmit = e => e.preventDefault();
    find.oninput = put.oninput = () => update('type');
    modes.forEach((b, k) => b.onclick = () => { mode = k; press(modes, j => j === k); update('mode'); });
    all('[data-q]').forEach(b => b.onclick = () => { put.value = b.dataset.q; update('chip'); });
    $('#reset').onclick = () => {
      find.value = '여름'; put.value = ''; mode = 0;
      press(modes, j => j === 0);
      update('reset');
      put.focus({ preventScroll: true });
    };
    press(modes, j => j === 0);
    steps(-1);
    $('#reset').disabled = true;
    box.innerHTML = `<p class="lead2">예제 파일을 푸는 중</p><div class="zip" aria-hidden="true">${seq(17, () => '<i class="wait"></i>')}</div>`;
    const mine = token;
    unzip(Uint8Array.from(atob(PF.docs[0].data), c => c.charCodeAt(0))).then(entries => {
      if (mine !== token || !$('#sheet')) return;
      base = entries;
      xml = baseXml = new TextDecoder().decode(entries.find(e => e.name === DOCXML).data);
      baseInfo = readDoc(baseXml);
      update('init');
      if (matchMedia('(pointer:fine)').matches) put.focus({ preventScroll: true });
    }).catch(() => {
      if (!$('#sheet')) return;
      $('#sheet').innerHTML = '<p class="h">예제 파일을 열지 못했습니다</p><p>이 브라우저에는 압축을 푸는 기능이 없어 Word 파일을 열 수 없습니다. 최신 Chrome, Edge, Safari, Firefox에서는 열립니다.</p>';
      $('#piececap').textContent = '조각을 읽지 못했습니다';
      help.textContent = '이 브라우저에서는 편집을 실행할 수 없습니다.';
      find.disabled = put.disabled = true;
      box.innerHTML = '<p class="lead2">확인하지 못함</p><p class="fine">아래 근거 표의 수치는 브라우저와 무관한 당시 판정 결과입니다.</p>';
    });
  }

  /* ---------- 3. Lost Digits ---------- */
  // 안전 범위 밖 정수만 문자열로 감싼다. early=true는 소수부를 새 정수로 다시 읽던 첫 배포판의 재현이다.
  function shield(text, early) {
    let out = '', i = 0;
    const n = text.length, digit = c => c >= '0' && c <= '9';
    while (i < n) {
      const c = text[i];
      if (c === '"') {
        let j = i + 1;
        while (j < n && text[j] !== '"') j += text[j] === '\\' ? 2 : 1;
        out += text.slice(i, j + 1); i = j + 1; continue;
      }
      if (c === '-' || digit(c)) {
        let j = i + (c === '-' ? 1 : 0), whole = true;
        while (j < n && digit(text[j])) j++;
        if (!early) {
          if (text[j] === '.') { whole = false; j++; while (j < n && digit(text[j])) j++; }
          if (text[j] === 'e' || text[j] === 'E') { whole = false; j++; if (text[j] === '+' || text[j] === '-') j++; while (j < n && digit(text[j])) j++; }
        }
        const tok = text.slice(i, j);
        out += whole && tok !== '-' && !Number.isSafeInteger(Number(tok)) ? `"${tok}"` : tok;
        i = j; continue;
      }
      out += c; i++;
    }
    return out;
  }
  const NUM = /^-?(0|[1-9]\d*)(\.\d+)?$/;
  const sheet = [
    ['120363298471650238', '9007199254740993', '1520.5', '"주문 120363298471650238 확인"'],
    ['120363298471650311', '4611686018427387905', '0.30000000000000004', '"재발행"'],
    ['120363298471651077', '90071992547409931', '88.125', '"ID 120363298471651077 참조"'],
    ['120363298471652946', '9007199254740991', '12.25', '"보류"'],
    ['120363298471653559', '1234567890123456', '4096.75', '"9007199254740993 문의"'],
    ['120363298471654203', '42', '0.1', '"완료"'],
  ];
  const sheetText = '[' + sheet.map(r => '[' + r.join(',') + ']').join(',') + ']';
  const diffMark = (raw, shown) => raw.length === shown.length
    ? Array.from(shown, (ch, k) => ch === raw[k] ? ch : `<s>${ch}</s>`).join('')
    : `<s>${esc(shown)}</s>`;
  function digits(w) {
    const presets = [['18자리 ID', '120363298471650238'], ['2<sup>53</sup> − 1', '9007199254740991'], ['2<sup>53</sup> + 1', '9007199254740993'], ['16자리 값', '1234567890123456'], ['소수', '0.30000000000000004']];
    frame(w, `<div class="field2"><label for="num">서버가 보낼 숫자</label><input id="num" aria-describedby="numhelp" inputmode="decimal" autocomplete="off" spellcheck="false" maxlength="24" value="120363298471650238"><span class="help" id="numhelp"></span></div>
      <div class="group" role="group" aria-label="예시 값">${presets.map(p => `<button class="btn" type="button">${p[0]}</button>`).join('')}</div>`);
    $('#visual').innerHTML = `<div class="digits">
      <div class="drow"><span class="mono">서버가 보낸 글자</span><div class="dval" id="d0"></div></div>
      <div class="drow"><span class="mono" id="l1"></span><div class="dval" id="d1"></div></div>
      <div class="drow"><span class="mono" id="l2"></span><div class="dval" id="d2"></div></div></div>`;
    const input = $('#num'), help = $('#numhelp'), pbtn = all('.tools .group .btn');
    function show(raw) {
      const plain = JSON.parse(`{"v":${raw}}`).v, kept = JSON.parse(shield(`{"v":${raw}}`)).v;
      const ps = String(plain), lost = NUM.test(raw) && !/[.eE]/.test(raw) && ps !== raw;
      $('#d0').textContent = raw;
      $('#d1').innerHTML = lost ? diffMark(raw, ps) : esc(ps);
      $('#d2').textContent = String(kept);
      $('#l1').textContent = `JSON.parse 결과　/　${lost ? '값이 바뀜' : '그대로'}`;
      $('#l2').textContent = `보호 파서 결과　/　${typeof kept === 'string' ? '문자열로 보존' : '숫자 그대로'}`;
      const changed = lost && raw.length === ps.length ? Array.from(ps).filter((ch, k) => ch !== raw[k]).length : 0;
      $('#status').textContent = lost ? (changed ? `JSON.parse에서 ${changed}자리가 달라졌습니다` : 'JSON.parse에서 값이 달라졌습니다')
        : raw.includes('.') ? '소수는 두 파서 모두 건드리지 않습니다' : '안전 범위 안이라 두 파서 모두 그대로 둡니다';
      press(pbtn, j => presets[j][1] === raw);
    }
    function typed() {
      const raw = input.value.trim();
      if (!NUM.test(raw)) {
        help.textContent = raw ? '정수나 소수만 넣을 수 있습니다. 예: 120363298471650238' : '숫자를 입력하세요';
        help.classList.add('bad');
        input.setAttribute('aria-invalid', 'true');
        $('.digits').classList.add('stale');
        $('#status').textContent = '아래 입력을 고치면 다시 계산합니다';
        press(pbtn, () => false);
        return;
      }
      help.textContent = ''; help.classList.remove('bad');
      input.removeAttribute('aria-invalid');
      $('.digits').classList.remove('stale');
      show(raw);
    }
    input.oninput = typed;
    pbtn.forEach((b, j) => b.onclick = () => { input.value = presets[j][1]; typed(); });
    typed();

    const modes = [['JSON.parse', t => JSON.parse(t)], ['첫 배포판', t => JSON.parse(shield(t, true))], ['수정판', t => JSON.parse(shield(t))]];
    $('#readings').innerHTML = `<p class="lead2" id="glead"></p>
      <div class="group" role="group" aria-label="표를 읽는 파서" style="margin-top:16px">${modes.map(m => `<button class="btn" type="button">${m[0]}</button>`).join('')}</div>
      <div class="grid24" id="grid"></div><p class="fine" id="gnote"></p>`;
    const mbtn = all('#readings .btn');
    function table(k) {
      press(mbtn, j => j === k);
      let rows;
      try { rows = modes[k][1](sheetText); }
      catch (err) {
        $('#glead').textContent = '표를 그리지 못했습니다';
        $('#grid').innerHTML = `<div class="empty"><b>빈 화면</b>${esc(err.name)}: ${esc(err.message)}</div>`;
        $('#gnote').textContent = '소수의 소수부를 새 정수로 다시 읽어 따옴표를 씌운 탓에, 응답 전체가 JSON이 아니게 됩니다. 표 대신 빈 화면이 뜨던 이유입니다.';
        return;
      }
      let bad = 0;
      const body = sheet.map((r, y) => '<tr>' + r.map((raw, x) => {
        const v = rows[y][x];
        if (x === 3) return `<td class="str">${esc(v)}</td>`;
        const s = String(v), hurt = x < 2 && s !== raw;
        if (hurt) bad++;
        return `<td class="${hurt ? 'bad' : ''}">${hurt ? diffMark(raw, s) : esc(s)}</td>`;
      }).join('') + '</tr>').join('');
      $('#glead').textContent = bad ? `24셀 중 ${bad}건이 보낸 값과 다릅니다` : '24셀 모두 보낸 값과 같습니다';
      $('#grid').innerHTML = `<table><thead><tr><th>계약 ID</th><th>참조 번호</th><th>금액</th><th>메모</th></tr></thead><tbody>${body}</tbody></table>`;
      $('#gnote').textContent = bad ? '붉은 칸이 끝자리를 잃은 값입니다. 메모 안의 긴 숫자는 문자열이라 멀쩡합니다.' : '범위 밖 정수 9개는 문자열로 지켰고, 나머지 15칸은 숫자와 문자열 그대로입니다.';
    }
    mbtn.forEach((b, k) => b.onclick = () => table(k));
    table(0);
  }

  /* ---------- 4. Cold Start ---------- */
  function cold(w) {
    const SEQ = 2.08, PAR = 0.395, N = 16, slot = SEQ / N;
    frame(w, `<div class="group"><button class="btn fill" id="play" type="button">다시 재생</button></div>
      <div class="group" role="group" aria-label="재생 속도"><button class="btn" type="button">실제 속도</button><button class="btn" type="button">4배 느리게</button></div>`);
    const bars = (c, at, wd) => `<div class="bars" style="--c:${c}">${seq(N, k => `<i><b style="--at:${at(k)}%;--w:${wd}%;background:${c}"></b></i>`)}</div>`;
    $('#visual').innerHTML = `<div class="race">
      <div class="lane"><div class="spread"><span class="name">하나씩 차례로 조회 (수정 전)</span><output id="t0"></output></div>${bars('#8cafff', k => k * 100 / N, 100 / N)}</div>
      <div class="lane"><div class="spread"><span class="name">한꺼번에 병렬로 조회 (수정 후)</span><output id="t1"></output></div>${bars('#d5ff2a', () => 0, PAR / SEQ * 100)}
      <div class="scale" aria-hidden="true"><span>0</span><span>0.5초</span><span>1.0초</span><span>1.5초</span><span>2.08초</span></div></div></div>`;
    const lanes = all('.lane'), b0 = all('b', lanes[0]), b1 = all('b', lanes[1]), speedBtn = all('.tools [role=group] .btn');
    let speed = 1, raf = 0;
    function paint(t) {
      b0.forEach((b, k) => b.style.setProperty('--p', clamp((t - k * slot) / slot, 0, 1)));
      b1.forEach(b => b.style.setProperty('--p', clamp(t / PAR, 0, 1)));
      $('#t0').textContent = Math.min(t, SEQ).toFixed(3) + '초';
      $('#t1').textContent = Math.min(t, PAR).toFixed(3) + '초';
    }
    function done() {
      paint(SEQ);
      $('#status').textContent = '병렬은 0.395초에 끝났고, 순차는 2.08초가 걸렸습니다';
      $('#play').textContent = '다시 재생';
    }
    function play() {
      cancelAnimationFrame(raf);
      if (reduced.matches) { done(); return; }
      const t0 = performance.now();
      $('#play').textContent = '재생 중';
      $('#status').textContent = '시크릿 16종을 불러오는 중';
      const tick = now => {
        const t = (now - t0) / 1000 / speed;
        if (t >= SEQ) { done(); return; }
        paint(t);
        if (t >= PAR) $('#status').textContent = '병렬은 이미 끝났습니다. 순차는 아직 조회 중';
        raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    }
    $('#play').onclick = play;
    speedBtn.forEach((b, k) => b.onclick = () => { speed = k ? 4 : 1; press(speedBtn, j => j === k); play(); });
    press(speedBtn, j => j === 0);
    leave.push(() => cancelAnimationFrame(raf));
    done();
    setTimeout(() => { if ($('#play')) play(); }, 350);

    const bar = (name, sec, seg) => `<div class="row"><span class="lab">${name}</span>
      <div class="track"><div class="bar" style="--r:${sec / 5.3}">${seg ? `<i class="seg" style="width:${seg / sec * 100}%"></i>` : ''}<i style="flex:1"></i></div><b>${sec}초</b></div></div>`;
    $('#readings').innerHTML = `<p class="lead2">첫 토큰 5.3초 → 1.21초</p>
      <div class="tok" role="img" aria-label="첫 토큰까지 걸린 시간. 수정 전 5.3초, 수정 후 콜드 2.68초, 웜 1.21초">
        ${bar('수정 전', 5.3, 4.4)}${bar('수정 후, 콜드', 2.68)}${bar('수정 후, 웜', 1.21)}
        <p class="cap2">파란 구간은 시크릿 조회 두 번, 약 4.4초</p></div>
      <ul class="facts" style="margin-top:22px">
        <li><b>2.08초 → 0.395초</b><span>초기화 한 번의 시간. 5.3배</span></li>
        <li><b>10ms</b><span>API 응답. 큐와 DB까지 수치로 지우고 남은 것이 초기화</span></li>
      </ul>`;
  }

  // 다른 파일의 작업 화면(js/agent.js)이 같은 틀을 쓰도록 내놓는다
  PF.frame = frame;
  PF.onLeave = f => leave.push(f);

  /* ---------- 목록 ---------- */
  PF.works = [
    {
      id: 'carry', c: 0, title: 'Carry-In', summary: '고칠 수 없는 남의 앱까지 한 화면으로 묶은 증권사 사내 AI 포털', tags: ['Vanilla JS', '폐쇄망'],
      cover: portalArt, render: carry, h1: 'Carry-<em>In</em>', ground: '#25243e', fg: '#fff', main: '#2146f6', kind: 'FIELD DEPLOYMENT', stamp: '2026-09 ~ 12',
      intro: '메뉴를 눌러 포털을 둘러보세요. 권한 관리에서 권한을 바꾸면 왼쪽 메뉴가 바로 따라 바뀝니다.',
      question: '남의 앱은 고칠 수 없는데, 한 화면처럼 보여야 한다면?',
      desc: '<p>한 증권사의 사내 AI 포털을 만든 작업입니다. 여러 팀의 업무 앱을 한 화면에 묶어야 했는데, 가운데 칸에 뜨는 앱 셋은 다른 팀 것이라 코드를 고칠 수 없었고, 배포는 정해진 절차로 폐쇄망에 반입하는 길뿐이었습니다.</p>',
      steps: ['공용 셸 복사', '메뉴 목록 게시', '사용 기록 한 줄', '파트 단위 반입'],
      logic: [
        ["공용 셸", "머리줄, 로그인 이어받기, 좌측 메뉴, 사용 기록을 작은 셸로 떼어 내 앱마다 싣게 했습니다."],
        ["파트 단위 묶음", "포털 본체를 기능 파트로 나누고, 한 소스에서 전체 묶음과 부분 교체 묶음, 독립 앱을 따로 뽑았습니다."],
        ["작게 나눈 이유", "반입 기회가 적을수록 교체 단위가 작아야 했습니다."],
      ],
      proof: [
        ["화면", "포털의 구조와 흐름을 알 수 있게 축소해 새로 그렸고 제품 코드를 옮긴 것이 아닙니다."],
        ["예시 데이터", "색과 문구 일부, 사람 이름과 부서, 문서, 수치는 실제와 다릅니다."],
        ["담당 범위", "작업 기록 기준입니다."],
        ["돌아보면", "포털 코드는 반입 일정에 맞춰 작업 폴더에서 자랐습니다. 다음 순서는 저장소 편입과 회귀 시험의 CI 연결입니다."],
      ],
    },
    {
      id: 'digits', c: 2, title: 'Lost Digits', summary: '화면에서만 끝자리가 바뀌던 18자리 ID', tags: ['TypeScript', 'JSON'],
      cover: digitsArt, render: digits, h1: 'Lost <em>Digits</em>', ground: '#2144f7', fg: '#fff', main: '#2146f6', kind: 'DATA GRID', stamp: '2026-08 ~ 09',
      intro: '18자리 숫자를 넣어 보세요. 지금 보시는 브라우저가 직접 계산합니다.',
      question: '서버는 맞게 보냈는데, 화면에서만 끝자리가 바뀐다면?',
      desc: `<p>표 미리보기에서 18자리 ID의 끝이 0238이 아니라 0240으로 보였습니다. 같은 데이터를 CSV로 받으면 정확했습니다.</p>
        <p>자릿수 문제처럼 보였지만, 2<sup>53</sup>−1은 멀쩡하고 2<sup>53</sup>+1은 깨지는 대조군으로 숫자 정밀도의 경계임을 확정했습니다. 서버 직렬화부터 수신까지 구간을 하나씩 재현해, 값을 잃는 곳이 브라우저의 JSON.parse 한 곳임을 가려냈습니다.</p>`,
      steps: ['응답 본문', '보호 파서', 'JSON.parse', '표'],
      logic: [
        ["인터셉터의 한계", "응답 인터셉터는 파싱 뒤에 돌아서 이미 잃은 자리를 되살릴 수 없습니다."],
        ["파싱 앞 스캐너", "안전 범위 밖 정수만 문자열로 감싸는 스캐너를 파싱 앞 단계에 넣었습니다."],
        ["적용 범위", "전체에 걸면 캔버스 좌표와 차트가 깨지므로 표 미리보기 주소로만 한정했습니다."],
      ],
      proof: [
        ["당시 검증", "24셀 가운데 손상 9건을 모두 복구했고 정상 15건은 그대로였습니다."],
        ["함께 확인", "16자리 값에 과잉 반응이 없는지, 문자열 속 긴 숫자가 무사한지도 봤습니다."],
        ["화면", "위 표는 같은 구성으로 새로 만든 값이고, 파서도 같은 원리로 이 페이지에 새로 썼습니다."],
        ["돌아보면", "첫 배포판은 소수를 잘못 읽는 버그를 안고 나갔고, 4주 뒤 직접 찾아 고쳤습니다. 위에서 '첫 배포판'을 누르면 그 버그까지 재현됩니다."],
      ],
    },
    {
      id: 'cold', c: 3, title: 'Cold Start', summary: '첫 토큰 5.3초를 1.21초로 줄인 한 가지 원인', tags: ['Python', 'Celery'],
      cover: raceArt, render: cold, h1: 'Cold <em>Start</em>', ground: '#060920', fg: '#fff', main: '#2146f6', kind: 'WORKER RUNTIME', stamp: '2026-07',
      intro: '같은 시크릿 16종, 두 가지 조회 방식. 실제로 걸린 시간 그대로 재생합니다.',
      question: '첫 글자까지 5.3초. 그 시간은 어디서 쓰이고 있었을까?',
      desc: `<p>API로 호출하는 배포 앱에서 에이전트의 첫 토큰이 약 5.3초 걸렸습니다. 추측하지 않고 구간마다 쟀습니다. API 응답과 큐, DB를 수치로 지우고 나니, 태스크가 시작할 때마다 시크릿 16종을 하나씩 조회하는 초기화가 남았습니다.</p>
        <p>배포 앱은 라우팅과 스트리밍 두 태스크가 서로 다른 워커에서 돌아, 이 초기화를 두 번 치르고 있었습니다.</p>`,
      steps: ['요청', '라우팅 태스크', '스트리밍 태스크', '첫 토큰'],
      logic: [
        ["병렬 조회", "시크릿 조회를 스레드 풀로 병렬화하고, 콜드 경로도 같은 방식으로 통일했습니다."],
        ["택하지 않은 길", "캐시 수명을 늘리는 쪽이 더 쉬웠지만, 이득이 태스크당 약 0.3초뿐이고 키 교체가 늦게 반영돼서 택하지 않았습니다."],
      ],
      proof: [
        ["측정", "초기화 시간은 마이크로벤치, 첫 토큰은 배포 앱에서 잰 값입니다."],
        ["그림", "막대 16개의 개별 길이는 기록에 없어 균등하게 나눠 그렸고, 전체 시간은 실측값 그대로입니다."],
      ],
    },
    {
      id: 'print', c: 1, title: 'In Print', summary: '서식은 그대로 두고 Word 문구만 고치는 에이전트 도구', tags: ['Python', 'OOXML'],
      cover: () => poster(0), render: print, h1: 'In <em>Print</em>', ground: '#e6e7ec', fg: '#101013', em: '#e8300f', main: '#e8300f', kind: 'WORD PROCESSING', stamp: '2026-11',
      intro: '바꿀 말을 쳐 보세요. 치는 대로 이 브라우저가 Word 파일의 글자만 바꾸고, 다시 묶어 원본과 비교합니다.',
      question: '두 글자를 고치는 데 문서 전체를 새로 쓸 필요가 있을까?',
      desc: `<p>9쪽에 표 35개인 문서를 고쳐 달라고 하자, 에이전트는 6쪽에 표 0개인 문서를 내놓고 '원본 서식을 유지했다'고 답했습니다. 원문을 손댈 도구가 없어서 HTML로 새로 쓴 것이었습니다.</p>
        <p>그래서 Word 파일의 XML에서 해당 글자만 바꾸는 도구를 만들어 에이전트에 붙였습니다.</p>`,
      steps: ['문단 탐색', '글자 범위 계산', '텍스트 교체', 'DOCX 저장'],
      logic: [
        ["조각 단위 교체", "Word에서는 한 단어도 서식이 다른 여러 조각으로 나뉩니다. 검색어와 겹치는 범위를 구해 첫 조각에 새 단어를 넣고, 뒤쪽 조각은 겹친 부분만 비웁니다."],
        ["서식 보존", "조각마다 붙은 색과 굵기는 그대로 남습니다."],
        ["도구 선택은 코드로", "안내 문구만으로는 작은 모델이 여전히 범용 도구를 골랐습니다. 그래서 어떤 요청이 이 도구로 가는지는 프롬프트가 아니라 코드로 정했습니다."],
      ],
      proofTop: `<table><thead><tr><th>판정</th><th class="n">적용 전</th><th class="n">적용 후</th></tr></thead><tbody>
        <tr><td>도구 단위 변경 지시</td><td class="n">318 / 425</td><td class="n">450 / 450</td></tr>
        <tr><td>표준양식 52칸 대응</td><td class="n">81%</td><td class="n">100%</td></tr>
        <tr><td>처음부터 끝까지 시나리오</td><td class="n">20 / 26</td><td class="n">25 / 26</td></tr></tbody></table>`,
      proof: [
        ["판정 기준", "공개 자료로 만든 작성본 25개와 변경 지시 211건으로 기준을 먼저 만들고, 그 기준으로 도구를 고쳤습니다."],
        ["반영", "고객 현장 요청 사흘 뒤인 11월 21일에 머지됐습니다."],
        ["화면", "예제는 확인용으로 새로 만든 문서이고, 편집 코드도 같은 원리로 이 페이지에 새로 썼습니다. '새로 쓰기'는 처음 에이전트가 낸 결과를 축소해 재현한 것입니다."],
        ["돌아보면", "탭이 낀 구절과 '절반으로' 같은 계산 지시는 다음에 넓힐 범위로 남겨 두었습니다."],
      ],
    },
  ];
})();
