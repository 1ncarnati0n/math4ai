// LA1 벡터와 공간 · 레슨 2: 선형결합과 생성(span)
// 카드형(2026-12-01): 계수 표 → 비스듬한 격자 → 흔적 칠하기 → 정의 → 직선이 되는 경우 → 왜 평면 전체인가(유도) → 3D 미리보기.
// 범위: 선형결합과 span. 일차독립·기저는 la1-03, 연립방정식 풀이 일반론(가우스 소거)은 la1-06에서 다룬다.
import { createPlane, PALETTE as C, fmt } from '../../js/viz/plane2d.js';
import { createSpace } from '../../js/viz/space3d.js';
import { randInt, nonzero, pick, shuffle, vecCheck } from '../../js/practice/engine.js';
import { vec, sym, coef } from '../../js/core/tex.js';
import { terms } from '../../js/core/term.js';

const term = terms();
const c = (col, s) => `<span style="color:${col}">${s}</span>`; // 그림 속 색과 같은 색으로 글자 칠하기
const U = sym(C.u, 'u'), V = sym(C.v, 'v');
const cross = (a, b) => a[0] * b[1] - a[1] * b[0];
// p·x + q·y = r 을 "2a - b = 5", "3b = 6" 처럼 (계수 0은 빼고, 1은 숫자 생략)
const eq2 = (p, q, r, x, y) => `${p ? `${coef(p)}${x}` : ''}${q ? `${p ? (q < 0 ? ' - ' : ' + ') : q < 0 ? '-' : ''}${Math.abs(q) === 1 ? '' : Math.abs(q)}${y}` : ''} = ${r}`;

// a·u 를 그리고 그 끝에서 b·v 를 이어 붙여 결과점을 찍는다. 흔적(trail)과 span 영역 표시
function comboDraw(g, s) {
  const { u, v } = s.vectors;
  const uu = [u.x, u.y], vv = [v.x, v.y];
  const p = [s.a * u.x + s.b * v.x, s.a * u.y + s.b * v.y];
  const R = g.range * 3;
  if (s.showSpan) {
    const cr = cross(uu, vv);
    if (Math.abs(cr) > 1e-9) g.poly([[-R, -R], [R, -R], [R, R], [-R, R]], C.fill);
    else { const d = Math.hypot(...uu) > 0 ? uu : vv; if (Math.hypot(...d) > 0) g.line(-R * d[0], -R * d[1], R * d[0], R * d[1], C.proj, 4); }
  }
  s.trail ??= [];
  if (s.leaveTrail) { s.trail.push(p); if (s.trail.length > 4000) s.trail.shift(); } else s.trail = [];
  for (const q of s.trail) g.dot(q[0], q[1], C.sum + '66', 2.5);
  g.arrow(0, 0, s.a * u.x, s.a * u.y, C.u + 'aa', '', 2);
  g.arrow(s.a * u.x, s.a * u.y, p[0], p[1], C.v + 'aa', '', 2);
  g.dot(p[0], p[1], C.sum, 6);
  const dep = Math.abs(cross(uu, vv)) < 1e-9;
  return `<b style="color:${C.sum}">${fmt(s.a, 1)}·u + ${fmt(s.b, 1)}·v = (${fmt(p[0])}, ${fmt(p[1])})</b><br>`
    + (dep ? '<i class="ic warn"></i>u와 v가 한 직선 위에 있음 → span은 <b>직선</b>' : 'u와 v의 방향이 다름 → span은 <b>평면 전체</b>');
}
const comboControls = `<label class="row">a <input type="range" min="-3" max="3" step="0.1" data-s="a"></label>
  <label class="row">b <input type="range" min="-3" max="3" step="0.1" data-s="b"></label>
  <label><input type="checkbox" data-s="leaveTrail"> 흔적 남기기</label>
  <label><input type="checkbox" data-s="showSpan"> span 영역 보기</label>`;

// ---------- 숫자로 먼저: u = (2, 1), v = (-1, 1) ----------
const U0 = [2, 1], V0 = [-1, 1];
const AB = [[1, 0], [0, 1], [1, 1], [2, 1], [1, -1], [-1, 2], [0.5, 0.5]];
const comboTable = `<table class="numtab"><tr><th>$a$</th>${AB.map(([a]) => `<td>${a}</td>`).join('')}</tr>
  <tr><th>$b$</th>${AB.map(([, b]) => `<td>${b}</td>`).join('')}</tr>
  <tr><th>$a\\mathbf u + b\\mathbf v$</th>${AB.map(([a, b]) => `<td>(${fmt(a * U0[0] + b * V0[0])}, ${fmt(a * U0[1] + b * V0[1])})</td>`).join('')}</tr></table>`;

