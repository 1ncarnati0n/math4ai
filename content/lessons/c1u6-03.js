// C1-U6 적분 · 레슨 3: 미적분의 기본정리 (누적 함수 A(x)의 기울기 = f(x))
import { createGraph, COL, fmt } from '../../js/viz/graph.js';
import { randInt, nonzero, pick, shuffle } from '../../js/practice/engine.js';
import { terms } from '../../js/core/term.js';

const term = terms();
const num = s => { const t = String(s).trim(); return t.includes('/') ? t.split('/').reduce((a, b) => +a / +b) : parseFloat(t); };
const near = (v, tol = 1e-6) => s => Math.abs(num(s) - v) <= tol;
const P = v => (v < 0 ? `(${v})` : String(v));
const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
const fracStr = (n, d) => { const k = gcd(n, d) * Math.sign(d); return d / k === 1 ? String(n / k) : `${n / k}/${d / k}`; };
const fracTex = (n, d) => { const k = gcd(n, d) * Math.sign(d), N = n / k, D = d / k; return D === 1 ? String(N) : `${N < 0 ? '-' : ''}\\frac{${Math.abs(N)}}{${D}}`; };
/** [[분자, 분모, '단항식'], ...] → 다항식 TeX (0 항 생략, 부호 정리) */
const polyTex = terms => terms.filter(([n]) => n !== 0).map(([n, d, s], i) => {
  const k = gcd(n, d), N = Math.abs(n / k), D = d / k, c = D === 1 ? (N === 1 && s ? '' : String(N)) : `\\frac{${N}}{${D}}`;
  return `${n < 0 ? (i ? '- ' : '-') : i ? '+ ' : ''}${c}${s}`;
}).join(' ') || '0';
const sgnTerm = (c, s) => (c === 0 ? '' : `${c < 0 ? '-' : '+'} ${Math.abs(c) === 1 && s ? '' : Math.abs(c)}${s}`);

// 탐험: f(t) = 2cos t + 0.5,  A(x) = ∫_0^x f = 2 sin x + 0.5x
const f = t => 2 * Math.cos(t) + 0.5;
const A = x => 2 * Math.sin(x) + 0.5 * x;

function ftcDraw(g, s) {
  const x = s.points.x.x;
  g.fillUnder(f, Math.min(0, x), Math.max(0, x));
  g.fn(f, COL.f, 2.5);
  g.fn(A, COL.ddf, 2.5, null, -0.5, 6.5);
  g.tangent(A, x, COL.tan, 2);
  g.segment(x, 0, x, f(x), COL.f, 2, [4, 3]);
  g.dot(x, f(x), COL.f, 5);
  g.text(5.3, f(5.3) + 0.4, 'f', COL.f); g.text(5.6, A(5.6) + 0.4, 'A', COL.ddf);
  return `$x = ${fmt(x, 2)}$<br>
    <span style="color:${COL.ddf}">$A(x) = \\int_0^x f(t)\\,dt = ${fmt(A(x), 3)}$</span><br>
    <span style="color:${COL.tan}">$A$ 의 접선 기울기 $= ${fmt(g.dfdx(A, x), 3)}$</span><br>
    <span style="color:${COL.f}">$f(x) = ${fmt(f(x), 3)}$</span><br>
    <span class="muted">초록 곡선의 기울기가 파란 곡선의 높이와 늘 같습니다.</span>`;
}

