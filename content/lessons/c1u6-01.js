// C1-U6 적분 · 레슨 1: 리만 합 — 넓이를 직사각형으로
// 카드형(2026-12-01): 왜 필요한가(거리 = 속도 × 시간) → 숫자로 먼저(x², n = 4) → 일반화(Σ 읽기) → 유도(왼쪽·오른쪽 합 사이에 끼우기) → 흔한 오해.
// 범위: 리만 합과 n → ∞ 에서의 수렴 관찰까지. 극한을 "정적분"이라 부르고 부호 있는 넓이로 보는 것은 c1u6-02가 다룬다.
import { createGraph, COL, fmt } from '../../js/viz/graph.js';
import { P as PAL } from '../../js/viz/palette.js';
import { randInt, pick, shuffle } from '../../js/practice/engine.js';
import { terms } from '../../js/core/term.js';

const term = terms();
const c = (col, s) => `<span style="color:${col}">${s}</span>`; // 그림 속 색과 같은 색으로 글자 칠하기
const num = s => { const t = String(s).trim(); return t.includes('/') ? t.split('/').reduce((a, b) => +a / +b) : parseFloat(t); };
const near = (v, tol = 1e-6) => s => Math.abs(num(s) - v) <= tol;
const dec = (x, d = 6) => String(+x.toFixed(d)); // 부동소수점 꼬리 제거

// 탐험용 함수: [0, 4] 위에서 넓이를 직사각형으로 근사
const FUNCS = {
  quad: { tex: 'f(x) = \\tfrac14 x^2 + \\tfrac12', f: x => x * x / 4 + 0.5, exact: 64 / 12 + 2 },
  sqrt: { tex: 'f(x) = \\sqrt{x}', f: x => Math.sqrt(Math.max(0, x)), exact: 16 / 3 },
  wave: { tex: 'f(x) = 1.5 + \\sin(1.5x)', f: x => 1.5 + Math.sin(1.5 * x), exact: 6 + (1 - Math.cos(6)) / 1.5 },
};
const SAMPLE = { left: 0, mid: 0.5, right: 1 };
const RULE_KO = { left: '왼쪽 끝점', right: '오른쪽 끝점', mid: '중점' };
const RULE_COL = { left: COL.tan, mid: COL.sec, right: COL.df };
const RULE_SOFT = { left: PAL.blueSoft, mid: PAL.violetSoft, right: PAL.orangeSoft };

function riemann(f, a, b, n, t) {
  const dx = (b - a) / n;
  let S = 0;
  for (let i = 0; i < n; i++) S += f(a + (i + t) * dx) * dx;
  return S;
}

function riemannDraw(g, s) {
  const F = FUNCS[s.which], n = Math.round(s.n), t = SAMPLE[s.rule], dx = 4 / n;
  for (let i = 0; i < n; i++) {
    const xs = (i + t) * dx, h = F.f(xs);
    const over = h * dx > riemann(F.f, i * dx, (i + 1) * dx, 64, 0.5); // 칸의 실제 넓이(잘게 나눈 중점 합)보다 크면 넘치는 칸
    g.rect(i * dx, 0, dx, h, over ? PAL.violetSoft : COL.area, COL.gray);
    if (n <= 24) g.dot(xs, h, COL.sec, 3.5);
  }
  g.fn(F.f, COL.f, 2.5, null, 0, 4.6);
  const S = riemann(F.f, 0, 4, n, t);
  return `$${F.tex}$, $[0, 4]$<br>$n = ${n}$, $\\Delta x = ${fmt(dx, 4)}$<br>
    직사각형 넓이의 합 = <b>${fmt(S, 4)}</b><br>실제 넓이 = <b>${fmt(F.exact, 4)}</b><br>
    오차 = ${fmt(S - F.exact, 4)}`;
}

/** 직접 해 보기 그림: 함수·규칙·n 을 바꾸는 리만 합 */
const riemannGraph = (el, which) => createGraph(el, { x: [-0.3, 4.6], y: [-0.5, 5], width: 520, height: 280, state: { which, n: 4, rule: 'left' },
  controls: `<label class="row">함수 <select data-s="which"><option value="quad">x²/4 + 1/2</option><option value="sqrt">√x</option><option value="wave">1.5 + sin 1.5x</option></select></label>
    <label class="row">규칙 <select data-s="rule"><option value="left">왼쪽 끝점</option><option value="mid">중점</option><option value="right">오른쪽 끝점</option></select></label>
    <label class="row">n <input type="range" min="1" max="60" step="1" data-s="n"> <span data-out="n"></span></label>
    <button data-act="anim">n = 1 → 60 애니메이션</button>`,
  draw: riemannDraw,
  actions: { anim: api => api.animate(t => { api.state.n = Math.max(1, Math.round(1 + 59 * t * t)); }, 2500) } });

// ---------- 숫자로 먼저: f(x) = x², [0, 2], n = 4 ----------
const sq = x => x * x;
const EX = 8 / 3; // 실제 넓이
const XS4 = [0, 1, 2, 3].map(i => i * 0.5);
const L4 = riemann(sq, 0, 2, 4, 0), R4 = riemann(sq, 0, 2, 4, 1), M4 = riemann(sq, 0, 2, 4, 0.5);
const leftTable = `<table class="numtab">
  <tr><th>칸 $i$</th>${XS4.map((_, i) => `<td>${i + 1}</td>`).join('')}<th>합</th></tr>
  <tr><th>칸의 범위</th>${XS4.map(x => `<td>${dec(x)}~${dec(x + 0.5)}</td>`).join('')}<td></td></tr>
  <tr><th>왼쪽 끝 $x$</th>${XS4.map(x => `<td>${dec(x)}</td>`).join('')}<td></td></tr>
  <tr><th>높이 $x^2$</th>${XS4.map(x => `<td>${dec(sq(x))}</td>`).join('')}<td>${dec(XS4.reduce((s, x) => s + sq(x), 0))}</td></tr>
  <tr><th>넓이 $x^2 \\times 0.5$</th>${XS4.map(x => `<td>${dec(sq(x) * 0.5)}</td>`).join('')}<td><b>${dec(L4)}</b></td></tr></table>`;
