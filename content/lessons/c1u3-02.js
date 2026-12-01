// C1-U3 도함수: 연쇄법칙과 심화 · 레슨 2: 연쇄법칙과 계산 그래프(역전파)
import { createComputeGraph } from '../../js/viz/compute-graph.js';
import { randInt, nonzero, pick } from '../../js/practice/engine.js';
import { terms } from '../../js/core/term.js';

const term = terms();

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

// 연습용: f = (x + y)·z
const sumMul = (x, y, z) => [
  { id: 'x', name: 'x', input: true, value: x, pos: [0.1, 0.18] },
  { id: 'y', name: 'y', input: true, value: y, pos: [0.1, 0.55] },
  { id: 'z', name: 'z', input: true, value: z, pos: [0.45, 0.85] },
  { id: 'q', name: 'q', op: '+', in: ['x', 'y'], f: (a, b) => a + b, d: () => [1, 1], tex: 'x + y', pos: [0.45, 0.36] },
  { id: 'f', name: 'f', op: '×', in: ['q', 'z'], f: (q, z) => q * z, d: (q, z) => [z, q], tex: 'q\\,z', pos: [0.85, 0.5] },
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
      solution: `두 경로의 기울기를 더합니다: $${y} + ${k ? (z < 0 ? `(${z})` : z) : 1} = ${ans}$. 역전파 코드에서 <code>grad +=</code> 로 누적하는 이유입니다.`,
    };
  },
];

export default {
  id: 'c1u3-02',
  title: '연쇄법칙과 계산 그래프(역전파)',
  skill: 'c1u3.backprop',
  sections: [
    { kind: 'hook', title: '먼저 예측해 보기',
      html: '<p>손실 $L = (wx + b - y)^2$ 을 줄이려면 $w$와 $b$를 어느 쪽으로 움직여야 할까요? 식을 통째로 미분할 수도 있지만, 파라미터가 수십억 개인 신경망에서는 어떻게 할까요? <b>계산을 작은 단계로 쪼개면</b> 무엇이 쉬워질지 생각해 보세요.</p>' },
    { kind: 'explore', title: '한 단계씩 순전파, 거꾸로 역전파',
      html: `<p>뉴런 하나 $\\hat y = wx + b$ 와 제곱 오차 손실입니다. <b>다음 단계</b>를 눌러 먼저 왼쪽에서 오른쪽으로 값(검정)을 계산하고, 이어서 오른쪽에서 왼쪽으로 기울기(주황)를 보내 보세요. 파란색 간선의 숫자가 그 노드의 국소 미분입니다.</p>
        <ul><li>슬라이더로 $w$를 바꾸면 $\\partial L/\\partial w$ 의 부호는 언제 바뀌나요?</li><li>$\\partial L/\\partial w$ 와 $\\partial L/\\partial b$ 사이에는 어떤 관계가 있나요?</li></ul>`,
      mount: el => createComputeGraph(el, { nodes: neuron() }) },
    { kind: 'explain', title: '핵심 아이디어',
      html: `<p class="big-idea">${term('계산 그래프', 'computational graph')}에서 ${term('역전파', 'backpropagation')}는 연쇄법칙을 출력에서 입력 쪽으로 한 노드씩 적용하는 것이다: <b>받은 기울기 × 국소 미분</b>을 입력으로 보낸다.</p>
        <p>$$\\underbrace{\\frac{\\partial L}{\\partial \\text{입력}}}_{\\text{보낼 기울기}} \\mathrel{+}= \\underbrace{\\frac{\\partial L}{\\partial \\text{출력}}}_{\\text{위에서 받은 기울기}} \\times \\underbrace{\\frac{\\partial\\,\\text{출력}}{\\partial\\,\\text{입력}}}_{\\text{국소 미분}}$$</p>
        <ul><li>각 노드는 자기 연산의 국소 미분만 알면 됩니다. 전체 식을 몰라도 됩니다.</li>
        <li>덧셈 노드는 기울기를 그대로 복사, 곱셈 노드는 상대편 값을 곱함, 제곱 노드는 $2e$ 를 곱함.</li>
        <li>한 변수가 여러 곳에 쓰이면(갈래) 각 경로의 기울기를 <b>더합니다</b>(아래 탐험).</li>
        <li>순전파 한 번 + 역전파 한 번으로 <b>모든</b> 입력에 대한 기울기를 얻습니다. 이것이 ${term('자동 미분', 'automatic differentiation')}의 역방향 모드입니다.</li></ul>` },
    { kind: 'explore', title: '갈래가 있으면 기울기를 더한다',
      html: '<p>$f = xy + x$ 에서 $x$는 곱셈 노드와 덧셈 노드에 모두 들어갑니다. 역전파 마지막 단계에서 $\\partial f/\\partial x$ 가 두 번 누적되는 것을 보세요. 결과는 $y + 1$ 입니다.</p>',
      mount: el => createComputeGraph(el, { nodes: fanout(), height: 260 }) },
    { kind: 'example', title: '풀이 예제',
      steps: [
        '문제: $x = 2,\\ w = -0.5,\\ b = 1,\\ y = 1$ 에서 $L = (wx + b - y)^2$ 의 $\\partial L/\\partial w$, $\\partial L/\\partial b$ 를 역전파로 구하라.',
        '순전파: $m = wx = -1$, $z = m + b = 0$, $e = z - y = -1$, $L = e^2 = 1$.',
        '역전파: $\\partial L/\\partial e = 2e = -2$. 뺄셈 노드: $\\partial L/\\partial z = -2$. 덧셈 노드: $\\partial L/\\partial m = -2$, $\\partial L/\\partial b = -2$.',
        '곱셈 노드: $\\partial L/\\partial w = -2\\times x = -4$, ($\\partial L/\\partial x = -2\\times w = 1$). 기울기가 음수이므로 $w$와 $b$를 <b>늘리면</b> 손실이 줄어듭니다. 탐험에서 확인해 보세요.',
      ] },
    { kind: 'ai', level: 'star', title: 'AI 연결: PyTorch의 loss.backward() 가 하는 일',
      html: `<ul><li>PyTorch, JAX 같은 프레임워크는 순전파를 실행하면서 계산 그래프를 기록하고, <code>loss.backward()</code> 를 부르면 바로 이 탐험처럼 그래프를 거꾸로 훑으며 모든 파라미터의 <code>.grad</code> 를 채웁니다.</li>
        <li>역전파 비용은 순전파의 몇 배 정도로 일정합니다. 파라미터가 $n$개일 때 수치 미분은 $n$번의 순전파가 필요하지만 역전파는 한 번이면 됩니다. 수십억 파라미터 모델을 학습할 수 있는 이유입니다.</li>
        <li>대신 역전파는 순전파의 중간값(곱셈 노드의 상대편 값 등)을 기억해야 하므로 메모리를 많이 씁니다. ${term('그래디언트 체크포인팅', 'gradient checkpointing')}은 일부만 저장하고 나머지를 다시 계산해 메모리를 아낍니다.</li></ul>` },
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
  practice: { count: 6, generators },
};
