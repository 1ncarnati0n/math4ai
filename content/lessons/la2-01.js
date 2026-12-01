// LA2 행렬 변환 · 레슨 1: 선형변환은 격자를 변형한다 (파일럿 레슨: 이후 레슨 템플릿의 기준)
import { createGridTransform, COLORS } from '../../js/viz/grid-transform.js';
import { randInt, pick } from '../../js/practice/engine.js';

const I = `<span style="color:${COLORS.i};font-weight:700">î</span>`;
const J = `<span style="color:${COLORS.j};font-weight:700">ĵ</span>`;
const mat = (a, b, c, d) => `\\begin{bmatrix} ${a} & ${b} \\\\ ${c} & ${d} \\end{bmatrix}`;
const vec = (x, y) => `\\begin{bmatrix} ${x} \\\\ ${y} \\end{bmatrix}`;
const nz = rng => { let v; do v = randInt(rng, -3, 3); while (v === 0); return v; };
const parsePair = s => String(s).split(/[,\s]+/).filter(Boolean).map(Number);

// ── 연습 문제 생성기: 모두 (rng) => problem. expected는 자동 검증용 정답 입력.
const generators = [
  // 1) 그림 조작형: 행렬의 열 = 기저벡터의 도착점
  rng => {
    const t = { a: nz(rng), b: randInt(rng, -2, 2), c: randInt(rng, -2, 2), d: nz(rng) };
    return {
      kind: 'manipulate',
      prompt: `${I}와 ${J}의 끝점을 끌어서 행렬 $A = ${mat(t.a, t.b, t.c, t.d)}$ 가 나타내는 변환을 만드세요.`,
      mount: el => createGridTransform(el, { size: 340, range: 4 }),
      check: api => { const m = api.get(); return ['a', 'b', 'c', 'd'].every(k => Math.abs(m[k] - t[k]) < 1e-6); },
      expected: { get: () => t },
      hints: [`행렬의 <b>첫 번째 열</b>이 ${I}가 도착하는 곳입니다.`, `${I} → $(${t.a}, ${t.c})$, ${J} → $(${t.b}, ${t.d})$`],
      solution: `첫 열 $(${t.a}, ${t.c})$은 ${I}의 도착점, 둘째 열 $(${t.b}, ${t.d})$은 ${J}의 도착점입니다.`,
    };
  },
  // 2) 벡터의 상: x·î + y·ĵ 가 어디로 가는가
  rng => {
    const [a, b, c, d] = [nz(rng), randInt(rng, -2, 2), randInt(rng, -2, 2), nz(rng)];
    const [x, y] = [nz(rng), nz(rng)];
    const p = a * x + b * y, q = c * x + d * y;
    return {
      kind: 'numeric',
      prompt: `$A = ${mat(a, b, c, d)}$ 일 때 $A${vec(x, y)}$ 는? <span class="muted">(예: <code>3, -1</code> 형식으로 입력)</span>`,
      check: s => { const v = parsePair(s); return v.length === 2 && v[0] === p && v[1] === q; },
      expected: `${p}, ${q}`,
      hints: [`$${vec(x, y)} = ${x}\\,\\hat\\imath + ${y}\\,\\hat\\jmath$ 이고, 선형변환은 이 조합을 그대로 유지합니다.`,
        `$${x}${vec(a, c)} + ${y}${vec(b, d)}$ 를 계산하세요.`],
      solution: `$${x}${vec(a, c)} + ${y}${vec(b, d)} = ${vec(p, q)}$`,
    };
  },
  // 3) 행렬식 = 넓이 배율
  rng => {
    const [a, b, c, d] = [nz(rng), randInt(rng, -3, 3), randInt(rng, -3, 3), nz(rng)];
    const det = a * d - b * c;
    return {
      kind: 'numeric', answer: det, expected: String(det),
      prompt: `$A = ${mat(a, b, c, d)}$ 로 변환하면 단위정사각형(넓이 1)은 평행사변형이 됩니다. 방향을 고려한 넓이 배율 $\\det A$ 는?`,
      hints: ['$\\det\\begin{bmatrix} a & b \\\\ c & d \\end{bmatrix} = ad - bc$', `$(${a})(${d}) - (${b})(${c})$`],
      solution: `$\\det A = ${a}\\cdot${d} - (${b})(${c}) = ${det}$. ${det < 0 ? '음수이므로 평면의 방향이 뒤집힙니다.' : det === 0 ? '0이므로 평면이 직선(또는 점)으로 납작해집니다.' : ''}`,
    };
  },
  // 4) 기하학적 해석 (객관식)
  rng => {
    const cases = [
      { m: [2, 0, 0, 2], ans: 0 }, { m: [0, -1, 1, 0], ans: 1 }, { m: [1, 2, 2, 4], ans: 2 }, { m: [1, 0, 0, -1], ans: 3 },
    ];
    const cs = pick(rng, cases);
    const choices = ['모든 방향으로 균일하게 확대', '90° 회전 (넓이 보존)', '평면이 한 직선으로 납작해짐', 'x축에 대한 반사 (방향 뒤집힘)'];
    return {
      kind: 'choice', choices, answer: String(cs.ans), expected: String(cs.ans),
      prompt: `$A = ${mat(...cs.m)}$ 가 하는 일로 가장 알맞은 것은?`,
      hints: [`각 열을 ${I}, ${J}의 도착점으로 그려 보세요.`, `$\\det A = ${cs.m[0] * cs.m[3] - cs.m[1] * cs.m[2]}$`],
      solution: choices[cs.ans],
    };
  },
];

