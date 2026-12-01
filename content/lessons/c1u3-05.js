// C1-U3 도함수: 연쇄법칙과 심화 · 레슨 5: 활성함수의 도함수
// 카드형(2026-12-01): 왜 필요한가(비선형성, 역전파의 통행료) → 숫자로 먼저(시그모이드 표) → 유도(σ′ = σ(1 − σ)) → tanh·ReLU·부드러운 변형 → 기울기 소실을 식과 숫자로 → 오해 → 예제 → AI 연결(활성함수 선택, 출력층의 교차 엔트로피).
// 범위: 1변수 활성함수의 도함수와 그 곱. 행렬 가중치가 있는 층의 역전파는 선형대수·다변수 단원에서 다룬다.
import { createGraph, COL, fmt } from '../../js/viz/graph.js';
import { P as PAL } from '../../js/viz/palette.js';
import { createComputeGraph } from '../../js/viz/compute-graph.js';
import { randInt, nonzero, pick, shuffle } from '../../js/practice/engine.js';
import { terms } from '../../js/core/term.js';

const term = terms();
const c = (col, s) => `<span style="color:${col}">${s}</span>`; // 그림 속 색과 같은 색으로 글자 칠하기
const paren = k => (k < 0 ? `(${k})` : String(k));
const sig = x => 1 / (1 + Math.exp(-x));
const dsig = x => sig(x) * (1 - sig(x));
// GELU(x) = x·Φ(x). Φ는 erf 근사(Abramowitz–Stegun 7.1.26, 오차 1.5e-7 이하)로 계산해 표의 공식 Φ + xφ 와 맞춘다
const erf = x => { const t = 1 / (1 + 0.3275911 * Math.abs(x)), y = 1 - ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x); return x < 0 ? -y : y; };
const Phi = x => 0.5 * (1 + erf(x / Math.SQRT2)), phi = x => Math.exp(-x * x / 2) / Math.sqrt(2 * Math.PI);
const gelu = x => x * Phi(x), dgelu = x => Phi(x) + x * phi(x);
const sci = (x, d = 2) => { const [m, e] = x.toExponential(d).split('e'); return `${m} \\times 10^{${+e}}`; }; // 수식 안에서 "e-6"의 e가 자연상수로 읽히지 않게

const ACT = {
  sigmoid: { label: 'sigmoid σ', f: sig, df: dsig, tex: "\\sigma' = \\sigma(1 - \\sigma)" },
  tanh: { label: 'tanh', f: Math.tanh, df: x => 1 - Math.tanh(x) ** 2, tex: "\\tanh' = 1 - \\tanh^2" },
  relu: { label: 'ReLU', f: x => Math.max(0, x), df: x => (x > 0 ? 1 : 0), kink: true, tex: "\\mathrm{ReLU}' = \\begin{cases} 1 & x > 0 \\\\ 0 & x < 0 \\end{cases}" },
  leaky: { label: 'Leaky ReLU (0.1)', f: x => (x > 0 ? x : 0.1 * x), df: x => (x > 0 ? 1 : 0.1), kink: true, tex: "f' = 1\\ (x > 0),\\ 0.1\\ (x < 0)" },
  softplus: { label: 'softplus', f: x => Math.log1p(Math.exp(x)), df: sig, tex: "\\big(\\ln(1 + e^x)\\big)' = \\sigma(x)" },
  gelu: { label: 'GELU', f: gelu, df: dgelu, tex: "\\mathrm{GELU}(x) = x\\,\\Phi(x)" },
};

