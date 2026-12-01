// LA1 벡터와 공간 · 레슨 3: 일차독립과 기저 (3D)
import { createSpace } from '../../js/viz/space3d.js';
import { PALETTE as C, fmt } from '../../js/viz/plane2d.js';
import { randInt, nonzero, pick, vecCheck } from '../../js/practice/engine.js';
import { vec, mat, sym } from '../../js/core/tex.js';
import { terms } from '../../js/core/term.js';

const term = terms();
const U = sym(C.u, 'u'), V = sym(C.v, 'v'), W = sym(C.w, 'w');
const det3 = (a, b, c) => a[0] * (b[1] * c[2] - b[2] * c[1]) - b[0] * (a[1] * c[2] - a[2] * c[1]) + c[0] * (a[1] * b[2] - a[2] * b[1]);
const cross2 = (a, b) => a[0] * b[1] - a[1] * b[0];

// 3D 장면: u, v 고정, w는 슬라이더. span{u,v} 평면과 독립 여부 표시
function span3Update(api) {
  const s = api.state, u = [1, 0, 0.5], v = [0, 1, 1], w = [s.wx, s.wy, s.wz];
  api.plane(u, v, '#7a5ea8', 3.5);
  api.arrow(u, C.u); api.arrow(v, C.v); api.arrow(w, C.w);
  const d = det3(u, v, w);
  const indep = Math.abs(d) > 1e-6;
  if (!indep) api.point(w, '#7a5ea8');
  api.readout(`u = (1, 0, 0.5), v = (0, 1, 1)<br><b style="color:${C.w}">w = (${fmt(w[0])}, ${fmt(w[1])}, ${fmt(w[2])})</b><br>
    det[u v w] = <b>${fmt(d)}</b><br>${indep ? '<i class="ic ok"></i>일차독립: w가 평면 밖으로 나가 3차원 전체를 생성' : '<i class="ic warn"></i>일차종속: w가 u, v의 평면 위에 있음 → span은 평면'}
    <br><span class="muted">마우스로 끌어 회전, 휠로 확대</span>`);
}
const span3Controls = ['wx', 'wy', 'wz'].map(k => `<label class="row">w<sub>${k[1]}</sub> <input type="range" min="-2" max="2" step="0.25" data-s="${k}"></label>`).join('')
  + '<button data-snap>w를 평면 위로 (w = u + v)</button>';

function mount3(el, state) {
  createSpace(el, { state, controls: span3Controls, update: span3Update }).then(api => {
    el.querySelector('[data-snap]').onclick = () => {
      Object.assign(api.state, { wx: 1, wy: 1, wz: 1.5 });
      el.querySelectorAll('[data-s]').forEach(i => (i.value = api.state[i.dataset.s]));
      api.refresh();
    };
  });
}

