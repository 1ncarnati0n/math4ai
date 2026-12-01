// C1-U3 도함수: 연쇄법칙과 심화 · 레슨 2: 연쇄법칙과 계산 그래프(역전파)
// 카드형(2026-12-01): 왜 필요한가(수치 미분의 비용) → 숫자로 먼저(뉴런 하나의 순전파·역전파) → 일반화(노드 규칙, 갈래) → 유도(역전파 = 연쇄법칙을 출력 쪽부터 묶기) → 오해 → 예제 → AI 연결.
// 범위: 스칼라 계산 그래프. 활성함수 노드의 미분은 c1u3-05, 다변수 미분(편미분·그래디언트)은 다변수 단원에서 정식으로 다룬다.
import { createComputeGraph } from '../../js/viz/compute-graph.js';
import { COL } from '../../js/viz/graph.js';
import { randInt, nonzero, pick, shuffle } from '../../js/practice/engine.js';
import { terms } from '../../js/core/term.js';

const term = terms();
const c = (col, s) => `<span style="color:${col}">${s}</span>`; // 그림 속 색과 같은 색으로 글자 칠하기
const paren = k => (k < 0 ? `(${k})` : String(k));

// 뉴런 하나 + 제곱 오차: L = (w·x + b − y)²
const neuron = () => [
  { id: 'x', name: 'x', input: true, value: 2, range: [-2, 2, 0.5], pos: [0.07, 0.2] },
  { id: 'w', name: 'w', input: true, value: -0.5, range: [-2, 2, 0.5], pos: [0.07, 0.62] },
  { id: 'b', name: 'b', input: true, value: 1, range: [-2, 2, 0.5], pos: [0.3, 0.84] },
  { id: 'y', name: 'y', input: true, value: 1, range: [-2, 2, 0.5], pos: [0.55, 0.84] },
  { id: 'm', name: 'm', op: '×', in: ['w', 'x'], f: (w, x) => w * x, d: (w, x) => [x, w], tex: 'w\\,x', pos: [0.28, 0.38] },
  { id: 'z', name: 'z', op: '+', in: ['m', 'b'], f: (m, b) => m + b, d: () => [1, 1], tex: 'm + b', pos: [0.5, 0.45] },
  { id: 'e', name: 'e', op: '−', in: ['z', 'y'], f: (z, y) => z - y, d: () => [1, -1], tex: 'z - y', pos: [0.72, 0.45] },
  { id: 'L', name: 'L', op: '²', in: ['e'], f: e => e * e, d: e => [2 * e], tex: 'e^2', pos: [0.92, 0.45] },
];

// 갈래(fan-out): x가 두 번 쓰이면 기울기는 두 경로에서 더해진다. f = x·y + x
const fanout = () => [
  { id: 'x', name: 'x', input: true, value: 3, range: [-3, 3, 1], pos: [0.1, 0.62] },
  { id: 'y', name: 'y', input: true, value: -2, range: [-3, 3, 1], pos: [0.1, 0.2] },
  { id: 'q', name: 'q', op: '×', in: ['x', 'y'], f: (x, y) => x * y, d: (x, y) => [y, x], tex: 'x\\,y', pos: [0.45, 0.32] },
  { id: 'f', name: 'f', op: '+', in: ['q', 'x'], f: (q, x) => q + x, d: () => [1, 1], tex: 'q + x', pos: [0.82, 0.55] },
];

// 연습·예제용: f = (x + y)·z
const sumMul = (x, y, z, range) => [
  { id: 'x', name: 'x', input: true, value: x, pos: [0.1, 0.18], ...(range ? { range: [-5, 5, 1] } : {}) },
  { id: 'y', name: 'y', input: true, value: y, pos: [0.1, 0.55], ...(range ? { range: [-5, 5, 1] } : {}) },
  { id: 'z', name: 'z', input: true, value: z, pos: [0.45, 0.85], ...(range ? { range: [-5, 5, 1] } : {}) },
  { id: 'q', name: 'q', op: '+', in: ['x', 'y'], f: (a, b) => a + b, d: () => [1, 1], tex: 'x + y', pos: [0.45, 0.36] },
  { id: 'f', name: 'f', op: '×', in: ['q', 'z'], f: (q, z) => q * z, d: (q, z) => [z, q], tex: 'q\\,z', pos: [0.85, 0.5] },
];

// 깊은 사슬: 곱셈 층 세 개. ∂L/∂x = w₁w₂w₃
const deepChain = () => [
  { id: 'x', name: 'x', input: true, value: 1, range: [-2, 2, 0.5], pos: [0.07, 0.3] },
  { id: 'w1', name: 'w1', input: true, value: 0.5, range: [-2, 2, 0.25], pos: [0.2, 0.82] },
  { id: 'w2', name: 'w2', input: true, value: 0.5, range: [-2, 2, 0.25], pos: [0.46, 0.82] },
  { id: 'w3', name: 'w3', input: true, value: 0.5, range: [-2, 2, 0.25], pos: [0.72, 0.82] },
  { id: 'h1', name: 'h1', op: '×', in: ['w1', 'x'], f: (w, x) => w * x, d: (w, x) => [x, w], tex: 'w_1 x', pos: [0.3, 0.32] },
  { id: 'h2', name: 'h2', op: '×', in: ['w2', 'h1'], f: (w, h) => w * h, d: (w, h) => [h, w], tex: 'w_2 h_1', pos: [0.56, 0.32] },
  { id: 'L', name: 'L', op: '×', in: ['w3', 'h2'], f: (w, h) => w * h, d: (w, h) => [h, w], tex: 'w_3 h_2', pos: [0.86, 0.32] },
];

