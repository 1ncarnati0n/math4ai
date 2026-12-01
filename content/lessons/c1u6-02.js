// C1-U6 적분 · 레슨 2: 정적분의 정의와 성질 (부호 있는 넓이)
// 카드형(2026-12-01): 왜 필요한가(리만 합의 극한에 이름 붙이기) → 기호 읽기 → 유도(∫x, ∫x² 을 리만 합으로) → 부호 있는 넓이 → 성질 → 흔한 오해.
// 범위: 정의와 성질, 넓이로 계산하기까지. 역도함수로 계산하는 지름길(기본정리)은 c1u6-03이 다룬다.
import { createGraph, COL, fmt } from '../../js/viz/graph.js';
import { P as PAL } from '../../js/viz/palette.js';
import { randInt, nonzero, pick, shuffle } from '../../js/practice/engine.js';
import { terms } from '../../js/core/term.js';

const term = terms();
const c = (col, s) => `<span style="color:${col}">${s}</span>`;
const num = s => { const t = String(s).trim(); return t.includes('/') ? t.split('/').reduce((a, b) => +a / +b) : parseFloat(t); };
const near = (v, tol = 1e-6) => s => Math.abs(num(s) - v) <= tol;
const P = v => (v < 0 ? `(${v})` : String(v)); // 음수는 괄호로
const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
/** n/d 를 기약분수 문자열로 */
const fracStr = (n, d) => { const k = gcd(n, d) * Math.sign(d); return d / k === 1 ? String(n / k) : `${n / k}/${d / k}`; };
const fracTex = (n, d) => { const k = gcd(n, d) * Math.sign(d), N = n / k, D = d / k; return D === 1 ? String(N) : `${N < 0 ? '-' : ''}\\frac{${Math.abs(N)}}{${D}}`; };
const dec = (x, d = 6) => String(+x.toFixed(d));

function riemann(f, a, b, n, t) {
  const dx = (b - a) / n;
  let S = 0;
  for (let i = 0; i < n; i++) S += f(a + (i + t) * dx) * dx;
  return S;
}

// 탐험: f(x) = 0.3x³ - 1.2x, 부호 있는 넓이
const f = x => 0.3 * x ** 3 - 1.2 * x;
const Fa = x => 0.075 * x ** 4 - 0.6 * x * x;
// 양수 부분/음수 부분 넓이를 수치로 (중점 합)
function parts(a, b) {
  const lo = Math.min(a, b), hi = Math.max(a, b), n = 400, h = (hi - lo) / n;
  let pos = 0, neg = 0;
  for (let i = 0; i < n; i++) { const x = lo + (i + 0.5) * h, v = f(x) * h; if (v > 0) pos += v; else neg -= v; }
  return [pos, neg];
}

function signedDraw(g, s) {
  const a = s.points.a.x, b = s.points.b.x;
  g.fillUnder(f, Math.min(a, b), Math.max(a, b));
  g.fn(f, COL.f, 2.5);
  g.vline(a, COL.sec, 1.5); g.vline(b, COL.tan, 1.5);
  const [pos, neg] = parts(a, b), I = Fa(b) - Fa(a);
  return `$a = ${fmt(a, 2)},\\ b = ${fmt(b, 2)}$<br>
    ${c(COL.tan, `위쪽 넓이 = ${fmt(pos, 3)}`)}<br>${c(COL.df, `아래쪽 넓이 = ${fmt(neg, 3)}`)}<br>
    $\\int_a^b f\\,dx =$ <b>${fmt(I, 3)}</b>${a > b ? '<br><span class="muted">$a > b$: 방향이 뒤집혀 부호가 바뀝니다.</span>' : ''}`;
}

// ---------- 숫자로 먼저 ----------
const sq = x => x * x;
const NS = [10, 100, 1000];
const ruleTable = `<table class="numtab">
  <tr><th>$n$</th>${NS.map(n => `<td>${n}</td>`).join('')}</tr>
  <tr><th>왼쪽 합</th>${NS.map(n => `<td>${dec(riemann(sq, 0, 2, n, 0), 5)}</td>`).join('')}</tr>
  <tr><th>중점 합</th>${NS.map(n => `<td>${dec(riemann(sq, 0, 2, n, 0.5), 5)}</td>`).join('')}</tr>
  <tr><th>오른쪽 합</th>${NS.map(n => `<td>${dec(riemann(sq, 0, 2, n, 1), 5)}</td>`).join('')}</tr></table>`;
const linTable = `<table class="numtab">
  <tr><th>$n$</th>${[4, 10, 100, 1000].map(n => `<td>${n}</td>`).join('')}</tr>
  <tr><th>$\\frac{2^2}{2}\\left(1 + \\frac1n\\right)$</th>${[4, 10, 100, 1000].map(n => `<td>${dec(2 * (1 + 1 / n))}</td>`).join('')}</tr></table>`;
const sqTable = `<table class="numtab">
  <tr><th>$n$</th>${NS.map(n => `<td>${n}</td>`).join('')}</tr>
  <tr><th>$\\frac13\\left(1 + \\frac1n\\right)\\left(1 + \\frac1{2n}\\right)$</th>${NS.map(n => `<td>${dec((1 + 1 / n) * (1 + 1 / (2 * n)) / 3, 7)}</td>`).join('')}</tr></table>`;

