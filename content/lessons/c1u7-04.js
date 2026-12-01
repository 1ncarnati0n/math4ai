// C1-U7 미분방정식 · 레슨 4: 오일러 방법 — 접선을 따라 한 걸음씩
// 카드형(2026-12-01): 한 걸음 → 걸음 표 → 보폭과 오차 표 → 공식 읽기 → 유도(국소 선형 근사, O(h)) → 볼록성 → 안정성 → AI.
import { createGraph, COL, fmt } from '../../js/viz/graph.js';
import { P as PAL } from '../../js/viz/palette.js';
import { createSlopeField, rk4Solve, eulerPath } from '../../js/viz/slope-field.js';
import { randInt, nonzero, pick, shuffle } from '../../js/practice/engine.js';
import { terms } from '../../js/core/term.js';

const term = terms();
const c = (col, s) => `<span style="color:${col}">${s}</span>`; // 그림 속 색과 같은 색으로 글자 칠하기
const P = v => (v < 0 ? `(${v})` : String(v));
const num = s => { const t = String(s).trim(); return t.includes('/') ? t.split('/').reduce((a, b) => +a / +b) : parseFloat(t); };
const near = (v, tol = 1e-6) => s => Math.abs(num(s) - v) <= tol;
const r6 = x => +x.toFixed(6); // 부동소수점 꼬리 제거
const r4 = x => String(+x.toFixed(4));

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
    ${c(COL.sec, `오일러: $y(${fmt(last[0], 2)}) \\approx ${fmt(last[1], 4)}$`)}<br>
    ${c(COL.tan, `정확한 해: $${fmt(ref, 4)}$`)}<br>오차(정확 − 오일러) $= ${fmt(ref - last[1], 4)}$`;
}
const eulerWidget = (which, start, h) => el => createSlopeField(el, { x: [-0.5, 3], y: [-1, 8], view: VIEW, state: { which, h }, F: (x, y, s) => EQS[s.which].F(x, y),
  start, euler: s => ({ h: s.h, to: X_END(s) }),
  controls: `<label class="row">방정식 <select data-s="which">${Object.entries(EQS).map(([k, E]) => `<option value="${k}">${E.tex}</option>`).join('')}</select></label>
    <label class="row">h <input type="range" min="0.05" max="1.2" step="0.05" data-s="h"> <span data-out="h"></span></label>`,
  draw: eulerInfo });

// ---------- 숫자로 먼저: y' = x + y, y(0) = 1, 정확한 해 y = 2e^x - x - 1 ----------
const Fxy = (x, y) => x + y, exact = x => 2 * Math.exp(x) - x - 1;
const p25 = eulerPath(Fxy, 0, 1, 0.25, 1);
const stepTable = `<table class="numtab">
  <tr><th>$k$</th>${p25.slice(0, -1).map((_, k) => `<td>${k}</td>`).join('')}</tr>
  <tr><th>$x_k$</th>${p25.slice(0, -1).map(p => `<td>${r4(p[0])}</td>`).join('')}</tr>
  <tr><th>$y_k$</th>${p25.slice(0, -1).map(p => `<td>${r4(p[1])}</td>`).join('')}</tr>
  <tr><th>기울기 $F(x_k, y_k)$</th>${p25.slice(0, -1).map(p => `<td>${r4(Fxy(...p))}</td>`).join('')}</tr>
  <tr><th>$y_{k+1} = y_k + 0.25\\cdot F$</th>${p25.slice(1).map(p => `<td>${r4(p[1])}</td>`).join('')}</tr></table>`;
const yEnd = h => { const p = eulerPath(Fxy, 0, 1, h, 1); return p[p.length - 1][1]; };
const HS = [0.5, 0.25, 0.1, 0.05, 0.01];
const errTable = `<table class="numtab">
  <tr><th>보폭 $h$</th>${HS.map(h => `<td>${h}</td>`).join('')}</tr>
  <tr><th>걸음 수</th>${HS.map(h => `<td>${Math.round(1 / h)}</td>`).join('')}</tr>
  <tr><th>오일러 $y(1)$</th>${HS.map(h => `<td>${r4(yEnd(h))}</td>`).join('')}</tr>
  <tr><th>오차</th>${HS.map(h => `<td>${r4(exact(1) - yEnd(h))}</td>`).join('')}</tr>
  <tr><th>오차 ÷ $h$</th>${HS.map(h => `<td>${(+((exact(1) - yEnd(h)) / h).toFixed(2))}</td>`).join('')}</tr></table>`;

// y' = y, y(0)=1 에서 (1 + h)^{1/h} → e
const EH = [1, 0.5, 0.25, 0.1, 0.01];
const eTable = `<table class="numtab">
  <tr><th>$h$</th>${EH.map(h => `<td>${h}</td>`).join('')}</tr>
  <tr><th>$(1 + h)^{1/h}$</th>${EH.map(h => `<td>${r4((1 + h) ** (1 / h))}</td>`).join('')}</tr></table>`;

// 안정성: y' = -2(y - 1), y(0) = 4
const GH = [0.25, 0.5, 0.8, 1, 1.1];
const gdSeq = h => eulerPath((x, y) => -2 * (y - 1), 0, 4, h, 5 * h).map(p => r4(p[1]));
const gdTable = `<table class="numtab">
  <tr><th>$h$</th><th>$1 - 2h$</th><th>$y_0, y_1, y_2, \\ldots$</th></tr>
  ${GH.map(h => `<tr><td>${h}</td><td>${r4(1 - 2 * h)}</td><td>${gdSeq(h).join(', ')}</td></tr>`).join('')}</table>`;

// 로지스틱 풀이 예제: y' = y(2 - y), y(0) = 0.5, h = 0.5
const Flog = (x, y) => y * (2 - y), pLog = eulerPath(Flog, 0, 0.5, 0.5, 1), logExact = x => 2 / (1 + 3 * Math.exp(-2 * x));

// 한 걸음 그림: 접선을 따라 직진
function oneStepDraw(g, s) {
  g.fn(exact, COL.tan, 2.5);
  const h = s.h, y1 = 1 + h * Fxy(0, 1);
  g.line(0, 1, 1, COL.gray, 1, [4, 4]);
  g.segment(0, 1, h, y1, COL.sec, 3);
  g.segment(h, y1, h, exact(h), COL.df, 2.5);
  g.dot(0, 1, COL.df, 6); g.dot(h, y1, COL.sec, 5);
  return `${c(COL.sec, `한 걸음 뒤: $(${fmt(h, 2)},\\ ${fmt(y1, 3)})$`)}<br>
    ${c(COL.tan, `정확한 해: $y(${fmt(h, 2)}) = ${fmt(exact(h), 3)}$`)}<br>${c(COL.df, `한 걸음 오차 $= ${fmt(exact(h) - y1, 3)}$`)}<br>
    <span class="muted">$h$ 를 절반으로 하면 오차는 약 $\\frac14$ 이 됩니다.</span>`;
}

// 볼록성: y' = y 의 해 e^x 아래로 쌓이는 오일러
function convexDraw(g, s) {
  g.fn(Math.exp, COL.tan, 2.5);
  const path = eulerPath((x, y) => y, 0, 1, s.h, 2);
  for (let i = 1; i < path.length; i++) g.segment(...path[i - 1], ...path[i], COL.sec, 2.5);
  for (const q of path) g.dot(q[0], q[1], COL.sec, 3.5);
  const L = path[path.length - 1];
  return `${c(COL.sec, `오일러 $y(2) \\approx ${fmt(L[1], 4)}$`)} &nbsp; ${c(COL.tan, `정확한 값 $e^2 \\approx ${fmt(Math.exp(2), 4)}$`)}<br><span class="muted">꺾은선이 늘 곡선 아래에 있습니다.</span>`;
}

const WHY = [ // "왜?" 개념 문제: [질문, 정답, 오답들, 해설]
  ['오일러 방법의 오차가 보폭 $h$ 를 줄일수록 작아지는 이유는?',
    '짧은 구간에서는 곡선이 접선과 거의 겹쳐서, 접선을 따라 직진할 때 벗어나는 양이 $h^2$ 정도로 작아지기 때문',
    ['걸음 수가 줄어들기 때문', '기울기장이 바뀌기 때문', '$h$ 가 작으면 미분방정식 자체가 바뀌기 때문'],
    '한 걸음의 오차는 약 $\\frac12 y\'\'h^2$ 이고 걸음 수는 $\\frac{b - a}{h}$ 입니다. 곱하면 전체 오차가 $h$ 에 비례하므로, $h$ 를 줄이면 오차도 줄어듭니다. 걸음 수는 오히려 늘어납니다.'],
  ['$y\' = y$, $y(0) = 1$ 을 오일러로 풀면 근삿값이 늘 정확한 값보다 작은 이유는?',
    '해 $e^x$ 가 아래로 볼록해서 접선이 곡선 아래에 있고, 접선을 따라 가면 매번 조금씩 모자라기 때문',
    ['$h$ 가 양수이기 때문', '오일러 방법은 항상 과소추정하기 때문', '반올림 오차 때문'],
    '아래로 볼록한 곡선의 접선은 곡선 아래에 놓입니다. 오일러는 접선 위를 걸으므로 곡선보다 낮은 곳에 도착하고, 그 점의 기울기도 더 작아 오차가 쌓입니다. 위로 볼록한 해라면 반대로 과대추정합니다.'],
  ['$y\' = -2(y - 1)$ 에서 보폭 $h > 1$ 이면 오일러 근삿값이 발산하는 이유는?',
    '평형값과의 차이가 매 걸음 $(1 - 2h)$ 배가 되는데, $h > 1$ 이면 $|1 - 2h| > 1$ 이라 차이가 커지기 때문',
    ['$h > 1$ 이면 기울기장이 바뀌기 때문', '정확한 해도 발산하기 때문', '걸음 수가 너무 적기 때문'],
    '$y_{k+1} - 1 = (y_k - 1) - 2h(y_k - 1) = (1 - 2h)(y_k - 1)$. 정확한 해는 언제나 1로 다가가지만, 오일러의 차이는 $|1 - 2h| \\lt 1$ 일 때만 줄어듭니다. 너무 멀리 뛰면 평형점을 넘어 반대편으로 더 멀리 가 버립니다.'],
  ['경사하강법 $\\theta_{k+1} = \\theta_k - \\eta\\nabla L(\\theta_k)$ 를 오일러 방법이라고 볼 수 있는 이유는?',
    '기울기 흐름 $\\theta\' = -\\nabla L(\\theta)$ 에 보폭 $\\eta$ 로 오일러 한 걸음을 적용한 식과 똑같기 때문',
    ['손실 함수가 미분방정식의 해이기 때문', '경사하강법도 정확한 해를 구하기 때문', '학습률이 항상 1보다 작기 때문'],
    '오일러: $y_{k+1} = y_k + h\\,F(y_k)$. 여기에 $y = \\theta$, $F = -\\nabla L$, $h = \\eta$ 를 넣으면 경사하강법이 됩니다. 그래서 학습률이 너무 크면 발산하는 현상도 오일러의 안정성 조건으로 설명됩니다.'],
];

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
      hints: [`한 걸음마다 $y_{k+1} = y_k + h\\cdot ${k === 1 ? '' : P(k)}y_k = ${r6(1 + h * k)}\\,y_k$`, `${n}걸음이면 $${y0}\\cdot ${r6(1 + h * k)}^{${n}}$`],
      solution: `$y_${n} = ${y0}\\cdot(1 + ${h}\\cdot${P(k)})^{${n}} = ${ans}$. (정확한 값은 $${y0 === 1 ? '' : y0}e^{${r6(k * n * h)}} \\approx ${fmt(y0 * Math.exp(k * n * h), 4)}$)`,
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
    const q = pick(rng, Q), opts = shuffle(rng, [q.ok, ...q.bad]), ans = String(opts.indexOf(q.ok));
    return {
      kind: 'choice', choices: opts, answer: ans, expected: ans, prompt: q.q,
      hints: ['레슨의 "직접 해 보기" 그래프에서 $h$ 를 바꿔 보며 확인할 수 있습니다.'],
      solution: q.why,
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
  rng => { // 여러 단계: y' = ax + by, 두 걸음
    const a = nonzero(rng, -2, 2), b = nonzero(rng, -2, 2), y0 = randInt(rng, -2, 2), h = 0.5;
    const m0 = b * y0, y1 = r6(y0 + h * m0), m1 = r6(a * h + b * y1), y2 = r6(y1 + h * m1);
    const lhs = `${a === 1 ? '' : a === -1 ? '-' : a}x ${b < 0 ? '-' : '+'} ${Math.abs(b) === 1 ? '' : Math.abs(b)}y`;
    return {
      kind: 'numeric', answer: y2, expected: String(y2), check: near(y2),
      prompt: `$y' = ${lhs}$, $y(0) = ${y0}$ 을 보폭 $h = 0.5$ 로 오일러 방법 두 걸음 진행해 $y(1)$ 을 근사하세요.`,
      hints: [
        `1단계: 출발점 $(0, ${y0})$ 의 기울기 $F(0, ${y0}) = ${a}\\cdot 0 + ${P(b)}\\cdot${P(y0)} = ${m0}$`,
        `2단계: $y_1 = ${y0} + 0.5\\cdot${P(m0)} = ${y1}$. 이제 점 $(0.5, ${y1})$ 에 있습니다.`,
        `3단계: 새 점의 기울기를 <b>다시</b> 계산합니다. $F(0.5, ${y1}) = ${a}\\cdot0.5 + ${P(b)}\\cdot${P(y1)} = ${m1}$, 그리고 $y_2 = y_1 + 0.5\\cdot F$.`,
      ],
      solution: `$y_1 = ${y0} + 0.5\\cdot${P(m0)} = ${y1}$, $\\;y_2 = ${y1} + 0.5\\cdot${P(m1)} = ${y2}$. 따라서 $y(1) \\approx ${y2}$.`,
    };
  },
  rng => { // "왜?" 개념 문제
    const [prompt, right, wrongs, why] = pick(rng, WHY);
    const choices = shuffle(rng, [right, ...wrongs]);
    const k = String(choices.indexOf(right));
    return { kind: 'choice', choices, answer: k, expected: k, prompt, hints: ['오일러 한 걸음 $y_{k+1} = y_k + h\\,F(x_k, y_k)$ 이 "접선을 따라 직진"이라는 것을 떠올리세요.'], solution: why };
  },
];