// ---------- 숫자로 먼저: 기본값 x = 2, w = −0.5, b = 1, y = 1 ----------
const X0 = 2, W0 = -0.5, B0 = 1, Y0 = 1;
const M0 = W0 * X0, Z0 = M0 + B0, E0 = Z0 - Y0, L0 = E0 * E0;
const gE = 2 * E0, gZ = gE * 1, gM = gZ * 1, gB = gZ * 1, gW = gM * X0, gX = gM * W0;
const localTable = `<table class="result">
  <tr><th>노드</th><th>계산</th><th>값</th><th>국소 미분</th><th>지금 값</th></tr>
  <tr><td>곱셈</td><td>$m = w\\,x$</td><td>${M0}</td><td>$\\frac{\\partial m}{\\partial w} = x,\\ \\frac{\\partial m}{\\partial x} = w$</td><td>${X0}, ${W0}</td></tr>
  <tr><td>덧셈</td><td>$z = m + b$</td><td>${Z0}</td><td>$\\frac{\\partial z}{\\partial m} = 1,\\ \\frac{\\partial z}{\\partial b} = 1$</td><td>1, 1</td></tr>
  <tr><td>뺄셈</td><td>$e = z - y$</td><td>${E0}</td><td>$\\frac{\\partial e}{\\partial z} = 1,\\ \\frac{\\partial e}{\\partial y} = -1$</td><td>1, −1</td></tr>
  <tr><td>제곱</td><td>$L = e^2$</td><td>${L0}</td><td>$\\frac{\\partial L}{\\partial e} = 2e$</td><td>${2 * E0}</td></tr></table>`;

// ---------- 연습 문제 ----------
const WHY = [ // [질문, 정답, 오답들, 해설]
  ['역전파에서 한 변수가 두 곳에 쓰였을 때 두 경로의 기울기를 <b>더하는</b> 이유는?',
    '그 변수를 조금 바꾸면 두 경로로 동시에 출력에 영향을 주고, 작은 변화들의 효과는 더해지기 때문',
    ['두 경로 중 큰 쪽만 의미가 있어서', '기울기를 곱하면 너무 작아지기 때문에 편의상', '덧셈 노드를 지나기 때문에'],
    '$x$ 를 $\\Delta x$ 만큼 바꾸면 경로 1로 약 $g_1\\Delta x$, 경로 2로 약 $g_2\\Delta x$ 만큼 출력이 변하고, 출력의 총변화는 둘의 합 $(g_1 + g_2)\\Delta x$ 입니다. 코드에서 <code>grad +=</code> 로 누적하는 이유입니다.'],
  ['역전파를 출력(손실) 쪽에서 시작하는 이유는?',
    '손실은 숫자 하나라서, 출력 쪽부터 가면 "손실의 기울기"를 한 번 훑어 모든 입력에 대해 동시에 얻을 수 있기 때문',
    ['출력 쪽 노드가 계산하기 더 쉬워서', '입력 쪽부터 가면 연쇄법칙이 성립하지 않아서', '순전파와 반대 방향이어야 메모리를 덜 쓰기 때문'],
    '출력 쪽부터 가면 $\\frac{\\partial L}{\\partial z}$ 같은 중간 결과를 그 아래의 모든 변수가 함께 씁니다. 입력 쪽부터 가면 입력 하나마다 그래프 전체를 한 번씩 훑어야 합니다.'],
  ['곱셈 노드 $m = w\\,x$ 가 역전파 때 $w$ 쪽으로 보내는 기울기에 $x$ 가 곱해지는 이유는?',
    '$\\frac{\\partial m}{\\partial w} = x$, 즉 $w$ 를 조금 바꾸면 $m$ 이 그 $x$ 배만큼 변하기 때문',
    ['$w$ 와 $x$ 는 항상 같은 값이기 때문', '곱셈 노드는 기울기를 그대로 복사하기 때문', '$x$ 가 입력 데이터라서 항상 1이기 때문'],
    '$x$ 를 고정하고 $w$ 만 바꾸면 $m = wx$ 는 기울기 $x$ 인 직선입니다. 그래서 위에서 받은 기울기에 국소 미분 $x$ 를 곱해 보냅니다. 순전파 때 $x$ 값을 기억해 두어야 하는 이유이기도 합니다.'],
  ['파라미터가 10억 개인 모델에서 수치 미분 대신 역전파로 기울기를 구하는 이유는?',
    '수치 미분은 파라미터마다 손실을 다시 계산해야 하지만, 역전파는 순전파 한 번과 역전파 한 번으로 모든 기울기를 얻기 때문',
    ['수치 미분은 기울기의 부호를 알려 주지 못해서', '역전파는 메모리를 전혀 쓰지 않아서', '수치 미분은 미분가능한 함수에만 쓸 수 있어서'],
    '중앙 차분이라면 파라미터 하나에 손실 계산이 두 번 필요하므로 20억 번의 순전파가 듭니다. 역전파는 순전파의 몇 배 정도 비용으로 끝납니다.'],
];

