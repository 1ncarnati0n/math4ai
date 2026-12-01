// LA1 벡터와 공간 · 레슨 1: 벡터는 화살표이자 숫자 목록이다
// 카드형(2026-12-01): 화살표 ↔ 숫자 목록 → 덧셈 → 스칼라배 → 뺄셈 → 크기(피타고라스) → n차원 순서.
// 범위: 벡터의 표현과 덧셈·스칼라배·크기. 선형결합과 span은 la1-02, 내적은 la1-04.
import { createPlane, PALETTE as C, norm, fmt } from '../../js/viz/plane2d.js';
import { randInt, nonzero, pick, shuffle, vecCheck } from '../../js/practice/engine.js';
import { vec, sym } from '../../js/core/tex.js';
import { terms } from '../../js/core/term.js';

const term = terms();
const c = (col, s) => `<span style="color:${col}">${s}</span>`; // 그림 속 색과 같은 색으로 글자 칠하기
const U = sym(C.u, 'u'), V = sym(C.v, 'v'), W = sym(C.w, 'w');
const par = x => (x < 0 ? `(${x})` : x); // "2 + (-3)"처럼 음수는 괄호로

// u, v, (u+v) 를 꼬리-머리 방식과 평행사변형으로 그린다
function sumDraw(g, s) {
  const { u, v } = s.vectors;
  const k = s.c ?? 1;
  const cu = [k * u.x, k * u.y];
  if (s.showSum) {
    g.poly([[0, 0], cu, [cu[0] + v.x, cu[1] + v.y], [v.x, v.y]], C.fill);
    g.arrow(cu[0], cu[1], cu[0] + v.x, cu[1] + v.y, C.v + '88', '', 2);
    g.arrow(v.x, v.y, cu[0] + v.x, cu[1] + v.y, C.u + '88', '', 2);
    g.arrow(0, 0, cu[0] + v.x, cu[1] + v.y, C.sum, k === 1 ? 'u+v' : `${fmt(k, 1)}u+v`);
  }
  if (k !== 1) g.arrow(0, 0, cu[0], cu[1], C.u + 'aa', `${fmt(k, 1)}u`, 2);
  return `${c(C.u, `u = (${fmt(u.x)}, ${fmt(u.y)}), |u| = ${fmt(norm([u.x, u.y]))}`)}<br>${c(C.v, `v = (${fmt(v.x)}, ${fmt(v.y)}), |v| = ${fmt(norm([v.x, v.y]))}`)}`
    + (s.showSum ? `<br><b style="color:${C.sum}">${k === 1 ? 'u+v' : fmt(k, 1) + 'u+v'} = (${fmt(cu[0] + v.x)}, ${fmt(cu[1] + v.y)})</b>` : '');
}

// 화살표 = 이동 지시: 가로·세로 성분을 점선으로 보여 준다
function moveDraw(g) {
  g.line(0, 0, 3, 0, C.u, 2, [5, 4]);
  g.line(3, 0, 3, 2, C.v, 2, [5, 4]);
  g.text(1.1, 0, '오른쪽 3', C.u);
  g.text(3, 0.8, '위 2', C.v);
  return `${c(C.w, '화살표 w')}는 "${c(C.u, '오른쪽으로 3')}, ${c(C.v, '위로 2')}"라는 이동입니다. 숫자로 쓰면 $(3, 2)$.`;
}

// 꼬리-머리: u = (2, 1) 다음에 v = (-1, 2) 를 이어 붙인다
function tailDraw(g) {
  g.arrow(2, 1, 1, 3, C.v, 'v', 3);
  return `${c(C.u, 'u = (2, 1)')} 끝에서 ${c(C.v, 'v = (−1, 2)')}를 이어 가면 ${c(C.sum, '(1, 3)')}에 도착합니다.`;
}

// 스칼라배: 2u, 0.5u, -u 를 같은 직선 위에 그린다
function scaleDraw(g, s) {
  const u = [2, 1], k = s.k;
  g.line(-10, -5, 10, 5, C.axis, 1, [4, 4]);
  g.arrow(0, 0, k * u[0], k * u[1], C.sum, `${fmt(k, 1)}u`, 3);
  return `${c(C.u, 'u = (2, 1)')}, &nbsp;<b>${fmt(k, 1)}u = (${fmt(k * u[0], 1)}, ${fmt(k * u[1], 1)})</b><br>
    길이 ${fmt(Math.abs(k) * Math.hypot(...u))} = |${fmt(k, 1)}| × ${fmt(Math.hypot(...u))}
    ${k < 0 ? '<br><span class="muted">음수를 곱하면 방향이 뒤집힙니다.</span>' : ''}`;
}

