// GD1D: 1차원 경사하강법 놀이터 (createGraph 위에 구현)
// createGD(root, {
//   losses: ['bowl', 'double', ...] 또는 custom: { name, f, df, x:[..], y:[..], x0 },   // 손실 곡선
//   lr, lrMin, lrMax, lrStep, x0, momentum: true|false, beta, maxRun, width, height
// }) -> { get() => { lr, beta, x0, x, n }, state, graph }
// 시작점(곡선 위 점)을 끌고, 학습률 슬라이더를 바꾸고, 한 걸음/실행/초기화 버튼으로 반복점을 본다.
// simulate(df, x0, lr, steps, beta) 는 DOM 없이 쓸 수 있어 연습 문제 채점에도 쓴다.
import { createGraph, COL, fmt } from './graph.js';

export const LOSSES = {
  bowl: { name: '그릇 f(x) = x²', f: x => x * x, df: x => 2 * x, x: [-4, 4], y: [-1.5, 14], x0: 3.2 },
  narrow: { name: '좁은 골짜기 f(x) = 4x²', f: x => 4 * x * x, df: x => 8 * x, x: [-2, 2], y: [-1.5, 14], x0: 1.6 },
  double: { name: '두 골짜기 (비볼록)', f: x => x ** 4 / 4 - x * x + 0.3 * x + 1.5, df: x => x ** 3 - 2 * x + 0.3, x: [-2.6, 2.6], y: [-0.5, 4], x0: 2.2 },
  bumpy: { name: '울퉁불퉁 (지역 최솟값 여럿)', f: x => 0.15 * x * x + 0.6 * Math.sin(3 * x) + 1, df: x => 0.3 * x + 1.8 * Math.cos(3 * x), x: [-5, 5], y: [-0.5, 5.5], x0: 4.2 },
};

/** 경사하강(모멘텀 beta 선택) 반복점 배열. 발산하면 |x| > cap 에서 멈춘다. */
export function simulate(df, x0, lr, steps, beta = 0, cap = 1e6) {
  const xs = [x0];
  let x = x0, v = 0;
  for (let k = 0; k < steps; k++) {
    v = beta * v - lr * df(x);
    x = x + v;
    xs.push(x);
    if (!Number.isFinite(x) || Math.abs(x) > cap) break;
  }
  return xs;
}

/** 반복점 배열의 상태: 'diverge' | 'converge' | 'running', 그리고 방향이 바뀐 적이 있는지 */
export function classify(xs, df, tol = 1e-3) {
  const n = xs.length, last = xs[n - 1];
  let flips = 0;
  for (let k = 2; k < n; k++) if ((xs[k] - xs[k - 1]) * (xs[k - 1] - xs[k - 2]) < 0) flips++;
  if (!Number.isFinite(last) || Math.abs(last) > 1e3) return { status: 'diverge', flips };
  if (n >= 2 && Math.abs(df(last)) < tol && Math.abs(last - xs[n - 2]) < tol) return { status: 'converge', flips };
  if (n >= 4) {
    const d1 = Math.abs(xs[n - 1] - xs[n - 2]), d2 = Math.abs(xs[n - 2] - xs[n - 3]), d3 = Math.abs(xs[n - 3] - xs[n - 4]);
    if (d1 > d2 * 1.05 && d2 > d3 * 1.05 && d1 > 0.5) return { status: 'growing', flips };
  }
  return { status: 'running', flips };
}

const STATUS = {
  diverge: '<b style="color:var(--bad)">발산</b>: 걸음이 점점 커져 날아갔습니다.',
  growing: '<b style="color:var(--bad)">발산 중</b>: 걸음이 매번 커지고 있습니다.',
  converge: '<b style="color:var(--ok)">수렴</b>: 기울기가 거의 0인 곳에 멈췄습니다.',
  running: '진행 중',
};