function actDraw(g, s) {
  const A = ACT[s.which], P = s.points.P, x = P.x;
  P.y = A.f(x);
  // 기울기가 거의 0인 구간(포화)에 옅은 음영
  const step = (g.X[1] - g.X[0]) / 200;
  for (let t = g.X[0]; t < g.X[1]; t += step) if (Math.abs(A.df(t + step / 2)) < 0.05) g.rect(t, g.Y[0], step, g.Y[1] - g.Y[0], PAL.inkSoft);
  g.fn(A.f, COL.f, 2.5);
  if (A.kink) { g.fn(A.df, COL.df, 2.5, null, g.X[0], -1e-9); g.fn(A.df, COL.df, 2.5, null, 1e-9, g.X[1]); }
  else g.fn(A.df, COL.df, 2.5);
  const m = A.df(x);
  g.line(x, P.y, m, COL.tan, 1.5);
  g.dot(x, m, COL.df, 6);
  const atKink = A.kink && Math.abs(x) < 1e-9;
  return `${c(COL.f, `$f(${fmt(x, 2)}) = ${fmt(P.y, 3)}$`)}<br>
    ${c(COL.df, `$f'(${fmt(x, 2)}) = ${atKink ? '\\text{정의 안 됨 (관례상 0)}' : fmt(m, 3)}$`)}<br>
    $${A.tex}$<br>
    ${s.n}층을 지나면 $\\big(f'\\big)^{${s.n}} =$ <b>${fmt(m ** s.n, 6)}</b>
    <br><span class="muted">음영 구간: 기울기가 0.05보다 작은 포화 구간</span>`;
}
// '직접 해 보기' 두 카드가 같은 그림을 쓴다
const actGraph = el => createGraph(el, { x: [-5, 5], y: [-1.5, 3], state: { which: 'sigmoid', n: 1 },
  points: [{ id: 'P', x: 1, on: () => 0, color: COL.f, label: 'P', draggable: true }],
  controls: `<label class="row">활성함수 <select data-s="which">${Object.entries(ACT).map(([k, A]) => `<option value="${k}">${A.label}</option>`).join('')}</select></label>
    <label class="row">층 수 n <input type="range" min="1" max="20" step="1" data-s="n"><b data-out="n"></b></label>`,
  draw: actDraw });

// 뉴런 하나: a = σ(w x + b), L = (a − t)²
const neuron = (x = 1, w = 2) => [
  { id: 'x', name: 'x', input: true, value: x, range: [-3, 3, 0.5], pos: [0.07, 0.25] },
  { id: 'w', name: 'w', input: true, value: w, range: [-4, 4, 0.5], pos: [0.07, 0.72] },
  { id: 'b', name: 'b', input: true, value: 0, range: [-3, 3, 0.5], pos: [0.3, 0.86] },
  { id: 't', name: 't', input: true, value: 0, range: [0, 1, 1], pos: [0.7, 0.86] },
  { id: 'm', name: 'm', op: '×', in: ['w', 'x'], f: (w_, x_) => w_ * x_, d: (w_, x_) => [x_, w_], tex: 'w\\,x', pos: [0.27, 0.45] },
  { id: 'z', name: 'z', op: '+', in: ['m', 'b'], f: (m, b) => m + b, d: () => [1, 1], tex: 'm + b', pos: [0.45, 0.5] },
  { id: 'a', name: 'a', op: 'σ', in: ['z'], f: sig, d: z => [dsig(z)], tex: '\\sigma(z)', pos: [0.62, 0.5] },
  { id: 'e', name: 'e', op: '−', in: ['a', 't'], f: (a, t) => a - t, d: () => [1, -1], tex: 'a - t', pos: [0.78, 0.5] },
  { id: 'L', name: 'L', op: '²', in: ['e'], f: e => e * e, d: e => [2 * e], tex: 'e^2', pos: [0.93, 0.5] },
];

// 시그모이드 네 겹: a1 = σ(x), a2 = σ(a1), ...
const sigChain = () => [
  { id: 'x', name: 'x', input: true, value: 0, range: [-4, 4, 0.5], pos: [0.07, 0.5] },
  ...[1, 2, 3, 4].map(k => ({ id: `a${k}`, name: `a${k}`, op: 'σ', in: [k === 1 ? 'x' : `a${k - 1}`], f: sig, d: z => [dsig(z)],
    tex: `\\sigma(${k === 1 ? 'x' : `a_${k - 1}`})`, pos: [0.07 + 0.22 * k, 0.5] })),
];

// ---------- 숫자로 먼저: 시그모이드 표 ----------
const ZS = [-6, -4, -2, 0, 2, 4, 6];
const sigTable = `<table class="numtab">
  <tr><th>$z$</th>${ZS.map(z => `<td>${z}</td>`).join('')}</tr>
  <tr><th>${c(COL.f, '$\\sigma(z)$')}</th>${ZS.map(z => `<td>${sig(z).toFixed(4)}</td>`).join('')}</tr>
  <tr><th>${c(COL.df, "$\\sigma'(z)$")}</th>${ZS.map(z => `<td>${dsig(z).toFixed(4)}</td>`).join('')}</tr></table>`;

// ---------- 비교 표: 최대 기울기와 x = −3 에서의 기울기 ----------
const maxOn = df => { let m = -Infinity; for (let x = -8; x <= 8; x += 0.001) m = Math.max(m, df(x)); return m; };
const CMP = ['sigmoid', 'tanh', 'relu', 'leaky', 'softplus', 'gelu'];
const DTEX = { sigmoid: '\\sigma(1 - \\sigma)', tanh: '1 - \\tanh^2 x', relu: '1\\ (x \\gt 0),\\ 0\\ (x \\lt 0)', leaky: '1\\ (x \\gt 0),\\ 0.1\\ (x \\lt 0)', softplus: '\\sigma(x)', gelu: '\\Phi(x) + x\\,\\varphi(x)' };
const cmpTable = `<table class="result"><tr><th>함수</th><th>도함수</th><th>최대 기울기</th><th>$x = -3$ 에서</th></tr>
  ${CMP.map(k => `<tr><td>${ACT[k].label}</td><td>$${DTEX[k]}$</td><td>${k === 'softplus' ? '1에 다가감' : fmt(maxOn(ACT[k].df), 3)}</td><td>${fmt(ACT[k].df(-3), 4)}</td></tr>`).join('')}</table>`;
function cmpDraw(g) {
  g.fn(dsig, COL.df, 2.5); g.fn(ACT.tanh.df, COL.sec, 2.5);
  g.fn(ACT.relu.df, COL.tan, 2.5, null, g.X[0], -1e-9); g.fn(ACT.relu.df, COL.tan, 2.5, null, 1e-9, g.X[1]);
  g.fn(ACT.gelu.df, COL.ddf, 2.5, [6, 4]);
  return `${c(COL.df, "$\\sigma'$")} &nbsp; ${c(COL.sec, "$\\tanh'$")} &nbsp; ${c(COL.tan, "$\\mathrm{ReLU}'$")} &nbsp; ${c(COL.ddf, "$\\mathrm{GELU}'$ (점선)")}`;
}

// ---------- 기울기 소실: 0.25ⁿ ----------
const NS = [1, 5, 10, 20];
const vanishTable = `<table class="numtab">
  <tr><th>층 수 $n$</th>${NS.map(n => `<td>${n}</td>`).join('')}</tr>
  <tr><th>시그모이드 최대 $0.25^n$</th>${NS.map(n => `<td>${(0.25 ** n).toExponential(2)}</td>`).join('')}</tr>
  <tr><th>tanh·ReLU 최대 $1^n$</th>${NS.map(() => '<td>1</td>').join('')}</tr></table>`;

// ---------- 풀이 예제: 시그모이드 뉴런 x = 1, w = 2, b = 0, t = 0 ----------
const EX = (() => { const z = 2, a = sig(z), e = a, L = e * e, gA = 2 * e, sp = dsig(z), gZ = gA * sp; return { z, a, L, gA, sp, gZ, gW: gZ * 1 }; })();
const SAT = (() => { const z = 12, a = sig(z), sp = dsig(z); return { a, sp, gZ: 2 * a * sp, gW: 2 * a * sp * 3 }; })();

// ---------- 연습 문제 ----------
const WHY = [ // [질문, 정답, 오답들, 해설]
  ['시그모이드 층을 많이 쌓으면 입력 쪽 층의 기울기가 거의 0이 되는 이유는?',
    '역전파에서 층마다 $\\sigma\'$ 가 곱해지는데 $\\sigma\'$ 는 많아야 $0.25$ 라서, 곱이 층 수에 따라 지수적으로 작아지기 때문',
    ['시그모이드의 출력이 항상 0이기 때문', '시그모이드는 미분할 수 없기 때문', '층이 많으면 순전파 값이 커지기 때문'],
    '연쇄법칙에 따라 기울기는 층마다의 국소 미분의 곱입니다. $0.25^{10} \\approx 10^{-6}$ 이므로 열 층만 지나도 백만분의 1 이하로 줄어듭니다.'],
  ['ReLU가 깊은 신경망에서 시그모이드보다 기울기를 잘 전달하는 이유는?',
    '켜져 있는($x \\gt 0$) ReLU의 도함수는 정확히 1이라 기울기를 줄이지 않고 통과시키기 때문',
    ['ReLU의 도함수는 항상 1이기 때문', 'ReLU는 출력이 0과 1 사이라서', 'ReLU는 비선형이 아니기 때문'],
    '켜진 ReLU는 배율 1이라 곱이 줄지 않습니다. 대신 꺼진($x \\lt 0$) ReLU는 배율 0이라 기울기를 완전히 막습니다. 그래서 "죽은 ReLU" 문제가 생깁니다.'],
  ['역전파할 때 $\\sigma\'(z)$ 를 $z$ 없이 출력 $a = \\sigma(z)$ 만으로 계산할 수 있는 이유는?',
    '$\\sigma\'(z) = \\sigma(z)\\big(1 - \\sigma(z)\\big) = a(1 - a)$ 로, 도함수가 출력값의 식이기 때문',
    ['$\\sigma\'$ 는 상수 $0.25$ 이기 때문', '$z$ 와 $a$ 가 같은 값이기 때문', '시그모이드는 역함수가 없기 때문'],
    '순전파에서 저장해 둔 출력 $a$ 하나로 $a(1 - a)$ 를 바로 계산할 수 있어 지수함수를 다시 계산할 필요가 없습니다. tanh도 $1 - a^2$ 으로 같습니다.'],
  ['활성함수 없이 선형 층 $y = w_2(w_1 x)$ 만 여러 개 쌓으면 표현력이 늘지 않는 이유는?',
    '선형 함수를 합성해도 다시 선형 함수($y = (w_2 w_1)x$)라서 층 하나와 같기 때문',
    ['선형 층은 미분할 수 없기 때문', '가중치가 서로 상쇄되어 0이 되기 때문', '선형 층은 역전파가 되지 않기 때문'],
    '$w_2(w_1 x) = (w_2 w_1)x$ 이므로 층이 몇 개든 직선 하나입니다. 층 사이에 비선형 활성함수를 넣어야 깊이가 의미를 가집니다.'],
];

const generators = [
  rng => { // σ′ = σ(1 − σ)
    const s = pick(rng, [0.1, 0.2, 0.3, 0.5, 0.6, 0.8, 0.9]), ans = +(s * (1 - s)).toFixed(6);
    return {
      kind: 'numeric', answer: ans, tol: 1e-4, expected: String(ans),
      prompt: `어떤 입력 $z$에서 $\\sigma(z) = ${s}$ 이다. $\\sigma'(z)$ 는?`,
      hints: ["$\\sigma'(z) = \\sigma(z)\\big(1 - \\sigma(z)\\big)$: 출력값만 알면 됩니다.", `$${s}\\times(1 - ${s})$`],
      solution: `$${s}\\times ${+(1 - s).toFixed(2)} = ${ans}$. 역전파 때 $z$를 다시 계산하지 않고 저장해 둔 출력만으로 기울기를 구할 수 있습니다.`,
    };
  },
  rng => { // tanh′ = 1 − tanh²
    const t = pick(rng, [0, 0.5, -0.5, 0.6, -0.8, 0.9, 0.2]), ans = +(1 - t * t).toFixed(6);
    return {
      kind: 'numeric', answer: ans, tol: 1e-4, expected: String(ans),
      prompt: `$\\tanh(z) = ${t}$ 일 때 $\\dfrac{d}{dz}\\tanh(z)$ 는?`,
      hints: ["$\\tanh'(z) = 1 - \\tanh^2(z)$", `$1 - (${t})^2$`],
      solution: `$1 - (${t})^2 = ${ans}$${Math.abs(t) >= 0.8 ? '. 출력이 ±1에 가까우면(포화) 기울기가 작아집니다.' : ''}`,
    };
  },
  rng => { // 성질 → 활성함수
    const k = randInt(rng, 0, 3);
    const props = ['$x \\lt 0$ 에서 도함수가 정확히 0이고, $x \\gt 0$ 에서 1이다.', '도함수의 최댓값이 $0.25$ ($x = 0$ 에서)이다.', '도함수의 최댓값이 $1$ ($x = 0$ 에서)이고 출력이 $(-1, 1)$ 사이다.', '$x \\lt 0$ 에서도 도함수가 0이 아닌 작은 상수(예: 0.01)라 뉴런이 죽지 않는다.'];
    const choices = ['ReLU', 'sigmoid', 'tanh', 'Leaky ReLU'];
    return {
      kind: 'choice', choices, answer: String(k), expected: String(k),
      prompt: `다음 성질을 가진 활성함수는? <br>${props[k]}`,
      hints: [`레슨의 그림에서 각 함수의 ${c(COL.df, '도함수 곡선')}을 떠올려 보세요.`, "$\\sigma'(0) = \\frac14$, $\\tanh'(0) = 1$"],
      solution: [`ReLU: 음수 쪽이 평평해서 기울기 0. 입력이 계속 음수인 뉴런은 학습이 멈춥니다("죽은 ReLU").`, `sigmoid: $\\sigma'(0) = \\frac12\\cdot\\frac12 = \\frac14$.`, `tanh: $\\tanh'(0) = 1 - 0^2 = 1$.`, `Leaky ReLU: 음수 쪽 기울기가 0이 아니라서 죽은 뉴런 문제를 줄입니다.`][k],
    };
  },
  rng => { // 2층 ReLU 네트워크의 기울기
    const w1 = nonzero(rng, -3, 3), w2 = nonzero(rng, -3, 3), x = nonzero(rng, -2, 2);
    const h = Math.max(0, w1 * x), active1 = w1 * x > 0, active2 = w2 * h > 0;
    const ans = active1 && active2 ? w1 * w2 : 0;
    return {
      kind: 'numeric', answer: ans, expected: String(ans),
      prompt: `$y = \\mathrm{ReLU}\\big(${paren(w2)}\\cdot\\mathrm{ReLU}(${paren(w1)}\\,x)\\big)$ 일 때 $x = ${x}$ 에서 $\\dfrac{dy}{dx}$ 는?`,
      hints: ['순전파로 각 ReLU의 입력이 양수인지(켜짐) 음수인지(꺼짐) 먼저 확인하세요.', '켜진 ReLU의 도함수는 1, 꺼진 ReLU는 0. 연쇄법칙으로 모두 곱합니다.'],
      solution: `안쪽 입력 $${w1}\\cdot${paren(x)} = ${w1 * x}$ → ${active1 ? '켜짐' : '꺼짐'}, $h = ${h}$. 바깥 입력 $${w2}\\cdot ${h} = ${w2 * h}$ → ${active2 ? '켜짐' : '꺼짐'}. ${ans ? `$\\frac{dy}{dx} = 1\\cdot${paren(w2)}\\cdot 1\\cdot${paren(w1)} = ${ans}$` : '꺼진 ReLU가 하나라도 있으면 기울기가 0입니다.'}`,
    };
  },
  rng => { // 시그모이드 층을 쌓으면 기울기 소실
    const n = randInt(rng, 2, 5), ans = 0.25 ** n;
    return {
      kind: 'numeric', answer: ans, tol: ans * 0.01, expected: String(ans),
      prompt: `시그모이드 층 ${n}개를 연달아 통과한다($a_{k} = \\sigma(a_{k-1})$). 각 층의 국소 미분 $\\sigma'$ 은 어디서든 $\\sigma'(0) = 0.25$ 를 넘지 않는다. 출력의 입력에 대한 기울기의 <b>상한</b>은 얼마인가? <span class="muted">(소수로)</span>`,
      hints: ["각 층의 배율은 많아야 $\\sigma'(0) = 0.25$", `연쇄법칙: 배율 ${n}개를 곱합니다.`],
      solution: `$0.25^{${n}} = ${ans}$. 실제 기울기는 이보다도 작습니다. 층이 늘수록 기울기가 지수적으로 사라집니다. 이것이 깊은 네트워크에서 시그모이드 대신 ReLU를 쓰는 이유 중 하나입니다.`,
    };
  },
  rng => { // 여러 단계: 시그모이드 뉴런의 ∂L/∂w
    const a = pick(rng, [0.2, 0.5, 0.8, 0.9]), t = pick(rng, [0, 1]), x = pick(rng, [1, 2, -1, 3]);
    const gA = 2 * (a - t), sp = a * (1 - a), ans = +(gA * sp * x).toFixed(6);
    return {
      kind: 'numeric', answer: ans, tol: 1e-4, expected: String(ans),
      prompt: `뉴런 $z = wx + b$, $a = \\sigma(z)$, 손실 $L = (a - t)^2$ 에서 $x = ${x}$, 정답 $t = ${t}$ 이고, 순전파 결과 $a = ${a}$ 였다. $\\dfrac{\\partial L}{\\partial w}$ 를 구하세요. <span class="muted">(소수로)</span>`,
      hints: [
        `1단계: $\\dfrac{\\partial L}{\\partial a} = 2(a - t) = ${+gA.toFixed(6)}$.`,
        `2단계: 시그모이드 노드의 국소 미분 $\\sigma'(z) = a(1 - a) = ${+sp.toFixed(6)}$. 곱하면 $\\dfrac{\\partial L}{\\partial z}$.`,
        '3단계: 덧셈 노드는 그대로 통과, 곱셈 노드 $wx$ 에서 $w$ 쪽으로는 상대편 값 $x$ 를 곱합니다.',
      ],
      solution: `$\\dfrac{\\partial L}{\\partial w} = 2(a - t)\\cdot a(1 - a)\\cdot x = ${+gA.toFixed(6)}\\times ${+sp.toFixed(6)}\\times ${paren(x)} = ${ans}$`,
    };
  },
  rng => { // "왜?" 개념 문제
    const [prompt, right, wrongs, why] = pick(rng, WHY);
    const choices = shuffle(rng, [right, ...wrongs]);
    const k = String(choices.indexOf(right));
    return { kind: 'choice', choices, answer: k, expected: k, prompt, hints: ['역전파에서 활성함수의 도함수는 지나가는 기울기에 곱해지는 배율입니다.'], solution: why };
  },
];