const NS = [4, 10, 100, 1000];
const convTable = `<table class="numtab">
  <tr><th>$n$</th>${NS.map(n => `<td>${n}</td>`).join('')}</tr>
  <tr><th>왼쪽 합 $L_n$</th>${NS.map(n => `<td>${dec(riemann(sq, 0, 2, n, 0), 4)}</td>`).join('')}</tr>
  <tr><th>오른쪽 합 $R_n$</th>${NS.map(n => `<td>${dec(riemann(sq, 0, 2, n, 1), 4)}</td>`).join('')}</tr>
  <tr><th>$R_n - L_n$</th>${NS.map(n => `<td>${dec(riemann(sq, 0, 2, n, 1) - riemann(sq, 0, 2, n, 0), 4)}</td>`).join('')}</tr></table>`;
const midTable = `<table class="numtab">
  <tr><th>$n$</th>${[4, 10, 100].map(n => `<td>${n}</td>`).join('')}</tr>
  <tr><th>왼쪽 합의 오차</th>${[4, 10, 100].map(n => `<td>${dec(EX - riemann(sq, 0, 2, n, 0), 6)}</td>`).join('')}</tr>
  <tr><th>중점 합의 오차</th>${[4, 10, 100].map(n => `<td>${dec(EX - riemann(sq, 0, 2, n, 0.5), 6)}</td>`).join('')}</tr></table>`;

function smallDraw(g, s) { // x², [0, 2], n = 4, 규칙 선택
  const t = SAMPLE[s.rule];
  for (let i = 0; i < 4; i++) {
    const xs = (i + t) * 0.5;
    g.rect(i * 0.5, 0, 0.5, sq(xs), RULE_SOFT[s.rule], RULE_COL[s.rule]);
    g.dot(xs, sq(xs), RULE_COL[s.rule], 4);
  }
  g.fn(sq, COL.f, 2.5, null, 0, 2.2);
  return `${c(RULE_COL[s.rule], `${RULE_KO[s.rule]} 합 = <b>${dec(riemann(sq, 0, 2, 4, t))}</b>`)}<br>실제 넓이 $\\frac83 \\approx ${fmt(EX, 4)}$`;
}

// 한 칸 확대: [1, 1.5]에서 세 가지 표본점
function cellDraw(g, s) {
  const t = SAMPLE[s.rule], xs = 1 + 0.5 * t, h = sq(xs);
  g.fillBetween(sq, () => 0, 1, 1.5, PAL.inkSoft);
  g.rect(1, 0, 0.5, h, RULE_SOFT[s.rule], RULE_COL[s.rule]);
  g.fn(sq, COL.f, 2.5);
  g.dot(xs, h, RULE_COL[s.rule], 5);
  g.vline(1, COL.gray, 1); g.vline(1.5, COL.gray, 1);
  const real = (1.5 ** 3 - 1) / 3;
  return `칸 $[1, 1.5]$, ${c(RULE_COL[s.rule], `표본점 $x^* = ${xs}$, 높이 $${dec(h)}$`)}<br>
    직사각형 넓이 $= ${dec(h)} \\times 0.5 = ${dec(h * 0.5)}$<br>이 칸의 실제 넓이 $\\approx ${fmt(real, 4)}$`;
}

// 유도: R_n − L_n 조각을 오른쪽으로 모으기
function stackDraw(g, s) {
  const n = 4, dx = 0.5;
  for (let i = 0; i < n; i++) {
    const x0 = i * dx, lo = sq(x0), hi = sq(x0 + dx);
    g.rect(x0, 0, dx, lo, COL.area, COL.gray);
    const px = s.stack ? 2.2 : x0;
    g.rect(px, lo, dx, hi - lo, PAL.orangeSoft, COL.df);
  }
  g.fn(sq, COL.f, 2.5, null, 0, 2.1);
  return s.stack
    ? `${c(COL.df, '튀어나온 조각들')}이 폭 $0.5$, 높이 $f(2) - f(0) = 4$ 인 기둥 하나로 쌓였습니다.<br>$R_4 - L_4 = 4 \\times 0.5 = 2$`
    : `${c(COL.tan, '왼쪽 합')} 위에 ${c(COL.df, '튀어나온 조각')}을 얹으면 오른쪽 합이 됩니다.<br><span class="muted">"오른쪽으로 모으기"를 켜 보세요.</span>`;
}

// 풀이 예제: 속도 측정값
const VT = [0, 10, 20, 30, 40], VV = [0, 4, 10, 14, 16];
function speedDraw(g, s) {
  for (let i = 0; i < 4; i++) {
    const h = s.right ? VV[i + 1] : VV[i];
    g.rect(VT[i], 0, 10, h, s.right ? PAL.orangeSoft : COL.area, s.right ? COL.df : COL.tan);
  }
  for (let i = 0; i < 5; i++) g.dot(VT[i], VV[i], COL.f, 5);
  const S = (s.right ? VV.slice(1) : VV.slice(0, 4)).reduce((a, b) => a + b, 0) * 10;
  return `${s.right ? '오른쪽' : '왼쪽'} 끝점 추정: <b>${S} m</b>`;
}

// 1/x, [1, 3], n = 4 왼쪽 합
const inv = x => 1 / x;
const INVX = [1, 1.5, 2, 2.5];
const INVL = riemann(inv, 1, 3, 4, 0);

