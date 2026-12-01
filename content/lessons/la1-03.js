// LA1 벡터와 공간 · 레슨 3: 일차독립과 기저 (3D)
// 카드형(2026-12-01): 군더더기 벡터 → 0을 만드는 결합 → 정의 읽기 → 2D/3D 판별 → 기저와 좌표 → 유일성 유도 → 차원.
// 범위: 일차독립, 기저, 차원, 기저에 대한 좌표. 외적은 la1-05, 가우스 소거는 la1-06, 영공간·열공간은 la1-07.
import { createSpace } from '../../js/viz/space3d.js';
import { createPlane, PALETTE as C, fmt } from '../../js/viz/plane2d.js';
import { randInt, nonzero, pick, shuffle, vecCheck } from '../../js/practice/engine.js';
import { vec, mat, sym, coef } from '../../js/core/tex.js';
import { terms } from '../../js/core/term.js';

const term = terms();
const c = (col, s) => `<span style="color:${col}">${s}</span>`; // 그림 속 색과 같은 색으로 글자 칠하기
const U = sym(C.u, 'u'), V = sym(C.v, 'v'), W = sym(C.w, 'w');
// p·x + q·y = r 을 "2c_1 - c_2 = 5" 처럼 (계수 0은 빼고, 1은 숫자 생략)
const eq2 = (p, q, r, x, y) => `${p ? `${coef(p)}${x}` : ''}${q ? `${p ? (q < 0 ? ' - ' : ' + ') : q < 0 ? '-' : ''}${Math.abs(q) === 1 ? '' : Math.abs(q)}${y}` : ''} = ${r}`;
const det3 = (a, b, d) => a[0] * (b[1] * d[2] - b[2] * d[1]) - b[0] * (a[1] * d[2] - a[2] * d[1]) + d[0] * (a[1] * b[2] - a[2] * b[1]);
const cross2 = (a, b) => a[0] * b[1] - a[1] * b[0];

