/* 첫 화면: 끌기, 정렬선, 되돌리기가 되는 작은 노드 캔버스와 작업 목록.
   제품 코드를 옮긴 것이 아니라 이 페이지를 위해 새로 쓴 축소판이다. */
(function () {
  const { $, all, clamp, reduced } = PF;

  PF.initHome = function () {
    initBoard();
    initGallery();
    all('.units').forEach(u => {
      const n = +u.dataset.n, hot = +u.dataset.hot;
      u.innerHTML = Array.from({ length: n }, (_, i) => `<i${i < hot ? ' class="hot"' : ''}></i>`).join('');
      u.setAttribute('role', 'img');
      u.setAttribute('aria-label', `${n}개 중 ${hot}개`);
    });
  };

  function initGallery() {
    const gallery = $('#gallery');
    gallery.innerHTML = PF.works.map(w =>
      `<a href="#${w.id}" class="tile" aria-label="${w.title}. ${w.summary}"><div class="cover"><img src="img/cover-${w.id}.png" alt="" loading="lazy" decoding="async"></div>` +
      `<div class="desc"><div><h3>${w.title}</h3><p>${w.summary}</p></div>` +
      `<div class="tags">${w.tags.map(t => `<span>${t}</span>`).join('')}</div>${PF.arrow}</div></a>`).join('');
    const buttons = all('.layout button');
    buttons.forEach((b, i) => b.onclick = () => {
      gallery.classList.toggle('compact', !!i);
      buttons.forEach((el, j) => el.setAttribute('aria-pressed', i === j));
    });
  }

  function initBoard() {
    const board = $('#board');
    if (!board) return;
    const nodes = all('.node', board);
    const el = Object.fromEntries(nodes.map(n => [n.dataset.id, n]));
    const ids = Object.keys(el);
    const mids = ['field', 'craft', 'ai', 'growth'];
    const edges = [...mids.map(m => ['root', m]), ...mids.map(m => [m, 'contact'])];
    const PAD = 14, SNAP = 6;
    // 위치는 남는 공간에 대한 비율로 저장한다. 화면 크기가 바뀌어도 배치가 유지된다.
    const layouts = {
      wide: {
        dir: 'h', nw: 172, nh: 62,
        pos: { root: [0, .5], field: [.44, .02], craft: [.57, .34], ai: [.44, .66], growth: [.57, .98], contact: [1, .5] },
        tidy: { field: [.5, .02], craft: [.5, .34], ai: [.5, .66], growth: [.5, .98] },
      },
      tall: {
        // 좁은 화면은 두 열 사이에 선이 지나갈 통로를 남긴다. 노드 폭은 measure에서 보드 폭에 맞춘다.
        dir: 'v', nw: 150, nh: 58,
        pos: { root: [.5, 0], field: [0, .27], craft: [1, .36], ai: [0, .62], growth: [1, .71], contact: [.5, 1] },
        tidy: { field: [0, .27], craft: [1, .27], ai: [0, .68], growth: [1, .68] },
      },
    };
    let mode, L, bw = 0, bh = 0, pos = {}, view = null, anim = 0, animEnd = 0;
    const undo = [], redo = [];
    const wires = $('#wires'), guides = $('#guides'), stat = $('#boardstat');
    const freeW = () => Math.max(1, bw - L.nw - PAD * 2), freeH = () => Math.max(1, bh - L.nh - PAD * 2);
    // pos는 확정된 배치, view는 되돌리기나 정렬로 움직이는 동안 화면에 보이는 중간 배치다.
    const px = id => { const p = (view || pos)[id]; return [PAD + p[0] * freeW(), PAD + p[1] * freeH()]; };
    const settle = () => { cancelAnimationFrame(anim); clearTimeout(animEnd); view = null; };
    const copy = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, v.slice()]));

    // 화살촉은 마커 대신 선의 끝점에 직접 그린다. 마커는 브라우저마다 선과 따로 놀았다.
    wires.innerHTML = edges.map(() => '<path class="wire"/><path class="wire tip"/>').join('');
    const paths = all('path.wire:not(.tip)', wires), tips = all('path.tip', wires);
    const tip = (x, y, ux, uy) => {
      const bx = x - ux * 8, by = y - uy * 8;
      return `M${bx - uy * 4.5} ${by + ux * 4.5}L${x} ${y}L${bx + uy * 4.5} ${by - ux * 4.5}`;
    };

    function place(id) {
      const [x, y] = px(id);
      el[id].style.setProperty('--x', x + 'px');
      el[id].style.setProperty('--y', y + 'px');
    }
    function drawWires() {
      edges.forEach(([a, b], i) => {
        const [ax, ay] = px(a), [bx, by] = px(b);
        let d, t;
        if (L.dir === 'h') {
          const sx = ax + L.nw, sy = ay + L.nh / 2, tx = bx - 1, ty = by + L.nh / 2, k = Math.max(36, Math.abs(tx - sx) / 2);
          d = `M${sx} ${sy}C${sx + k} ${sy} ${tx - k} ${ty} ${tx} ${ty}`;
          t = tip(tx, ty, 1, 0);
        } else if (a === 'root') {
          // 위에서 통로를 따라 내려와 노드의 안쪽 옆면으로 들어간다.
          const sx = ax + L.nw / 2, sy = ay + L.nh, left = bx + L.nw / 2 < sx;
          const tx = left ? bx + L.nw + 1 : bx - 1, ty = by + L.nh * .32;
          d = `M${sx} ${sy}C${sx} ${ty} ${sx} ${ty} ${tx} ${ty}`;
          t = tip(tx, ty, left ? -1 : 1, 0);
        } else {
          // 노드의 안쪽 옆면에서 나와 통로를 따라 아래 노드로 내려간다.
          const tx = bx + L.nw / 2, ty = by - 1, left = ax + L.nw / 2 < tx;
          const sx = left ? ax + L.nw : ax, sy = ay + L.nh * .72;
          d = `M${sx} ${sy}C${tx} ${sy} ${tx} ${sy} ${tx} ${ty}`;
          t = tip(tx, ty, 0, 1);
        }
        tips[i].setAttribute('d', t);
        paths[i].setAttribute('d', d);
      });
    }
    function render() { ids.forEach(place); drawWires(); }
    function buttons() {
      $('#undo').disabled = !undo.length;
      $('#redo').disabled = !redo.length;
    }
    function say(msg) { stat.textContent = msg; }
    const tally = () => `되돌리기 ${undo.length} / 다시 실행 ${redo.length}`;

    function measure() {
      const r = board.getBoundingClientRect();
      if (!r.width) return;
      bw = r.width; bh = r.height;
      const next = bw < 560 ? 'tall' : 'wide';
      if (next !== mode) {
        settle();
        mode = next; L = { ...layouts[mode] };
        if (mode === 'tall') L.nw = Math.round(clamp((bw - PAD * 2 - 34) / 2, 104, 150));
        board.style.setProperty('--nw', L.nw + 'px');
        board.style.setProperty('--nh', L.nh + 'px');
        pos = copy(L.pos);
        undo.length = redo.length = 0;
        buttons();
      }
      render();
    }

    // 기록: 끌기 한 번, 키보드 연속 이동, 정렬(노드 4개)를 각각 내역 1건으로 쌓는다.
    function commit(label, before, key) {
      const after = {};
      let changed = false;
      for (const id in before) {
        after[id] = pos[id].slice();
        if (Math.abs(after[id][0] - before[id][0]) > 1e-4 || Math.abs(after[id][1] - before[id][1]) > 1e-4) changed = true;
      }
      if (!changed) return false;
      const last = undo[undo.length - 1];
      if (key && last && last.key === key && performance.now() - last.at < 900) {
        last.after = after; last.at = performance.now();
      } else {
        undo.push({ label, before, after, key, at: performance.now() });
        redo.length = 0;
      }
      buttons();
      return true;
    }
    // 노드와 선을 같은 프레임에서 함께 옮긴다. 선이 노드보다 먼저 도착하지 않게 하기 위해서다.
    function apply(state) {
      const from = copy(view || pos);
      settle();
      Object.assign(pos, copy(state));
      if (reduced.matches) { render(); return; }
      const to = copy(pos), t0 = performance.now();
      view = from;
      const finish = () => { settle(); render(); };
      const tick = now => {
        const k = Math.min(1, (now - t0) / 220), e = 1 - Math.pow(1 - k, 3);
        if (k >= 1) { finish(); return; }
        view = Object.fromEntries(ids.map(id => [id, [from[id][0] + (to[id][0] - from[id][0]) * e, from[id][1] + (to[id][1] - from[id][1]) * e]]));
        render();
        anim = requestAnimationFrame(tick);
      };
      anim = requestAnimationFrame(tick);
      animEnd = setTimeout(finish, 400);   // 탭이 가려져 프레임이 돌지 않아도 최종 배치로 끝낸다
    }
    function stepBack() {
      const h = undo.pop();
      if (!h) return;
      redo.push(h); apply(h.before); buttons();
      say(`${h.label} 되돌림. ${tally()}`);
    }
    function stepForward() {
      const h = redo.pop();
      if (!h) return;
      undo.push(h); apply(h.after); buttons();
      say(`${h.label} 다시 실행. ${tally()}`);
    }
    $('#undo').onclick = stepBack;
    $('#redo').onclick = stepForward;
    $('#tidy').onclick = () => {
      const before = Object.fromEntries(mids.map(m => [m, pos[m].slice()]));
      const target = Object.fromEntries(mids.map(m => [m, L.tidy[m]]));
      const same = mids.every(m => Math.abs(pos[m][0] - target[m][0]) < 1e-4 && Math.abs(pos[m][1] - target[m][1]) < 1e-4);
      if (same) { say('이미 가지런합니다'); return; }
      const keep = copy(pos);
      Object.assign(keep, copy(target));
      apply(keep);
      commit('정렬', before);
      say(`노드 4개 이동을 내역 1건으로 기록. ${tally()}`);
    };

    // 정렬선: 다른 노드의 왼쪽, 가운데, 오른쪽(위, 가운데, 아래)과 6px 안이면 붙인다.
    function snap(id, x, y) {
      let bestX = null, bestY = null;
      const lines = [];
      for (const o of ids) {
        if (o === id) continue;
        const [ox, oy] = px(o);
        for (const [m, t] of [[0, 0], [L.nw / 2, L.nw / 2], [L.nw, L.nw], [0, L.nw], [L.nw, 0]]) {
          const d = ox + t - (x + m);
          if (Math.abs(d) <= SNAP && (!bestX || Math.abs(d) < Math.abs(bestX.d))) bestX = { d, at: ox + t, oy };
        }
        for (const [m, t] of [[0, 0], [L.nh / 2, L.nh / 2], [L.nh, L.nh], [0, L.nh], [L.nh, 0]]) {
          const d = oy + t - (y + m);
          if (Math.abs(d) <= SNAP && (!bestY || Math.abs(d) < Math.abs(bestY.d))) bestY = { d, at: oy + t, ox };
        }
      }
      if (bestX) { x += bestX.d; }
      if (bestY) { y += bestY.d; }
      if (bestX) lines.push(`<path class="guide" d="M${bestX.at} ${Math.min(y, bestX.oy) - 10}V${Math.max(y, bestX.oy) + L.nh + 10}"/>`);
      if (bestY) lines.push(`<path class="guide" d="M${Math.min(x, bestY.ox) - 10} ${bestY.at}H${Math.max(x, bestY.ox) + L.nw + 10}"/>`);
      return { x, y, lines, snapped: !!(bestX || bestY) };
    }
    function setPx(id, x, y) {
      x = clamp(x, PAD, bw - L.nw - PAD); y = clamp(y, PAD, bh - L.nh - PAD);
      pos[id] = [(x - PAD) / freeW(), (y - PAD) / freeH()];
      place(id); drawWires();
      return [x, y];
    }

    let skipClick = false;
    nodes.forEach(node => {
      const id = node.dataset.id;
      node.draggable = false;
      // 몸통은 끌기 전용이다. 구역으로 가는 길은 이 화살표와 키보드 Enter만 남긴다.
      node.insertAdjacentHTML('beforeend', `<i class="jump" aria-hidden="true">${PF.arrow}</i>`);
      node.addEventListener('dragstart', e => e.preventDefault());
      node.addEventListener('pointerdown', e => {
        if (e.button || e.target.closest('.jump')) return;
        board.classList.remove('intro');
        if (view) { settle(); render(); }
        const [sx, sy] = px(id), start = [e.clientX, e.clientY], before = { [id]: pos[id].slice() };
        let moving = false;
        node.setPointerCapture(e.pointerId);
        const move = ev => {
          const dx = ev.clientX - start[0], dy = ev.clientY - start[1];
          if (!moving && Math.hypot(dx, dy) < 4) return;
          if (!moving) { moving = true; node.classList.add('drag'); }
          const s = snap(id, clamp(sx + dx, PAD, bw - L.nw - PAD), clamp(sy + dy, PAD, bh - L.nh - PAD));
          const [x, y] = setPx(id, s.x, s.y);
          guides.innerHTML = s.lines.join('');
          say(`x ${Math.round(x)}  y ${Math.round(y)}${s.snapped ? '  정렬선에 붙음' : ''}`);
        };
        const up = () => {
          node.removeEventListener('pointermove', move);
          node.removeEventListener('pointerup', up);
          node.removeEventListener('pointercancel', up);
          node.classList.remove('drag');
          guides.innerHTML = '';
          if (moving) {
            skipClick = true;
            setTimeout(() => (skipClick = false), 0);
            if (commit(`${node.querySelector('b').textContent} 이동`, before)) say(`이동 1건 기록. ${tally()}`);
          } else say('끌면 옮겨집니다. 구역으로 가려면 화살표를 누르세요.');
        };
        node.addEventListener('pointermove', move);
        node.addEventListener('pointerup', up);
        node.addEventListener('pointercancel', up);
      });
      // 집었다가 그대로 놓은 것이 이동으로 이어지지 않게 한다. e.detail이 0이면 키보드로 연 것이라 그대로 둔다.
      node.addEventListener('click', e => { if (skipClick || (e.detail > 0 && !e.target.closest('.jump'))) e.preventDefault(); });
      node.addEventListener('keydown', e => {
        const step = e.shiftKey ? 1 : 8;
        const d = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[e.key];
        if (!d) return;
        e.preventDefault();
        board.classList.remove('intro');
        if (view) { settle(); render(); }
        const before = { [id]: pos[id].slice() }, [x, y] = px(id);
        const [nx, ny] = setPx(id, x + d[0], y + d[1]);
        commit(`${node.querySelector('b').textContent} 이동`, before, 'key:' + id);
        say(`x ${Math.round(nx)}  y ${Math.round(ny)}  ${tally()}`);
      });
    });

    // 글자를 입력하는 중에는 단축키를 가로채지 않는다.
    document.addEventListener('keydown', e => {
      if ($('#home').hidden || !(e.ctrlKey || e.metaKey)) return;
      const t = e.target;
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
      const k = e.key.toLowerCase();
      if (k === 'z' && !e.shiftKey && undo.length) { e.preventDefault(); stepBack(); }
      else if (((k === 'z' && e.shiftKey) || k === 'y') && redo.length) { e.preventDefault(); stepForward(); }
    });

    new ResizeObserver(measure).observe(board);
    measure();
    setTimeout(() => board.classList.remove('intro'), 1500);
    PF.remeasureBoard = measure;
  }
})();
