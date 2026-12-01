// LA2 행렬 변환 · 레슨 1: 선형변환은 격자를 변형한다
// 카드형(2026-12-01): 숫자로 먼저(입력 → 출력 표) → 선형의 조건 → 행렬 = î, ĵ의 도착점 → 행렬-벡터 곱 유도 → 넓이 배율(det).
// 범위: 선형변환, 행렬-벡터 곱, 행렬식의 기하학적 뜻(넓이 배율)까지. 행렬 곱(합성), 역행렬, 고유벡터는 이후 레슨에서 다룬다.
import { createGridTransform, COLORS } from '../../js/viz/grid-transform.js';
import { createPlane } from '../../js/viz/plane2d.js';
import { P as PAL } from '../../js/viz/palette.js';
import { randInt, pick, shuffle, vecCheck } from '../../js/practice/engine.js';
import { terms } from '../../js/core/term.js';

const term = terms();

const c = (col, s) => `<span style="color:${col}">${s}</span>`; // 그림 속 색과 같은 색으로 글자 칠하기
const I = `<span style="color:${COLORS.i};font-weight:700">î</span>`;
const J = `<span style="color:${COLORS.j};font-weight:700">ĵ</span>`;
const mat = (a, b, cc, d) => `\\begin{bmatrix} ${a} & ${b} \\\\ ${cc} & ${d} \\end{bmatrix}`;
const vec = (x, y) => `\\begin{bmatrix} ${x} \\\\ ${y} \\end{bmatrix}`;
const nz = rng => { let v; do v = randInt(rng, -3, 3); while (v === 0); return v; };
const parsePair = s => String(s).split(/[,\s]+/).filter(Boolean).map(Number);
// x·A + y·B 를 "3\,A - 2\,B", "A - B" 처럼 (계수 1은 숫자 생략, 음수는 빼기로)
const lc = (x, y, A, B) => `${x === 1 ? '' : x === -1 ? '-' : `${x}\\,`}${A} ${y < 0 ? '-' : '+'} ${Math.abs(y) === 1 ? '' : `${Math.abs(y)}\\,`}${B}`;
const grid = initial => el => createGridTransform(el, { size: 380, initial }); // 재생 버튼으로 I → A를 보여 주는 그림

// ---------- 숫자로 먼저: A = [[2, -1], [1, 1]] 에 여러 벡터 넣기 ----------
const A0 = [2, -1, 1, 1];
const apply = ([a, b, cc, d], [x, y]) => [a * x + b * y, cc * x + d * y];
const INS = [[1, 0], [0, 1], [1, 1], [3, 2], [-1, 2]];
const ioTable = `<table class="numtab">
  <tr><th>입력 $(x, y)$</th>${INS.map(v => `<td>$(${v[0]}, ${v[1]})$</td>`).join('')}</tr>
  <tr><th>출력 $(2x - y,\\ x + y)$</th>${INS.map(v => `<td>$(${apply(A0, v).join(', ')})$</td>`).join('')}</tr></table>`;

// ---------- 선형인 것과 아닌 것: 같은 격자에 세 가지 규칙 적용 ----------
const MAPS = [
  { name: '선형 (기울이기)', f: (x, y) => [x + 0.5 * y, -0.3 * x + y], note: '격자선이 곧고, 평행하고, 간격이 같으며, 원점이 제자리에 있습니다. <b>선형</b>입니다.' },
  { name: '평행이동', f: (x, y) => [x + 1, y + 0.5], note: '격자선은 곧고 평행하지만 <b>원점이 움직였습니다</b>. 선형이 아닙니다.' },
  { name: '구부리기', f: (x, y) => [x, y + 0.15 * x * x], note: '세로선은 그대로지만 가로선이 <b>휘었습니다</b>. 선형이 아닙니다.' },
];
function mapDraw(g, s) {
  const M = MAPS[s.which] ?? MAPS[0], n = 40;
  for (let k = -6; k <= 6; k++) for (const dir of [0, 1]) {
    for (let i = 0; i < n; i++) {
      const t0 = -6 + 12 * i / n, t1 = -6 + 12 * (i + 1) / n;
      const p = dir ? M.f(k, t0) : M.f(t0, k), q = dir ? M.f(k, t1) : M.f(t1, k);
      g.line(p[0], p[1], q[0], q[1], COLORS.grid, k === 0 ? 2.5 : 1);
    }
  }
  const o = M.f(0, 0);
  g.dot(o[0], o[1], PAL.ink, 5); g.text(o[0], o[1], '원점의 상', PAL.ink);
  return `<b>${M.name}</b><br>${M.note}`;
}