export function createGD(root, opts = {}) {
  const table = opts.custom ? { custom: opts.custom } : Object.fromEntries((opts.losses ?? ['bowl', 'double', 'bumpy']).map(k => [k, LOSSES[k]]));
  const keys = Object.keys(table);
  const first = table[keys[0]];
  let cur = keys[0], lastLoss = keys[0], key = '', path = [], vel = 0, gen = 0;
  const L = () => table[cur];
  const lrMin = opts.lrMin ?? 0.01, lrMax = opts.lrMax ?? 1.2, lrStep = opts.lrStep ?? 0.01;
  const showMom = !!opts.momentum;

  const controls = `
    ${keys.length > 1 ? `<label class="row">손실 <select data-s="loss">${keys.map(k => `<option value="${k}">${table[k].name}</option>`).join('')}</select></label>` : ''}
    <label class="row">학습률 η <input type="range" min="${lrMin}" max="${lrMax}" step="${lrStep}" data-s="lr"> <span data-out="lr"></span></label>
    ${showMom ? '<label class="row">모멘텀 β <input type="range" min="0" max="0.95" step="0.05" data-s="beta"> <span data-out="beta"></span></label>' : ''}
    <div class="row"><button data-act="step">한 걸음</button><button class="primary" data-act="run">▶ 실행</button><button data-act="reset">초기화</button></div>`;

  function sync(s) {
    const x0 = s.points.s.x, k = `${cur}|${x0}|${s.lr}|${s.beta}`;
    if (k !== key) { key = k; path = [x0]; vel = 0; }
  }
  function stepOnce(s) {
    sync(s);
    const x = path[path.length - 1];
    if (!Number.isFinite(x) || Math.abs(x) > 1e3) return false;
    vel = (s.beta ?? 0) * vel - s.lr * L().df(x);
    path.push(x + vel);
    return true;
  }

  const graph = createGraph(root, {
    width: opts.width, height: opts.height, x: first.x, y: first.y,
    state: { loss: cur, lr: opts.lr ?? 0.1, beta: opts.beta ?? 0 },
    points: [{ id: 's', x: opts.x0 ?? first.x0, color: COL.ink, draggable: true, label: '시작', on: x => L().f(x) }],
    controls,
    view: s => {
      cur = s.loss in table ? s.loss : keys[0];
      if (cur !== lastLoss) { lastLoss = cur; s.points.s.x = L().x0; gen++; }
      s.points.s.min = L().x[0]; s.points.s.max = L().x[1];
      return { x: L().x, y: L().y };
    },
    draw: (g, s) => {
      sync(s);
      const { f, df } = L();
      g.fn(f, COL.f, 2.5);
      const pts = path.filter(x => Number.isFinite(x) && Math.abs(x) < 1e3);
      const yb = g.Y[0] + (g.Y[1] - g.Y[0]) * 0.04;
      for (let k = 1; k < pts.length; k++) {
        g.segment(pts[k - 1], f(pts[k - 1]), pts[k], f(pts[k]), COL.sec, 1.5, [4, 3]);
        g.segment(pts[k - 1], yb, pts[k], yb, 'rgba(122,94,168,0.5)', 1.5);
      }
      pts.forEach((x, k) => { if (k) g.dot(x, f(x), COL.sec, k === pts.length - 1 ? 6 : 3.5); g.dot(x, yb, COL.sec, 2.5); });
      const x = path[path.length - 1];
      if (Number.isFinite(x) && Math.abs(x) < 1e3) {
        const m = df(x), w = (g.X[1] - g.X[0]) * 0.12;
        g.segment(x - w, f(x) - m * w, x + w, f(x) + m * w, COL.tan, 2);
        const nx = x + (s.beta ?? 0) * vel - s.lr * m; // 다음 걸음 미리 보기
        g.arrow(x, yb, nx, yb, COL.df, 2);
      }
      const { status, flips } = classify(path, df);
      const n = path.length - 1;
      const xs = Number.isFinite(x) ? fmt(x, 4) : '∞';
      const osc = flips > 0 && status !== 'diverge' && status !== 'growing' ? ' <span class="muted">(좌우로 왔다 갔다 함)</span>' : '';
      return `반복 ${n}회 · x = <b>${xs}</b><br>f(x) = ${Number.isFinite(x) ? fmt(f(x), 4) : '∞'} · f′(x) = ${Number.isFinite(x) ? fmt(df(x), 4) : '∞'}<br>
        다음 걸음 = −η·f′(x)${showMom ? ' + β·(이전 걸음)' : ''}<br>${STATUS[status]}${osc}`;
    },
    actions: {
      step: api => { stepOnce(api.state); api.redraw(); },
      reset: api => { gen++; key = ''; api.redraw(); },
      run: api => {
        const my = ++gen, max = opts.maxRun ?? 60;
        const st0 = classify(path, L().df).status;
        if (st0 === 'converge' || st0 === 'diverge') key = ''; // 끝난 경로면 처음부터 다시
        let k = 0;
        const tick = () => {
          if (my !== gen) return;
          const ok = stepOnce(api.state);
          api.redraw();
          const st = classify(path, L().df).status;
          if (ok && ++k < max && st !== 'converge' && st !== 'diverge') setTimeout(tick, 110);
        };
        tick();
      },
    },
  });
  return {
    graph, state: graph.state,
    get: () => ({ lr: graph.state.lr, beta: graph.state.beta, x0: graph.state.points.s.x, x: path[path.length - 1], n: path.length - 1 }),
  };
}
