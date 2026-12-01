// LA1 벡터와 공간 · 레슨 1: 벡터는 화살표이자 숫자 목록이다
import { createPlane, PALETTE as C, norm, fmt } from '../../js/viz/plane2d.js';
import { randInt, nonzero, pick, vecCheck } from '../../js/practice/engine.js';
import { vec, sym } from '../../js/core/tex.js';
import { terms } from '../../js/core/term.js';

const term = terms();
const U = sym(C.u, 'u'), V = sym(C.v, 'v'), W = sym(C.w, 'w');

// u, v, (u+v) 를 꼬리-머리 방식과 평행사변형으로 그린다
function sumDraw(g, s) {
  const { u, v } = s.vectors;
  const c = s.c ?? 1;
  const cu = [c * u.x, c * u.y];
  if (s.showSum) {
    g.poly([[0, 0], cu, [cu[0] + v.x, cu[1] + v.y], [v.x, v.y]], C.fill);
    g.arrow(cu[0], cu[1], cu[0] + v.x, cu[1] + v.y, C.v + '88', '', 2);
    g.arrow(v.x, v.y, cu[0] + v.x, cu[1] + v.y, C.u + '88', '', 2);
    g.arrow(0, 0, cu[0] + v.x, cu[1] + v.y, C.sum, c === 1 ? 'u+v' : `${fmt(c, 1)}u+v`);
  }
  if (c !== 1) g.arrow(0, 0, cu[0], cu[1], C.u + 'aa', `${fmt(c, 1)}u`, 2);
  return `u = (${fmt(u.x)}, ${fmt(u.y)}), |u| = ${fmt(norm([u.x, u.y]))}<br>v = (${fmt(v.x)}, ${fmt(v.y)}), |v| = ${fmt(norm([v.x, v.y]))}`
    + (s.showSum ? `<br><b style="color:${C.sum}">${c === 1 ? 'u+v' : fmt(c, 1) + 'u+v'} = (${fmt(cu[0] + v.x)}, ${fmt(cu[1] + v.y)})</b>` : '');
}