// ∫_0^2 x dx 의 오른쪽 합
function linDraw(g, s) {
  const n = Math.round(s.n), dx = 2 / n;
  for (let i = 1; i <= n; i++) g.rect((i - 1) * dx, 0, dx, i * dx, PAL.orangeSoft, COL.df);
  g.fillBetween(x => x, () => 0, 0, 2, COL.area);
  g.fn(x => x, COL.f, 2.5, null, 0, 2.3);
  return `오른쪽 합 $= 2\\left(1 + \\frac1{${n}}\\right) = ${dec(2 * (1 + 1 / n))}$<br>${c(COL.tan, '삼각형')} 넓이 $= 2$`;
}

const vel = t => 2 - t;
function velDraw(g) {
  g.fillUnder(vel, 0, 4); g.fn(vel, COL.f, 2.5, null, 0, 4.3);
  g.text(0.4, 0.5, '+2', COL.tan); g.text(2.9, -1.1, '−2', COL.df);
  return `$v(t) = 2 - t$: ${c(COL.tan, '앞으로 2m')}, ${c(COL.df, '뒤로 2m')}. 위치의 변화는 $2 + (-2) = 0$.`;
}

// 구간 가법성
const bump = x => 1 + 0.8 * Math.sin(x) + 0.1 * x;
function addDraw(g, s) {
  const b = s.points.b.x;
  g.fillBetween(bump, () => 0, 0.5, b, COL.area);
  g.fillBetween(bump, () => 0, b, 5, PAL.violetSoft);
  g.fn(bump, COL.f, 2.5);
  g.vline(b, COL.gray, 1.5);
  const I = (lo, hi) => riemann(bump, lo, hi, 400, 0.5);
  return `${c(COL.tan, `$\\int_{0.5}^{b} f = ${fmt(I(0.5, b), 3)}$`)} + ${c(COL.sec, `$\\int_{b}^{5} f = ${fmt(I(b, 5), 3)}$`)}<br>= $\\int_{0.5}^{5} f = ${fmt(I(0.5, 5), 3)}$ <span class="muted">(b와 상관없이 일정)</span>`;
}

// 대칭
const SYM = { odd: { f: x => x ** 3 / 2, tex: '\\tfrac12 x^3', ko: '홀함수' }, even: { f: x => 2 - x * x / 2, tex: '2 - \\tfrac12x^2', ko: '짝함수' } };
function symDraw(g, s) {
  const F = SYM[s.which];
  g.fillUnder(F.f, -2, 2); g.fn(F.f, COL.f, 2.5);
  const I = riemann(F.f, -2, 2, 400, 0.5), H = riemann(F.f, 0, 2, 400, 0.5);
  return `$f(x) = ${F.tex}$ (${F.ko})<br>$\\int_0^2 f = ${fmt(H, 3)}$, &nbsp;$\\int_{-2}^2 f = ${fmt(I, 3)}$`;
}

// 비교: e^{-x²}
const gauss = x => Math.exp(-x * x);
function cmpDraw(g) {
  g.rect(0, 0, 1, 1, PAL.inkSoft, COL.gray);
  g.fillBetween(gauss, () => 0, 0, 1, COL.area);
  g.rect(0, 0, 1, gauss(1), PAL.orangeSoft, COL.df);
  g.fn(gauss, COL.f, 2.5);
  return `${c(COL.df, `아래 직사각형 $= e^{-1} \\approx ${fmt(gauss(1), 3)}$`)} $\\le$ ${c(COL.tan, `넓이 $\\approx ${fmt(riemann(gauss, 0, 1, 1000, 0.5), 4)}$`)} $\\le$ 위 직사각형 $= 1$`;
}

const line = x => x - 1;
function exDraw(g) { g.fillUnder(line, -1, 3); g.fn(line, COL.f, 2.5); return `${c(COL.df, '아래 삼각형 −2')}, ${c(COL.tan, '위 삼각형 +2')}`; }

// ---------- 연습 문제 ----------
const WHY = [
  ['$x$축 아래에 있는 부분이 정적분에서 음수로 셈해지는 이유는?',
    '리만 합의 각 항 $f(x_i^*)\\Delta x$ 에서 높이 $f(x_i^*)$ 가 음수이기 때문',
    ['넓이를 구할 때는 항상 위쪽에서 아래쪽을 빼기로 약속했기 때문', '$\\Delta x$ 가 음수가 되기 때문', '아래쪽 넓이가 위쪽보다 항상 작기 때문'],
    '정적분은 리만 합의 극한이고, 리만 합은 "높이 × 폭"의 합입니다. 폭 $\\Delta x$ 는 양수인데 높이가 음수이면 그 항이 음수가 되어 합에서 빠집니다. 따로 정한 약속이 아니라 정의에서 저절로 나오는 결과입니다.'],
  ['$\\int_b^a f(x)\\,dx = -\\int_a^b f(x)\\,dx$ 인 이유는?',
    '$b$ 에서 $a$ 로 가면 폭 $\\Delta x = \\frac{a - b}{n}$ 가 음수가 되어 모든 항의 부호가 바뀌기 때문',
    ['넓이는 방향과 상관없으므로 사실은 같고, 부호는 관례일 뿐이기 때문', '$f$ 의 그래프가 뒤집히기 때문', '위끝이 아래끝보다 작으면 적분이 정의되지 않기 때문'],
    '리만 합의 정의 $\\Delta x = \\frac{(\\text{위끝}) - (\\text{아래끝})}{n}$ 을 그대로 쓰면, 끝을 바꿨을 때 $\\Delta x$ 의 부호만 바뀌고 표본점은 같은 것들입니다. 그래서 합 전체의 부호가 바뀝니다.'],
  ['홀함수($f(-x) = -f(x)$)이면 $\\int_{-a}^{a} f(x)\\,dx = 0$ 인 이유는?',
    '원점 대칭이라 왼쪽 영역은 오른쪽 영역을 좌우로, 또 $x$축에 대해 뒤집은 것이고, 두 부호 있는 넓이가 상쇄되기 때문',
    ['홀함수는 $x = 0$ 에서 0이기 때문', '홀함수의 그래프는 항상 $x$축 아래에 있기 때문', '구간의 길이가 0이기 때문'],
    '$x$ 에서의 높이 $f(x)$ 와 $-x$ 에서의 높이 $-f(x)$ 는 크기가 같고 부호가 반대입니다. 리만 합의 항들이 짝지어 지워지므로 극한도 0입니다.'],
  ['$\\int_a^b \\big(f(x) + g(x)\\big)dx = \\int_a^b f(x)\\,dx + \\int_a^b g(x)\\,dx$ 가 성립하는 이유는?',
    '리만 합에서 $\\sum (f + g)\\Delta x = \\sum f\\Delta x + \\sum g\\Delta x$ 이고, 극한도 합으로 나뉘기 때문',
    ['두 함수의 그래프가 만나지 않기 때문', '$f$ 와 $g$ 가 모두 양수일 때만 성립하는 성질이기 때문', '적분 기호는 곱셈처럼 분배되기 때문'],
    '유한 합에서는 항을 마음대로 다시 묶을 수 있고, 수렴하는 두 수열의 합의 극한은 극한의 합입니다. 정적분의 성질은 모두 리만 합의 성질을 극한으로 옮긴 것입니다.'],
];

