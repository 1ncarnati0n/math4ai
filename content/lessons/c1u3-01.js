// C1-U3 도함수: 연쇄법칙과 심화 · 레슨 1: 연쇄법칙은 변화율의 곱
import { createGraph, COL, fmt } from '../../js/viz/graph.js';
import { randInt, nonzero, pick, shuffle } from '../../js/practice/engine.js';
import { terms } from '../../js/core/term.js';

const term = terms();
const poly = ts => ts.filter(([c]) => c).map(([c, v], i) => (c < 0 ? (i ? ' - ' : '-') : i ? ' + ' : '') + (Math.abs(c) === 1 && v ? '' : Math.abs(c)) + v).join('') || '0';

// 세 개의 수직선: x → u = g(x) → y = f(u). 작은 구간 dx가 각 단계에서 몇 배로 늘어나는지 본다
const g_ = x => x * x / 2, dg = x => x;
const f_ = u => 2 * Math.sin(u), df = u => 2 * Math.cos(u);
const ROWS = [2.6, 0, -2.6];

function numberLine(g, y, label, color) {
  g.segment(-3, y, 5, y, COL.axis, 1.5);
  for (let t = -3; t <= 5; t++) { g.segment(t, y - 0.12, t, y + 0.12, COL.axis, 1.5); g.text(t - 0.12, y - 0.55, String(t), COL.axis, 10); }
  g.text(-3.6, y + 0.35, label, color, 13);
}
function band(g, y, a, b, color) {
  const lo = Math.min(a, b), hi = Math.max(a, b);
  g.rect(lo, y - 0.18, Math.max(hi - lo, 0.01), 0.36, color);
}

function chainDraw(g, s) {
  const x = s.x, d = s.dx, u0 = g_(x), u1 = g_(x + d), y0 = f_(u0), y1 = f_(u1);
  g.rect(g.X[0], g.Y[0], g.X[1] - g.X[0], g.Y[1] - g.Y[0], '#fff'); // 격자 가리기
  numberLine(g, ROWS[0], 'x', COL.f);
  numberLine(g, ROWS[1], 'u = g(x)', COL.sec);
  numberLine(g, ROWS[2], 'y = f(u)', COL.df);
  // 깔때기: 구간 끝점끼리 잇기
  g.segment(x, ROWS[0], u0, ROWS[1], COL.axis, 1, [3, 3]); g.segment(x + d, ROWS[0], u1, ROWS[1], COL.axis, 1, [3, 3]);
  g.segment(u0, ROWS[1], y0, ROWS[2], COL.axis, 1, [3, 3]); g.segment(u1, ROWS[1], y1, ROWS[2], COL.axis, 1, [3, 3]);
  band(g, ROWS[0], x, x + d, 'rgba(55,114,187,0.7)');
  band(g, ROWS[1], u0, u1, 'rgba(122,94,168,0.7)');
  band(g, ROWS[2], y0, y1, 'rgba(192,105,46,0.7)');
  const k1 = dg(x), k2 = df(u0);
  return `<span style="color:${COL.sec}">1단계 배율 $g'(x) = ${fmt(k1, 3)}$</span><br>
    <span style="color:${COL.df}">2단계 배율 $f'(u) = 2\\cos u = ${fmt(k2, 3)}$</span><br>
    곱 $f'(g(x))\\,g'(x) =$ <b>${fmt(k1 * k2, 3)}</b><br>
    실제 $\\Delta y / \\Delta x = ${fmt((y1 - y0) / (d || 1e-9), 3)}$<br>
    <span class="muted">${k2 < 0 ? '2단계 배율이 음수: 구간의 방향이 뒤집힙니다.' : '구간이 단계마다 늘었다 줄었다 합니다.'}</span>`;
}