const generators = [
  rng => { // 2D 독립/종속 판별
    const dep = rng() < 0.5;
    const u = [nonzero(rng), nonzero(rng)];
    let v;
    if (dep) { const k = pick(rng, [-2, -1, 2, 3]); v = [k * u[0], k * u[1]]; }
    else do v = [randInt(rng, -3, 3), randInt(rng, -3, 3)]; while (cross2(u, v) === 0);
    const choices = ['일차독립', '일차종속'];
    return {
      kind: 'choice', choices, answer: dep ? '1' : '0', expected: dep ? '1' : '0',
      prompt: `$${vec(...u)}$ 와 $${vec(...v)}$ 는?`,
      hints: ['한 벡터가 다른 벡터의 배수인가요?', `$\\det${mat([[u[0], v[0]], [u[1], v[1]]])} = ${cross2(u, v)}$`],
      solution: dep ? `두 번째가 첫 번째의 배수이므로 종속입니다(행렬식 0).` : `행렬식이 $${cross2(u, v)} \\ne 0$ 이므로 독립입니다. 두 벡터는 $\\mathbb R^2$의 기저가 됩니다.`,
    };
  },
  rng => { // 3D: 세 번째가 앞 둘의 결합인가?
    let u, v; // u, v 자체는 독립이 되도록(외적이 0이 아님)
    do { u = [nonzero(rng), randInt(rng, -2, 2), randInt(rng, -2, 2)]; v = [randInt(rng, -2, 2), nonzero(rng), randInt(rng, -2, 2)]; }
    while (u[1] * v[2] - u[2] * v[1] === 0 && u[2] * v[0] - u[0] * v[2] === 0 && u[0] * v[1] - u[1] * v[0] === 0);
    const dep = rng() < 0.5;
    let w;
    if (dep) { const a = nonzero(rng, -2, 2), b = nonzero(rng, -2, 2); w = u.map((x, i) => a * x + b * v[i]); }
    else do w = [randInt(rng, -2, 2), randInt(rng, -2, 2), randInt(rng, -2, 2)]; while (det3(u, v, w) === 0);
    const choices = ['일차독립 (span = $\\mathbb R^3$)', '일차종속 (span이 평면 이하)'];
    return {
      kind: 'choice', choices, answer: dep ? '1' : '0', expected: dep ? '1' : '0',
      prompt: `$${vec(...u)},\\ ${vec(...v)},\\ ${vec(...w)}$ 세 벡터는?`,
      hints: ['세 벡터를 열로 놓은 $3\\times3$ 행렬의 행렬식이 0인지 보세요.', `행렬식 $= ${det3(u, v, w)}$`],
      solution: dep ? `세 번째 벡터가 앞의 두 벡터의 선형결합이라 같은 평면 위에 있습니다(행렬식 0).` : `행렬식 $${det3(u, v, w)} \\ne 0$: 세 벡터가 한 평면에 눕지 않으므로 공간 전체를 생성합니다.`,
    };
  },
  rng => { // 기저에 대한 좌표
    let b1, b2;
    do { b1 = [randInt(rng, -2, 2), randInt(rng, -2, 2)]; b2 = [randInt(rng, -2, 2), randInt(rng, -2, 2)]; } while (cross2(b1, b2) === 0);
    const c = [nonzero(rng), nonzero(rng)], x = [c[0] * b1[0] + c[1] * b2[0], c[0] * b1[1] + c[1] * b2[1]];
    return {
      kind: 'numeric', check: vecCheck(c), expected: c.join(', '),
      prompt: `기저 $\\mathcal B = \\left\\{${vec(...b1)}, ${vec(...b2)}\\right\\}$ 에 대한 $\\mathbf x = ${vec(...x)}$ 의 좌표 $[\\mathbf x]_{\\mathcal B}$ 는?`,
      hints: ['$\\mathbf x = c_1\\mathbf b_1 + c_2\\mathbf b_2$ 인 $(c_1, c_2)$ 를 찾는 문제입니다.', `$${b1[0]}c_1 + ${b2[0]}c_2 = ${x[0]}$, $${b1[1]}c_1 + ${b2[1]}c_2 = ${x[1]}$`],
      solution: `$[\\mathbf x]_{\\mathcal B} = ${vec(...c)}$. 같은 점이라도 기저(눈금 체계)가 바뀌면 좌표 숫자가 바뀝니다.`,
    };
  },
  rng => { // span의 차원
    const u = [nonzero(rng), randInt(rng, -2, 2), randInt(rng, -2, 2)];
    const dim = pick(rng, [1, 2, 3]);
    let vs;
    if (dim === 1) vs = [u, u.map(x => 2 * x), u.map(x => -x)];
    else if (dim === 2) { const v = [0, nonzero(rng), randInt(rng, -2, 2)]; vs = [u, v, u.map((x, i) => x + v[i])]; } // u[0]≠0, v[0]=0 → u, v 독립
    else { vs = [[1, 0, 0], [randInt(rng, -2, 2), 1, 0], [randInt(rng, -2, 2), randInt(rng, -2, 2), nonzero(rng)]]; }
    return {
      kind: 'numeric', answer: dim, expected: String(dim),
      prompt: `$\\operatorname{span}\\left\\{${vs.map(v => vec(...v)).join(', ')}\\right\\}$ 의 차원은?`,
      hints: ['서로 다른 "새 방향"이 몇 개인지 세어 보세요.', '어떤 벡터가 다른 벡터들의 선형결합이면 버려도 span은 그대로입니다.'],
      solution: dim === 1 ? '모두 같은 직선 위에 있으므로 1차원(직선)입니다.' : dim === 2 ? '세 번째 벡터가 앞의 두 벡터의 합이므로 2차원(평면)입니다.' : '세 벡터가 독립이라 3차원(공간 전체)입니다.',
    };
  },
];