// 뺄셈: u - v 는 v의 머리에서 u의 머리로 가는 화살표
function subDraw(g, s) {
  const { u, v } = s.vectors;
  const d = [u.x - v.x, u.y - v.y];
  g.arrow(v.x, v.y, u.x, u.y, C.sum, '', 2);
  g.arrow(0, 0, d[0], d[1], C.sum, 'u−v', 3);
  g.line(v.x, v.y, 0, 0, C.axis, 1, [3, 3]);
  return `<b style="color:${C.sum}">u − v = (${fmt(d[0])}, ${fmt(d[1])})</b><br><span class="muted">${c(C.v, 'v')}의 머리에서 ${c(C.u, 'u')}의 머리로 가는 화살표와 같은 화살표입니다.</span>`;
}

// ---------- 연습 문제 ----------
const WHY = [ // [질문, 정답, 오답들, 해설]
  ['벡터 $(3, 4)$ 의 길이가 $3 + 4 = 7$ 이 아니라 5인 이유는?',
    '가로 3과 세로 4는 서로 직각이므로, 길이는 직각삼각형의 빗변(피타고라스 정리)이기 때문',
    ['성분을 더할 때 항상 2를 빼기 때문', '음수 성분이 있을 수도 있어서 평균을 쓰기 때문', '길이는 큰 성분 하나만 보기 때문'],
    '화살표는 가로로 3, 세로로 4 간 직각삼각형의 빗변입니다. 그래서 $\\sqrt{3^2 + 4^2} = 5$ 입니다. 7은 꺾어서 돌아간 거리이고, 화살표는 곧장 가는 거리입니다.'],
  ['$\\mathbf u + \\mathbf v$ 와 $\\mathbf v + \\mathbf u$ 가 같은 이유를 그림으로 설명하면?',
    '두 순서로 이어 붙인 경로가 같은 평행사변형의 두 변을 따라가 같은 꼭짓점에 도착하기 때문',
    ['두 화살표의 길이가 항상 같기 때문', '덧셈은 원점에서만 할 수 있기 때문', '두 벡터가 같은 방향을 가리키기 때문'],
    '$\\mathbf u$ 다음 $\\mathbf v$ 로 가든 $\\mathbf v$ 다음 $\\mathbf u$ 로 가든 평행사변형의 반대편 꼭짓점에 도착합니다. 숫자로는 성분마다 $u_1 + v_1 = v_1 + u_1$ 이기 때문입니다.'],
  ['$-2\\mathbf u$ 의 길이가 $\\mathbf u$ 길이의 2배인 이유는?',
    '성분이 모두 $-2$ 배가 되면 길이는 $|-2| = 2$ 배가 되고, 부호는 방향만 뒤집기 때문',
    ['음수를 곱하면 길이가 줄어들기 때문', '길이에는 음수가 곱해지지 않기 때문', '$-2\\mathbf u$ 는 길이가 $-2$ 배이기 때문'],
    '$\\sqrt{(-2u_1)^2 + (-2u_2)^2} = \\sqrt{4(u_1^2 + u_2^2)} = 2\\lVert\\mathbf u\\rVert$. 길이는 음수가 될 수 없고, 부호는 화살표를 반대 방향으로 돌리는 역할만 합니다.'],
  ['화살표를 평면 위 다른 곳으로 평행이동해도 같은 벡터로 보는 이유는?',
    '벡터는 "어디에 있느냐"가 아니라 "어느 방향으로 얼마나 가느냐"라는 이동을 나타내기 때문',
    ['평면에는 원점이 여러 개 있기 때문', '평행이동하면 성분도 함께 바뀌기 때문', '모든 화살표는 길이가 같기 때문'],
    '"오른쪽 2, 위 1"이라는 이동은 어디서 출발하든 같은 지시입니다. 그래서 꼬리를 다른 벡터의 머리에 옮겨 붙이는 꼬리-머리 덧셈이 가능합니다.'],
];