// ---------- 연습 문제 ----------
const WHY = [ // [질문, 정답, 오답들, 해설]
  ['$f$ 가 $[a, b]$ 에서 증가할 때, 왼쪽 끝점 리만 합이 실제 넓이보다 작은 이유는?',
    '각 칸에서 왼쪽 끝이 가장 낮은 곳이라, 모든 직사각형이 곡선 아래에 들어가기 때문',
    ['왼쪽 끝점은 언제나 0이기 때문', '칸의 개수가 유한하면 리만 합은 항상 작기 때문', '왼쪽 끝점을 쓰면 폭 $\\Delta x$ 가 작아지기 때문'],
    '증가함수에서는 칸 안의 높이가 왼쪽에서 가장 낮습니다. 그 높이로 만든 직사각형은 칸 전체에서 곡선보다 낮으므로, 칸마다 넓이가 모자라고 합도 모자랍니다.'],
  ['$n$ 을 두 배로 늘리면 $\\Delta x = \\dfrac{b - a}{n}$ 은 어떻게 되고, 그 이유는?',
    '절반이 된다. 같은 길이 $b - a$ 를 두 배 많은 칸으로 나누기 때문',
    ['두 배가 된다. 칸이 많아지기 때문', '변하지 않는다. 구간이 그대로이기 때문', '네 배 작아진다. 넓이는 제곱으로 줄기 때문'],
    '$\\Delta x$ 는 구간의 길이를 칸 수로 나눈 값이므로 $n$ 에 반비례합니다. 칸은 많아지고 각 칸은 좁아집니다.'],
  ['증가함수에서 오른쪽 합과 왼쪽 합의 차 $R_n - L_n$ 이 $\\big(f(b) - f(a)\\big)\\Delta x$ 와 같은 이유는?',
    '칸마다 튀어나온 조각을 모으면 높이 $f(b) - f(a)$, 폭 $\\Delta x$ 인 기둥 하나가 되기 때문',
    ['두 합이 각각 $f(b)\\Delta x$ 와 $f(a)\\Delta x$ 이기 때문', '모든 칸의 높이가 같기 때문', '$n$ 이 커지면 두 합이 같아지기 때문'],
    '$i$번째 칸에서 오른쪽 높이와 왼쪽 높이의 차는 $f(x_i) - f(x_{i-1})$ 입니다. 이 차들을 모두 더하면 가운데 항이 지워져(망원 합) $f(b) - f(a)$ 만 남습니다.'],
  ['중점 리만 합이 같은 $n$ 의 왼쪽 합보다 대체로 훨씬 정확한 이유는?',
    '한 칸 안에서 곡선 위로 넘치는 부분과 모자라는 부분이 서로 상쇄되기 때문',
    ['중점에서는 함숫값이 항상 정확하기 때문', '중점을 쓰면 칸 수가 두 배가 되기 때문', '중점 합은 항상 실제 넓이보다 크기 때문'],
    '곡선이 칸 안에서 거의 직선처럼 보이면, 중점 높이의 직사각형은 한쪽에서 넘치는 만큼 다른 쪽에서 모자랍니다. 그래서 오차가 크게 줄어 $1/n^2$ 정도로 작아집니다.'],
];