export default {
  id: 'c1u7-04',
  title: '오일러 방법: 한 걸음씩 풀기',
  skill: 'c1u7.euler',
  cards: [
    { tag: '생각해 보기', title: '발밑만 보이는 산길',
      html: `<p>짙은 안개 속 산길에 서 있습니다. 앞은 보이지 않고 발밑의 경사만 느껴집니다. 그래도 길을 따라갈 수 있을까요?</p>
        <p>한 가지 방법이 있습니다. 지금 발밑의 경사 방향으로 한 걸음 내딛고, 거기서 다시 경사를 느끼고, 또 한 걸음. 이렇게 반복하면 대략 길을 따라갑니다. 보폭이 작으면 길에서 덜 벗어나겠지만 걸음이 많아지고, 보폭이 크면 빨리 가는 대신 엉뚱한 곳으로 갈 수 있습니다.</p>
        <p>이번 레슨은 이 아이디어를 미분방정식에 그대로 옮깁니다. 기울기장이 "발밑의 경사"입니다.</p>` },

    { tag: '왜 필요한가', title: '대부분의 방정식은 공식으로 풀리지 않는다',
      html: `<p>앞 레슨들의 변수분리법은 우변이 $g(x)h(y)$ 로 갈라질 때만 통합니다. $y' = x - y^2$ 처럼 조금만 바뀌어도 초등함수로 쓴 해가 없습니다. 그런데도 기울기장 위의 ${c(COL.tan, '해 곡선')}은 잘 그려집니다. ${c(COL.df, '초기점')}을 끌어 보세요.</p>
`,
      mount: el => createSlopeField(el, { x: [-3, 3], y: [-3, 3], width: 480, height: 320, F: (x, y) => x - y * y, start: { x: -2, y: 1 },
        draw: (g, s, info) => `$y' = x - y^2$<br>초기점 $(${fmt(info.x0, 2)}, ${fmt(info.y0, 2)})$, 그 점의 기울기 $${fmt(info.slope, 3)}$<br><span class="muted">공식 해는 없지만 곡선은 그려집니다.</span>` }) },

    { tag: '왜 필요한가', title: '공식 없이 해를 따라가기',
      html: `<p>사실 기울기장 레슨부터 보아 온 ${c(COL.tan, '해 곡선')}은 모두 컴퓨터가 <b>수치로</b> 그린 것입니다. 공식 없이, 기울기 규칙만으로 해를 따라가는 방법이 있다는 뜻입니다.</p>
        <p>그중 가장 단순하고 모든 방법의 출발점이 되는 것이 ${term('오일러 방법', 'Euler method')}입니다.</p>` },

    { tag: '숫자로 먼저', title: '한 걸음 내딛기',
      html: `<p>$y' = x + y$, $y(0) = 1$ 에서 출발점 $(0, 1)$ 의 기울기는 $F(0, 1) = 0 + 1 = 1$ 입니다. 이 기울기 그대로 가로로 $h$ 만큼 직진하면 높이는 $h \\times 1$ 만큼 오릅니다.</p>
        <p>${c(COL.sec, '보라 선분')}이 이 한 걸음, ${c(COL.df, '세로 막대')}가 ${c(COL.tan, '정확한 해')}와의 오차입니다.</p>`,
      mount: el => createGraph(el, { x: [-0.2, 1.3], y: [0.5, 3.6], width: 480, height: 300, state: { h: 0.5 },
        controls: '<label class="row">h <input type="range" min="0.05" max="1" step="0.05" data-s="h"> <span data-out="h"></span></label>',
        draw: oneStepDraw }) },

    { tag: '숫자로 먼저', title: '두 번째 걸음',
      html: `<p>$h = 0.5$ 라면 앞 카드의 도착점은 $(0.5,\\ 1 + 0.5\\cdot1) = (0.5, 1.5)$ 입니다. 앞 카드의 ${c(COL.tan, '파란 곡선')}은 이 방정식에 우연히 공식 해 $y = 2e^x - x - 1$ 이 있어서 그릴 수 있었고, 덕분에 오일러 값과 정확한 값을 비교할 수 있습니다.</p>
        <p>이제 도착점에서 한 걸음 더 가 봅시다.</p>`,
      check: { kind: 'numeric', answer: 2.5, expected: '2.5',
        prompt: '도착점 $(0.5, 1.5)$ 에서 한 걸음 더 갑니다($h = 0.5$). 새 점에서 기울기를 다시 계산하면 $y_2$ 는?',
        hint: '새 점의 기울기는 $F(0.5, 1.5) = 0.5 + 1.5$ 입니다. 그 기울기로 0.5만큼 직진하세요.',
        why: `$F(0.5, 1.5) = 2$ 이므로 $y_2 = 1.5 + 0.5\\cdot2 = 2.5$. 점 $(1, 2.5)$ 에 도착합니다. 정확한 값은 $y(1) = 2e - 2 \\approx ${r4(exact(1))}$ 이라 아직 꽤 모자랍니다. 걸음마다 <b>기울기를 새로 읽는 것</b>이 핵심입니다.` } },

    { tag: '숫자로 먼저', title: '걸음을 표로 정리하기',
      html: `<p>보폭을 $h = 0.25$ 로 줄여 $x = 1$ 까지 네 걸음 갑니다. 매 걸음이 똑같은 세 동작입니다. 지금 점에서 기울기를 읽고, $h$ 를 곱하고, 높이에 더합니다. 아래 값은 코드로 계산한 것입니다.</p>
        ${stepTable}
        <p>마지막 값 $y_4 \\approx ${r4(p25[4][1])}$ 이 $y(1)$ 의 근삿값입니다. $h = 0.5$ 일 때의 2.5보다 정확한 값 ${r4(exact(1))}에 가까워졌습니다.</p>` },

    { tag: '숫자로 먼저', title: '보폭을 줄이면 오차는 얼마나 줄까',
      html: `<p>같은 문제를 보폭만 바꿔 계속 풀었습니다. 오차는 (정확한 값) − (오일러 값)입니다.</p>
        ${errTable}
        <p>보폭을 절반으로 하면 오차도 대략 절반, 10분의 1로 하면 오차도 대략 10분의 1입니다. 마지막 줄 "오차 ÷ $h$"가 $h$ 가 작아질수록 일정한 값(약 2.7)으로 모이는 것이 그 증거입니다. 즉 <b>오차는 $h$ 에 비례</b>합니다. 정확도를 한 자리 늘리려면 걸음 수를 10배로 늘려야 한다는 뜻이기도 합니다.</p>`,
      check: { kind: 'choice', answer: 2, expected: '2',
        choices: ['약 0.0027', '약 0.027', '약 0.00027', '0 (정확히 맞는다)'],
        prompt: '표의 규칙대로라면 $h = 0.0001$ 일 때 오차는 대략 얼마일까요?',
        hint: '오차 ≈ (오차 ÷ $h$) × $h$ ≈ 2.7 × $h$ 입니다.',
        why: '오차 ≈ $2.7 \\times 0.0001 = 0.00027$. 계산해 보면 실제로 약 0.000272입니다. 오차가 0이 되려면 $h \\to 0$, 즉 무한히 많은 걸음이 필요합니다.' } },

    { tag: '직접 해 보기', title: '오일러 꺾은선과 정확한 해',
      html: `<p>${c(COL.sec, '보라 꺾은선')}이 오일러 방법입니다. 각 꼭짓점에서 기울기장의 방향을 읽고 $h$ 만큼 직진합니다. ${c(COL.tan, '파란 곡선')}은 정확한 해(아주 정밀한 수치 해)입니다.</p>
        <p>방정식을 바꿔 가며 $h$ 를 줄여 보세요. 꺾은선이 곡선에 얼마나 빨리 붙나요?</p>`,
      mount: eulerWidget('grow', { x: 0, y: 1 }, 0.5) },

    { tag: '직접 해 보기', title: '꺾은선은 어느 쪽으로 벗어날까',
      html: `<p>이번에는 방정식과 ${c(COL.df, '초기점')}을 바꿔 가며, ${c(COL.sec, '꺾은선')}이 ${c(COL.tan, '곡선')}의 위로 벗어나는지 아래로 벗어나는지 관찰해 보세요. 초기점은 끌거나 빈 곳을 클릭해 옮깁니다.</p>`,
      mount: eulerWidget('grow', { x: 0, y: 1 }, 0.5) },

    { tag: '일반화', title: '오일러 공식 읽기',
      html: `<p>지금까지 손으로 한 세 동작(기울기 읽기, $h$ 곱하기, 더하기)을 기호로 적습니다. 미분방정식 $y' = F(x, y)$ 와 출발점 $(x_0, y_0)$ 이 주어졌을 때</p>
        <p class="big-idea">$$x_{k+1} = x_k + h,\\qquad y_{k+1} = y_k + h\\,F(x_k, y_k)$$</p>
        <p>"다음 단계"를 눌러 기호를 하나씩 읽어 봅시다.</p>`,
      steps: [
        `$(x_k, y_k)$: $k$ 번째 걸음 뒤에 서 있는 점. ${c(COL.sec, '꺾은선')}의 꼭짓점입니다. $k = 0$ 은 초기조건입니다.`,
        '$h$: 보폭, 즉 한 걸음의 가로 길이. $x$ 는 늘 $h$ 씩 늘어 $x_k = x_0 + kh$ 입니다.',
        '$F(x_k, y_k)$: 지금 점에서 기울기장이 알려 주는 기울기. 미분방정식이 하는 일은 이것뿐입니다.',
        '$h\\,F(x_k, y_k)$: 그 기울기로 가로 $h$ 만큼 갈 때 오르는(또는 내리는) 높이.',
        '$y_{k+1}$: 새 높이. 그다음 걸음에서는 이 새 점의 기울기를 <b>다시</b> 읽습니다. 그래서 꺾은선이 기울기장을 따라 휩니다.',
      ] },

    { tag: '유도', title: '왜 이 공식일까: 국소 선형 근사',
      html: `<p>오일러 공식은 미분 단원의 ${term('국소 선형 근사', 'local linear approximation')}를 반복한 것입니다. 한 단계씩 따라가 봅니다.</p>`,
      steps: [
        '<b>1단계.</b> 미분가능한 함수는 짧은 거리에서 접선과 거의 같습니다. $$y(x + h) \\approx y(x) + h\\,y\'(x)$$ 접선의 식에 $x + h$ 를 넣은 것입니다.',
        '<b>2단계.</b> 해 $y$ 는 모르지만 미분방정식이 기울기를 알려 줍니다. $y\'(x) = F(x, y(x))$. 그래서 $$y(x + h) \\approx y(x) + h\\,F(x, y(x))$$',
        '<b>3단계.</b> 정확한 $y(x_k)$ 대신 지금까지 구한 근삿값 $y_k$ 를 넣으면 $y_{k+1} = y_k + h\\,F(x_k, y_k)$, 오일러 공식입니다.',
        '<b>대가.</b> 1단계의 "≈"에서 버린 부분이 한 걸음의 오차입니다. 테일러 전개로 보면 버린 것은 약 $\\frac12 y\'\'\\,h^2$, 곡선이 접선에서 휘어 나간 양입니다. 곡선이 많이 휠수록($|y\'\'|$ 가 클수록) 한 걸음 오차가 큽니다.',
      ] },

    { tag: '유도', title: '왜 전체 오차는 h에 비례할까',
      html: `<p>한 걸음 오차가 $h^2$ 정도인데, 표에서 본 전체 오차는 $h$ 에 비례했습니다. 차수가 하나 줄어든 이유를 따져 봅니다.</p>`,
      steps: [
        '한 걸음의 오차: 약 $\\frac12 M h^2$ (여기서 $M$ 은 $|y\'\'|$ 의 대략적인 크기).',
        '걸음 수: 구간 $[a, b]$ 를 가려면 $N = \\dfrac{b - a}{h}$ 걸음.',
        '오차가 크게 불어나지 않고 그냥 쌓인다고 보면, 전체 오차 ≈ 걸음 수 × 한 걸음 오차 $= \\dfrac{b - a}{h}\\cdot\\dfrac12Mh^2 = \\dfrac12M(b - a)\\,h$.',
        `결론: 전체 오차는 $h$ 에 비례합니다. 이런 방법을 <b>1차 방법</b>이라 하고 ${term('전역 오차', 'global error')}가 $O(h)$ 라고 씁니다. 보폭을 줄이면 한 걸음은 훨씬 정확해지지만($h^2$) 걸음이 그만큼 많아져($\\frac1h$) 이득의 일부를 잃습니다.`,
        `덤: $y' = y$, $y(0) = 1$ 에 적용하면 매 걸음 $y_{k+1} = (1 + h)y_k$ 이므로 $y(1) \\approx (1 + h)^{1/h}$. 지난 레슨 연속 복리 표와 같은 식이고, $h \\to 0$ 이면 $e$ 로 갑니다. ${eTable}`,
      ] },

    { tag: '일반화', title: '오차가 쌓이는 방향',
      html: `<p>오일러는 접선 위를 걸으므로, 오차의 방향은 해 곡선이 휘는 쪽에 달려 있습니다. 해가 <b>아래로 볼록</b>하면 접선이 곡선 아래에 놓여 꺾은선은 매 걸음 곡선보다 조금 낮은 곳에 도착합니다. 위로 볼록하면 반대입니다.</p>
        <p>그림은 $y' = y$ 의 해 ${c(COL.tan, '$e^x$')}와 ${c(COL.sec, '오일러 꺾은선')}입니다. $h$ 를 바꿔 보세요.</p>`,
      mount: el => createGraph(el, { x: [-0.2, 2.2], y: [-0.3, 8], width: 480, height: 300, state: { h: 0.5 },
        controls: '<label class="row">h <input type="range" min="0.1" max="1" step="0.1" data-s="h"> <span data-out="h"></span></label>',
        draw: convexDraw }) },

    { tag: '일반화', title: '감소하는 해에서는?',
      html: '<p>앞 카드의 규칙은 곡선이 늘든 줄든 휘는 방향만 보면 됩니다. 감소하는 해에 적용해 봅시다.</p>',
      check: { kind: 'choice', answer: 1, expected: '1',
        choices: ['정확한 값보다 크다(과대추정)', '정확한 값보다 작다(과소추정)', '정확히 같다', '알 수 없다'],
        prompt: '$y\' = -y$, $y(0) = 1$ 의 해 $e^{-x}$ 도 아래로 볼록합니다(감소하지만 휘는 방향은 위와 같음). 오일러 근삿값은?',
        hint: '아래로 볼록하면 접선이 곡선 아래에 놓입니다. 감소하는 곡선이어도 이 사실은 같습니다.',
        why: '접선이 곡선 아래에 있으므로 꺾은선은 곡선보다 낮은 곳에 도착합니다. 식으로도 확인됩니다. 보폭이 $0 \\lt h \\lt 1$ 이면 오일러는 매 걸음 $(1 - h)$ 배, 정확한 해는 $e^{-h}$ 배이고 $0 \\lt 1 - h \\lt e^{-h}$ 이므로 근삿값이 더 작습니다. 그래서 과소추정입니다.' } },

    { tag: '직접 해 보기', title: '보폭이 너무 크면',
      html: `<p>이번에는 $y' = -2(y - 1)$ 입니다. 높이 1이 평형값이고, 해는 어디서 출발하든 1로 다가갑니다. 초기점은 $(0, 4)$ 입니다. $h$ 를 0.25, 0.5, 0.8, 1, 1.1로 바꿔 보세요.</p>
        <p>$h$ 가 작으면 ${c(COL.sec, '꺾은선')}이 ${c(COL.tan, '곡선')}을 따라 1로 갑니다. $h$ 를 키우면 어떻게 될까요?</p>`,
      mount: eulerWidget('gd', { x: 0, y: 4 }, 0.8) },

    { tag: '직접 해 보기', title: '진동하다 발산하는 꺾은선',
      html: `<p>앞 카드에서 $h = 0.8$ 이면 꺾은선이 1을 넘었다 돌아오기를 반복하며 진동하고, $h = 1.1$ 이면 진동이 점점 커져 <b>발산</b>합니다. 정확한 해는 멀쩡한데 근사가 폭주하는 것입니다.</p>
        <p>보폭마다 처음 몇 걸음의 값을 계산했습니다(코드로 계산한 값).</p>
        ${gdTable}` },

    { tag: '유도', title: '발산의 조건',
      html: `<p>왜 $h > 1$ 에서 발산하는지 식으로 확인합니다. 평형값과의 차이 $e_k = y_k - 1$ 을 따라가 봅니다.</p>`,
      steps: [
        '오일러 한 걸음: $y_{k+1} = y_k + h\\cdot(-2)(y_k - 1)$.',
        '양변에서 1을 빼면 $y_{k+1} - 1 = (y_k - 1) - 2h(y_k - 1)$, 즉 $$e_{k+1} = (1 - 2h)\\,e_k$$ 차이가 매 걸음 $(1 - 2h)$ 배가 됩니다.',
        '$|1 - 2h| \\lt 1$, 즉 $0 \\lt h \\lt 1$ 이면 차이가 줄어 1로 갑니다. $\\frac12 \\lt h \\lt 1$ 이면 $1 - 2h$ 가 음수라 부호가 번갈아 바뀌며(진동하며) 줄어듭니다.',
        '$h = 1$ 이면 $1 - 2h = -1$ 이라 같은 크기로 영원히 진동하고(4, −2, 4, −2, …), $h > 1$ 이면 $|1 - 2h| > 1$ 이라 차이가 커집니다. 이것이 발산입니다.',
        '일반화: $y\' = -\\lambda(y - c)$ 이면 같은 계산으로 인수가 $1 - \\lambda h$ 이고, 안정 조건은 $h \\lt \\dfrac{2}{\\lambda}$ 입니다. 빨리 변하는(λ 가 큰) 방정식일수록 보폭을 작게 잡아야 합니다.',
      ],
      check: { kind: 'numeric', answer: 0.5, expected: '0.5',
        prompt: '$y\' = -4(y - 3)$ 에 오일러 방법을 쓸 때, 근삿값이 발산하지 않으려면 보폭 $h$ 는 얼마보다 작아야 할까요?',
        hint: '차이가 매 걸음 $(1 - 4h)$ 배가 됩니다. $|1 - 4h| \\lt 1$ 을 풀어 보세요.',
        why: '$|1 - 4h| \\lt 1 \\iff 0 \\lt h \\lt \\frac24 = 0.5$. 공식 $h \\lt \\frac{2}{\\lambda}$ 에 $\\lambda = 4$ 를 넣은 것과 같습니다. 평형값 3은 조건에 영향을 주지 않습니다.' } },

    { tag: '흔한 오해', title: '오일러 방법에 대한 오해',
      html: `<div class="note warn"><b>오해 1. "보폭을 절반으로 하면 오차는 4분의 1이 된다"</b>
          한 걸음의 오차는 $h^2$ 에 비례하므로 4분의 1이 되지만, 걸음 수가 2배가 됩니다. 전체 오차는 대략 절반입니다. 표의 "오차 ÷ $h$"가 일정했던 것을 떠올리세요.</div>
        <div class="note warn"><b>오해 2. "오일러는 늘 정확한 값보다 작게 나온다"</b>
          오차의 방향은 해가 휘는 방향에 달려 있습니다. 위로 볼록한 해(예: $y' = y(2 - y)$ 의 해가 2를 향해 오르는 윗부분, $1 \\lt y \\lt 2$)에서는 과대추정합니다. 진동하는 경우에는 번갈아 크고 작기도 합니다.</div>
        <div class="note warn"><b>오해 3. "보폭이 크면 단지 조금 부정확할 뿐이다"</b>
          $y' = -2(y - 1)$ 에서 본 것처럼, 보폭이 어떤 한계를 넘으면 근사가 아예 발산합니다. 정확도 문제가 아니라 <b>안정성</b> 문제입니다.</div>` },

    { tag: '풀이 예제', title: '두 걸음으로 y(1) 근사하기',
      html: `<p>문제: $y' = x + y$, $y(0) = 1$ 을 $h = 0.5$ 로 두 걸음 진행해 $y(1)$ 을 근사하고, 정확한 값과 비교하라. 그림의 ${c(COL.sec, '꺾은선')}이 두 걸음, ${c(COL.tan, '곡선')}이 정확한 해입니다.</p>`,
      mount: el => createGraph(el, { x: [-0.1, 1.2], y: [0.5, 3.8], width: 420, height: 260,
        draw: g => { g.fn(exact, COL.tan, 2.5); const p = eulerPath(Fxy, 0, 1, 0.5, 1);
          for (let i = 1; i < p.length; i++) g.segment(...p[i - 1], ...p[i], COL.sec, 2.5);
          for (const q of p) g.dot(q[0], q[1], COL.sec, 4.5);
          g.segment(1, 2.5, 1, exact(1), COL.df, 2.5);
          return `${c(COL.df, `오차 $\\approx ${r4(exact(1) - 2.5)}$`)}`; } }),
      steps: [
        '1걸음: $F(0, 1) = 0 + 1 = 1$, $y_1 = 1 + 0.5\\cdot 1 = 1.5$. 점 $(0.5, 1.5)$.',
        '2걸음: 새 점에서 기울기를 다시 읽습니다. $F(0.5, 1.5) = 2$, $y_2 = 1.5 + 0.5\\cdot 2 = 2.5$. 점 $(1, 2.5)$.',
        `정확한 해 $y = 2e^x - x - 1$ 로 $y(1) = 2e - 2 \\approx ${r4(exact(1))}$. 오차는 약 $${r4(exact(1) - 2.5)}$ 입니다.`,
        `해 곡선이 아래로 볼록해서($y'' = 1 + y' > 0$) 과소추정했습니다. 보폭을 줄이면 $h = 0.1$ 에서 $${r4(yEnd(0.1))}$, $h = 0.01$ 에서 $${r4(yEnd(0.01))}$ 로 다가갑니다.`,
      ] },

    { tag: '풀이 예제', title: '로지스틱 방정식',
      html: '<p>문제: $y\' = y(2 - y)$, $y(0) = 0.5$ 를 $h = 0.5$ 로 두 걸음 진행해 $y(1)$ 을 근사하라. 이 방정식의 정확한 해는 $y = \\dfrac{2}{1 + 3e^{-2x}}$ 이다.</p>',
      steps: [
        `1걸음: $F(0, 0.5) = 0.5\\cdot1.5 = ${Flog(0, 0.5)}$, $y_1 = 0.5 + 0.5\\cdot${Flog(0, 0.5)} = ${pLog[1][1]}$.`,
        `2걸음: $F(0.5, ${pLog[1][1]}) = ${pLog[1][1]}\\cdot${2 - pLog[1][1]} = ${r4(Flog(0, pLog[1][1]))}$, $y_2 = ${pLog[1][1]} + 0.5\\cdot${r4(Flog(0, pLog[1][1]))} \\approx ${r4(pLog[2][1])}$.`,
        `정확한 값: $y(1) = \\dfrac{2}{1 + 3e^{-2}} \\approx ${r4(logExact(1))}$. 오차 약 $${r4(logExact(1) - pLog[2][1])}$.`,
        '이 방정식은 $x$ 가 우변에 없어서($F$ 가 $y$ 에만 의존) 기울기가 높이로만 정해집니다. 두 걸음만으로도 해가 2를 향해 오른다는 모양은 제대로 잡았습니다.',
      ] },

    { tag: 'AI 연결', title: '경사하강법은 오일러 방법이다',
      html: `<p>손실 $L(\\theta)$ 를 줄이려면 기울기의 반대 방향으로 움직이면 됩니다. 이것을 연속 시간으로 쓰면 미분방정식 $\\theta'(t) = -\\nabla L(\\theta)$, ${term('기울기 흐름', 'gradient flow')}입니다.</p>
        <p>여기에 오일러 방법을 적용하면 $\\theta_{k+1} = \\theta_k - h\\,\\nabla L(\\theta_k)$. 이것이 바로 <b>경사하강법</b>이고, 보폭 $h$ 가 <b>학습률</b>입니다. 오일러 방법에 대해 배운 것이 그대로 옮겨집니다.</p>
        <p>특히 학습률이 너무 크면 손실이 튀다가 발산하는 현상은 $y' = -2(y - 1)$ 에서 본 것과 같은 안정성 문제입니다. 손실이 $\\frac\\lambda2(\\theta - c)^2$ 처럼 곡률 $\\lambda$ 인 골짜기라면 기울기 흐름이 $\\theta' = -\\lambda(\\theta - c)$ 가 되어, 학습률이 $\\frac{2}{\\lambda}$ 를 넘으면 발산합니다. 가파른 방향이 학습률의 상한을 정한다는 최적화 이론의 출발점입니다.</p>` },

    { tag: 'AI 연결', title: 'ResNet과 Neural ODE',
      html: `<p>ResNet의 잔차 블록은 $h_{k+1} = h_k + f(h_k)$ 꼴입니다. 오일러 공식 $y_{k+1} = y_k + h\\,F(y_k)$ 에서 보폭을 1로 둔 한 걸음과 같은 모양입니다. 층 하나가 "한 걸음"인 셈입니다.</p>
        <p>그렇다면 층을 무한히 얇고 많게 하면 어떨까요? 은닉 상태가 미분방정식 $h'(t) = f_\\theta(h, t)$ 를 따른다고 보고, 신경망이 기울기장 $f_\\theta$ 를 배우게 한 것이 Neural ODE입니다. 실제 계산에는 오일러보다 정확한 방법(탐험 그래프의 ${c(COL.tan, '파란 곡선')}을 그린 RK4 같은 방법)을 씁니다.</p>` },
  ],
  extras: [
    { kind: 'rigor', title: '오차가 O(h) 인 이유',
      html: `<p>테일러 정리로 정확한 해는 $y(x_k + h) = y(x_k) + h\\,y'(x_k) + \\tfrac12h^2y''(\\xi)$. 오일러는 마지막 항을 버리므로 한 걸음의 ${term('국소 절단 오차', 'local truncation error')}는 $\\le \\tfrac12Mh^2$ ($|y''| \\le M$).</p>
        <p>$[a, b]$ 를 가려면 $N = (b - a)/h$ 걸음이 필요하므로, 오차가 크게 불어나지 않는다면 대략 $N\\cdot\\tfrac12Mh^2 = \\tfrac12M(b - a)h = O(h)$. 엄밀하게는 $F$ 가 $y$ 에 대해 립시츠 상수 $L$ 을 가질 때</p>
        $$|y(x_N) - y_N| \\le \\frac{Mh}{2L}\\left(e^{L(b - a)} - 1\\right)$$
        <p>RK4 같은 고차 방법은 한 걸음에 기울기를 여러 번 재서 오차를 $O(h^4)$ 로 줄입니다(탐험의 ${c(COL.tan, '파란 곡선')}이 RK4입니다).</p>` },
  ],
  practice: { count: 7, generators },
};
