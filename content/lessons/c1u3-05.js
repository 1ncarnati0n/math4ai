// C1-U3 도함수: 연쇄법칙과 심화 · 레슨 5: 활성함수의 도함수
import { createGraph, COL, fmt, dfdx } from '../../js/viz/graph.js';
import { createComputeGraph } from '../../js/viz/compute-graph.js';
import { randInt, nonzero, pick } from '../../js/practice/engine.js';
import { terms } from '../../js/core/term.js';

const term = terms();
const sig = x => 1 / (1 + Math.exp(-x));
const gelu = x => 0.5 * x * (1 + Math.tanh(Math.sqrt(2 / Math.PI) * (x + 0.044715 * x ** 3)));

const ACT = {
  sigmoid: { label: 'sigmoid σ', f: sig, df: x => sig(x) * (1 - sig(x)), tex: "\\sigma' = \\sigma(1 - \\sigma)" },
  tanh: { label: 'tanh', f: Math.tanh, df: x => 1 - Math.tanh(x) ** 2, tex: "\\tanh' = 1 - \\tanh^2" },
  relu: { label: 'ReLU', f: x => Math.max(0, x), df: x => (x > 0 ? 1 : 0), kink: true, tex: "\\mathrm{ReLU}' = \\begin{cases} 1 & x > 0 \\\\ 0 & x < 0 \\end{cases}" },
  leaky: { label: 'Leaky ReLU (0.1)', f: x => (x > 0 ? x : 0.1 * x), df: x => (x > 0 ? 1 : 0.1), kink: true, tex: "f' = 1\\ (x > 0),\\ 0.1\\ (x < 0)" },
  softplus: { label: 'softplus', f: x => Math.log1p(Math.exp(x)), df: sig, tex: "\\big(\\ln(1 + e^x)\\big)' = \\sigma(x)" },
  gelu: { label: 'GELU', f: gelu, df: x => dfdx(gelu, x), tex: "\\mathrm{GELU}(x) = x\\,\\Phi(x)" },
};

function actDraw(g, s) {
  const A = ACT[s.which], P = s.points.P, x = P.x;
  P.y = A.f(x);
  // 기울기가 거의 0인 구간(포화)을 회색으로
  const step = (g.X[1] - g.X[0]) / 200;
  for (let t = g.X[0]; t < g.X[1]; t += step) if (Math.abs(A.df(t + step / 2)) < 0.05) g.rect(t, g.Y[0], step, g.Y[1] - g.Y[0], 'rgba(150,160,175,0.15)');
  g.fn(A.f, COL.f, 2.5);
  if (A.kink) { g.fn(A.df, COL.df, 2.5, null, g.X[0], -1e-9); g.fn(A.df, COL.df, 2.5, null, 1e-9, g.X[1]); }
  else g.fn(A.df, COL.df, 2.5);
  const m = A.df(x);
  g.line(x, P.y, m, COL.tan, 1.5);
  g.dot(x, m, COL.df, 6);
  const atKink = A.kink && Math.abs(x) < 1e-9;
  return `<span style="color:${COL.f}">$f(${fmt(x, 2)}) = ${fmt(P.y, 3)}$</span><br>
    <span style="color:${COL.df}">$f'(${fmt(x, 2)}) = ${atKink ? '\\text{정의 안 됨 (관례상 0)}' : fmt(m, 3)}$</span><br>
    $${A.tex}$<br>
    ${s.n}층을 지나면 $\\big(f'\\big)^{${s.n}} =$ <b>${fmt(m ** s.n, 6)}</b>
    <br><span class="muted">회색 = 기울기 &lt; 0.05 (포화 구간)</span>`;
}