const generators = [
  rng => { // 리만 합 직접 계산
    const p = randInt(rng, 1, 2), q = randInt(rng, 0, 3), n = randInt(rng, 3, 5), rule = pick(rng, ['left', 'right', 'mid']);
    const t = SAMPLE[rule], f = x => p * x * x + q;
    const xs = Array.from({ length: n }, (_, i) => i + t);
    const S = xs.reduce((acc, x) => acc + f(x), 0); // Δx = 1
    return {
      kind: 'numeric', answer: S, expected: String(S), check: near(S),
      prompt: `$f(x) = ${p === 1 ? '' : p}x^2 ${q ? `+ ${q}` : ''}$ 의 $[0, ${n}]$ 위 넓이를 $n = ${n}$ 개의 직사각형(${RULE_KO[rule]} 기준)으로 근사하세요. 리만 합의 값은?`,
      hints: [`$\\Delta x = \\frac{${n} - 0}{${n}} = 1$ 입니다.`, `표본점은 $x = ${xs.join(', ')}$ 입니다. 각 높이 $f(x)$ 에 $\\Delta x = 1$ 을 곱해 더하세요.`],
      solution: `$\\sum f(x_i^*)\\,\\Delta x = ${xs.map(x => fmt(f(x), 4)).join(' + ')} = ${fmt(S, 4)}$`,
    };
  },
  rng => { // 과소/과대 추정
    const cases = [
      { tex: 'f(x) = e^x', I: '[0, 2]', inc: true }, { tex: 'f(x) = \\sqrt{x}', I: '[1, 4]', inc: true },
      { tex: 'f(x) = \\dfrac1x', I: '[1, 3]', inc: false }, { tex: 'f(x) = 4 - x^2', I: '[0, 2]', inc: false },
      { tex: 'f(x) = x^3', I: '[0, 2]', inc: true }, { tex: 'f(x) = e^{-x}', I: '[0, 3]', inc: false },
    ];
    const cs = pick(rng, cases), rule = pick(rng, ['left', 'right']);
    const under = (cs.inc && rule === 'left') || (!cs.inc && rule === 'right');
    const choices = ['실제 넓이보다 작다 (과소추정)', '실제 넓이보다 크다 (과대추정)', '실제 넓이와 정확히 같다'];
    const ans = under ? '0' : '1';
    return {
      kind: 'choice', choices, answer: ans, expected: ans,
      prompt: `$${cs.tex}$ 의 $${cs.I}$ 위 넓이를 ${RULE_KO[rule]} 리만 합으로 근사하면?`,
      hints: [`먼저 이 구간에서 $f$가 증가하는지 감소하는지 보세요.`, '증가함수에서 왼쪽 끝점은 각 칸의 가장 낮은 높이, 오른쪽 끝점은 가장 높은 높이입니다.'],
      solution: `이 구간에서 $f$는 ${cs.inc ? '증가' : '감소'}함수입니다. ${RULE_KO[rule]}은 각 칸에서 가장 ${under ? '낮은' : '높은'} 높이를 쓰므로 ${under ? '모자랍니다' : '넘칩니다'}.`,
    };
  },
  rng => { // 표본점 위치
    const a = randInt(rng, -2, 2), dx = pick(rng, [0.5, 1, 2]), n = randInt(rng, 4, 6), b = a + n * dx;
    const i = randInt(rng, 1, n), rule = pick(rng, ['left', 'right', 'mid']);
    const x = a + (i - 1 + SAMPLE[rule]) * dx;
    return {
      kind: 'numeric', answer: x, expected: String(x), check: near(x),
      prompt: `구간 $[${a}, ${b}]$ 를 $n = ${n}$ 등분합니다. ${RULE_KO[rule]} 리만 합에서 <b>${i}번째</b> 직사각형의 표본점 $x_${i}^*$ 는?`,
      hints: [`$\\Delta x = \\frac{${b} - (${a})}{${n}} = ${dx}$`, `$i$번째 칸은 $[a + (i - 1)\\Delta x,\\ a + i\\,\\Delta x]$ 입니다 ($a = ${a}$, $i = ${i}$).`],
      solution: `${i}번째 칸은 $[${fmt(a + (i - 1) * dx)}, ${fmt(a + i * dx)}]$ 이고, ${RULE_KO[rule]} 표본점은 $${fmt(x)}$ 입니다.`,
    };
  },
  rng => { // 시그마 표기 읽기
    const n = randInt(rng, 3, 7), b = pick(rng, [2, 3, 4, 6].filter(v => v !== n)); // n ≠ b 여야 보기가 겹치지 않음
    const forms = shuffle(rng, [0, 1, 2]);
    const wrong = [`\\Delta x = ${b * 2}/${n}`, `\\Delta x = ${n}/${b}`, `\\Delta x = 1/${n}`];
    const choices = [`\\Delta x = ${b}/${n}`, wrong[forms[0]], wrong[forms[1]]].map(t => `$${t}$`);
    const order = shuffle(rng, [0, 1, 2]);
    return {
      kind: 'choice', choices: order.map(k => choices[k]), answer: String(order.indexOf(0)), expected: String(order.indexOf(0)),
      prompt: `$\\displaystyle\\sum_{i=1}^{${n}} f\\!\\left(\\frac{${b}\\,i}{${n}}\\right)\\cdot\\frac{${b}}{${n}}$ 는 $[0, ${b}]$ 위 넓이의 오른쪽 리만 합입니다. 직사각형의 폭은?`,
      hints: ['리만 합은 (높이) × (폭) 의 합입니다. 곱해지는 상수 인수가 폭입니다.'],
      solution: `폭은 $\\Delta x = \\frac{${b} - 0}{${n}} = \\frac{${b}}{${n}}$ 이고, 표본점 $x_i = i\\,\\Delta x = \\frac{${b}i}{${n}}$ 가 오른쪽 끝점입니다.`,
    };
  },
  rng => { // 여러 단계: Δx가 1이 아닌 리만 합
    const a = pick(rng, [0, 1]), len = pick(rng, [2, 4]), b = a + len, k = randInt(rng, 0, 3), rule = pick(rng, ['left', 'right', 'mid']);
    const n = 4, dx = len / n, f = x => x * x + k;
    const xs = Array.from({ length: n }, (_, i) => a + (i + SAMPLE[rule]) * dx);
    const hs = xs.map(f), S = hs.reduce((s, h) => s + h, 0) * dx;
    return {
      kind: 'numeric', answer: S, expected: dec(S), check: near(S),
      prompt: `$f(x) = x^2${k ? ` + ${k}` : ''}$ 의 $[${a}, ${b}]$ 위 넓이를 $n = 4$ 개의 직사각형으로, <b>${RULE_KO[rule]}</b>을 높이로 써서 근사하세요. 리만 합의 값은? <span class="muted">(소수로)</span>`,
      hints: [
        `1단계: 폭 $\\Delta x = \\dfrac{${b} - ${a}}{4} = ${dx}$.`,
        `2단계: ${RULE_KO[rule]} 표본점은 $x = ${xs.map(x => dec(x)).join(',\\ ')}$.`,
        `3단계: 높이 $f(x)$ 는 $${hs.map(h => dec(h)).join(',\\ ')}$. 모두 더한 뒤 $\\Delta x$ 를 곱하세요.`,
      ],
      solution: `높이의 합 $${hs.map(h => dec(h)).join(' + ')} = ${dec(hs.reduce((s, h) => s + h, 0))}$, 여기에 $\\Delta x = ${dx}$ 를 곱하면 <b>${dec(S)}</b>.`,
    };
  },
  rng => { // "왜?" 개념 문제
    const [prompt, right, wrongs, why] = pick(rng, WHY);
    const choices = shuffle(rng, [right, ...wrongs]);
    const k = String(choices.indexOf(right));
    return { kind: 'choice', choices, answer: k, expected: k, prompt, hints: ['한 칸만 떼어 그려 보고, 직사각형이 곡선보다 어디서 높고 어디서 낮은지 생각해 보세요.'], solution: why };
  },
];