// u, v 방향으로 기운 격자: 정수 a, b 의 선형결합이 격자점
function skewDraw(g, s) {
  const { u, v } = s.vectors, N = 8;
  for (let k = -N; k <= N; k++) {
    g.line(k * v.x - N * u.x, k * v.y - N * u.y, k * v.x + N * u.x, k * v.y + N * u.y, C.axis, 0.8);
    g.line(k * u.x - N * v.x, k * u.y - N * v.y, k * u.x + N * v.x, k * u.y + N * v.y, C.axis, 0.8);
  }
  const p = [2 * u.x - v.x, 2 * u.y - v.y];
  g.dot(p[0], p[1], C.sum, 6); g.text(p[0], p[1], '2u − v', C.sum);
  return `비스듬한 격자의 각 교차점은 $a\\mathbf u + b\\mathbf v$ (정수 $a, b$)입니다. ${c(C.sum, '결과 점')}은 $a = 2,\\ b = -1$.<br><span class="muted">${c(C.u, 'u')}, ${c(C.v, 'v')}의 끝을 끌어 격자를 바꿔 보세요.</span>`;
}

// 같은 직선 위의 두 벡터: span은 직선
function lineDraw(g) {
  g.line(-10, -20, 10, 20, C.proj, 3);
  return `${c(C.u, 'u = (1, 2)')}, ${c(C.v, 'v = (2, 4)')}: 어떻게 섞어도 ${c(C.proj, '보라 직선')} 밖으로 나갈 수 없습니다.`;
}

// 풀이 예제: 2(1,1) + 1(1,-1) = (3,1)
function exDraw(g) {
  g.arrow(0, 0, 2, 2, C.u, '2u', 3);
  g.arrow(2, 2, 3, 1, C.v, 'v', 3);
  g.dot(3, 1, C.sum, 6); g.text(3, 1, '(3, 1)', C.sum);
  return `${c(C.u, '$2\\mathbf u = (2, 2)$')} 다음 ${c(C.v, '$\\mathbf v = (1, -1)$')} 을 이어 붙이면 $(3, 1)$ 에 도착합니다.`;
}

// 3D: 두 벡터의 span은 공간 속 평면 하나
function span3(api) {
  const u = [1, 0, 0.5], v = [0, 1, 1];
  api.plane(u, v, C.proj, 3.5);
  api.arrow(u, C.u); api.arrow(v, C.v);
  api.readout(`${c(C.u, 'u = (1, 0, 0.5)')}, ${c(C.v, 'v = (0, 1, 1)')}<br>${c(C.proj, '보라 판')}이 span{u, v}: 공간 속 평면 하나입니다.<br><span class="muted">마우스로 끌어 회전, 휠로 확대</span>`);
}

// ---------- 연습 문제 ----------
const WHY = [ // [질문, 정답, 오답들, 해설]
  ['span은 항상 원점을 지난다. 왜일까?',
    '계수를 모두 0으로 잡은 선형결합 $0\\mathbf u + 0\\mathbf v = \\mathbf 0$ 도 span에 들어가기 때문',
    ['벡터는 모두 원점에서 그리기로 약속했기 때문', '두 벡터의 꼬리가 원점이기 때문', '원점은 모든 직선 위에 있기 때문'],
    '계수 $a, b$ 에는 0도 허용됩니다. $a = b = 0$ 이면 결과는 영벡터이므로 원점은 어떤 span에도 반드시 들어 있습니다. 그래서 원점을 지나지 않는 직선은 어떤 벡터들의 span도 될 수 없습니다.'],
  ['$\\mathbf v = 3\\mathbf u$ 이면 $\\mathbf v$ 를 더해도 span이 넓어지지 않는다. 왜일까?',
    '$a\\mathbf u + b\\mathbf v = (a + 3b)\\mathbf u$ 이므로 모든 결합이 여전히 $\\mathbf u$ 의 배수이기 때문',
    ['$\\mathbf v$ 가 $\\mathbf u$ 보다 길기 때문', '두 벡터를 더하면 서로 지워지기 때문', '스칼라배는 선형결합이 아니기 때문'],
    '$\\mathbf v$ 를 아무리 섞어도 결국 $\\mathbf u$ 를 몇 배 한 것이 됩니다. $\\mathbf v$ 는 새로운 방향을 주지 못하므로 span은 $\\mathbf u$ 방향 직선 그대로입니다.'],
  ['방향이 다른 두 벡터 $\\mathbf u, \\mathbf v$ 로 평면의 <b>모든</b> 점에 갈 수 있는 이유는?',
    '어느 점 $(x, y)$ 에 대해서도 $a\\mathbf u + b\\mathbf v = (x, y)$ 인 연립방정식의 해가 항상 하나 있기 때문',
    ['두 벡터의 길이를 더하면 평면을 덮기 때문', '계수 $a, b$ 를 정수로만 잡아도 모든 점에 닿기 때문', '평면은 원래 두 점으로 정해지기 때문'],
    '$u_1v_2 - u_2v_1 \\ne 0$ 이면 연립방정식 $au_1 + bv_1 = x$, $au_2 + bv_2 = y$ 에서 $a, b$ 를 항상 구할 수 있습니다. 정수 계수만으로는 격자점에만 닿으므로 실수 계수가 필요합니다.'],
  ['$\\mathbb R^3$ 에서 벡터 두 개의 span은 공간 전체가 될 수 없다. 왜일까?',
    '두 방향을 섞어서는 기껏해야 원점을 지나는 평면 하나만 채울 수 있기 때문',
    ['3차원에서는 선형결합을 정의할 수 없기 때문', '벡터의 성분이 세 개라 계산이 불가능하기 때문', '두 벡터는 항상 같은 직선 위에 있기 때문'],
    '$a\\mathbf u + b\\mathbf v$ 는 두 손잡이 $a, b$ 로 움직이므로 2차원 판 위만 돌아다닙니다. 공간 전체를 덮으려면 그 판을 벗어나는 세 번째 방향이 필요합니다(다음 레슨).'],
];