// 뉴런 하나: a = σ(w x + b), L = (a − t)²
const neuron = () => [
  { id: 'x', name: 'x', input: true, value: 1, range: [-3, 3, 0.5], pos: [0.07, 0.25] },
  { id: 'w', name: 'w', input: true, value: 2, range: [-4, 4, 0.5], pos: [0.07, 0.72] },
  { id: 'b', name: 'b', input: true, value: 0, range: [-3, 3, 0.5], pos: [0.3, 0.86] },
  { id: 't', name: 't', input: true, value: 0, range: [0, 1, 1], pos: [0.7, 0.86] },
  { id: 'm', name: 'm', op: '×', in: ['w', 'x'], f: (w, x) => w * x, d: (w, x) => [x, w], tex: 'w\\,x', pos: [0.27, 0.45] },
  { id: 'z', name: 'z', op: '+', in: ['m', 'b'], f: (m, b) => m + b, d: () => [1, 1], tex: 'm + b', pos: [0.45, 0.5] },
  { id: 'a', name: 'a', op: 'σ', in: ['z'], f: sig, d: z => [sig(z) * (1 - sig(z))], tex: '\\sigma(z)', pos: [0.62, 0.5] },
  { id: 'e', name: 'e', op: '−', in: ['a', 't'], f: (a, t) => a - t, d: () => [1, -1], tex: 'a - t', pos: [0.78, 0.5] },
  { id: 'L', name: 'L', op: '²', in: ['e'], f: e => e * e, d: e => [2 * e], tex: 'e^2', pos: [0.93, 0.5] },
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
    const props = ['$x < 0$ 에서 도함수가 정확히 0이고, $x > 0$ 에서 1이다.', '도함수의 최댓값이 $0.25$ ($x = 0$ 에서)이다.', '도함수의 최댓값이 $1$ ($x = 0$ 에서)이고 출력이 $(-1, 1)$ 사이다.', '$x < 0$ 에서도 도함수가 작은 양수(예: 0.01)라 뉴런이 죽지 않는다.'];
    const choices = ['ReLU', 'sigmoid', 'tanh', 'Leaky ReLU'];
    return {
      kind: 'choice', choices, answer: String(k), expected: String(k),
      prompt: `다음 성질을 가진 활성함수는? <br>${props[k]}`,
      hints: ['탐험에서 각 함수의 주황 도함수 곡선을 떠올려 보세요.', "$\\sigma'(0) = \\frac14$, $\\tanh'(0) = 1$"],
      solution: [`ReLU: 음수 쪽이 평평해서 기울기 0. 입력이 계속 음수인 뉴런은 학습이 멈춥니다("죽은 ReLU").`, `sigmoid: $\\sigma'(0) = \\frac12\\cdot\\frac12 = \\frac14$.`, `tanh: $\\tanh'(0) = 1 - 0^2 = 1$.`, `Leaky ReLU: 음수 쪽 기울기가 0이 아니라서 죽은 뉴런 문제를 줄입니다.`][k],
    };
  },
  rng => { // 2층 ReLU 네트워크의 기울기
    const w1 = nonzero(rng, -3, 3), w2 = nonzero(rng, -3, 3), x = nonzero(rng, -2, 2);
    const h = Math.max(0, w1 * x), active1 = w1 * x > 0, active2 = w2 * h > 0;
    const ans = active1 && active2 ? w1 * w2 : 0;
    return {
      kind: 'numeric', answer: ans, expected: String(ans),
      prompt: `$y = \\mathrm{ReLU}\\big(${w2 < 0 ? `(${w2})` : w2}\\cdot\\mathrm{ReLU}(${w1 < 0 ? `(${w1})` : w1}\\,x)\\big)$ 일 때 $x = ${x}$ 에서 $\\dfrac{dy}{dx}$ 는?`,
      hints: ['순전파로 각 ReLU의 입력이 양수인지(켜짐) 음수인지(꺼짐) 먼저 확인하세요.', '켜진 ReLU의 도함수는 1, 꺼진 ReLU는 0. 연쇄법칙으로 모두 곱합니다.'],
      solution: `안쪽 입력 $${w1}\\cdot${x < 0 ? `(${x})` : x} = ${w1 * x}$ → ${active1 ? '켜짐' : '꺼짐'}, $h = ${h}$. 바깥 입력 $${w2}\\cdot ${h} = ${w2 * h}$ → ${active2 ? '켜짐' : '꺼짐'}. ${ans ? `$\\frac{dy}{dx} = 1\\cdot${w2 < 0 ? `(${w2})` : w2}\\cdot 1\\cdot${w1 < 0 ? `(${w1})` : w1} = ${ans}$` : '꺼진 ReLU가 하나라도 있으면 기울기가 0입니다.'}`,
    };
  },
  rng => { // 시그모이드 층을 쌓으면 기울기 소실
    const n = randInt(rng, 2, 5), ans = 0.25 ** n;
    return {
      kind: 'numeric', answer: ans, tol: ans * 0.01, expected: String(ans),
      prompt: `시그모이드 층 ${n}개를 연달아 통과한다($a_{k} = \\sigma(a_{k-1})$ 로 가정하고, 모든 층의 입력이 0이라 하자). 출력의 입력에 대한 기울기는 최대 얼마인가? <span class="muted">(소수로)</span>`,
      hints: ["각 층의 배율은 $\\sigma'(0) = 0.25$", `연쇄법칙: 배율 ${n}개를 곱합니다.`],
      solution: `$0.25^{${n}} = ${ans}$. 층이 늘수록 기울기가 지수적으로 사라집니다. 이것이 깊은 네트워크에서 시그모이드 대신 ReLU를 쓰는 이유 중 하나입니다.`,
    };
  },
];

