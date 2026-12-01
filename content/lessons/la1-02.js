// LA1 벡터와 공간 · 레슨 2: 선형결합과 생성(span)
import { createPlane, PALETTE as C, fmt } from '../../js/viz/plane2d.js';
import { randInt, nonzero, pick, vecCheck } from '../../js/practice/engine.js';
import { vec, sym } from '../../js/core/tex.js';
import { terms } from '../../js/core/term.js';

const term = terms();
const U = sym(C.u, 'u'), V = sym(C.v, 'v');
const cross = (a, b) => a[0] * b[1] - a[1] * b[0];

// a·u 를 그리고 그 끝에서 b·v 를 이어 붙여 결과점을 찍는다. 흔적(trail)과 span 영역 표시
function comboDraw(g, s) {
  const { u, v } = s.vectors;
  const uu = [u.x, u.y], vv = [v.x, v.y];
  const p = [s.a * u.x + s.b * v.x, s.a * u.y + s.b * v.y];
  const R = g.range * 3;
  if (s.showSpan) {
    const cr = cross(uu, vv);
    if (Math.abs(cr) > 1e-9) g.poly([[-R, -R], [R, -R], [R, R], [-R, R]], 'rgba(122,94,168,0.15)');
    else { const d = Math.hypot(...uu) > 0 ? uu : vv; if (Math.hypot(...d) > 0) g.line(-R * d[0], -R * d[1], R * d[0], R * d[1], '#7a5ea8', 4); }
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

const generators = [
  rng => { // 계수 찾기 (해가 정수가 되도록 a, b를 먼저 정한다)
    let u, v;
    do { u = [randInt(rng, -2, 3), randInt(rng, -2, 3)]; v = [randInt(rng, -2, 3), randInt(rng, -2, 3)]; } while (cross(u, v) === 0);
    const a = nonzero(rng), b = nonzero(rng), w = [a * u[0] + b * v[0], a * u[1] + b * v[1]];
    return {
      kind: 'numeric',
      prompt: `$a${vec(...u)} + b${vec(...v)} = ${vec(...w)}$ 를 만족하는 $a, b$ 는? <span class="muted">(<code>a, b</code> 순서로)</span>`,
      check: vecCheck([a, b]), expected: `${a}, ${b}`,
      hints: ['성분별로 방정식 두 개를 세우세요.', `$${u[0]}a + ${v[0]}b = ${w[0]}$, $${u[1]}a + ${v[1]}b = ${w[1]}$`],
      solution: `$a = ${a},\\ b = ${b}$: $${a}${vec(...u)} + ${b}${vec(...v)} = ${vec(...w)}$`,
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
      prompt: `주황 벡터 ${V}를 끌어서 $\\operatorname{span}\\{\\mathbf u, \\mathbf v\\}$ 가 <b>평면이 아니라 직선</b>이 되게 하세요. (단, $\\mathbf v \\ne \\mathbf 0$)`,
      mount: el => createPlane(el, { size: 340, range: 5, vectors: [{ id: 'u', x: u[0], y: u[1], color: C.u, label: 'u' }, { id: 'v', x: -2, y: 1.5, color: C.v, label: 'v', draggable: true }],
        state: { showSpan: true }, draw: (g, s) => { const vv = [s.vectors.v.x, s.vectors.v.y]; const R = 15;
          if (Math.abs(cross(u, vv)) < 1e-9 && Math.hypot(...vv)) g.line(-R * u[0], -R * u[1], R * u[0], R * u[1], '#7a5ea8', 4);
          else g.poly([[-R, -R], [R, -R], [R, R], [-R, R]], 'rgba(122,94,168,0.12)'); return ''; } }),
      check: api => { const v = api.get().v; return Math.hypot(...v) > 0 && Math.abs(cross(u, v)) < 1e-9; },
      expected: { get: () => ({ v: [2 * u[0], 2 * u[1]] }) },
      hints: [`${V}가 ${U}와 같은(또는 반대) 방향이면 새 방향이 생기지 않습니다.`, `예: $\\mathbf v = ${vec(-u[0], -u[1])}$`],
      solution: `${V}가 ${U}의 배수이면 두 벡터의 모든 선형결합이 ${U} 방향 직선 위에 있습니다.`,
    };
  },
];

export default {
  id: 'la1-02',
  title: '선형결합과 생성(span)',
  skill: 'la1.span',
  sections: [
    { kind: 'hook', title: '먼저 예측해 보기',
      html: `<p>${U}와 ${V} 두 화살표만 가지고, 늘이고 줄이고 더하는 것만으로 <b>평면의 모든 점</b>에 도착할 수 있을까요? 도착할 수 없는 점이 있다면 그건 언제일까요?</p>`,
      mount: el => createPlane(el, { vectors: [{ id: 'u', x: 2, y: 1, color: C.u, label: 'u' }, { id: 'v', x: -1, y: 1, color: C.v, label: 'v' }],
        state: { a: 1, b: 1, leaveTrail: false, showSpan: false }, controls: comboControls, draw: comboDraw }) },
    { kind: 'explore', title: '직접 만져 보기',
      html: `<ol><li><b>흔적 남기기</b>를 켜고 $a, b$ 슬라이더를 이리저리 움직여 주황 점으로 평면을 칠해 보세요.</li>
        <li>이번에는 ${V}를 끌어 ${U}와 <b>같은 직선 위</b>에 놓고 다시 칠해 보세요. 무엇이 달라지나요?</li>
        <li><b>span 영역 보기</b>로 확인하세요.</li></ol>`,
      mount: el => createPlane(el, { vectors: [{ id: 'u', x: 2, y: 1, color: C.u, label: 'u', draggable: true }, { id: 'v', x: -1, y: 2, color: C.v, label: 'v', draggable: true }],
        state: { a: 1, b: 1, leaveTrail: true, showSpan: false }, controls: comboControls, draw: comboDraw }) },
    { kind: 'explain', title: '핵심 아이디어',
      html: `<p class="big-idea">${term('선형결합', 'linear combination')} $a\\mathbf u + b\\mathbf v$ 는 "${U}를 $a$배, ${V}를 $b$배 해서 이어 붙인 것"이다.</p>
        <p>가능한 모든 선형결합을 모은 집합이 ${term('생성', 'span')}입니다.</p>
        <p>$$\\operatorname{span}\\{\\mathbf u, \\mathbf v\\} = \\{\\, a\\mathbf u + b\\mathbf v \\mid a, b \\in \\mathbb R \\,\\}$$</p>
        <ul><li>두 벡터가 서로 다른 방향이면 → 평면 전체</li>
        <li>한쪽이 다른 쪽의 배수이면 → 원점을 지나는 직선 하나 (두 번째 벡터가 "새 방향"을 주지 못함)</li>
        <li>둘 다 영벡터이면 → 원점 한 점</li></ul>` },
    { kind: 'example', title: '풀이 예제',
      steps: [
        `문제: $a${vec(1, 1)} + b${vec(1, -1)} = ${vec(3, 1)}$ 인 $a, b$를 구하라.`,
        `성분별로 쓰면 $a + b = 3$, $a - b = 1$.`,
        `두 식을 더하면 $2a = 4$, 즉 $a = 2$. 따라서 $b = 1$.`,
        `확인: $2${vec(1, 1)} + 1${vec(1, -1)} = ${vec(3, 1)}$ ✓. 그림에서는 대각선 방향으로 2칸, 반대 대각선으로 1칸 간 것입니다.`,
      ] },
    { kind: 'ai', level: 'star', title: 'AI 연결: 선형 모델의 예측은 span 안에 산다',
      html: `<p>선형 회귀의 예측은 $\\hat{\\mathbf y} = X\\mathbf w = w_1\\mathbf x_1 + w_2\\mathbf x_2 + \\cdots$, 즉 특성 열벡터들의 <b>선형결합</b>입니다.</p>
        <ul><li>가중치 $\\mathbf w$를 아무리 바꿔도 예측은 $\\operatorname{span}\\{\\mathbf x_1, \\mathbf x_2, \\dots\\}$ 밖으로 나가지 못합니다.</li>
        <li>정답 $\\mathbf y$가 span 밖에 있으면 오차가 생기고, 그 오차를 가장 작게 만드는 것이 <b>최소제곱법</b>입니다(LA3에서 그림으로 봅니다).</li>
        <li>두 특성이 서로의 배수라면(예: 키를 cm와 inch로 둘 다 넣은 경우) span이 넓어지지 않습니다. 이것이 <b>다중공선성</b> 문제입니다.</li></ul>` },
    { kind: 'rigor', title: 'span은 항상 부분공간이다',
      html: `<p>$S = \\operatorname{span}\\{\\mathbf v_1, \\dots, \\mathbf v_k\\}$ 에 대해 다음이 성립합니다.</p>
        <ol><li>$\\mathbf 0 = 0\\mathbf v_1 + \\cdots + 0\\mathbf v_k \\in S$</li>
        <li>$\\sum a_i\\mathbf v_i + \\sum b_i\\mathbf v_i = \\sum (a_i + b_i)\\mathbf v_i \\in S$ (덧셈에 닫힘)</li>
        <li>$c\\sum a_i\\mathbf v_i = \\sum (c\\,a_i)\\mathbf v_i \\in S$ (스칼라배에 닫힘)</li></ol>
        <p>따라서 span은 원점을 지나는 "평평한" 집합(점, 직선, 평면, …)이며, 이를 <b>부분공간</b>이라 부릅니다. 원점을 지나지 않는 직선은 부분공간이 아닙니다.</p>` },
  ],
  practice: { count: 6, generators },
};
