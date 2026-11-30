// C1-U7 미분방정식 · 레슨 4: 오일러 방법 — 접선을 따라 한 걸음씩
import { COL, fmt } from '../../js/viz/graph.js';
import { createSlopeField, rk4Solve } from '../../js/viz/slope-field.js';
import { randInt, nonzero, pick, shuffle } from '../../js/practice/engine.js';
import { terms } from '../../js/core/term.js';

const term = terms();
const P = v => (v < 0 ? `(${v})` : String(v));
const num = s => { const t = String(s).trim(); return t.includes('/') ? t.split('/').reduce((a, b) => +a / +b) : parseFloat(t); };
const near = (v, tol = 1e-6) => s => Math.abs(num(s) - v) <= tol;
const r6 = x => +x.toFixed(6); // 부동소수점 꼬리 제거

const EQS = {
  grow: { tex: "y' = y", F: (x, y) => y },
  xmy: { tex: "y' = x - y", F: (x, y) => x - y },
  logi: { tex: "y' = y(2 - y)", F: (x, y) => y * (2 - y) },
  gd: { tex: "y' = -2(y - 1)", F: (x, y) => -2 * (y - 1) },
};
// 오일러를 진행할 끝 x 와 보이는 범위 (학습률 예시 gd 는 더 길게 봐야 진동/발산이 보임)
const X_END = s => (s.which === 'gd' ? 6 : 2);
const VIEW = s => (s.which === 'gd' ? { x: [-0.5, 6.5], y: [-4, 6] } : { x: [-0.5, 3], y: [-1, 8] });

function eulerInfo(g, s, info) {
  const E = EQS[s.which], F = (x, y) => E.F(x, y), path = info.euler ?? [];
  const last = path[path.length - 1] ?? [info.x0, info.y0];
  const ref = rk4Solve(F, info.x0, info.y0, last[0], 2000);
  g.vline(X_END(s), COL.axis, 1);
  return `$${E.tex}$, $h = ${fmt(s.h, 3)}$ (${path.length - 1}걸음)<br>
    <span style="color:${COL.sec}">오일러: $y(${fmt(last[0], 2)}) \\approx ${fmt(last[1], 4)}$</span><br>
    <span style="color:${COL.f}">정확한 해: $${fmt(ref, 4)}$</span><br>오차 $= ${fmt(last[1] - ref, 4)}$`;
}