export default {
  id: 'c1u3-05',
  title: '활성함수의 도함수',
  skill: 'c1u3.activations',
  sections: [
    { kind: 'hook', title: '먼저 예측해 보기',
      html: '<p>시그모이드 $\\sigma(x) = \\dfrac{1}{1 + e^{-x}}$ 는 0과 1 사이의 S자 곡선입니다. 입력이 아주 크거나(예: 10) 아주 작으면 곡선이 거의 평평합니다. 그런 뉴런에 기울기가 흘러가면 어떻게 될까요? 10개 층을 지나면요?</p>' },
    { kind: 'explore', title: '활성함수와 도함수 나란히 보기',
      html: '<p>활성함수를 바꿔 가며 검은 $f$와 주황 $f\'$ 를 비교하세요. 점을 끌어 회색(포화) 구간에 넣어 보고, 층 수 $n$을 늘려 기울기 배율 $(f\')^n$ 이 어떻게 되는지 보세요.</p>',
      mount: el => createGraph(el, { x: [-5, 5], y: [-1.5, 3], state: { which: 'sigmoid', n: 1 },
        points: [{ id: 'P', x: 1, on: () => 0, color: COL.f, label: 'P', draggable: true }],
        controls: `<label class="row">활성함수 <select data-s="which">${Object.entries(ACT).map(([k, A]) => `<option value="${k}">${A.label}</option>`).join('')}</select></label>
          <label class="row">층 수 n <input type="range" min="1" max="20" step="1" data-s="n"><b data-out="n"></b></label>`,
        draw: actDraw }) },
    { kind: 'explain', title: '핵심 아이디어',
      html: `<p class="big-idea">${term('활성함수', 'activation function')}의 도함수는 역전파 때 그 층을 지나는 기울기에 곱해지는 "통행료"다. 통행료가 0에 가까운 ${term('포화', 'saturation')} 구간에서는 학습 신호가 끊긴다.</p>
        <table class="result"><tr><th>함수</th><th>도함수</th><th>최대 기울기</th></tr>
          <tr><td>$\\sigma(x) = \\frac{1}{1 + e^{-x}}$</td><td>$\\sigma(1 - \\sigma)$</td><td>$0.25$</td></tr>
          <tr><td>$\\tanh x$</td><td>$1 - \\tanh^2 x$</td><td>$1$</td></tr>
          <tr><td>$\\mathrm{ReLU}(x) = \\max(0, x)$</td><td>$1\\ (x > 0),\\ 0\\ (x < 0)$</td><td>$1$</td></tr>
          <tr><td>$\\mathrm{softplus}(x) = \\ln(1 + e^x)$</td><td>$\\sigma(x)$</td><td>$\\to 1$</td></tr></table>
        <ul><li>시그모이드와 tanh는 도함수를 <b>출력값만으로</b> 쓸 수 있어 역전파가 저렴합니다.</li>
        <li>ReLU는 켜져 있으면 기울기를 손실 없이(배율 1) 통과시켜 깊은 네트워크에서도 기울기가 잘 사라지지 않습니다. 대신 꺼진 뉴런은 기울기 0.</li></ul>` },
    { kind: 'explore', title: '시그모이드 뉴런의 역전파',
      html: '<p>앞 레슨의 계산 그래프에 σ 노드를 넣었습니다. $w$를 크게(예: 4) 하고 $x$를 3으로 하면 $z$가 커져 σ가 포화됩니다. 그때 σ 노드의 국소 미분(파란색 숫자)과 $\\partial L/\\partial w$ 가 얼마나 작아지는지 역전파로 확인하세요.</p>',
      mount: el => createComputeGraph(el, { nodes: neuron(), height: 280 }) },
    { kind: 'example', title: '풀이 예제',
      steps: [
        '문제: $\\sigma\'(x) = \\sigma(x)\\big(1 - \\sigma(x)\\big)$ 임을 보여라.',
        '$\\sigma(x) = (1 + e^{-x})^{-1}$ 에 연쇄법칙: $\\sigma\'(x) = -(1 + e^{-x})^{-2}\\cdot(-e^{-x}) = \\dfrac{e^{-x}}{(1 + e^{-x})^2}$.',
        '쪼개기: $\\dfrac{1}{1 + e^{-x}}\\cdot\\dfrac{e^{-x}}{1 + e^{-x}}$. 앞 인수는 $\\sigma(x)$.',
        '뒤 인수: $\\dfrac{e^{-x}}{1 + e^{-x}} = 1 - \\dfrac{1}{1 + e^{-x}} = 1 - \\sigma(x)$. 따라서 $\\sigma\' = \\sigma(1 - \\sigma)$. $\\sigma = \\frac12$ ($x = 0$) 일 때 최대 $\\frac14$.',
      ] },
    { kind: 'ai', level: 'star', title: 'AI 연결: 어떤 활성함수를 왜 쓰는가',
      html: `<ul><li><b>기울기 소실</b>: 시그모이드를 20층 쌓으면 기울기 배율이 많아야 $0.25^{20} \\approx 10^{-12}$. 탐험에서 $n$을 늘려 확인해 보세요. 2010년대 초 딥러닝이 ReLU로 넘어간 큰 이유입니다.</li>
        <li><b>죽은 ReLU</b>: 큰 학습률 등으로 어떤 뉴런의 입력이 항상 음수가 되면 기울기가 영원히 0이라 다시 살아나지 못합니다. Leaky ReLU, ELU, GELU가 이를 완화합니다.</li>
        <li><b>GELU / SiLU</b>: GPT, BERT 같은 Transformer는 매끄러운 GELU $x\\Phi(x)$ 나 SiLU $x\\sigma(x)$ 를 씁니다. 0 근처에서 꺾이지 않아 최적화가 부드럽고, 음수 쪽에도 작은 기울기가 있습니다.</li>
        <li><b>출력층</b>: 이진 분류의 시그모이드 + 교차 엔트로피를 합치면 기울기가 $\\sigma(z) - y$ 로 깔끔해져, 출력층에서는 포화 문제가 상쇄됩니다.</li></ul>` },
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
rng = np.random.default_rng(0)
for name, (f, df) in acts.items():
    h, Ws, zs = rng.normal(size=64), [], []
    for _ in range(20):                                   # 순전파 20층
        W = rng.normal(size=(64, 64)) / np.sqrt(64)
        z = W @ h; Ws.append(W); zs.append(z); h = f(z)
    g = np.ones(64)                                       # 역전파
    norms = []
    for W, z in zip(reversed(Ws), reversed(zs)):
        g = W.T @ (g * df(z)); norms.append(np.linalg.norm(g))
    print(f"{name:8s} 기울기 크기: 1층 뒤 {norms[0]:.2e} → 20층 뒤 {norms[-1]:.2e}")` },
    { kind: 'rigor', title: 'tanh와 시그모이드의 관계, ReLU의 부분미분',
      html: `<p><b>tanh.</b> $\\tanh x = \\dfrac{e^x - e^{-x}}{e^x + e^{-x}}$ 에 몫의 법칙: $\\tanh' = \\dfrac{(e^x + e^{-x})^2 - (e^x - e^{-x})^2}{(e^x + e^{-x})^2} = 1 - \\tanh^2 x$. 또 $\\tanh x = 2\\sigma(2x) - 1$ 이므로 tanh는 시그모이드를 늘리고 옮긴 것이고, 연쇄법칙으로 $\\tanh'(0) = 2\\cdot 2\\cdot\\sigma'(0) = 1$.</p>
        <p><b>ReLU의 부분미분.</b> 볼록함수 $f$의 $x$에서의 ${term('부분미분', 'subdifferential')} $\\partial f(x) = \\{g : f(y) \\ge f(x) + g(y - x)\\ \\forall y\\}$ 는 그 점에서 그래프 아래에 있는 모든 직선 기울기의 집합입니다. ReLU는 $\\partial f(0) = [0, 1]$, 미분가능한 점에서는 $\\{f'(x)\\}$. 프레임워크가 $\\mathrm{ReLU}'(0) = 0$ 을 쓰는 것은 이 집합에서 하나를 고른 것이고, 부분기울기 방법의 수렴 이론이 이를 정당화합니다.</p>` },
  ],
  practice: { count: 6, generators },
};