const generators = [
  rng => { // 계수 찾기 (해가 정수가 되도록 a, b를 먼저 정한다)
    let u, v;
    do { u = [randInt(rng, -2, 3), randInt(rng, -2, 3)]; v = [randInt(rng, -2, 3), randInt(rng, -2, 3)]; } while (cross(u, v) === 0);
    const a = nonzero(rng), b = nonzero(rng), w = [a * u[0] + b * v[0], a * u[1] + b * v[1]];
    return {
      kind: 'numeric',
      prompt: `$a${vec(...u)} + b${vec(...v)} = ${vec(...w)}$ 를 만족하는 $a, b$ 는? <span class="muted">(<code>a, b</code> 순서로)</span>`,
      check: vecCheck([a, b]), expected: `${a}, ${b}`,
      hints: ['성분별로 방정식 두 개를 세우세요.', `$${eq2(u[0], v[0], w[0], 'a', 'b')}$, $${eq2(u[1], v[1], w[1], 'a', 'b')}$`],
      solution: `$a = ${a},\\ b = ${b}$: $${coef(a)}${vec(...u)} ${b < 0 ? '-' : '+'} ${coef(Math.abs(b))}${vec(...v)} = ${vec(...w)}$`,
    };
  },
  rng => { // span 모양 판별
    const kind = pick(rng, [0, 1, 1, 2]);
    let u, v;
    if (kind === 0) { u = [0, 0]; v = [0, 0]; }
    else if (kind === 1) { u = [nonzero(rng), nonzero(rng)]; const k = pick(rng, [-2, -1, 2, 3]); v = [k * u[0], k * u[1]]; }
    else { do { u = [randInt(rng, -3, 3), randInt(rng, -3, 3)]; v = [randInt(rng, -3, 3), randInt(rng, -3, 3)]; } while (cross(u, v) === 0); }
    const choices = ['원점 한 점', '원점을 지나는 직선', '평면 전체($\\mathbb R^2$)'];
    return {
      kind: 'choice', choices, answer: String(kind), expected: String(kind),
      prompt: `$\\operatorname{span}\\left\\{${vec(...u)}, ${vec(...v)}\\right\\}$ 의 모양은?`,
      hints: ['두 벡터가 같은 직선 위에 있는지(한쪽이 다른 쪽의 배수인지) 확인하세요.', `$u_1 v_2 - u_2 v_1 = ${cross(u, v)}$ 이 0인지 보세요.`],
      solution: choices[kind] + (kind === 1 ? ': 한 벡터가 다른 벡터의 배수라서 새로운 방향을 주지 못합니다.' : kind === 2 ? ': 서로 다른 두 방향이면 평면의 모든 점에 닿습니다.' : ''),
    };
  },
  rng => { // 그림 조작: v를 끌어서 span이 직선이 되게
    const u = pick(rng, [[1, 2], [2, 1], [1, -1], [2, -1], [1, 3]]);
    return {
      kind: 'manipulate',
      prompt: `${c(C.v, '주황 벡터')} ${V}를 끌어서 $\\operatorname{span}\\{\\mathbf u, \\mathbf v\\}$ 가 <b>평면이 아니라 직선</b>이 되게 하세요. (단, $\\mathbf v \\ne \\mathbf 0$)`,
      mount: el => createPlane(el, { size: 340, range: 5, vectors: [{ id: 'u', x: u[0], y: u[1], color: C.u, label: 'u' }, { id: 'v', x: -2, y: 1.5, color: C.v, label: 'v', draggable: true }],
        state: { showSpan: true }, draw: (g, s) => { const vv = [s.vectors.v.x, s.vectors.v.y]; const R = 15;
          if (Math.abs(cross(u, vv)) < 1e-9 && Math.hypot(...vv)) g.line(-R * u[0], -R * u[1], R * u[0], R * u[1], C.proj, 4);
          else g.poly([[-R, -R], [R, -R], [R, R], [-R, R]], C.fill); return ''; } }),
      check: api => { const v = api.get().v; return Math.hypot(...v) > 0 && Math.abs(cross(u, v)) < 1e-9; },
      expected: { get: () => ({ v: [2 * u[0], 2 * u[1]] }) },
      hints: [`${V}가 ${U}와 같은(또는 반대) 방향이면 새 방향이 생기지 않습니다.`, `예: $\\mathbf v = ${vec(-u[0], -u[1])}$`],
      solution: `${V}가 ${U}의 배수이면 두 벡터의 모든 선형결합이 ${U} 방향 직선 위에 있습니다.`,
    };
  },
  rng => { // 여러 단계: span이 직선이 되게 하는 성분 k
    const u1 = pick(rng, [1, 2]), u2 = nonzero(rng, -3, 3), t = nonzero(rng, -3, 3);
    const m = t * u1, k = t * u2;
    return {
      kind: 'numeric', answer: k, expected: String(k),
      prompt: `$\\mathbf u = ${vec(u1, u2)}$, $\\mathbf v = ${vec(m, 'k')}$ 일 때 $\\operatorname{span}\\{\\mathbf u, \\mathbf v\\}$ 가 평면 전체가 아니라 <b>직선</b>이 되는 $k$ 는?`,
      hints: [
        '1단계: span이 직선이 되려면 $\\mathbf v$ 가 $\\mathbf u$ 의 배수여야 합니다: $\\mathbf v = t\\mathbf u$.',
        `2단계: 첫 성분에서 $t$ 를 구합니다: $${m} = t \\cdot ${u1}$ 이므로 $t = ${t}$.`,
        `3단계: 둘째 성분에 같은 $t$ 를 씁니다: $k = ${t} \\cdot (${u2})$.`,
      ],
      solution: `$\\mathbf v = ${coef(t)}\\mathbf u$ 이어야 하므로 $k = ${t} \\cdot (${u2}) = ${k}$. 확인: $u_1v_2 - u_2v_1 = ${u1}\\cdot(${k}) - (${u2})(${m}) = 0$.`,
    };
  },
  rng => { // "왜?" 개념 문제
    const [prompt, right, wrongs, why] = pick(rng, WHY);
    const choices = shuffle(rng, [right, ...wrongs]);
    const k = String(choices.indexOf(right));
    return { kind: 'choice', choices, answer: k, expected: k, prompt, hints: ['span = 계수를 마음대로 바꿔 가며 만들 수 있는 모든 결과라는 정의로 돌아가 보세요.'], solution: why };
  },
];