const generators = [
  rng => { // 오일러 한 걸음
    const a = nonzero(rng, -2, 2), b = nonzero(rng, -2, 2), x0 = randInt(rng, -2, 2), y0 = randInt(rng, -3, 3), h = pick(rng, [0.1, 0.5, 0.2]);
    const m = a * x0 + b * y0, y1 = r6(y0 + h * m);
    return {
      kind: 'numeric', answer: y1, expected: String(y1), check: near(y1),
      prompt: `$y' = ${a === 1 ? '' : a === -1 ? '-' : a}x ${b < 0 ? '-' : '+'} ${Math.abs(b) === 1 ? '' : Math.abs(b)}y$, $y(${x0}) = ${y0}$ 에서 보폭 $h = ${h}$ 로 오일러 방법을 한 번 적용하면 $y_1$ 은?`,
      hints: ['$y_1 = y_0 + h\\cdot F(x_0, y_0)$: 지금 점의 기울기로 $h$ 만큼 직진합니다.', `$F(${x0}, ${y0}) = ${m}$`],
      solution: `$y_1 = ${y0} + ${h}\\cdot ${P(m)} = ${y1}$ (점 $(${r6(x0 + h)}, ${y1})$ 에 도착)`,
    };
  },
  rng => { // y' = ky, 여러 걸음: (1 + hk)^n
    const k = pick(rng, [1, 2, -1]), h = pick(rng, [0.5, 0.1]), n = randInt(rng, 2, 3), y0 = pick(rng, [1, 2, 4]);
    const ans = r6(y0 * (1 + h * k) ** n);
    return {
      kind: 'numeric', answer: ans, expected: String(ans), check: near(ans, 1e-4),
      prompt: `$y' = ${k === 1 ? '' : k === -1 ? '-' : k}y$, $y(0) = ${y0}$ 을 보폭 $h = ${h}$ 로 오일러 방법 ${n}걸음 진행하면 $y(${r6(n * h)})$ 의 근삿값은?`,
      hints: [`한 걸음마다 $y_{k+1} = y_k + h\\cdot ${k === 1 ? '' : k}y_k = ${r6(1 + h * k)}\\,y_k$`, `${n}걸음이면 $${y0}\\cdot ${r6(1 + h * k)}^{${n}}$`],
      solution: `$y_${n} = ${y0}\\cdot(1 + ${h}\\cdot${P(k)})^{${n}} = ${ans}$. (정확한 값은 $${y0}e^{${r6(k * n * h)}} \\approx ${fmt(y0 * Math.exp(k * n * h), 4)}$)`,
    };
  },
  rng => { // 개념: 오차와 볼록성
    const Q = [
      { q: '오일러 방법에서 보폭 $h$ 를 절반으로 줄이면, 같은 지점에서의 전체 오차는 대략?',
        ok: '절반으로 줄어든다', bad: ['$\\frac14$ 로 줄어든다', '변하지 않는다', '두 배가 된다'], why: '오일러 방법은 1차 방법이라 전체 오차가 $h$ 에 비례합니다($O(h)$).' },
      { q: "$y' = y$, $y(0) = 1$ 의 해는 아래로 볼록합니다. 오일러 방법의 근삿값은 정확한 값보다?",
        ok: '항상 작다 (과소추정)', bad: ['항상 크다 (과대추정)', '정확히 같다', '번갈아 크고 작다'], why: '아래로 볼록한 곡선의 접선은 곡선 아래에 있으므로, 접선을 따라 가는 오일러는 계속 모자랍니다.' },
      { q: '오일러 방법 한 걸음에서 사용하는 기울기는?',
        ok: '출발점 $(x_k, y_k)$ 에서의 기울기', bad: ['도착점에서의 기울기', '두 점 기울기의 평균', '구간 전체의 평균 기울기'], why: '오일러는 출발점의 기울기만 보고 직진합니다. 두 점의 평균을 쓰면 개선된 오일러(호인 방법)입니다.' },
      { q: '$[0, 3]$ 구간을 보폭 $h = 0.01$ 로 오일러 방법을 쓰면 몇 걸음?',
        ok: '300걸음', bad: ['30걸음', '3000걸음', '301걸음'], why: '걸음 수 $= \\frac{3 - 0}{0.01} = 300$. 점은 시작점 포함 301개입니다.' },
    ];
    const c = pick(rng, Q), opts = shuffle(rng, [c.ok, ...c.bad]), ans = String(opts.indexOf(c.ok));
    return {
      kind: 'choice', choices: opts, answer: ans, expected: ans, prompt: c.q,
      hints: ['탐험 그래프에서 $h$ 를 바꿔 보며 확인할 수 있습니다.'],
      solution: c.why,
    };
  },
  rng => { // 필요한 걸음 수
    const a = randInt(rng, 0, 2), L = pick(rng, [1, 2, 3]), h = pick(rng, [0.5, 0.25, 0.1]);
    const n = Math.round(L / h);
    return {
      kind: 'numeric', answer: n, expected: String(n),
      prompt: `초기값 $y(${a})$ 에서 시작해 오일러 방법으로 $y(${a + L})$ 을 근사하려 합니다. 보폭이 $h = ${h}$ 이면 몇 걸음이 필요한가요?`,
      hints: ['걸음 수 $= \\dfrac{\\text{가야 할 거리}}{h}$'],
      solution: `$\\dfrac{${a + L} - ${a}}{${h}} = ${n}$걸음`,
    };
  },
];