const generators = [
  rng => { // 일차함수의 정적분 = 사다리꼴/삼각형의 부호 있는 넓이
    const m = nonzero(rng, -2, 2), cc = nonzero(rng, -3, 3), a = randInt(rng, -2, 1), b = a + randInt(rng, 1, 4);
    const N = m * (b * b - a * a) + 2 * cc * (b - a); // 정답 = N/2
    const I = N / 2;
    return {
      kind: 'numeric', answer: I, expected: fracStr(N, 2), check: near(I),
      prompt: `$\\displaystyle\\int_{${a}}^{${b}} \\left(${m === 1 ? '' : m === -1 ? '-' : m}x ${cc < 0 ? '-' : '+'} ${Math.abs(cc)}\\right)dx$ 를 그래프의 (부호 있는) 넓이로 구하세요. <span class="muted">(분수 가능)</span>`,
      hints: ['직선 아래 영역은 사다리꼴(또는 삼각형 두 개)입니다. $x$축 아래 부분은 음수로 셉니다.', `값 = $\\frac{${b} - (${a})}{2}\\,\\big(f(${a}) + f(${b})\\big)$ (사다리꼴 공식은 부호가 있어도 그대로 성립합니다)`],
      solution: `$f(${a}) = ${m * a + cc}$, $f(${b}) = ${m * b + cc}$. 부호 있는 넓이 $= \\frac{${b - a}}{2}(${m * a + cc} + ${P(m * b + cc)}) = ${fracTex(N, 2)}$`,
    };
  },
  rng => { // 구간 합치기·뒤집기·상수배
    const A = nonzero(rng, -6, 6), B = nonzero(rng, -6, 6), k = pick(rng, [2, 3, -1, -2]);
    const v = randInt(rng, 0, 2);
    const q = [
      { tex: `\\int_0^5 ${k === -1 ? '-' : k}f(x)\\,dx`, ans: k * (A + B), sol: `$${k}\\left(\\int_0^3 f + \\int_3^5 f\\right) = ${k}(${A} + ${P(B)}) = ${k * (A + B)}$` },
      { tex: '\\int_5^0 f(x)\\,dx', ans: -(A + B), sol: `$\\int_5^0 f = -\\int_0^5 f = -(${A} + ${P(B)}) = ${-(A + B)}$` },
      { tex: `\\int_3^5 \\big(f(x) + ${Math.abs(k)}\\big)dx`, ans: B + 2 * Math.abs(k), sol: `$\\int_3^5 f + \\int_3^5 ${Math.abs(k)}\\,dx = ${B} + ${Math.abs(k)}\\cdot 2 = ${B + 2 * Math.abs(k)}$` },
    ][v];
    return {
      kind: 'numeric', answer: q.ans, expected: String(q.ans),
      prompt: `$\\int_0^3 f(x)\\,dx = ${A}$, $\\int_3^5 f(x)\\,dx = ${B}$ 일 때 $\\displaystyle ${q.tex}$ 는?`,
      hints: ['구간을 이어 붙이면 적분이 더해집니다: $\\int_a^b + \\int_b^c = \\int_a^c$.', '위끝과 아래끝을 바꾸면 부호가 바뀌고, 상수배와 합은 밖으로 나옵니다.'],
      solution: q.sol,
    };
  },
  rng => { // 대칭성: 홀함수/짝함수
    const K = nonzero(rng, -5, 5), a = randInt(rng, 1, 4), even = rng() < 0.5;
    const vals = shuffle(rng, [0, K, 2 * K, -2 * K]);
    const ans = String(vals.indexOf(even ? 2 * K : 0));
    return {
      kind: 'choice', choices: vals.map(v => `$${v}$`), answer: ans, expected: ans,
      prompt: `연속함수 $f$ 가 모든 $x$ 에서 $f(-x) = ${even ? '' : '-'}f(x)$ 를 만족하고 $\\int_0^{${a}} f(x)\\,dx = ${K}$ 이다. $\\displaystyle\\int_{-${a}}^{${a}} f(x)\\,dx$ 는?`,
      hints: [`$f(-x) = ${even ? '' : '-'}f(x)$ 이면 그래프는 ${even ? '$y$축' : '원점'}에 대해 대칭입니다.`, '짝함수는 양쪽 넓이가 같고, 홀함수는 왼쪽 넓이의 부호가 오른쪽과 반대입니다.'],
      solution: even ? `짝함수(예: $x^2$, $\\cos x$)이므로 $\\int_{-${a}}^{${a}} f = 2\\int_0^{${a}} f = ${2 * K}$.` : `홀함수(예: $x^3$, $\\sin x$)이므로 왼쪽과 오른쪽 넓이가 서로 상쇄되어 $0$.`,
    };
  },
  rng => { // 위끝을 끌어서 넓이 맞추기: ∫_0^b 2x dx = b²
    const b0 = pick(rng, [1, 1.5, 2, 2.5, 3]), T = b0 * b0;
    return {
      kind: 'manipulate',
      prompt: `${c(COL.sec, '보라색 점')}(위끝 $b$)을 끌어 $\\displaystyle\\int_0^b 2x\\,dx = ${T}$ 가 되게 하세요.`,
      mount: el => createGraph(el, { width: 380, height: 280, x: [-0.5, 3.6], y: [-0.5, 7.5],
        points: [{ id: 'b', x: 0.5, on: () => 0, color: COL.sec, draggable: true, min: 0, max: 3.5, snap: 0.25, label: 'b' }],
        draw: (g, s) => { const b = s.points.b.x; g.fillUnder(x => 2 * x, 0, b); g.fn(x => 2 * x, COL.f, 2.5); return `넓이 = <b>${fmt(b * b, 4)}</b>`; } }),
      check: api => Math.abs(api.get().b ** 2 - T) < 1e-6,
      expected: { get: () => ({ b: b0 }) },
      hints: ['$y = 2x$ 아래 $[0, b]$ 영역은 밑변 $b$, 높이 $2b$ 인 삼각형입니다.', `넓이 $= \\frac12 \\cdot b \\cdot 2b = b^2 = ${T}$`],
      solution: `$b^2 = ${T}$ 이므로 $b = ${b0}$.`,
    };
  },
  rng => { // 여러 단계: 성질을 조합해 계산
    const A = nonzero(rng, -6, 6), B = nonzero(rng, -6, 6), k = pick(rng, [2, 3, -2]), m = randInt(rng, 1, 4);
    // ∫_0^4 f = A, ∫_0^7 f = B → ∫_4^7 f = B − A → ∫_7^4 (k f + m) dx = −(k(B − A) + 3m)
    const mid = B - A, ans = -(k * mid + 3 * m);
    return {
      kind: 'numeric', answer: ans, expected: String(ans),
      prompt: `$\\displaystyle\\int_0^4 f(x)\\,dx = ${A}$, $\\displaystyle\\int_0^7 f(x)\\,dx = ${B}$ 일 때 $\\displaystyle\\int_7^4 \\big(${k}f(x) + ${m}\\big)\\,dx$ 는?`,
      hints: [
        `1단계: 구간 가법성으로 $\\int_4^7 f = \\int_0^7 f - \\int_0^4 f = ${B} - ${P(A)} = ${mid}$.`,
        `2단계: 선형성으로 $\\int_4^7 (${k}f + ${m}) = ${k}\\int_4^7 f + \\int_4^7 ${m}\\,dx$. 상수 ${m}의 적분은 높이 ${m}, 폭 3인 직사각형입니다.`,
        '3단계: 끝이 $7 \\to 4$ 로 거꾸로이므로 부호를 바꿉니다.',
      ],
      solution: `$\\int_4^7 (${k}f + ${m})\\,dx = ${k}\\cdot${P(mid)} + ${m}\\cdot 3 = ${k * mid + 3 * m}$, 끝을 뒤집으면 <b>${ans}</b>.`,
    };
  },
  rng => { // "왜?" 개념 문제
    const [prompt, right, wrongs, why] = pick(rng, WHY);
    const choices = shuffle(rng, [right, ...wrongs]);
    const k = String(choices.indexOf(right));
    return { kind: 'choice', choices, answer: k, expected: k, prompt, hints: ['정적분의 정의 $\\lim \\sum f(x_i^*)\\Delta x$ 에서 각 항이 어떻게 바뀌는지 떠올리세요.'], solution: why };
  },
];

