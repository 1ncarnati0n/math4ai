// SlopeField: y' = F(x, y) 의 기울기장 위젯 (createGraph 위에 얹음)
// createSlopeField(root, {
//   F(x, y, state),  x, y, width, height, state, controls, actions, view(state) (createGraph 와 같음),
//   start: { x, y, min?, max?, snap? },   // 끌 수 있는 초기점 (min=max 로 x를 고정할 수 있음)
//   density: 격자 칸 수(기본 21), clickToMove: 빈 곳 클릭 시 초기점 이동(기본 true),
//   euler: state => ({ h, to }) | null,      // 오일러 꺾은선(초기점에서 x = to 까지 보폭 h)
//   exact: (x0, y0, state) => (x => y) | null,  // 정확한 해(점선)
//   draw(g, state, info) -> readout HTML   // info = { x0, y0, slope, euler: [[x,y],...] }
// })
// 초기점을 지나는 해 곡선은 RK4로 앞뒤로 적분해 그린다.
import { P as PAL } from './palette.js';
import { createGraph, COL } from './graph.js';

/** RK4 한 걸음 */
export function rk4Step(F, x, y, h) {
  const k1 = F(x, y), k2 = F(x + h / 2, y + h / 2 * k1), k3 = F(x + h / 2, y + h / 2 * k2), k4 = F(x + h, y + h * k3);
  return y + h / 6 * (k1 + 2 * k2 + 2 * k3 + k4);
}

/** RK4로 x0 → x1 까지 적분한 값 */
export function rk4Solve(F, x0, y0, x1, n = 400) {
  const h = (x1 - x0) / n;
  let x = x0, y = y0;
  for (let i = 0; i < n; i++) { y = rk4Step(F, x, y, h); x += h; }
  return y;
}

/** 오일러 꺾은선: [[x0,y0], [x1,y1], ...] (x = to 를 넘지 않음) */
export function eulerPath(F, x0, y0, h, to) {
  const pts = [[x0, y0]];
  const n = Math.max(0, Math.min(2000, Math.round((to - x0) / h + 1e-9)));
  let x = x0, y = y0;
  for (let i = 0; i < n; i++) { y = y + h * F(x, y); x = x0 + (i + 1) * h; pts.push([x, y]); if (!Number.isFinite(y)) break; }
  return pts;
}

/** 기울기장 선분만 그린다 (연습 문제 그림 등에서 재사용) */
export function drawField(g, F, { width = 520, height = 360, density = 21, color = PAL.field } = {}) {
  const [x0, x1] = g.X, [y0, y1] = g.Y;
  const ux = width / (x1 - x0), uy = height / (y1 - y0); // 화면 단위(px)당 수학 단위
  const cell = Math.min(width, height) / density, half = cell * 0.36;
  const nx = Math.round(width / cell), ny = Math.round(height / cell);
  for (let i = 0; i <= nx; i++) for (let j = 0; j <= ny; j++) {
    const x = x0 + (i + 0.5) * (x1 - x0) / (nx + 1), y = y0 + (j + 0.5) * (y1 - y0) / (ny + 1);
    const m = F(x, y);
    if (!Number.isFinite(m)) continue;
    // 화면에서 길이가 같도록: 방향 (ux, m·uy) 를 정규화
    const vx = ux, vy = m * uy, L = Math.hypot(vx, vy);
    const dx = half * vx / L / ux, dy = half * vy / L / uy;
    g.segment(x - dx, y - dy, x + dx, y + dy, color, 1.3);
  }
}

/** (x0, y0) 를 지나는 해 곡선을 RK4로 그린다 */
export function drawSolution(g, F, x0, y0, color = COL.tan, w = 2.5) {
  const [xa, xb] = g.X, [ya, yb] = g.Y, span = yb - ya, h = (xb - xa) / 400;
  for (const dir of [1, -1]) {
    let x = x0, y = y0;
    for (let i = 0; i < 800; i++) {
      const ny = rk4Step(F, x, y, dir * h), nx = x + dir * h;
      if (!Number.isFinite(ny) || ny < ya - span || ny > yb + span || nx < xa || nx > xb) break;
      if (Math.abs(ny - y) > span / 25) break; // 특이점(예: y' = -x/y 에서 y → 0)을 건너뛰어 다른 해로 넘어가지 않게
      g.segment(x, y, nx, ny, color, w);
      x = nx; y = ny;
    }
  }
}

export function createSlopeField(root, opts) {
  const W = opts.width ?? 520, H = opts.height ?? 360;
  const st = opts.start ?? { x: 0, y: 1 };
  const api = createGraph(root, {
    x: opts.x ?? [-4, 4], y: opts.y ?? [-3, 3], width: W, height: H,
    state: opts.state, controls: opts.controls, actions: opts.actions, onChange: opts.onChange, view: opts.view,
    points: [{ id: 'p', x: st.x, y: st.y, color: COL.df, draggable: true, min: st.min, max: st.max, snap: st.snap }],
    draw(g, s) {
      const F = (x, y) => opts.F(x, y, s);
      drawField(g, F, { width: W, height: H, density: opts.density ?? 21 });
      const p = s.points.p;
      const ex = opts.exact?.(p.x, p.y, s);
      drawSolution(g, F, p.x, p.y, COL.tan, 2.5);
      if (ex) g.fn(ex, COL.ink, 1.5, [6, 5]);
      let path = null;
      const eu = opts.euler?.(s);
      if (eu) {
        path = eulerPath(F, p.x, p.y, eu.h, eu.to);
        for (let i = 1; i < path.length; i++) g.segment(...path[i - 1], ...path[i], COL.sec, 2.5);
        for (const q of path) if (Number.isFinite(q[1])) g.dot(q[0], q[1], COL.sec, 3.5);
      }
      return opts.draw?.(g, s, { x0: p.x, y0: p.y, slope: F(p.x, p.y), euler: path }) ?? '';
    },
  });
  // 빈 곳을 클릭하면 초기점을 그 자리로 옮긴다
  if (opts.clickToMove !== false) {
    const cv = root.querySelector('canvas');
    cv.addEventListener('pointerdown', e => {
      const r = cv.getBoundingClientRect(), [X, Y] = [api.g.X, api.g.Y];
      const x = X[0] + (e.clientX - r.left) / r.width * (X[1] - X[0]), y = Y[1] - (e.clientY - r.top) / r.height * (Y[1] - Y[0]);
      const p = api.state.points.p;
      if (Math.abs(p.x - x) < (X[1] - X[0]) * 0.04 && Math.abs(p.y - y) < (Y[1] - Y[0]) * 0.06) return; // 점 위: 끌기에 맡김
      const sn = st.snap;
      p.x = Math.max(st.min ?? X[0], Math.min(st.max ?? X[1], sn ? Math.round(x / sn) * sn : x));
      p.y = sn ? Math.round(y / sn) * sn : y;
      api.redraw();
    });
  }
  api.getPoint = () => ({ x: api.state.points.p.x, y: api.state.points.p.y });
  return api;
}
