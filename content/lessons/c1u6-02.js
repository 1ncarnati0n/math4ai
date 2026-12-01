// C1-U6 적분 · 레슨 2: 정적분의 정의와 성질 (부호 있는 넓이)
import { createGraph, COL, fmt } from '../../js/viz/graph.js';
import { randInt, nonzero, pick, shuffle } from '../../js/practice/engine.js';
import { terms } from '../../js/core/term.js';

const term = terms();
const num = s => { const t = String(s).trim(); return t.includes('/') ? t.split('/').reduce((a, b) => +a / +b) : parseFloat(t); };
const near = (v, tol = 1e-6) => s => Math.abs(num(s) - v) <= tol;
const P = v => (v < 0 ? `(${v})` : String(v)); // 음수는 괄호로
const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
/** n/d 를 기약분수 문자열로 */
const fracStr = (n, d) => { const k = gcd(n, d) * Math.sign(d); return d / k === 1 ? String(n / k) : `${n / k}/${d / k}`; };
const fracTex = (n, d) => { const k = gcd(n, d) * Math.sign(d), N = n / k, D = d / k; return D === 1 ? String(N) : `${N < 0 ? '-' : ''}\\frac{${Math.abs(N)}}{${D}}`; };

// 탐험: f(x) = 0.3x³ - 1.2x, 부호 있는 넓이
const f = x => 0.3 * x ** 3 - 1.2 * x;
const Fa = x => 0.075 * x ** 4 - 0.6 * x * x;
// 양수 부분/음수 부분 넓이를 수치로 (심프슨)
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
    <span style="color:${COL.f}">위쪽 넓이 = ${fmt(pos, 3)}</span><br><span style="color:${COL.df}">아래쪽 넓이 = ${fmt(neg, 3)}</span><br>
    $\\int_a^b f\\,dx =$ <b>${fmt(I, 3)}</b>${a > b ? '<br><span class="muted">$a > b$: 방향이 뒤집혀 부호가 바뀝니다.</span>' : ''}`;
}

const generators = [
  rng => { // 일차함수의 정적분 = 사다리꼴/삼각형의 부호 있는 넓이
    const m = nonzero(rng, -2, 2), c = nonzero(rng, -3, 3), a = randInt(rng, -2, 1), b = a + randInt(rng, 1, 4);
    const N = m * (b * b - a * a) + 2 * c * (b - a); // 정답 = N/2
    const I = N / 2;
    return {
      kind: 'numeric', answer: I, expected: fracStr(N, 2), check: near(I),
      prompt: `$\\displaystyle\\int_{${a}}^{${b}} \\left(${m === 1 ? '' : m === -1 ? '-' : m}x ${c < 0 ? '-' : '+'} ${Math.abs(c)}\\right)dx$ 를 그래프의 (부호 있는) 넓이로 구하세요. <span class="muted">(분수 가능)</span>`,
      hints: ['직선 아래 영역은 사다리꼴(또는 삼각형 두 개)입니다. $x$축 아래 부분은 음수로 셉니다.', `값 = $\\frac{${b} - (${a})}{2}\\,\\big(f(${a}) + f(${b})\\big)$ (사다리꼴 공식은 부호가 있어도 그대로 성립합니다)`],
      solution: `$f(${a}) = ${m * a + c}$, $f(${b}) = ${m * b + c}$. 부호 있는 넓이 $= \\frac{${b - a}}{2}(${m * a + c} + ${P(m * b + c)}) = ${fracTex(N, 2)}$`,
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
      prompt: `보라 점(위끝 $b$)을 끌어 $\\displaystyle\\int_0^b 2x\\,dx = ${T}$ 가 되게 하세요.`,
      mount: el => createGraph(el, { width: 380, height: 280, x: [-0.5, 3.6], y: [-0.5, 7.5],
        points: [{ id: 'b', x: 0.5, on: () => 0, color: COL.sec, draggable: true, min: 0, max: 3.5, snap: 0.25, label: 'b' }],
        draw: (g, s) => { const b = s.points.b.x; g.fillUnder(x => 2 * x, 0, b); g.fn(x => 2 * x, COL.f, 2.5); return `넓이 = <b>${fmt(b * b, 4)}</b>`; } }),
      check: api => Math.abs(api.get().b ** 2 - T) < 1e-6,
      expected: { get: () => ({ b: b0 }) },
      hints: ['$y = 2x$ 아래 $[0, b]$ 영역은 밑변 $b$, 높이 $2b$ 인 삼각형입니다.', `넓이 $= \\frac12 \\cdot b \\cdot 2b = b^2 = ${T}$`],
      solution: `$b^2 = ${T}$ 이므로 $b = ${b0}$.`,
    };
  },
];

export default {
  id: 'c1u6-02',
  title: '정적분의 정의와 성질',
  skill: 'c1u6.definite-integral',
  sections: [
    { kind: 'hook', title: '먼저 예측해 보기',
      html: `<p>속도가 음수이면 물체는 뒤로 갑니다. 그렇다면 "속도 그래프 아래 넓이 = 이동한 양"이라고 할 때, <b>$x$축 아래로 내려간 부분의 넓이</b>는 더해야 할까요, 빼야 할까요? $\\int_{-2}^{2} x^3\\,dx$ 는 얼마일 것 같나요?</p>` },
    { kind: 'explore', title: '부호 있는 넓이',
      html: `<p>보라 점 $a$ 와 파랑 점 $b$ 를 끌어 보세요. 파란 영역은 $+$, 주황 영역은 $-$ 로 셉니다. $b$ 를 $a$ 보다 왼쪽으로 넘기면 어떻게 되나요? 적분값이 0이 되는 구간을 찾아보세요.</p>`,
      mount: el => createGraph(el, { x: [-3.2, 3.2], y: [-3, 3],
        points: [{ id: 'a', x: -1.5, on: () => 0, color: COL.sec, draggable: true, label: 'a' }, { id: 'b', x: 2.5, on: () => 0, color: COL.tan, draggable: true, label: 'b' }],
        draw: signedDraw }) },
    { kind: 'explain', title: '핵심 아이디어',
      html: `<p class="big-idea">${term('정적분', 'definite integral')} $\\int_a^b f(x)\\,dx$ 는 리만 합의 극한, 즉 $x$축 위는 더하고 아래는 빼는 <b>부호 있는 넓이</b>이다.</p>
        $$\\int_a^b f(x)\\,dx = \\lim_{n\\to\\infty}\\sum_{i=1}^{n} f(x_i^*)\\,\\Delta x$$
        <p>$\\int$ 는 합(Sum)의 S를 늘인 기호, $dx$ 는 무한히 얇아진 폭 $\\Delta x$ 입니다. $a$ 와 $b$ 는 ${term('적분 구간', 'interval of integration')}의 끝, $f$ 는 ${term('피적분함수', 'integrand')}입니다.</p>
        <ul><li><b>선형성</b>: $\\int_a^b (cf + g) = c\\int_a^b f + \\int_a^b g$</li>
        <li><b>구간 가법성</b>: $\\int_a^b f + \\int_b^c f = \\int_a^c f$</li>
        <li><b>방향</b>: $\\int_b^a f = -\\int_a^b f$, 그래서 $\\int_a^a f = 0$</li>
        <li><b>대칭</b>: 짝함수면 $\\int_{-a}^a f = 2\\int_0^a f$, 홀함수면 $\\int_{-a}^a f = 0$</li>
        <li><b>비교</b>: $[a, b]$ 에서 $f \\le g$ 이면 $\\int_a^b f \\le \\int_a^b g$</li></ul>` },
    { kind: 'example', title: '풀이 예제',
      steps: [
        '문제: $\\displaystyle\\int_{-1}^{3} (x - 1)\\,dx$ 를 넓이로 구하라.',
        '$y = x - 1$ 은 $x = 1$ 에서 $x$축을 지납니다. 구간을 $[-1, 1]$ 과 $[1, 3]$ 으로 나눕니다.',
        '$[-1, 1]$: 밑변 2, 높이 2 인 삼각형이 $x$축 <b>아래</b> → $-2$.',
        '$[1, 3]$: 밑변 2, 높이 2 인 삼각형이 $x$축 <b>위</b> → $+2$.',
        '합하면 $-2 + 2 = 0$. 넓이의 총량은 4이지만 정적분(부호 있는 넓이)은 0입니다.',
      ] },
    { kind: 'ai', level: 'link', title: 'AI 연결: 적분은 연속적인 합',
      html: `<ul><li>확률·기댓값·정규화 상수가 모두 정적분입니다. 예를 들어 연속 분포의 기댓값 $\\mathbb E[g(X)] = \\int g(x)p(x)\\,dx$ 는 "모든 $x$ 에 대한 가중 합"입니다.</li>
        <li>선형성 $\\int (cf + g) = c\\int f + \\int g$ 덕분에 손실의 기댓값을 항별로 나누어 계산·미분할 수 있습니다. 미니배치 평균의 기울기가 전체 기울기의 추정이 되는 이유도 이 선형성입니다.</li></ul>` },
    { kind: 'rigor', title: '리만 적분 가능성',
      html: `<p>$[a, b]$ 의 분할 $P: a = x_0 < x_1 < \\dots < x_n = b$ 와 각 칸의 표본점 $x_i^*$ 에 대해 리만 합 $S(P) = \\sum f(x_i^*)\\Delta x_i$ 를 생각합니다. 가장 넓은 칸의 폭 $\\|P\\|$ 가 0으로 갈 때 <b>표본점을 어떻게 고르든</b> $S(P)$ 가 같은 값 $I$ 로 수렴하면 $f$ 는 리만 적분 가능하고 $\\int_a^b f = I$ 입니다.</p>
        <p>엄밀하게: $\\forall\\varepsilon > 0\\ \\exists\\delta > 0:\\ \\|P\\| < \\delta \\Rightarrow |S(P) - I| < \\varepsilon$.</p>
        <p><b>정리.</b> 닫힌 구간에서 연속인 함수(그리고 불연속점이 유한 개인 유계함수)는 적분 가능하다. 반례: 유리수에서 1, 무리수에서 0인 디리클레 함수는 어느 칸에나 두 값이 다 있어 위·아래 합이 1과 0으로 갈라지므로 리만 적분이 안 됩니다.</p>` },
  ],
  practice: { count: 6, generators },
};
