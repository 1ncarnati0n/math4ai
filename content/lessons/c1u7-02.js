// C1-U7 미분방정식 · 레슨 2: 변수분리법
// 카드형(2026-12-01): 원 모양 해 예측 → 숫자로 먼저(반지름과 수직) → 분리 가능한 꼴 → 유도(연쇄법칙) → 절차 → 잃어버리는 평형해 → 예제.
// 범위: g(x)h(y) 꼴의 풀이. 지수 성장·감쇠 모델은 c1u7-03, 수치 풀이(오일러)는 c1u7-04.
import { createGraph, COL, fmt } from '../../js/viz/graph.js';
import { createSlopeField, drawField } from '../../js/viz/slope-field.js';
import { P as PAL } from '../../js/viz/palette.js';
import { randInt, nonzero, pick, shuffle } from '../../js/practice/engine.js';
import { terms } from '../../js/core/term.js';

const term = terms();
const c = (col, s) => `<span style="color:${col}">${s}</span>`; // 그림 속 색과 같은 색으로 글자 칠하기
const num = x => String(+x.toFixed(4));
const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
const fracStr = (n, d) => { const k = gcd(n, d) * Math.sign(d); return d / k === 1 ? String(n / k) : `${n / k}/${d / k}`; };
const fracTex = (n, d) => { const k = gcd(n, d) * Math.sign(d), N = n / k, D = d / k; return D === 1 ? String(N) : `${N < 0 ? '-' : ''}\\frac{${Math.abs(N)}}{${D}}`; };
const near = (v, tol = 1e-6) => s => { const t = String(s).trim(); const x = t.includes('/') ? t.split('/').reduce((a, b) => +a / +b) : parseFloat(t); return Math.abs(x - v) <= tol; };

// 기울기 m 인 짧은 선분을 (x, y) 에 화면 길이가 일정하게 그린다 (drawField 와 같은 방식)
function seg(g, x, y, m, W, H, half = 9, col = PAL.field, w = 1.6) {
  const ux = W / (g.X[1] - g.X[0]), uy = H / (g.Y[1] - g.Y[0]);
  const vx = ux, vy = m * uy, L = Math.hypot(vx, vy);
  const dx = half * vx / L / ux, dy = half * vy / L / uy;
  g.segment(x - dx, y - dy, x + dx, y + dy, col, w);
}

// 탐험: 변수분리로 얻은 공식 해(점선)와 수치 해(실선)가 겹치는지
const EQS = {
  exp: { tex: "y' = 0.8y", F: (x, y) => 0.8 * y,
    exact: (x0, y0) => { const C = y0 * Math.exp(-0.8 * x0); return { f: x => C * Math.exp(0.8 * x), tex: `y = ${fmt(C, 3)}\\,e^{0.8x}` }; } },
  xy: { tex: "y' = xy", F: (x, y) => x * y,
    exact: (x0, y0) => { const C = y0 * Math.exp(-x0 * x0 / 2); return { f: x => C * Math.exp(x * x / 2), tex: `y = ${fmt(C, 3)}\\,e^{x^2/2}` }; } },
  circ: { tex: "y' = -x/y", F: (x, y) => -x / y,
    exact: (x0, y0) => { const r2 = x0 * x0 + y0 * y0, sg = Math.sign(y0) || 1; return { f: x => sg * Math.sqrt(r2 - x * x), tex: `x^2 + y^2 = ${fmt(r2, 3)}` }; } },
  hyp: { tex: "y' = x/y", F: (x, y) => x / y,
    exact: (x0, y0) => { const C = y0 * y0 - x0 * x0, sg = Math.sign(y0) || 1; return { f: x => sg * Math.sqrt(x * x + C), tex: `y^2 - x^2 = ${fmt(C, 3)}` }; } },
};

function sepInfo(g, s, info) {
  const E = EQS[s.which], ex = E.exact(info.x0, info.y0);
  return `$${E.tex}$<br>변수분리 해: $${ex.tex}$<br><span class="muted">${c(COL.tan, '실선')} = 수치 해(RK4), ${c(COL.f, '점선')} = 공식 해. 겹치면 공식이 맞습니다.</span>`;
}

// ---------- 숫자로 먼저: y' = -x/y 와 반지름 방향 ----------
const RPTS = [[3, 4], [4, 3], [0, 5], [-3, 4], [-4, -3]];
const radTable = `<table class="numtab">
  <tr><th>점 $(x, y)$</th>${RPTS.map(([x, y]) => `<td>$(${x}, ${y})$</td>`).join('')}</tr>
  <tr><th>장의 기울기 $-\\frac{x}{y}$</th>${RPTS.map(([x, y]) => `<td>${num(-x / y || 0)}</td>`).join('')}</tr>
  <tr><th>반지름 기울기 $\\frac{y}{x}$</th>${RPTS.map(([x, y]) => `<td>${x ? num(y / x) : '수직'}</td>`).join('')}</tr>
  <tr><th>두 기울기의 곱</th>${RPTS.map(([x, y]) => `<td>${x ? num((-x / y) * (y / x)) : '–'}</td>`).join('')}</tr></table>`;