const DECOMP = [
  { h: '\\sin(x^2)', ok: ['\\sin u', 'x^2'] , bad: [['u^2', '\\sin x'], ['\\sin u', '2x']] },
  { h: 'e^{3x + 1}', ok: ['e^u', '3x + 1'], bad: [['3u + 1', 'e^x'], ['e^u', '3']] },
  { h: '(x^3 + 1)^5', ok: ['u^5', 'x^3 + 1'], bad: [['u^3 + 1', 'x^5'], ['5u^4', 'x^3 + 1']] },
  { h: '\\ln(\\cos x)', ok: ['\\ln u', '\\cos x'], bad: [['\\cos u', '\\ln x'], ['\\frac1u', '\\cos x']] },
  { h: '\\sqrt{1 + x^2}', ok: ['\\sqrt u', '1 + x^2'], bad: [['1 + u^2', '\\sqrt x'], ['\\sqrt u', 'x^2']] },
  { h: '\\cos^2 x', ok: ['u^2', '\\cos x'], bad: [['\\cos u', 'x^2'], ['u^2', '\\cos u']] },
];

const generators = [
  rng => { // (ax + b)^n
    const a = nonzero(rng, -3, 3), b = randInt(rng, -3, 3), n = randInt(rng, 2, 4), x0 = randInt(rng, -1, 1);
    const inner = a * x0 + b, ans = n * inner ** (n - 1) * a;
    return {
      kind: 'numeric', answer: ans, expected: String(ans),
      prompt: `$h(x) = (${poly([[a, 'x'], [b, '']])})^{${n}}$ 일 때 $h'(${x0})$ 는?`,
      hints: [`바깥 $u^{${n}}$, 안쪽 $u = ${poly([[a, 'x'], [b, '']])}$.`, `$h'(x) = ${n}(${poly([[a, 'x'], [b, '']])})^{${n - 1}}\\cdot ${a < 0 ? `(${a})` : a}$`],
      solution: `$x = ${x0}$ 에서 안쪽 값 $u = ${inner}$. $h'(${x0}) = ${n}\\cdot(${inner})^{${n - 1}}\\cdot(${a}) = ${ans}$`,
    };
  },
  rng => { // 값 표로 연쇄법칙
    const a = randInt(rng, -2, 2), b = randInt(rng, 3, 5), p = nonzero(rng, -4, 4), q = nonzero(rng, -4, 4), r = nonzero(rng, -5, 5);
    const ans = q * p;
    return {
      kind: 'numeric', answer: ans, expected: String(ans),
      prompt: `$g(${a}) = ${b},\\ g'(${a}) = ${p},\\ f'(${b}) = ${q},\\ f'(${a}) = ${r}$ 일 때, $h(x) = f(g(x))$ 의 $h'(${a})$ 는?`,
      hints: ['$h\'(a) = f\'(g(a))\\cdot g\'(a)$: 바깥 함수의 도함수는 <b>안쪽 값</b> $g(a)$ 에서 계산합니다.', `$f'(${b})\\cdot g'(${a})$`],
      solution: `$h'(${a}) = f'(g(${a}))\\,g'(${a}) = f'(${b})\\cdot(${p}) = (${q})(${p}) = ${ans}$. $f'(${a}) = ${r}$ 은 함정입니다.`,
    };
  },
  rng => { // 바깥·안쪽 분해
    const D = pick(rng, DECOMP);
    const opts = shuffle(rng, [D.ok, ...D.bad]);
    const choices = opts.map(([f, g]) => `바깥 $f(u) = ${f}$, 안쪽 $g(x) = ${g}$`);
    const ans = opts.indexOf(D.ok);
    return {
      kind: 'choice', choices, answer: String(ans), expected: String(ans),
      prompt: `$h(x) = ${D.h}$ 를 $f(g(x))$ 로 올바르게 분해한 것은?`,
      hints: ['$x$에 <b>먼저</b> 하는 계산이 안쪽, 마지막에 하는 계산이 바깥입니다.'],
      solution: `$x$에 먼저 $${D.ok[1]}$ 을 계산하고, 그 결과 $u$에 $${D.ok[0]}$ 을 적용합니다.`,
    };
  },
  rng => { // 원점에서의 sin(kx), e^{kx}, ln(1 + kx)
    const k = nonzero(rng, -5, 5), which = randInt(rng, 0, 2), c = randInt(rng, 2, 3);
    const kx = k === 1 ? 'x' : k === -1 ? '-x' : `${k}x`, ax = Math.abs(k) === 1 ? 'x' : `${Math.abs(k)}x`;
    const tex = [`\\sin(${kx})`, `e^{${kx}}`, `\\ln(1 ${k < 0 ? '-' : '+'} ${ax})`][which];
    const ans = c * k;
    return {
      kind: 'numeric', answer: ans, expected: String(ans),
      prompt: `$h(x) = ${c}\\,${tex}$ 일 때 $h'(0)$ 는?`,
      hints: ['안쪽 $u = ' + kx + '$ 의 도함수는 ' + k + '입니다.', `바깥 함수의 도함수를 $u = 0$ 에서 계산하면 1입니다(${['$\\cos 0$', '$e^0$', '$\\frac{1}{1 + 0}$'][which]}).`],
      solution: `$h'(x) = ${c}\\cdot ${['\\cos(' + kx + ')', 'e^{' + kx + '}', `\\frac{1}{1 ${k < 0 ? '-' : '+'} ${ax}}`][which]}\\cdot(${k})$ 이고 $x = 0$ 이면 $${c}\\cdot 1\\cdot(${k}) = ${ans}$`,
    };
  },
];