export default {
  id: 'la1-03',
  title: '일차독립과 기저',
  skill: 'la1.independence',
  sections: [
    { kind: 'hook', title: '먼저 예측해 보기',
      html: `<p>3차원 공간에 벡터 세 개 ${U}, ${V}, ${W}가 있습니다. 보라 판은 ${U}와 ${V}가 만드는 평면(span)입니다. ${W}가 이 판 <b>위에</b> 놓이면, 세 벡터로 공간 전체에 닿을 수 있을까요? 예측한 뒤 아래 3D 장면에서 확인하세요.</p>` },
    { kind: 'explore', title: '직접 만져 보기',
      html: `<p>슬라이더로 ${W}를 움직이며 행렬식 값을 보세요. <b>w를 평면 위로</b> 버튼을 누르면 $\\mathbf w = \\mathbf u + \\mathbf v$ 가 되어 판 위에 눕습니다. 이때 행렬식은 얼마인가요?</p>
        <p>장면을 마우스로 돌려 ${W}가 판을 "뚫고" 나가는지 여러 각도에서 확인해 보세요.</p>`,
      mount: el => mount3(el, { wx: 0.5, wy: -1, wz: 1.5 }) },
    { kind: 'explain', title: '핵심 아이디어',
      html: `<p class="big-idea">${term('일차독립', 'linear independence')}은 "어느 벡터도 다른 벡터들로 만들 수 없다", 즉 모두가 새로운 방향을 하나씩 보탠다는 뜻이다.</p>
        <p>$$c_1\\mathbf v_1 + c_2\\mathbf v_2 + \\cdots + c_k\\mathbf v_k = \\mathbf 0 \\;\\Longrightarrow\\; c_1 = c_2 = \\cdots = c_k = 0$$</p>
        <ul><li>종속이면 군더더기 벡터가 있어서, 그것을 빼도 span은 그대로입니다.</li>
        <li>공간을 생성하면서 동시에 독립인 벡터 집합을 ${term('기저', 'basis')}라고 합니다. 기저 벡터의 개수가 ${term('차원', 'dimension')}입니다.</li>
        <li>$\\mathbb R^n$에서 벡터 $n$개를 열로 놓은 행렬의 행렬식이 0이 아니면 독립입니다(행렬식은 LA2에서 "부피 배율"로 다시 봅니다).</li>
        <li>기저를 정하면 모든 벡터를 <b>단 한 가지 방법</b>으로 $c_1\\mathbf b_1 + \\cdots + c_n\\mathbf b_n$ 으로 쓸 수 있고, $(c_1, \\dots, c_n)$ 이 그 기저에서의 좌표입니다.</li></ul>` },
    { kind: 'example', title: '풀이 예제',
      steps: [
        `문제: $${vec(1, 2, 3)},\\ ${vec(2, 4, 6)},\\ ${vec(0, 1, 0)}$ 은 독립인가?`,
        `두 번째 벡터는 첫 번째의 정확히 2배입니다: $${vec(2, 4, 6)} = 2${vec(1, 2, 3)}$.`,
        `따라서 $2\\mathbf v_1 - \\mathbf v_2 + 0\\mathbf v_3 = \\mathbf 0$ 처럼 0이 아닌 계수로 영벡터를 만들 수 있습니다 → <b>종속</b>.`,
        `span은 $\\mathbf v_1, \\mathbf v_3$ 두 방향이 만드는 <b>평면</b>(2차원)입니다.`,
      ] },
    { kind: 'ai', level: 'star', title: 'AI 연결: 랭크와 LoRA',
      html: `<ul><li>데이터 행렬의 열(특성)이 종속이면 정보가 중복됩니다. 독립인 열의 최대 개수를 ${term('랭크', 'rank')}라고 합니다.</li>
        <li>대형 언어 모델 미세조정 기법인 <b>LoRA</b>는 가중치 변화량 $\\Delta W$ (예: 4096×4096)를 랭크 8 정도의 두 얇은 행렬 곱 $BA$로 제한합니다. "변화가 실제로는 몇 개의 독립 방향에만 있다"는 가정이며, 학습할 파라미터를 수백 배 줄입니다.</li>
        <li>PCA는 데이터가 사실상 소수의 방향(기저)에만 퍼져 있다는 것을 찾아내는 방법입니다(AI 심화 X1).</li></ul>` },
    { kind: 'code', title: 'NumPy로 랭크 확인하기',
      html: '<p>아래 코드를 실행하고 행렬을 바꿔 보세요. 첫 실행 때 Python 환경을 내려받습니다.</p>',
      code: `import numpy as np

u = np.array([1, 2, 3])
v = np.array([2, 4, 6])      # u의 2배 → 종속
w = np.array([0, 1, 0])

A = np.column_stack([u, v, w])
print(A)
print("rank =", np.linalg.matrix_rank(A))   # 독립인 방향의 수
print("det  =", round(np.linalg.det(A), 6))

# LoRA 스타일: 랭크 2짜리 큰 행렬
B, C = np.random.randn(6, 2), np.random.randn(2, 6)
print("rank(B @ C) =", np.linalg.matrix_rank(B @ C), "/ 크기", (B @ C).shape)` },
    { kind: 'rigor', title: '기저 표현의 유일성',
      html: `<p><b>정리.</b> $\\{\\mathbf b_1, \\dots, \\mathbf b_n\\}$ 이 기저이면 모든 $\\mathbf x$는 $\\mathbf x = \\sum c_i\\mathbf b_i$ 로 유일하게 표현된다.</p>
        <p><b>증명.</b> 생성하므로 표현이 존재한다. 두 표현 $\\sum c_i\\mathbf b_i = \\sum d_i\\mathbf b_i$ 가 있다면 빼서 $\\sum (c_i - d_i)\\mathbf b_i = \\mathbf 0$. 독립이므로 모든 $c_i - d_i = 0$. ∎</p>
        <p>또한 한 벡터공간의 모든 기저는 원소 개수가 같다는 것이 알려져 있으며(교환 정리), 그래서 "차원"이 잘 정의됩니다.</p>` },
  ],
  practice: { count: 6, generators },
};
