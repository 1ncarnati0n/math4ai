// Graph2D: 함수 그래프용 좌표평면 (미적분 공통 위젯)
// createGraph(root, {
//   x: [xmin, xmax], y: [ymin, ymax], width, height,
//   state: {...}, controls: '<input data-s="key" ...>',   // data-s 입력은 state[key]와 양방향 연결
//   points: [{ id, x, y?, color, label, on?: x => y, draggable }],  // on: 그래프 위에 묶인 점(x만 움직임)
//   draw(g, state) -> readout HTML($...$ 수식 가능),  onChange(state),
//   view(state) -> {x, y}: 매 프레임 보이는 범위 계산
// })
// state.view = { x:[..], y:[..] } 를 바꾸면 보이는 범위가 바뀐다(확대 렌즈 등).
// g: 수학 좌표 단위 그리기 헬퍼. fn(f, color, w, dash), line, segment, arrow, dot, poly, rect, text,
//    fillUnder(f, a, b, color), fillBetween(f, h, a, b, color), vline, hline, tangent(f, x0, color), dfdx(f, x)
import { P as PAL } from './palette.js';
import { renderMath } from '../core/katex-render.js';

export const COL = { f: PAL.ink, tan: PAL.blue, df: PAL.orange, ddf: PAL.green, sec: PAL.violet, area: PAL.blueSoft, neg: PAL.orangeSoft, grid: PAL.grid, axis: PAL.axis, ink: PAL.ink, bg: PAL.bg, gray: PAL.gray };

export const dfdx = (f, x, h = 1e-5) => (f(x + h) - f(x - h)) / (2 * h);