const generators = [
  rng => { // 덧셈
    const u = [nonzero(rng), nonzero(rng)], v = [nonzero(rng), nonzero(rng)], s = [u[0] + v[0], u[1] + v[1]];
    return {
      kind: 'numeric', prompt: `$\\mathbf u = ${vec(...u)},\\ \\mathbf v = ${vec(...v)}$ 일 때 $\\mathbf u + \\mathbf v$ 는? <span class="muted">(예: <code>3, -1</code>)</span>`,
      check: vecCheck(s), expected: s.join(', '),
      hints: ['같은 자리의 성분끼리 더합니다.', `$(${u[0]} + ${par(v[0])},\\ ${u[1]} + ${par(v[1])})$`],
      solution: `$${vec(u[0] + ' + ' + par(v[0]), u[1] + ' + ' + par(v[1]))} = ${vec(...s)}$. 그림으로는 $\\mathbf u$의 머리에 $\\mathbf v$의 꼬리를 붙인 끝점입니다.`,
    };
  },
  rng => { // 스칼라배와 뺄셈
    const k = pick(rng, [-2, 2, 3]), u = [nonzero(rng), nonzero(rng)], v = [nonzero(rng), nonzero(rng)];
    const r = [k * u[0] - v[0], k * u[1] - v[1]];
    return {
      kind: 'numeric', prompt: `$\\mathbf u = ${vec(...u)},\\ \\mathbf v = ${vec(...v)}$ 일 때 $${k}\\mathbf u - \\mathbf v$ 는?`,
      check: vecCheck(r), expected: r.join(', '),
      hints: [`먼저 $${k}\\mathbf u = ${vec(k * u[0], k * u[1])}$`, '그다음 성분별로 $\\mathbf v$를 뺍니다.'],
      solution: `$${vec(k * u[0], k * u[1])} - ${vec(...v)} = ${vec(...r)}$`,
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
  rng => { // 그림 조작: w = a u + b v 로 끌기 (목표점이 끌 수 있는 범위 ±5 안에 들도록 다시 뽑는다)
    let u, v, a, b, t;
    do {
      u = [randInt(rng, 1, 2), randInt(rng, -1, 1)]; v = [randInt(rng, -1, 1), randInt(rng, 1, 2)];
      a = pick(rng, [1, 2, -1]); b = pick(rng, [1, -1, 2]);
      t = [a * u[0] + b * v[0], a * u[1] + b * v[1]];
    } while (Math.abs(t[0]) > 5 || Math.abs(t[1]) > 5);
    const lbl = `${a === 1 ? '' : a === -1 ? '-' : a}\\mathbf u ${b < 0 ? '-' : '+'} ${Math.abs(b) === 1 ? '' : Math.abs(b)}\\mathbf v`;
    return {
      kind: 'manipulate',
      prompt: `${c(C.w, '파란 벡터')} ${W}를 끌어서 $\\mathbf w = ${lbl}$ 가 되게 하세요.`,
      mount: el => createPlane(el, { size: 340, range: 5, vectors: [
        { id: 'u', x: u[0], y: u[1], color: C.u, label: 'u' }, { id: 'v', x: v[0], y: v[1], color: C.v, label: 'v' },
        { id: 'w', x: 0.5, y: 0.5, color: C.w, label: 'w', draggable: true }], snap: 0.5 }),
      check: api => { const w = api.get().w; return w[0] === t[0] && w[1] === t[1]; },
      expected: { get: () => ({ w: t }) },
      hints: [`먼저 ${U}를 ${a}배 한 화살표를 머릿속에 그리고, 그 끝에서 ${V}를 ${b}배 만큼 이어 가세요.`, `목표 좌표는 $(${t[0]}, ${t[1]})$ 입니다.`],
      solution: `$${lbl} = ${vec(...t)}$`,
    };
  },
  rng => { // 여러 단계: a u - b v 의 길이
    const u = [nonzero(rng), nonzero(rng)], v = [nonzero(rng), nonzero(rng)];
    const a = pick(rng, [2, 3]), b = pick(rng, [1, 2]);
    const r = [a * u[0] - b * v[0], a * u[1] - b * v[1]], L = Math.hypot(...r);
    return {
      kind: 'numeric', answer: L, tol: 0.01, expected: L.toFixed(2),
      prompt: `$\\mathbf u = ${vec(...u)},\\ \\mathbf v = ${vec(...v)}$ 일 때 $\\lVert ${a}\\mathbf u - ${b === 1 ? '' : b}\\mathbf v \\rVert$ 는? <span class="muted">(소수 둘째 자리까지)</span>`,
      hints: [
        `1단계: 스칼라배. $${a}\\mathbf u = ${vec(a * u[0], a * u[1])}$, $${b === 1 ? '' : b}\\mathbf v = ${vec(b * v[0], b * v[1])}$`,
        `2단계: 성분별로 빼기. $${vec(...r)}$`,
        `3단계: 피타고라스. $\\sqrt{(${r[0]})^2 + (${r[1]})^2} = \\sqrt{${r[0] ** 2 + r[1] ** 2}}$`,
      ],
      solution: `$${a}\\mathbf u - ${b === 1 ? '' : b}\\mathbf v = ${vec(...r)}$, 길이 $\\sqrt{${r[0] ** 2 + r[1] ** 2}} \\approx ${L.toFixed(2)}$`,
    };
  },
  rng => { // "왜?" 개념 문제
    const [prompt, right, wrongs, why] = pick(rng, WHY);
    const choices = shuffle(rng, [right, ...wrongs]);
    const k = String(choices.indexOf(right));
    return { kind: 'choice', choices, answer: k, expected: k, prompt, hints: ['벡터를 "어느 방향으로 얼마나 가라"는 이동 지시로 생각해 보세요.'], solution: why };
  },
];

export default {
  id: 'la1-01',
  title: '벡터는 화살표이자 숫자 목록',
  skill: 'la1.vectors',
  cards: [
    { tag: '생각해 보기', title: '두 화살표를 더하면',
      html: `<p>${c(C.u, '초록 화살표')} ${U}와 ${c(C.v, '주황 화살표')} ${V}가 있습니다. 화살표를 "더한다"는 것이 무슨 뜻인지 아직 정하지 않았지만, 직감으로 답해 보세요. 둘을 더하면 어디에 도착할까요?</p>
        <p>화면에서 도착할 점을 손가락으로 짚어 본 뒤 <b>합 보기</b>를 켜서 확인하세요. 이 레슨이 끝나면 그 점을 그림 없이 숫자만으로 정확히 찾을 수 있게 됩니다.</p>`,
      mount: el => createPlane(el, { vectors: [{ id: 'u', x: 2, y: 1, color: C.u, label: 'u' }, { id: 'v', x: -1, y: 2, color: C.v, label: 'v' }],
        state: { showSum: false }, controls: '<label><input type="checkbox" data-s="showSum"> 합 보기</label>', draw: sumDraw }) },

    { tag: '왜 필요한가', title: '숫자 하나로는 부족한 양',
      html: `<p>"3km 걸었다"는 거리만 알려 줍니다. 어디에 도착했는지 알려면 <b>어느 방향으로</b> 걸었는지도 알아야 합니다. 바람, 힘, 속도, 이동처럼 크기와 방향을 함께 가진 양은 숫자 하나로 담을 수 없습니다.</p>
        <p>그래서 화살표를 씁니다. 화살표의 길이가 크기이고, 화살표가 가리키는 쪽이 방향입니다. 이런 화살표를 ${term('벡터', 'vector')}라고 부릅니다. 반대로 숫자 하나로 충분한 양(온도, 질량, 가격)은 ${term('스칼라', 'scalar')}라고 합니다.</p>`,
      mount: el => createPlane(el, { size: 360, vectors: [{ id: 'w', x: 3, y: 2, color: C.w, label: 'w' }], draw: moveDraw }) },

    { tag: '숫자로 먼저', title: '화살표를 숫자로 적기',
      html: `<p>평면의 화살표는 원점에서 출발한다고 약속하면 끝점의 좌표만으로 완전히 정해집니다. $\\mathbf w = (3, 2)$ 는 "오른쪽으로 3, 위로 2"라는 이동 지시이고, 세로로 세워 $${vec(3, 2)}$ 처럼 쓰기도 합니다. 이 두 숫자를 ${term('성분', 'component')}이라 합니다.</p>
        <p>음수 성분은 반대 방향입니다. $(-1, 2)$ 는 "왼쪽으로 1, 위로 2"입니다. 이렇게 벡터는 <b>그림(화살표)</b>이면서 동시에 <b>숫자 목록</b>입니다. 이 레슨의 핵심은 두 얼굴을 자유롭게 오가는 것입니다.</p>`,
      check: { kind: 'choice', answer: 2, expected: '2',
        choices: ['오른쪽으로 3, 아래로 4', '왼쪽으로 4, 위로 3', '왼쪽으로 3, 위로 4', '오른쪽으로 4, 아래로 3'],
        prompt: '벡터 $(-3, 4)$ 가 나타내는 이동은?',
        hint: '첫 성분은 가로(양수면 오른쪽), 둘째 성분은 세로(양수면 위)입니다.',
        why: '첫 성분 $-3$ 은 가로로 3만큼 왼쪽, 둘째 성분 $4$ 는 세로로 4만큼 위입니다. 순서가 바뀌면 다른 벡터가 되므로 숫자 목록에서는 자리가 중요합니다.' } },

    { tag: '숫자로 먼저', title: '이동을 이어 붙이면 덧셈',
      html: `<p>${c(C.u, '$\\mathbf u = (2, 1)$')} 만큼 간 다음, 그 자리에서 다시 ${c(C.v, '$\\mathbf v = (-1, 2)$')} 만큼 가 봅시다. 가로로는 $2 + (-1) = 1$, 세로로는 $1 + 2 = 3$ 만큼 움직였으므로 최종 위치는 ${c(C.sum, '$(1, 3)$')} 입니다.</p>
        <p>그림에서는 ${U}의 머리(끝)에 ${V}의 꼬리(시작)를 옮겨 붙였습니다. 이것을 <b>꼬리-머리 규칙</b>이라 하고, 원점에서 최종 도착점까지의 화살표가 $\\mathbf u + \\mathbf v$ 입니다. 숫자로는 <b>같은 자리의 성분끼리 더하기</b>와 정확히 같습니다.</p>`,
      mount: el => createPlane(el, { size: 360, vectors: [{ id: 'u', x: 2, y: 1, color: C.u, label: 'u' }, { id: 's', x: 1, y: 3, color: C.sum, label: 'u+v' }], draw: tailDraw }) },

    { tag: '직접 해 보기', title: '끌어 보고 늘여 보기',
      html: `<p>${U}와 ${V}의 끝점을 끌어 보고, $c$ 슬라이더로 ${U}를 늘이거나 뒤집어 보세요. 연한 화살표는 두 가지 순서로 이어 붙인 경로입니다.</p>
        <p>살펴볼 것: ${U} 다음 ${V}로 가든 ${V} 다음 ${U}로 가든 같은 점에 도착하나요? $c$ 가 음수일 때, 그리고 $c = 0$ 일 때 화살표는 어떻게 되나요?</p>`,
      mount: el => createPlane(el, { vectors: [{ id: 'u', x: 2, y: 1, color: C.u, label: 'u', draggable: true }, { id: 'v', x: 1, y: 3, color: C.v, label: 'v', draggable: true }],
        state: { showSum: true, c: 1 }, controls: '<label class="row">c <input type="range" min="-2" max="2" step="0.1" data-s="c"></label><label><input type="checkbox" data-s="showSum"> 합 보기</label>', draw: sumDraw }) },

    { tag: '일반화', title: '덧셈의 식 읽기',
      html: `<p>숫자 대신 기호로 쓰면 어떤 벡터에도 같은 규칙을 쓸 수 있습니다. 두 벡터 $\\mathbf u = (u_1, u_2)$, $\\mathbf v = (v_1, v_2)$ 의 합은 이렇게 정의합니다.</p>
        <p class="big-idea">$$\\mathbf u + \\mathbf v = ${vec('u_1 + v_1', 'u_2 + v_2')}$$</p>
        <p>"다음 단계"를 눌러 기호를 하나씩 읽어 봅시다.</p>`,
      steps: [
        '굵은 글자 $\\mathbf u$: 벡터 하나 전체(화살표 하나, 숫자 목록 하나)를 가리킵니다. 손글씨로는 $\\vec u$ 처럼 위에 화살표를 얹기도 합니다.',
        '아래 첨자 $u_1, u_2$: 그 벡터의 첫째(가로), 둘째(세로) 성분입니다. 성분 하나하나는 평범한 숫자, 즉 스칼라입니다.',
        `$u_1 + v_1$: 가로 이동끼리 더한 값. 꼬리-머리 그림에서 ${c(C.u, '첫 화살표')}의 가로 이동과 ${c(C.v, '둘째 화살표')}의 가로 이동을 이은 것입니다.`,
        '$u_2 + v_2$: 세로 이동끼리 더한 값. 가로와 세로는 서로 간섭하지 않으므로 따로따로 더해도 됩니다. 이것이 "성분별 연산"이 그림과 정확히 맞는 이유입니다.',
      ] },

    { tag: '일반화', title: '늘이고 줄이고 뒤집기',
      html: `<p>벡터에 숫자 $k$ 를 곱하는 것을 ${term('스칼라배', 'scalar multiplication')}라고 합니다. 성분마다 $k$ 를 곱합니다: $k\\mathbf u = (k u_1, k u_2)$.</p>
        <p>그림으로는 화살표를 <b>같은 직선 위에서</b> 늘이거나 줄입니다. $k = 2$ 면 두 배로 길어지고, $k = 0.5$ 면 절반이 되고, $k$ 가 음수면 방향이 반대로 뒤집힙니다. $k = 0$ 이면 길이가 0인 ${term('영벡터', 'zero vector')} $\\mathbf 0 = (0, 0)$ 이 됩니다. 슬라이더로 확인해 보세요.</p>`,
      mount: el => createPlane(el, { size: 360, vectors: [{ id: 'u', x: 2, y: 1, color: C.u, label: 'u' }], state: { k: 2 },
        controls: '<label class="row">k <input type="range" min="-2" max="2" step="0.5" data-s="k"></label>', draw: scaleDraw }),
      check: { kind: 'numeric', answer: '(6, -3)', check: vecCheck([6, -3]), expected: '6, -3',
        prompt: '$3\\,(2, -1)$ 은? <span class="muted">(예: <code>3, -1</code>)</span>',
        hint: '두 성분에 각각 3을 곱합니다.',
        why: '$3 \\cdot (2, -1) = (3\\cdot2,\\ 3\\cdot(-1)) = (6, -3)$. 원래 화살표와 같은 방향으로 길이만 3배입니다.' } },

    { tag: '일반화', title: '뺄셈은 반대 방향 더하기',
      html: `<p>뺄셈은 새로운 연산이 아닙니다. $\\mathbf u - \\mathbf v = \\mathbf u + (-1)\\mathbf v$, 즉 ${V}를 뒤집어서 더하는 것입니다. 성분으로는 $(u_1 - v_1, u_2 - v_2)$ 입니다.</p>
        <p>그림으로 보면 더 쓸모 있는 해석이 나옵니다. $\\mathbf v + (\\mathbf u - \\mathbf v) = \\mathbf u$ 이므로, $\\mathbf u - \\mathbf v$ 는 <b>${V}의 머리에서 ${U}의 머리로 가는 화살표</b>입니다. 두 점 사이의 차이(변위)를 구할 때 늘 이 뺄셈을 씁니다. 끝점을 끌어 확인해 보세요.</p>`,
      mount: el => createPlane(el, { size: 360, vectors: [{ id: 'u', x: 3, y: 1, color: C.u, label: 'u', draggable: true }, { id: 'v', x: 1, y: 3, color: C.v, label: 'v', draggable: true }], draw: subDraw }) },

    { tag: '유도', title: '화살표의 길이는 피타고라스',
      html: `<p>벡터의 크기, 즉 화살표의 길이를 ${term('크기', 'norm')}라 하고 $\\lVert\\mathbf u\\rVert$ 로 씁니다. 공식이 왜 그렇게 생겼는지 단계별로 봅시다.</p>`,
      steps: [
        '<b>1단계.</b> $\\mathbf u = (u_1, u_2)$ 는 가로로 $u_1$, 세로로 $u_2$ 간 이동입니다. 가로 이동과 세로 이동은 서로 <b>직각</b>입니다.',
        '<b>2단계.</b> 그러므로 원점, $(u_1, 0)$, $(u_1, u_2)$ 는 직각삼각형을 이루고, 화살표는 그 빗변입니다.',
        '<b>3단계.</b> 피타고라스 정리로 $$\\lVert\\mathbf u\\rVert = \\sqrt{u_1^2 + u_2^2}.$$ 성분이 음수여도 제곱하면 양수이므로 길이는 항상 0 이상입니다.',
        '<b>4단계.</b> 3차원 $(u_1, u_2, u_3)$ 이면 피타고라스를 한 번 더 씁니다. 바닥의 대각선 $\\sqrt{u_1^2 + u_2^2}$ 와 높이 $u_3$ 이 다시 직각이므로 $\\sqrt{u_1^2 + u_2^2 + u_3^2}$. 예: $(1, 2, 2)$ 의 길이는 $\\sqrt{1 + 4 + 4} = 3$.',
      ],
      check: { kind: 'numeric', answer: 10, expected: '10',
        prompt: '$\\mathbf u = (-6, 8)$ 의 크기 $\\lVert\\mathbf u\\rVert$ 는?',
        hint: '$\\sqrt{(-6)^2 + 8^2}$ 을 계산하세요.',
        why: '$\\sqrt{36 + 64} = \\sqrt{100} = 10$. 성분의 부호는 방향만 바꿀 뿐 길이에는 영향을 주지 않습니다.' } },

    { tag: '일반화', title: '그릴 수 없는 차원으로',
      html: `<p>숫자 목록이라는 얼굴 덕분에 벡터는 그림의 한계를 넘습니다. 3차원 벡터는 숫자 3개, 100차원 벡터는 숫자 100개짜리 목록입니다. 4차원 이상은 그릴 수 없지만 계산 규칙은 똑같습니다.</p>
        <p>$$\\mathbf u + \\mathbf v = (u_1 + v_1, \\dots, u_n + v_n), \\quad k\\mathbf u = (k u_1, \\dots, k u_n), \\quad \\lVert\\mathbf u\\rVert = \\sqrt{u_1^2 + \\cdots + u_n^2}$$</p>
        <p>숫자 $n$ 개짜리 벡터 전체의 모임을 $\\mathbb R^n$ 이라고 씁니다. 평면은 $\\mathbb R^2$, 공간은 $\\mathbb R^3$ 입니다. 2차원 그림으로 감을 잡고, 그 감을 $n$ 차원 숫자 계산에 그대로 옮겨 쓰는 것이 선형대수의 기본 전략입니다.</p>` },

    { tag: '유도', title: '순서를 바꿔 더해도 같은 이유',
      html: `<p>$\\mathbf u + \\mathbf v = \\mathbf v + \\mathbf u$ 는 당연해 보이지만, 그림과 숫자 양쪽에서 왜 그런지 확인해 두면 두 얼굴이 어떻게 맞물리는지 보입니다.</p>`,
      steps: [
        '<b>숫자로.</b> 성분마다 $u_1 + v_1 = v_1 + u_1$, $u_2 + v_2 = v_2 + u_2$. 보통 수의 덧셈 순서를 바꿔도 되므로 벡터도 같습니다.',
        `<b>그림으로.</b> ${U} 다음 ${V}로 가는 경로와 ${V} 다음 ${U}로 가는 경로는 평행사변형의 두 변을 따라갑니다. 평행사변형의 마주 보는 변은 길이와 방향이 같으므로 두 경로는 같은 꼭짓점에 도착합니다.`,
        `<b>결론.</b> $\\mathbf u + \\mathbf v$ 는 두 벡터가 만드는 평행사변형의 <b>대각선</b>입니다. "직접 해 보기" 카드의 ${c(C.proj, '연보라 영역')}이 바로 그 평행사변형이었습니다.`,
      ] },

    { tag: '흔한 오해', title: '벡터의 정체에 대한 오해',
      html: `<div class="note warn"><b>오해 1. "벡터는 평면 위의 한 점이다"</b>
          $(3, 2)$ 라는 숫자는 점의 좌표로도 쓰이지만, 벡터로 읽을 때는 "오른쪽 3, 위 2"라는 <b>이동</b>입니다. 그래서 화살표를 어디로 평행이동해도 같은 벡터이고, 꼬리-머리 덧셈에서 꼬리를 옮겨 붙일 수 있습니다. 원점에서 출발시키는 것은 그리기 편하게 하려는 약속일 뿐입니다.</div>
        <div class="note warn"><b>오해 2. "길이는 성분을 더한 것이다"</b>
          $(3, 4)$ 의 길이는 $3 + 4 = 7$ 이 아니라 $\\sqrt{9 + 16} = 5$ 입니다. 7은 가로로 갔다가 꺾어서 세로로 간 거리이고, 화살표는 곧장 가는 지름길(빗변)입니다.</div>` },

    { tag: '흔한 오해', title: '연산에 대한 오해',
      html: `<div class="note warn"><b>오해 3. "합의 길이는 길이의 합이다"</b>
          $(3, 0) + (0, 4) = (3, 4)$ 의 길이는 5인데, 각 길이의 합은 $3 + 4 = 7$ 입니다. 두 화살표가 정확히 같은 방향일 때만 길이가 그대로 더해지고, 그 밖에는 항상 더 짧습니다($\\lVert\\mathbf u + \\mathbf v\\rVert \\le \\lVert\\mathbf u\\rVert + \\lVert\\mathbf v\\rVert$, 삼각부등식). 삼각형의 한 변은 나머지 두 변의 합보다 짧기 때문입니다.</div>
        <div class="note warn"><b>오해 4. "음수를 곱하면 길이가 음수가 된다"</b>
          길이는 음수가 될 수 없습니다. $-2\\mathbf u$ 의 길이는 $|-2| \\cdot \\lVert\\mathbf u\\rVert = 2\\lVert\\mathbf u\\rVert$ 이고, 부호 $-$ 는 방향을 뒤집는 역할만 합니다.</div>`,
      check: { kind: 'choice', answer: 1, expected: '1',
        choices: ['같은 방향을 가리킬 때', '반대 방향을 가리킬 때', '서로 직각일 때', '길이가 같을 때'],
        prompt: '길이가 각각 3과 5인 두 벡터를 더했을 때, 합의 길이가 가장 <b>짧아지는</b> 경우는?',
        hint: '두 화살표를 꼬리-머리로 이어 붙일 때 되돌아오는 경우를 생각해 보세요.',
        why: '반대 방향이면 5만큼 갔다가 3만큼 되돌아오므로 합의 길이는 $5 - 3 = 2$ 로 가장 짧습니다. 같은 방향이면 $3 + 5 = 8$ 로 가장 길고, 직각이면 $\\sqrt{9 + 25} \\approx 5.83$ 으로 그 사이입니다.' } },

    { tag: '풀이 예제', title: '스칼라배와 뺄셈을 섞어서',
      html: `<p>문제: $\\mathbf u = ${vec(1, 3)},\\ \\mathbf v = ${vec(4, -1)}$ 일 때 $2\\mathbf u - \\mathbf v$ 와 그 크기를 구하라. 먼저 직접 풀어 본 뒤 한 단계씩 펼쳐 보세요.</p>`,
      steps: [
        `$2\\mathbf u = ${vec(2, 6)}$: 같은 방향으로 두 배 늘립니다.`,
        `$2\\mathbf u - \\mathbf v = ${vec('2 - 4', '6 - (-1)')} = ${vec(-2, 7)}$. 음수를 빼는 자리($6 - (-1) = 7$)에서 실수가 잦으니 조심합니다.`,
        '크기: $\\sqrt{(-2)^2 + 7^2} = \\sqrt{4 + 49} = \\sqrt{53} \\approx 7.28$.',
        '점검: 결과는 "왼쪽으로 조금, 위로 많이" 가는 화살표입니다. $2\\mathbf u$ 가 위쪽으로 크게 가고, $\\mathbf v$ 를 빼면서 오른쪽 성분이 줄어든 것과 맞습니다.',
      ] },

    { tag: '풀이 예제', title: '드론 비행 경로',
      html: `<p>문제: 드론이 명령 $\\mathbf a = (2, 1)$ 을 세 번, 명령 $\\mathbf b = (-1, 3)$ 을 두 번 실행했다(단위 m). 출발점에서 얼마나 떨어진 곳에 있는가?</p>`,
      steps: [
        '같은 명령을 여러 번 실행하는 것은 스칼라배입니다: $3\\mathbf a = (6, 3)$, $2\\mathbf b = (-2, 6)$.',
        '실행 순서와 상관없이 덧셈 결과는 같으므로(교환법칙) 한꺼번에 더합니다: $3\\mathbf a + 2\\mathbf b = (6 - 2, 3 + 6) = (4, 9)$.',
        '출발점에서의 거리는 이 벡터의 크기입니다: $\\sqrt{4^2 + 9^2} = \\sqrt{97} \\approx 9.85$ m.',
        '비교: 실제로 날아간 거리는 $3\\lVert\\mathbf a\\rVert + 2\\lVert\\mathbf b\\rVert = 3\\sqrt5 + 2\\sqrt{10} \\approx 13.03$ m 로 더 깁니다. 오해 3의 삼각부등식 그대로입니다.',
      ] },

    { tag: 'AI 연결', title: '데이터는 전부 벡터다',
      html: `<p>28×28 흑백 손글씨 이미지는 픽셀 784개의 밝기, 즉 <b>784차원 벡터</b>입니다. 그림으로는 못 그리지만 덧셈, 스칼라배, 길이의 규칙은 2차원과 똑같습니다. 두 이미지의 차이 벡터의 길이가 곧 "얼마나 다른 그림인가"의 척도가 됩니다.</p>
        <p>언어 모델은 단어(토큰)를 수천 차원의 ${term('임베딩', 'embedding')} 벡터로 바꿉니다. 유명한 예로 $\\text{king} - \\text{man} + \\text{woman}$ 을 계산하면 $\\text{queen}$ 의 벡터와 가까워집니다. 이번 레슨의 뺄셈(차이 = 변위)과 덧셈이 그대로 쓰인 것입니다.</p>
        <p>신경망 학습의 한 걸음 $\\mathbf w \\leftarrow \\mathbf w - \\eta\\,\\nabla L$ 도 "기울기 벡터에 작은 수 $\\eta$ 를 곱한 뒤(스칼라배) 빼기"입니다.</p>` },
  ],
  extras: [
    { kind: 'rigor', title: 'R^n과 벡터공간의 공리',
      html: `<p>$\\mathbb R^n$은 실수 $n$개의 순서쌍 전체의 집합이고, 덧셈과 스칼라배를 성분별로 정의합니다. 이 연산은 다음을 만족합니다(모든 $\\mathbf u, \\mathbf v, \\mathbf w \\in \\mathbb R^n$, $a, b \\in \\mathbb R$).</p>
        <ul><li>교환·결합법칙: $\\mathbf u + \\mathbf v = \\mathbf v + \\mathbf u$, $(\\mathbf u + \\mathbf v) + \\mathbf w = \\mathbf u + (\\mathbf v + \\mathbf w)$</li>
        <li>영벡터와 역원: $\\mathbf u + \\mathbf 0 = \\mathbf u$, $\\mathbf u + (-\\mathbf u) = \\mathbf 0$</li>
        <li>분배법칙: $a(\\mathbf u + \\mathbf v) = a\\mathbf u + a\\mathbf v$, $(a + b)\\mathbf u = a\\mathbf u + b\\mathbf u$</li>
        <li>$a(b\\mathbf u) = (ab)\\mathbf u$, $1\\mathbf u = \\mathbf u$</li></ul>
        <p>이 8가지 성질을 만족하는 집합을 일반적으로 <b>벡터공간</b>이라 부릅니다. 함수, 다항식, 행렬도 벡터공간을 이룹니다.</p>
        <p>크기는 $\\lVert\\mathbf u\\rVert \\ge 0$ (등호는 $\\mathbf u = \\mathbf 0$ 일 때만), $\\lVert k\\mathbf u\\rVert = |k|\\lVert\\mathbf u\\rVert$, 삼각부등식 $\\lVert\\mathbf u + \\mathbf v\\rVert \\le \\lVert\\mathbf u\\rVert + \\lVert\\mathbf v\\rVert$ 를 만족합니다. 삼각부등식의 증명은 내적 레슨(la1-04)의 코시-슈바르츠 부등식에서 나옵니다.</p>` },
  ],
  practice: { count: 7, generators },
};