const generators = [
  rng => { // 덧셈
    const u = [nonzero(rng), nonzero(rng)], v = [nonzero(rng), nonzero(rng)], s = [u[0] + v[0], u[1] + v[1]];
    return {
      kind: 'numeric', prompt: `$\\mathbf u = ${vec(...u)},\\ \\mathbf v = ${vec(...v)}$ 일 때 $\\mathbf u + \\mathbf v$ 는? <span class="muted">(예: <code>3, -1</code>)</span>`,
      check: vecCheck(s), expected: s.join(', '),
      hints: ['같은 자리의 성분끼리 더합니다.', `$(${u[0]} + ${v[0]},\\ ${u[1]} + ${v[1]})$`],
      solution: `$${vec(u[0] + ' + ' + v[0], u[1] + ' + ' + v[1])} = ${vec(...s)}$. 그림으로는 $\\mathbf u$의 머리에 $\\mathbf v$의 꼬리를 붙인 끝점입니다.`,
    };
  },
  rng => { // 스칼라배와 뺄셈
    const c = pick(rng, [-2, 2, 3]), u = [nonzero(rng), nonzero(rng)], v = [nonzero(rng), nonzero(rng)];
    const r = [c * u[0] - v[0], c * u[1] - v[1]];
    return {
      kind: 'numeric', prompt: `$\\mathbf u = ${vec(...u)},\\ \\mathbf v = ${vec(...v)}$ 일 때 $${c}\\mathbf u - \\mathbf v$ 는?`,
      check: vecCheck(r), expected: r.join(', '),
      hints: [`먼저 $${c}\\mathbf u = ${vec(c * u[0], c * u[1])}$`, '그다음 성분별로 $\\mathbf v$를 뺍니다.'],
      solution: `$${vec(c * u[0], c * u[1])} - ${vec(...v)} = ${vec(...r)}$`,
    };
  },
  rng => { // 크기
    const [a, b] = pick(rng, [[3, 4], [6, 8], [5, 12], [8, 15], [4, 3], [12, 5]]);
    const sx = pick(rng, [1, -1]), sy = pick(rng, [1, -1]);
    return {
      kind: 'numeric', answer: Math.hypot(a, b), expected: String(Math.hypot(a, b)),
      prompt: `$\\mathbf u = ${vec(sx * a, sy * b)}$ 의 크기(길이) $\\lVert \\mathbf u \\rVert$ 는?`,
      hints: ['원점에서 끝점까지의 거리입니다. 피타고라스 정리를 쓰세요.', `$\\sqrt{(${sx * a})^2 + (${sy * b})^2}$`],
      solution: `$\\sqrt{${a * a} + ${b * b}} = ${Math.hypot(a, b)}$`,
    };
  },
  rng => { // 그림 조작: w = a u + b v 로 끌기
    const u = [randInt(rng, 1, 2), randInt(rng, -1, 1)], v = [randInt(rng, -1, 1), randInt(rng, 1, 2)];
    const a = pick(rng, [1, 2, -1]), b = pick(rng, [1, -1, 2]);
    const t = [a * u[0] + b * v[0], a * u[1] + b * v[1]];
    const lbl = `${a === 1 ? '' : a === -1 ? '-' : a}\\mathbf u ${b < 0 ? '-' : '+'} ${Math.abs(b) === 1 ? '' : Math.abs(b)}\\mathbf v`;
    return {
      kind: 'manipulate',
      prompt: `파란 벡터 ${W}를 끌어서 $\\mathbf w = ${lbl}$ 가 되게 하세요.`,
      mount: el => createPlane(el, { size: 340, range: 5, vectors: [
        { id: 'u', x: u[0], y: u[1], color: C.u, label: 'u' }, { id: 'v', x: v[0], y: v[1], color: C.v, label: 'v' },
        { id: 'w', x: 0.5, y: 0.5, color: C.w, label: 'w', draggable: true }], snap: 0.5 }),
      check: api => { const w = api.get().w; return w[0] === t[0] && w[1] === t[1]; },
      expected: { get: () => ({ w: t }) },
      hints: [`먼저 ${U}를 ${a}배 한 화살표를 머릿속에 그리고, 그 끝에서 ${V}를 ${b}배 만큼 이어 가세요.`, `목표 좌표는 $(${t[0]}, ${t[1]})$ 입니다.`],
      solution: `$${lbl} = ${vec(...t)}$`,
    };
  },
];

