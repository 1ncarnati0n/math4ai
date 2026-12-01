// Plane2D: 드래그 가능한 벡터가 있는 좌표평면. 레슨마다 extras(draw) 콜백으로 덧그림을 추가한다.
// createPlane(root, { range, size, vectors:[{id,x,y,color,label,draggable}], draw(g, state), controls, onChange })
// g: 좌표계 단위의 그리기 헬퍼 (arrow, line, poly, dot, text, segment)
import { P as PAL } from './palette.js';
import { renderMath } from '../core/katex-render.js';

export const PALETTE = { u: PAL.green, v: PAL.orange, w: PAL.blue, sum: PAL.ink, proj: PAL.violet, fill: PAL.violetSoft, grid: PAL.grid, axis: PAL.axis };

export function createPlane(root, opts) {
  const range = opts.range ?? 5, size = opts.size ?? 420, R = 2; // R: 레티나 배율
  const state = { vectors: Object.fromEntries(opts.vectors.map(v => [v.id, { ...v }])), ...(opts.state ?? {}) };
  root.classList.add('viz');
  root.innerHTML = `<canvas width="${size * R}" height="${size * R}" style="width:${size}px;height:${size}px"></canvas>
    <div class="viz-controls">${opts.controls ?? ''}<div class="readout"></div></div>`;
  const cv = root.querySelector('canvas'), ctx = cv.getContext('2d');
  const k = size * R / (2 * range);
  const P = (x, y) => [(x + range) * k, (range - y) * k];

  const g = {
    ctx, range,
    line(x1, y1, x2, y2, color, w = 2, dash) { // 무한 직선 대신 긴 선분
      ctx.save(); ctx.strokeStyle = color; ctx.lineWidth = w * R / 2 * 2; if (dash) ctx.setLineDash(dash.map(d => d * R));
      ctx.beginPath(); ctx.moveTo(...P(x1, y1)); ctx.lineTo(...P(x2, y2)); ctx.stroke(); ctx.restore();
    },
    poly(pts, fill) { ctx.fillStyle = fill; ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(...P(...p)) : ctx.moveTo(...P(...p))); ctx.closePath(); ctx.fill(); },
    dot(x, y, color, r = 5) { ctx.fillStyle = color; ctx.beginPath(); ctx.arc(...P(x, y), r * R, 0, 7); ctx.fill(); },
    text(x, y, s, color = PAL.ink) { ctx.fillStyle = color; ctx.font = `bold ${14 * R}px Geist, Pretendard, system-ui`; const [px, py] = P(x, y); ctx.fillText(s, px + 6 * R, py - 6 * R); },
    arrow(x1, y1, x2, y2, color, label, w = 3) {
      const [ax, ay] = P(x1, y1), [bx, by] = P(x2, y2);
      if (Math.hypot(bx - ax, by - ay) < 1) return;
      ctx.strokeStyle = ctx.fillStyle = color; ctx.lineWidth = w * R;
      ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke();
      const t = Math.atan2(by - ay, bx - ax), h = 12 * R;
      ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx - h * Math.cos(t - .4), by - h * Math.sin(t - .4));
      ctx.lineTo(bx - h * Math.cos(t + .4), by - h * Math.sin(t + .4)); ctx.fill();
      if (label) { ctx.font = `bold ${15 * R}px Geist, Pretendard, system-ui`; ctx.fillText(label, bx + 6 * R, by - 6 * R); }
    },
  };

  function draw() {
    ctx.clearRect(0, 0, cv.width, cv.height);
    for (let i = -range; i <= range; i++) {
      g.line(i, -range, i, range, i ? PALETTE.grid : PALETTE.axis, i ? 0.5 : 1);
      g.line(-range, i, range, i, i ? PALETTE.grid : PALETTE.axis, i ? 0.5 : 1);
    }
    const readout = opts.draw?.(g, state) ?? '';
    for (const v of Object.values(state.vectors)) if (!v.hidden) {
      g.arrow(0, 0, v.x, v.y, v.color, v.label);
      if (v.draggable) g.dot(v.x, v.y, v.color, 7);
    }
    const ro = root.querySelector('.readout');
    ro.innerHTML = readout;
    if (readout.includes('$')) renderMath(ro);
  }

  let drag = null;
  const pos = e => { const r = cv.getBoundingClientRect(); const s = (cv.width / R) / r.width; return [((e.clientX - r.left) * s) * R / k - range, range - ((e.clientY - r.top) * s) * R / k]; };
  cv.addEventListener('pointerdown', e => {
    const [x, y] = pos(e);
    const hit = Object.values(state.vectors).filter(v => v.draggable && Math.hypot(v.x - x, v.y - y) < range * 0.08);
    if (hit.length) { drag = hit[0]; cv.setPointerCapture(e.pointerId); e.preventDefault(); }
  });
  cv.addEventListener('pointermove', e => {
    if (!drag) return;
    let [x, y] = pos(e);
    const snap = opts.snap ?? 0.5;
    if (snap) { x = Math.round(x / snap) * snap; y = Math.round(y / snap) * snap; }
    drag.x = Math.max(-range, Math.min(range, x)); drag.y = Math.max(-range, Math.min(range, y));
    api.redraw();
  });
  cv.addEventListener('pointerup', () => { drag = null; });

  const api = {
    state, root,
    redraw() { draw(); opts.onChange?.(state); },
    get: () => Object.fromEntries(Object.entries(state.vectors).map(([id, v]) => [id, [v.x, v.y]])),
  };
  // 슬라이더/체크박스 컨트롤: <input data-s="key"> 는 state[key]에 연결된다
  root.querySelectorAll('[data-s]').forEach(el => {
    const key = el.dataset.s;
    if (el.type === 'checkbox') el.checked = !!state[key]; else el.value = state[key];
    el.addEventListener('input', () => { state[key] = el.type === 'checkbox' ? el.checked : parseFloat(el.value); api.redraw(); });
  });
  draw();
  if (typeof document !== "undefined") document.fonts?.ready?.then(() => api.redraw()); // 웹폰트 로드 후 캔버스 글자 다시 그리기
  return api;
}

// 작은 벡터 유틸
export const dot = (a, b) => a[0] * b[0] + a[1] * b[1];
export const norm = a => Math.hypot(...a);
export const fmt = (x, d = 2) => (Math.abs(x) < 1e-9 ? 0 : +x.toFixed(d)).toString();