function radDraw(g) {
  const W = 400, H = 400;
  drawField(g, (x, y) => -x / y, { width: W, height: H, density: 17 });
  for (const [x, y] of RPTS) {
    g.segment(0, 0, x, y, COL.sec, 1.5, [4, 4]);
    seg(g, x, y, -x / y || 0, W, H, 26, COL.tan, 3);
    g.dot(x, y, COL.tan, 4);
  }
  return `${c(COL.sec, '점선')}: 원점에서 그 점까지의 반지름. ${c(COL.tan, '굵은 선분')}: 그 점의 기울기장. 언제나 서로 수직입니다.`;
}

// ---------- 해의 가족 y = A e^{x^2} (A = 0 포함) ----------
function famDraw(g, s) {
  const W = 460, H = 320;
  drawField(g, (x, y) => 2 * x * y, { width: W, height: H, density: 17 });
  for (const A of [-2, -1, -0.5, 0.5, 1, 2]) g.fn(x => A * Math.exp(x * x), COL.gray, 1, [4, 4]);
  g.fn(x => s.A * Math.exp(x * x), s.A === 0 ? COL.ddf : COL.tan, 2.8);
  return `$A = ${fmt(s.A, 2)}$: $y = ${fmt(s.A, 2)}\\,e^{x^2}$<br>${s.A === 0
    ? c(COL.ddf, '$A = 0$ 이면 평형해 $y = 0$. 나눗셈 과정에서는 빠졌지만 이것도 해입니다.')
    : `<span class="muted">$A ${s.A > 0 ? '\\gt' : '\\lt'} 0$: $A = ${s.A > 0 ? '' : '-'}e^C$ 꼴로 얻어지는 해</span>`}`;
}

const TRIPLES = [[3, 4, 5], [4, 3, 5], [6, 8, 10], [8, 6, 10], [5, 12, 13], [12, 5, 13]];

const WHY = [ // [질문, 정답, 오답들, 해설]
  ['$\\dfrac{dy}{dx} = g(x)h(y)$ 를 $\\dfrac{dy}{h(y)} = g(x)\\,dx$ 로 "떼어 내는" 계산이 정당한 이유는?',
    '양변을 $x$ 로 적분할 때 연쇄법칙(치환)으로 $\\int \\frac{1}{h(y)}\\frac{dy}{dx}\\,dx = \\int \\frac{dy}{h(y)}$ 가 되기 때문',
    ['$\\frac{dy}{dx}$ 는 원래 분수이기 때문', '$dx$ 와 $dy$ 가 아주 작은 0이기 때문', '양변에 같은 수를 곱하면 항상 성립하기 때문'],
    '$\\frac{dy}{dx}$ 는 분수가 아니라 극한입니다. 떼어 쓰는 것은 "양변을 $h(y)$ 로 나누고 $x$ 로 적분한 뒤 좌변을 치환적분한다"를 줄여 쓴 표기입니다.'],
  ['$y\' = y^2$ 을 $\\frac{dy}{y^2} = dx$ 로 분리해 풀면 $y = 0$ 이 빠진다. 그 이유는?',
    '$y^2$ 으로 나누는 순간 $y = 0$ 인 경우를 제외했기 때문',
    ['$y = 0$ 은 해가 아니기 때문', '적분상수를 하나만 붙였기 때문', '$\\ln$ 을 써서 음수를 잃었기 때문'],
    '나눗셈은 0이 아닐 때만 할 수 있습니다. 그래서 $h(y_0) = 0$ 인 상수 $y = y_0$ 는 따로 확인해야 하고, 실제로 $y = 0$ 은 $y\' = 0 = 0^2$ 이라 해입니다.'],
  ['양변을 적분할 때 적분상수를 <b>한쪽에만</b> 붙여도 되는 이유는?',
    '양쪽에 $C_1$, $C_2$ 를 붙여도 옮기면 $C_2 - C_1$ 이라는 상수 하나로 합쳐지기 때문',
    ['좌변은 $y$ 로 적분해서 상수가 생기지 않기 때문', '상수는 나중에 초기조건으로 0이 되기 때문', '부정적분에는 원래 상수가 없기 때문'],
    '$H(y) + C_1 = G(x) + C_2$ 는 $H(y) = G(x) + (C_2 - C_1)$ 과 같습니다. 임의의 상수의 차는 다시 임의의 상수이므로 하나로 충분합니다.'],
  ['$\\dfrac{dy}{dx} = x + y$ 가 변수분리형이 <b>아닌</b> 이유는?',
    '$x + y$ 는 ($x$ 만의 식) × ($y$ 만의 식) 의 곱으로 쓸 수 없기 때문',
    ['$x$ 와 $y$ 가 둘 다 들어 있기 때문', '우변이 일차식이기 때문', '해가 존재하지 않기 때문'],
    '$xy$ 나 $e^{x+y} = e^xe^y$ 처럼 둘 다 들어 있어도 곱으로 갈라지면 분리됩니다. 합 $x + y$ 는 그렇게 갈라지지 않습니다(이 방정식은 레슨 1의 직선 해 예제처럼 다른 방법으로 풉니다).'],
];