export default {
  id: 'la1-01',
  title: '벡터는 화살표이자 숫자 목록',
  skill: 'la1.vectors',
  sections: [
    { kind: 'hook', title: '먼저 예측해 보기',
      html: `<p>초록 화살표 ${U}와 주황 화살표 ${V}를 "더하면" 어디에 도착할까요? 화면에서 위치를 짚어 본 뒤 <b>합 보기</b>를 켜세요.</p>`,
      mount: el => createPlane(el, { vectors: [{ id: 'u', x: 2, y: 1, color: C.u, label: 'u' }, { id: 'v', x: -1, y: 2, color: C.v, label: 'v' }],
        state: { showSum: false }, controls: '<label><input type="checkbox" data-s="showSum"> 합 보기</label>', draw: sumDraw }) },
    { kind: 'explore', title: '직접 만져 보기',
      html: `<p>두 화살표의 끝점을 끌어 보고, $c$ 슬라이더로 ${U}를 늘이거나 뒤집어 보세요.</p>
        <ul><li>${U}의 머리에 ${V}의 꼬리를 이어 붙이면(꼬리-머리 규칙) 합이 나옵니다. 순서를 바꿔도 같은 점에 도착하나요?</li>
        <li>$c$가 음수일 때 화살표는 어떻게 되나요? $c = 0$이면?</li></ul>`,
      mount: el => createPlane(el, { vectors: [{ id: 'u', x: 2, y: 1, color: C.u, label: 'u', draggable: true }, { id: 'v', x: 1, y: 3, color: C.v, label: 'v', draggable: true }],
        state: { showSum: true, c: 1 }, controls: '<label class="row">c <input type="range" min="-2" max="2" step="0.1" data-s="c"></label><label><input type="checkbox" data-s="showSum"> 합 보기</label>', draw: sumDraw }) },
    { kind: 'explain', title: '핵심 아이디어',
      html: `<p class="big-idea">${term('벡터', 'vector')}는 원점에서 출발하는 화살표이고, 동시에 숫자 목록이다.</p>
        <p>$\\mathbf u = ${vec('u_1', 'u_2')}$ 는 "오른쪽으로 $u_1$, 위로 $u_2$" 가라는 지시입니다. 그래서 그림으로 하는 연산은 숫자로는 성분별 연산이 됩니다.</p>
        <p>$$\\mathbf u + \\mathbf v = ${vec('u_1 + v_1', 'u_2 + v_2')} \\qquad c\\,\\mathbf u = ${vec('c\\,u_1', 'c\\,u_2')} \\qquad \\lVert \\mathbf u \\rVert = \\sqrt{u_1^2 + u_2^2}$$</p>
        <ul><li><b>덧셈</b> = 꼬리-머리 이어 붙이기(평행사변형의 대각선)</li>
        <li><b>${term('스칼라배', 'scalar multiplication')}</b> = 같은 직선 위에서 늘이기·줄이기·뒤집기</li>
        <li><b>${term('크기', 'norm')}</b> = 화살표의 길이(피타고라스 정리)</li></ul>` },
    { kind: 'example', title: '풀이 예제',
      steps: [
        `문제: $\\mathbf u = ${vec(1, 3)},\\ \\mathbf v = ${vec(4, -1)}$ 일 때 $2\\mathbf u - \\mathbf v$ 와 그 크기를 구하라.`,
        `$2\\mathbf u = ${vec(2, 6)}$: 같은 방향으로 두 배 늘립니다.`,
        `$2\\mathbf u - \\mathbf v = ${vec('2 - 4', '6 - (-1)')} = ${vec(-2, 7)}$`,
        `크기: $\\sqrt{(-2)^2 + 7^2} = \\sqrt{53} \\approx 7.28$`,
      ] },
    { kind: 'ai', level: 'star', title: 'AI 연결: 데이터는 전부 벡터다',
      html: `<ul><li>28×28 흑백 손글씨 이미지는 픽셀 784개, 즉 <b>784차원 벡터</b>입니다. 그림으로는 못 그리지만 규칙은 2차원과 똑같습니다.</li>
        <li>언어 모델은 단어(토큰)를 수천 차원의 ${term('임베딩', 'embedding')} 벡터로 바꿉니다. 유명한 예: $\\text{king} - \\text{man} + \\text{woman} \\approx \\text{queen}$. 이것은 지금 배운 <b>벡터 덧셈·뺄셈</b> 그대로입니다.</li>
        <li>경사하강법의 한 걸음 $\\mathbf w \\leftarrow \\mathbf w - \\eta\\,\\nabla L$ 도 "스칼라배 후 빼기"입니다.</li></ul>` },
    { kind: 'rigor', title: '$\\mathbb R^n$과 벡터공간의 공리',
      html: `<p>$\\mathbb R^n$은 실수 $n$개의 순서쌍 전체의 집합이고, 덧셈과 스칼라배를 성분별로 정의합니다. 이 연산은 다음을 만족합니다(모든 $\\mathbf u, \\mathbf v, \\mathbf w \\in \\mathbb R^n$, $a, b \\in \\mathbb R$).</p>
        <ul><li>교환·결합법칙: $\\mathbf u + \\mathbf v = \\mathbf v + \\mathbf u$, $(\\mathbf u + \\mathbf v) + \\mathbf w = \\mathbf u + (\\mathbf v + \\mathbf w)$</li>
        <li>영벡터와 역원: $\\mathbf u + \\mathbf 0 = \\mathbf u$, $\\mathbf u + (-\\mathbf u) = \\mathbf 0$</li>
        <li>분배법칙: $a(\\mathbf u + \\mathbf v) = a\\mathbf u + a\\mathbf v$, $(a + b)\\mathbf u = a\\mathbf u + b\\mathbf u$</li>
        <li>$a(b\\mathbf u) = (ab)\\mathbf u$, $1\\mathbf u = \\mathbf u$</li></ul>
        <p>이 8가지 성질을 만족하는 집합을 일반적으로 <b>벡터공간</b>이라 부릅니다. 함수, 다항식, 행렬도 벡터공간을 이룹니다.</p>` },
  ],
  practice: { count: 6, generators },
};
