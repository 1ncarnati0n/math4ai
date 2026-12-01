// GridTransform2D: 2x2 행렬이 평면 격자를 어떻게 변형하는지 보여준다.
// - i-hat(초록), j-hat(주황) 끝점을 드래그하면 행렬이 바뀐다.
// - 행렬 입력칸을 바꾸면 그림이 바뀐다(양방향 연동).
// - t 슬라이더/재생 버튼으로 단위행렬 I에서 A로 변하는 과정을 애니메이션한다.
// - 단위정사각형의 상(평행사변형) 넓이 = |det A|
import { P as PAL } from './palette.js';
export const COLORS = { i: PAL.green, j: PAL.orange, area: PAL.violetSoft, grid: PAL.blue, base: PAL.grid, eig: PAL.violet };

export function createGridTransform(root, opts = {}) {
  const state = { a: 1, b: 0, c: 0, d: 1, t: 1, showEigen: false, ...opts.initial };
  const range = opts.range ?? 5;
  const size = opts.size ?? 420;
  const listeners = [];

  root.classList.add('viz', 'viz-grid');
  root.innerHTML = `
    <canvas width="${size * 2}" height="${size * 2}" style="width:${size}px;height:${size}px"></canvas>
    <div class="viz-controls">
      <div class="matrix-input">
        <span class="bracket">[</span>
        <div class="cols">
          <div class="col" style="--c:${COLORS.i}"><input data-k="a" type="number" step="0.1"><input data-k="c" type="number" step="0.1"></div>
          <div class="col" style="--c:${COLORS.j}"><input data-k="b" type="number" step="0.1"><input data-k="d" type="number" step="0.1"></div>
        </div>
        <span class="bracket">]</span>
      </div>
      <label class="row">t <input data-k="t" type="range" min="0" max="1" step="0.01"></label>
      <div class="row"><button data-act="play">▶ I → A 재생</button>
        ${opts.eigenToggle ? '<label><input data-k="showEigen" type="checkbox"> 고유벡터</label>' : ''}</div>
      <div class="readout"></div>
    </div>`;
  const cv = root.querySelector('canvas');
  const ctx = cv.getContext('2d');
  const readout = root.querySelector('.readout');
  const inputs = [...root.querySelectorAll('input[data-k]')];

  const scale = size / (2 * range);
  const toPx = (x, y) => [(x + range) * scale * 2, (range - y) * scale * 2];
  const fromPx = (px, py) => [px / scale - range, range - py / scale];

  // t로 보간한 현재 행렬
  const M = () => {
    const { a, b, c, d, t } = state;
    return [1 + (a - 1) * t, b * t, c * t, 1 + (d - 1) * t];
  };
  const apply = ([a, b, c, d], x, y) => [a * x + b * y, c * x + d * y];

  function line(m, x1, y1, x2, y2, color, w) {
    const [p, q] = apply(m, x1, y1), [r, s] = apply(m, x2, y2);
    ctx.strokeStyle = color; ctx.lineWidth = w;
    ctx.beginPath(); ctx.moveTo(...toPx(p, q)); ctx.lineTo(...toPx(r, s)); ctx.stroke();
  }
  function arrow(x, y, color, label) {
    const [ox, oy] = toPx(0, 0), [px, py] = toPx(x, y);
    ctx.strokeStyle = ctx.fillStyle = color; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(px, py); ctx.stroke();
    const ang = Math.atan2(py - oy, px - ox);
    ctx.beginPath(); ctx.moveTo(px, py);
    ctx.lineTo(px - 24 * Math.cos(ang - 0.4), py - 24 * Math.sin(ang - 0.4));
    ctx.lineTo(px - 24 * Math.cos(ang + 0.4), py - 24 * Math.sin(ang + 0.4));
    ctx.fill();
    ctx.beginPath(); ctx.arc(px, py, 12, 0, 7); ctx.fill();
    ctx.font = 'bold 30px Geist, Pretendard, system-ui'; ctx.fillText(label, px + 14, py - 14);
  }

  function eigen([a, b, c, d]) {
    const tr = a + d, det = a * d - b * c, disc = tr * tr / 4 - det;
    if (disc < 0) return [];
    const out = [];
    for (const s of disc === 0 ? [1] : [1, -1]) {
      const l = tr / 2 + s * Math.sqrt(disc);
      let v = Math.abs(b) > 1e-9 ? [b, l - a] : Math.abs(c) > 1e-9 ? [l - d, c] : (s > 0 ? [1, 0] : [0, 1]);
      const n = Math.hypot(...v); out.push({ l, v: [v[0] / n, v[1] / n] });
    }
    return out;
  }

  function draw() {
    const m = M();
    ctx.clearRect(0, 0, cv.width, cv.height);
    const R = range * 3;
    for (let k = -R; k <= R; k++) { // 원래 격자(흐리게)
      line([1, 0, 0, 1], k, -R, k, R, COLORS.base, k === 0 ? 3 : 1.5);
      line([1, 0, 0, 1], -R, k, R, k, COLORS.base, k === 0 ? 3 : 1.5);
    }
    for (let k = -R; k <= R; k++) { // 변형된 격자
      line(m, k, -R, k, R, COLORS.grid, k === 0 ? 3.5 : 1.5);
      line(m, -R, k, R, k, COLORS.grid, k === 0 ? 3.5 : 1.5);
    }
    // 단위정사각형의 상
    ctx.fillStyle = COLORS.area; ctx.beginPath();
    [[0, 0], [1, 0], [1, 1], [0, 1]].forEach(([x, y], n) => { const p = toPx(...apply(m, x, y)); n ? ctx.lineTo(...p) : ctx.moveTo(...p); });
    ctx.fill();
    if (state.showEigen) for (const { v } of eigen([state.a, state.b, state.c, state.d])) {
      line([1, 0, 0, 1], -R * v[0], -R * v[1], R * v[0], R * v[1], COLORS.eig, 4);
    }
    arrow(m[0], m[2], COLORS.i, 'î');
    arrow(m[1], m[3], COLORS.j, 'ĵ');
    const det = m[0] * m[3] - m[1] * m[2];
    readout.innerHTML = `det = <b>${det.toFixed(2)}</b> &nbsp; (넓이 배율 ${Math.abs(det).toFixed(2)}배${det < 0 ? ', 방향 뒤집힘' : ''}${Math.abs(det) < 1e-6 ? ', 평면이 납작해짐' : ''})`
      + (state.showEigen ? '<br>' + (eigen([state.a, state.b, state.c, state.d]).map(e => `λ = ${e.l.toFixed(2)}`).join(', ') || '실수 고유벡터 없음(회전 성분)') : '');
  }

  function sync() {
    for (const el of inputs) {
      if (el.type === 'checkbox') el.checked = state[el.dataset.k];
      else if (document.activeElement !== el) el.value = +(+state[el.dataset.k]).toFixed(2);
    }
    draw();
    listeners.forEach(f => f(api.get()));
  }

  for (const el of inputs) el.addEventListener('input', () => {
    const v = el.type === 'checkbox' ? el.checked : parseFloat(el.value);
    if (el.type !== 'checkbox' && !Number.isFinite(v)) return;
    state[el.dataset.k] = v; sync();
  });

  // 드래그: i-hat/j-hat 끝점(t=1일 때만)
  let drag = null;
  const evPos = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * cv.width / r.width, (e.clientY - r.top) * cv.height / r.height]; }; // 축소 표시돼도 맞게
  cv.addEventListener('pointerdown', e => {
    const [px, py] = evPos(e);
    const m = M();
    for (const [k, x, y] of [['i', m[0], m[2]], ['j', m[1], m[3]]]) {
      const [qx, qy] = toPx(x, y);
      if (Math.hypot(px - qx, py - qy) < 40) { drag = k; state.t = 1; cv.setPointerCapture(e.pointerId); }
    }
  });
  cv.addEventListener('pointermove', e => {
    if (!drag) return;
    const [px, py] = evPos(e);
    let [x, y] = fromPx(px / 2, py / 2);
    if (opts.snap !== false) { x = Math.round(x * 2) / 2; y = Math.round(y * 2) / 2; }
    if (drag === 'i') { state.a = x; state.c = y; } else { state.b = x; state.d = y; }
    sync();
  });
  cv.addEventListener('pointerup', () => { drag = null; });

  root.querySelector('[data-act=play]').addEventListener('click', () => {
    const t0 = performance.now();
    const step = now => {
      const u = Math.min(1, (now - t0) / 1500);
      state.t = u < 0.5 ? 2 * u * u : 1 - 2 * (1 - u) * (1 - u); // ease in-out
      sync();
      if (u < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  });

  const api = {
    get: () => ({ a: state.a, b: state.b, c: state.c, d: state.d }),
    set: m => { Object.assign(state, m); sync(); },
    onChange: f => listeners.push(f),
  };
  sync();
  return api;
}