export function createGraph(root, opts) {
  const W = opts.width ?? 520, H = opts.height ?? 360, R = 2;
  const state = { ...(opts.state ?? {}) };
  const pts = Object.fromEntries((opts.points ?? []).map(p => [p.id, { ...p }]));
  state.points = pts;
  root.classList.add('viz');
  root.innerHTML = `<canvas width="${W * R}" height="${H * R}" style="width:${W}px;height:${H}px"></canvas>
    <div class="viz-controls">${opts.controls ?? ''}<div class="readout"></div></div>`;
  const cv = root.querySelector('canvas'), ctx = cv.getContext('2d');
  let X = opts.x ?? [-5, 5], Y = opts.y ?? [-4, 4];
  const sx = x => (x - X[0]) / (X[1] - X[0]) * W * R;
  const sy = y => (Y[1] - y) / (Y[1] - Y[0]) * H * R;
  const P = (x, y) => [sx(x), sy(y)];

  const g = {
    ctx, get X() { return X; }, get Y() { return Y; }, dfdx,
    fn(f, color = COL.f, w = 2.5, dash, from = X[0], to = X[1]) {
      ctx.save(); ctx.strokeStyle = color; ctx.lineWidth = w * R; if (dash) ctx.setLineDash(dash.map(d => d * R));
      ctx.beginPath();
      const n = 600, span = Y[1] - Y[0];
      let pen = false, prev = null;
      for (let i = 0; i <= n; i++) {
        const x = from + (to - from) * i / n, y = f(x);
        const bad = !Number.isFinite(y) || Math.abs(y - (Y[0] + Y[1]) / 2) > span * 20;
        const jump = prev !== null && Number.isFinite(y) && Math.abs(y - prev) > span * 1.5; // 불연속(점근선)에서 선을 끊는다
        if (bad || jump) { pen = false; prev = bad ? null : y; if (bad) continue; }
        const [px, py] = P(x, y);
        pen ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
        pen = true; prev = y;
      }
      ctx.stroke(); ctx.restore();
    },
    segment(x1, y1, x2, y2, color = COL.ink, w = 2, dash) {
      ctx.save(); ctx.strokeStyle = color; ctx.lineWidth = w * R; if (dash) ctx.setLineDash(dash.map(d => d * R));
      ctx.beginPath(); ctx.moveTo(...P(x1, y1)); ctx.lineTo(...P(x2, y2)); ctx.stroke(); ctx.restore();
    },
    /** (x0, y0)를 지나고 기울기 m인 직선을 화면 끝까지 */
    line(x0, y0, m, color = COL.tan, w = 2, dash) { g.segment(X[0], y0 + m * (X[0] - x0), X[1], y0 + m * (X[1] - x0), color, w, dash); },
    vline(x, color = COL.axis, w = 1, dash = [5, 4]) { g.segment(x, Y[0], x, Y[1], color, w, dash); },
    hline(y, color = COL.axis, w = 1, dash = [5, 4]) { g.segment(X[0], y, X[1], y, color, w, dash); },
    tangent(f, x0, color = COL.tan, w = 2) { g.line(x0, f(x0), dfdx(f, x0), color, w); },
    arrow(x1, y1, x2, y2, color = COL.ink, w = 2.5) {
      const [ax, ay] = P(x1, y1), [bx, by] = P(x2, y2);
      if (Math.hypot(bx - ax, by - ay) < 2) return;
      ctx.save(); ctx.strokeStyle = ctx.fillStyle = color; ctx.lineWidth = w * R;
      ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke();
      const t = Math.atan2(by - ay, bx - ax), h = 10 * R;
      ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx - h * Math.cos(t - .4), by - h * Math.sin(t - .4)); ctx.lineTo(bx - h * Math.cos(t + .4), by - h * Math.sin(t + .4)); ctx.fill();
      ctx.restore();
    },
    dot(x, y, color = COL.ink, r = 5, hollow = false) {
      ctx.save(); ctx.beginPath(); ctx.arc(...P(x, y), r * R, 0, 7);
      if (hollow) { ctx.fillStyle = PAL.bg; ctx.fill(); ctx.strokeStyle = color; ctx.lineWidth = 2 * R; ctx.stroke(); } else { ctx.fillStyle = color; ctx.fill(); }
      ctx.restore();
    },
    poly(points, fill) { ctx.fillStyle = fill; ctx.beginPath(); points.forEach((p, i) => i ? ctx.lineTo(...P(...p)) : ctx.moveTo(...P(...p))); ctx.closePath(); ctx.fill(); },
    rect(x, y0, w, h, fill, stroke) { // (x, y0)에서 폭 w, 높이 h (h 음수 가능)
      const [px, py] = P(x, y0 + Math.max(0, h)), [qx, qy] = P(x + w, y0 + Math.min(0, h));
      ctx.fillStyle = fill; ctx.fillRect(px, py, qx - px, qy - py);
      if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = R; ctx.strokeRect(px, py, qx - px, qy - py); }
    },
    fillBetween(f, h, a, b, color = COL.area, n = 300) {
      const top = [], bot = [];
      for (let i = 0; i <= n; i++) { const x = a + (b - a) * i / n; top.push([x, f(x)]); bot.unshift([x, h(x)]); }
      g.poly([...top, ...bot].filter(p => Number.isFinite(p[1])), color);
    },
    /** 위는 color, 아래(음수)는 negColor 로 칠한다 */
    fillUnder(f, a, b, color = COL.area, negColor = COL.neg) {
      g.fillBetween(x => Math.max(0, f(x)), () => 0, a, b, color);
      g.fillBetween(x => Math.min(0, f(x)), () => 0, a, b, negColor);
    },
    text(x, y, s, color = COL.ink, size = 13) { ctx.fillStyle = color; ctx.font = `bold ${size * R}px Geist, Pretendard, system-ui`; const [px, py] = P(x, y); ctx.fillText(s, px + 5 * R, py - 5 * R); },
  };

  function grid() {
    const step = niceStep((X[1] - X[0]) / 10), stepY = niceStep((Y[1] - Y[0]) / 8);
    ctx.font = `${12 * R}px Geist, Pretendard, system-ui`; ctx.fillStyle = PAL.tick; // 눈금 숫자는 축선보다 진하게(대비 4.5:1)
    for (let x = Math.ceil(X[0] / step) * step; x <= X[1] + 1e-9; x += step) {
      g.segment(x, Y[0], x, Y[1], Math.abs(x) < 1e-9 ? COL.axis : COL.grid, 1);
      if (Math.abs(x) > 1e-9) { const [px] = P(x, 0); ctx.fillText(+x.toFixed(6), px + 3 * R, Math.min(H * R - 4 * R, Math.max(12 * R, sy(0) + 13 * R))); }
    }
    for (let y = Math.ceil(Y[0] / stepY) * stepY; y <= Y[1] + 1e-9; y += stepY) {
      g.segment(X[0], y, X[1], y, Math.abs(y) < 1e-9 ? COL.axis : COL.grid, 1);
      if (Math.abs(y) > 1e-9) { const [, py] = P(0, y); ctx.fillText(+y.toFixed(6), Math.min(W * R - 30 * R, Math.max(3 * R, sx(0) + 4 * R)), py - 3 * R); }
    }
  }

  function draw() {
    if (opts.view) state.view = opts.view(state);
    if (state.view) { X = state.view.x; Y = state.view.y; }
    ctx.clearRect(0, 0, cv.width, cv.height);
    grid();
    for (const p of Object.values(pts)) if (p.on) p.y = p.on(p.x, state); // on(x, state): 상태에 따라 바뀌는 곡선도 가능
    const html = opts.draw?.(g, state) ?? '';
    for (const p of Object.values(pts)) if (!p.hidden) {
      g.dot(p.x, p.y, p.color ?? COL.ink, p.draggable ? 7 : 5);
      if (p.label) g.text(p.x, p.y, p.label, p.color ?? COL.ink);
    }
    const ro = root.querySelector('.readout');
    ro.innerHTML = html;
    if (html.includes('$')) renderMath(ro);
  }

  let drag = null;
  const pos = e => { const r = cv.getBoundingClientRect(); return [X[0] + (e.clientX - r.left) / r.width * (X[1] - X[0]), Y[1] - (e.clientY - r.top) / r.height * (Y[1] - Y[0])]; };
  cv.addEventListener('pointerdown', e => {
    const [x, y] = pos(e), tx = (X[1] - X[0]) * 0.04, ty = (Y[1] - Y[0]) * 0.06;
    const hit = Object.values(pts).find(p => p.draggable && Math.abs(p.x - x) < tx && (p.on ? true : Math.abs(p.y - y) < ty));
    if (hit) { drag = hit; cv.setPointerCapture(e.pointerId); e.preventDefault(); }
  });
  cv.addEventListener('pointermove', e => {
    if (!drag) return;
    let [x, y] = pos(e);
    const lo = drag.min ?? X[0], hi = drag.max ?? X[1];
    if (drag.snap) { x = Math.round(x / drag.snap) * drag.snap; y = Math.round(y / drag.snap) * drag.snap; }
    drag.x = Math.max(lo, Math.min(hi, x));
    if (!drag.on) drag.y = Math.max(Y[0], Math.min(Y[1], y));
    api.redraw();
  });
  cv.addEventListener('pointerup', () => { drag = null; });

  const api = {
    state, root, g,
    redraw() { draw(); syncInputs(); opts.onChange?.(state); },
    get: () => Object.fromEntries(Object.entries(pts).map(([id, p]) => [id, p.x])),
    /** 애니메이션: step(t) 를 dur ms 동안 호출 */
    animate(step, dur = 1200) {
      const t0 = performance.now();
      const tick = now => { const t = Math.min(1, (now - t0) / dur); step(t); api.redraw(); if (t < 1) requestAnimationFrame(tick); };
      requestAnimationFrame(tick);
    },
  };
  const inputs = [...root.querySelectorAll('[data-s]')];
  function syncInputs() {
    for (const el of inputs) {
      const v = state[el.dataset.s];
      if (el.type === 'checkbox') el.checked = !!v;
      else if (document.activeElement !== el && v !== undefined) el.value = v;
      const out = root.querySelector(`[data-out="${el.dataset.s}"]`);
      if (out && typeof v === 'number') out.textContent = +v.toFixed(3);
    }
  }
  for (const el of inputs) el.addEventListener('input', () => {
    const v = el.type === 'checkbox' ? el.checked : el.tagName === 'SELECT' ? el.value : parseFloat(el.value);
    if (typeof v === 'number' && !Number.isFinite(v)) return;
    state[el.dataset.s] = v; api.redraw();
  });
  // data-act 버튼은 opts.actions[name](api) 호출
  root.querySelectorAll('[data-act]').forEach(b => b.addEventListener('click', () => opts.actions?.[b.dataset.act]?.(api)));
  api.redraw();
  if (typeof document !== "undefined") document.fonts?.ready?.then(() => api.redraw()); // 웹폰트 로드 후 캔버스 글자 다시 그리기
  return api;
}

function niceStep(raw) {
  const p = 10 ** Math.floor(Math.log10(raw)), m = raw / p;
  return (m < 1.5 ? 1 : m < 3.5 ? 2 : m < 7.5 ? 5 : 10) * p;
}

export const fmt = (x, d = 3) => (Number.isFinite(x) ? (Math.abs(x) < 10 ** -d / 2 ? 0 : +x.toFixed(d)).toString() : '정의 안 됨');