export default {
  id: 'c1u6-02',
  title: '정적분의 정의와 성질',
  skill: 'c1u6.definite-integral',
  cards: [
    { tag: '생각해 보기', title: '뒤로 가면 넓이는 어떻게 셀까',
      html: `<p>속도 그래프 아래 넓이가 간 거리라는 것을 지난 레슨에서 보았습니다. 그런데 속도가 <b>음수</b>이면 물체는 뒤로 갑니다.</p>
        <p>위 그래프는 2초 동안 앞으로 가다가 방향을 바꿔 2초 동안 뒤로 오는 움직임입니다. $x$축 아래로 내려간 삼각형의 넓이는 더해야 할까요, 빼야 할까요? 4초 뒤 물체는 출발점에서 얼마나 떨어져 있을까요?</p>`,
      mount: el => createGraph(el, { x: [-0.3, 4.5], y: [-2.6, 2.6], width: 440, height: 280, draw: velDraw }) },

    { tag: '왜 필요한가', title: '리만 합은 여러 개, 답은 하나',
      html: `<p>지난 레슨에서 $x^2$ 아래 $[0, 2]$ 의 넓이를 여러 리만 합으로 어림했습니다. 규칙과 칸 수에 따라 값이 다 달랐습니다.</p>
        ${ruleTable}
        <p>하지만 $n$ 을 키우면 세 줄 모두 같은 수 $\\frac83 \\approx 2.66667$ 로 모입니다. 어림 방법은 여러 가지여도 <b>극한값은 하나</b>입니다. 이 극한값에 이름과 기호를 붙인 것이 이번 레슨의 ${term('정적분', 'definite integral')}입니다.</p>` },

    { tag: '일반화', title: '정적분의 정의',
      html: `<p>정적분은 "칸을 한없이 잘게 했을 때 리만 합이 모이는 값"입니다. 기호로는 이렇게 씁니다.</p>
        <p class="big-idea">$$\\int_a^b f(x)\\,dx = \\lim_{n\\to\\infty}\\sum_{i=1}^{n} f(x_i^*)\\,\\Delta x$$</p>
        <p>왼쪽의 기호 하나하나가 오른쪽 리만 합의 한 부분에 대응합니다. "다음 단계"를 눌러 하나씩 읽어 봅시다.</p>`,
      steps: [
        '$\\int$ ("인테그럴"): 합을 뜻하는 라틴어 summa의 S를 길게 늘인 글자입니다. 오른쪽의 $\\sum$ 에 대응합니다. 유한 번 더하는 $\\sum$ 이 극한에서 $\\int$ 가 됩니다.',
        `$a$, $b$: ${term('적분 구간', 'interval of integration')}의 아래끝과 위끝. 어디서부터 어디까지 넓이를 모을지 정합니다.`,
        `$f(x)$: ${term('피적분함수', 'integrand')}. 각 칸의 높이 $f(x_i^*)$ 에 대응합니다.`,
        '$dx$: 칸의 폭 $\\Delta x$ 가 한없이 얇아진 모습입니다. "어느 변수 방향으로 자르는가"도 알려 줍니다. 장식이 아니라 높이에 곱해지는 폭입니다.',
        '전체: 높이 × 폭을 $a$ 에서 $b$ 까지 모두 더한 극한. 결과는 함수가 아니라 <b>수 하나</b>입니다. 표본점 $x_i^*$ 를 어떻게 고르든 이 극한이 같은 값으로 존재하면 $f$ 가 $[a, b]$ 에서 <b>적분 가능</b>하다고 합니다. 연속함수는 언제나 적분 가능합니다.',
      ] },

    { tag: '일반화', title: '적분 변수는 이름일 뿐',
      html: `<p>정적분의 값은 수 하나이므로, 안쪽 변수의 이름은 아무 상관이 없습니다.</p>
        <p>$$\\int_0^2 x^2\\,dx = \\int_0^2 t^2\\,dt = \\int_0^2 u^2\\,du = \\frac83$$</p>
        <p>세 식 모두 "$[0, 2]$ 위에서 제곱 함수 아래 넓이"를 말합니다. 그래서 적분 안의 변수를 ${term('더미 변수', 'dummy variable')}라고도 부릅니다. $\\sum_{i=1}^4 i$ 와 $\\sum_{k=1}^4 k$ 가 같은 것과 같은 이치입니다. 이 사실은 다음 레슨에서 위끝 자리에 변수 $x$ 를 넣을 때 중요해집니다.</p>` },

    { tag: '유도', title: '리만 합으로 직접: ∫x dx',
      html: `<p>정의만으로 정적분을 계산할 수 있는지 확인해 봅시다. 가장 쉬운 $\\int_0^b x\\,dx$ 부터 시작합니다. 답은 밑변 $b$, 높이 $b$ 인 삼각형의 넓이 $\\frac{b^2}{2}$ 여야 합니다. 그림은 $b = 2$ 에서 오른쪽 합을 그린 것입니다.</p>`,
      mount: el => createGraph(el, { x: [-0.2, 2.4], y: [-0.2, 2.6], width: 400, height: 280, state: { n: 4 },
        controls: '<label class="row">n <input type="range" min="2" max="40" step="1" data-s="n"> <span data-out="n"></span></label>', draw: linDraw }),
      steps: [
        '<b>1단계.</b> 폭 $\\Delta x = \\frac{b}{n}$, 오른쪽 끝점 $x_i = \\frac{ib}{n}$, 높이도 $f(x_i) = \\frac{ib}{n}$.',
        '<b>2단계.</b> 합: $\\displaystyle\\sum_{i=1}^n \\frac{ib}{n}\\cdot\\frac{b}{n} = \\frac{b^2}{n^2}\\sum_{i=1}^n i$. 상수 $\\frac{b^2}{n^2}$ 은 $i$ 와 상관없으므로 밖으로 나옵니다.',
        '<b>3단계.</b> $1 + 2 + \\cdots + n = \\frac{n(n+1)}{2}$ 이므로 합 $= \\frac{b^2}{n^2}\\cdot\\frac{n(n+1)}{2} = \\frac{b^2}{2}\\left(1 + \\frac1n\\right)$.',
        `<b>4단계.</b> $n \\to \\infty$ 이면 $\\frac1n \\to 0$ 이므로 $$\\int_0^b x\\,dx = \\frac{b^2}{2}.$$ 삼각형 공식과 같습니다. $b = 2$ 이면 $n$ 에 따라 이렇게 다가갑니다. ${linTable}`,
      ] },

    { tag: '유도', title: '리만 합으로 직접: ∫x² dx',
      html: `<p>이번에는 넓이 공식이 없는 $\\int_0^b x^2\\,dx$ 입니다. 같은 네 단계를 밟되, 이번에는 제곱의 합 공식 $1^2 + 2^2 + \\cdots + n^2 = \\frac{n(n+1)(2n+1)}{6}$ 이 필요합니다.</p>`,
      steps: [
        '<b>1단계.</b> 오른쪽 끝점 $x_i = \\frac{ib}{n}$, 높이 $\\left(\\frac{ib}{n}\\right)^2$, 폭 $\\frac{b}{n}$.',
        '<b>2단계.</b> 합: $\\displaystyle\\sum_{i=1}^n \\frac{i^2b^2}{n^2}\\cdot\\frac{b}{n} = \\frac{b^3}{n^3}\\sum_{i=1}^n i^2 = \\frac{b^3}{n^3}\\cdot\\frac{n(n+1)(2n+1)}{6}$.',
        '<b>3단계.</b> 정리: $\\dfrac{b^3}{3}\\cdot\\dfrac{n+1}{n}\\cdot\\dfrac{2n+1}{2n} = \\dfrac{b^3}{3}\\left(1 + \\dfrac1n\\right)\\left(1 + \\dfrac1{2n}\\right)$.',
        `<b>4단계.</b> $n \\to \\infty$ 이면 괄호가 모두 1이 되어 $$\\int_0^b x^2\\,dx = \\frac{b^3}{3}.$$ $b = 1$ 일 때 $n$ 에 따른 값: ${sqTable} $b = 2$ 이면 $\\frac83$, 지난 레슨의 표와 정확히 맞습니다.`,
      ],
      check: { kind: 'numeric', answer: 9, expected: '9',
        prompt: '방금 얻은 공식으로 $\\displaystyle\\int_0^3 x^2\\,dx$ 를 구하세요.',
        hint: '$\\dfrac{b^3}{3}$ 에 $b = 3$ 을 넣으세요.',
        why: '$\\frac{3^3}{3} = 9$. 같은 방법을 $x^3$ 에 쓰려면 세제곱의 합 공식이, $\\sin x$ 에 쓰려면 더 복잡한 합 공식이 필요합니다. 매번 이렇게 할 수는 없으니, 다음 레슨에서 훨씬 빠른 길을 찾습니다.' } },

    { tag: '숫자로 먼저', title: '부호 있는 넓이',
      html: `<p>이제 처음 질문으로 돌아갑니다. 정적분은 리만 합의 극한이고, 리만 합의 각 항은 $f(x_i^*)\\,\\Delta x$ 입니다. 폭 $\\Delta x$ 는 양수이지만 높이 $f(x_i^*)$ 가 음수이면 그 항은 <b>음수</b>입니다.</p>
        <p>그래서 정적분은 $x$축 위 영역은 더하고 아래 영역은 빼는 ${term('부호 있는 넓이', 'signed area')}가 됩니다. 따로 정한 약속이 아니라 정의에서 저절로 나오는 결과입니다. 처음 그림의 속도 $v(t) = 2 - t$ 라면</p>
        <p>$$\\int_0^4 (2 - t)\\,dt = (+2) + (-2) = 0$$</p>
        <p>으로, 4초 뒤 물체는 출발점에 돌아와 있습니다. 실제로 움직인 총거리(4m)가 궁금하면 $|v(t)|$ 를 적분해야 합니다.</p>` },

    { tag: '직접 해 보기', title: '위아래 넓이 상쇄시켜 보기',
      html: `<p>${c(COL.sec, '보라색 점')} $a$ 와 ${c(COL.tan, '파란 점')} $b$ 를 끌어 보세요. ${c(COL.tan, '파랗게 칠한 영역')}은 $+$, ${c(COL.df, '주황으로 칠한 영역')}은 $-$ 로 셉니다.</p>
        <p>$b$ 를 $a$ 보다 왼쪽으로 넘기면 어떻게 되는지, 적분값이 0이 되는 구간이 있는지 찾아보세요.</p>`,
      mount: el => createGraph(el, { x: [-3.2, 3.2], y: [-3, 3], width: 520, height: 300,
        points: [{ id: 'a', x: -1.5, on: () => 0, color: COL.sec, draggable: true, label: 'a' }, { id: 'b', x: 2.5, on: () => 0, color: COL.tan, draggable: true, label: 'b' }],
        draw: signedDraw }) },

    { tag: '직접 해 보기', title: '대칭인 구간에서는 상쇄된다',
      html: `<p>앞 카드의 곡선은 $f(x) = 0.3x^3 - 1.2x$ 로, 원점에 대해 대칭입니다. $a$ 와 $b$ 를 원점에서 같은 거리에 두면 위아래 넓이가 어떻게 되는지 생각해 보세요.</p>`,
      check: { kind: 'numeric', answer: 0, expected: '0',
        prompt: '$a = -2$, $b = 2$ 로 두면 $\\displaystyle\\int_{-2}^{2} (0.3x^3 - 1.2x)\\,dx$ 는 얼마일까요?',
        hint: '$x$ 와 $-x$ 에서의 높이를 비교해 보세요. 왼쪽 영역과 오른쪽 영역은 어떤 관계인가요?',
        why: '$f(-x) = -f(x)$ 라서 왼쪽 영역은 오른쪽 영역을 좌우로, 또 $x$축에 대해 뒤집은 모양입니다. 위쪽 넓이와 아래쪽 넓이가 같아 부호 있는 넓이는 0입니다. 넓이의 총량은 0이 아닙니다.' } },

    { tag: '일반화', title: '성질 1: 선형성',
      html: `<p>정적분의 성질은 모두 "리만 합에서 당연한 것"을 극한으로 옮긴 것입니다. 첫째, 상수배와 합은 밖으로 나옵니다.</p>
        <p class="big-idea">$$\\int_a^b \\big(c\\,f(x) + g(x)\\big)dx = c\\int_a^b f(x)\\,dx + \\int_a^b g(x)\\,dx$$</p>
        <p>이유: 리만 합에서 $\\sum \\big(c f(x_i^*) + g(x_i^*)\\big)\\Delta x = c\\sum f(x_i^*)\\Delta x + \\sum g(x_i^*)\\Delta x$ 는 덧셈과 곱셈의 분배법칙일 뿐이고, 극한도 상수배와 합을 그대로 보존합니다.</p>
        <p>예: $\\int_0^2 (3x^2 + 1)\\,dx = 3\\cdot\\frac83 + 2 = 10$. 상수 1의 적분은 높이 1, 폭 2인 직사각형이라 2입니다.</p>` },

    { tag: '일반화', title: '성질 2: 구간 잇기',
      html: `<p>둘째, 구간을 이어 붙이면 적분도 더해집니다. ${c(COL.gray, '회색 세로선')} $b$ 를 끌어 보세요. 두 조각의 값은 바뀌지만 합은 그대로입니다.</p>
        <p class="big-idea">$$\\int_a^b f(x)\\,dx + \\int_b^c f(x)\\,dx = \\int_a^c f(x)\\,dx$$</p>`,
      mount: el => createGraph(el, { x: [-0.2, 5.4], y: [-0.4, 2.6], width: 460, height: 260,
        points: [{ id: 'b', x: 2.5, on: () => 0, color: COL.gray, draggable: true, min: 0.6, max: 4.9, label: 'b' }],
        draw: addDraw }) },

    { tag: '일반화', title: '성질 2: 방향을 뒤집으면',
      html: `<p>셋째, 방향을 뒤집으면 부호가 바뀝니다. $b$ 에서 $a$ 로 거꾸로 가면 폭 $\\Delta x = \\frac{a - b}{n}$ 이 음수가 되므로 $\\int_b^a f\\,dx = -\\int_a^b f\\,dx$ 입니다. 특히 위끝과 아래끝이 같으면 $\\int_a^a f\\,dx = 0$ 입니다.</p>`,
      check: { kind: 'numeric', answer: -3, expected: '-3',
        prompt: '$\\int_0^3 f(x)\\,dx = 4$, $\\int_3^5 f(x)\\,dx = -1$ 일 때 $\\displaystyle\\int_5^0 f(x)\\,dx$ 는?',
        hint: '먼저 $\\int_0^5 f$ 를 구간 잇기로 구한 뒤, 방향을 뒤집으세요.',
        why: '$\\int_0^5 f = 4 + (-1) = 3$ 이고, 끝을 뒤집으면 $\\int_5^0 f = -3$ 입니다.' } },

    { tag: '일반화', title: '성질 3: 대칭',
      html: `<p>넷째, 그래프의 대칭을 쓰면 계산이 반으로 줄거나 아예 필요 없어집니다.</p>
        <p><b>짝함수</b>($f(-x) = f(x)$, $y$축 대칭)이면 왼쪽과 오른쪽 넓이가 같으므로 $\\int_{-a}^a f\\,dx = 2\\int_0^a f\\,dx$ 입니다. <b>홀함수</b>($f(-x) = -f(x)$, 원점 대칭)이면 왼쪽이 오른쪽을 뒤집은 것이라 $\\int_{-a}^a f\\,dx = 0$ 입니다. 아래에서 두 경우를 바꿔 보세요.</p>`,
      mount: el => createGraph(el, { x: [-2.6, 2.6], y: [-4.4, 4.4], width: 420, height: 280, state: { which: 'odd' },
        controls: '<label class="row">함수 <select data-s="which"><option value="odd">홀함수</option><option value="even">짝함수</option></select></label>',
        draw: symDraw }) },

    { tag: '일반화', title: '성질 4: 크기 비교',
      html: `<p>다섯째, $a \\lt b$ 일 때 구간 전체에서 $f(x) \\le g(x)$ 이면 $\\int_a^b f\\,dx \\le \\int_a^b g\\,dx$ 입니다. 폭 $\\Delta x$ 가 양수라서 리만 합의 항마다 부등식이 성립하기 때문입니다.</p>
        <p>이것을 쓰면 계산할 수 없는 적분도 범위를 잡을 수 있습니다. $[a, b]$ 에서 $m \\le f(x) \\le M$ 이면 $m(b - a) \\le \\int_a^b f\\,dx \\le M(b - a)$ 입니다. 예를 들어 $e^{-x^2}$ 의 적분은 기본 함수로 계산되지 않지만, $[0, 1]$ 에서 $e^{-1} \\le e^{-x^2} \\le 1$ 이므로 그 넓이는 $0.368$ 과 $1$ 사이입니다.</p>`,
      mount: el => createGraph(el, { x: [-0.2, 1.4], y: [-0.1, 1.2], width: 400, height: 260, draw: cmpDraw }) },

    { tag: '흔한 오해', title: '넓이와 정적분에 대한 오해',
      html: `<div class="note warn"><b>오해 1. "정적분은 곡선 아래 넓이다"</b>
          $f \\ge 0$ 일 때만 그렇습니다. 일반적으로는 부호 있는 넓이이고, 음수나 0이 될 수 있습니다. 넓이의 총량이 필요하면 $\\int_a^b |f(x)|\\,dx$ 를 구해야 합니다.</div>
        <div class="note warn"><b>오해 2. "$dx$ 는 '여기서 끝'을 표시하는 장식이다"</b>
          $dx$ 는 리만 합의 폭 $\\Delta x$ 에서 왔습니다. 높이에 곱해지는 폭이고, 어느 변수로 적분하는지도 알려 줍니다. 치환적분 레슨에서 $dx$ 가 계산에 직접 참여하는 것을 보게 됩니다.</div>` },

    { tag: '흔한 오해', title: '성질에 대한 오해',
      html: `<div class="note warn"><b>오해 3. "위끝이 아래끝보다 작으면 정적분은 정의되지 않는다"</b>
          정의됩니다. 폭이 음수가 되어 부호가 바뀔 뿐입니다: $\\int_5^0 f = -\\int_0^5 f$.</div>
        <div class="note warn"><b>오해 4. "곱의 적분은 적분의 곱이다"</b>
          합은 나눌 수 있지만 곱은 안 됩니다. $\\int_0^1 x\\cdot x\\,dx = \\frac13$ 인데 $\\int_0^1 x\\,dx \\cdot \\int_0^1 x\\,dx = \\frac12\\cdot\\frac12 = \\frac14$ 입니다. 리만 합에서도 $\\sum a_ib_i \\ne \\sum a_i \\sum b_i$ 입니다.</div>` },

    { tag: '풀이 예제', title: '넓이로 정적분 계산하기',
      html: '<p>문제: $\\displaystyle\\int_{-1}^{3} (x - 1)\\,dx$ 를 그래프의 넓이로 구하라. 실제로 색칠된 넓이의 총량과도 비교하라.</p>',
      mount: el => createGraph(el, { x: [-1.5, 3.5], y: [-2.5, 2.5], width: 400, height: 260, draw: exDraw }),
      steps: [
        '$y = x - 1$ 은 $x = 1$ 에서 $x$축을 지납니다. 구간 가법성으로 $[-1, 1]$ 과 $[1, 3]$ 으로 나눕니다.',
        '$[-1, 1]$: 밑변 2, 높이 2인 삼각형이 $x$축 <b>아래</b>에 있으므로 $-\\frac12\\cdot2\\cdot2 = -2$.',
        '$[1, 3]$: 밑변 2, 높이 2인 삼각형이 $x$축 <b>위</b>에 있으므로 $+2$.',
        '정적분 $= -2 + 2 = 0$. 반면 넓이의 총량은 $2 + 2 = 4$ 입니다. 둘을 구별하는 것이 이번 레슨의 핵심입니다.',
      ] },

    { tag: '풀이 예제', title: '성질만으로 계산하기',
      html: '<p>문제: $\\int_0^3 f(x)\\,dx = 5$, $\\int_0^5 f(x)\\,dx = 2$ 일 때 $\\displaystyle\\int_3^5 \\big(2f(x) + 1\\big)\\,dx$ 를 구하라. $f$ 의 식은 몰라도 됩니다.</p>',
      steps: [
        '구간 잇기: $\\int_0^3 f + \\int_3^5 f = \\int_0^5 f$ 이므로 $\\int_3^5 f = 2 - 5 = -3$.',
        '선형성: $\\int_3^5 (2f + 1)\\,dx = 2\\int_3^5 f\\,dx + \\int_3^5 1\\,dx$.',
        '상수 1의 적분은 높이 1, 폭 $5 - 3 = 2$ 인 직사각형이므로 2.',
        '답: $2\\cdot(-3) + 2 = -4$. 성질을 쓰면 함수식 없이도 값을 조립할 수 있습니다.',
      ] },

    { tag: 'AI 연결', title: '적분은 연속적인 합',
      html: `<p>확률·기댓값·정규화 상수가 모두 정적분입니다. 연속 분포의 기댓값 $\\mathbb E[g(X)] = \\int g(x)p(x)\\,dx$ 는 "모든 $x$ 에 대해, 확률밀도 $p(x)$ 를 가중치로 한 $g(x)$ 의 합"입니다. 확률밀도 전체의 적분은 1이어야 합니다.</p>
        <p>선형성 $\\int (cf + g) = c\\int f + \\int g$ 덕분에 손실의 기댓값을 항별로 나누어 계산하고 미분할 수 있습니다. 미니배치 평균의 기울기가 전체 기울기의 좋은 추정이 되는 이유도 이 선형성에 있습니다.</p>` },
  ],
  extras: [
    { kind: 'rigor', title: '리만 적분 가능성',
      html: `<p>$[a, b]$ 의 분할 $P: a = x_0 < x_1 < \\dots < x_n = b$ 와 각 칸의 표본점 $x_i^*$ 에 대해 리만 합 $S(P) = \\sum f(x_i^*)\\Delta x_i$ 를 생각합니다. 가장 넓은 칸의 폭 $\\|P\\|$ 가 0으로 갈 때 <b>표본점을 어떻게 고르든</b> $S(P)$ 가 같은 값 $I$ 로 수렴하면 $f$ 는 리만 적분 가능하고 $\\int_a^b f = I$ 입니다. (본문의 등분 분할은 이 정의의 특수한 경우입니다.)</p>
        <p>엄밀하게: $\\forall\\varepsilon > 0\\ \\exists\\delta > 0:\\ \\|P\\| < \\delta \\Rightarrow |S(P) - I| < \\varepsilon$.</p>
        <p><b>정리.</b> 닫힌 구간에서 연속인 함수(그리고 불연속점이 유한 개인 유계함수)는 적분 가능하다. 반례: 유리수에서 1, 무리수에서 0인 디리클레 함수는 어느 칸에나 두 값이 다 있어 위·아래 합이 1과 0으로 갈라지므로 리만 적분이 안 됩니다.</p>` },
  ],
  practice: { count: 7, generators },
};