export default {
  id: 'la2-01',
  title: '선형변환은 격자를 변형한다',
  skill: 'la2.linear-transform-basics',
  sections: [
    { kind: 'hook', title: '먼저 예측해 보기',
      html: `<p>아래 행렬 $${mat(1, 1, 0, 1)}$ 을 평면 전체에 적용하면 격자는 어떻게 될까요? <b>재생 버튼을 누르기 전에</b> 머릿속으로 그려 보세요.</p>`,
      mount: el => createGridTransform(el, { initial: { a: 1, b: 1, c: 0, d: 1, t: 0 } }) },
    { kind: 'explore', title: '직접 만져 보기',
      html: `<p>${I}(초록)와 ${J}(주황)의 끝점을 끌어 보세요. 격자선은 <b>평행하고 같은 간격</b>을 유지하고 원점은 고정됩니다. 이것이 "선형"이라는 말의 기하학적 의미입니다.</p>
        <ul><li>보라 영역의 넓이를 0으로 만들 수 있나요?</li><li>보라 영역을 뒤집으면 det의 부호는?</li><li>"고유벡터"를 켜고, 변환 후에도 <b>자기 방향을 유지하는 선</b>을 찾아보세요.</li></ul>`,
      mount: el => createGridTransform(el, { initial: { a: 2, b: 1, c: 1, d: 2 }, eigenToggle: true }) },
    { kind: 'explain', title: '핵심 아이디어',
      html: `<p class="big-idea">행렬은 "${I}와 ${J}가 어디로 가는지"를 적어 둔 표다.</p>
        <p>$$A = \\begin{bmatrix} \\color{${COLORS.i}}{a} & \\color{${COLORS.j}}{b} \\\\ \\color{${COLORS.i}}{c} & \\color{${COLORS.j}}{d} \\end{bmatrix}, \\quad
        A\\begin{bmatrix} x \\\\ y \\end{bmatrix} = x\\color{${COLORS.i}}{\\begin{bmatrix} a \\\\ c \\end{bmatrix}} + y\\color{${COLORS.j}}{\\begin{bmatrix} b \\\\ d \\end{bmatrix}}$$</p>
        <p>모든 벡터는 $x\\hat\\imath + y\\hat\\jmath$ 이고, 선형변환은 이 "레시피" $(x, y)$를 그대로 둔 채 재료 $\\hat\\imath, \\hat\\jmath$만 바꿉니다.</p>
        <p class="big-idea">행렬식 $\\det A = ad - bc$ 는 넓이가 몇 배로 변하는지(부호는 방향)를 나타낸다.</p>` },
    { kind: 'example', title: '풀이 예제',
      steps: [
        `문제: $A = ${mat(2, -1, 1, 1)}$ 일 때 $A${vec(3, 2)}$ 를 구하라.`,
        `${I}의 도착점은 첫 열 $${vec(2, 1)}$, ${J}의 도착점은 둘째 열 $${vec(-1, 1)}$ 입니다.`,
        `$${vec(3, 2)} = 3\\hat\\imath + 2\\hat\\jmath$ 이므로 $3${vec(2, 1)} + 2${vec(-1, 1)}$ 입니다.`,
        `$= ${vec(6, 3)} + ${vec(-2, 2)} = ${vec(4, 5)}$`,
      ] },
    { kind: 'ai', level: 'star', title: 'AI 연결: 신경망의 한 층 = 격자 변형 + 구부리기',
      html: `<p>신경망의 완전연결층은 $\\mathbf{h} = \\sigma(W\\mathbf{x} + \\mathbf{b})$ 입니다. $W\\mathbf{x}$는 지금 본 <b>격자 변형</b>이고, $\\mathbf{b}$는 평행이동, $\\sigma$(ReLU 등)는 격자를 <b>구부리는</b> 비선형 단계입니다.</p>
        <ul><li>$\\det W = 0$ 이면 정보가 납작해져 사라집니다. 입력의 서로 다른 두 점이 같은 점으로 갑니다.</li>
        <li>층을 여러 개 쌓는 것은 행렬곱, 즉 변환의 <b>합성</b>입니다(다음 레슨). 비선형 $\\sigma$가 없다면 층을 아무리 쌓아도 행렬 하나와 같습니다.</li>
        <li>단어 임베딩에 행렬을 곱하는 것(attention의 $W_Q, W_K, W_V$)도 공간 전체를 다른 좌표로 옮기는 선형변환입니다.</li></ul>` },
    { kind: 'rigor', title: '선형변환의 정의와 행렬 표현',
      html: `<p>함수 $T: \\mathbb R^n \\to \\mathbb R^m$ 이 모든 $\\mathbf u, \\mathbf v$, $c$에 대해 $T(\\mathbf u + \\mathbf v) = T(\\mathbf u) + T(\\mathbf v)$, $T(c\\mathbf u) = cT(\\mathbf u)$ 를 만족하면 <b>선형변환</b>이라 한다.</p>
        <p><b>정리.</b> 선형변환은 행렬 $A = [\\,T(\\mathbf e_1)\\ \\cdots\\ T(\\mathbf e_n)\\,]$ 에 대해 $T(\\mathbf x) = A\\mathbf x$ 이다.</p>
        <p><b>증명.</b> $\\mathbf x = \\sum x_i\\mathbf e_i$ 이므로 선형성에 의해 $T(\\mathbf x) = \\sum x_iT(\\mathbf e_i) = A\\mathbf x$. ∎ 격자선이 평행·등간격을 유지하고 원점이 고정되는 것은 이 두 성질의 기하학적 모습입니다.</p>` },
  ],
  practice: { count: 6, generators },
};