export default {
  id: 'c1u3-01',
  title: '연쇄법칙: 변화율의 곱',
  skill: 'c1u3.chain-rule',
  sections: [
    { kind: 'hook', title: '먼저 예측해 보기',
      html: '<p>톱니바퀴 세 개가 맞물려 있습니다. 첫째가 한 바퀴 돌 때 둘째는 3바퀴, 둘째가 한 바퀴 돌 때 셋째는 2바퀴 돕니다. 첫째가 한 바퀴 돌면 셋째는 몇 바퀴 돌까요? 함수를 겹쳐 쓸 때도 같은 일이 일어날까요?</p>' },
    { kind: 'explore', title: '구간이 단계마다 몇 배로 늘어나나',
      html: `<p>$x$ 수직선의 검은 구간(폭 $dx$)이 $u = g(x) = \\frac{x^2}{2}$ 를 거쳐 보라 구간이 되고, 다시 $y = f(u) = 2\\sin u$ 를 거쳐 주황 구간이 됩니다. 각 단계에서 폭이 몇 배가 되는지가 그 단계의 도함수입니다.</p>
        <ul><li>$dx$를 작게 하면 "실제 $\\Delta y/\\Delta x$"가 두 배율의 곱에 가까워지나요?</li><li>주황 구간이 뒤집히는(배율이 음수인) $x$를 찾아보세요.</li></ul>`,
      mount: el => createGraph(el, { width: 520, height: 320, x: [-4, 5.3], y: [-3.6, 3.6], state: { x: 1, dx: 0.3 },
        controls: '<label class="row">x <input type="range" min="-1.5" max="2.5" step="0.05" data-s="x"><b data-out="x"></b></label><label class="row">dx <input type="range" min="0.01" max="0.6" step="0.01" data-s="dx"><b data-out="dx"></b></label>',
        draw: chainDraw }) },
    { kind: 'explain', title: '핵심 아이디어',
      html: `<p class="big-idea">${term('합성함수', 'composite function')}의 변화율은 각 단계 변화율의 곱이다: ${term('연쇄법칙', 'chain rule')} $\\dfrac{dy}{dx} = \\dfrac{dy}{du}\\cdot\\dfrac{du}{dx}$</p>
        <p>$$\\big(f(g(x))\\big)' = f'\\big(g(x)\\big)\\cdot g'(x)$$</p>
        <ul><li>"바깥의 도함수(안쪽은 그대로) × 안쪽의 도함수". 바깥 도함수는 $x$가 아니라 <b>안쪽 값 $u = g(x)$</b> 에서 계산합니다.</li>
        <li>라이프니츠 표기에서는 $du$가 약분되는 것처럼 보여 외우기 쉽습니다. 실제로는 "배율의 곱"이라는 뜻입니다.</li>
        <li>세 겹 이상도 같습니다: $\\frac{dy}{dx} = \\frac{dy}{dv}\\frac{dv}{du}\\frac{du}{dx}$. 사슬의 고리마다 배율 하나씩.</li></ul>` },
    { kind: 'example', title: '풀이 예제',
      steps: [
        '문제: $h(x) = \\sin(x^2)$ 의 도함수를 구하라.',
        '분해: 안쪽 $u = x^2$, 바깥 $y = \\sin u$.',
        '각 단계의 배율: $\\dfrac{du}{dx} = 2x$, $\\dfrac{dy}{du} = \\cos u$.',
        '곱하고 $u$를 되돌려 놓기: $h\'(x) = \\cos(x^2)\\cdot 2x$. (흔한 실수: $\\cos(2x)$ 나 $\\cos(x^2)$ 만 쓰는 것)',
      ] },
    { kind: 'ai', level: 'star', title: 'AI 연결: 깊은 신경망은 긴 합성함수',
      html: `<ul><li>$L$층 신경망은 $\\hat y = f_L(\\cdots f_2(f_1(x)))$, 손실까지 포함하면 사슬이 하나 더 붙습니다. 첫 층의 가중치에 대한 기울기는 연쇄법칙으로 <b>모든 층의 배율을 곱한 것</b>입니다.</li>
        <li>배율들이 대부분 1보다 작으면 곱이 0으로 사라지고(${term('기울기 소실', 'vanishing gradient')}), 1보다 크면 폭발합니다(${term('기울기 폭발', 'exploding gradient')}). 탐험에서 배율 두 개만 곱해도 크기가 크게 변하는 것을 보았죠. 수십 층이면 더 극적입니다.</li>
        <li>ResNet의 잔차 연결 $x + F(x)$ 은 각 단계 배율을 $1 + F'$ 로 만들어 곱이 0으로 무너지지 않게 합니다. 다음 레슨에서 이 곱을 효율적으로 계산하는 역전파를 봅니다.</li></ul>` },
    { kind: 'code', title: '배율의 곱으로 기울기 계산하기',
      html: '<p>세 겹 합성함수의 기울기를 연쇄법칙(단계별 배율의 곱)과 수치 미분으로 비교하고, 배율 0.5짜리 층을 여러 개 쌓으면 기울기가 어떻게 되는지 봅니다.</p>',
      code: `import numpy as np

# y = sin(u),  u = v**2,  v = 3x + 1
x = 0.2
v = 3 * x + 1;  u = v ** 2;  y = np.sin(u)
dv_dx, du_dv, dy_du = 3.0, 2 * v, np.cos(u)       # 각 단계의 배율
chain = dy_du * du_dv * dv_dx

f = lambda x: np.sin((3 * x + 1) ** 2)
numeric = (f(x + 1e-6) - f(x - 1e-6)) / 2e-6
print("단계 배율:", round(dv_dx, 4), round(du_dv, 4), round(dy_du, 4))
print("연쇄법칙:", chain, " 수치:", numeric)

# 층마다 배율이 0.5 라면?
for depth in [1, 5, 10, 20, 50]:
    print(f"{depth:2d}층 → 기울기 배율 {0.5 ** depth:.2e}")` },
    { kind: 'rigor', title: '연쇄법칙의 증명',
      html: `<p>순진한 증명 $\\frac{\\Delta y}{\\Delta x} = \\frac{\\Delta y}{\\Delta u}\\cdot\\frac{\\Delta u}{\\Delta x}$ 는 $\\Delta u = 0$ 이 될 수 있어서(안쪽 함수가 잠시 평평하면) 그대로는 틀립니다. 국소 선형성을 쓰면 깔끔합니다.</p>
        <p>$f$가 $b = g(a)$ 에서 미분가능하므로 $f(b + k) - f(b) = \\big(f'(b) + \\varepsilon(k)\\big)k$, 단 $\\varepsilon(k) \\to 0$ ($k \\to 0$), $\\varepsilon(0) = 0$ 으로 정의. 이제 $k = g(a+h) - g(a)$ 를 넣으면 $$\\frac{f(g(a+h)) - f(g(a))}{h} = \\big(f'(b) + \\varepsilon(k)\\big)\\frac{g(a+h) - g(a)}{h}.$$ $h \\to 0$ 이면 $g$의 연속성으로 $k \\to 0$, 따라서 $\\varepsilon(k) \\to 0$ 이고 우변 $\\to f'(g(a))\\,g'(a)$. ∎ ($k = 0$ 인 경우도 양변이 0으로 성립.)</p>` },
  ],
  practice: { count: 6, generators },
};