// ---------- 연습 문제 ----------
const WHY = [ // "왜?"를 묻는 개념 문제: [질문, 정답, 오답들, 해설]
  ['2×2 행렬의 숫자 네 개만으로 평면 위 <b>모든</b> 점이 어디로 가는지 알 수 있는 이유는?',
    '모든 벡터가 $x\\hat\\imath + y\\hat\\jmath$ 이고, 선형변환은 이 조합을 유지하므로 $\\hat\\imath, \\hat\\jmath$ 의 도착점만 알면 되기 때문',
    ['평면의 점이 사실 네 개뿐이기 때문', '행렬이 모든 점의 좌표를 따로 저장하기 때문', '선형변환은 모든 점을 같은 곳으로 보내기 때문'],
    '선형변환 $T$ 는 $T(x\\hat\\imath + y\\hat\\jmath) = xT(\\hat\\imath) + yT(\\hat\\jmath)$ 를 만족합니다. 그래서 $T(\\hat\\imath)$, $T(\\hat\\jmath)$ 두 벡터(숫자 네 개)가 정해지면 나머지는 모두 따라 정해집니다.'],
  ['평행이동 $(x, y) \\mapsto (x + 1, y)$ 가 선형변환이 아닌 이유는?',
    '원점 $(0, 0)$ 이 $(1, 0)$ 으로 움직이기 때문. 선형변환은 언제나 원점을 원점으로 보낸다',
    ['격자선이 휘어지기 때문', '넓이가 바뀌기 때문', '행렬식이 음수이기 때문'],
    '선형이면 $T(\\mathbf 0) = T(0\\cdot\\mathbf v) = 0\\cdot T(\\mathbf v) = \\mathbf 0$ 이어야 합니다. 평행이동은 격자 모양은 그대로 두지만 원점을 옮기므로 선형이 아닙니다. 신경망에서는 이 부분을 편향 $\\mathbf b$ 로 따로 더합니다.'],
  ['$\\det A = 0$ 인 변환을 거치면 정보가 사라진다고 하는 이유는?',
    '평면 전체가 직선이나 점으로 납작해져, 서로 다른 입력이 같은 출력으로 가기 때문',
    ['모든 벡터의 길이가 0이 되기 때문', '격자가 회전하기 때문', '행렬의 성분이 모두 0이기 때문'],
    '넓이 배율이 0이면 단위정사각형이 넓이 0인 도형(선분이나 점)이 됩니다. 2차원이 1차원 이하로 눌리니, 원래 다른 위치였던 점들이 겹칩니다. 출력만 보고는 입력을 되찾을 수 없습니다.'],
  ['행렬 $A$ 의 첫 번째 <b>열</b>이 $\\hat\\imath$ 의 도착점인 이유는?',
    '$A\\begin{bmatrix}1\\\\0\\end{bmatrix}$ 을 계산하면 첫 번째 열만 남기 때문',
    ['첫 번째 행이 $x$ 좌표를 뜻하기 때문', '관례일 뿐 수학적 이유는 없기 때문', '$\\hat\\imath$ 가 가장 긴 벡터이기 때문'],
    '$A\\begin{bmatrix}1\\\\0\\end{bmatrix} = 1\\cdot(\\text{첫 열}) + 0\\cdot(\\text{둘째 열}) = \\text{첫 열}$. 행렬-벡터 곱의 정의가 "열들의 선형결합"이므로 열이 곧 기저벡터의 도착점입니다.'],
];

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
    const [a, b, cc, d] = [nz(rng), randInt(rng, -2, 2), randInt(rng, -2, 2), nz(rng)];
    const [x, y] = [nz(rng), nz(rng)];
    const p = a * x + b * y, q = cc * x + d * y;
    return {
      kind: 'numeric',
      prompt: `$A = ${mat(a, b, cc, d)}$ 일 때 $A${vec(x, y)}$ 는? <span class="muted">(예: <code>3, -1</code> 형식으로 입력)</span>`,
      check: s => { const v = parsePair(s); return v.length === 2 && v[0] === p && v[1] === q; },
      expected: `${p}, ${q}`,
      hints: [`$${vec(x, y)} = ${lc(x, y, '\\hat\\imath', '\\hat\\jmath')}$ 이고, 선형변환은 이 조합을 그대로 유지합니다.`,
        `$${lc(x, y, vec(a, cc), vec(b, d))}$ 를 계산하세요.`],
      solution: `$${lc(x, y, vec(a, cc), vec(b, d))} = ${vec(p, q)}$`,
    };
  },
  // 3) 행렬식 = 넓이 배율
  rng => {
    const [a, b, cc, d] = [nz(rng), randInt(rng, -3, 3), randInt(rng, -3, 3), nz(rng)];
    const det = a * d - b * cc;
    return {
      kind: 'numeric', answer: det, expected: String(det),
      prompt: `$A = ${mat(a, b, cc, d)}$ 로 변환하면 단위정사각형(넓이 1)은 평행사변형이 됩니다. 방향을 고려한 넓이 배율 $\\det A$ 는?`,
      hints: ['$\\det\\begin{bmatrix} a & b \\\\ c & d \\end{bmatrix} = ad - bc$', `$(${a})(${d}) - (${b})(${cc})$`],
      solution: `$\\det A = (${a})(${d}) - (${b})(${cc}) = ${det}$. ${det < 0 ? '음수이므로 평면의 방향이 뒤집힙니다.' : det === 0 ? '0이므로 평면이 직선(또는 점)으로 납작해집니다.' : ''}`,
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
  // 5) 여러 단계: 직사각형의 상의 넓이 = |det| × 원래 넓이
  rng => {
    let a, b, cc, d;
    do { [a, b, cc, d] = [nz(rng), randInt(rng, -2, 2), randInt(rng, -2, 2), nz(rng)]; } while (a * d - b * cc === 0);
    const p = randInt(rng, 1, 4), q = randInt(rng, 1, 3), det = a * d - b * cc, S = Math.abs(det) * p * q;
    return {
      kind: 'numeric', answer: S, expected: String(S),
      prompt: `꼭짓점이 $(0, 0), (${p}, 0), (${p}, ${q}), (0, ${q})$ 인 직사각형을 $A = ${mat(a, b, cc, d)}$ 로 변환한 평행사변형의 넓이는?`,
      hints: [
        `1단계: 원래 직사각형의 넓이는 $${p} \\times ${q} = ${p * q}$ 입니다.`,
        `2단계: 넓이 배율 $\\det A = (${a})(${d}) - (${b})(${cc}) = ${det}$.`,
        `3단계: 넓이는 음수가 될 수 없으므로 절댓값을 씁니다: $|${det}| \\times ${p * q}$.`,
      ],
      solution: `$|\\det A| \\times ${p * q} = ${Math.abs(det)} \\times ${p * q} = ${S}$. 선형변환은 모든 도형의 넓이를 같은 배율 $|\\det A|$ 로 바꿉니다.${det < 0 ? ' (det가 음수이므로 도형의 방향은 뒤집힙니다.)' : ''}`,
    };
  },
  // 6) "왜?" 개념 문제: 보기 순서를 섞고 정답 위치를 계산한다
  rng => {
    const [prompt, right, wrongs, why] = pick(rng, WHY);
    const choices = shuffle(rng, [right, ...wrongs]);
    const k = String(choices.indexOf(right));
    return { kind: 'choice', choices, answer: k, expected: k, prompt, hints: [`행렬은 ${I}와 ${J}가 어디로 가는지 적어 둔 표라는 점을 떠올리세요.`], solution: why };
  },
];

export default {
  id: 'la2-01',
  title: '선형변환은 격자를 변형한다',
  skill: 'la2.linear-transform-basics',
  cards: [
    { tag: '생각해 보기', title: '평면 전체를 한꺼번에 움직이면',
      html: `<p>아래 그림의 흐린 격자는 보통의 좌표평면입니다. 이제 행렬 $${mat(1, 1, 0, 1)}$ 을 평면의 <b>모든 점</b>에 한꺼번에 적용하려고 합니다.</p>
        <p>격자는 어떤 모양이 될까요? 정사각형 칸들이 어떻게 찌그러질지 머릿속으로 그려 본 뒤, <b>재생</b> 버튼을 눌러 확인해 보세요.</p>`,
      mount: grid({ a: 1, b: 1, c: 0, d: 1, t: 0 }) },

    { tag: '왜 필요한가', title: '점 하나가 아니라 공간 전체를 옮기는 규칙',
      html: `<p>지금까지 함수는 수 하나를 받아 수 하나를 내놓았습니다. 이번에는 벡터를 받아 벡터를 내놓는 함수, 즉 평면의 점을 평면의 다른 점으로 옮기는 규칙을 봅니다. 이런 함수를 <b>변환</b>이라고 합니다.</p>
        <p>변환은 아무렇게나 만들 수 있지만, 그중 특별히 다루기 쉬운 종류가 <b>선형변환</b>입니다. 격자를 곧게, 평행하게, 같은 간격으로 유지하는 변환입니다. 이런 변환은 아무리 많은 점을 옮겨도 <b>숫자 네 개</b>만으로 완전히 적어 둘 수 있습니다. 그 숫자 네 개를 정리한 것이 행렬입니다.</p>
        <p>이미지 회전, 3D 그래픽의 카메라 시점, 신경망의 한 층까지 모두 선형변환을 바탕으로 합니다. 이 레슨에서는 행렬이 왜 숫자 네 개로 충분한지, 그 숫자를 어떻게 읽는지 알아봅니다.</p>` },

    { tag: '숫자로 먼저', title: '입력과 출력을 표로 보면',
      html: `<p>규칙 "$(x, y)$ 를 $(2x - y,\\ x + y)$ 로 보낸다"에 여러 벡터를 넣어 보았습니다.</p>
        ${ioTable}
        <p>첫 두 열을 보세요. $\\hat\\imath = (1, 0)$ 은 $(2, 1)$ 로, $\\hat\\jmath = (0, 1)$ 은 $(-1, 1)$ 로 갑니다. 셋째 열의 $(1, 1) = \\hat\\imath + \\hat\\jmath$ 는 $(2, 1) + (-1, 1) = (1, 2)$ 로 갑니다. 입력을 더한 것의 출력이 출력을 더한 것과 같습니다.</p>
        <p>넷째 열도 마찬가지입니다. $(3, 2) = 3\\hat\\imath + 2\\hat\\jmath$ 의 출력 $(4, 5)$ 는 $3(2, 1) + 2(-1, 1) = (6 - 2, 3 + 2)$ 와 같습니다. 두 기저벡터의 도착점만 알면 나머지는 계산할 필요도 없어 보입니다.</p>`,
      check: { kind: 'numeric', answer: '3, 3', expected: '3, 3', check: vecCheck([3, 3]),
        prompt: '같은 규칙에서 $(2, 1)$ 은 어디로 갈까요? 표의 $\\hat\\imath$, $\\hat\\jmath$ 의 도착점만 써서 구해 보세요. <span class="muted">(예: <code>3, -1</code>)</span>',
        hint: '$(2, 1) = 2\\hat\\imath + 1\\hat\\jmath$ 이므로 $2(2, 1) + 1(-1, 1)$ 을 계산하세요.',
        why: '$2(2, 1) + (-1, 1) = (4 - 1, 2 + 1) = (3, 3)$. 규칙에 직접 넣어도 $(2\\cdot2 - 1,\\ 2 + 1) = (3, 3)$ 으로 같습니다.' } },

    { tag: '직접 해 보기', title: '기저벡터를 끌어 격자 바꾸기',
      html: `<p>${I}와 ${J}의 끝점을 끌어 보세요. ${c(COLORS.grid, '변형된 격자')}는 두 화살표를 따라 함께 움직이고, 오른쪽 입력칸에는 행렬이 실시간으로 바뀌어 나타납니다.</p>
        <p>어떻게 끌어도 격자선은 <b>곧고, 평행하고, 같은 간격</b>을 유지하며 원점은 움직이지 않습니다. ${c(PAL.violet, '보라 영역')}은 원래 넓이 1이던 단위정사각형이 변한 모습입니다. 이 영역의 넓이를 0으로 만들 수 있을까요? 영역을 뒤집으면 아래 det 값의 부호는 어떻게 될까요?</p>
        <p class="muted">"고유벡터"를 켜면 변환 뒤에도 자기 방향을 유지하는 ${c(COLORS.eig, '보라 직선')}이 보입니다. 미리 보기일 뿐이며, 이후 단원에서 자세히 다룹니다.</p>`,
      mount: el => createGridTransform(el, { initial: { a: 2, b: 1, c: 1, d: 2 }, eigenToggle: true }) },

    { tag: '일반화', title: '선형인 것과 선형이 아닌 것',
      html: `<p>같은 격자에 세 가지 규칙을 적용해 비교해 봅시다. 규칙을 바꿔 가며 ${c(COLORS.grid, '격자')}와 ${c(PAL.ink, '원점의 상')}을 보세요.</p>
        <p>${term('선형변환', 'linear transformation')}이 되려면 두 가지가 필요합니다. 격자선이 곧고 평행하며 같은 간격을 유지할 것, 그리고 원점이 제자리에 있을 것. 평행이동은 첫째는 만족하지만 둘째를 어기고, 구부리기는 첫째를 어깁니다.</p>`,
      mount: el => createPlane(el, { size: 380, range: 5, vectors: [], state: { which: 0 },
        controls: `<label class="row">규칙 <select data-s="which">${MAPS.map((m, k) => `<option value="${k}">${m.name}</option>`).join('')}</select></label>`, draw: mapDraw }) },

    { tag: '일반화', title: '선형성을 식으로 쓰면',
      html: `<p>"격자가 곧고 평행하고 등간격, 원점 고정"을 식으로 쓰면 다음 두 성질이 됩니다. 변환을 $T$ 라고 할 때, 모든 벡터 $\\mathbf u, \\mathbf v$ 와 수 $k$ 에 대해</p>
        <p class="big-idea">$$T(\\mathbf u + \\mathbf v) = T(\\mathbf u) + T(\\mathbf v), \\qquad T(k\\mathbf u) = k\\,T(\\mathbf u)$$</p>
        <p>첫째는 "더한 다음 옮기나, 옮긴 다음 더하나 같다", 둘째는 "늘인 다음 옮기나, 옮긴 다음 늘이나 같다"입니다. 숫자 표에서 $(1, 1)$ 과 $(3, 2)$ 의 출력이 기저벡터 출력의 조합과 같았던 것이 바로 이 두 성질 때문입니다. 둘째 성질에 $k = 0$ 을 넣으면 $T(\\mathbf 0) = \\mathbf 0$, 즉 원점 고정이 저절로 나옵니다.</p>` },

    { tag: '일반화', title: '행렬은 도착점을 적어 둔 표',
      html: `<p>선형변환은 ${I}와 ${J}의 도착점만 알면 완전히 정해집니다. 그래서 두 도착점을 세로로 세워 나란히 적은 것을 ${term('행렬', 'matrix')}이라고 합니다.</p>
        <p class="big-idea">$$A = \\begin{bmatrix} \\color{${COLORS.i}}{a} & \\color{${COLORS.j}}{b} \\\\ \\color{${COLORS.i}}{c} & \\color{${COLORS.j}}{d} \\end{bmatrix}$$</p>
        <p>기호를 하나씩 읽어 봅시다.</p>`,
      steps: [
        `${c(COLORS.i, '첫째 열')} $(a, c)$: ${I} $= (1, 0)$ 이 도착하는 점입니다. 직접 해 보기에서 ${I}의 끝점을 끌면 바뀌는 두 칸입니다.`,
        `${c(COLORS.j, '둘째 열')} $(b, d)$: ${J} $= (0, 1)$ 이 도착하는 점입니다.`,
        '행과 열을 헷갈리지 않도록 주의합니다. 도착점은 <b>열</b>(세로줄)에 적습니다. 숫자 표의 규칙 $(2x - y,\\ x + y)$ 를 행렬로 쓰면 $\\begin{bmatrix} 2 & -1 \\\\ 1 & 1 \\end{bmatrix}$ 이고, 첫 열 $(2, 1)$ 이 $\\hat\\imath$ 의 도착점이었습니다.',
        '단위행렬 $I = \\begin{bmatrix} 1 & 0 \\\\ 0 & 1 \\end{bmatrix}$ 은 $\\hat\\imath$ 와 $\\hat\\jmath$ 를 제자리에 두므로 아무것도 바꾸지 않는 변환입니다. 그림의 재생 버튼은 $I$ 에서 $A$ 로 서서히 바뀌는 과정을 보여 줍니다.',
      ],
      check: { kind: 'choice', answer: 2, expected: '2',
        choices: ['$\\begin{bmatrix} 0 & 1 \\\\ -1 & 0 \\end{bmatrix}$', '$\\begin{bmatrix} 1 & 0 \\\\ 0 & -1 \\end{bmatrix}$', '$\\begin{bmatrix} 0 & -1 \\\\ 1 & 0 \\end{bmatrix}$', '$\\begin{bmatrix} -1 & 0 \\\\ 0 & 1 \\end{bmatrix}$'],
        prompt: '평면을 원점 중심으로 시계 반대 방향 $90^\\circ$ 회전하면 $\\hat\\imath$ 는 $(0, 1)$ 로, $\\hat\\jmath$ 는 $(-1, 0)$ 으로 갑니다. 이 변환의 행렬은?',
        hint: '첫째 열에 $\\hat\\imath$ 의 도착점, 둘째 열에 $\\hat\\jmath$ 의 도착점을 세로로 적으세요.',
        why: '첫 열 $(0, 1)$, 둘째 열 $(-1, 0)$ 이므로 $\\begin{bmatrix} 0 & -1 \\\\ 1 & 0 \\end{bmatrix}$ 입니다. 첫 번째 보기는 행과 열을 바꿔 적은 것으로, 시계 방향 회전이 됩니다.' } },

    { tag: '유도', title: '행렬과 벡터의 곱이 나오는 과정',
      html: `<p>행렬 $A$ 와 벡터 $(x, y)$ 가 주어졌을 때 도착점 $A\\begin{bmatrix} x \\\\ y \\end{bmatrix}$ 를 계산하는 공식을 선형성만으로 끌어내 봅시다. 한 단계씩 펼쳐 보세요.</p>`,
      steps: [
        '<b>1단계.</b> 모든 벡터는 기저벡터의 조합입니다: $\\begin{bmatrix} x \\\\ y \\end{bmatrix} = x\\hat\\imath + y\\hat\\jmath$. 이 $(x, y)$ 를 "레시피"라고 생각할 수 있습니다. $\\hat\\imath$ 를 $x$ 개, $\\hat\\jmath$ 를 $y$ 개 섞으라는 뜻입니다.',
        '<b>2단계.</b> 선형성의 두 성질을 차례로 씁니다: $$T(x\\hat\\imath + y\\hat\\jmath) = T(x\\hat\\imath) + T(y\\hat\\jmath) = x\\,T(\\hat\\imath) + y\\,T(\\hat\\jmath).$$ 레시피 $(x, y)$ 는 그대로 두고, 재료 $\\hat\\imath, \\hat\\jmath$ 만 도착점으로 바뀌었습니다.',
        `<b>3단계.</b> $T(\\hat\\imath)$, $T(\\hat\\jmath)$ 는 행렬의 열이므로 $$A\\begin{bmatrix} x \\\\ y \\end{bmatrix} = x\\color{${COLORS.i}}{\\begin{bmatrix} a \\\\ c \\end{bmatrix}} + y\\color{${COLORS.j}}{\\begin{bmatrix} b \\\\ d \\end{bmatrix}} = \\begin{bmatrix} ax + by \\\\ cx + dy \\end{bmatrix}.$$`,
        '<b>4단계.</b> 결과의 첫 성분 $ax + by$ 는 첫째 <b>행</b> $(a, b)$ 와 $(x, y)$ 의 내적입니다. 그래서 행렬-벡터 곱은 "열들의 선형결합"으로도, "각 행과의 내적"으로도 읽을 수 있습니다. 앞쪽은 그림, 뒤쪽은 손계산에 편합니다.',
      ] },

    { tag: '일반화', title: '자주 쓰는 변환 네 가지',
      html: `<p>${I}와 ${J}가 어디로 가는지 생각하면 많이 쓰는 변환의 행렬을 바로 적을 수 있습니다.</p>
        <table class="numtab"><tr><th>변환</th><td>2배 확대</td><td>90° 회전</td><td>가로 기울이기(전단)</td><td>$x$축 대칭</td></tr>
        <tr><th>행렬</th><td>$${mat(2, 0, 0, 2)}$</td><td>$${mat(0, -1, 1, 0)}$</td><td>$${mat(1, 1, 0, 1)}$</td><td>$${mat(1, 0, 0, -1)}$</td></tr></table>
        <p>위 그림은 90° 회전입니다. 재생을 눌러 격자가 통째로 돌아가는 모습을 보세요. 입력칸의 숫자를 위 표의 다른 행렬로 바꿔 넣으면 나머지 변환도 볼 수 있습니다.</p>`,
      mount: grid({ a: 0, b: -1, c: 1, d: 0, t: 0 }) },

    { tag: '일반화', title: '넓이가 몇 배가 되는가',
      html: `<p>선형변환은 격자의 모든 칸을 똑같은 모양의 평행사변형으로 바꿉니다. 그러니 한 칸의 넓이가 몇 배가 되는지만 알면, 평면 위 <b>모든 도형</b>의 넓이가 같은 배율로 바뀝니다.</p>
        <p>그 배율을 ${term('행렬식', 'determinant')}이라 하고, 2×2 행렬에서는 이렇게 계산합니다.</p>
        <p class="big-idea">$$\\det\\begin{bmatrix} a & b \\\\ c & d \\end{bmatrix} = ad - bc$$</p>
        <p>위 그림은 $${mat(3, 1, 1, 2)}$ 입니다. 재생해 보면 ${c(PAL.violet, '보라 영역')}(단위정사각형)이 넓이 5인 평행사변형으로 늘어납니다. 그림 아래의 det 값과 비교해 보세요.</p>`,
      mount: grid({ a: 3, b: 1, c: 1, d: 2, t: 0 }) },

    { tag: '유도', title: '왜 ad − bc일까',
      html: `<p>모든 성분이 양수이고 $\\frac{c}{a} \\lt \\frac{d}{b}$ 인 경우(${I}의 도착점 $(a, c)$ 가 ${J}의 도착점 $(b, d)$ 보다 완만하게 누운 경우)에 평행사변형의 넓이를 직접 구해 공식을 확인해 봅시다. 평행사변형의 꼭짓점은 $(0, 0)$, $(a, c)$, $(b, d)$, $(a + b, c + d)$ 입니다.</p>`,
      steps: [
        '<b>1단계.</b> 평행사변형을 감싸는 직사각형을 그립니다. 가로 $a + b$, 세로 $c + d$ 이므로 넓이는 $(a + b)(c + d) = ac + ad + bc + bd$.',
        '<b>2단계.</b> 직사각형에서 평행사변형 바깥 부분을 뺍니다. 밑변 $a$, 높이 $c$ 인 직각삼각형 두 개(합 $ac$), 밑변 $b$, 높이 $d$ 인 직각삼각형 두 개(합 $bd$), 그리고 모서리의 $b \\times c$ 직사각형 두 개(합 $2bc$)가 있습니다.',
        '<b>3단계.</b> 빼면 $$ac + ad + bc + bd - ac - bd - 2bc = ad - bc.$$',
        '<b>확인.</b> $a = 3, c = 1, b = 1, d = 2$ 이면 감싸는 직사각형 $4 \\times 3 = 12$ 에서 $3 + 2 + 2 = 7$ 을 빼 5, 그리고 $ad - bc = 6 - 1 = 5$ 로 같습니다. 성분에 음수가 섞인 경우와 일반 차원의 행렬식은 이후 레슨에서 다룹니다.',
      ],
      check: { kind: 'numeric', answer: 7, expected: '7',
        prompt: '$A = \\begin{bmatrix} 2 & -1 \\\\ 1 & 3 \\end{bmatrix}$ 로 변환하면 단위정사각형의 넓이는 몇 배가 될까요?',
        hint: '$ad - bc = 2 \\cdot 3 - (-1)\\cdot 1$ 입니다. $b$ 가 음수라는 데 주의하세요.',
        why: '$2\\cdot3 - (-1)(1) = 6 + 1 = 7$. 양수이므로 넓이가 7배가 되고 방향은 그대로입니다.' } },

    { tag: '일반화', title: '행렬식의 부호와 0',
      html: `<p>행렬식은 음수나 0이 될 수도 있습니다. 넓이 자체는 음수가 될 수 없으니, 부호는 다른 정보를 담습니다.</p>
        <p><b>음수</b>이면 평면이 뒤집힙니다. ${I}에서 ${J}로 가는 회전 방향이 시계 반대에서 시계 방향으로 바뀌는 것으로, 종이를 뒤집어 놓은 것과 같습니다. 넓이 배율은 절댓값 $|\\det A|$ 입니다.</p>
        <p><b>0</b>이면 넓이가 0, 즉 평면 전체가 직선(또는 점)으로 납작해집니다. 위 그림의 $${mat(1, 2, 2, 4)}$ 를 재생해 보세요. 둘째 열 $(2, 4)$ 가 첫째 열 $(1, 2)$ 의 2배라 ${I}와 ${J}가 한 직선 위에 놓이고, 평면 전체가 그 직선 위로 눌립니다.</p>`,
      mount: grid({ a: 1, b: 2, c: 2, d: 4, t: 0 }),
      check: { kind: 'choice', answer: 1, expected: '1',
        choices: ['넓이가 2배가 되고 방향은 그대로다', '넓이는 그대로이고 방향이 뒤집힌다', '평면이 직선으로 납작해진다', '넓이가 절반이 된다'],
        prompt: '$\\det A = -1$ 인 변환은 어떤 일을 할까요?',
        hint: '절댓값은 넓이 배율, 부호는 방향을 알려 줍니다.',
        why: '$|-1| = 1$ 이므로 넓이는 변하지 않고, 음수이므로 방향이 뒤집힙니다. 대표적인 예가 $x$축 대칭 $\\begin{bmatrix} 1 & 0 \\\\ 0 & -1 \\end{bmatrix}$ 입니다.' } },

    { tag: '흔한 오해', title: '행렬을 읽을 때의 오해',
      html: `<div class="note warn"><b>오해 1. "첫째 행이 $\\hat\\imath$ 의 도착점이다"</b>
          도착점은 <b>열</b>에 적습니다. $A\\begin{bmatrix}1\\\\0\\end{bmatrix}$ 을 계산해 보면 첫째 열만 남는다는 것으로 언제든 확인할 수 있습니다. 행과 열을 바꿔 적으면 대개 전혀 다른 변환이 됩니다(90° 회전 질문에서 시계 반대 방향이 시계 방향으로 바뀐 것처럼).</div>
        <div class="note warn"><b>오해 2. "격자가 기울거나 찌그러지면 선형이 아니다"</b>
          선형변환은 정사각형 칸을 평행사변형으로 얼마든지 기울이고 늘일 수 있습니다. 선형인지 아닌지를 가르는 것은 격자선이 곧고 평행하며 같은 간격인지, 원점이 고정되는지입니다.</div>` },

    { tag: '흔한 오해', title: '넓이와 평행이동에 대한 오해',
      html: `<div class="note warn"><b>오해 3. "$\\det A$ 가 음수면 넓이가 음수가 된다"</b>
          넓이는 $|\\det A|$ 배가 됩니다. 부호는 방향이 뒤집혔는지만 알려 줍니다.</div>
        <div class="note warn"><b>오해 4. "직선을 직선으로 보내면 모두 선형변환이다"</b>
          평행이동 $(x, y) \\mapsto (x + 1, y)$ 도 직선을 직선으로 보내지만 원점을 옮기므로 선형이 아닙니다. 이런 변환(선형변환 + 평행이동)을 아핀 변환이라고 부르고, 신경망의 한 층 $W\\mathbf x + \\mathbf b$ 가 바로 이 꼴입니다.</div>` },

    { tag: '풀이 예제', title: '행렬로 벡터 옮기기',
      html: `<p>문제: $A = ${mat(2, -1, 1, 1)}$ 일 때 $A${vec(3, 2)}$ 를 구하라. 숫자 표의 규칙과 같은 행렬입니다. 먼저 직접 풀어 본 뒤 한 단계씩 펼쳐 보세요.</p>`,
      steps: [
        `${I}의 도착점은 첫 열 $${vec(2, 1)}$, ${J}의 도착점은 둘째 열 $${vec(-1, 1)}$ 입니다.`,
        `$${vec(3, 2)} = 3\\hat\\imath + 2\\hat\\jmath$ 이므로 도착점은 $3${vec(2, 1)} + 2${vec(-1, 1)}$ 입니다.`,
        `$= ${vec(6, 3)} + ${vec(-2, 2)} = ${vec(4, 5)}$.`,
        '행과의 내적으로 검산: 첫 성분 $(2, -1)\\cdot(3, 2) = 6 - 2 = 4$, 둘째 성분 $(1, 1)\\cdot(3, 2) = 3 + 2 = 5$. 숫자 표의 넷째 열과도 같습니다.',
      ] },

    { tag: '풀이 예제', title: '설명을 보고 행렬 만들기',
      html: `<p>문제: 직선 $y = x$ 에 대한 대칭(거울에 비추기)을 나타내는 행렬을 구하고, 점 $(2, 5)$ 가 어디로 가는지, 행렬식은 얼마인지 구하라.</p>`,
      mount: grid({ a: 0, b: 1, c: 1, d: 0, t: 0 }),
      steps: [
        `$y = x$ 에 비추면 $x$축 위의 ${I} $= (1, 0)$ 은 $y$축 위의 $(0, 1)$ 로, ${J} $= (0, 1)$ 은 $(1, 0)$ 으로 갑니다.`,
        `도착점을 열로 적으면 $A = ${mat(0, 1, 1, 0)}$.`,
        `$A${vec(2, 5)} = 2${vec(0, 1)} + 5${vec(1, 0)} = ${vec(5, 2)}$. 대칭이므로 두 좌표가 서로 바뀌는 것이 자연스럽습니다.`,
        '$\\det A = 0\\cdot0 - 1\\cdot1 = -1$. 넓이는 그대로이고 방향은 뒤집힙니다. 거울에 비친 모습이 좌우가 바뀌는 것과 같습니다. 그림을 재생해 확인해 보세요.',
      ] },

    { tag: 'AI 연결', title: '신경망의 한 층은 격자 변형 더하기 구부리기',
      html: `<p>신경망의 완전연결층은 $\\mathbf h = \\sigma(W\\mathbf x + \\mathbf b)$ 를 계산합니다. $W\\mathbf x$ 는 이번 레슨의 <b>격자 변형</b>이고, $\\mathbf b$ 는 평행이동, $\\sigma$ (ReLU 등)는 격자를 <b>구부리는</b> 비선형 단계입니다. 입력 공간을 늘이고 기울이고 접어서, 원래는 섞여 있던 데이터를 직선 하나로 가를 수 있게 만드는 것이 학습의 목표입니다.</p>
        <p>$\\det W = 0$ 이면 정보가 납작해져 사라집니다. 서로 다른 두 입력이 같은 점으로 가므로 뒤 층에서는 둘을 구별할 수 없습니다.</p>
        <p>층을 여러 개 쌓는 것은 변환을 차례로 적용하는 <b>합성</b>이고, 이는 행렬의 곱셈으로 이어집니다(이후 레슨). 비선형 $\\sigma$ 가 없다면 선형변환을 아무리 이어 붙여도 결국 선형변환 하나와 같아서, 층을 깊게 쌓는 의미가 없어집니다. 어텐션의 $W_Q, W_K, W_V$ 도 단어 임베딩 공간을 다른 좌표로 옮기는 선형변환입니다.</p>` },
  ],
  extras: [
    { kind: 'rigor', title: '선형변환의 정의와 행렬 표현',
      html: `<p>함수 $T: \\mathbb R^n \\to \\mathbb R^m$ 이 모든 $\\mathbf u, \\mathbf v$, $c$에 대해 $T(\\mathbf u + \\mathbf v) = T(\\mathbf u) + T(\\mathbf v)$, $T(c\\mathbf u) = cT(\\mathbf u)$ 를 만족하면 <b>선형변환</b>이라 한다.</p>
        <p><b>정리.</b> 선형변환은 행렬 $A = [\\,T(\\mathbf e_1)\\ \\cdots\\ T(\\mathbf e_n)\\,]$ 에 대해 $T(\\mathbf x) = A\\mathbf x$ 이다.</p>
        <p><b>증명.</b> $\\mathbf x = \\sum x_i\\mathbf e_i$ 이므로 선형성에 의해 $T(\\mathbf x) = \\sum x_iT(\\mathbf e_i) = A\\mathbf x$. ∎ 격자선이 평행·등간격을 유지하고 원점이 고정되는 것은 이 두 성질의 기하학적 모습입니다.</p>
        <p><b>격자선이 곧고 평행한 이유.</b> 직선 $\\{\\mathbf p + t\\mathbf d\\}$ 의 상은 $\\{T(\\mathbf p) + tT(\\mathbf d)\\}$ 로 다시 직선(또는 $T(\\mathbf d) = \\mathbf 0$ 이면 점)이고, 방향 $\\mathbf d$ 가 같은 직선들은 모두 같은 방향 $T(\\mathbf d)$ 의 직선으로 가므로 평행이 유지됩니다. 등간격 $\\mathbf p + k\\mathbf q$ ($k \\in \\mathbb Z$) 은 $T(\\mathbf p) + kT(\\mathbf q)$ 로 가므로 간격도 같게 유지됩니다.</p>` },
  ],
  practice: { count: 7, generators },
};