export default {
  id: 'c1u6-01',
  title: '리만 합: 넓이를 직사각형으로',
  skill: 'c1u6.riemann-sum',
  cards: [
    { tag: '생각해 보기', title: '곡선 아래의 넓이',
      html: `<p>직사각형의 넓이는 가로 × 세로, 삼각형은 밑변 × 높이 ÷ 2입니다. 우리가 아는 넓이 공식은 모두 <b>곧은 변</b>으로 둘러싸인 도형을 위한 것입니다.</p>
        <p>그렇다면 위 그림처럼 한쪽 변이 휘어진 영역, 곡선 $y = \\tfrac14x^2 + \\tfrac12$ 아래에서 $x = 0$ 부터 $4$ 까지의 넓이는 어떻게 구할까요? 공식이 없는 도형을 공식이 있는 도형으로 바꿔 생각하는 방법이 이번 레슨의 주제입니다.</p>`,
      mount: el => createGraph(el, { x: [-0.3, 4.6], y: [-0.5, 5], width: 460, height: 300,
        draw: g => { const f = FUNCS.quad.f; g.fillUnder(f, 0, 4); g.fn(f, COL.f, 2.5); return `${c(COL.f, '곡선')} 아래 ${c(COL.tan, '색칠한 영역')}의 넓이는?`; } }) },

    { tag: '왜 필요한가', title: '거리 = 속도 × 시간 = 넓이',
      html: `<p>넓이는 도형 문제로만 끝나지 않습니다. 초속 3m로 4초 동안 걸으면 $3 \\times 4 = 12$ m를 갑니다. 속도-시간 그래프에서 이 곱은 <b>가로 4, 세로 3인 직사각형의 넓이</b>입니다.</p>
        <p>속도가 계속 바뀌면 그래프는 곡선이 되고, 간 거리는 그 <b>곡선 아래 넓이</b>가 됩니다. 아래에서 두 경우를 바꿔 보세요. 일정한 속도일 때는 곱셈 한 번이면 되지만, 변하는 속도일 때는 곱할 "높이"가 하나로 정해지지 않습니다.</p>`,
      mount: el => createGraph(el, { x: [-0.3, 4.5], y: [-0.5, 6], width: 460, height: 280, state: { kind: 'const' },
        controls: '<label class="row">속도 <select data-s="kind"><option value="const">일정한 속도</option><option value="vary">변하는 속도</option></select></label>',
        draw: (g, s) => {
          const v = s.kind === 'const' ? () => 3 : t => 1 + t * t / 4;
          g.fillUnder(v, 0, 4); g.fn(v, COL.f, 2.5, null, 0, 4.3);
          return s.kind === 'const' ? `거리 $= 3 \\times 4 = 12$ m (${c(COL.tan, '직사각형 넓이')})`
            : `$v(t) = 1 + \\tfrac14 t^2$: 높이가 계속 바뀌므로 곱셈 한 번으로는 구할 수 없습니다.`;
        } }) },

    { tag: '왜 필요한가', title: '짧게 자르면 거의 일정하다',
      html: `<p>해결의 실마리는 이것입니다. 속도가 계속 바뀌더라도 <b>아주 짧은 시간 동안은 거의 일정</b>합니다. 1초 동안이라면 속도가 크게 바뀌지 않으니, 그 1초의 거리는 "그 구간의 어떤 순간의 속도 × 1초"로 꽤 정확히 어림할 수 있습니다.</p>
        <p>그래서 전략은 세 단계입니다. 구간을 여러 개의 짧은 칸으로 <b>자르고</b>, 칸마다 높이를 하나 골라 직사각형으로 <b>어림하고</b>, 그 넓이들을 모두 <b>더합니다</b>. 칸을 잘게 자를수록 어림이 좋아집니다. 이렇게 만든 합을 ${term('리만 합', 'Riemann sum')}이라고 부릅니다.</p>`,
      check: { kind: 'choice', answer: 1, expected: '1',
        choices: ['칸을 적게 자를수록 정확하다', '칸을 잘게 자를수록 정확하다', '칸의 개수와 정확도는 상관없다', '직사각형 대신 삼각형을 써야만 정확해진다'],
        prompt: '곡선 아래 넓이를 직사각형으로 어림할 때 일반적으로 맞는 것은?',
        hint: '좁은 칸 안에서는 곡선의 높이가 얼마나 바뀌나요?',
        why: '칸이 좁을수록 그 안에서 곡선의 높이가 거의 바뀌지 않아, 직사각형 하나가 그 칸을 잘 덮습니다. 이번 레슨의 나머지는 "얼마나 빨리 정확해지는가"를 숫자로 확인하는 과정입니다.' } },

    { tag: '숫자로 먼저', title: '직사각형 4개로 어림하기',
      html: `<p>계산하기 쉬운 예로 시작합니다. $f(x) = x^2$ 아래, $x = 0$ 부터 $2$ 까지의 넓이입니다. 구간 길이 2를 4칸으로 나누면 칸마다 폭이 $2 \\div 4 = 0.5$ 입니다.</p>
        <p>각 칸의 높이로 <b>왼쪽 끝</b>의 함숫값을 쓰기로 합시다. 위 그림에서 규칙을 "오른쪽 끝점"으로 바꿔 보면, 같은 칸인데 높이가 달라집니다.</p>`,
      mount: el => createGraph(el, { x: [-0.2, 2.3], y: [-0.3, 4.4], width: 420, height: 300, state: { rule: 'left' },
        controls: `<label class="row">규칙 <select data-s="rule"><option value="left">왼쪽 끝점</option><option value="mid">중점</option><option value="right">오른쪽 끝점</option></select></label>`,
        draw: smallDraw }) },

    { tag: '숫자로 먼저', title: '왼쪽 끝점 합을 표로',
      html: `<p>앞 카드의 4칸(폭 0.5)에서 <b>왼쪽 끝</b>의 함숫값을 높이로 써서, 칸마다 높이와 직사각형 넓이를 계산했습니다.</p>
        ${leftTable}
        <p>네 직사각형 넓이의 합은 ${dec(L4)}입니다.</p>`,
      check: { kind: 'numeric', answer: R4, expected: dec(R4),
        prompt: '같은 4칸에서 <b>오른쪽 끝</b>의 높이를 쓰면 리만 합은 얼마일까요?',
        hint: '오른쪽 끝은 $x = 0.5,\\ 1,\\ 1.5,\\ 2$ 입니다. 높이 $x^2$ 을 모두 더한 뒤 폭 0.5를 곱하세요.',
        why: `높이는 $0.25,\\ 1,\\ 2.25,\\ 4$ 이고 합은 $7.5$, 폭을 곱하면 $7.5 \\times 0.5 = ${dec(R4)}$ 입니다. 같은 칸인데 왼쪽 합 ${dec(L4)}과 꽤 다릅니다. 실제 넓이는 이 둘 사이 어딘가에 있습니다.` } },

    { tag: '숫자로 먼저', title: '칸을 늘리면 두 합이 만난다',
      html: `<p>$x^2$ 은 $[0, 2]$ 에서 증가하므로 왼쪽 끝은 칸에서 가장 낮은 곳, 오른쪽 끝은 가장 높은 곳입니다. 그래서 왼쪽 합은 모자라고 오른쪽 합은 넘칩니다. 실제 넓이는 그 사이에 끼어 있습니다.</p>
        <p>칸 수 $n$ 을 늘리며 두 합을 계산했습니다.</p>
        ${convTable}
        <p>두 합이 양쪽에서 같은 수 $2.6667 \\cdots$ 로 다가갑니다. 이 값은 $\\frac83$ 이고, 실제 넓이입니다(왜 정확히 $\\frac83$ 인지는 다음 두 레슨에서 밝혀집니다). 마지막 줄의 차이도 눈여겨보세요. $n$ 이 10배가 될 때마다 차이가 정확히 10분의 1이 됩니다.</p>` },

    { tag: '직접 해 보기', title: '직사각형 늘려 보기',
      html: `<p>슬라이더로 직사각형 개수 $n$ 을, 메뉴로 높이 규칙(왼쪽·중점·오른쪽 끝점)을 바꿔 보세요. ${c(COL.sec, '보라색 칸')}은 곡선 위로 <b>넘치는</b> 칸, ${c(COL.tan, '파란 칸')}은 모자라는 칸입니다.</p>`,
      mount: el => riemannGraph(el, 'quad') },

    { tag: '직접 해 보기', title: '오르내리는 곡선에서는',
      html: `<p>이번에는 오르내리는 곡선 $1.5 + \\sin 1.5x$ 입니다. 한 규칙 안에서도 넘치는 칸과 모자라는 칸이 섞이지만, $n$ 을 키우면 역시 오차는 0으로 갑니다.</p>`,
      mount: el => riemannGraph(el, 'wave') },

    { tag: '일반화', title: '폭과 표본점을 기호로',
      html: `<p>이제 아무 함수 $f$, 아무 구간 $[a, b]$, 아무 칸 수 $n$ 에서 같은 절차를 쓸 수 있게 기호로 적습니다. 먼저 칸의 폭입니다. 길이 $b - a$ 를 $n$ 등분하므로</p>
        <p>$$\\Delta x = \\frac{b - a}{n}$$</p>
        <p>입니다. $\\Delta$ ("델타")는 "차이, 변화량"을 뜻하는 기호라 $\\Delta x$ 는 "$x$ 가 한 칸에서 변하는 양", 곧 칸의 폭입니다. 칸의 경계는 $x_0 = a,\\ x_1 = a + \\Delta x,\\ \\dots,\\ x_n = b$ 이고, $i$번째 칸은 $[x_{i-1}, x_i]$ 입니다.</p>
        <p>각 칸에서 높이를 재는 점을 ${term('표본점', 'sample point')} $x_i^*$ 라고 부릅니다. 세 가지 규칙은 다음과 같습니다.</p>`,
      steps: [
        `${c(COL.tan, '왼쪽 끝점')}: $x_i^* = x_{i-1} = a + (i - 1)\\Delta x$. 앞 예에서 $i = 3$ 이면 $0 + 2 \\times 0.5 = 1$ 입니다.`,
        `${c(COL.df, '오른쪽 끝점')}: $x_i^* = x_i = a + i\\,\\Delta x$. $i = 3$ 이면 $1.5$ 입니다.`,
        `${c(COL.sec, '중점')}: $x_i^* = a + (i - \\tfrac12)\\Delta x$, 칸의 한가운데입니다. $i = 3$ 이면 $1.25$ 입니다.`,
      ] },

    { tag: '일반화', title: '한 칸만 확대해 보면',
      html: `<p>앞 예의 세 번째 칸 $[1, 1.5]$ 만 크게 그렸습니다. 규칙을 바꾸면 직사각형의 높이가 바뀝니다. ${c(COL.gray, '연한 회색')} 부분이 이 칸의 실제 넓이입니다.</p>
        <p>왼쪽 끝점은 모자라고 오른쪽 끝점은 넘치며, 중점은 넘치는 조각과 모자라는 조각이 거의 상쇄됩니다. 칸마다 생긴 이 오차가 쌓인 것이 리만 합의 오차입니다.</p>`,
      mount: el => createGraph(el, { x: [0.8, 1.7], y: [-0.2, 3], width: 420, height: 250, state: { rule: 'left' },
        controls: `<label class="row">규칙 <select data-s="rule"><option value="left">왼쪽 끝점</option><option value="mid">중점</option><option value="right">오른쪽 끝점</option></select></label>`,
        draw: cellDraw }) },

    { tag: '일반화', title: '시그마로 합 쓰기',
      html: `<p>$i$번째 직사각형의 넓이는 "높이 × 폭" $= f(x_i^*)\\,\\Delta x$ 입니다. 이것을 $i = 1$ 부터 $n$ 까지 모두 더한 것이 리만 합이고, 합을 뜻하는 그리스 문자 $\\Sigma$ ("시그마")로 짧게 씁니다.</p>
        <p class="big-idea">$$S_n = \\sum_{i=1}^{n} f(x_i^*)\\,\\Delta x = f(x_1^*)\\Delta x + f(x_2^*)\\Delta x + \\cdots + f(x_n^*)\\Delta x$$</p>
        <p>아래 $i = 1$ 은 "1번 칸부터", 위의 $n$ 은 "$n$번 칸까지"라는 뜻입니다. 앞의 숫자 예(왼쪽 끝점)를 펼치면 $0^2(0.5) + 0.5^2(0.5) + 1^2(0.5) + 1.5^2(0.5) = ${dec(L4)}$ 입니다.</p>`,
      check: { kind: 'choice', answer: 1, expected: '1',
        choices: ['왼쪽 끝점', '오른쪽 끝점', '중점', '어느 규칙도 아니다'],
        prompt: '$\\displaystyle\\sum_{i=1}^{4} \\left(\\frac{i}{2}\\right)^2 \\cdot \\frac12$ 는 $x^2$ 의 $[0, 2]$ 위 넓이에 대한 리만 합입니다. 어떤 규칙의 합일까요?',
        hint: '$i = 1, 2, 3, 4$ 를 넣으면 표본점 $\\frac{i}{2}$ 는 어떤 값들이 되나요? 첫 칸은 $[0, 0.5]$ 입니다.',
        why: `표본점은 $\\frac{i}{2} = 0.5,\\ 1,\\ 1.5,\\ 2$ 로, 각 칸의 오른쪽 끝입니다. 그래서 이 합은 오른쪽 합 ${dec(R4)}입니다. 왼쪽 끝점이었다면 $\\frac{i-1}{2}$ 가 들어갑니다.` } },

    { tag: '유도', title: '넓이는 두 합 사이에 끼어 있다',
      html: `<p>숫자 표에서 $R_n - L_n$ 이 정확히 $\\frac{8}{n}$ 이었습니다. 우연이 아닙니다. 그림으로 이유를 봅시다. 오른쪽 합은 왼쪽 합 위에 칸마다 ${c(COL.df, '조각')} 하나씩을 얹은 것입니다. "오른쪽으로 모으기"를 켜고 그 조각들이 어떻게 쌓이는지 보세요.</p>`,
      mount: el => createGraph(el, { x: [-0.2, 2.9], y: [-0.3, 4.4], width: 440, height: 300, state: { stack: false },
        controls: '<label class="row"><input type="checkbox" data-s="stack"> 오른쪽으로 모으기</label>',
        draw: stackDraw }),
      steps: [
        '<b>1단계.</b> $i$번째 칸에서 오른쪽 직사각형과 왼쪽 직사각형의 차는 폭 $\\Delta x$, 높이 $f(x_i) - f(x_{i-1})$ 인 조각입니다.',
        '<b>2단계.</b> 조각의 높이를 모두 더하면 $\\big(f(x_1) - f(x_0)\\big) + \\big(f(x_2) - f(x_1)\\big) + \\cdots + \\big(f(x_n) - f(x_{n-1})\\big)$. 가운데 항이 모두 지워지고 $f(b) - f(a)$ 만 남습니다. 그림에서 조각들이 빈틈없이 쌓여 기둥 하나가 된 것이 이것입니다.',
        '<b>3단계.</b> 따라서 증가함수에서는 $$R_n - L_n = \\big(f(b) - f(a)\\big)\\,\\Delta x = \\big(f(b) - f(a)\\big)\\frac{b - a}{n}.$$ 예에서는 $(4 - 0) \\times \\frac{2}{n} = \\frac{8}{n}$, 표와 정확히 같습니다.',
        '<b>4단계.</b> 실제 넓이 $A$ 는 언제나 $L_n \\le A \\le R_n$ 사이에 있고, 둘의 간격은 $\\frac1n$ 에 비례해 0으로 줄어듭니다. 그러니 $n \\to \\infty$ 이면 두 합은 같은 값, 곧 실제 넓이로 모일 수밖에 없습니다.',
      ] },

    { tag: '유도', title: '간격은 얼마나 빨리 줄까',
      html: `<p>앞의 공식은 "얼마나 잘게 자르면 충분한가"에 답해 줍니다. 간격이 $\\frac{8}{n}$ 이면, 넓이를 소수 둘째 자리까지 확신하려면 간격이 $0.01$ 보다 작아야 하므로 $n > 800$ 이 필요합니다.</p>
        <p>감소함수라면 역할이 바뀔 뿐입니다. 왼쪽 끝이 가장 높으므로 왼쪽 합이 넘치고 오른쪽 합이 모자라며, 간격은 $\\big(f(a) - f(b)\\big)\\Delta x$ 입니다. 오르내리는 함수는 증가 구간과 감소 구간으로 나누어 같은 논리를 쓰면 됩니다.</p>`,
      check: { kind: 'numeric', answer: 0.08, expected: '0.08',
        prompt: '$f(x) = x^2$, $[0, 2]$ 에서 $n = 100$ 일 때 $R_{100} - L_{100}$ 은?',
        hint: '$\\big(f(2) - f(0)\\big)\\cdot\\dfrac{2 - 0}{n}$ 에 $n = 100$ 을 넣으세요.',
        why: '$(4 - 0) \\times \\frac{2}{100} = 0.08$. 숫자 표의 $n = 100$ 칸(2.7068 − 2.6268)과 같습니다.' } },

    { tag: '유도', title: '중점이 훨씬 정확한 이유',
      html: `<p>같은 $n$ 에서 왼쪽 합과 중점 합의 오차를 비교했습니다(실제 넓이 $\\frac83$ 에서 뺀 값).</p>
        ${midTable}
        <p>$n$ 이 10배가 되면 왼쪽 합의 오차는 약 10분의 1로, 중점 합의 오차는 <b>100분의 1</b>로 줄어듭니다. 한 칸 확대 그림에서 본 것처럼, 중점 직사각형은 칸의 한쪽에서 넘치는 만큼 다른 쪽에서 모자라 대부분이 상쇄되기 때문입니다. 남는 것은 곡선이 휘어진 정도에서 오는 작은 오차뿐입니다.</p>
        <p>정리하면 왼쪽·오른쪽 합의 오차는 $\\frac1n$ 에, 중점 합의 오차는 $\\frac{1}{n^2}$ 에 비례합니다. 정확한 오차 공식은 완료 화면의 "더 엄밀하게"에 있습니다.</p>` },

    { tag: '흔한 오해', title: '어림의 방향에 대한 오해',
      html: `<div class="note warn"><b>오해 1. "왼쪽 합은 항상 실제 넓이보다 작다"</b>
          증가함수에서만 그렇습니다. $\\frac1x$ 처럼 감소하는 함수에서는 왼쪽 끝이 가장 높아 왼쪽 합이 넘칩니다. 오르내리는 함수에서는 칸마다 방향이 섞여 미리 알 수 없습니다.</div>
        <div class="note warn"><b>오해 2. "직사각형이 곡선 위로 넘치면 잘못 그린 것이다"</b>
          리만 합은 어림이지 정확한 덮기가 아닙니다. 넘치는 칸이 있어도 $n$ 이 커지면 넘치는 양이 0으로 줄어듭니다. 오히려 중점 규칙은 넘침과 모자람을 섞어서 더 정확해집니다.</div>` },

    { tag: '흔한 오해', title: '칸과 높이에 대한 오해',
      html: `<div class="note warn"><b>오해 3. "$\\Delta x$ 는 정해진 작은 수다"</b>
          $\\Delta x = \\frac{b - a}{n}$ 은 $n$ 에 따라 바뀝니다. 칸 수를 두 배로 늘리면 폭은 절반이 됩니다. 리만 합에서 "칸을 잘게"와 "$n$ 을 크게"는 같은 말입니다.</div>
        <div class="note warn"><b>오해 4. "함숫값이 음수이면 직사각형 넓이로 그대로 쓸 수 없다"</b>
          공식 $f(x_i^*)\\,\\Delta x$ 는 높이가 음수여도 계산됩니다. 그 칸은 합에서 <b>빼는</b> 몫이 됩니다. 이렇게 부호까지 셈하는 넓이가 다음 레슨의 정적분입니다.</div>` },

    { tag: '풀이 예제', title: '감소함수의 왼쪽 합',
      html: '<p>문제: $f(x) = \\dfrac1x$ 아래, $[1, 3]$ 의 넓이를 $n = 4$ 왼쪽 끝점 리만 합으로 어림하고, 실제보다 큰지 작은지 판단하라.</p>',
      steps: [
        '폭: $\\Delta x = \\dfrac{3 - 1}{4} = 0.5$. 칸은 $[1, 1.5],\\ [1.5, 2],\\ [2, 2.5],\\ [2.5, 3]$.',
        `왼쪽 끝점: $x = ${INVX.join(',\\ ')}$. 높이 $\\frac1x$ 는 $${INVX.map(x => dec(inv(x), 4)).join(',\\ ')}$ (둘째 값은 $\\frac23$).`,
        `높이의 합은 $${dec(INVX.reduce((s, x) => s + inv(x), 0), 4)}$, 여기에 폭 0.5를 곱하면 $L_4 \\approx ${dec(INVL, 4)}$.`,
        `판단: $\\frac1x$ 는 감소하므로 왼쪽 끝이 각 칸에서 가장 높습니다. 따라서 $L_4$ 는 <b>넘치는</b> 어림입니다. 실제 넓이는 약 $${dec(Math.log(3), 4)}$ 로, 확실히 더 작습니다.`,
        `덤: 같은 칸의 오른쪽 합은 $${dec(riemann(inv, 1, 3, 4, 1), 4)}$ 로 모자라는 어림이고, 실제 넓이는 그 사이에 있습니다.`,
      ] },

    { tag: '풀이 예제', title: '속도 측정값으로 거리 어림하기',
      html: `<p>문제: 출발한 자동차의 속도를 10초마다 쟀더니 아래와 같았다. 40초 동안 간 거리를 어림하라.</p>
        <table class="numtab"><tr><th>시각 $t$ (s)</th>${VT.map(t => `<td>${t}</td>`).join('')}</tr><tr><th>속도 $v$ (m/s)</th>${VV.map(v => `<td>${v}</td>`).join('')}</tr></table>
        <p>함수식은 없고 측정값만 있지만, 리만 합은 이런 경우에도 그대로 쓸 수 있습니다.</p>`,
      mount: el => createGraph(el, { x: [-3, 45], y: [-1.5, 18], width: 440, height: 260, state: { right: false },
        controls: '<label class="row"><input type="checkbox" data-s="right"> 오른쪽 끝점으로</label>', draw: speedDraw }),
      steps: [
        '칸은 4개, 폭은 $\\Delta t = 10$ 초입니다.',
        '왼쪽 끝점: 각 10초 동안 그 구간이 시작할 때의 속도로 달렸다고 봅니다. $(0 + 4 + 10 + 14) \\times 10 = 280$ m.',
        '오른쪽 끝점: 구간이 끝날 때의 속도를 씁니다. $(4 + 10 + 14 + 16) \\times 10 = 440$ m.',
        '속도가 계속 늘었으므로 왼쪽 합은 모자라고 오른쪽 합은 넘칩니다. 실제 거리는 280 m와 440 m 사이입니다. 더 좁히려면 더 자주 재야 합니다. 측정 간격을 줄이는 것이 곧 $n$ 을 키우는 것입니다.',
      ] },

    { tag: 'AI 연결', title: '평균은 리만 합이다',
      html: `<p>데이터셋 전체의 손실 $\\frac1N\\sum_i \\ell(x_i)$ 는 "분포 위의 적분(기댓값)"을 여러 표본점에서 재어 평균 낸 것으로, 리만 합과 같은 구조의 근사입니다. 미니배치는 그중 일부 표본점만 쓰는 더 거친 근사입니다.</p>
        <p>몬테카를로 적분은 표본점을 격자 대신 <b>무작위</b>로 뽑는 리만 합입니다. 차원이 높으면 격자는 칸 수가 폭발합니다(한 축에 10칸이면 100차원에서 $10^{100}$ 칸). 무작위 표본은 차원과 상관없이 표본 수만큼만 계산하면 되므로, 딥러닝의 확률 계산 대부분이 이 방식을 씁니다.</p>` },
  ],
  extras: [
    { kind: 'code', title: '세 규칙의 오차가 줄어드는 속도',
      html: '<p>$f(x) = x^2$ 의 $[0, 2]$ 위 넓이(정답 $8/3$)를 왼쪽·오른쪽·중점 리만 합으로 계산합니다. $n$ 을 10배씩 늘리며 오차가 몇 분의 1로 줄어드는지 보세요.</p>',
      code: `import numpy as np

f = lambda x: x**2
a, b, exact = 0.0, 2.0, 8/3

for n in [4, 40, 400, 4000]:
    dx = (b - a) / n
    i = np.arange(n)
    L = np.sum(f(a + i*dx)) * dx
    R = np.sum(f(a + (i+1)*dx)) * dx
    M = np.sum(f(a + (i+0.5)*dx)) * dx
    print(f"n={n:5d}  L오차={exact-L:.2e}  R오차={exact-R:.2e}  M오차={exact-M:.2e}")

# 왼쪽·오른쪽은 n이 10배일 때 오차가 1/10, 중점은 1/100로 준다.` },
    { kind: 'rigor', title: '수렴과 오차의 크기',
      html: `<p>$f$가 $[a, b]$ 에서 증가하면 오른쪽 합과 왼쪽 합의 차는</p>
        $$R_n - L_n = \\sum_{i=1}^n \\big(f(x_i) - f(x_{i-1})\\big)\\Delta x = \\big(f(b) - f(a)\\big)\\frac{b - a}{n}$$
        <p>(망원 합). 실제 넓이는 둘 사이에 끼어 있고, 차이가 $\\frac1n$ 에 비례해 0으로 가므로 두 합은 같은 값으로 수렴합니다. 이것이 단조함수가 적분 가능하다는 증명입니다.</p>
        <p>오차의 크기: 왼쪽·오른쪽 합은 $O(1/n)$, 중점 규칙은 $|f''| \\le K$ 일 때 $|E| \\le \\dfrac{K(b-a)^3}{24n^2}$ 즉 $O(1/n^2)$ 입니다. $f(x) = x^2$ 이면 $f'' = 2$ 이고 중점 오차는 정확히 $\\dfrac{2 \\cdot 2^3}{24n^2} = \\dfrac{2}{3n^2}$ 입니다($n = 4$ 이면 $0.041667$).</p>` },
  ],
  practice: { count: 7, generators },
};