const generators = [
  rng => { // FTC 2부: 다항식 정적분
    const p = nonzero(rng, -3, 3), q = randInt(rng, -4, 4), a = randInt(rng, -1, 1), b = a + randInt(rng, 1, 3);
    const N = 2 * p * (b ** 3 - a ** 3) + 3 * q * (b * b - a * a); // 정답 = N/6
    const I = N / 6;
    const poly = polyTex([[p, 1, 'x^2'], [q, 1, 'x']]), Ftex = polyTex([[p, 3, 'x^3'], [q, 2, 'x^2']]);
    return {
      kind: 'numeric', answer: I, expected: fracStr(N, 6), check: near(I),
      prompt: `$\\displaystyle\\int_{${a}}^{${b}} \\left(${poly}\\right)dx$ 는? <span class="muted">(분수 가능, 예: <code>7/3</code>)</span>`,
      hints: [`역도함수 $F(x) = ${Ftex}$ 를 찾으세요.`, `$F(${b}) - F(${P(a)})$ 를 계산합니다.`],
      solution: `$F(x) = ${Ftex}$ 이므로 $F(${b}) - F(${P(a)}) = ${fracTex(N, 6)}$`,
    };
  },
  rng => { // FTC 1부: d/dx ∫_c^x g(t) dt = g(x)
    const c = randInt(rng, -2, 2), k = nonzero(rng, -4, 4), m = randInt(rng, -3, 3), x0 = nonzero(rng, -3, 3);
    const ans = x0 * x0 + k * x0 + m;
    return {
      kind: 'numeric', answer: ans, expected: String(ans),
      prompt: `$G(x) = \\displaystyle\\int_{${c}}^{x} \\left(t^2 ${sgnTerm(k, 't')} ${sgnTerm(m, '')}\\right)dt$ 일 때 $G'(${x0})$ 는?`,
      hints: ['미적분의 기본정리 1부: $\\frac{d}{dx}\\int_c^x g(t)\\,dt = g(x)$. 적분을 계산할 필요가 없습니다.', `아래끝 ${c} 은 답에 영향을 주지 않습니다.`],
      solution: `$G'(x) = x^2 ${sgnTerm(k, 'x')} ${sgnTerm(m, '')}$ 이므로 $G'(${x0}) = ${ans}$`,
    };
  },
  rng => { // 연쇄법칙과 함께: d/dx ∫_0^{x^2} (t + k) dt
    const k = nonzero(rng, -4, 4), x0 = nonzero(rng, -2, 3);
    const ans = (x0 * x0 + k) * 2 * x0;
    return {
      kind: 'numeric', answer: ans, expected: String(ans),
      prompt: `$H(x) = \\displaystyle\\int_{0}^{x^2} (t ${sgnTerm(k, '')})\\,dt$ 일 때 $H'(${x0})$ 는?`,
      hints: ['위끝이 $x$ 가 아니라 $u = x^2$ 입니다. $H(x) = A(u)$, $A(u) = \\int_0^u (t + \\cdots)dt$ 로 보고 연쇄법칙을 쓰세요.', '$H\'(x) = (u + k)\\cdot \\frac{du}{dx} = (x^2 + k)\\cdot 2x$'],
      solution: `$H'(x) = (x^2 ${sgnTerm(k, '')})\\cdot 2x$ 이므로 $H'(${x0}) = (${x0 * x0 + k})\\cdot ${P(2 * x0)} = ${ans}$`,
    };
  },
  rng => { // 그래프로 A(x)의 최댓값 위치
    const r = randInt(rng, 1, 3);
    const opts = shuffle(rng, [r, 0, 2 * r]);
    const ans = String(opts.indexOf(r));
    return {
      kind: 'choice', choices: opts.map(v => `$x = ${v}$`), answer: ans, expected: ans,
      prompt: `그림은 $f(t) = ${r} - t$ 의 그래프입니다. $A(x) = \\displaystyle\\int_0^x f(t)\\,dt$ ($x \\ge 0$) 가 <b>최대</b>가 되는 곳은?`,
      mount: el => createGraph(el, { width: 380, height: 260, x: [-0.5, 2 * r + 1], y: [-r - 1, r + 1],
        draw: g => { g.fillUnder(t => r - t, 0, 2 * r); g.fn(t => r - t, COL.f, 2.5); return ''; } }),
      hints: ['$A\'(x) = f(x)$ 입니다. $A$ 는 $f > 0$ 인 동안 증가하고 $f < 0$ 이 되면 감소합니다.', `$x = ${2 * r}$ 에서는 $A$ 가 다시 0이 됩니다(위아래 넓이 상쇄).`],
      solution: `$f$ 가 양수에서 음수로 바뀌는 $x = ${r}$ 에서 $A$ 는 증가를 멈추고 감소하기 시작하므로 최대입니다. 최댓값은 삼각형 넓이 $\\frac{${r * r}}{2}$.`,
    };
  },
];