export default {
  id: 'la1-02',
  title: '선형결합과 생성(span)',
  skill: 'la1.span',
  cards: [
    { tag: '생각해 보기', title: '화살표 두 개로 어디까지',
      html: `<p>${c(C.u, '초록 화살표')} ${U}와 ${c(C.v, '주황 화살표')} ${V} 두 개만 가지고 있습니다. 할 수 있는 일은 두 가지뿐입니다. 각 화살표를 원하는 만큼 늘이거나 줄이거나 뒤집는 것(스칼라배), 그리고 그 결과를 이어 붙이는 것(덧셈).</p>
        <p>이 두 동작만으로 <b>평면의 모든 점</b>에 도착할 수 있을까요? 도착할 수 없는 점이 생긴다면 그건 어떤 경우일까요? $a, b$ 슬라이더를 움직이며 ${c(C.sum, '결과 점')}이 어디까지 가는지 짐작해 보세요.</p>`,
      mount: el => createPlane(el, { vectors: [{ id: 'u', x: 2, y: 1, color: C.u, label: 'u' }, { id: 'v', x: -1, y: 1, color: C.v, label: 'v' }],
        state: { a: 1, b: 1, leaveTrail: false, showSpan: false }, controls: comboControls, draw: comboDraw }) },

    { tag: '왜 필요한가', title: '재료 몇 개로 무엇을 만들 수 있나',
      html: `<p>요리에서 재료 두 가지를 섞는 비율만 바꿔 여러 음식을 만들듯이, 벡터 몇 개를 "얼마씩" 섞어 새 벡터를 만드는 일은 선형대수 전체에서 가장 자주 하는 계산입니다.</p>
        <p>그러면 자연스러운 질문이 생깁니다. <b>주어진 재료로 만들 수 있는 것은 정확히 어디까지인가?</b> 어떤 벡터는 만들 수 있고 어떤 벡터는 절대 만들 수 없는지 알면, 예를 들어 "이 모델로 이 데이터를 완벽히 설명할 수 있는가" 같은 질문에 답할 수 있습니다. 이번 레슨의 주인공 span이 바로 그 "만들 수 있는 것 전체"입니다.</p>` },

    { tag: '숫자로 먼저', title: '계수를 바꿔 가며 섞어 보기',
      html: `<p>${c(C.u, '$\\mathbf u = (2, 1)$')}, ${c(C.v, '$\\mathbf v = (-1, 1)$')} 로 정하고, $\\mathbf u$ 를 $a$ 배, $\\mathbf v$ 를 $b$ 배 해서 더한 결과를 실제로 계산했습니다. 성분별로 $a\\mathbf u + b\\mathbf v = (2a - b,\\ a + b)$ 입니다.</p>
        ${comboTable}
        <p>$a, b$ 가 정수가 아니어도 됩니다($a = b = 0.5$). 계수를 바꿀 때마다 다른 점에 도착합니다. 거꾸로, 목표 점이 주어지면 그 점에 가는 계수를 찾을 수도 있을까요?</p>`,
      check: { kind: 'numeric', answer: '1, 1', check: vecCheck([1, 1]), expected: '1, 1',
        prompt: '$a\\mathbf u + b\\mathbf v = (1, 2)$ 가 되는 $a, b$ 는? <span class="muted">(<code>a, b</code> 순서로)</span>',
        hint: '성분별로 $2a - b = 1$, $a + b = 2$ 입니다. 두 식을 더해 보세요.',
        why: '두 식을 더하면 $3a = 3$, 즉 $a = 1$, 그러면 $b = 1$. 실제로 표의 세 번째 열 $(1, 1) \\to (1, 2)$ 와 같습니다. 목표 점에서 계수를 찾는 것은 연립방정식을 푸는 일입니다.' } },

    { tag: '숫자로 먼저', title: '두 벡터가 만드는 비스듬한 격자',
      html: `<p>정수 계수만 모아 보면 구조가 보입니다. $\\mathbf u$ 방향으로 한 칸, $\\mathbf v$ 방향으로 한 칸씩 가는 선을 반복해서 그으면 평면에 <b>비스듬한 격자</b>가 생기고, 격자의 교차점 하나하나가 정수 $a, b$ 의 선형결합입니다.</p>
        <p>보통의 모눈종이는 $(1, 0)$ 과 $(0, 1)$ 이 만든 격자입니다. ${U}와 ${V}는 그것을 기울이고 늘인 새 모눈종이를 만듭니다. 교차점 사이의 점은 $a, b$ 에 소수를 넣으면 닿습니다. 화살표 끝을 끌어 격자가 어떻게 변하는지 보세요. 두 화살표를 같은 직선 위에 놓으면 격자는 어떻게 될까요?</p>`,
      mount: el => createPlane(el, { size: 380, vectors: [{ id: 'u', x: 2, y: 1, color: C.u, label: 'u', draggable: true }, { id: 'v', x: -1, y: 1, color: C.v, label: 'v', draggable: true }], draw: skewDraw }) },

    { tag: '직접 해 보기', title: '흔적으로 평면 칠하기',
      html: `<p><b>흔적 남기기</b>가 켜져 있습니다. $a, b$ 슬라이더를 이리저리 움직여 ${c(C.sum, '결과 점')}의 흔적으로 평면을 칠해 보세요. 충분히 오래 칠하면 어느 영역까지 채워질 것 같나요?</p>
        <p>이번에는 ${V}의 끝을 끌어 ${U}와 <b>같은 직선 위</b>에 놓고 다시 칠해 보세요. 무엇이 달라지나요? 마지막으로 <b>span 영역 보기</b>를 켜서 확인하세요.</p>`,
      mount: el => createPlane(el, { vectors: [{ id: 'u', x: 2, y: 1, color: C.u, label: 'u', draggable: true }, { id: 'v', x: -1, y: 2, color: C.v, label: 'v', draggable: true }],
        state: { a: 1, b: 1, leaveTrail: true, showSpan: false }, controls: comboControls, draw: comboDraw }) },

    { tag: '일반화', title: '선형결합의 식 읽기',
      html: `<p>지금까지 한 "늘이고 더하기"에 이름을 붙입니다. 벡터 $\\mathbf v_1, \\dots, \\mathbf v_k$ 에 각각 숫자를 곱해 모두 더한 것을 ${term('선형결합', 'linear combination')}이라 합니다.</p>
        <p class="big-idea">$$c_1\\mathbf v_1 + c_2\\mathbf v_2 + \\cdots + c_k\\mathbf v_k$$</p>
        <p>"다음 단계"를 눌러 기호를 하나씩 읽어 봅시다.</p>`,
      steps: [
        '$\\mathbf v_1, \\dots, \\mathbf v_k$: 재료가 되는 벡터들. 앞의 예에서는 $\\mathbf u$, $\\mathbf v$ 두 개($k = 2$)였습니다.',
        `$c_1, \\dots, c_k$: 각 재료를 얼마나 쓸지 정하는 숫자, ${term("계수", "coefficient")}입니다. 슬라이더 $a, b$ 가 이 역할이었습니다. 0이나 음수, 소수도 됩니다.`,
        '$c_i\\mathbf v_i$: 재료 하나를 스칼라배로 늘이거나 뒤집은 것. 그림에서 연한 화살표 하나입니다.',
        '$+$: 늘인 화살표들을 꼬리-머리로 이어 붙입니다. 최종 도착점이 선형결합의 결과입니다.',
        '"선형"이라는 이름은 곱하기는 숫자로만, 더하기는 그대로만 한다는 뜻입니다. 벡터끼리 곱하거나 제곱하는 일은 없습니다.',
      ] },

    { tag: '일반화', title: '만들 수 있는 것 전체: span',
      html: `<p>계수를 <b>모든 실수</b>로 바꿔 가며 만들 수 있는 선형결합을 전부 모은 집합을 ${term('생성', 'span')}이라 하고 이렇게 씁니다.</p>
        <p>$$\\operatorname{span}\\{\\mathbf u, \\mathbf v\\} = \\{\\, a\\mathbf u + b\\mathbf v \\mid a, b \\in \\mathbb R \\,\\}$$</p>
        <p>읽는 법: "$a, b$ 가 실수 전체를 돌아다닐 때 $a\\mathbf u + b\\mathbf v$ 가 만드는 모든 벡터의 모임". 흔적 칠하기를 끝없이 계속했을 때 칠해지는 영역이 span입니다. 평면에서 두 벡터의 span은 세 모양 중 하나입니다.</p>
        <p><b>평면 전체</b>: 두 벡터가 같은 직선 위에 있지 않을 때(방향이 정반대인 것도 같은 직선입니다). <b>원점을 지나는 직선</b>: 한쪽이 다른 쪽의 배수일 때(영벡터가 아닌 것이 하나 이상). <b>원점 한 점</b>: 둘 다 영벡터일 때.</p>` },

    { tag: '숫자로 먼저', title: '같은 직선 위의 두 벡터',
      html: `<p>${c(C.u, '$\\mathbf u = (1, 2)$')}, ${c(C.v, '$\\mathbf v = (2, 4)$')} 를 섞어 봅시다. $\\mathbf v = 2\\mathbf u$ 이므로</p>
        <p>$$a\\mathbf u + b\\mathbf v = a\\mathbf u + 2b\\mathbf u = (a + 2b)\\mathbf u.$$</p>
        <p>$a, b$ 를 어떻게 잡아도 결과는 $\\mathbf u$ 를 몇 배 한 것일 뿐입니다. ${V}는 새로운 방향을 하나도 보태지 못했고, span은 ${c(C.proj, '원점을 지나는 직선')} 하나에 갇힙니다. 예를 들어 $(1, 0)$ 은 이 직선 위에 없으므로 절대 만들 수 없습니다.</p>`,
      mount: el => createPlane(el, { size: 340, vectors: [{ id: 'v', x: 2, y: 4, color: C.v, label: 'v' }, { id: 'u', x: 1, y: 2, color: C.u, label: 'u' }], draw: lineDraw }),
      check: { kind: 'choice', answer: 1, expected: '1',
        choices: ['원점 한 점', '원점을 지나는 직선', '평면 전체', '원점을 지나지 않는 직선'],
        prompt: '$\\operatorname{span}\\{(1, -2),\\ (-3, 6)\\}$ 의 모양은?',
        hint: '$(-3, 6)$ 이 $(1, -2)$ 의 몇 배인지 보세요.',
        why: '$(-3, 6) = -3\\,(1, -2)$ 이므로 두 벡터는 같은 직선 위에 있습니다(방향만 반대). 그래서 span은 $(1, -2)$ 방향의 원점을 지나는 직선입니다. span은 항상 원점을 지나므로 마지막 보기는 어떤 경우에도 답이 될 수 없습니다.' } },

    { tag: '유도', title: '방향이 다르면 왜 평면 전체일까',
      html: `<p>흔적 칠하기에서 본 "방향이 다르면 평면 전체"를 식으로 확인해 봅시다. 임의의 목표점 $(x, y)$ 에 대해 $a\\mathbf u + b\\mathbf v = (x, y)$ 인 $a, b$ 가 항상 있음을 보이면 됩니다.</p>`,
      steps: [
        '<b>1단계.</b> 성분별로 쓰면 연립방정식 두 개입니다: $$u_1 a + v_1 b = x, \\qquad u_2 a + v_2 b = y.$$',
        '<b>2단계.</b> $b$ 를 없애기 위해 첫 식에 $v_2$, 둘째 식에 $v_1$ 을 곱해 뺍니다: $$(u_1v_2 - u_2v_1)\\,a = x v_2 - y v_1.$$',
        '<b>3단계.</b> 같은 방법으로 $a$ 를 없애면 $$(u_1v_2 - u_2v_1)\\,b = u_1 y - u_2 x.$$',
        '<b>4단계.</b> 두 식 모두 앞에 같은 수 $D = u_1v_2 - u_2v_1$ 이 붙었습니다. $D \\ne 0$ 이면 양변을 $D$ 로 나눠 $a, b$ 가 어떤 $(x, y)$ 에 대해서도 하나씩 정해집니다. 그러므로 span은 평면 전체입니다.',
        '<b>5단계.</b> $D = 0$ 이면 $u_1 : u_2 = v_1 : v_2$, 즉 두 벡터가 같은 직선 위에 있다는 뜻입니다. 이때는 나눌 수 없고, 직선 밖의 점에는 해가 없습니다. 이 $D$ 는 la2에서 "넓이 배율"인 행렬식으로 다시 만나고, 변수가 많은 연립방정식을 푸는 체계적인 방법은 la1-06의 가우스 소거에서 다룹니다.',
      ],
      check: { kind: 'numeric', answer: 0, expected: '0',
        prompt: '$\\mathbf u = (3, 1)$, $\\mathbf v = (6, 2)$ 일 때 $D = u_1v_2 - u_2v_1$ 은?',
        hint: '$3 \\cdot 2 - 1 \\cdot 6$ 을 계산하세요.',
        why: '$D = 6 - 6 = 0$. 실제로 $\\mathbf v = 2\\mathbf u$ 이므로 두 벡터는 같은 직선 위에 있고, span은 평면이 아니라 직선입니다.' } },

    { tag: '일반화', title: '3차원에서 두 벡터의 span',
      html: `<p>같은 생각을 공간 $\\mathbb R^3$ 으로 옮겨 봅시다. 방향이 다른 두 벡터 ${U}, ${V}를 섞으면 무엇을 칠할 수 있을까요? 손잡이가 $a, b$ 두 개뿐이므로 결과는 공간을 가로지르는 <b>평평한 판</b>, 즉 원점을 지나는 평면 하나입니다.</p>
        <p>판을 벗어난 점, 예컨대 판 바로 위에 떠 있는 점에는 두 벡터로 갈 수 없습니다. 공간 전체를 채우려면 판 밖을 가리키는 <b>세 번째 방향</b>이 필요합니다. 언제 세 번째 벡터가 정말로 "새 방향"인지가 다음 레슨(일차독립)의 주제입니다. 장면을 마우스로 돌려 보세요.</p>`,
      mount: el => createSpace(el, { size: 380, update: span3 }) },

    { tag: '흔한 오해', title: 'span의 모양에 대한 오해',
      html: `<div class="note warn"><b>오해 1. "벡터가 두 개면 span은 항상 평면이다"</b>
          두 벡터가 같은 직선 위에 있으면 span은 직선입니다. 개수가 아니라 <b>앞의 벡터들로 만들 수 없는 새 방향을 몇 개나 보태는지</b>가 span의 크기를 정합니다. 벡터를 열 개 모아도 모두 한 직선 위에 있으면 span은 직선입니다.</div>
        <div class="note warn"><b>오해 2. "span은 두 화살표 사이의 평행사변형이다"</b>
          계수 $a, b$ 를 0과 1 사이로만 잡으면 평행사변형이 되지만, span은 <b>모든 실수</b> 계수를 허용합니다. 음수와 큰 수를 넣으면 평행사변형을 사방으로 끝없이 이어 붙인 것, 즉 평면 전체가 됩니다.</div>` },

    { tag: '흔한 오해', title: '원점과 계수에 대한 오해',
      html: `<div class="note warn"><b>오해 3. "원점을 지나지 않는 직선도 span일 수 있다"</b>
          $a = b = 0$ 을 넣으면 언제나 영벡터가 나오므로, 모든 span은 원점을 포함합니다. 직선 $y = x + 1$ 은 어떤 벡터들의 span도 아닙니다.</div>
        <div class="note warn"><b>오해 4. "목표 점에 가는 계수는 언제나 한 가지다"</b>
          방향이 다른 두 벡터로 평면의 점에 갈 때는 계수가 한 가지뿐입니다(유도의 4단계). 하지만 군더더기 벡터가 섞여 있으면 여러 가지가 됩니다. 예를 들어 $\\mathbf u, \\mathbf v, \\mathbf u + \\mathbf v$ 로는 $\\mathbf u + \\mathbf v$ 를 "$1, 1, 0$" 으로도 "$0, 0, 1$" 로도 만들 수 있습니다. 이 군더더기를 다음 레슨에서 "일차종속"이라 부릅니다.</div>` },

    { tag: '풀이 예제', title: '계수를 찾아 목표점에 가기',
      html: `<p>문제: $a${vec(1, 1)} + b${vec(1, -1)} = ${vec(3, 1)}$ 인 $a, b$ 를 구하라. 먼저 직접 풀어 본 뒤 한 단계씩 펼쳐 보세요.</p>`,
      mount: el => createPlane(el, { size: 320, vectors: [{ id: 'u', x: 1, y: 1, color: C.u, label: 'u' }, { id: 'v', x: 1, y: -1, color: C.v, label: 'v' }], draw: exDraw }),
      steps: [
        '성분별로 쓰면 $a + b = 3$ (가로), $a - b = 1$ (세로).',
        '두 식을 더하면 $2a = 4$, 즉 $a = 2$. 첫 식에 넣으면 $b = 1$.',
        `확인: $2${vec(1, 1)} + 1${vec(1, -1)} = ${vec(2, 2)} + ${vec(1, -1)} = ${vec(3, 1)}$.`,
        `그림으로는 대각선 방향 ${U}로 2칸 간 뒤 반대 대각선 방향 ${V}로 1칸 간 것입니다. $D = 1\\cdot(-1) - 1\\cdot1 = -2 \\ne 0$ 이므로 이 두 벡터로는 평면의 어느 점이든 이렇게 찾아갈 수 있습니다.`,
      ] },

    { tag: '풀이 예제', title: 'span에 들어 있는지 판별하기',
      html: `<p>문제: $(4, 7)$ 과 $(3, 6)$ 은 각각 $\\operatorname{span}\\{(1, 2), (2, 4)\\}$ 에 들어 있는가?</p>`,
      steps: [
        '먼저 재료를 살핍니다. $(2, 4) = 2\\,(1, 2)$ 이므로 span은 $(1, 2)$ 방향의 직선, 즉 $t\\,(1, 2) = (t, 2t)$ 꼴의 점들입니다.',
        '$(4, 7)$: $t = 4$ 이면 $(4, 8)$ 이어야 하는데 둘째 성분이 7입니다. 직선 위에 없으므로 <b>span에 들어 있지 않습니다</b>. 어떤 계수로도 만들 수 없습니다.',
        '$(3, 6)$: $t = 3$ 이면 $(3, 6)$. 직선 위에 있으므로 <b>span에 들어 있습니다</b>.',
        '계수는? $a(1, 2) + b(2, 4) = (a + 2b)(1, 2)$ 이므로 $a + 2b = 3$ 이면 모두 됩니다. $(a, b) = (3, 0), (1, 1), (-1, 2), \\dots$ 처럼 끝없이 많습니다. 오해 4에서 본 "군더더기가 있으면 계수가 여러 가지"의 예입니다.',
      ] },

    { tag: 'AI 연결', title: '선형 모델의 예측은 span 안에 산다',
      html: `<p>선형 회귀는 데이터의 특성(열벡터) $\\mathbf x_1, \\mathbf x_2, \\dots$ 에 가중치를 곱해 더해서 예측합니다: $\\hat{\\mathbf y} = w_1\\mathbf x_1 + w_2\\mathbf x_2 + \\cdots$. 바로 특성들의 <b>선형결합</b>입니다.</p>
        <p>그러므로 가중치를 아무리 바꿔도 예측은 $\\operatorname{span}\\{\\mathbf x_1, \\mathbf x_2, \\dots\\}$ 밖으로 나가지 못합니다. 정답 $\\mathbf y$ 가 span 밖에 있으면 오차가 반드시 남고, span 안에서 정답에 가장 가까운 점을 고르는 것이 <b>최소제곱법</b>입니다(LA3에서 그림으로 봅니다).</p>
        <p>두 특성이 서로의 배수라면(예: 키를 cm와 inch로 둘 다 넣은 경우) "같은 직선 위의 두 벡터"처럼 span이 넓어지지 않고, 가중치가 한 가지로 정해지지 않습니다. 이것이 <b>다중공선성</b> 문제입니다.</p>` },
  ],
  extras: [
    { kind: 'rigor', title: 'span은 항상 부분공간이다',
      html: `<p>$S = \\operatorname{span}\\{\\mathbf v_1, \\dots, \\mathbf v_k\\}$ 에 대해 다음이 성립합니다.</p>
        <ol><li>$\\mathbf 0 = 0\\mathbf v_1 + \\cdots + 0\\mathbf v_k \\in S$</li>
        <li>$\\sum a_i\\mathbf v_i + \\sum b_i\\mathbf v_i = \\sum (a_i + b_i)\\mathbf v_i \\in S$ (덧셈에 닫힘)</li>
        <li>$c\\sum a_i\\mathbf v_i = \\sum (c\\,a_i)\\mathbf v_i \\in S$ (스칼라배에 닫힘)</li></ol>
        <p>따라서 span은 원점을 지나는 "평평한" 집합(점, 직선, 평면, …)이며, 이를 <b>부분공간</b>이라 부릅니다. 원점을 지나지 않는 직선은 부분공간이 아닙니다.</p>
        <p>또한 $S$ 는 $\\mathbf v_1, \\dots, \\mathbf v_k$ 를 모두 포함하는 부분공간 중 가장 작은 것입니다. 그런 부분공간은 덧셈과 스칼라배에 닫혀 있으므로 모든 선형결합을 포함해야 하기 때문입니다.</p>` },
  ],
  practice: { count: 7, generators },
};