const generators = [
  rng => { // 계산 그래프에서 기울기 읽기: f = (x + y)·z
    const x = nonzero(rng, -4, 4), y = randInt(rng, -4, 4), z = nonzero(rng, -3, 3), v = pick(rng, ['x', 'y', 'z']);
    const ans = v === 'z' ? x + y : z;
    return {
      kind: 'numeric', answer: ans, expected: String(ans),
      prompt: `계산 그래프 $q = x + y,\\ f = q\\cdot z$ 에서 $x = ${x},\\ y = ${y},\\ z = ${z}$ 이다. 역전파로 $\\dfrac{\\partial f}{\\partial ${v}}$ 를 구하세요.`,
      mount: el => createComputeGraph(el, { width: 380, height: 230, nodes: sumMul(x, y, z), step: 2, buttons: false }),
      hints: ['출력에서 시작: $\\partial f/\\partial f = 1$. 곱셈 노드는 상대편 값을, 덧셈 노드는 기울기를 그대로 보냅니다.', `$\\partial f/\\partial q = z = ${z}$, $\\partial f/\\partial z = q = ${x + y}$`],
      solution: v === 'z' ? `곱셈 노드는 상대편 입력 $q = ${x + y}$ 를 보냅니다: $\\partial f/\\partial z = ${ans}$`
        : `$\\partial f/\\partial q = z = ${z}$ 이고, 덧셈 노드는 이것을 그대로 $${v}$에 복사합니다: $\\partial f/\\partial ${v} = ${z}\\cdot 1 = ${ans}$`,
    };
  },
  rng => { // 뉴런 + 제곱 오차
    const x = nonzero(rng, -3, 3), w = randInt(rng, -2, 2), b = randInt(rng, -2, 2), y = randInt(rng, -3, 3), v = pick(rng, ['w', 'b']);
    const e = w * x + b - y, ans = v === 'w' ? 2 * e * x : 2 * e;
    return {
      kind: 'numeric', answer: ans, expected: String(ans),
      prompt: `$L = (wx + b - y)^2$, $x = ${x},\\ w = ${w},\\ b = ${b},\\ y = ${y}$ 일 때 $\\dfrac{\\partial L}{\\partial ${v}}$ 는?`,
      hints: [`순전파: 오차 $e = wx + b - y = ${e}$`, `역전파: $\\partial L/\\partial e = 2e = ${2 * e}$. ${v === 'w' ? '곱셈 노드 $wx$ 를 지나며 $x$가 곱해집니다.' : '덧셈 노드는 그대로 통과시킵니다.'}`],
      solution: v === 'w' ? `$\\dfrac{\\partial L}{\\partial w} = 2e\\cdot x = ${2 * e}\\cdot(${x}) = ${ans}$` : `$\\dfrac{\\partial L}{\\partial b} = 2e\\cdot 1 = ${ans}$`,
    };
  },
  rng => { // 게이트의 역전파 행동
    const gate = randInt(rng, 0, 2);
    const choices = ['위에서 온 기울기를 모든 입력에 그대로 복사한다', '위에서 온 기울기에 <b>상대편 입력값</b>을 곱해 보낸다', '위에서 온 기울기를 <b>가장 큰 입력</b>에만 보내고 나머지는 0', '위에서 온 기울기를 입력 개수로 나눠 보낸다'];
    return {
      kind: 'choice', choices, answer: String(gate), expected: String(gate),
      prompt: `역전파에서 <b>${['덧셈', '곱셈', 'max'][gate]} 노드</b> $${['a + b', 'a\\cdot b', '\\max(a, b)'][gate]}$ 는 기울기를 어떻게 보내는가?`,
      hints: ['국소 미분을 구해 보세요: 출력이 각 입력에 대해 얼마나 변하나요?'],
      solution: ['$\\partial(a + b)/\\partial a = 1$ 이므로 기울기 분배기(distributor)입니다.', '$\\partial(ab)/\\partial a = b$ 이므로 상대편 값을 곱하는 교환기(swapper)입니다.', '큰 쪽만 출력에 영향을 주므로 그쪽 국소 미분이 1, 다른 쪽은 0인 라우터(router)입니다. Max pooling이 이렇게 동작합니다.'][gate],
    };
  },
  rng => { // 갈래에서 기울기 합치기
    const x = nonzero(rng, -4, 4), y = randInt(rng, -4, 4), z = randInt(rng, -4, 4), k = randInt(rng, 0, 1);
    const tex = k === 0 ? 'f = x\\,y + x' : 'f = x\\,y + x\\,z';
    const ans = k === 0 ? y + 1 : y + z;
    return {
      kind: 'numeric', answer: ans, expected: String(ans),
      prompt: `$${tex}$ 에서 $x = ${x},\\ y = ${y}${k ? `,\\ z = ${z}` : ''}$ 일 때 $\\dfrac{\\partial f}{\\partial x}$ 는? ($x$가 두 곳에서 쓰입니다.)`,
      hints: ['$x$에서 $f$로 가는 경로가 두 개입니다. 경로마다 기울기를 구해 <b>더하세요</b>.', `경로 1 ($xy$ 를 통해): $${y}$. 경로 2: $${k ? z : 1}$`],
      solution: `두 경로의 기울기를 더합니다: $${y} + ${k ? paren(z) : 1} = ${ans}$. 역전파 코드에서 <code>grad +=</code> 로 누적하는 이유입니다.`,
    };
  },
  rng => { // 여러 단계: 2층 선형 모델 h = w₁x, ŷ = w₂h, L = (ŷ − y)²
    const x = nonzero(rng, -2, 2), w1 = nonzero(rng, -2, 2), w2 = nonzero(rng, -2, 2), y = randInt(rng, -3, 3), v = pick(rng, ['w_1', 'w_2']);
    const h = w1 * x, yh = w2 * h, e = yh - y, gyh = 2 * e, gh = gyh * w2, ans = v === 'w_1' ? gh * x : gyh * h;
    return {
      kind: 'numeric', answer: ans, expected: String(ans),
      prompt: `두 층짜리 모델 $h = w_1 x$, $\\hat y = w_2 h$, 손실 $L = (\\hat y - y)^2$ 에서 $x = ${x},\\ w_1 = ${w1},\\ w_2 = ${w2},\\ y = ${y}$ 이다. 역전파로 $\\dfrac{\\partial L}{\\partial ${v}}$ 를 구하세요.`,
      hints: [
        `1단계(순전파): $h = ${paren(w1)}\\cdot${paren(x)} = ${h}$, $\\hat y = ${paren(w2)}\\cdot${paren(h)} = ${yh}$, 오차 $\\hat y - y = ${e}$.`,
        `2단계: $\\dfrac{\\partial L}{\\partial \\hat y} = 2(\\hat y - y) = ${gyh}$.`,
        v === 'w_1' ? `3단계: 곱셈 노드 $\\hat y = w_2 h$ 를 지나 $h$ 로: $\\dfrac{\\partial L}{\\partial h} = ${gyh}\\cdot w_2 = ${gh}$.` : '3단계: 곱셈 노드 $\\hat y = w_2 h$ 에서 $w_2$ 쪽으로는 상대편 값 $h$ 를 곱해 보냅니다.',
        v === 'w_1' ? '4단계: 곱셈 노드 $h = w_1 x$ 를 지나 $w_1$ 로: 상대편 값 $x$ 를 곱합니다.' : `4단계: $${gyh}\\times h$ 를 계산하세요.`,
      ],
      solution: v === 'w_1'
        ? `$\\dfrac{\\partial L}{\\partial w_1} = 2(\\hat y - y)\\cdot w_2\\cdot x = ${gyh}\\cdot${paren(w2)}\\cdot${paren(x)} = ${ans}$`
        : `$\\dfrac{\\partial L}{\\partial w_2} = 2(\\hat y - y)\\cdot h = ${gyh}\\cdot${paren(h)} = ${ans}$`,
    };
  },
  rng => { // "왜?" 개념 문제
    const [prompt, right, wrongs, why] = pick(rng, WHY);
    const choices = shuffle(rng, [right, ...wrongs]);
    const k = String(choices.indexOf(right));
    return { kind: 'choice', choices, answer: k, expected: k, prompt, hints: ['역전파는 연쇄법칙을 노드 하나씩 적용한 것입니다. "받은 기울기 × 국소 미분"을 떠올리세요.'], solution: why };
  },
];