export default {
  id: 'c1u6-03',
  title: '미적분의 기본정리',
  skill: 'c1u6.ftc',
  sections: [
    { kind: 'hook', title: '먼저 예측해 보기',
      html: `<p>수도꼭지에서 나오는 물의 <b>속도</b> $f(t)$ (L/분) 그래프가 있습니다. 지금까지 받은 물의 양을 $A(x)$ 라고 하면, 바로 지금 $A$ 가 늘어나는 빠르기는 무엇과 같을까요? 수도꼭지를 잠그면($f = 0$) $A$ 의 그래프는 어떤 모양일까요?</p>` },
    { kind: 'explore', title: '누적 함수와 그 기울기',
      html: `<p>파란 곡선 위의 점을 좌우로 끌어 보세요. 색칠한 넓이 $A(x) = \\int_0^x f(t)\\,dt$ 가 초록 곡선으로 기록됩니다. 보라색은 초록 곡선의 접선입니다. <b>접선의 기울기</b>와 <b>파란 점의 높이</b>를 비교해 보세요. $f$ 가 음수인 곳에서 $A$ 는 어떻게 되나요?</p>`,
      mount: el => createGraph(el, { x: [-0.5, 6.5], y: [-3, 5],
        points: [{ id: 'x', x: 1, on: () => 0, color: COL.sec, draggable: true, min: 0, max: 6.3, label: 'x' }],
        draw: ftcDraw }) },
    { kind: 'explain', title: '핵심 아이디어',
      html: `<p class="big-idea">${term('미적분의 기본정리', 'fundamental theorem of calculus')}: 넓이를 쌓아 가는 속도는 지금의 높이다. 그래서 미분과 적분은 서로 거꾸로 가는 연산이다.</p>
        <p><b>1부.</b> $f$ 가 연속이면 ${term('누적 함수', 'accumulation function')} $A(x) = \\int_a^x f(t)\\,dt$ 는 미분 가능하고</p>
        $$A'(x) = f(x)$$
        <p><b>2부.</b> $F' = f$ 인 함수(${term('역도함수', 'antiderivative')}) $F$ 를 하나 찾으면</p>
        $$\\int_a^b f(x)\\,dx = F(b) - F(a) = \\Big[F(x)\\Big]_a^b$$
        <p>리만 합의 극한을 직접 계산하는 대신, 미분 공식을 거꾸로 쓰기만 하면 됩니다. 위끝이 $g(x)$ 이면 연쇄법칙으로 $\\frac{d}{dx}\\int_a^{g(x)} f(t)\\,dt = f(g(x))\\,g'(x)$.</p>` },
    { kind: 'example', title: '풀이 예제',
      steps: [
        '문제: $\\displaystyle\\int_1^2 (3x^2 - 2x)\\,dx$ 를 구하라.',
        '역도함수: $(x^3)\' = 3x^2$, $(x^2)\' = 2x$ 이므로 $F(x) = x^3 - x^2$.',
        '$F(2) = 8 - 4 = 4$, $F(1) = 1 - 1 = 0$.',
        '$\\int_1^2 (3x^2 - 2x)\\,dx = F(2) - F(1) = 4$. 리만 합 없이 바로 나왔습니다.',
        '확인: $F$ 에 상수 $C$ 를 더해도 $F(2) - F(1)$ 에서 상쇄되므로 어떤 역도함수를 써도 같습니다.',
      ] },
    { kind: 'ai', level: 'link', title: 'AI 연결: 누적분포함수와 그 미분',
      html: `<ul><li>확률에서 ${term('누적분포함수', 'CDF')} $F(x) = P(X \\le x) = \\int_{-\\infty}^x p(t)\\,dt$ 는 바로 누적 함수이고, 기본정리에 의해 $F'(x) = p(x)$ (확률밀도)입니다.</li>
        <li>정규화 흐름(normalizing flow)이나 확산 모델에서 "밀도를 적분해 확률을 얻고, 확률을 미분해 밀도를 얻는" 왕복이 계속 쓰입니다. 자동 미분이 적분 안쪽까지 기울기를 흘려보낼 수 있는 것도 이 정리 덕분입니다.</li></ul>` },
    { kind: 'rigor', title: '1부의 증명',
      html: `<p>$h > 0$ 일 때 $A(x + h) - A(x) = \\int_x^{x+h} f(t)\\,dt$ 는 폭 $h$ 의 얇은 띠의 넓이입니다. $f$ 가 $[x, x+h]$ 에서 갖는 최솟값을 $m_h$, 최댓값을 $M_h$ 라 하면</p>
        $$m_h\\,h \\le A(x+h) - A(x) \\le M_h\\,h \\quad\\Longrightarrow\\quad m_h \\le \\frac{A(x+h) - A(x)}{h} \\le M_h$$
        <p>$f$ 가 연속이므로 $h \\to 0$ 이면 $m_h, M_h \\to f(x)$. 샌드위치 정리로 $A'(x) = f(x)$ ($h < 0$ 도 같음). ∎</p>
        <p><b>2부.</b> $F' = f = A'$ 이므로 $(F - A)' = 0$, 평균값 정리로 $F - A$ 는 상수 $C$. 따라서 $F(b) - F(a) = A(b) - A(a) = \\int_a^b f - 0$. ∎</p>` },
  ],
  practice: { count: 6, generators },
};