export default {
  id: 'c1u7-04',
  title: '오일러 방법: 한 걸음씩 풀기',
  skill: 'c1u7.euler',
  sections: [
    { kind: 'hook', title: '먼저 예측해 보기',
      html: `<p>안개 속 산길에서 발밑의 경사만 보이고 앞은 보이지 않는다면? 지금 경사 방향으로 한 걸음 가고, 다시 경사를 보고 한 걸음… 이렇게 해서 길을 따라갈 수 있을까요? 보폭이 크면 어떤 일이 생길까요?</p>` },
    { kind: 'explore', title: '오일러 꺾은선 vs 정확한 해',
      html: `<p>주황 꺾은선이 오일러 방법입니다. 각 점에서 기울기장의 방향으로 $h$ 만큼 직진합니다. 보폭 $h$ 를 줄이면 파란 정확한 해에 얼마나 가까워지나요? $y' = -2(y - 1)$ 을 고르고 초기점을 $(0, 4)$ 근처로 옮긴 뒤(높이 1은 평형점이라 움직이지 않습니다) $h$ 를 0.5, 0.8, 1.1 로 바꿔 보세요. 무슨 일이 일어나나요?</p>`,
      mount: el => createSlopeField(el, { x: [-0.5, 3], y: [-1, 8], view: VIEW, state: { which: 'grow', h: 0.5 }, F: (x, y, s) => EQS[s.which].F(x, y),
        start: { x: 0, y: 1 },
        euler: s => ({ h: s.h, to: X_END(s) }),
        controls: `<label class="row">방정식 <select data-s="which">${Object.entries(EQS).map(([k, E]) => `<option value="${k}">${E.tex}</option>`).join('')}</select></label>
          <label class="row">h <input type="range" min="0.05" max="1.2" step="0.05" data-s="h"> <span data-out="h"></span></label>`,
        draw: eulerInfo }) },
    { kind: 'explain', title: '핵심 아이디어',
      html: `<p class="big-idea">${term('오일러 방법', 'Euler method')}은 "지금 점의 접선을 따라 보폭 $h$ 만큼 직진"을 반복해 미분방정식의 해를 근사한다.</p>
        $$x_{k+1} = x_k + h,\\qquad y_{k+1} = y_k + h\\,F(x_k, y_k)$$
        <ul><li>국소 선형 근사 $y(x + h) \\approx y(x) + h\\,y'(x)$ 를 반복하는 것입니다.</li>
        <li>한 걸음의 오차는 $O(h^2)$, 끝까지 쌓인 ${term('전역 오차', 'global error')}는 $O(h)$ 입니다. 보폭을 절반으로 하면 오차도 대략 절반.</li>
        <li>곡선이 휘는 쪽 반대로 오차가 쌓이고, $h$ 가 너무 크면 근사가 진동하거나 <b>발산</b>할 수 있습니다($y' = -2(y - 1)$ 에서 $h > 1$).</li></ul>` },
    { kind: 'example', title: '풀이 예제',
      steps: [
        '문제: $y\' = x + y$, $y(0) = 1$ 을 $h = 0.5$ 로 두 걸음 진행해 $y(1)$ 을 근사하라.',
        '1걸음: $F(0, 1) = 1$, $y_1 = 1 + 0.5\\cdot 1 = 1.5$ (점 $(0.5, 1.5)$).',
        '2걸음: $F(0.5, 1.5) = 2$, $y_2 = 1.5 + 0.5\\cdot 2 = 2.5$ (점 $(1, 2.5)$).',
        '정확한 해 $y = 2e^x - x - 1$ 로 $y(1) = 2e - 2 \\approx 3.437$. 오차 약 $0.94$. $h = 0.1$ 이면 $\\approx 3.19$, $h = 0.01$ 이면 $\\approx 3.41$ 로 다가갑니다.',
      ] },
    { kind: 'ai', level: 'link', title: 'AI 연결: 경사하강법과 ResNet은 오일러 방법',
      html: `<ul><li>기울기 흐름 $\\theta' = -\\nabla L(\\theta)$ 에 오일러 방법을 쓰면 $\\theta_{k+1} = \\theta_k - h\\nabla L(\\theta_k)$. 바로 <b>경사하강법</b>이고, 보폭 $h$ 가 학습률입니다. 학습률이 너무 크면 발산하는 것도 탐험의 $y' = -2(y - 1)$ 에서 본 현상과 같습니다(곡률 $\\lambda$ 에 대해 $h > 2/\\lambda$ 이면 발산).</li>
        <li>ResNet의 잔차 블록 $h_{k+1} = h_k + f(h_k)$ 는 보폭 1인 오일러 한 걸음입니다. 층을 무한히 얇고 많게 하면 Neural ODE가 됩니다.</li></ul>` },
    { kind: 'rigor', title: '오차가 O(h) 인 이유',
      html: `<p>테일러 정리로 정확한 해는 $y(x_k + h) = y(x_k) + h\\,y'(x_k) + \\tfrac12h^2y''(\\xi)$. 오일러는 마지막 항을 버리므로 한 걸음의 ${term('국소 절단 오차', 'local truncation error')}는 $\\le \\tfrac12Mh^2$ ($|y''| \\le M$).</p>
        <p>$[a, b]$ 를 가려면 $N = (b - a)/h$ 걸음이 필요하므로, 오차가 크게 불어나지 않는다면 대략 $N\\cdot\\tfrac12Mh^2 = \\tfrac12M(b - a)h = O(h)$. 엄밀하게는 $F$ 가 $y$ 에 대해 립시츠 상수 $L$ 을 가질 때</p>
        $$|y(x_N) - y_N| \\le \\frac{Mh}{2L}\\left(e^{L(b - a)} - 1\\right)$$
        <p>RK4 같은 고차 방법은 한 걸음에 기울기를 여러 번 재서 오차를 $O(h^4)$ 로 줄입니다(탐험의 파란 곡선이 RK4입니다).</p>` },
  ],
  practice: { count: 6, generators },
};