const generators = [
  rng => { // y y' = ±x 꼴: 원/쌍곡선, 피타고라스 수
    const [p, q, r] = pick(rng, TRIPLES), circle = rng() < 0.5;
    // circle: y' = -x/y, y(0) = r → y(p) = q ;  hyperbola: y' = x/y, y(0) = q → y(p) = r
    const y0 = circle ? r : q, ans = circle ? q : r;
    return {
      kind: 'numeric', answer: ans, expected: String(ans),
      prompt: `$\\dfrac{dy}{dx} = ${circle ? '-' : ''}\\dfrac{x}{y}$, $y(0) = ${y0}$ 일 때 $y(${p})$ 는? (단 $y > 0$)`,
      hints: [`분리: $y\\,dy = ${circle ? '-' : ''}x\\,dx$`, `양변 적분: $\\frac12y^2 = ${circle ? '-' : ''}\\frac12x^2 + C$, 즉 $y^2 ${circle ? '+' : '-'} x^2 = ${y0 * y0}$`],
      solution: `$y^2 ${circle ? '+' : '-'} x^2 = ${y0}^2 = ${y0 * y0}$. $x = ${p}$ 이면 $y^2 = ${ans * ans}$, $y = ${ans}$. ${circle ? '해 곡선은 원입니다.' : '해 곡선은 쌍곡선입니다.'}`,
    };
  },
  rng => { // 분리 가능한가?
    const sep = pick(rng, [
      { tex: "\\frac{dy}{dx} = xy^2", why: '$\\frac{dy}{y^2} = x\\,dx$' },
      { tex: "\\frac{dy}{dx} = e^{x + y}", why: '$e^{x+y} = e^x e^y$ 이므로 $e^{-y}dy = e^x dx$' },
      { tex: "\\frac{dy}{dx} = \\frac{y}{x}", why: '$\\frac{dy}{y} = \\frac{dx}{x}$' },
      { tex: "\\frac{dy}{dx} = (1 + y^2)\\cos x", why: '$\\frac{dy}{1 + y^2} = \\cos x\\,dx$' },
      { tex: "\\frac{dy}{dx} = \\frac{x^2}{\\sin y}", why: '$\\sin y\\,dy = x^2 dx$' },
    ]);
    const non = shuffle(rng, ["\\frac{dy}{dx} = x + y", "\\frac{dy}{dx} = \\sin(xy)", "\\frac{dy}{dx} = x^2 + y^2", "\\frac{dy}{dx} = \\ln(x + y)", "\\frac{dy}{dx} = \\frac{1}{x - y}"]).slice(0, 3);
    const opts = shuffle(rng, [sep.tex, ...non]), ans = String(opts.indexOf(sep.tex));
    return {
      kind: 'choice', choices: opts.map(t => `$${t}$`), answer: ans, expected: ans,
      prompt: '다음 중 <b>변수분리형</b> 미분방정식은?',
      hints: ['우변을 ($x$ 만의 식) × ($y$ 만의 식) 의 곱으로 쓸 수 있는지 보세요.', '$x + y$ 나 $xy$ 가 함수 안에 갇혀 있으면 보통 분리되지 않습니다. 다만 $e^{x+y}$ 는 예외입니다.'],
      solution: `$${sep.tex}$: ${sep.why} 로 분리됩니다.`,
    };
  },
  rng => { // dy/dx = (a x + b) y, y(0) = 1 → ln y(x0) = a x0²/2 + b x0
    const a = pick(rng, [2, 4, -2]), b = randInt(rng, -3, 3), x0 = nonzero(rng, -2, 2);
    const ans = a * x0 * x0 / 2 + b * x0;
    const lin = `${a}x${b ? ` ${b < 0 ? '-' : '+'} ${Math.abs(b)}` : ''}`;
    const prim = `${a / 2 === 1 ? '' : a / 2 === -1 ? '-' : a / 2}x^2${b ? ` ${b < 0 ? '-' : '+'} ${Math.abs(b) === 1 ? '' : Math.abs(b)}x` : ''}`;
    return {
      kind: 'numeric', answer: ans, expected: String(ans),
      prompt: `$\\dfrac{dy}{dx} = (${lin})\\,y$, $y(0) = 1$ 의 해에 대해 $\\ln y(${x0})$ 는?`,
      hints: [`분리: $\\dfrac{dy}{y} = (${lin})\\,dx$`, `적분: $\\ln y = ${prim} + C$, 그리고 $y(0) = 1$ 이면 $C = 0$.`],
      solution: `$\\ln y = ${prim}$ 이므로 $\\ln y(${x0}) = ${ans}$. 즉 $y = e^{${prim}}$.`,
    };
  },
  rng => { // 여러 단계: y' = y², y(0) = 1/m → y(x1) = 1/(m - x1)
    const m = randInt(rng, 2, 6), x1 = nonzero(rng, -3, m - 1); // x1 = 0 이면 주어진 y(0) 을 되묻는 문제가 됨
    const d = m - x1;
    return {
      kind: 'numeric', answer: 1 / d, expected: fracStr(1, d), check: near(1 / d),
      prompt: `$\\dfrac{dy}{dx} = y^2$, $y(0) = \\dfrac{1}{${m}}$ 의 해에 대해 $y(${x1})$ 은? <span class="muted">(분수 가능)</span>`,
      hints: [
        '1단계(분리): $\\dfrac{dy}{y^2} = dx$',
        '2단계(적분): $-\\dfrac1y = x + C$',
        `3단계(초기조건): $x = 0$ 에서 $-\\dfrac{1}{1/${m}} = -${m} = C$ 이므로 $y = \\dfrac{1}{${m} - x}$`,
      ],
      solution: `$-\\frac1y = x - ${m}$ 이므로 $y = \\dfrac{1}{${m} - x}$. $x = ${x1}$ 이면 $y = ${fracTex(1, d)}$. (이 해는 $x = ${m}$ 에서 무한대로 터집니다.)`,
    };
  },
  rng => { // "왜?" 개념 문제
    const [prompt, right, wrongs, why] = pick(rng, WHY);
    const choices = shuffle(rng, [right, ...wrongs]);
    const k = String(choices.indexOf(right));
    return { kind: 'choice', choices, answer: k, expected: k, prompt, hints: ['변수분리의 각 단계(나누기, 적분, 상수)가 실제로 무엇을 하는지 떠올리세요.'], solution: why };
  },
];

