/* 에이전트 노드 축소판. 대화와 도구 결과는 미리 정한 예시이고 모델을 호출하지 않는다.
   화면 코드는 이 페이지를 위해 새로 썼고 제품 코드를 옮긴 것이 아니다. */
(function () {
  const { $, all, esc, svg, reduced } = PF;
  const MONO = "ui-monospace,'SFMono-Regular',Menlo,Consolas,monospace";
  const HALT = Symbol('halt');
  const MASK = '가림';
  const STATUS = { run: '실행 중', ok: '완료', fail: '실패', stop: '중단' };
  const ASKS = [['sales', '매출을 월별로 집계해 줘'], ['doc', '계약서에서 해지 조항을 찾아 줘']];
  const CLAUSES = [
    ['제1조 (목적)', '이 계약은 발주자가 맡긴 화면 개발 용역의 범위와 조건을 정한다.'],
    ['제3조 (대금)', '대금은 검수를 마친 달의 다음 달 10일까지 지급한다.'],
    ['제5조 (비밀 유지)', '양쪽은 계약으로 알게 된 정보를 계약이 끝난 뒤에도 3년 동안 밖에 알리지 않는다.'],
    ['제7조 (해지)', [
      '① 한쪽이 계약을 위반하고 통지를 받은 날부터 14일 안에 고치지 않으면, 상대방은 서면으로 계약을 해지할 수 있다.',
      '② 계약이 해지되더라도 그때까지 끝낸 작업의 대금은 정산한다.']],
    ['제9조 (분쟁)', '이 계약에 관한 다툼은 발주자의 주소지를 관할하는 법원에서 해결한다.'],
  ];

  /* ---------- 표지 그림 ---------- */
  function agentArt() {
    const pill = (y, on) => `<rect x="548" y="${y}" width="190" height="46" rx="23" ${on ? 'fill="#d5ff2a"' : 'fill="none" stroke="#fff" stroke-width="2.4"'}/>
      <rect x="570" y="${y + 19}" width="${on ? 104 : 78}" height="8" rx="4" fill="${on ? '#0f3b2e' : '#ffffff'}"/>`;
    const wire = (y, on) => `<path d="M356 215C440 215 452 ${y + 23} 548 ${y + 23}" fill="none" stroke="${on ? '#d5ff2a' : '#ffffff'}" stroke-width="${on ? 3 : 2}" ${on ? '' : 'stroke-dasharray="3 7"'}/>`;
    return svg(1000, 430, `
      <g font-family="${MONO}" font-size="15" fill="#fff" letter-spacing="2"><text x="118" y="104">AGENT = LOOP + TOOLS</text><text x="882" y="344" text-anchor="end">RETRY 2 MAX</text></g>
      ${wire(122, false) + wire(192, true) + wire(262, false)}
      <rect x="118" y="160" width="238" height="110" rx="8" fill="#fff"/>
      <rect x="142" y="186" width="92" height="12" rx="6" fill="#0f3b2e"/><rect x="142" y="212" width="170" height="8" rx="4" fill="#0f3b2e" opacity=".45"/><rect x="142" y="232" width="128" height="8" rx="4" fill="#0f3b2e" opacity=".45"/>
      <circle cx="356" cy="215" r="9" fill="#d5ff2a" stroke="#0f3b2e" stroke-width="3"/>
      ${pill(122, false) + pill(192, true) + pill(262, false)}
      <path d="M738 215H806" stroke="#d5ff2a" stroke-width="3"/><path d="M795 205l12 10-12 10" fill="none" stroke="#d5ff2a" stroke-width="3"/>
      <rect x="818" y="166" width="64" height="98" rx="7" fill="none" stroke="#fff" stroke-width="2.4"/>
      <path d="M834 196h32M834 215h32M834 234h20" stroke="#fff" stroke-width="3"/>`, 'slice');
  }

  /* ---------- 화면 ---------- */
  function agent(w) {
    PF.frame(w, `<div class="group" role="group" aria-label="저장된 대화를 다시 열 때의 동작"><span class="ag-label">대화를 다시 열면</span>
        <button class="btn" type="button" data-reopen="after">수정 후</button><button class="btn" type="button" data-reopen="before">수정 전</button></div>
      <span class="modehelp" id="aghelp"></span>
      <button class="btn" type="button" id="agreset">새 대화</button>`);
    $('#visual').innerHTML = `<div class="ag" id="ag">
        <div class="ag-stage">
          <div class="ag-tabs" role="group" aria-label="왼쪽 화면"><button type="button" data-view="canvas">캔버스</button><button type="button" data-view="doc">문서</button></div>
          <div class="ag-canvas" id="agcanvas" role="img" aria-label="캔버스"><svg class="ag-wires" id="agwires" aria-hidden="true"></svg><div id="agnodes"></div></div>
          <div class="ag-doc" id="agdoc" hidden tabindex="-1"><article><h4>용역 계약서 <small>예시 문서</small></h4>
            ${CLAUSES.map(([t, p]) => `<h5>${t}</h5>` + [].concat(p).map((line, k) => `<p${Array.isArray(p) ? ` data-clause="${k + 1}"` : ''}>${line}</p>`).join('')).join('')}</article></div>
        </div>
        <div class="ag-chat">
          <div class="ag-head"><b>AI 에이전트</b><span id="agstate">대기 중</span></div>
          <ol class="ag-thread" id="agthread" tabindex="0" aria-label="대화"></ol>
          <form class="ag-form" id="agform" novalidate>
            <div class="ag-asks" id="agasks">${ASKS.map(([k, t]) => `<button type="button" data-ask="${k}">${t}</button>`).join('')}</div>
            <div class="ag-row"><label class="sr" for="agtext">에이전트에게 보낼 말</label>
              <input id="agtext" maxlength="60" autocomplete="off" placeholder="요청을 입력하거나 위에서 고르세요" enterkeyhint="send">
              <button type="submit" id="agsend">보내기</button></div>
          </form>
        </div></div>`;
    const thread = $('#agthread'), input = $('#agtext'), sendBtn = $('#agsend'), box = $('#readings');
    const fast = () => reduced.matches;
    let nodes, edges, msgs, stats, token = 0, busy = false, turn = 0, view = 'canvas', shown = 'live', hit = 0;

    /* ----- 캔버스 ----- */
    function nodeHTML([id, n]) {
      const fresh = n.fresh; n.fresh = false;
      return `<div class="ag-node${n.kind ? ' ' + n.kind : ''}${fresh ? ' in' : ''}" data-id="${id}" data-state="${n.state || ''}" style="left:${n.x}%;top:${n.y}%"><b>${esc(n.name)}</b><small>${esc(n.sub)}</small>${n.rows ? `<dl>${n.rows.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>` : ''}</div>`;
    }
    function wire() {                // 노드의 실제 위치를 재서 선을 긋는다
      const cv = $('#agcanvas'), sv = $('#agwires');
      if (!cv || !sv || cv.hidden) return;
      const o = cv.getBoundingClientRect();
      sv.setAttribute('viewBox', `0 0 ${o.width} ${o.height}`);
      sv.innerHTML = edges.map(([a, b]) => {
        const A = $(`[data-id="${a}"]`, cv), B = $(`[data-id="${b}"]`, cv);
        if (!A || !B) return '';
        const p = A.getBoundingClientRect(), q = B.getBoundingClientRect();
        const x1 = p.right - o.left, y1 = p.top + p.height / 2 - o.top, x2 = q.left - o.left, y2 = q.top + q.height / 2 - o.top, mid = (x1 + x2) / 2;
        return `<path d="M${x1} ${y1}C${mid} ${y1} ${mid} ${y2} ${x2} ${y2}"/><circle cx="${x1}" cy="${y1}" r="3.5"/><circle cx="${x2}" cy="${y2}" r="3.5"/>`;
      }).join('');
    }
    function canvas() { $('#agnodes').innerHTML = Object.entries(nodes).map(nodeHTML).join(''); wire(); }
    function setNode(id, patch) { Object.assign(nodes[id], patch); canvas(); }
    function show(v) {
      view = v;
      all('[data-view]').forEach(b => b.setAttribute('aria-pressed', b.dataset.view === v));
      $('#agcanvas').hidden = v !== 'canvas';
      $('#agdoc').hidden = v !== 'doc';
      if (v === 'canvas') wire();
    }
    function cite(n) {               // 답변의 출처 표시를 누르면 문서의 그 자리로 간다
      hit = n;
      show('doc');
      const doc = $('#agdoc'), el = $(`[data-clause="${n}"]`, doc);
      all('[data-clause]', doc).forEach(p => p.classList.toggle('hit', p === el));
      doc.scrollTop = Math.max(0, el.offsetTop - doc.clientHeight / 2 + el.offsetHeight / 2);
      if (!fast()) el.animate([{ transform: 'scale(1.03)' }, { transform: 'none' }], { duration: 260, easing: 'cubic-bezier(.16,1,.3,1)' });
      all('.ag-cite', thread).forEach(b => b.setAttribute('aria-pressed', +b.dataset.cite === n));
      status(`계약서 제7조 ${n}항을 표시했습니다`);
    }

    /* ----- 대화 ----- */
    const status = t => { $('#status').textContent = t; };
    const near = () => thread.scrollHeight - thread.scrollTop - thread.clientHeight < 60;
    const bottom = () => { thread.scrollTop = thread.scrollHeight; };
    const citeHTML = n => `<button type="button" class="ag-cite" data-cite="${n}" aria-label="출처 ${n} 보기" aria-pressed="${hit === n}">${n}</button>`;
    const kv = o => Object.entries(o).map(([k, v]) => `<div><b>${esc(k)}</b><span${v === MASK ? ' class="mask"' : ''}>${esc(v)}</span></div>`).join('');
    function toolInner(m) {
      return `<button type="button" aria-expanded="${!!m.open}"><span class="ag-tn">${esc(m.name)}</span><span class="ag-ts">${STATUS[m.status]}</span></button>
        <dl${m.open ? '' : ' hidden'}><dt>넘긴 값</dt><dd>${kv(m.args)}</dd><dt>받은 값</dt><dd>${m.result ? esc(m.result) : m.status === 'stop' ? '받기 전에 멈춤' : '기다리는 중'}</dd></dl>`;
    }
    function msgEl(m) {
      const li = document.createElement('li');
      li.className = { user: 'ag-me', ai: 'ag-ai', tool: 'ag-tool', note: 'ag-note' }[m.k];
      if (m.k === 'tool') { li.dataset.status = m.status; li.innerHTML = toolInner(m); }
      else if (m.k === 'ai') li.innerHTML = `<p>${m.parts.map(p => typeof p === 'string' ? esc(p) : citeHTML(p.cite)).join('')}</p>`;
      else li.textContent = m.text;
      m.el = li;
      return li;
    }
    function add(m) {
      const stick = near();
      m.turn = turn;
      msgs.push(m);
      thread.append(msgEl(m));
      if (!fast() && m.k !== 'ai') m.el.animate([{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 200, easing: 'cubic-bezier(.16,1,.3,1)' });
      if (stick) bottom();
      return m;
    }
    function refreshTool(m) { if (m.el) { m.el.dataset.status = m.status; m.el.innerHTML = toolInner(m); } }
    function ui() {
      const any = msgs.length > 0;
      $('#agstate').textContent = busy ? '응답 중' : '대기 중';
      $('#agstate').classList.toggle('on', busy);
      sendBtn.textContent = busy ? '정지' : '보내기';
      sendBtn.classList.toggle('stop', busy);
      all('[data-ask]').forEach(b => { b.disabled = busy; });
      all('[data-reopen]').forEach(b => { b.disabled = busy || !any; b.setAttribute('aria-pressed', shown === b.dataset.reopen); });
      $('#agreset').disabled = !any && !nodes.sum;
      $('#aghelp').textContent = busy ? '' : !any ? '대화를 한 번 마친 뒤 눌러 보세요.'
        : shown === 'before' ? '고치기 전에는 도구 사이에 한 말이 맨 뒤로 몰렸습니다.'
          : shown === 'after' ? '도구가 시작될 때마다 그때까지의 말을 따로 저장해서 순서가 유지됩니다.' : '저장된 기록에서 대화를 다시 그립니다.';
      const made = stats.tools > 0;
      box.innerHTML = `<p class="lead2">${!made ? '도구를 부르는 과정을 그대로 보여 줍니다' : `도구 ${stats.tools}번${stats.fails ? `, 실패 ${stats.fails}번은 스스로 복구` : ', 실패 없이 완료'}`}</p>
        <table class="runs"><thead><tr><th>이번 대화 (예시)</th><th class="n">횟수</th></tr></thead><tbody>
          <tr><td>도구 호출</td><td class="n">${stats.tools}</td></tr>
          <tr><td>실패한 호출</td><td class="n">${stats.fails ? `<span class="chg bad">${stats.fails}</span>` : 0}</td></tr>
          <tr><td>자동 복구</td><td class="n">${stats.fixes} / 2</td></tr>
        </tbody></table>
        <ul class="facts" style="margin-top:22px">
          <li><b>저장소 4곳</b><span>화면, API 서버, 실행 워커, 공용 라이브러리를 오가며 고쳤습니다.</span></li>
          <li><b>노드 설명 12 → 36종</b><span>에이전트가 없는 노드를 지어내지 않도록, 참고하는 설명을 실행 코드에서 뽑아 늘렸습니다.</span></li>
          <li><b>자동 복구 최대 2회</b><span>파라미터 수정만 허용합니다. 권한, 외부 API, 크레딧 문제는 사람에게 넘깁니다.</span></li>
          <li><b>회귀 시험 26건</b><span>화면 쪽 이벤트 처리 두 벌을 같은 시험으로 함께 돌립니다.</span></li>
        </ul>`;
    }

    /* ----- 진행 ----- */
    function runner(mine) {
      const pause = async ms => {
        await new Promise(r => setTimeout(r, fast() ? Math.min(ms, 140) : ms));
        if (mine !== token || !$('#ag')) throw HALT;
      };
      const say = async (...parts) => {
        const m = add({ k: 'ai', parts: [] }), p = m.el.firstChild;
        for (const part of parts) {
          if (typeof part !== 'string') { m.parts.push(part); p.insertAdjacentHTML('beforeend', citeHTML(part.cite)); continue; }
          m.parts.push('');
          const t = document.createTextNode('');
          p.append(t);
          const step = fast() ? part.length : 2;
          for (let i = 0; i < part.length; i += step) {
            const stick = near(), bit = part.slice(i, i + step);
            m.parts[m.parts.length - 1] += bit;
            t.appendData(bit);
            if (stick) bottom();
            await pause(22);
          }
        }
        await pause(260);
      };
      const tool = async (name, args, work) => {
        const m = add({ k: 'tool', name, args, status: 'run', result: '' });
        status(`도구 실행 중: ${name}`);
        const r = await work();
        m.status = r.fail ? 'fail' : 'ok';
        m.result = r.text;
        stats.tools++;
        if (r.fail) stats.fails++;
        refreshTool(m);
        ui();
        await pause(240);
      };
      return { pause, say, tool };
    }
    async function sales({ pause, say, tool }) {
      const lookup = () => tool('캔버스 조회', { '캔버스 ID': MASK }, async () => {
        Object.keys(nodes).forEach(id => { if (id !== 'agent' && !nodes[id].state) nodes[id].state = 'read'; });
        canvas();
        await pause(700);
        Object.values(nodes).forEach(n => { if (n.state === 'read') n.state = ''; });
        canvas();
        return { text: `노드 ${Object.keys(nodes).length}개. 매출 데이터의 열은 지점, 판매월, 금액${nodes.sum ? `. 월별 집계는 ${nodes.sum.state === 'ok' ? '실행 완료' : '끝나지 못한 상태'}` : ''}` };
      });
      const execute = failing => tool('노드 실행', { '노드': '월별 집계' }, async () => {
        setNode('sum', { state: 'run', sub: '실행 중' });
        await pause(900);
        setNode('sum', failing ? { state: 'fail', sub: "실패: 열 '월' 없음" } : { state: 'ok', sub: '완료 · 만 원', rows: [['7월', '4,120'], ['8월', '3,860'], ['9월', '4,470']] });
        return failing ? { fail: true, text: "실패. 기준 열 '월'을 찾지 못함" } : { text: '성공. 3행 2열' };
      });
      await say('먼저 캔버스에 어떤 노드가 있는지 확인하겠습니다.');
      await lookup();
      if (nodes.sum && nodes.sum.state === 'ok') {
        await say('월별 집계 노드가 이미 있고 정상으로 실행된 상태라서 새로 만들지 않았습니다. 결과는 그 노드에서 볼 수 있습니다.');
        return;
      }
      if (nodes.sum) {
        await say('끝나지 못한 월별 집계 노드가 남아 있습니다. 지우고 다시 만들겠습니다.');
        await tool('노드 삭제', { '노드': '월별 집계', '캔버스 ID': MASK }, async () => {
          await pause(400);
          delete nodes.sum;
          edges = edges.filter(e => e[1] !== 'sum');
          canvas();
          return { text: '노드 1개 삭제' };
        });
      } else await say('매출 데이터 노드가 있습니다. 월별로 묶는 집계 노드를 만들어 연결하겠습니다.');
      await tool('노드 생성', { '종류': '그룹 집계', '기준 열': '월', '합계 열': '금액', '캔버스 ID': MASK }, async () => {
        await pause(500);
        nodes.sum = { name: '월별 집계', sub: "기준 열 '월'", x: 67, y: 12, state: '', fresh: true };
        edges.push(['sales', 'sum']);
        canvas();
        await pause(350);
        return { text: '월별 집계 노드를 만들어 매출 데이터에 연결함' };
      });
      await execute(true);
      await say('집계 노드가 실패했습니다. 원인을 확인하겠습니다.');
      await tool('실패 진단', { '노드': '월별 집계' }, async () => {
        await pause(750);
        return { text: "요청한 열은 '월', 실제 열은 지점, 판매월, 금액. 파라미터 수정으로 복구 가능" };
      });
      await say("기준 열 이름이 '판매월'이었습니다. 파라미터를 고쳐 다시 실행하겠습니다.");
      stats.fixes++;
      add({ k: 'note', fix: true, text: `자동 복구 ${stats.fixes} / 2회` });
      ui();
      await tool('파라미터 수정', { '노드': '월별 집계', '기준 열': "'월' → '판매월'" }, async () => {
        await pause(450);
        setNode('sum', { state: '', sub: "기준 열 '판매월'" });
        return { text: '기준 열을 판매월로 변경' };
      });
      await execute(false);
      await say('월별 집계를 만들었습니다. 7월 4,120만 원, 8월 3,860만 원, 9월 4,470만 원입니다. 캔버스의 월별 집계 노드에서 표로 볼 수 있습니다.');
    }
    async function contract({ pause, say, tool }) {
      await say('계약서에서 해지와 관련된 조항을 찾아보겠습니다.');
      await tool('문서 검색', { '문서': '용역 계약서', '찾는 말': '해지' }, async () => {
        setNode('doc', { state: 'read' });
        await pause(850);
        setNode('doc', { state: '' });
        return { text: '2곳. 제7조 1항, 제7조 2항' };
      });
      await say('해지 조항은 제7조에 있습니다. 한쪽이 계약을 위반하고 14일 안에 고치지 않으면 상대방이 서면으로 해지할 수 있습니다.', { cite: 1 },
        ' 해지하더라도 그때까지 끝낸 작업의 대금은 정산합니다.', { cite: 2 }, ' 번호를 누르면 문서의 해당 위치를 보여 드립니다.');
    }
    async function other({ say }) {
      await say('이 축소판은 실제 모델을 부르지 않아서, 준비된 두 가지 요청만 재현합니다. 입력창 위의 요청 중 하나를 눌러 보세요.');
    }
    async function send(text, key) {
      text = text.trim();
      if (busy || !text) return;
      if (shown !== 'live') rebuild('after', true);
      const which = key || (/매출|집계|월별/.test(text) ? 'sales' : /계약|해지|조항/.test(text) ? 'doc' : 'other');
      turn++;
      const mine = ++token;
      busy = true;
      add({ k: 'user', text });
      bottom();
      input.value = '';
      ui();
      status('에이전트가 응답하는 중입니다');
      if (which !== 'doc' && view !== 'canvas') show('canvas');
      try {
        await { sales, doc: contract, other }[which](runner(mine));
        busy = false;
        ui();
        const used = msgs.filter(m => m.turn === turn && m.k === 'tool'), fixed = msgs.some(m => m.turn === turn && m.fix);
        status(which === 'other' ? '준비된 요청은 두 가지입니다' : `끝났습니다. 이번 요청에서 도구 ${used.length}번${fixed ? ', 자동 복구 1번' : ''}`);
      } catch (e) {
        if (e !== HALT) throw e;
      }
    }
    function stop() {                // 멈춰도 이미 받은 답변은 지우지 않는다
      if (!busy) return;
      token++;
      busy = false;
      msgs.forEach(m => { if (m.k === 'tool' && m.status === 'run') { m.status = 'stop'; refreshTool(m); } });
      Object.values(nodes).forEach(n => {
        if (n.state === 'run') { n.state = 'stop'; n.sub = '중단됨'; }
        if (n.state === 'read') n.state = '';
      });
      canvas();
      add({ k: 'note', text: '여기서 멈췄습니다. 이미 받은 답변은 그대로 둡니다.' });
      bottom();
      ui();
      status('멈췄습니다. 받은 데까지의 답변은 남아 있습니다');
    }
    // 저장된 기록에서 대화를 다시 그린다. '수정 전'은 한 턴의 말을 끝에 한 덩어리로 저장하던 때의 모습이다.
    function rebuild(how, quiet) {
      shown = quiet ? 'live' : how;
      let list = msgs;
      if (how === 'before') {
        list = [];
        for (let t = 1; t <= turn; t++) {
          const mine = msgs.filter(m => m.turn === t), said = mine.filter(m => m.k === 'ai');
          list.push(...mine.filter(m => m.k !== 'ai'));
          if (said.length) list.push({ k: 'ai', parts: said.flatMap((m, i) => i ? [' ', ...m.parts] : m.parts), lump: said.length > 1 });
        }
      }
      thread.replaceChildren(...list.map(m => { const el = msgEl(m); if (m.lump) el.classList.add('lump'); return el; }));
      if (!quiet) {
        const li = document.createElement('li');
        li.className = 'ag-note';
        li.textContent = how === 'before' ? '고치기 전 방식으로 다시 열었습니다. 도구 사이에 한 말이 맨 뒤에 붙었습니다.' : '저장된 기록에서 다시 열었습니다. 말과 도구의 순서가 그대로입니다.';
        thread.append(li);
        if (!fast()) thread.animate([{ opacity: .25 }, { opacity: 1 }], { duration: 260, easing: 'ease-out' });
        status(how === 'before' ? '수정 전: 중간 답변이 제자리에서 사라지고 맨 뒤에 한 덩어리로 붙습니다' : '수정 후: 다시 열어도 말과 도구의 순서가 같습니다');
      }
      bottom();
      ui();
    }
    function reset() {
      token++;
      busy = false; turn = 0; shown = 'live'; hit = 0;
      msgs = [];
      stats = { tools: 0, fails: 0, fixes: 0 };
      nodes = {
        agent: { name: 'AI 에이전트', sub: '이 노드와 대화', x: 3, y: 38, kind: 'agent' },
        sales: { name: '매출 데이터', sub: '표 · 열 3개', x: 35, y: 12 },
        doc: { name: '용역 계약서', sub: '문서 · 예시', x: 35, y: 64 },
      };
      edges = [];
      thread.replaceChildren();
      all('[data-clause]').forEach(p => p.classList.remove('hit'));
      const li = document.createElement('li');
      li.className = 'ag-empty';
      li.textContent = '아래 요청을 누르면 에이전트가 도구를 부르며 일하는 과정이 여기에 쌓입니다.';
      thread.append(li);
      show('canvas');
      canvas();
      ui();
      status('요청을 골라 보내 보세요');
    }

    thread.addEventListener('click', e => {
      const c = e.target.closest('[data-cite]'), t = e.target.closest('.ag-tool > button');
      if (c) cite(+c.dataset.cite);
      else if (t) {
        const m = msgs.find(x => x.el === t.parentNode);
        if (m) { m.open = !m.open; refreshTool(m); m.el.firstElementChild.focus({ preventScroll: true }); }
      }
    });
    const drop = () => { const e = $('.ag-empty', thread); if (e) e.remove(); };
    $('#agform').onsubmit = e => { e.preventDefault(); if (busy) stop(); else if (input.value.trim()) { drop(); send(input.value); } };
    all('[data-ask]').forEach(b => b.onclick = () => { drop(); send(b.textContent, b.dataset.ask); });
    all('[data-view]').forEach(b => b.onclick = () => show(b.dataset.view));
    all('[data-reopen]').forEach(b => b.onclick = () => rebuild(b.dataset.reopen));
    $('#agreset').onclick = reset;
    const ro = new ResizeObserver(() => wire());
    ro.observe($('#agcanvas'));
    PF.onLeave(() => { token++; ro.disconnect(); });
    reset();
  }

  PF.works.unshift({
    id: 'agent', c: 4, title: 'Agent Node', format: '에이전트 축소판', summary: '도구를 부르고, 노드를 만들고, 실패하면 스스로 고치는 AI 에이전트 노드', tags: ['TypeScript', 'LangGraph'],
    cover: agentArt, render: agent, h1: '<span class="ag-h1">Agent <em>Node</em></span>', ground: '#0f3b2e', fg: '#fff', em: '#d5ff2a', main: '#0e7a5a', kind: 'AGENT RUNTIME', stamp: '2026-04 ~ 09',
    intro: '요청을 눌러 보내 보세요. 에이전트가 도구를 부르고, 캔버스에 노드를 만들고, 실패한 노드를 스스로 고치는 과정을 예시 대화로 재현합니다.',
    question: '모델이 도구를 부르며 일하는 과정을 화면은 어떻게 틀리지 않고 보여 줄까?',
    desc: `<p>AI 에이전트 노드는 캔버스 위에서 사용자와 대화하며 문서 검색, 파이썬 실행, 노드 생성 같은 도구를 스스로 부릅니다. 2026년 4월에 채팅 패널의 구조를 다시 짜면서 맡기 시작했고, 9월까지 여섯 달 동안 화면과 서버, 실행 워커, 공용 라이브러리를 오가며 키웠습니다. 지금까지 한 일 중 가장 큰 작업입니다.</p>
      <p>어려웠던 쪽은 기능을 더하는 일보다 조용히 틀리는 경우였습니다.</p>
      <ul class="ticks"><li>요청은 성공했는데 답변이 사라짐</li><li>대화를 다시 열면 순서가 뒤엉킴</li><li>실패한 도구가 성공으로 표시됨</li></ul>`,
    steps: ['모델 응답', '도구 호출', '이벤트 전송', '화면 반영', '기록 저장'],
    logic: [
      ["이벤트를 메시지로", "서버가 보내는 말 조각, 도구 시작, 도구 종료를 화면의 메시지 목록으로 바꾸는 함수를 직접 고쳤습니다."],
      ["다시 열어도 같은 순서", "도구 사이에 한 말을 도구가 시작될 때마다 따로 저장합니다. 위에서 '수정 전'을 누르면 고치기 전 모습이 나옵니다."],
      ["자동 복구", "만든 노드가 실패하면 원인을 조회하고 파라미터를 고쳐 다시 실행합니다. 잘못된 복구는 실패를 키우기 때문에 횟수와 허용 범위를 먼저 정했습니다."],
      ["도구 내역", "넘긴 값과 받은 값을 함께 보여 주고, 내부 식별자는 가립니다."],
    ],
    proof: [
      ["화면", "흐름을 알 수 있게 축소해 새로 그렸고 제품 코드를 옮긴 것이 아닙니다. 화면 구성과 이름도 실제와 다릅니다."],
      ["대화와 자료", "대화, 도구 결과, 표, 계약서는 미리 정한 예시이며 실제 모델을 호출하지 않습니다."],
      ["수치", "결과 칸의 네 항목은 작업 기록 기준입니다."],
      ["돌아보면", "뼈대는 기존 프레임워크였고, 맡은 일은 그 위에서 깨지는 곳을 메우고 넓히는 쪽이었습니다. 동시에 부른 도구를 이름으로만 짝짓는 구조는 원인과 고칠 순서까지 정리했고, 수정은 다음 과제로 남아 있습니다."],
    ],
  });
})();