export default {
  id: 'c1u3-05',
  title: '활성함수의 도함수',
  skill: 'c1u3.activations',
  cards: [
    { tag: '생각해 보기', title: '평평한 곳에 갇힌 뉴런',
      html: `<p>시그모이드 $\\sigma(x) = \\dfrac{1}{1 + e^{-x}}$ 는 0과 1 사이를 잇는 S자 곡선입니다. 입력이 아주 크거나(예: 10) 아주 작으면 곡선이 거의 평평합니다.</p>
        <p>그런 뉴런에 역전파 기울기가 흘러 들어가면 어떻게 될까요? 평평하다는 것은 기울기가 0에 가깝다는 뜻이고, 연쇄법칙은 그 기울기를 <b>곱합니다</b>. 그런 층을 10개 지나면요?</p>
        <p>이번 레슨에서는 신경망에서 쓰는 활성함수들의 도함수를 구하고, 그 도함수가 학습 신호를 어떻게 키우거나 꺼뜨리는지 봅니다. 이 단원에서 배운 연쇄법칙과 역전파가 모두 모입니다.</p>` },

    { tag: '왜 필요한가', title: '활성함수가 하는 일',
      html: `<p>신경망의 층은 입력에 가중치를 곱하고 더하는 선형 계산입니다. 그런데 선형 함수를 아무리 합성해도 선형 함수입니다. $w_2(w_1 x) = (w_2 w_1)x$ 이므로 층을 백 개 쌓아도 직선 하나와 같습니다.</p>
        <p>그래서 층 사이에 비선형 함수를 하나씩 끼워 넣습니다. 이것을 ${term('활성함수', 'activation function')}라고 합니다. 활성함수 덕분에 층을 쌓을수록 더 복잡한 모양을 표현할 수 있습니다.</p>
        <p>활성함수는 순전파에서 모양을 만들고, 역전파에서는 자기 도함수만큼 기울기를 키우거나 줄입니다. 두 번째 역할이 이번 레슨의 주제입니다.</p>` },

    { tag: '왜 필요한가', title: '역전파의 통행료',
      html: `<p>역전파 레슨의 계산 그래프에 시그모이드 노드 σ 를 넣었습니다. 역전파 때 이 노드는 위에서 받은 기울기에 자기 국소 미분 $\\sigma'(z)$ 를 곱해 아래로 보냅니다.</p>
        <p>$w$ 를 4, $x$ 를 3으로 해 $z$ 를 크게 만든 뒤 역전파를 끝까지 진행해, σ 노드의 ${c(COL.tan, '간선 위 숫자')}(국소 미분)와 $w$ 의 ${c(COL.df, '기울기')}가 얼마나 작아지는지 보세요.</p>`,
      mount: el => createComputeGraph(el, { nodes: neuron(), height: 280 }) },

    { tag: '왜 필요한가', title: '도함수는 기울기의 통행료',
      html: `<p>앞 카드의 σ 노드가 한 일을 식으로 쓰면 이렇습니다. $$\\frac{\\partial L}{\\partial z} = \\frac{\\partial L}{\\partial a}\\cdot\\sigma'(z)$$</p>
        <p>즉 활성함수의 도함수는 기울기가 그 층을 지날 때 내는 "통행료"입니다. 통행료가 0에 가까우면 기울기가 거의 다 사라집니다. 앞 카드에서 $z$ 를 크게 만들었을 때 $w$ 의 기울기가 작아진 것도 이 때문입니다.</p>` },

    { tag: '숫자로 먼저', title: '시그모이드와 그 기울기 표',
      html: `<p>시그모이드의 값과 기울기를 여러 입력에서 계산했습니다(기울기는 아주 작은 간격의 차분몫으로 잰 값과 같습니다).</p>
        ${sigTable}
        <p>세 가지가 보입니다. 첫째, 기울기는 $z = 0$ 에서 가장 크고 그 값은 정확히 0.25입니다. 둘째, 좌우가 대칭입니다. 셋째, $|z|$ 가 6만 되어도 기울기가 0.0025로 최댓값의 100분의 1 정도입니다. 이렇게 곡선이 평평해져 기울기가 거의 0인 상태를 ${term('포화', 'saturation')}라고 합니다.</p>
        <p>표를 자세히 보면 기울기가 $\\sigma(1 - \\sigma)$ 와 같다는 것도 확인할 수 있습니다. 예를 들어 $z = 2$ 에서 $0.8808 \\times 0.1192 \\approx 0.1050$ 입니다. 다음 카드에서 이것을 증명합니다.</p>` },

    { tag: '유도', title: "σ′ = σ(1 − σ) 유도하기",
      html: '<p>시그모이드를 $(1 + e^{-x})^{-1}$ 로 보면 바깥이 $u^{-1}$, 안쪽이 $u = 1 + e^{-x}$ 인 합성함수입니다. 연쇄법칙으로 미분합니다.</p>',
      steps: [
        '<b>1단계.</b> 고리별 배율: 바깥 $(u^{-1})\' = -u^{-2}$, 안쪽 $(1 + e^{-x})\' = -e^{-x}$ (지수의 안쪽 $-x$ 때문에 $-1$ 이 붙습니다).',
        '<b>2단계.</b> 곱하기: $$\\sigma\'(x) = -(1 + e^{-x})^{-2}\\cdot(-e^{-x}) = \\frac{e^{-x}}{(1 + e^{-x})^2}.$$',
        '<b>3단계.</b> 두 분수로 쪼개기: $$\\frac{1}{1 + e^{-x}}\\cdot\\frac{e^{-x}}{1 + e^{-x}}.$$ 앞의 인수가 바로 $\\sigma(x)$ 입니다.',
        '<b>4단계.</b> 뒤의 인수는 분자에 1을 더하고 빼서 $$\\frac{e^{-x}}{1 + e^{-x}} = \\frac{(1 + e^{-x}) - 1}{1 + e^{-x}} = 1 - \\sigma(x).$$',
        '<b>결론.</b> $\\sigma\' = \\sigma(1 - \\sigma)$. 곱 $p(1 - p)$ 는 $p = \\frac12$ 일 때 최대 $\\frac14$ 이므로, 시그모이드의 기울기는 어디서나 0.25 이하입니다. 또 역전파 때 순전파에서 저장한 출력 $a = \\sigma(z)$ 만으로 $a(1 - a)$ 를 바로 계산할 수 있어 아주 경제적입니다.',
      ],
      check: { kind: 'numeric', answer: 0.16, expected: '0.16',
        prompt: '어떤 뉴런의 출력이 $\\sigma(z) = 0.8$ 이었습니다. 이 뉴런의 국소 미분 $\\sigma\'(z)$ 는?',
        hint: '$\\sigma(1 - \\sigma)$ 에 0.8을 넣으세요. $z$ 는 몰라도 됩니다.',
        why: '$0.8 \\times 0.2 = 0.16$. 출력이 1에 가까워질수록(예: 0.99이면 0.0099) 기울기가 0으로 갑니다. 포화가 식에서도 보입니다.' } },

    { tag: '직접 해 보기', title: '활성함수와 도함수 나란히 보기',
      html: `<p>메뉴에서 활성함수를 바꿔 가며 ${c(COL.f, '함수 $f$')} 와 ${c(COL.df, "도함수 $f'$")} 를 비교해 보세요. 점 P를 끌면 ${c(COL.tan, '접선')}과 함께 그 점의 기울기가 도함수 곡선 위에 찍힙니다.</p>`,
      mount: actGraph },

    { tag: '직접 해 보기', title: '같은 기울기를 n번 곱하면',
      html: `<p>층 수 $n$ 을 늘리면 같은 기울기를 $n$ 번 곱한 값 $(f')^n$ 이 나옵니다. 시그모이드에서 P를 0에, $n$ 을 10에 두면 가장 좋은 위치인데도 백만분의 1 정도만 남습니다. ReLU에서 P를 양수 쪽에 두면 어떤가요?</p>`,
      mount: actGraph },

    { tag: '일반화', title: 'tanh: 가운데가 0인 시그모이드',
      html: `<p>${term('쌍곡탄젠트', 'hyperbolic tangent')} $\\tanh x = \\dfrac{e^x - e^{-x}}{e^x + e^{-x}}$ 는 출력이 $-1$ 에서 1 사이인 S자 곡선입니다. 사실 시그모이드를 늘리고 옮긴 것이라 $\\tanh x = 2\\sigma(2x) - 1$ 입니다.</p>
        <p>이 관계와 연쇄법칙으로 도함수를 구하면 $\\tanh'(x) = 2\\cdot\\sigma'(2x)\\cdot 2$ 이고, 정리하면 $$\\tanh'(x) = 1 - \\tanh^2 x$$ 가 됩니다. 시그모이드처럼 출력값만으로 계산할 수 있습니다. $x = 0$ 에서 기울기는 $1$ 로 시그모이드의 네 배이고, 출력이 0을 중심으로 대칭이라 다음 층의 입력이 한쪽으로 치우치지 않습니다. 하지만 양 끝에서 포화되는 것은 똑같습니다.</p>`,
      check: { kind: 'numeric', answer: 0.64, expected: '0.64',
        prompt: '$\\tanh(z) = 0.6$ 일 때 $\\tanh\'(z)$ 는?',
        hint: '$1 - \\tanh^2$ 에 0.6을 넣으세요.',
        why: '$1 - 0.36 = 0.64$. 출력이 0.9라면 $1 - 0.81 = 0.19$, 0.99라면 $0.0199$ 로 포화될수록 작아집니다.' } },

    { tag: '일반화', title: 'ReLU: 0 아니면 1',
      html: `<p>${term('ReLU', 'rectified linear unit')} $\\max(0, x)$ 는 음수를 0으로 자르고 양수는 그대로 통과시킵니다. 도함수는 아주 단순합니다. $x \\gt 0$ 에서 ${c(COL.df, '기울기')} 1, $x \\lt 0$ 에서 0입니다.</p>
        <p>$x = 0$ 에서는 그래프가 꺾여 있어 왼쪽 기울기(0)와 오른쪽 기울기(1)가 달라 미분가능하지 않습니다. 실제 계산에서 입력이 정확히 0인 경우는 드물기 때문에, 프레임워크는 관례로 그 점의 도함수를 0으로 정해 둡니다.</p>`,
      mount: el => createGraph(el, { x: [-3, 3], y: [-0.6, 2.2], width: 440, height: 220,
        draw: g => { g.fn(x => Math.max(0, x), COL.f, 2.5); g.fn(() => 0, COL.df, 2.5, null, g.X[0], 0); g.fn(() => 1, COL.df, 2.5, null, 0, g.X[1]); g.dot(0, 0, COL.df, 5, true); g.dot(0, 1, COL.df, 5, true);
          return `${c(COL.f, 'ReLU')} &nbsp; ${c(COL.df, '도함수 (0 또는 1)')}`; } }) },

    { tag: '일반화', title: '역전파에서 ReLU는 스위치',
      html: `<p>역전파에서 ReLU는 스위치입니다. 켜져 있으면 기울기를 <b>줄이지 않고</b> 그대로 통과시키고, 꺼져 있으면 완전히 막습니다.</p>`,
      check: { kind: 'choice', answer: 2, expected: '2',
        choices: ['위에서 받은 기울기가 그대로 통과한다', '기울기가 절반으로 줄어든다', '기울기가 0이 되어 아래로 전달되지 않는다', '기울기의 부호가 뒤집힌다'],
        prompt: 'ReLU 뉴런의 입력이 $z = -3$ 입니다. 역전파 때 이 뉴런을 지나는 기울기는?',
        hint: '$z \\lt 0$ 에서 ReLU의 도함수는 얼마인가요?',
        why: '$z \\lt 0$ 에서 $\\mathrm{ReLU}\'(z) = 0$ 이므로 받은 기울기에 0을 곱해 아래로 아무것도 보내지 않습니다. 이 뉴런 앞의 가중치는 이번 단계에서 전혀 바뀌지 않습니다.' } },

    { tag: '일반화', title: '부드러운 변형들',
      html: `<p>ReLU의 단점은 꺼진 쪽 기울기가 정확히 0이라는 것입니다. 이를 보완한 변형들도 이 단원의 규칙만으로 미분할 수 있습니다.</p>
        <p><b>Leaky ReLU</b>는 음수 쪽 기울기를 0 대신 0.01이나 0.1 같은 작은 수로 둡니다. <b>softplus</b> $\\ln(1 + e^x)$ 는 ReLU를 매끄럽게 만든 곡선인데, 연쇄법칙으로 미분하면 $\\dfrac{e^x}{1 + e^x} = \\dfrac{1}{1 + e^{-x}} = \\sigma(x)$, 도함수가 바로 시그모이드입니다.</p>
        <p><b>GELU</b> $x\\,\\Phi(x)$ 는 GPT와 BERT가 쓰는 활성함수로, $\\Phi$ 는 표준정규분포의 누적분포함수입니다. 곱의 법칙으로 $\\mathrm{GELU}'(x) = \\Phi(x) + x\\,\\varphi(x)$ ($\\varphi$ 는 정규분포 밀도)이고, 0 근처에서 꺾이지 않으며 음수 쪽에도 작은 기울기가 남습니다.</p>` },

    { tag: '일반화', title: '도함수를 한눈에 비교하기',
      html: `<p>주요 활성함수의 도함수를 한 그림에 겹쳤습니다.</p>
        <p>시그모이드만 최대 기울기가 1보다 한참 작습니다. tanh와 ReLU는 최대 1이지만, tanh는 0에서 멀어지면 금방 줄고 ReLU는 양수 쪽 어디서나 1을 유지합니다. GELU는 $x \\approx 1.4$ 근처에서 1을 조금 넘기도 합니다.</p>`,
      mount: el => createGraph(el, { x: [-5, 5], y: [-0.3, 1.3], width: 480, height: 260, draw: cmpDraw }) },

    { tag: '일반화', title: '도함수 비교표',
      html: `<p>같은 비교를 표로 정리했습니다. 표의 숫자는 코드로 계산한 값입니다.</p>
        ${cmpTable}
        <p>음수 쪽($x = -3$)을 보면 ReLU는 0, Leaky ReLU는 0.1, GELU는 작은 음수가 남습니다.</p>` },

    { tag: '유도', title: '기울기 소실을 식으로',
      html: '<p>층이 $n$ 개인 단순한 신경망 $z_k = w_k a_{k-1}$, $a_k = \\phi(z_k)$ 에서 출력이 입력에 얼마나 민감한지 연쇄법칙으로 계산해 봅니다.</p>',
      steps: [
        '<b>1단계.</b> 층 하나를 지날 때의 배율: $a_k$ 는 $a_{k-1}$ 에 $w_k$ 를 곱한 뒤 $\\phi$ 를 씌운 것이므로 $$\\frac{da_k}{da_{k-1}} = \\phi\'(z_k)\\cdot w_k.$$',
        '<b>2단계.</b> 연쇄법칙으로 모든 층의 배율을 곱합니다: $$\\frac{da_n}{da_0} = \\prod_{k=1}^{n} w_k\\,\\phi\'(z_k).$$ 역전파가 실제로 계산하는 것이 이 곱입니다.',
        '<b>3단계.</b> 시그모이드라면 $\\phi\' \\le 0.25$ 이므로 $\\left|\\dfrac{da_n}{da_0}\\right| \\le \\prod |w_k| \\times 0.25^n$. 가중치가 1 정도라면 층마다 4분의 1 이하로 줄어듭니다.',
        '<b>4단계.</b> 가중치가 크면 반대로 곱이 폭발할 수 있습니다. 결국 기울기가 잘 흐르려면 층마다의 배율 $|w_k\\,\\phi\'(z_k)|$ 가 1 근처여야 합니다. 활성함수의 도함수와 가중치의 크기를 함께 신경 써야 하는 이유입니다.',
      ] },

    { tag: '숫자로 먼저', title: '0.25를 거듭 곱하면',
      html: `<p>시그모이드 층의 배율이 가장 좋은 경우(0.25)라고 해도, 층이 쌓이면 다음과 같습니다.</p>
        ${vanishTable}
        <p>20층이면 $10^{-12}$ 보다 작습니다. 출력 쪽 층은 잘 배우는데 입력 쪽 층은 사실상 멈춰 버립니다. 반면 tanh와 ReLU는 최대 배율이 1이라 적어도 활성함수 때문에 곱이 반드시 줄지는 않습니다. 2010년대 초 깊은 신경망이 시그모이드에서 ReLU로 넘어간 큰 이유가 이것입니다.</p>`,
      check: { kind: 'numeric', answer: 0.0009765625, tol: 1e-5, expected: '0.0009765625',
        prompt: '시그모이드 층 5개를 지날 때 기울기 배율의 상한 $0.25^5$ 는? (소수로, 유효숫자 셋 정도면 됩니다)',
        hint: '$0.25^2 = 0.0625$, $0.25^4 = 0.00390625$ 입니다.',
        why: '$0.25^5 = 0.0009765625 \\approx 0.001$. 다섯 층만 지나도 천분의 1 이하로 줄어듭니다.' } },

    { tag: '직접 해 보기', title: '시그모이드 네 겹의 역전파',
      html: `<p>시그모이드를 네 번 연달아 씌운 사슬입니다. 역전파를 끝까지 진행하면서 ${c(COL.df, '기울기')}가 입력 쪽으로 갈수록 어떻게 줄어드는지 보세요.</p>
        <p>$x = 0$ 이면 첫 층은 가장 좋은 위치(배율 0.25)이고, 뒤쪽 층들도 입력이 0.5~0.65 근처라 배율이 0.23 정도로 거의 최대입니다. 그런데도 네 개를 곱하는 것만으로 $\\frac{\\partial a_4}{\\partial x}$ 는 약 0.003이 됩니다. 슬라이더로 $x$ 를 4나 $-4$ 로 바꿔 첫 층을 포화시키면 기울기가 더 작아집니다.</p>`,
      mount: el => createComputeGraph(el, { nodes: sigChain(), height: 220 }) },

    { tag: '흔한 오해', title: '미분가능성과 원인에 대한 오해',
      html: `<div class="note warn"><b>오해 1. "ReLU는 0에서 미분할 수 없으니 경사하강법에 쓸 수 없다"</b>
          미분할 수 없는 점은 $x = 0$ 한 점뿐이고, 실수 입력이 정확히 그 점에 떨어지는 일은 드뭅니다. 프레임워크는 관례값(보통 0)을 씁니다. 이 값은 볼록함수인 ReLU의 부분미분 $[0, 1]$ 에서 하나를 고른 것이고, 신경망 전체에 대한 이론적 근거도 있습니다(완료 화면의 "더 엄밀하게").</div>
        <div class="note warn"><b>오해 2. "기울기 소실은 활성함수만의 문제다"</b>
          층마다의 배율은 $w_k\\,\\phi'(z_k)$ 로, 가중치도 함께 곱해집니다. ReLU를 써도 가중치가 너무 작으면 기울기가 사라지고, 너무 크면 폭발합니다. 그래서 가중치 초기화 방법(예: He 초기화)이 활성함수와 짝을 이룹니다.</div>` },

    { tag: '흔한 오해', title: '포화와 시그모이드에 대한 오해',
      html: `<div class="note warn"><b>오해 3. "포화되었다 = 출력이 0이다"</b>
          포화는 출력이 아니라 <b>기울기</b>가 0에 가까운 상태입니다. 시그모이드는 출력이 1에 가까울 때도 포화됩니다. 출력 0.9975($z = 6$)인 뉴런은 아주 활발해 보이지만 기울기는 0.0025뿐이라 거의 배우지 못합니다.</div>
        <div class="note warn"><b>오해 4. "시그모이드는 이제 쓰지 않는다"</b>
          은닉층의 기본값에서는 밀려났지만, 0과 1 사이 값이 필요한 곳에서는 여전히 씁니다. 이진 분류의 출력층, LSTM의 게이트, 어텐션의 일부 게이팅이 그렇습니다. 출력층에서는 뒤의 카드처럼 손실 함수와 짝을 이뤄 포화 문제가 상쇄됩니다.</div>` },

    { tag: '풀이 예제', title: '시그모이드 뉴런의 기울기',
      html: `<p>문제: 뉴런 $a = \\sigma(wx + b)$, 손실 $L = (a - t)^2$ 에서 $x = 1$, $w = 2$, $b = 0$, 정답 $t = 0$ 일 때 $\\frac{\\partial L}{\\partial w}$ 를 구하라. 그다음 $x = 3$, $w = 4$ 로 바꾸면 어떻게 되는지 비교하라. 그림으로 단계를 확인할 수 있습니다.</p>`,
      mount: el => createComputeGraph(el, { nodes: neuron(1, 2), height: 280 }),
      steps: [
        `순전파: $z = 2\\cdot 1 + 0 = 2$, $a = \\sigma(2) \\approx ${fmt(EX.a, 4)}$, $L = a^2 \\approx ${fmt(EX.L, 4)}$.`,
        `제곱·뺄셈 노드: $\\dfrac{\\partial L}{\\partial a} = 2(a - t) \\approx ${fmt(EX.gA, 4)}$.`,
        `σ 노드: 국소 미분 $a(1 - a) \\approx ${fmt(EX.sp, 4)}$. 곱하면 $\\dfrac{\\partial L}{\\partial z} \\approx ${fmt(EX.gZ, 4)}$. 시그모이드를 지나며 기울기가 약 10분의 1로 줄었습니다.`,
        `덧셈 노드는 통과, 곱셈 노드에서 $x = 1$ 을 곱해 $\\dfrac{\\partial L}{\\partial w} \\approx ${fmt(EX.gW, 4)}$.`,
        `비교: $x = 3$, $w = 4$ 이면 $z = 12$, $a \\approx ${fmt(SAT.a, 6)}$ 로 거의 1이고 손실은 오히려 더 큽니다. 그런데 국소 미분은 $a(1 - a) \\approx ${sci(SAT.sp)}$ 이라 $\\dfrac{\\partial L}{\\partial w} = 2a\\cdot a(1 - a)\\cdot 3 \\approx ${sci(SAT.gW)}$. <b>가장 크게 틀린 뉴런이 가장 적게 배우는</b> 상황이 포화의 문제입니다.`,
      ] },

    { tag: '풀이 예제', title: '두 층짜리 ReLU 네트워크',
      html: '<p>문제: $y = \\mathrm{ReLU}\\big(w_2\\cdot\\mathrm{ReLU}(w_1 x)\\big)$ 에서 $\\frac{dy}{dx}$ 를 세 경우에 대해 구하라. (가) $w_1 = 2, w_2 = 3, x = 1$ (나) $w_1 = 2, w_2 = -1, x = 1$ (다) $w_1 = 2, w_2 = 3, x = -1$.</p>',
      steps: [
        '방법: 순전파로 각 ReLU가 켜졌는지(입력 $\\gt 0$) 확인한 뒤, 연쇄법칙으로 $\\dfrac{dy}{dx} = \\mathrm{ReLU}\'(\\text{바깥 입력})\\cdot w_2\\cdot\\mathrm{ReLU}\'(\\text{안쪽 입력})\\cdot w_1$ 을 계산합니다.',
        '(가) 안쪽 입력 $2 \\gt 0$ 켜짐, $h = 2$. 바깥 입력 $3\\cdot 2 = 6 \\gt 0$ 켜짐. $\\dfrac{dy}{dx} = 1\\cdot 3\\cdot 1\\cdot 2 = 6$.',
        '(나) 안쪽은 켜짐, $h = 2$. 바깥 입력 $-1\\cdot 2 = -2 \\lt 0$ 꺼짐. $\\dfrac{dy}{dx} = 0$. 바깥 뉴런이 꺼져 기울기가 막혔습니다.',
        '(다) 안쪽 입력 $-2 \\lt 0$ 꺼짐, $h = 0$. 바깥 입력 $0$ 도 켜지지 않습니다. $\\dfrac{dy}{dx} = 0$.',
        '해석: ReLU 네트워크에서 기울기는 "켜진 뉴런들을 잇는 경로"를 따라서만 흐르고, 그 경로 위에서는 가중치만 곱해집니다. 켜진 경로가 하나도 없으면 기울기는 0입니다.',
      ] },

    { tag: 'AI 연결', title: '어떤 활성함수를 왜 쓰는가',
      html: `<p>2010년대 초까지 신경망은 주로 시그모이드와 tanh를 썼고, 층을 깊게 쌓으면 입력 쪽 층이 학습되지 않는 문제에 부딪혔습니다. 이번 레슨에서 본 0.25의 거듭제곱이 그 원인 중 하나입니다. ReLU는 켜진 뉴런의 배율이 정확히 1이라 이 문제를 크게 줄였고, 계산도 단순해 깊은 신경망의 기본값이 되었습니다.</p>
        <p>대신 ReLU에는 ${term('죽은 ReLU', 'dying ReLU')} 문제가 있습니다. 학습 중에 어떤 뉴런의 입력이 모든 데이터에서 음수가 되면 기울기가 늘 0이라 가중치가 다시는 바뀌지 않습니다. Leaky ReLU, GELU, SiLU($x\\,\\sigma(x)$) 같은 변형은 음수 쪽에도 작은 기울기를 남겨 이를 완화하고, 그중 GELU와 SiLU는 매끄러워서 최적화도 부드럽습니다. 현재 Transformer 계열 모델은 대부분 GELU나 SiLU 계열을 씁니다.</p>
        <p>활성함수만으로 모든 것이 해결되지는 않습니다. ResNet의 ${term('잔차 연결', 'residual connection')} $a_{k} = a_{k-1} + F(a_{k-1})$ 은 층의 배율을 $1 + F'$ 으로 만들어, $F'$ 이 작아도 곱이 0으로 무너지지 않게 합니다. 정규화 층과 가중치 초기화도 층마다의 배율을 1 근처로 유지하려는 장치입니다.</p>` },

    { tag: 'AI 연결', title: '출력층: 시그모이드와 교차 엔트로피',
      html: `<p>이진 분류의 출력층은 $a = \\sigma(z)$ 로 확률을 내고, 손실로 제곱 오차 대신 ${term('교차 엔트로피', 'cross-entropy')} $L = -\\big[t\\ln a + (1 - t)\\ln(1 - a)\\big]$ 을 씁니다. 그 이유가 도함수에 있습니다.</p>`,
      steps: [
        '<b>1단계.</b> 손실을 $a$ 로 미분합니다($(\\ln a)\' = \\frac1a$, $(\\ln(1 - a))\' = -\\frac{1}{1 - a}$): $$\\frac{\\partial L}{\\partial a} = -\\frac{t}{a} + \\frac{1 - t}{1 - a} = \\frac{a - t}{a(1 - a)}.$$',
        '<b>2단계.</b> 시그모이드 노드를 지나며 국소 미분 $\\sigma\'(z) = a(1 - a)$ 를 곱합니다: $$\\frac{\\partial L}{\\partial z} = \\frac{a - t}{a(1 - a)}\\cdot a(1 - a) = a - t.$$',
        '<b>3단계.</b> 분모의 $a(1 - a)$ 와 통행료 $a(1 - a)$ 가 정확히 상쇄되었습니다. 기울기는 그냥 "예측 − 정답"입니다.',
        `<b>의미.</b> 앞 예제처럼 $t = 0$ 인데 $a \\approx 1$ 로 크게 틀린 경우, 제곱 오차에서는 $\\frac{\\partial L}{\\partial z} = 2a\\cdot a(1 - a) \\approx ${sci(SAT.gZ, 1)}$ 로 사라졌지만 교차 엔트로피에서는 $a - t \\approx 1$ 로 크게 남습니다. 크게 틀릴수록 크게 고칩니다. 출력층에서 시그모이드와 교차 엔트로피를 항상 짝지어 쓰는 이유이고, 프레임워크가 둘을 합친 함수(예: <code>BCEWithLogitsLoss</code>)를 따로 제공하는 이유입니다.`,
      ] },
  ],
  extras: [
    { kind: 'code', title: '활성함수 도함수 표와 기울기 소실 실험',
      html: '<p>공식과 수치 미분을 표로 비교한 뒤, 무작위 가중치로 깊은 네트워크를 만들어 층별 기울기 크기가 활성함수에 따라 어떻게 달라지는지 봅니다.</p>',
      code: `import numpy as np

sig = lambda x: 1 / (1 + np.exp(-x))
acts = {
    "sigmoid": (sig, lambda x: sig(x) * (1 - sig(x))),
    "tanh":    (np.tanh, lambda x: 1 - np.tanh(x) ** 2),
    "relu":    (lambda x: np.maximum(0, x), lambda x: (x > 0).astype(float)),
}
xs = np.array([-4.0, -1.0, 0.5, 2.0, 6.0])
print("x       ", xs)
for name, (f, df) in acts.items():
    num = (f(xs + 1e-6) - f(xs - 1e-6)) / 2e-6
    print(f"{name:8s}", np.round(df(xs), 4), " 수치 오차 최대", f"{np.abs(num - df(xs)).max():.1e}")

# 깊은 네트워크에서 입력 쪽으로 갈수록 기울기 크기
# (ReLU는 절반의 뉴런이 꺼지므로 가중치를 √2배 키우는 He 초기화를 써야 공정한 비교가 된다)
rng = np.random.default_rng(0)
for name, (f, df) in acts.items():
    h, Ws, zs = rng.normal(size=64), [], []
    for _ in range(20):                                   # 순전파 20층
        W = rng.normal(size=(64, 64)) * np.sqrt((2 if name == 'relu' else 1) / 64)  # ReLU는 He 초기화, 나머지는 1/√n
        z = W @ h; Ws.append(W); zs.append(z); h = f(z)
    g = np.ones(64)                                       # 역전파
    norms = []
    for W, z in zip(reversed(Ws), reversed(zs)):
        g = W.T @ (g * df(z)); norms.append(np.linalg.norm(g))
    print(f"{name:8s} 기울기 크기: 1층 뒤 {norms[0]:.2e} → 20층 뒤 {norms[-1]:.2e}")` },
    { kind: 'rigor', title: 'tanh와 시그모이드의 관계, ReLU의 부분미분',
      html: `<p><b>tanh.</b> $\\tanh x = \\dfrac{e^x - e^{-x}}{e^x + e^{-x}}$ 에 몫의 법칙: $\\tanh' = \\dfrac{(e^x + e^{-x})^2 - (e^x - e^{-x})^2}{(e^x + e^{-x})^2} = 1 - \\tanh^2 x$. 또 $\\tanh x = 2\\sigma(2x) - 1$ 이므로 tanh는 시그모이드를 늘리고 옮긴 것이고, 연쇄법칙으로 $\\tanh'(0) = 2\\cdot 2\\cdot\\sigma'(0) = 1$.</p>
        <p><b>ReLU의 부분미분.</b> 볼록함수 $f$의 $x$에서의 ${term('부분미분', 'subdifferential')} $\\partial f(x) = \\{g : f(y) \\ge f(x) + g(y - x)\\ \\forall y\\}$ 는 그 점을 지나면서 그래프 아래에 놓이는 모든 직선의 기울기 집합입니다. ReLU는 $\\partial f(0) = [0, 1]$, 미분가능한 점에서는 $\\{f'(x)\\}$. 프레임워크가 $\\mathrm{ReLU}'(0) = 0$ 을 쓰는 것은 이 집합에서 하나를 고른 것입니다.</p>
        <p><b>신경망 전체에서는.</b> 손실이 볼록함수라면 부분기울기 방법의 수렴 이론이 이 선택을 정당화합니다. 하지만 ReLU 신경망의 손실은 볼록이 아니고, 합성을 거치면 이 규칙으로 계산한 값이 부분미분에 들지 않을 수도 있습니다. 예를 들어 $\\mathrm{ReLU}(x) - \\mathrm{ReLU}(-x) = x$ 를 이 규칙대로 미분하면 $x = 0$ 에서 1이 아니라 0이 나옵니다. 그래도 그런 점들은 측도(길이·넓이)가 0인 집합이라 거의 모든 점에서 진짜 기울기와 같고, 볼록이 아닌 비평활 함수를 다루는 이론(클라크 부분미분, 보존적 기울기)이 적절한 조건에서 확률적 경사하강법이 (일반화된) 임계점으로 수렴함을 보장합니다.</p>` },
  ],
  practice: { count: 7, generators },
};