// 3D 장면: u, v 고정, w는 슬라이더. span{u,v} 평면과 독립 여부 표시
function span3Update(api) {
  const s = api.state, u = [1, 0, 0.5], v = [0, 1, 1], w = [s.wx, s.wy, s.wz];
  api.plane(u, v, C.proj, 3.5);
  api.arrow(u, C.u); api.arrow(v, C.v); api.arrow(w, C.w);
  const d = det3(u, v, w);
  const indep = Math.abs(d) > 1e-6;
  if (!indep) api.point(w, C.proj);
  api.readout(`${c(C.u, 'u = (1, 0, 0.5)')}, ${c(C.v, 'v = (0, 1, 1)')}<br><b style="color:${C.w}">w = (${fmt(w[0])}, ${fmt(w[1])}, ${fmt(w[2])})</b><br>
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

// 군더더기: u, v, w = u + v. w는 이미 span{u, v} 안에 있다
function redundantDraw(g) {
  g.arrow(2, 0, 2, 1, C.v, '', 2);
  g.line(0, 1, 2, 1, C.axis, 1, [3, 3]);
  return `${c(C.w, 'w = (2, 1)')} = ${c(C.u, 'u = (2, 0)')} + ${c(C.v, 'v = (0, 1)')}. ${W}는 새 방향이 아닙니다.`;
}

// 영벡터를 만드는 결합: u + v − w = 0 은 출발점으로 되돌아오는 삼각형
function loopDraw(g) {
  g.arrow(0, 0, 2, 0, C.u, '', 3);
  g.arrow(2, 0, 2, 1, C.v, '', 3);
  g.arrow(2, 1, 0, 0, C.w, '−w', 3);
  g.dot(0, 0, C.sum, 6);
  return `${c(C.u, 'u')} 다음 ${c(C.v, 'v')}, 그다음 ${c(C.w, '−w')}로 가면 출발점(원점)으로 돌아옵니다: $\\mathbf u + \\mathbf v - \\mathbf w = \\mathbf 0$.`;
}

// 2D 판별: 두 벡터가 만드는 평행사변형의 넓이 |u1 v2 − u2 v1|
function areaDraw(g, s) {
  const { u, v } = s.vectors;
  const D = cross2([u.x, u.y], [v.x, v.y]);
  g.poly([[0, 0], [u.x, u.y], [u.x + v.x, u.y + v.y], [v.x, v.y]], C.fill);
  return `$u_1v_2 - u_2v_1 = ${fmt(u.x)}\\cdot${fmt(v.y)} - ${fmt(u.y)}\\cdot${fmt(v.x)} = $ <b>${fmt(D)}</b><br>`
    + (Math.abs(D) < 1e-9 ? '<i class="ic warn"></i>평행사변형이 납작해짐 → <b>일차종속</b>' : `<i class="ic ok"></i>${c(C.proj, '평행사변형')} 넓이 ${fmt(Math.abs(D))} → <b>일차독립</b>`);
}

// 다른 기저: b1 = (1, 1), b2 = (-1, 1) 이 만드는 격자 위에서 x = (3, 1) 읽기
function basisDraw(g) {
  const b1 = [1, 1], b2 = [-1, 1], N = 8;
  for (let k = -N; k <= N; k++) {
    g.line(k * b2[0] - N * b1[0], k * b2[1] - N * b1[1], k * b2[0] + N * b1[0], k * b2[1] + N * b1[1], C.axis, 0.8);
    g.line(k * b1[0] - N * b2[0], k * b1[1] - N * b2[1], k * b1[0] + N * b2[0], k * b1[1] + N * b2[1], C.axis, 0.8);
  }
  g.arrow(0, 0, 2, 2, C.u, '', 2);
  g.arrow(2, 2, 3, 1, C.v, '', 2);
  g.dot(3, 1, C.sum, 6); g.text(3, 1, 'x = (3, 1)', C.sum);
  return `${c(C.u, '$\\mathbf b_1 = (1, 1)$')} 방향으로 2칸, ${c(C.v, '$\\mathbf b_2 = (-1, 1)$')} 방향으로 $-1$ 칸: 새 좌표는 $(2, -1)$.`;
}

// ---------- 연습 문제 ----------
const WHY = [ // [질문, 정답, 오답들, 해설]
  ['영벡터가 들어 있는 벡터 집합은 항상 일차종속이다. 왜일까?',
    '영벡터에 0이 아닌 계수(예: 1)를 붙이고 나머지 계수를 0으로 하면, 0이 아닌 계수로 영벡터를 만든 셈이기 때문',
    ['영벡터는 길이가 0이라 벡터가 아니기 때문', '영벡터는 모든 벡터와 같은 방향이기 때문', '영벡터가 있으면 span이 항상 한 점이 되기 때문'],
    '$1\\cdot\\mathbf 0 + 0\\mathbf v_2 + \\cdots + 0\\mathbf v_k = \\mathbf 0$ 은 계수가 모두 0은 아닌 결합입니다. 정의상 이런 결합이 하나라도 있으면 종속입니다. 영벡터는 새 방향을 전혀 보태지 않는 군더더기입니다.'],
  ['$\\mathbb R^2$ 에서 벡터 세 개는 항상 일차종속이다. 왜일까?',
    '서로 독립인 방향은 평면에 많아야 두 개라서, 세 벡터 중 하나는 반드시 나머지 벡터들의 span 안에 들어가기 때문',
    ['벡터가 세 개면 길이의 합이 너무 커지기 때문', '세 벡터는 항상 같은 직선 위에 있기 때문', '세 번째 벡터는 항상 영벡터이기 때문'],
    '앞의 두 벡터가 독립이면 이미 평면 전체를 생성하므로 세 번째는 그 둘의 선형결합입니다. 독립이 아니면 처음부터 종속입니다. 어느 경우든 군더더기가 생깁니다. 평면의 차원이 2이기 때문입니다.'],
  ['기저가 주어지면 각 벡터의 좌표(계수)가 <b>한 가지</b>로 정해진다. 왜일까?',
    '두 가지 표현이 있다면 빼서 영벡터를 만드는 결합이 나오는데, 독립이므로 그 계수가 모두 0이어야 하기 때문',
    ['기저 벡터의 길이가 모두 1이기 때문', '기저 벡터들은 서로 직각이기 때문', '좌표는 항상 정수이기 때문'],
    '$\\sum c_i\\mathbf b_i = \\sum d_i\\mathbf b_i$ 이면 $\\sum (c_i - d_i)\\mathbf b_i = \\mathbf 0$. 독립이라 모든 $c_i - d_i = 0$, 즉 두 표현은 같습니다. 기저 벡터가 직각이거나 길이 1일 필요는 없습니다.'],
  ['세 벡터 $\\mathbf u, \\mathbf v, \\mathbf w$ 가 어느 둘도 서로의 배수가 아닌데도 종속일 수 있다. 왜일까?',
    '종속은 "한 벡터가 다른 <b>여러</b> 벡터의 결합으로 만들어진다"는 뜻이라, 둘씩만 비교해서는 알 수 없기 때문',
    ['서로 배수가 아니면 항상 독립이기 때문에 그럴 수 없다', '세 벡터는 길이가 같을 때만 종속이기 때문', '두 벡터가 직각이면 세 번째와 상관없이 종속이기 때문'],
    '예: $(1, 0), (0, 1), (1, 1)$ 은 어느 둘도 서로의 배수가 아니지만 $(1, 1) = (1, 0) + (0, 1)$ 이라 종속입니다. 세 번째 벡터가 앞의 두 벡터가 만든 평면 안에 있는지를 봐야 합니다.'],
];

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
    const k = [nonzero(rng), nonzero(rng)], x = [k[0] * b1[0] + k[1] * b2[0], k[0] * b1[1] + k[1] * b2[1]];
    return {
      kind: 'numeric', check: vecCheck(k), expected: k.join(', '),
      prompt: `기저 $\\mathcal B = \\left\\{${vec(...b1)}, ${vec(...b2)}\\right\\}$ 에 대한 $\\mathbf x = ${vec(...x)}$ 의 좌표 $[\\mathbf x]_{\\mathcal B}$ 는?`,
      hints: ['$\\mathbf x = c_1\\mathbf b_1 + c_2\\mathbf b_2$ 인 $(c_1, c_2)$ 를 찾는 문제입니다.', `$${eq2(b1[0], b2[0], x[0], 'c_1', 'c_2')}$, $${eq2(b1[1], b2[1], x[1], 'c_1', 'c_2')}$`],
      solution: `$[\\mathbf x]_{\\mathcal B} = ${vec(...k)}$. 같은 점이라도 기저(눈금 체계)가 바뀌면 좌표 숫자가 바뀝니다.`,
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
  rng => { // 여러 단계: 세 벡터가 종속이 되는 k
    const a = randInt(rng, -3, 3), b = randInt(rng, -3, 3), k = a + b;
    return {
      kind: 'numeric', answer: k, expected: String(k),
      prompt: `$\\mathbf u = ${vec(1, 0, a)},\\ \\mathbf v = ${vec(0, 1, b)},\\ \\mathbf w = ${vec(1, 1, 'k')}$ 가 일차종속이 되는 $k$ 는?`,
      hints: [
        '1단계: $\\mathbf u, \\mathbf v$ 는 독립입니다(첫 두 성분만 봐도 서로의 배수가 아님). 그러므로 종속이 되려면 $\\mathbf w$ 가 $\\mathbf u, \\mathbf v$ 의 결합이어야 합니다: $\\mathbf w = s\\mathbf u + t\\mathbf v$.',
        '2단계: 첫째·둘째 성분을 비교하면 $s = 1$, $t = 1$ 입니다.',
        `3단계: 셋째 성분도 맞아야 합니다: $k = s\\cdot(${a}) + t\\cdot(${b})$.`,
      ],
      solution: `$\\mathbf w = \\mathbf u + \\mathbf v$ 여야 하므로 $k = ${a} + (${b}) = ${k}$. 이때 세 벡터는 한 평면 위에 놓이고 행렬식이 0이 됩니다.`,
    };
  },
  rng => { // "왜?" 개념 문제
    const [prompt, right, wrongs, why] = pick(rng, WHY);
    const choices = shuffle(rng, [right, ...wrongs]);
    const k = String(choices.indexOf(right));
    return { kind: 'choice', choices, answer: k, expected: k, prompt, hints: ['일차독립의 정의 "영벡터를 만드는 결합은 계수가 모두 0인 것뿐"으로 돌아가 보세요.'], solution: why };
  },
];

export default {
  id: 'la1-03',
  title: '일차독립과 기저',
  skill: 'la1.independence',
  cards: [
    { tag: '생각해 보기', title: '세 번째 화살표는 새 방향일까',
      html: `<p>지난 레슨에서 공간의 두 벡터 ${U}, ${V}가 만드는 span은 평평한 판 하나라는 것을 보았습니다. 이제 세 번째 벡터 ${W}를 더합니다.</p>
        <p>${W}가 판 밖을 가리키면 세 벡터로 공간 전체에 닿을 수 있을 것 같습니다. 그런데 ${W}가 판 <b>위에</b> 누워 있다면 어떨까요? 벡터가 세 개인데도 여전히 판 하나밖에 칠하지 못할까요? 이번 레슨은 "벡터의 개수"와 "실제로 새로운 방향의 개수"가 언제 다른지를 다룹니다.</p>` },

    { tag: '왜 필요한가', title: '군더더기 벡터',
      html: `<p>평면에서 ${c(C.u, '$\\mathbf u = (2, 0)$')}, ${c(C.v, '$\\mathbf v = (0, 1)$')} 에 ${c(C.w, '$\\mathbf w = (2, 1)$')} 을 더해 봅시다. $\\mathbf w = \\mathbf u + \\mathbf v$ 이므로 ${W}로 갈 수 있는 곳은 ${U}와 ${V}만으로도 이미 갈 수 있습니다. ${W}를 빼도 span은 그대로 평면 전체입니다.</p>
        <p>이런 군더더기가 있으면 두 가지가 불편합니다. 같은 일을 하는 데 쓸데없이 많은 벡터를 들고 다녀야 하고, 한 점에 가는 방법(계수)이 여러 가지가 되어 "좌표"를 하나로 정할 수 없습니다. 그래서 군더더기가 없는지 판별하는 기준이 필요합니다.</p>`,
      mount: el => createPlane(el, { size: 340, range: 3, vectors: [{ id: 'w', x: 2, y: 1, color: C.w, label: 'w' }, { id: 'u', x: 2, y: 0, color: C.u, label: 'u' }, { id: 'v', x: 0, y: 1, color: C.v, label: 'v' }], draw: redundantDraw }) },

    { tag: '숫자로 먼저', title: '영벡터를 만드는 결합',
      html: `<p>$\\mathbf w = \\mathbf u + \\mathbf v$ 를 옮기면 $\\mathbf u + \\mathbf v - \\mathbf w = \\mathbf 0$ 입니다. 계수 $(1, 1, -1)$ 로 세 벡터를 섞었더니 영벡터가 나왔습니다. 그림으로는 세 화살표를 이어 가다가 <b>출발점으로 되돌아오는</b> 고리입니다.</p>
        <p>계수를 모두 0으로 하면 당연히 영벡터가 나옵니다. 이것은 아무 정보도 없는 "뻔한" 결합입니다. 중요한 것은 <b>0이 아닌 계수로도</b> 영벡터를 만들 수 있느냐입니다. 만들 수 있다면 그중 한 벡터를 나머지로 표현할 수 있다는 뜻이고, 그것이 곧 군더더기입니다.</p>`,
      mount: el => createPlane(el, { size: 320, range: 3, vectors: [], draw: loopDraw }),
      check: { kind: 'numeric', answer: 2, expected: '2',
        prompt: '$(2, 4, 6) = k\\,(1, 2, 3)$ 일 때, $k\\,(1, 2, 3) - (2, 4, 6) = \\mathbf 0$ 을 만드는 $k$ 는?',
        hint: '각 성분이 첫 벡터의 몇 배인지 보세요.',
        why: '$(2, 4, 6) = 2\\,(1, 2, 3)$ 이므로 $k = 2$. 계수 $(2, -1)$ 처럼 0이 아닌 계수로 영벡터를 만들었으니 두 벡터는 군더더기 관계, 즉 종속입니다.' } },

    { tag: '일반화', title: '일차독립의 식 읽기',
      html: `<p>벡터들 중 어느 것도 나머지로 만들 수 없을 때, 즉 모두가 새로운 방향을 하나씩 보탤 때 ${term('일차독립', 'linear independence')}이라 합니다. 식으로는 이렇게 씁니다.</p>
        <p class="big-idea">$$c_1\\mathbf v_1 + c_2\\mathbf v_2 + \\cdots + c_k\\mathbf v_k = \\mathbf 0 \\;\\Longrightarrow\\; c_1 = c_2 = \\cdots = c_k = 0$$</p>
        <p>독립이 아니면 ${term('일차종속', 'linear dependence')}이라 합니다. "다음 단계"를 눌러 식을 읽어 봅시다.</p>`,
      steps: [
        '왼쪽 $c_1\\mathbf v_1 + \\cdots + c_k\\mathbf v_k = \\mathbf 0$: "선형결합으로 영벡터를 만들었다", 그림으로는 화살표를 이어 가다 원점으로 되돌아왔다는 뜻입니다.',
        '$\\Longrightarrow$ (그러면 반드시): 영벡터를 만드는 결합이 있다면 무조건 다음이 성립해야 한다는 조건입니다.',
        '오른쪽 $c_1 = \\cdots = c_k = 0$: 그 결합은 "아무것도 안 쓴" 뻔한 결합뿐이라는 뜻입니다. 되돌아오는 고리를 만들 방법이 아예 없다는 것입니다.',
        '종속은 그 반대입니다. 계수가 모두 0은 아닌 결합으로 영벡터를 만들 수 있으면, 0이 아닌 계수 $c_j$ 하나를 골라 $\\mathbf v_j = -\\frac{1}{c_j}\\sum_{i\\ne j} c_i\\mathbf v_i$ 처럼 그 벡터를 나머지로 표현할 수 있습니다. 바로 군더더기입니다.',
      ] },

    { tag: '직접 해 보기', title: '판을 뚫고 나가는가',
      html: `<p>${c(C.proj, '보라 판')}은 ${U}와 ${V}의 span입니다. 슬라이더로 ${W}를 움직이며 판을 뚫고 나가는지 보세요. 장면을 마우스로 돌리면 여러 각도에서 확인할 수 있습니다.</p>
        <p><b>w를 평면 위로</b> 버튼을 누르면 $\\mathbf w = \\mathbf u + \\mathbf v$ 가 되어 판 위에 눕습니다. 그때 아래 숫자 det가 어떻게 되는지 보세요. det는 세 벡터가 만드는 상자의 (부호 있는) 부피인데, 자세한 내용은 LA2에서 다룹니다. 지금은 "0이면 납작, 0이 아니면 입체"로만 읽으면 됩니다.</p>`,
      mount: el => mount3(el, { wx: 0.5, wy: -1, wz: 1.5 }) },

    { tag: '일반화', title: '두 벡터: 평행사변형이 납작해지는가',
      html: `<p>벡터가 두 개일 때는 판별이 간단합니다. 둘 중 하나가 다른 것의 배수이면 종속, 아니면 독립입니다. 지난 레슨의 유도에서 본 수 $D = u_1v_2 - u_2v_1$ 로 판별할 수 있습니다.</p>
        <p>$D$ 의 절댓값은 두 벡터가 만드는 ${c(C.proj, '평행사변형')}의 넓이입니다. 같은 직선 위에 있으면 평행사변형이 납작해져 넓이가 0이 됩니다. 끝점을 끌어 넓이가 0이 되는 순간을 찾아보세요. 세 벡터에서 같은 역할을 하는 것이 앞 카드의 det(상자의 부피)입니다.</p>`,
      mount: el => createPlane(el, { size: 360, vectors: [{ id: 'u', x: 2, y: 1, color: C.u, label: 'u', draggable: true }, { id: 'v', x: 1, y: 2, color: C.v, label: 'v', draggable: true }], draw: areaDraw }) },

    { tag: '일반화', title: '셋 이상이면 둘씩 비교로는 부족하다',
      html: `<p>벡터가 셋 이상이면 "어느 둘이 배수 관계인가"만 봐서는 안 됩니다. $(1, 0), (0, 1), (1, 1)$ 은 어느 둘도 서로의 배수가 아니지만, $(1, 1) = (1, 0) + (0, 1)$ 이므로 종속입니다.</p>
        <p>올바른 질문은 "어떤 벡터가 <b>나머지 여러 벡터의 결합</b>으로 만들어지는가"입니다. 3차원에서는 "세 번째 벡터가 앞의 두 벡터가 만든 판 위에 있는가"이고, 3D 장면에서 det가 0이 되는 순간이 바로 그때였습니다.</p>`,
      check: { kind: 'choice', answer: 1, expected: '1',
        choices: ['일차독립. 어느 둘도 서로의 배수가 아니기 때문', '일차종속. 세 번째가 앞의 두 벡터의 합이기 때문', '일차독립. 벡터가 세 개라 공간 전체를 채우기 때문', '판단할 수 없다'],
        prompt: '$(1, 0, 1),\\ (0, 1, 1),\\ (1, 1, 2)$ 세 벡터에 대해 옳은 것은?',
        hint: '앞의 두 벡터를 더해 보세요.',
        why: '$(1, 0, 1) + (0, 1, 1) = (1, 1, 2)$ 이므로 세 번째는 앞의 두 벡터의 결합이고, 셋은 종속입니다. 어느 둘도 배수가 아니지만 세 벡터는 한 평면 위에 놓여 있습니다.' } },

    { tag: '일반화', title: '기저: 빠짐없이, 군더더기 없이',
      html: `<p>공간 전체를 생성하면서(빠짐없이) 동시에 일차독립인(군더더기 없이) 벡터 집합을 ${term('기저', 'basis')}라고 합니다. 기저는 공간에 까는 "모눈종이"입니다.</p>
        <p>가장 익숙한 기저는 $\\mathbb R^2$ 의 $(1, 0), (0, 1)$ 이고, ${term('표준기저', 'standard basis')}라 부릅니다. 하지만 기저는 하나가 아닙니다. 위 그림은 ${c(C.u, '$\\mathbf b_1 = (1, 1)$')}, ${c(C.v, '$\\mathbf b_2 = (-1, 1)$')} 이 깐 45도 기울어진 모눈종이입니다. 방향이 다른 두 벡터이므로 이것도 평면의 기저입니다.</p>
        <p>기저를 정하면 모든 점에 "이 기저로 몇 칸, 저 기저로 몇 칸"이라는 주소, 즉 <b>좌표</b>가 붙습니다. 점 $(3, 1)$ 은 표준 모눈종이에서는 $(3, 1)$ 이지만 기울어진 모눈종이에서는 $(2, -1)$ 입니다.</p>`,
      mount: el => createPlane(el, { size: 360, range: 4, vectors: [], draw: basisDraw }) },

    { tag: '숫자로 먼저', title: '새 기저에서 좌표 구하기',
      html: `<p>앞 카드의 좌표 $(2, -1)$ 을 계산으로 확인해 봅시다. $\\mathbf x = (3, 1)$ 을 $c_1\\mathbf b_1 + c_2\\mathbf b_2$ 로 쓰는 $c_1, c_2$ 를 찾으면 됩니다.</p>
        <p>$$c_1\\,(1, 1) + c_2\\,(-1, 1) = (c_1 - c_2,\\ c_1 + c_2) = (3, 1)$$</p>
        <p>두 식 $c_1 - c_2 = 3$, $c_1 + c_2 = 1$ 을 풀면 됩니다. 이렇게 구한 $(c_1, c_2)$ 를 기저 $\\mathcal B$ 에 대한 좌표라 하고 $[\\mathbf x]_{\\mathcal B}$ 로 씁니다.</p>`,
      check: { kind: 'numeric', answer: '2, -1', check: vecCheck([2, -1]), expected: '2, -1',
        prompt: '$c_1 - c_2 = 3$, $c_1 + c_2 = 1$ 의 해 $(c_1, c_2)$ 는? <span class="muted">(<code>c1, c2</code> 순서로)</span>',
        hint: '두 식을 더하면 $2c_1 = 4$ 입니다.',
        why: '더하면 $2c_1 = 4$ 이므로 $c_1 = 2$, 그러면 $c_2 = -1$. 확인: $2(1, 1) - (-1, 1) = (2 + 1, 2 - 1) = (3, 1)$. 같은 점이라도 기저(모눈종이)가 바뀌면 좌표 숫자가 바뀝니다.' } },

    { tag: '유도', title: '좌표가 한 가지로 정해지는 이유',
      html: `<p>기저의 두 조건이 각각 무슨 일을 하는지 보면 기저가 왜 "좋은 모눈종이"인지 알 수 있습니다. 기저 $\\{\\mathbf b_1, \\dots, \\mathbf b_n\\}$ 에 대해 단계별로 봅시다.</p>`,
      steps: [
        '<b>1단계 (존재).</b> 기저는 공간 전체를 생성하므로, 어떤 $\\mathbf x$ 든 $\\mathbf x = c_1\\mathbf b_1 + \\cdots + c_n\\mathbf b_n$ 으로 쓸 수 있습니다. "빠짐없이" 조건이 좌표가 <b>있음</b>을 보장합니다.',
        '<b>2단계 (두 표현을 가정).</b> 같은 $\\mathbf x$ 를 $\\sum c_i\\mathbf b_i$ 와 $\\sum d_i\\mathbf b_i$ 두 가지로 쓸 수 있다고 해 봅시다.',
        '<b>3단계 (빼기).</b> 두 식을 빼면 $$(c_1 - d_1)\\mathbf b_1 + \\cdots + (c_n - d_n)\\mathbf b_n = \\mathbf 0.$$',
        '<b>4단계 (독립 사용).</b> 기저는 일차독립이므로 영벡터를 만드는 결합은 계수가 모두 0인 것뿐입니다. 따라서 모든 $c_i - d_i = 0$, 즉 $c_i = d_i$. "군더더기 없이" 조건이 좌표가 <b>하나뿐</b>임을 보장합니다.',
        '<b>정리.</b> 군더더기가 있으면 3단계의 결합이 0이 아닐 수 있어 좌표가 여러 개가 됩니다. 지난 레슨 풀이 예제에서 $(3, 6)$ 의 계수가 끝없이 많았던 것이 그 예입니다.',
      ] },

    { tag: '일반화', title: '차원: 기저 벡터의 개수',
      html: `<p>한 공간의 기저는 여러 가지지만, 놀랍게도 기저 벡터의 <b>개수</b>는 언제나 같습니다. 평면의 기저는 어떻게 골라도 벡터 2개, 공간은 3개입니다. 이 개수를 ${term('차원', 'dimension')}이라 합니다.</p>
        <p>그래서 차원은 "그 공간에 서로 독립인 방향이 최대 몇 개 있는가"로 읽을 수 있습니다. $\\mathbb R^n$ 에 벡터를 $n$ 개보다 많이 모으면 반드시 종속이고, $n$ 개보다 적으면 공간 전체를 생성할 수 없습니다. 벡터 몇 개의 span에도 차원이 있습니다. 직선은 1차원, 원점을 지나는 평면은 2차원입니다.</p>`,
      check: { kind: 'numeric', answer: 2, expected: '2',
        prompt: '$\\operatorname{span}\\{(1, 0, 0),\\ (0, 1, 0),\\ (2, 3, 0)\\}$ 의 차원은?',
        hint: '세 번째 벡터를 앞의 두 벡터로 만들 수 있나요? 세 벡터의 셋째 성분도 보세요.',
        why: '$(2, 3, 0) = 2(1, 0, 0) + 3(0, 1, 0)$ 이므로 군더더기입니다. 남은 두 벡터는 독립이므로 span은 2차원, 바로 $xy$ 평면입니다. 벡터가 세 개라도 차원은 2입니다.' } },

    { tag: '흔한 오해', title: '독립에 대한 오해',
      html: `<div class="note warn"><b>오해 1. "어느 둘도 배수가 아니면 독립이다"</b>
          벡터가 셋 이상이면 틀립니다. $(1, 0), (0, 1), (1, 1)$ 이 반례입니다. 한 벡터가 다른 <b>여러</b> 벡터의 결합인지를 봐야 합니다.</div>
        <div class="note warn"><b>오해 2. "영벡터를 넣어도 독립일 수 있다"</b>
          영벡터가 하나라도 있으면 그 계수를 1, 나머지를 0으로 해서 $1\\cdot\\mathbf 0 = \\mathbf 0$ 을 만들 수 있으므로 항상 종속입니다. 영벡터는 어떤 새 방향도 보태지 않습니다.</div>` },

    { tag: '흔한 오해', title: '기저에 대한 오해',
      html: `<div class="note warn"><b>오해 3. "기저는 서로 직각이고 길이가 1이어야 한다"</b>
          그런 기저(정규직교기저)는 계산이 편해서 자주 쓰지만 필수가 아닙니다. $(1, 1), (-1, 1)$ 은 길이가 $\\sqrt2$ 이고, $(1, 0), (1, 1)$ 은 직각도 아니지만 둘 다 평면의 기저입니다.</div>
        <div class="note warn"><b>오해 4. "벡터가 3개 있으면 3차원이다"</b>
          차원은 벡터의 개수가 아니라 <b>독립인</b> 벡터의 최대 개수입니다. 세 벡터가 한 판 위에 누워 있으면 span은 많아야 2차원입니다. 반대로 3차원 공간 안에 있는 벡터라도 span은 직선이나 평면일 수 있습니다.</div>` },

    { tag: '풀이 예제', title: '배수 관계 찾기',
      html: `<p>문제: $${vec(1, 2, 3)},\\ ${vec(2, 4, 6)},\\ ${vec(0, 1, 0)}$ 은 독립인가? span의 차원은? 먼저 직접 풀어 본 뒤 한 단계씩 펼쳐 보세요.</p>`,
      steps: [
        `두 번째 벡터는 첫 번째의 정확히 2배입니다: $${vec(2, 4, 6)} = 2${vec(1, 2, 3)}$.`,
        '따라서 $2\\mathbf v_1 - \\mathbf v_2 + 0\\mathbf v_3 = \\mathbf 0$ 처럼 0이 아닌 계수로 영벡터를 만들 수 있습니다. 세 벡터는 <b>종속</b>입니다.',
        '군더더기 $\\mathbf v_2$ 를 빼고 남은 $\\mathbf v_1 = (1, 2, 3)$, $\\mathbf v_3 = (0, 1, 0)$ 은 서로의 배수가 아니므로 독립입니다.',
        'span은 $\\mathbf v_1, \\mathbf v_3$ 두 방향이 만드는 <b>평면</b>, 즉 2차원입니다. $\\{\\mathbf v_1, \\mathbf v_3\\}$ 이 이 평면의 기저입니다.',
      ] },

    { tag: '풀이 예제', title: '정의로 독립 확인하기',
      html: `<p>문제: $(1, 0, 1),\\ (0, 1, 1),\\ (1, 1, 0)$ 은 독립인가? 이번에는 배수 관계가 눈에 띄지 않으므로 정의를 그대로 씁니다.</p>`,
      steps: [
        '$c_1(1, 0, 1) + c_2(0, 1, 1) + c_3(1, 1, 0) = (0, 0, 0)$ 이라고 놓고 성분별로 씁니다: $$c_1 + c_3 = 0, \\quad c_2 + c_3 = 0, \\quad c_1 + c_2 = 0.$$',
        '첫째와 둘째 식에서 $c_1 = -c_3$, $c_2 = -c_3$. 셋째 식에 넣으면 $-2c_3 = 0$, 즉 $c_3 = 0$.',
        '그러면 $c_1 = c_2 = 0$. 영벡터를 만드는 결합은 계수가 모두 0인 것뿐이므로 <b>독립</b>입니다.',
        '확인: 세 벡터를 열로 놓은 행렬식은 $-2 \\ne 0$ 입니다. 세 벡터가 납작하지 않은 상자를 만들므로 $\\mathbb R^3$ 의 기저가 됩니다. 변수가 많은 이런 연립방정식을 체계적으로 푸는 방법은 la1-06(가우스 소거)에서 배웁니다.',
      ] },

    { tag: 'AI 연결', title: '랭크와 LoRA',
      html: `<p>데이터 행렬의 열(특성)이 종속이면 정보가 중복됩니다. 행렬의 열 중 독립인 것의 최대 개수, 즉 열들의 span의 차원을 ${term('랭크', 'rank')}라고 합니다. 특성이 100개여도 랭크가 10이면 실제로는 10개 방향의 정보만 있는 셈입니다.</p>
        <p>대형 언어 모델 미세조정 기법인 <b>LoRA</b>는 가중치 변화량 $\\Delta W$ (예: 4096×4096)를 랭크 8 정도의 두 얇은 행렬 곱 $BA$ 로 제한합니다. "변화가 실제로는 몇 개의 독립 방향에만 있다"는 가정이며, 학습할 파라미터를 수백 배 줄입니다.</p>
        <p>PCA는 고차원 데이터가 사실상 소수의 방향에만 퍼져 있다는 것을 찾아, 그 방향들을 새 기저로 삼아 좌표를 다시 매기는 방법입니다(AI 심화 X1).</p>` },
  ],
  extras: [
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
    { kind: 'rigor', title: '기저 표현의 유일성과 차원',
      html: `<p><b>정리.</b> $\\{\\mathbf b_1, \\dots, \\mathbf b_n\\}$ 이 기저이면 모든 $\\mathbf x$는 $\\mathbf x = \\sum c_i\\mathbf b_i$ 로 유일하게 표현된다.</p>
        <p><b>증명.</b> 생성하므로 표현이 존재한다. 두 표현 $\\sum c_i\\mathbf b_i = \\sum d_i\\mathbf b_i$ 가 있다면 빼서 $\\sum (c_i - d_i)\\mathbf b_i = \\mathbf 0$. 독립이므로 모든 $c_i - d_i = 0$. ∎</p>
        <p><b>교환 정리(Steinitz).</b> $V$ 가 $m$ 개의 벡터로 생성되면, $V$ 안의 일차독립인 집합은 원소가 $m$ 개 이하이다. 따라서 두 기저 $\\mathcal B, \\mathcal B'$ 에 대해 $|\\mathcal B| \\le |\\mathcal B'|$, $|\\mathcal B'| \\le |\\mathcal B|$ 이므로 개수가 같고, "차원"이 잘 정의됩니다.</p>
        <p>$\\mathbb R^n$ 에서 $n$ 개의 벡터는 그 벡터들을 열로 놓은 행렬의 행렬식이 0이 아닐 때, 그리고 그때만 일차독립입니다.</p>` },
  ],
  practice: { count: 7, generators },
};