export default {
  id: 'c1u7-02',
  title: '변수분리법',
  skill: 'c1u7.separable',
  cards: [
    { tag: '생각해 보기', title: '늘 반지름에 수직으로 움직이면',
      html: `<p>미분방정식 $\\dfrac{dy}{dx} = -\\dfrac{x}{y}$ 를 생각해 봅시다. 점 $(3, 4)$ 에서 기울기는 $-\\frac34$ 입니다. 그런데 원점에서 $(3, 4)$ 로 가는 방향의 기울기는 $\\frac43$ 입니다. 두 기울기를 곱하면 $-1$, 즉 두 방향은 <b>수직</b>입니다.</p>
        <p>어느 점에 있든 늘 원점 방향과 수직으로만 움직이는 곡선은 어떤 모양일까요? 원점에서 멀어지지도, 가까워지지도 않는다면…? 답을 예상한 뒤 넘어가세요.</p>`,
      mount: el => createGraph(el, { x: [-6, 6], y: [-6, 6], width: 400, height: 400,
        draw: g => { drawField(g, (x, y) => -x / y, { width: 400, height: 400, density: 17 });
          g.segment(0, 0, 3, 4, COL.sec, 1.5, [4, 4]); seg(g, 3, 4, -0.75, 400, 400, 26, COL.tan, 3); g.dot(3, 4, COL.tan, 5); g.text(3, 4, '(3, 4)', COL.tan);
          return `${c(PAL.field, '회색 선분')}: 기울기장. ${c(COL.sec, '점선')}: 원점에서 $(3, 4)$ 로 가는 방향. ${c(COL.tan, '굵은 선분')}: 그 점의 기울기 $-\\frac34$.`; } }) },

    { tag: '숫자로 먼저', title: '여러 점에서 확인해 보기',
      html: `<p>반지름 5인 원 위의 점 다섯 개에서 기울기장의 선분과 원점에서 그 점까지의 반지름을 함께 그렸습니다.</p>
        <p>그림에서는 모두 수직으로 보입니다. 정말 그런지 다음 카드에서 숫자로 확인해 봅시다.</p>`,
      mount: el => createGraph(el, { x: [-6, 6], y: [-6, 6], width: 400, height: 400, draw: radDraw }) },

    { tag: '숫자로 먼저', title: '두 기울기의 곱은 언제나 −1',
      html: `<p>앞 카드의 다섯 점에서 기울기장의 기울기와 반지름의 기울기를 계산했습니다(코드로 계산한 값).</p>
        ${radTable}
        <p>곱이 언제나 $-1$ 입니다. 식으로 보면 당연합니다: $\\left(-\\frac{x}{y}\\right)\\cdot\\frac{y}{x} = -1$. $(0, 5)$ 처럼 반지름이 수직선인 곳에서는 장의 기울기가 0, 즉 수평이라 역시 수직입니다.</p>`,
      check: { kind: 'numeric', answer: 0.75, tol: 0.001, expected: '0.75',
        prompt: '$\\dfrac{dy}{dx} = -\\dfrac{x}{y}$ 의 해 곡선이 점 $(-3, 4)$ 를 지날 때, 그 점에서의 기울기는?',
        hint: '$x = -3$, $y = 4$ 를 $-\\frac{x}{y}$ 에 넣으세요.',
        why: '$-\\frac{-3}{4} = \\frac34 = 0.75$. 원의 왼쪽 위에서는 오른쪽으로 갈수록 올라가는 방향입니다. 반지름 기울기 $\\frac{4}{-3}$ 와 곱하면 역시 $-1$ 입니다.' } },

    { tag: '왜 필요한가', title: '그림이 아니라 식을 원할 때',
      html: `<p>기울기장은 해의 모양을 보여 주지만 식은 주지 않습니다. "원처럼 보인다"는 것과 "정확히 원이다"는 다릅니다. 또 $y(10)$ 처럼 멀리 있는 값이나, 초기값을 바꾸면 해가 어떻게 바뀌는지를 정확히 알려면 <b>공식</b>이 필요합니다.</p>
        <p>모든 미분방정식을 공식으로 풀 수 있는 것은 아닙니다. 오히려 대부분은 못 풉니다. 하지만 우변이 특별한 꼴이면 적분 두 번으로 풀립니다. 이번 레슨은 그 가장 중요한 꼴을 다룹니다.</p>` },

    { tag: '일반화', title: '곱으로 갈라지는 방정식',
      html: `<p>우변 $F(x, y)$ 가 <b>$x$ 만의 식과 $y$ 만의 식의 곱</b>으로 쓰이는 방정식을 ${term('변수분리형', 'separable')} 방정식이라고 합니다.</p>
        <p class="big-idea">$$\\frac{dy}{dx} = g(x)\\,h(y)$$</p>
        <p>예를 들어 $-\\frac{x}{y} = (-x)\\cdot\\frac1y$, $\\;2xy = (2x)\\cdot y$, $\\;e^{x+y} = e^x\\cdot e^y$ 는 모두 갈라집니다. 반면 $x + y$, $\\sin(xy)$, $x^2 + y^2$ 은 어떻게 해도 곱으로 갈라지지 않습니다. "둘 다 들어 있는가"가 아니라 "<b>곱</b>으로 떨어지는가"가 기준입니다.</p>`,
      check: { kind: 'choice', answer: 1, expected: '1',
        choices: ['$\\dfrac{dy}{dx} = x + y$', '$\\dfrac{dy}{dx} = e^{2x - y}$', '$\\dfrac{dy}{dx} = \\sin(x + y)$', '$\\dfrac{dy}{dx} = x^2 + y^2$'],
        prompt: '다음 중 변수분리형인 것은?',
        hint: '지수법칙 $e^{a - b} = e^a\\cdot e^{-b}$ 를 떠올려 보세요.',
        why: '$e^{2x - y} = e^{2x}\\cdot e^{-y}$ 로 갈라지므로 $e^{y}\\,dy = e^{2x}\\,dx$ 로 분리됩니다. 나머지 셋은 합이 함수 안에 갇혀 있거나 합 자체라서 곱으로 쓸 수 없습니다.' } },

    { tag: '유도', title: '왜 양변을 따로 적분해도 될까',
      html: '<p>변수분리의 핵심 계산을 연쇄법칙만으로 정당화해 봅시다. $y(x)$ 가 해이고 $h(y) \\ne 0$ 이라고 가정합니다.</p>',
      steps: [
        '<b>1단계.</b> 출발: 모든 $x$ 에서 $y\'(x) = g(x)\\,h\\big(y(x)\\big)$.',
        '<b>2단계.</b> 양변을 $h(y)$ 로 나눕니다($h \\ne 0$ 이라 가능): $$\\frac{1}{h\\big(y(x)\\big)}\\,y\'(x) = g(x)$$ 이제 왼쪽에는 $y$ 에 관한 것만, 오른쪽에는 $x$ 에 관한 것만 있습니다.',
        '<b>3단계.</b> 양변을 $x$ 로 적분합니다: $$\\int \\frac{1}{h(y(x))}\\,y\'(x)\\,dx = \\int g(x)\\,dx$$',
        '<b>4단계.</b> 왼쪽은 치환적분($u = y(x)$, $du = y\'(x)\\,dx$) 그대로입니다: $$\\int \\frac{1}{h(y(x))}\\,y\'(x)\\,dx = \\int \\frac{dy}{h(y)}$$',
        '<b>5단계.</b> 결론: $H(y) = \\int \\frac{dy}{h(y)}$, $G(x) = \\int g(x)\\,dx$ 라 하면 $$H(y) = G(x) + C$$ "$dy$ 와 $dx$ 를 떼어 양쪽에 둔다"는 손놀림은 2~4단계를 줄여 쓴 것입니다. $\\frac{dy}{dx}$ 가 진짜 분수라서가 아닙니다.',
      ] },

    { tag: '숫자로 먼저', title: '원이 맞는지 계산으로',
      html: '<p>첫 카드의 예측을 계산으로 확인합니다. $\\dfrac{dy}{dx} = -\\dfrac{x}{y}$, $y(0) = 5$.</p>',
      mount: el => createSlopeField(el, { x: [-6, 6], y: [-6, 6], width: 400, height: 400, F: (x, y) => -x / y, density: 17,
        start: { x: 0, y: 5 }, exact: (x0, y0) => EQS.circ.exact(x0, y0).f,
        draw: (g, s, info) => `${c(COL.tan, '수치 해')}와 ${c(COL.f, '공식 해(점선)')}: $x^2 + y^2 = ${fmt(info.x0 ** 2 + info.y0 ** 2, 3)}$` }),
      steps: [
        '<b>분리.</b> 양변에 $y$ 를 곱해 $y$ 는 왼쪽, $x$ 는 오른쪽으로: $y\\,dy = -x\\,dx$.',
        '<b>적분.</b> $\\displaystyle\\int y\\,dy = \\int -x\\,dx$ 에서 $\\tfrac12y^2 = -\\tfrac12x^2 + C$.',
        '<b>정리.</b> 2를 곱하고 옮기면 $x^2 + y^2 = 2C$. 오른쪽은 그냥 상수이므로 $r^2$ 으로 다시 이름 붙입니다: $x^2 + y^2 = r^2$. 정말로 원입니다.',
        '<b>초기조건.</b> $(0, 5)$ 를 넣으면 $r^2 = 25$, 즉 반지름 5인 원. 위 그림에서 점을 옮기면 반지름이 바뀝니다.',
        '<b>주의.</b> 해는 함수여야 하므로 원 전체가 아니라 위쪽 반원 $y = \\sqrt{25 - x^2}$ 입니다. $y = 0$ 에서는 우변 $-\\frac{x}{y}$ 가 정의되지 않아 해가 거기서 끝납니다.',
      ] },

    { tag: '일반화', title: '세 단계 절차',
      html: `<p>유도를 정리하면 변수분리형은 언제나 같은 세 단계로 풉니다.</p>
        <p class="big-idea">$$\\frac{dy}{dx} = g(x)\\,h(y) \\ \\Longrightarrow\\ \\int \\frac{dy}{h(y)} = \\int g(x)\\,dx + C$$</p>`,
      steps: [
        '<b>분리.</b> $y$ 가 들어간 것은 모두 $dy$ 쪽으로, $x$ 가 들어간 것은 모두 $dx$ 쪽으로: $\\frac{1}{h(y)}\\,dy = g(x)\\,dx$.',
        '<b>적분.</b> 양변의 부정적분을 구합니다. 적분상수는 한쪽에 하나만 붙입니다. 양쪽에 $C_1$, $C_2$ 를 붙여도 옮기면 $C_2 - C_1$ 이라는 상수 하나가 되기 때문입니다.',
        `<b>초기조건.</b> 주어진 점을 넣어 $C$ 를 정하고, 가능하면 $y = \\cdots$ 꼴로 정리합니다. 원처럼 $y$ 로 깔끔히 풀리지 않으면 $x^2 + y^2 = 25$ 같은 ${term('음함수 해', 'implicit solution')}로 둬도 됩니다.`,
        '<b>점검.</b> 나눗셈에서 $h(y_0) = 0$ 인 경우를 빼먹었는지 확인합니다. 다음 카드의 주제입니다.',
      ] },

    { tag: '직접 해 보기', title: '공식 해와 수치 해 겹쳐 보기',
      html: `<p>방정식을 고르고 ${c(COL.df, '주황 초기점')}을 끌어 보세요. ${c(COL.tan, '실선')}은 기울기장을 따라 그린 수치 해, ${c(COL.f, '점선')}은 변수분리로 얻은 공식입니다. 둘이 겹치면 공식이 맞습니다.</p>
        <p>초기점을 옮기면 공식의 상수도 바뀝니다. $y\' = x/y$ 에서는 $y^2 - x^2$ 이 상수인 ${term('쌍곡선', 'hyperbola')}이 나옵니다.</p>`,
      mount: el => createSlopeField(el, { x: [-4, 4], y: [-4, 4], height: 400, width: 400, state: { which: 'circ' }, F: (x, y, s) => EQS[s.which].F(x, y),
        start: { x: 1, y: 2 },
        exact: (x0, y0, s) => EQS[s.which].exact(x0, y0).f,
        controls: `<label class="row">방정식 <select data-s="which">${Object.entries(EQS).map(([k, E]) => `<option value="${k}">${E.tex}</option>`).join('')}</select></label>`,
        draw: sepInfo }) },

    { tag: '일반화', title: '나눗셈이 잃어버리는 해',
      html: `<p>분리 단계에서 $h(y)$ 로 나눴습니다. 나눗셈은 0이 아닐 때만 할 수 있으므로, $h(y_0) = 0$ 인 높이는 계산에서 슬쩍 빠집니다. 그런데 바로 그 높이의 상수함수 $y = y_0$ 은 $y\' = 0 = g(x)h(y_0)$ 이라 <b>해</b>입니다. 레슨 1의 평형해입니다.</p>
        <p>예: $\\dfrac{dy}{dx} = y^2$. 분리하면 $\\frac{dy}{y^2} = dx$, 적분하면 $-\\frac1y = x + C$, 즉 $y = -\\dfrac{1}{x + C}$. 이 식은 어떤 $C$ 를 넣어도 0이 되지 않습니다. 그래서 평형해 $y = 0$ 은 <b>따로</b> 적어 줘야 합니다.</p>`,
      mount: el => createSlopeField(el, { x: [-3, 2], y: [-2, 6], width: 440, height: 320, F: (x, y) => y * y, density: 17,
        start: { x: 0, y: 1 }, // 공식 해는 점근선 x0 + 1/y0 에서 초기점 쪽 가지만 그린다(반대쪽 가지는 이 해가 아님)
        exact: (x0, y0) => (y0 ? x => ((x - x0 - 1 / y0) * y0 < 0 ? 1 / (1 / y0 - (x - x0)) : NaN) : () => 0),
        draw: (g, s, info) => { g.hline(0, COL.ddf, 2.5, []); if (info.y0 > 0) g.vline(info.x0 + 1 / info.y0, COL.df, 1.5);
          return `${c(COL.ddf, '평형해 $y = 0$')}: 공식 $y = -\\frac{1}{x + C}$ 에는 들어 있지 않습니다.<br>${info.y0 > 0 ? c(COL.df, `세로 점선 $x = ${fmt(info.x0 + 1 / info.y0, 3)}$`) + ': 해가 무한대로 터지는 곳' : '<span class="muted">초기점을 $x$축 위로 옮겨 보세요.</span>'}`; } }) },

    { tag: '일반화', title: '유한한 시간에 터지는 해',
      html: `<p>앞 카드의 예에는 놀라운 점이 하나 더 있습니다. $y(0) = 1$ 이면 $y = \\frac{1}{1 - x}$ 인데, $x = 1$ 에 다가가면 무한대로 터집니다. 앞 카드 그림의 ${c(COL.df, '세로 점선')}이 그 자리입니다.</p>
        <p>우변 $y^2$ 은 어디서나 매끄러운데도 해가 유한한 시간에 끝날 수 있다는 뜻입니다.</p>`,
      check: { kind: 'numeric', answer: 2, expected: '2',
        prompt: '$\\dfrac{dy}{dx} = y^2$, $y(0) = 1$ 의 해에서 $y(0.5)$ 는?',
        hint: '$-\\frac1y = x + C$ 에 $(0, 1)$ 을 넣으면 $C = -1$ 입니다.',
        why: '$C = -1$ 이므로 $-\\frac1y = x - 1$, 즉 $y = \\dfrac{1}{1 - x}$. $x = 0.5$ 이면 $y = \\dfrac{1}{0.5} = 2$. 출발값 1에서 $x$ 가 절반 갔을 뿐인데 두 배가 되었고, $x = 1$ 에서는 무한대가 됩니다.' } },

    { tag: '일반화', title: '절댓값과 상수 정리하기',
      html: `<p>$\\int \\frac{dy}{y} = \\ln|y|$ 가 나오는 경우는 정리하는 요령이 있습니다. $\\dfrac{dy}{dx} = 2xy$ 로 연습합니다. 분리·적분하면 $\\ln|y| = x^2 + C$ 이고, 양변에 지수를 씌우면 $|y| = e^C e^{x^2}$ 입니다.</p>
        <p>$|y|$ 를 풀면 $y = \\pm e^C e^{x^2}$. 여기서 $\\pm e^C$ 를 새 상수 $A$ 로 묶습니다. $e^C$ 는 0이 아닌 양수 전부를 가지므로 $A$ 는 0이 아닌 모든 실수이고, 잃어버렸던 평형해 $y = 0$ 까지 $A = 0$ 으로 넣으면 결국 $y = Ae^{x^2}$ ($A$ 는 임의의 실수) 하나로 모든 해를 씁니다.</p>` },

    { tag: '일반화', title: '하나의 식에 담긴 모든 해',
      html: '<p>슬라이더로 $A$ 를 바꿔 보세요. $A \\gt 0$, $A \\lt 0$, 그리고 평형해인 $A = 0$ 이 모두 $y = Ae^{x^2}$ 한 식에 들어 있습니다.</p>',
      mount: el => createGraph(el, { x: [-2, 2], y: [-4, 4], width: 460, height: 320, state: { A: 1 },
        controls: '<label class="row">A <input type="range" min="-2" max="2" step="0.5" data-s="A"> <b data-out="A"></b></label>',
        draw: famDraw }) },

    { tag: '흔한 오해', title: '계산 과정의 오해',
      html: `<div class="note warn"><b>오해 1. "$\\frac{dy}{dx}$ 는 분수니까 떼어 내도 된다"</b>
          결과는 맞지만 이유가 틀렸습니다. $\\frac{dy}{dx}$ 는 극한이고, 떼어 쓰는 것은 "나누고, $x$ 로 적분하고, 치환한다"의 줄임 표기입니다. 이유를 알아야 어디서 조건($h \\ne 0$)이 필요한지 보입니다.</div>
        <div class="note warn"><b>오해 2. "초기조건은 마지막에 $y = \\cdots$ 로 정리한 다음에만 넣는다"</b>
          적분 직후 $\\ln|y| = x^2 + C$ 단계에서 넣는 편이 더 쉬울 때가 많습니다. 어느 단계에서 넣어도 같은 해가 나옵니다.</div>` },

    { tag: '흔한 오해', title: '분리 가능성에 대한 오해',
      html: `<div class="note warn"><b>오해 3. "$x$ 와 $y$ 가 둘 다 들어 있으면 분리할 수 없다"</b>
          $2xy$, $e^{x+y} = e^xe^y$, $\\frac{x^2}{\\sin y}$ 는 둘 다 들어 있지만 곱으로 갈라집니다. 기준은 "곱으로 떨어지는가"입니다.</div>
        <div class="note warn"><b>오해 4. "답은 꼭 $y = \\cdots$ 꼴이어야 한다"</b>
          $x^2 + y^2 = 25$ 처럼 $x$ 와 $y$ 의 관계식(음함수 해)도 완전한 답입니다. 억지로 $y$ 에 대해 풀다가 $\\pm$ 부호를 잘못 고르는 실수가 더 흔합니다. 초기조건이 어느 쪽 가지인지 알려 줍니다.</div>` },

    { tag: '풀이 예제', title: '지수 안에 x²이 들어가는 해',
      html: '<p>문제: $\\dfrac{dy}{dx} = 2xy$, $y(0) = 3$ 을 풀어라. 먼저 직접 풀어 본 뒤 펼쳐 보세요.</p>',
      steps: [
        '분리: $\\dfrac{dy}{y} = 2x\\,dx$ ($y = 0$ 은 평형해로 따로 기억).',
        '적분: $\\ln|y| = x^2 + C$.',
        '정리: $y = Ae^{x^2}$ ($A$ 는 임의의 실수, 앞 카드의 요령).',
        '초기조건: $y(0) = Ae^0 = A = 3$ 이므로 $y = 3e^{x^2}$.',
        '확인: $y\' = 3e^{x^2}\\cdot 2x = 2x\\cdot y$ 로 성립합니다. 수치로도 $y(1) = 3e \\approx 8.155$ 이고, 컴퓨터로 기울기장을 따라가 얻은 값과 일치합니다.',
      ] },

    { tag: '풀이 예제', title: '삼각함수가 섞인 경우',
      html: '<p>문제: $\\dfrac{dy}{dx} = (1 + y^2)\\cos x$, $y(0) = 0$ 을 풀고 $y\\left(\\frac{\\pi}{2}\\right)$ 를 구하라.</p>',
      steps: [
        '분리: $\\dfrac{dy}{1 + y^2} = \\cos x\\,dx$. 여기서는 $1 + y^2$ 이 결코 0이 아니므로 잃어버리는 평형해가 없습니다.',
        '적분: 왼쪽은 $\\arctan y$, 오른쪽은 $\\sin x$. 따라서 $\\arctan y = \\sin x + C$.',
        '초기조건: $\\arctan 0 = \\sin 0 + C$ 에서 $C = 0$.',
        '정리: $y = \\tan(\\sin x)$. $\\sin x$ 는 $-1$ 과 $1$ 사이에만 있으므로 $\\tan$ 이 터지는 $\\pm\\frac{\\pi}{2}$ 에 닿지 않아, 해는 모든 $x$ 에서 정의됩니다.',
        '값: $y\\left(\\frac{\\pi}{2}\\right) = \\tan 1 \\approx 1.557$.',
      ] },

    { tag: 'AI 연결', title: '공식 해가 있는 드문 경우가 이론을 만든다',
      html: `<p>신경망 학습의 기울기 흐름 $\\theta\' = -\\nabla L(\\theta)$ 는 거의 언제나 공식 해가 없습니다. 손실 지형이 너무 복잡하기 때문입니다. 그래서 실제로는 이 단원의 마지막 레슨에서 볼 수치 방법(오일러 방법, 곧 경사하강법)으로 한 걸음씩 따라갑니다.</p>
        <p>그런데 예외적으로 풀리는 경우가 이론의 뼈대가 됩니다. 손실이 이차식 $L = \\frac{\\lambda}{2}\\theta^2$ 이면 기울기 흐름은 $\\theta\' = -\\lambda\\theta$ 이고, 변수분리로 $\\theta(t) = \\theta_0e^{-\\lambda t}$ 를 얻습니다.</p>
        <p>이 식이 말하는 것은 분명합니다. 곡률 $\\lambda$ 가 큰 방향일수록 최솟값에 빨리 다가가고, 곡률이 작은 방향은 느리게 수렴합니다. 실제 손실도 최솟값 근처에서는 이차식처럼 보이므로, "왜 어떤 방향은 학습이 느린가"를 설명하는 최적화 이론의 출발점이 됩니다.</p>` },
  ],
  extras: [
    { kind: 'rigor', title: '"dy 와 dx 를 떼어 내는" 것이 정당한 이유',
      html: `<p>$dy/dx$ 는 분수가 아니지만, 계산은 연쇄법칙으로 정당화됩니다. $H(y) = \\int \\frac{dy}{h(y)}$, $G(x) = \\int g(x)\\,dx$ 라 하자. $y(x)$ 가 해이고 $h(y(x)) \\ne 0$ 이면</p>
        $$\\frac{d}{dx}H(y(x)) = \\frac{1}{h(y(x))}\\,y'(x) = g(x) = G'(x)$$
        <p>따라서 $H(y(x)) - G(x)$ 는 상수, 즉 $H(y) = G(x) + C$ 입니다. ∎ 거꾸로, 이 식을 만족하는 미분 가능한 $y(x)$ 는 (음함수 미분으로) 해가 됩니다.</p>` },
  ],
  practice: { count: 7, generators },
};