export default {
  id: 'c1u3-02',
  title: '연쇄법칙과 계산 그래프(역전파)',
  skill: 'c1u3.backprop',
  cards: [
    { tag: '생각해 보기', title: '수십억 개의 손잡이',
      html: `<p>가장 단순한 신경망인 뉴런 하나를 생각해 봅시다. 입력 $x$ 에 가중치 $w$ 를 곱하고 편향 $b$ 를 더해 예측 $\\hat y = wx + b$ 를 내고, 정답 $y$ 와의 차이를 제곱해 손실 $L = (wx + b - y)^2$ 을 계산합니다.</p>
        <p>손실을 줄이려면 $w$ 와 $b$ 를 어느 쪽으로, 얼마나 돌려야 할까요? 손잡이가 두 개라면 식을 통째로 미분해도 됩니다. 그런데 GPT 같은 모델은 손잡이가 수십억 개이고, 식은 수백 층짜리 합성함수입니다.</p>
        <p>이번 레슨의 답은 <b>계산을 아주 작은 단계로 쪼개고, 앞 레슨의 연쇄법칙을 출력 쪽에서부터 한 단계씩 적용하는 것</b>입니다. 이것이 모든 딥러닝 프레임워크의 심장인 ${term('역전파', 'backpropagation')}입니다.</p>` },

    { tag: '왜 필요한가', title: '손잡이를 하나씩 돌려 보면',
      html: `<p>기울기를 구하는 가장 쉬운 방법은 첫 레슨의 차분몫입니다. $w$ 만 아주 조금 바꿔 손실을 다시 계산하고, 손실이 변한 양을 바꾼 양으로 나눕니다. 이것을 ${term('수치 미분', 'numerical differentiation')}이라고 합니다.</p>
        <p>문제는 비용입니다. 손잡이 하나마다 손실을 다시 계산해야 하므로, 정확도가 좋은 중앙 차분 $\\frac{L(w + h) - L(w - h)}{2h}$ 를 쓰면 파라미터 $n$ 개에 손실 계산이 $2n$ 번 필요합니다. 파라미터가 10억 개면 20억 번의 순전파가 필요하고, 그것도 학습 한 걸음을 위해서입니다.</p>
        <p>그렇다고 손으로 전체 식을 미분할 수도 없습니다. 식이 너무 길고, 층마다 같은 계산이 반복되어 정리된 식이 엄청나게 커집니다. 둘 다 아닌 세 번째 방법이 필요합니다.</p>` },

    { tag: '왜 필요한가', title: '기호 ∂ 읽기',
      html: `<p>손실 $L$ 은 $w$, $b$, $x$, $y$ 여러 변수에 의존합니다. 이 중 <b>하나만</b> 조금 바꾸고 나머지는 그대로 둘 때 $L$ 이 몇 배로 변하는지를 ${term('편미분', 'partial derivative')}이라고 하고, $d$ 대신 둥근 $\\partial$ 를 써서 $\\dfrac{\\partial L}{\\partial w}$ 로 적습니다. "$L$ 의 $w$ 에 대한 편미분"이라고 읽습니다.</p>
        <p>계산 방법은 지금까지와 같습니다. 다른 변수를 상수로 보고 보통의 도함수를 구하면 됩니다. 편미분은 다변수 단원에서 정식으로 다루고, 이번 레슨에서는 "다른 것은 고정하고 하나만 움직였을 때의 변화율"이라는 뜻으로만 씁니다.</p>`,
      check: { kind: 'numeric', answer: -4, expected: '-4',
        prompt: '$x = 2$, $b = 1$, $y = 1$ 로 고정하면 $L = (2w + 1 - 1)^2 = 4w^2$ 입니다. $w = -0.5$ 에서 $\\dfrac{\\partial L}{\\partial w}$ 는?',
        hint: '$4w^2$ 을 $w$ 로 미분하면 $8w$ 입니다.',
        why: '$8w = 8 \\times (-0.5) = -4$. 음수이므로 $w$ 를 조금 <b>늘리면</b> 손실이 줄어듭니다. 이 숫자를 기억해 두세요. 뒤에서 식을 통째로 미분하지 않고, 작은 단계들만으로 같은 $-4$ 를 얻습니다.' } },

    { tag: '왜 필요한가', title: '계산을 작은 단계로 쪼개기',
      html: `<p>$L = (wx + b - y)^2$ 을 계산기로 계산한다면 네 번 누릅니다. 곱하고($m = wx$), 더하고($z = m + b$), 빼고($e = z - y$), 제곱합니다($L = e^2$). 이 단계들을 동그라미(노드)로, 값이 흘러가는 길을 화살표로 그린 것이 ${term('계산 그래프', 'computational graph')}입니다.</p>
        <p>그림에서 안이 칠해진 동그라미 네 개($x, w, b, y$)는 입력이고, 기호(×, +, −, ²)가 적힌 동그라미는 연산 노드입니다. 아직 값을 계산하지 않아서 연산 노드 아래에는 물음표가 있습니다. 노드 하나하나는 아주 단순해서 그 노드의 도함수는 누구나 바로 쓸 수 있습니다. 긴 합성함수를 이렇게 쪼개 두면, 연쇄법칙은 "작은 배율들을 곱하는 일"이 됩니다.</p>`,
      // 버튼 없는 정적 그림: 위젯의 안내문("다음 단계를 누르세요")은 맞지 않으므로 숨긴다
      mount: el => { createComputeGraph(el, { nodes: neuron(), height: 280, step: 0, buttons: false }); el.querySelector('.readout').style.display = 'none'; } },

    { tag: '숫자로 먼저', title: '순전파: 왼쪽에서 오른쪽으로',
      html: `<p>입력값 $x = ${X0}$, $w = ${W0}$, $b = ${B0}$, $y = ${Y0}$ 으로 시작합니다. <b>다음 단계</b>를 네 번 눌러 노드마다 ${c(COL.f, '값')}을 계산해 보세요. 이렇게 입력에서 출력으로 값을 계산하는 것을 ${term('순전파', 'forward pass')}라고 합니다.</p>`,
      mount: el => createComputeGraph(el, { nodes: neuron(), height: 280, step: 0 }) },

    { tag: '숫자로 먼저', title: '순전파 결과와 중간 값',
      html: `<p>앞 카드의 그림에서 순서대로 $m = wx = ${M0}$, $z = m + b = ${Z0}$, $e = z - y = ${E0}$, $L = e^2 = ${L0}$ 이 나옵니다. 예측 $\\hat y = z = ${Z0}$ 이 정답 1보다 1만큼 작아서 손실이 ${L0}입니다.</p>
        <p>중간 값들 $m, z, e$ 를 버리지 말고 기억해 두세요. 곧 다시 씁니다.</p>` },

    { tag: '숫자로 먼저', title: '노드마다의 국소 미분',
      html: `<p>각 노드에 대해 "입력 하나를 조금 바꾸면 그 노드의 출력이 몇 배로 변하나"를 적어 봅니다. 그래프 전체가 아니라 노드 <b>하나만</b> 보고 구하므로 ${term('국소 미분', 'local derivative')}이라고 부릅니다.</p>
        ${localTable}
        <p>곱셈 노드 $m = wx$ 에서 $w$ 쪽 국소 미분은 상대편 입력 $x$ 이고, 제곱 노드의 국소 미분 $2e$ 에는 순전파에서 계산한 $e$ 값이 필요합니다. 중간 값을 기억해 두라고 한 이유가 이것입니다. 앞 레슨에서 "바깥 배율은 안쪽 값에서 잰다"고 한 규칙이 노드마다 그대로 적용됩니다.</p>` },

    { tag: '숫자로 먼저', title: '거꾸로 곱해 오기',
      html: '<p>이제 연쇄법칙을 출력에서 입력 쪽으로 한 고리씩 적용합니다. 각 단계에서 "지금까지 모은 기울기 × 이 노드의 국소 미분"을 계산합니다. 한 단계씩 펼쳐 보세요.</p>',
      steps: [
        `<b>시작.</b> $\\dfrac{\\partial L}{\\partial L} = 1$. 출력이 자기 자신에 대해 변하는 배율은 1입니다.`,
        `<b>제곱 노드.</b> $\\dfrac{\\partial L}{\\partial e} = 1 \\times 2e = 1 \\times (${2 * E0}) = ${gE}$.`,
        `<b>뺄셈 노드.</b> $\\dfrac{\\partial L}{\\partial z} = \\dfrac{\\partial L}{\\partial e}\\cdot\\dfrac{\\partial e}{\\partial z} = ${gE} \\times 1 = ${gZ}$.`,
        `<b>덧셈 노드.</b> 두 입력 모두 국소 미분이 1이라 기울기가 그대로 복사됩니다: $\\dfrac{\\partial L}{\\partial m} = ${gM}$, $\\dfrac{\\partial L}{\\partial b} = ${gB}$.`,
        `<b>곱셈 노드.</b> $\\dfrac{\\partial L}{\\partial w} = \\dfrac{\\partial L}{\\partial m}\\cdot x = ${gM} \\times ${X0} = ${gW}$. 식을 통째로 미분해 얻은 $-4$ 와 정확히 같습니다.`,
        `<b>정리.</b> 이 과정을 <b>역전파</b>라고 합니다. 결국 $\\dfrac{\\partial L}{\\partial w} = \\dfrac{\\partial L}{\\partial e}\\cdot\\dfrac{\\partial e}{\\partial z}\\cdot\\dfrac{\\partial z}{\\partial m}\\cdot\\dfrac{\\partial m}{\\partial w}$ 라는 연쇄법칙의 곱을 <b>왼쪽(출력 쪽)부터</b> 계산한 것입니다.`,
      ],
      check: { kind: 'numeric', answer: gX, expected: String(gX),
        prompt: '같은 방법으로 입력 쪽 $\\dfrac{\\partial L}{\\partial x}$ 를 구하세요. (지금 $w = -0.5$ 입니다.)',
        hint: '곱셈 노드 $m = wx$ 에서 $x$ 쪽 국소 미분은 상대편 값 $w$ 입니다. $\\frac{\\partial L}{\\partial m} = -2$ 에 곱하세요.',
        why: `$\\dfrac{\\partial L}{\\partial x} = \\dfrac{\\partial L}{\\partial m}\\cdot w = ${gM} \\times (${W0}) = ${gX}$. 한 번의 역전파로 $w$, $b$, $x$, $y$ 모두에 대한 기울기가 함께 나옵니다. 여러 층짜리 신경망에서는 이 "입력 쪽 기울기"가 바로 앞 층이 받는 기울기가 됩니다.` } },

    { tag: '직접 해 보기', title: '한 단계씩 순전파, 거꾸로 역전파',
      html: `<p>이번에는 처음부터 끝까지 직접 진행해 보세요. 앞의 네 단계는 ${c(COL.f, '값')}을, 그다음 단계들은 ${c(COL.df, '기울기')}를 계산합니다. 역전파 중에는 지금 처리하는 노드의 간선이 ${c(COL.tan, '강조')}되고, 그 위 숫자가 국소 미분입니다.</p>
        <p>한 번 끝까지 진행했으면 슬라이더로 입력을 바꿔 가며 다시 해 보세요.</p>`,
      mount: el => createComputeGraph(el, { nodes: neuron(), height: 280 }) },

    { tag: '직접 해 보기', title: '입력을 바꾸면 보이는 두 규칙',
      html: `<p>앞 카드의 그림에서 입력을 바꿔 가며 역전파를 반복하면 두 가지가 보입니다.</p>
        <p>첫째, $\\frac{\\partial L}{\\partial w}$ 의 부호는 예측이 정답보다 클 때와 작을 때 반대입니다(오차 $e$ 가 0이 되면 기울기도 0). 둘째, $\\frac{\\partial L}{\\partial w}$ 는 언제나 $\\frac{\\partial L}{\\partial b}$ 의 $x$ 배입니다. 곱셈 노드가 $x$ 를 곱해 보내기 때문입니다.</p>` },

    { tag: '일반화', title: '노드 하나가 하는 일',
      html: `<p>숫자 예에서 모든 노드가 같은 일을 했습니다. 위(출력 쪽)에서 기울기를 받아, 자기 국소 미분을 곱해, 아래(입력 쪽)로 보냈습니다. 식으로 쓰면 다음과 같습니다.</p>
        <p class="big-idea">$$\\frac{\\partial L}{\\partial\\,\\text{입력}} \\mathrel{+}= \\frac{\\partial L}{\\partial\\,\\text{출력}} \\times \\frac{\\partial\\,\\text{출력}}{\\partial\\,\\text{입력}}$$</p>
        <p>기호를 하나씩 읽어 봅시다.</p>`,
      steps: [
        '$\\dfrac{\\partial L}{\\partial\\,\\text{출력}}$: 위에서 받은 기울기(upstream gradient). "이 노드의 출력이 조금 변하면 손실이 몇 배 변하나"입니다. 이 노드보다 출력 쪽에 있는 모든 계산이 이 숫자 하나에 요약되어 있습니다.',
        '$\\dfrac{\\partial\\,\\text{출력}}{\\partial\\,\\text{입력}}$: 국소 미분. 노드 자기 연산만 보고 구합니다. 노드는 그래프의 나머지 부분을 전혀 몰라도 됩니다.',
        '$\\times$: 연쇄법칙의 곱. 두 배율을 이어 붙이면 "입력이 조금 변하면 손실이 몇 배 변하나"가 됩니다.',
        '$\\mathrel{+}=$: 덮어쓰지 않고 <b>더합니다</b>. 한 입력이 여러 노드에 쓰이면 기울기가 여러 곳에서 도착하기 때문입니다. 뒤의 "갈래" 카드에서 봅니다.',
        `이 규칙 하나를 출력에서 입력 쪽으로 모든 노드에 적용하면 끝입니다. 이렇게 기울기를 기계적으로 계산하는 기법을 ${term('자동 미분', 'automatic differentiation')}이라고 하고, 출력 쪽부터 가는 방식을 역방향 모드라고 부릅니다.`,
      ] },

    { tag: '일반화', title: '노드 종류별 행동',
      html: `<p>자주 나오는 노드들은 국소 미분이 단순해서 역전파 때의 행동을 한 단어로 기억할 수 있습니다.</p>
        <p><b>덧셈</b> $a + b$: 두 입력 모두 국소 미분이 1이라 받은 기울기를 그대로 <b>복사</b>해 나눠 줍니다(분배기). <b>곱셈</b> $a\\cdot b$: $a$ 쪽 국소 미분이 $b$ 이므로 받은 기울기에 <b>상대편 값</b>을 곱해 보냅니다(교환기). <b>max</b> $\\max(a, b)$: 큰 쪽만 출력에 영향을 주므로 큰 쪽에만 기울기를 보내고 작은 쪽에는 0을 보냅니다(라우터).</p>
        <p>이 세 가지만 알아도 많은 계산 그래프의 기울기를 암산할 수 있습니다.</p>`,
      check: { kind: 'choice', answer: 2, expected: '2',
        choices: ['$a$ 와 $b$ 모두에 $6$', '$a$ 에 $6 \\times 3 = 18$, $b$ 에 $6 \\times 5 = 30$', '$a$ 에 $6 \\times 5 = 30$, $b$ 에 $6 \\times 3 = 18$', '$a$ 와 $b$ 모두에 $3$'],
        prompt: '곱셈 노드 $q = a\\cdot b$ 에서 $a = 3$, $b = 5$ 이고, 위에서 받은 기울기가 $\\frac{\\partial L}{\\partial q} = 6$ 입니다. $a$ 와 $b$ 로 보내는 기울기는?',
        hint: '$\\frac{\\partial q}{\\partial a} = b$, $\\frac{\\partial q}{\\partial b} = a$ 입니다. 각 입력은 상대편 값을 받습니다.',
        why: '$\\frac{\\partial L}{\\partial a} = 6 \\times b = 30$, $\\frac{\\partial L}{\\partial b} = 6 \\times a = 18$. 값이 큰 상대와 곱해진 입력일수록 기울기가 커집니다. 곱셈이 "교환기"라고 불리는 이유입니다.' } },

    { tag: '일반화', title: '갈래가 있으면 기울기를 더한다',
      html: `<p>$f = xy + x$ 에서 $x$ 는 곱셈 노드와 덧셈 노드 두 곳에 들어갑니다. $x$ 를 조금 바꾸면 두 길로 동시에 $f$ 에 영향을 주므로, 두 경로의 기울기를 <b>더해야</b> 합니다. 경로 1(곱셈을 거침)의 기울기는 $y$, 경로 2(덧셈으로 바로 감)의 기울기는 1이라서 합은 $y + 1$ 입니다.</p>
        <p>역전파를 끝까지 진행하면서 $x$ 의 ${c(COL.df, '기울기')}가 두 번에 걸쳐 쌓이는 것을 보세요.</p>`,
      mount: el => createComputeGraph(el, { nodes: fanout(), height: 260 }) },

    { tag: '일반화', title: '두 경로의 기울기 더하기',
      html: `<p>앞 카드의 그림에서 $x$ 의 기울기가 두 번에 걸쳐 쌓인 그 덧셈이 다변수 연쇄법칙의 핵심이고, 코드에서 <code>grad +=</code> 를 쓰는 이유입니다.</p>`,
      check: { kind: 'numeric', answer: -1, expected: '-1',
        prompt: '$x = 3$, $y = -2$ 일 때 $\\dfrac{\\partial f}{\\partial x}$ 는?',
        hint: '두 경로의 기울기 $y$ 와 $1$ 을 더하세요.',
        why: '$y + 1 = -2 + 1 = -1$. 식으로 확인하면 $f = x(y + 1)$ 이므로 $x$ 로 미분해 $y + 1$ 입니다. 한쪽 경로만 쓰면 $-2$ 나 $1$ 같은 틀린 답이 나옵니다.' } },

    { tag: '유도', title: '역전파는 연쇄법칙을 묶는 순서다',
      html: '<p>역전파가 연쇄법칙과 다른 새 알고리즘처럼 보일 수 있지만, 사실은 같은 곱을 <b>어느 쪽부터 계산하느냐</b>의 선택일 뿐입니다. 뉴런 예로 확인해 봅시다.</p>',
      steps: [
        '<b>1단계.</b> 손실은 $w$ 에 대해 $L = s(r(q(p(w))))$ 꼴의 긴 합성함수입니다. 여기서 $p(w) = wx$, $q(m) = m + b$, $r(z) = z - y$, $s(e) = e^2$.',
        '<b>2단계.</b> 연쇄법칙으로 $$\\frac{\\partial L}{\\partial w} = \\underbrace{\\frac{\\partial L}{\\partial e}}_{2e}\\cdot\\underbrace{\\frac{\\partial e}{\\partial z}}_{1}\\cdot\\underbrace{\\frac{\\partial z}{\\partial m}}_{1}\\cdot\\underbrace{\\frac{\\partial m}{\\partial w}}_{x}.$$',
        '<b>3단계.</b> $b$ 에 대한 기울기도 써 봅니다: $$\\frac{\\partial L}{\\partial b} = \\frac{\\partial L}{\\partial e}\\cdot\\frac{\\partial e}{\\partial z}\\cdot\\frac{\\partial z}{\\partial b}.$$ 앞의 두 인수 $\\frac{\\partial L}{\\partial e}\\cdot\\frac{\\partial e}{\\partial z} = \\frac{\\partial L}{\\partial z}$ 가 $w$ 의 식과 <b>똑같습니다</b>.',
        '<b>4단계.</b> 그러니 왼쪽(출력 쪽)부터 곱해 $\\frac{\\partial L}{\\partial z}$ 를 한 번 만들어 두면, $w$ 와 $b$ 가 그것을 함께 씁니다. 공통 부분을 다시 계산하지 않는 것, 이것이 역전파의 전부입니다.',
        '<b>5단계.</b> 층이 수백 개인 신경망에서는 출력 쪽 공통 부분이 아주 깁니다. 층마다 "지금까지의 곱"을 한 번씩만 계산해 아래로 넘기면, 모든 파라미터의 기울기를 순전파와 비슷한 비용으로 얻습니다.',
      ] },

    { tag: '유도', title: '왜 출력 쪽부터인가',
      html: `<p>같은 곱을 입력 쪽부터 계산할 수도 있습니다. $\\frac{\\partial m}{\\partial w}$ 부터 시작해 출력 쪽으로 곱해 가는 방식입니다. 그런데 이렇게 하면 결과가 "$w$ 를 바꿨을 때 모든 노드가 몇 배 변하나"가 되어, $w$ <b>하나</b>에 대한 정보만 얻습니다. 파라미터마다 그래프를 한 번씩 훑어야 하므로 수치 미분과 비슷한 비용이 듭니다.</p>
        <p>반대로 출력 쪽부터 가면 결과가 "모든 노드가 조금 변하면 손실이 몇 배 변하나"가 됩니다. 손실은 숫자 <b>하나</b>이므로 한 번만 훑으면 모든 입력에 대한 기울기가 동시에 나옵니다. 신경망 학습은 언제나 "입력(파라미터)은 수십억 개, 출력(손실)은 하나"인 상황이므로, 출력 쪽부터 가는 역전파가 압도적으로 유리합니다.</p>` },

    { tag: '흔한 오해', title: '역전파에 대한 오해',
      html: `<div class="note warn"><b>오해 1. "역전파는 연쇄법칙과 다른 특별한 알고리즘이다"</b>
          역전파는 연쇄법칙의 곱을 출력 쪽부터 묶어 계산하고, 공통 부분을 재사용하는 계산 순서입니다. 새로운 수학은 없습니다.</div>
        <div class="note warn"><b>오해 2. "기울기는 노드마다 한 번 계산해 저장하면 된다(=)"</b>
          한 변수가 여러 곳에 쓰이면 기울기가 여러 번 도착합니다. 덮어쓰면 앞의 경로가 사라집니다. 그래서 더하기(+=)로 누적하고, PyTorch에서 매 학습 단계마다 <code>zero_grad()</code> 로 누적값을 0으로 비워야 합니다.</div>` },

    { tag: '흔한 오해', title: '순전파와 입력 기울기에 대한 오해',
      html: `<div class="note warn"><b>오해 3. "역전파는 순전파와 따로 할 수 있다"</b>
          곱셈 노드는 상대편 값을, 제곱 노드는 $2e$ 를 곱해야 하므로 순전파의 중간 값이 반드시 필요합니다. 그래서 학습 중에는 중간 값을 메모리에 저장해 두고, 이것이 학습이 추론보다 메모리를 훨씬 많이 쓰는 이유입니다.</div>
        <div class="note warn"><b>오해 4. "입력 쪽 기울기 $\\partial L/\\partial x$ 는 쓸모가 없다"</b>
          데이터 $x$ 자체는 고치지 않지만, 여러 층짜리 신경망에서 한 층의 입력은 바로 앞 층의 출력입니다. 그 층의 $\\partial L/\\partial x$ 가 앞 층이 위에서 받는 기울기가 되어 역전파가 계속 이어집니다.</div>` },

    { tag: '풀이 예제', title: '덧셈 뒤에 곱셈',
      html: '<p>문제: $q = x + y$, $f = q\\cdot z$ 이고 $x = -2$, $y = 5$, $z = -4$ 일 때 $\\frac{\\partial f}{\\partial x}$, $\\frac{\\partial f}{\\partial y}$, $\\frac{\\partial f}{\\partial z}$ 를 역전파로 구하라. 먼저 직접 풀어 본 뒤, 그림의 버튼으로 확인하세요.</p>',
      mount: el => createComputeGraph(el, { width: 440, height: 250, nodes: sumMul(-2, 5, -4, true) }),
      steps: [
        '순전파: $q = -2 + 5 = 3$, $f = 3 \\times (-4) = -12$.',
        '시작: $\\frac{\\partial f}{\\partial f} = 1$.',
        '곱셈 노드(교환기): $\\frac{\\partial f}{\\partial z} = 1 \\times q = 3$, $\\frac{\\partial f}{\\partial q} = 1 \\times z = -4$.',
        '덧셈 노드(분배기): $\\frac{\\partial f}{\\partial x} = -4 \\times 1 = -4$, $\\frac{\\partial f}{\\partial y} = -4$.',
        '해석: $z$ 를 1 늘리면 $f$ 가 약 3 늘고, $x$ 나 $y$ 를 1 늘리면 $f$ 가 약 4 줄어듭니다. 실제로 $x = -1$ 로 바꾸면 $f = (4)(-4) = -16$, 정확히 4가 줄었습니다($f$ 가 $x$ 에 대해 일차식이라 근사가 아니라 정확합니다).',
      ] },

    { tag: 'AI 연결', title: 'loss.backward() 안에서 일어나는 일',
      html: `<p>PyTorch에서 <code>loss = model(x)</code> 를 실행하면 프레임워크는 계산만 하는 것이 아니라, 연산 하나하나를 노드로 하는 계산 그래프를 몰래 기록합니다. 각 노드에는 "내 국소 미분을 계산하는 방법"과 순전파 때의 입력값이 함께 저장됩니다.</p>
        <p><code>loss.backward()</code> 를 부르면 그래프를 출력에서 입력 쪽으로 위상 정렬의 역순으로 훑으며, 이번 레슨의 규칙 "받은 기울기 × 국소 미분, 그리고 +="를 노드마다 실행합니다. 끝나면 모든 파라미터의 <code>.grad</code> 에 $\\frac{\\partial L}{\\partial w}$ 가 들어 있고, 옵티마이저가 그 반대 방향으로 파라미터를 조금 옮깁니다.</p>
        <p>비용은 순전파의 몇 배 정도로 일정합니다. 대신 중간 값을 모두 기억해야 해서 메모리가 큰 부담인데, ${term('그래디언트 체크포인팅', 'gradient checkpointing')}은 일부 중간 값만 저장하고 나머지는 역전파 때 다시 계산해 메모리와 시간을 맞바꿉니다. 완료 화면의 코드 실습에서 30줄짜리 자동 미분 엔진을 직접 돌려 볼 수 있습니다.</p>` },

    { tag: 'AI 연결', title: '깊어질수록 곱이 길어진다',
      html: `<p>층이 깊어지면 입력 쪽 파라미터의 기울기는 그 위의 모든 층의 국소 미분을 곱한 값이 됩니다. 그림은 곱셈 층 세 개를 이은 사슬로, $\\frac{\\partial L}{\\partial x} = w_1 w_2 w_3$ 입니다. 역전파를 끝까지 진행하며 ${c(COL.df, '기울기')}가 입력 쪽으로 갈수록 어떻게 변하는지 보세요.</p>`,
      mount: el => createComputeGraph(el, { nodes: deepChain(), height: 250 }) },

    { tag: 'AI 연결', title: '층마다 곱해지는 배율',
      html: `<p>앞 카드의 그림에서 모든 $w$ 가 0.5이면 층을 하나 내려갈 때마다 기울기가 절반이 되어 $x$ 에서는 $0.125$ 입니다. 슬라이더로 $w$ 를 1.5나 2로 바꾸면 반대로 커집니다.</p>
        <p>실제 신경망은 층이 수십에서 수백 개라 이 효과가 지수적으로 커지고, 앞 레슨에서 본 기울기 소실과 폭발이 바로 여기서 생깁니다. 활성함수의 국소 미분이 이 곱에 어떻게 끼어드는지는 이 단원의 마지막 레슨에서 다룹니다.</p>` },
  ],
  extras: [
    { kind: 'code', title: '30줄짜리 자동 미분 엔진',
      html: '<p>Karpathy의 micrograd를 줄인 버전입니다. 각 <code>Value</code>가 자기 국소 미분을 알고, <code>backward()</code>가 위상 정렬 역순으로 연쇄법칙을 적용합니다. 수치 미분과 비교해 보세요.</p>',
      code: `class Value:
    def __init__(self, data, parents=(), local=()):
        self.data, self.grad = data, 0.0
        self.parents, self.local = parents, local   # 국소 미분
    def __add__(self, o):
        o = o if isinstance(o, Value) else Value(o)
        return Value(self.data + o.data, (self, o), (1.0, 1.0))
    def __mul__(self, o):
        o = o if isinstance(o, Value) else Value(o)
        return Value(self.data * o.data, (self, o), (o.data, self.data))
    def __sub__(self, o): return self + (o * -1)
    def __pow__(self, k): return Value(self.data ** k, (self,), (k * self.data ** (k - 1),))
    def backward(self):
        order, seen = [], set()
        def visit(v):
            if id(v) not in seen:
                seen.add(id(v)); [visit(p) for p in v.parents]; order.append(v)
        visit(self)
        self.grad = 1.0
        for v in reversed(order):                    # 출력 → 입력
            for p, d in zip(v.parents, v.local):
                p.grad += v.grad * d                 # 받은 기울기 × 국소 미분 (누적!)

x, w, b, y = Value(2.0), Value(-0.5), Value(1.0), Value(1.0)
L = (w * x + b - y) ** 2
L.backward()
print("L =", L.data, " dL/dw =", w.grad, " dL/db =", b.grad)

# 수치 미분으로 검산
f = lambda w_, b_: (w_ * 2.0 + b_ - 1.0) ** 2
h = 1e-6
print("수치:", (f(-0.5 + h, 1.0) - f(-0.5 - h, 1.0)) / (2 * h), (f(-0.5, 1.0 + h) - f(-0.5, 1.0 - h)) / (2 * h))

# 갈래: f = x*y + x  →  df/dx = y + 1
x, y = Value(3.0), Value(-2.0)
f2 = x * y + x
f2.backward()
print("df/dx =", x.grad, "(y + 1 =", y.data + 1, ")")` },
    { kind: 'rigor', title: '다변수 연쇄법칙과 역방향 모드의 효율',
      html: `<p><b>다변수 연쇄법칙.</b> $L$이 중간 변수 $v_1, \\dots, v_k$ 를 통해 $u$에 의존하면 $$\\frac{\\partial L}{\\partial u} = \\sum_{j=1}^{k} \\frac{\\partial L}{\\partial v_j}\\,\\frac{\\partial v_j}{\\partial u}.$$ 갈래에서 기울기를 더하는 규칙이 바로 이 합입니다. 그래프의 모든 경로에 대해 "경로 위 국소 미분의 곱"을 더한 것과 같습니다.</p>
        <p><b>왜 거꾸로인가.</b> 경로의 수는 깊이에 따라 지수적으로 늘 수 있지만, 출력 쪽부터 $\\bar v = \\partial L/\\partial v$ ("adjoint")를 노드마다 한 번씩만 계산하면 공통 부분을 재사용하므로 간선 수에 비례하는 시간이 듭니다. 출력이 하나(스칼라 손실)이고 입력이 많을 때는 역방향 모드가, 입력이 하나이고 출력이 많을 때는 순방향 모드가 유리합니다. 행렬로 보면 야코비안 곱 $J_1 J_2 \\cdots J_L$ 을 어느 쪽부터 곱하느냐의 차이입니다.</p>` },
  ],
  practice: { count: 7, generators },
};
