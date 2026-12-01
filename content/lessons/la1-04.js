// LA1 벡터와 공간 · 레슨 4: 내적은 그림자이자 유사도다
// 카드형(2026-12-01): 숫자로 먼저(성분 곱의 합) → 그림자 → 두 정의가 같은 이유(유도) → 코사인 유사도 → 정사영 → 직교.
// 범위: 내적, 각도, 코사인 유사도, 정사영, 직교까지. 외적은 la1-05에서 다룬다.
import { createPlane, PALETTE as C, dot, norm, fmt } from '../../js/viz/plane2d.js';
import { P as PAL } from '../../js/viz/palette.js';
import { randInt, nonzero, pick, shuffle, vecCheck } from '../../js/practice/engine.js';
import { vec, sym } from '../../js/core/tex.js';
import { terms } from '../../js/core/term.js';

const term = terms();
const c = (col, s) => `<span style="color:${col}">${s}</span>`; // 그림 속 색과 같은 색으로 글자 칠하기
const U = sym(C.u, 'u'), V = sym(C.v, 'v');

// ---------- 숫자로 먼저: u = (3, 1)에 여러 v를 내적 ----------
const U0 = [3, 1];
const VS = [[3, 1], [1, 3], [-1, 3], [-3, -1], [6, 2]];
const angle = (a, b) => Math.acos(Math.max(-1, Math.min(1, dot(a, b) / (norm(a) * norm(b))))) * 180 / Math.PI;
const dotTable = `<table class="numtab">
  <tr><th>$\\mathbf v$</th>${VS.map(v => `<td>$(${v[0]}, ${v[1]})$</td>`).join('')}</tr>
  <tr><th>$3v_1 + 1v_2$</th>${VS.map(v => `<td>${3 * v[0]} + ${v[1] < 0 ? `(${v[1]})` : v[1]} = <b>${dot(U0, v)}</b></td>`).join('')}</tr>
  <tr><th>사이각 $\\theta$</th>${VS.map(v => `<td>${fmt(angle(U0, v), 1)}°</td>`).join('')}</tr></table>`;

// v를 u 위로 정사영한 그림자, 각도, 내적 값
function dotDraw(g, s) {
  const { u, v } = s.vectors;
  const uu = [u.x, u.y], vv = [v.x, v.y], nu = norm(uu), nv = norm(vv);
  if (!nu || !nv) return '영벡터와의 내적은 0입니다.';
  const R = g.range * 3, e = [uu[0] / nu, uu[1] / nu];
  g.line(-R * e[0], -R * e[1], R * e[0], R * e[1], PAL.gray, 1, [4, 4]);
  const p = dot(uu, vv) / nu; // 부호 있는 그림자 길이
  const P = [p * e[0], p * e[1]];
  g.line(vv[0], vv[1], P[0], P[1], C.proj, 1.5, [5, 4]);
  g.arrow(0, 0, P[0], P[1], C.proj, '', 5);
  // 각도 호
  const a0 = Math.atan2(uu[1], uu[0]), a1 = Math.atan2(vv[1], vv[0]);
  let da = a1 - a0; while (da > Math.PI) da -= 2 * Math.PI; while (da < -Math.PI) da += 2 * Math.PI;
  const ctx = g.ctx, k = ctx.canvas.width / (2 * g.range), cx = g.range * k;
  ctx.strokeStyle = PAL.ink; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(cx, cx, 0.7 * k, -a0, -(a0 + da), da > 0); ctx.stroke();
  const d = dot(uu, vv), cos = d / (nu * nv), th = Math.acos(Math.max(-1, Math.min(1, cos))) * 180 / Math.PI;
  const mood = Math.abs(d) < 1e-9 ? '직각: 서로 무관(직교)' : d > 0 ? '예각: 비슷한 방향' : '둔각: 반대 방향';
  return `u·v = ${fmt(u.x)}×${fmt(v.x)} + ${fmt(u.y)}×${fmt(v.y)} = <b>${fmt(d)}</b><br>
    |u||v|cos θ = ${fmt(nu)} × ${fmt(nv)} × ${fmt(cos, 3)} = ${fmt(nu * nv * cos)}<br>
    θ = ${fmt(th, 1)}° (${mood})<br>
    ${c(C.proj, `<b>v의 그림자 길이 = ${fmt(p)}</b>`)}<br>코사인 유사도 = <b>${fmt(cos, 3)}</b>`;
}
// 움직이지 않는 그림: 처음 보는 사람에게 한 장면만 보여 줄 때
const still = (u, v, size = 360) => el => createPlane(el, { size, range: 5, vectors: [
  { id: 'u', x: u[0], y: u[1], color: C.u, label: 'u' }, { id: 'v', x: v[0], y: v[1], color: C.v, label: 'v' }], draw: dotDraw });

// 코사인 유사도: v의 길이만 k배로 바꿔 본다
function scaleDraw(g, s) {
  const uu = [s.vectors.u.x, s.vectors.u.y], v0 = [1, 2], kv = [s.k * v0[0], s.k * v0[1]];
  g.line(-12, -24, 12, 24, PAL.gray, 1, [4, 4]); // v 방향 직선
  g.arrow(0, 0, kv[0], kv[1], C.v, 'kv');
  const d = dot(uu, kv), nk = norm(kv);
  if (nk < 1e-9) return `k = 0: 영벡터라 각도와 코사인 유사도가 정의되지 않습니다.`;
  return `k = ${fmt(s.k, 1)}<br>내적 u·(kv) = <b>${fmt(d)}</b><br>
    코사인 유사도 = ${fmt(d)} ÷ (${fmt(norm(uu))} × ${fmt(nk)}) = <b>${fmt(d / (norm(uu) * nk), 3)}</b>`;
}

// ---------- 연습 문제 ----------
const PY = [[3, 4], [4, 3], [0, 5], [5, 0], [-3, 4], [4, -3], [-4, -3], [3, -4]]; // 길이 5인 정수 벡터
const WHY = [ // "왜?"를 묻는 개념 문제: [질문, 정답, 오답들, 해설]
  ['내적의 부호만 보고도 두 벡터 사이 각이 예각인지 둔각인지 알 수 있는 이유는?',
    '$\\mathbf u\\cdot\\mathbf v = \\lVert\\mathbf u\\rVert\\lVert\\mathbf v\\rVert\\cos\\theta$ 에서 길이는 항상 양수라, 부호는 $\\cos\\theta$ 가 정하기 때문',
    ['성분이 모두 양수이면 언제나 예각이기 때문', '내적이 클수록 각이 크기 때문', '내적의 부호는 첫 성분의 부호와 같기 때문'],
    '길이 $\\lVert\\mathbf u\\rVert$, $\\lVert\\mathbf v\\rVert$ 는 음수가 될 수 없습니다. 그래서 내적의 부호는 $\\cos\\theta$ 의 부호와 같고, $\\cos\\theta$ 는 $\\theta \\lt 90^\\circ$ 이면 양수, $90^\\circ$ 이면 0, 그보다 크면 음수입니다.'],
  ['문서 검색에서 내적 대신 코사인 유사도를 자주 쓰는 이유는?',
    '내적은 벡터의 길이에도 비례해 커지므로, 길이 효과를 나눠 없애고 방향만 비교하려고',
    ['코사인 유사도가 계산이 더 빠르기 때문', '내적은 음수가 나올 수 없기 때문', '코사인 유사도는 항상 0보다 크기 때문'],
    '$\\mathbf v$ 를 2배로 늘이면 내적도 2배가 되지만 방향은 그대로입니다. 긴 문서가 단지 길다는 이유로 높은 점수를 받지 않도록 $\\lVert\\mathbf u\\rVert\\lVert\\mathbf v\\rVert$ 로 나눠 $[-1, 1]$ 범위의 방향 점수로 만듭니다.'],
  ['$\\mathbf u\\cdot\\mathbf v = 0$ 이면 두 벡터가 수직이라고 할 수 있는 이유는? (둘 다 영벡터가 아닐 때)',
    '길이가 0이 아니므로 $\\cos\\theta = 0$ 이어야 하고, 그런 각은 $90^\\circ$ 뿐이기 때문',
    ['성분끼리 곱한 값이 모두 0이기 때문', '두 벡터의 길이가 같기 때문', '한 벡터가 다른 벡터의 배수이기 때문'],
    '$\\lVert\\mathbf u\\rVert\\lVert\\mathbf v\\rVert\\cos\\theta = 0$ 에서 길이가 모두 0이 아니면 $\\cos\\theta = 0$ 입니다. $0^\\circ \\le \\theta \\le 180^\\circ$ 에서 이런 각은 $90^\\circ$ 하나입니다. 성분별 곱이 각각 0일 필요는 없습니다. 예: $(1, 2)\\cdot(2, -1) = 2 - 2 = 0$.'],
  ['정사영 공식 $\\operatorname{proj}_{\\mathbf u}\\mathbf v = \\dfrac{\\mathbf u\\cdot\\mathbf v}{\\mathbf u\\cdot\\mathbf u}\\mathbf u$ 에서 $\\mathbf u\\cdot\\mathbf u$ 로 나누는 이유는?',
    '그림자 길이 $\\frac{\\mathbf u\\cdot\\mathbf v}{\\lVert\\mathbf u\\rVert}$ 에 단위벡터 $\\frac{\\mathbf u}{\\lVert\\mathbf u\\rVert}$ 를 곱하면 $\\lVert\\mathbf u\\rVert$ 로 두 번 나누게 되기 때문',
    ['$\\mathbf u\\cdot\\mathbf u$ 가 항상 1이기 때문', '결과를 $\\mathbf v$ 와 같은 길이로 만들기 위해', '내적의 부호를 없애기 위해'],
    '그림자 벡터 = (부호 있는 그림자 길이) × ($\\mathbf u$ 방향 단위벡터) $= \\frac{\\mathbf u\\cdot\\mathbf v}{\\lVert\\mathbf u\\rVert}\\cdot\\frac{\\mathbf u}{\\lVert\\mathbf u\\rVert}$. 분모의 $\\lVert\\mathbf u\\rVert^2$ 이 바로 $\\mathbf u\\cdot\\mathbf u$ 입니다. 이렇게 쓰면 제곱근 계산이 필요 없습니다.'],
];

const generators = [
  rng => { // 내적 계산
    const u = [nonzero(rng), nonzero(rng)], v = [nonzero(rng), nonzero(rng)], d = dot(u, v);
    return {
      kind: 'numeric', answer: d, expected: String(d),
      prompt: `$${vec(...u)} \\cdot ${vec(...v)}$ 는?`,
      hints: ['같은 자리끼리 곱해서 모두 더합니다.', `$(${u[0]})(${v[0]}) + (${u[1]})(${v[1]})$`],
      solution: `$${u[0] * v[0]} + ${u[1] * v[1] < 0 ? `(${u[1] * v[1]})` : u[1] * v[1]} = ${d}$`,
    };
  },
  rng => { // 각의 종류
    const u = [nonzero(rng), nonzero(rng)];
    const kind = pick(rng, [0, 1, 2]);
    let v;
    if (kind === 1) { const k = pick(rng, [1, -1, 2]); v = [-k * u[1], k * u[0]]; }
    else do v = [nonzero(rng), nonzero(rng)]; while (Math.sign(dot(u, v)) !== (kind === 0 ? 1 : -1));
    const choices = ['예각 (0° < θ < 90°)', '직각 (θ = 90°)', '둔각 (90° < θ < 180°)'];
    return {
      kind: 'choice', choices, answer: String(kind), expected: String(kind),
      prompt: `$\\mathbf u = ${vec(...u)}$ 와 $\\mathbf v = ${vec(...v)}$ 사이의 각은?`,
      hints: ['각을 직접 구할 필요 없이 내적의 <b>부호</b>만 보면 됩니다.', `$\\mathbf u\\cdot\\mathbf v = ${dot(u, v)}$`],
      solution: `$\\mathbf u\\cdot\\mathbf v = ${dot(u, v)}$ ${dot(u, v) > 0 ? '> 0 → 예각' : dot(u, v) < 0 ? '< 0 → 둔각' : '= 0 → 직각(직교)'}. $\\cos\\theta$의 부호가 내적의 부호와 같기 때문입니다.`,
    };
  },
  rng => { // 그림자(스칼라 사영) 길이
    const [a, b] = pick(rng, [[3, 4], [4, 3], [0, 2], [2, 0], [6, 8], [5, 12]]);
    const u = [a, b], nu = norm(u), v = [randInt(rng, -4, 5), randInt(rng, -4, 5)];
    const p = dot(u, v) / nu;
    return {
      kind: 'numeric', answer: p, tol: 0.011, expected: p.toFixed(2),
      prompt: `$\\mathbf v = ${vec(...v)}$ 가 $\\mathbf u = ${vec(...u)}$ 방향으로 드리우는 그림자의 (부호 있는) 길이 $\\dfrac{\\mathbf u\\cdot\\mathbf v}{\\lVert\\mathbf u\\rVert}$ 는? <span class="muted">(소수 둘째 자리까지)</span>`,
      hints: [`$\\lVert\\mathbf u\\rVert = ${nu}$`, `$\\mathbf u\\cdot\\mathbf v = ${dot(u, v)}$`],
      solution: `$${dot(u, v)} / ${nu} = ${fmt(p)}$`,
    };
  },
  rng => { // 그림 조작: 직교하게 만들기
    const u = pick(rng, [[2, 1], [1, 2], [3, 1], [1, -2], [2, -1]]);
    return {
      kind: 'manipulate',
      prompt: `벡터 ${V}의 끝점을 끌어서 ${U}와 <b>직교</b>하게 만드세요. ($\\mathbf u\\cdot\\mathbf v = 0$, $\\mathbf v \\ne \\mathbf 0$)`,
      mount: el => createPlane(el, { size: 340, range: 5, snap: 0.5, vectors: [{ id: 'u', x: u[0], y: u[1], color: C.u, label: 'u' }, { id: 'v', x: 2, y: 2, color: C.v, label: 'v', draggable: true }],
        draw: (g, s) => `u·v = <b>${fmt(dot(u, [s.vectors.v.x, s.vectors.v.y]))}</b>` }),
      check: api => { const v = api.get().v; return norm(v) > 0 && Math.abs(dot(u, v)) < 1e-9; },
      expected: { get: () => ({ v: [-u[1], u[0]] }) },
      hints: ['아래에 표시되는 내적 값이 0이 되는 곳을 찾으세요.', `$(a, b)$ 에 직교하는 벡터의 예: $(-b, a)$`],
      solution: `예: $\\mathbf v = ${vec(-u[1], u[0])}$ → $${u[0]}\\cdot(${-u[1]}) + (${u[1]})\\cdot ${u[0]} = 0$`,
    };
  },
  rng => { // 여러 단계: 코사인 유사도 (길이 5인 정수 벡터끼리라 계산이 깔끔하다)
    let u, v;
    do { u = pick(rng, PY); v = pick(rng, PY).map(x => x * pick(rng, [1, 2])); } while (u[0] === v[0] && u[1] === v[1]);
    const d = dot(u, v), nu = norm(u), nv = norm(v), cs = d / (nu * nv);
    return {
      kind: 'numeric', answer: cs, tol: 0.006, expected: cs.toFixed(3),
      prompt: `$\\mathbf u = ${vec(...u)}$, $\\mathbf v = ${vec(...v)}$ 의 코사인 유사도 $\\cos\\theta$ 는? <span class="muted">(소수 셋째 자리까지, 분수도 가능)</span>`,
      check: s => { const t = String(s).trim(); const x = t.includes('/') ? t.split('/').reduce((a, b) => +a / +b) : parseFloat(t); return Math.abs(x - cs) <= 0.006; },
      hints: [
        `1단계: 내적. $\\mathbf u\\cdot\\mathbf v = (${u[0]})(${v[0]}) + (${u[1]})(${v[1]}) = ${d}$`,
        `2단계: 길이. $\\lVert\\mathbf u\\rVert = ${nu}$, $\\lVert\\mathbf v\\rVert = ${nv}$`,
        `3단계: 나누기. $\\cos\\theta = \\dfrac{${d}}{${nu}\\times${nv}}$`,
      ],
      solution: `$\\cos\\theta = \\dfrac{${d}}{${nu * nv}} = ${fmt(cs, 3)}$. ${cs > 0 ? '양수이므로 비슷한 방향입니다.' : cs < 0 ? '음수이므로 반대쪽을 향합니다.' : '0이므로 직교합니다.'}`,
    };
  },
  rng => { // "왜?" 개념 문제: 보기 순서를 섞고 정답 위치를 계산한다
    const [prompt, right, wrongs, why] = pick(rng, WHY);
    const choices = shuffle(rng, [right, ...wrongs]);
    const k = String(choices.indexOf(right));
    return { kind: 'choice', choices, answer: k, expected: k, prompt, hints: ['$\\mathbf u\\cdot\\mathbf v = \\lVert\\mathbf u\\rVert\\lVert\\mathbf v\\rVert\\cos\\theta$ 에서 각 부분이 무엇을 뜻하는지 떠올리세요.'], solution: why };
  },
];

export default {
  id: 'la1-04',
  title: '내적: 그림자와 유사도',
  skill: 'la1.dot',
  cards: [
    { tag: '생각해 보기', title: '닮은 정도를 숫자 하나로',
      html: `<p>평면에 두 화살표 ${U}와 ${V}가 있습니다. ${V}를 ${U} 주위로 한 바퀴 빙 돌린다고 상상해 보세요.</p>
        <p>두 화살표가 "얼마나 같은 쪽을 향하는지"를 숫자 하나로 나타내고 싶습니다. 그런 숫자가 있다면 언제 가장 크고, 언제 0이고, 언제 음수가 되어야 자연스러울까요? 답을 정해 둔 뒤 다음 카드로 넘어가세요.</p>` },

    { tag: '왜 필요한가', title: '방향을 비교하는 도구가 필요하다',
      html: `<p>앞 레슨까지 벡터로 할 수 있었던 일은 더하기, 늘이기, 길이 재기였습니다. 그런데 "두 벡터가 서로 비슷한가?"라는 질문에는 아직 답할 수 없습니다. 길이가 같아도 방향은 정반대일 수 있기 때문입니다.</p>
        <p>이 질문은 생각보다 자주 나옵니다. 두 문서가 비슷한 내용인지, 두 사용자의 취향이 비슷한지, 힘이 이동 방향으로 얼마나 작용하는지 모두 "방향이 얼마나 겹치나"를 묻습니다.</p>
        <p>이 레슨의 주인공 ${term('내적', 'dot product')}은 그 겹치는 정도를 숫자 하나로 줍니다. 놀랍게도 계산은 성분끼리 곱해 더하기만 하면 됩니다.</p>` },

    { tag: '숫자로 먼저', title: '성분끼리 곱해서 더하기',
      html: `<p>두 벡터의 내적 $\\mathbf u\\cdot\\mathbf v$ 는 같은 자리의 성분끼리 곱한 뒤 모두 더한 값입니다. $\\mathbf u = (3, 1)$ 로 고정하고 $\\mathbf v$ 를 바꿔 가며 계산해 보았습니다. 아래 줄은 두 벡터 사이의 각입니다.</p>
        ${dotTable}
        <p>같은 방향 $(3, 1)$ 에서 10으로 크고, 각이 커질수록 6, 0으로 줄고, 정반대 $(-3, -1)$ 에서 −10이 됩니다. 처음 질문에서 기대한 "닮은 정도"와 똑같이 움직입니다. 마지막 열의 $(6, 2)$ 는 방향은 $(3, 1)$ 과 같지만 길이가 두 배라 내적도 두 배인 20입니다.</p>`,
      check: { kind: 'numeric', answer: -5, expected: '-5',
        prompt: '$\\mathbf u = (3, 1)$, $\\mathbf v = (-2, 1)$ 일 때 $\\mathbf u\\cdot\\mathbf v$ 는?',
        hint: '$3\\times(-2) + 1\\times1$ 을 계산하세요.',
        why: '$3\\cdot(-2) + 1\\cdot1 = -6 + 1 = -5$. 음수이므로 두 벡터는 $90^\\circ$ 보다 크게 벌어져 있습니다.' } },

    { tag: '숫자로 먼저', title: '내적은 그림자 길이에서 나온다',
      html: `<p>표의 숫자가 왜 각도를 따라 움직이는지 그림으로 보겠습니다. ${V}의 끝에서 ${U}가 놓인 직선으로 수선을 내리면, ${V}가 ${U} 방향으로 드리우는 ${c(C.proj, '그림자')}가 생깁니다.</p>
        <p>$\\mathbf u = (3, 1)$, $\\mathbf v = (1, 3)$ 이면 그림자 길이는 약 1.90, $\\lVert\\mathbf u\\rVert$ 는 약 3.16입니다. 둘을 곱하면 $1.897 \\times 3.162 \\approx 6$, 표의 내적과 같습니다. 내적은 <b>"한 벡터의 그림자 길이 × 다른 벡터의 길이"</b>입니다.</p>`,
      mount: still([3, 1], [1, 3]) },

    { tag: '직접 해 보기', title: '그림자를 늘이고 줄이기',
      html: `<p>${U}와 ${V}의 끝점을 끌어 보세요. ${c(C.proj, '보라색 화살표')}가 그림자이고, 그림 아래에 내적과 각도가 함께 나옵니다.</p>
        <p>세 가지를 확인해 보세요. 그림자가 사라지는 각도는 몇 도인가요? ${V}가 ${U}의 반대쪽으로 넘어가면 그림자는 어느 쪽을 향하나요? ${V}의 방향은 그대로 두고 길이만 늘이면 내적과 코사인 유사도는 각각 어떻게 되나요?</p>`,
      mount: el => createPlane(el, { snap: 0.25, vectors: [{ id: 'u', x: 3, y: 1, color: C.u, label: 'u', draggable: true }, { id: 'v', x: 1, y: 3, color: C.v, label: 'v', draggable: true }], draw: dotDraw }) },

    { tag: '일반화', title: '두 얼굴의 정의',
      html: `<p>내적에는 계산하는 얼굴과 그림으로 보는 얼굴이 있습니다. 둘이 같은 값이라는 것이 이 레슨의 핵심입니다.</p>
        <p class="big-idea">$$\\mathbf u\\cdot\\mathbf v = u_1v_1 + u_2v_2 + \\cdots + u_nv_n = \\lVert\\mathbf u\\rVert\\,\\lVert\\mathbf v\\rVert\\cos\\theta$$</p>
        <p>"다음 단계"를 눌러 기호를 하나씩 읽어 봅시다.</p>`,
      steps: [
        '$u_1v_1 + \\cdots + u_nv_n$: 성분끼리 곱해 더한 값. 표에서 한 계산입니다. 벡터가 몇 차원이든 똑같이 계산할 수 있습니다.',
        '$\\lVert\\mathbf u\\rVert$, $\\lVert\\mathbf v\\rVert$: 두 화살표의 길이. 언제나 0 이상입니다.',
        '$\\theta$: 두 화살표 사이의 각. $0^\\circ$ 부터 $180^\\circ$ 사이로 잽니다.',
        `$\\lVert\\mathbf v\\rVert\\cos\\theta$: ${V}가 ${U} 방향으로 드리우는 ${c(C.proj, '그림자')}의 부호 있는 길이. 예각이면 양수, 둔각이면 음수(${U}의 반대쪽)입니다.`,
        `그러니 오른쪽 식은 "그림자 길이 × $\\lVert\\mathbf u\\rVert$" 입니다. 역할을 바꿔 ${U}의 그림자를 ${V} 위에 내려도 값은 같습니다($\\mathbf u\\cdot\\mathbf v = \\mathbf v\\cdot\\mathbf u$).`,
      ] },

    { tag: '유도', title: '왜 두 정의가 같을까',
      html: `<p>성분 곱의 합이 어떻게 각도의 코사인을 알까요? 두 벡터와 그 차이 $\\mathbf u - \\mathbf v$ 가 만드는 삼각형에 코사인 법칙을 쓰면 보입니다. 한 단계씩 펼쳐 보세요.</p>`,
      steps: [
        `<b>1단계.</b> 원점, ${U}의 끝, ${V}의 끝을 잇는 삼각형을 생각합니다. 두 변의 길이는 $\\lVert\\mathbf u\\rVert$, $\\lVert\\mathbf v\\rVert$, 그 사이 각은 $\\theta$, 마주 보는 변은 $\\mathbf u - \\mathbf v$ 입니다.`,
        '<b>2단계.</b> 코사인 법칙: $$\\lVert\\mathbf u - \\mathbf v\\rVert^2 = \\lVert\\mathbf u\\rVert^2 + \\lVert\\mathbf v\\rVert^2 - 2\\lVert\\mathbf u\\rVert\\lVert\\mathbf v\\rVert\\cos\\theta.$$',
        '<b>3단계.</b> 같은 좌변을 성분으로 직접 전개합니다(2차원으로 씁니다): $$(u_1 - v_1)^2 + (u_2 - v_2)^2 = (u_1^2 + u_2^2) + (v_1^2 + v_2^2) - 2(u_1v_1 + u_2v_2).$$',
        '<b>4단계.</b> 두 식을 비교하면 $\\lVert\\mathbf u\\rVert^2 + \\lVert\\mathbf v\\rVert^2$ 부분이 양쪽에 똑같이 있어 지워지고, 남는 것은 $$u_1v_1 + u_2v_2 = \\lVert\\mathbf u\\rVert\\lVert\\mathbf v\\rVert\\cos\\theta.$$',
        '<b>정리.</b> 성분 곱의 합은 우연히 각도를 따라 움직인 것이 아니라 코사인 법칙을 성분으로 다시 쓴 것입니다. $n$차원에서도 전개가 똑같으므로, 그림을 그릴 수 없는 고차원에서는 거꾸로 이 식으로 "각도"를 정의합니다.',
      ] },

    { tag: '일반화', title: '부호가 각도를 알려 준다',
      html: `<p>길이 $\\lVert\\mathbf u\\rVert$, $\\lVert\\mathbf v\\rVert$ 는 음수가 될 수 없으므로 내적의 부호는 $\\cos\\theta$ 의 부호와 같습니다. 그래서 각도를 계산하지 않고도 내적의 부호만으로 관계를 알 수 있습니다.</p>
        <p>양수면 $\\theta \\lt 90^\\circ$ (예각, 비슷한 쪽), 0이면 $\\theta = 90^\\circ$, 음수면 $\\theta \\gt 90^\\circ$ (둔각, 반대쪽)입니다. 내적이 0인 두 벡터를 ${term('직교', 'orthogonal')}한다고 합니다. 직교는 "수직"을 고차원까지 넓힌 말입니다.</p>`,
      check: { kind: 'choice', answer: 2, expected: '2',
        choices: ['예각', '직각', '둔각', '알 수 없다'],
        prompt: '$\\mathbf u = (2, -1, 3)$, $\\mathbf v = (1, 4, -1)$ 사이의 각은?',
        hint: '3차원이어도 성분끼리 곱해 더하면 됩니다. 부호만 보세요.',
        why: '$2\\cdot1 + (-1)\\cdot4 + 3\\cdot(-1) = 2 - 4 - 3 = -5 \\lt 0$ 이므로 둔각입니다. 3차원 그림을 그리지 않아도 부호 하나로 판단할 수 있습니다.' } },

    { tag: '일반화', title: '길이를 나눠 없애면 코사인 유사도',
      html: `<p>내적은 길이에도 비례합니다. 표의 $(6, 2)$ 처럼 방향은 같아도 길이가 두 배면 내적도 두 배입니다. 방향만 비교하고 싶다면 두 길이로 나눠 주면 됩니다. 이것이 ${term('코사인 유사도', 'cosine similarity')}입니다.</p>
        <p>$$\\cos\\theta = \\frac{\\mathbf u\\cdot\\mathbf v}{\\lVert\\mathbf u\\rVert\\lVert\\mathbf v\\rVert}, \\qquad -1 \\le \\cos\\theta \\le 1$$</p>
        <p>슬라이더로 ${c(C.v, '$k\\mathbf v$')}의 길이를 바꿔 보세요. 내적은 $k$ 에 비례해 커지지만 코사인 유사도는 $k \\gt 0$ 인 한 그대로입니다. $k$ 가 음수가 되어 방향이 뒤집히는 순간에만 부호가 바뀝니다.</p>`,
      mount: el => createPlane(el, { size: 380, range: 5, vectors: [{ id: 'u', x: 3, y: 1, color: C.u, label: 'u' }],
        state: { k: 1 }, controls: '<label class="row">k <input type="range" min="-2" max="2" step="0.1" data-s="k"></label>', draw: scaleDraw }),
      check: { kind: 'numeric', answer: 0.707, tol: 0.005, expected: '0.707',
        prompt: '$\\mathbf u = (1, 0)$, $\\mathbf v = (1, 1)$ 의 코사인 유사도는? (소수 셋째 자리까지)',
        hint: '내적은 1, 길이는 $1$ 과 $\\sqrt2$ 입니다.',
        why: '$\\dfrac{1}{1\\cdot\\sqrt2} = \\dfrac{1}{\\sqrt2} \\approx 0.707$. 이는 $\\cos 45^\\circ$ 이고, 실제로 $(1, 1)$ 은 $x$축과 $45^\\circ$ 를 이룹니다.' } },

    { tag: '일반화', title: '그림자를 벡터로: 정사영',
      html: `<p>그림자의 길이뿐 아니라 그림자 화살표 자체가 필요할 때가 있습니다. ${V}를 ${U} 방향 성분만 남기고 잘라 낸 벡터를 ${term('정사영', 'projection')}이라고 합니다.</p>
        <p>만드는 법은 "부호 있는 그림자 길이 × ${U} 방향 단위벡터"입니다. 그림자 길이는 $\\frac{\\mathbf u\\cdot\\mathbf v}{\\lVert\\mathbf u\\rVert}$, 단위벡터는 $\\frac{\\mathbf u}{\\lVert\\mathbf u\\rVert}$ 이므로 둘을 곱하면 분모에 $\\lVert\\mathbf u\\rVert^2 = \\mathbf u\\cdot\\mathbf u$ 가 생깁니다.</p>
        <p>$$\\operatorname{proj}_{\\mathbf u}\\mathbf v = \\frac{\\mathbf u\\cdot\\mathbf v}{\\mathbf u\\cdot\\mathbf u}\\,\\mathbf u$$</p>
        <p>위 그림은 $\\mathbf u = (1, 2)$, $\\mathbf v = (4, 3)$ 입니다. ${c(C.proj, '그림자 화살표')}의 끝이 어디인지 보고 질문에 답해 보세요.</p>`,
      mount: still([1, 2], [4, 3]),
      check: { kind: 'numeric', answer: '2, 4', expected: '2, 4', check: vecCheck([2, 4]),
        prompt: '$\\mathbf u = (1, 2)$, $\\mathbf v = (4, 3)$ 일 때 $\\operatorname{proj}_{\\mathbf u}\\mathbf v$ 는? <span class="muted">(예: <code>3, -1</code>)</span>',
        hint: '$\\mathbf u\\cdot\\mathbf v = 4 + 6$, $\\mathbf u\\cdot\\mathbf u = 1 + 4$ 입니다.',
        why: '$\\dfrac{10}{5}(1, 2) = 2(1, 2) = (2, 4)$. 확인: 남은 부분 $\\mathbf v - (2, 4) = (2, -1)$ 은 $\\mathbf u$ 와 내적이 $2 - 2 = 0$ 이라 정확히 수직입니다. 그림의 점선이 바로 이 부분입니다.' } },

    { tag: '일반화', title: '직교하는 벡터 만들기',
      html: `<p>2차원에서 $(a, b)$ 에 직교하는 벡터는 손쉽게 만들 수 있습니다. 성분 순서를 바꾸고 한쪽 부호를 뒤집은 $(-b, a)$ 입니다. 내적이 $a(-b) + b \\cdot a = 0$ 이기 때문입니다. 그림으로는 $90^\\circ$ 회전입니다.</p>
        <p>위 그림의 ${U} $= (3, 1)$ 과 ${V} $= (-1, 3)$ 이 그 예입니다. ${V}의 그림자 길이가 0이라 ${c(C.proj, '그림자')}가 보이지 않습니다. 직교한다는 것은 "서로의 방향으로 조금도 기여하지 않는다"는 뜻이고, 그래서 직교하는 방향들은 서로 간섭 없이 독립적으로 정보를 담습니다.</p>`,
      mount: still([3, 1], [-1, 3]) },

    { tag: '흔한 오해', title: '내적의 결과에 대한 오해',
      html: `<div class="note warn"><b>오해 1. "내적의 결과는 벡터다"</b>
          벡터 두 개를 넣으면 <b>숫자 하나</b>가 나옵니다. 그래서 스칼라곱(scalar product)이라고도 부릅니다. 벡터가 나오는 것은 정사영처럼 그 숫자를 다시 벡터에 곱했을 때입니다. 벡터가 나오는 다른 곱(외적)은 다음 레슨에서 다룹니다.</div>
        <div class="note warn"><b>오해 2. "내적이 크면 두 벡터가 비슷하다"</b>
          내적은 길이에도 비례합니다. $(1, 0)\\cdot(100, 100) = 100$ 은 $(1, 0)\\cdot(1, 0) = 1$ 보다 크지만, 앞쪽은 $45^\\circ$ 벌어져 있고 뒤쪽은 완전히 같은 방향입니다. 방향의 닮음을 보려면 코사인 유사도를 씁니다.</div>` },

    { tag: '흔한 오해', title: '직교와 그림자에 대한 오해',
      html: `<div class="note warn"><b>오해 3. "내적이 0이면 성분끼리 곱한 값이 각각 0이다"</b>
          더해서 0이면 됩니다. $(1, 2)\\cdot(2, -1) = 2 - 2 = 0$ 은 각 곱이 0이 아니지만 직교합니다.</div>
        <div class="note warn"><b>오해 4. "그림자 길이는 항상 양수다"</b>
          둔각이면 그림자가 ${U}의 반대쪽에 생기고, 그 길이를 음수로 셉니다. 그래서 $\\frac{\\mathbf u\\cdot\\mathbf v}{\\lVert\\mathbf u\\rVert}$ 를 "부호 있는" 그림자 길이라고 부릅니다. 탐험 카드에서 ${V}를 반대편으로 넘겨 보면 ${c(C.proj, '그림자')}가 뒤집힙니다.</div>` },

    { tag: '풀이 예제', title: '두 벡터 사이의 각 구하기',
      html: '<p>문제: $\\mathbf u = (1, 2)$, $\\mathbf v = (3, 1)$ 사이의 각을 구하라. 먼저 직접 풀어 본 뒤 한 단계씩 펼쳐 보세요.</p>',
      steps: [
        '내적: $1\\cdot3 + 2\\cdot1 = 5$. 양수이므로 예각임을 먼저 알 수 있습니다.',
        '길이: $\\lVert\\mathbf u\\rVert = \\sqrt{1 + 4} = \\sqrt5$, $\\lVert\\mathbf v\\rVert = \\sqrt{9 + 1} = \\sqrt{10}$.',
        '$\\cos\\theta = \\dfrac{5}{\\sqrt5\\sqrt{10}} = \\dfrac{5}{\\sqrt{50}} = \\dfrac{5}{5\\sqrt2} = \\dfrac{1}{\\sqrt2}$.',
        '$\\cos\\theta = \\frac{1}{\\sqrt2}$ 인 각은 $\\theta = 45^\\circ$ 입니다. 확인: $(1, 2)$ 는 $x$축과 약 $63.4^\\circ$, $(3, 1)$ 은 약 $18.4^\\circ$ 를 이루므로 차이는 $45^\\circ$ 입니다.',
      ] },

    { tag: '풀이 예제', title: '3차원에서 유사도 재기',
      html: '<p>문제: 두 사용자의 영화 장르 점수가 $\\mathbf a = (1, 2, 2)$, $\\mathbf b = (2, 1, 2)$ 이다(액션, 로맨스, SF 순). 두 사람의 취향은 얼마나 비슷한가?</p>',
      steps: [
        '그림은 3차원이지만 계산 규칙은 같습니다. 내적: $1\\cdot2 + 2\\cdot1 + 2\\cdot2 = 2 + 2 + 4 = 8$.',
        '길이: $\\lVert\\mathbf a\\rVert = \\sqrt{1 + 4 + 4} = 3$, $\\lVert\\mathbf b\\rVert = \\sqrt{4 + 1 + 4} = 3$.',
        '코사인 유사도: $\\dfrac{8}{3 \\times 3} = \\dfrac89 \\approx 0.889$. 1에 가까우므로 취향이 꽤 비슷합니다(각으로는 약 $27^\\circ$).',
        '만약 $\\mathbf b$ 의 점수가 모두 두 배 $(4, 2, 4)$ 였다면 내적은 16으로 늘지만 코사인 유사도는 여전히 $\\frac{16}{3 \\times 6} = \\frac89$ 입니다. 점수를 후하게 주는 사람이라도 취향의 방향은 같다고 판단합니다.',
      ] },

    { tag: 'AI 연결', title: '검색, 추천, 어텐션은 모두 내적',
      html: `<p><b>임베딩 검색(RAG).</b> 질문과 문서를 각각 수백~수천 차원의 벡터로 바꾼 뒤, 질문 벡터와 코사인 유사도가 가장 큰 문서를 찾아 언어 모델에 넘겨 줍니다. 마지막 풀이 예제의 계산을 차원만 늘린 것입니다.</p>
        <p><b>어텐션.</b> Transformer는 각 단어의 쿼리 $\\mathbf q$ 와 다른 단어들의 키 $\\mathbf k_i$ 의 내적 $\\mathbf q\\cdot\\mathbf k_i / \\sqrt d$ 로 "어디에 주목할지" 점수를 매기고, softmax로 이 점수를 가중치로 바꿉니다. 방향이 잘 맞는 단어일수록 큰 가중치를 받습니다.</p>
        <p><b>뉴런 하나.</b> 뉴런의 계산 $\\mathbf w\\cdot\\mathbf x + b$ 는 입력 $\\mathbf x$ 가 가중치 방향 $\\mathbf w$ 로 얼마나 그림자를 드리우는지 잽니다. 신경망은 결국 수많은 내적을 쌓아 만든 계산입니다.</p>` },
  ],
  extras: [
    { kind: 'code', title: '코사인 유사도와 어텐션 점수 직접 계산',
      html: '<p>단어 임베딩을 흉내 낸 작은 벡터로 유사도와 어텐션 가중치를 계산합니다. 숫자를 바꿔 실험해 보세요.</p>',
      code: `import numpy as np

emb = {                       # 가상의 3차원 임베딩: [동물성, 크기, 귀여움]
    "고양이": np.array([0.9, 0.2, 0.9]),
    "강아지": np.array([0.9, 0.4, 0.8]),
    "호랑이": np.array([0.9, 0.8, 0.3]),
    "자동차": np.array([0.0, 0.7, 0.1]),
}

def cos(a, b):
    return a @ b / (np.linalg.norm(a) * np.linalg.norm(b))

q = emb["고양이"]
for w, v in emb.items():
    print(f"cos(고양이, {w}) = {cos(q, v):.3f}")

# 어텐션: 쿼리와 키의 내적 → softmax
K = np.stack(list(emb.values()))
scores = K @ q / np.sqrt(len(q))
weights = np.exp(scores) / np.exp(scores).sum()
print("어텐션 가중치:", dict(zip(emb, weights.round(3))))` },
    { kind: 'rigor', title: '코시-슈바르츠 부등식',
      html: `<p><b>코시-슈바르츠.</b> $|\\mathbf u\\cdot\\mathbf v| \\le \\lVert\\mathbf u\\rVert\\lVert\\mathbf v\\rVert$. 증명: $\\mathbf v = \\mathbf 0$ 이면 양변이 0이므로 $\\mathbf v \\ne \\mathbf 0$ 이라 하자. 모든 $t$에 대해 $0 \\le \\lVert\\mathbf u - t\\mathbf v\\rVert^2 = \\lVert\\mathbf u\\rVert^2 - 2t\\,\\mathbf u\\cdot\\mathbf v + t^2\\lVert\\mathbf v\\rVert^2$. 이 $t$에 대한 이차식이 음이 아니므로 판별식 $\\le 0$, 즉 $(\\mathbf u\\cdot\\mathbf v)^2 \\le \\lVert\\mathbf u\\rVert^2\\lVert\\mathbf v\\rVert^2$. ∎</p>
        <p>그래서 $n$차원에서도 $\\cos\\theta = \\frac{\\mathbf u\\cdot\\mathbf v}{\\lVert\\mathbf u\\rVert\\lVert\\mathbf v\\rVert}$ 가 항상 $[-1, 1]$ 안에 있어, 이 식으로 "각도"를 정의할 수 있습니다. 등호는 한 벡터가 다른 벡터의 배수일 때만 성립합니다.</p>
        <p><b>내적의 성질.</b> $\\mathbf u\\cdot\\mathbf v = \\mathbf v\\cdot\\mathbf u$, $\\mathbf u\\cdot(\\mathbf v + \\mathbf w) = \\mathbf u\\cdot\\mathbf v + \\mathbf u\\cdot\\mathbf w$, $(c\\mathbf u)\\cdot\\mathbf v = c(\\mathbf u\\cdot\\mathbf v)$, $\\mathbf u\\cdot\\mathbf u = \\lVert\\mathbf u\\rVert^2 \\ge 0$. 성분 정의에서 바로 확인됩니다.</p>` },
  ],
  practice: { count: 7, generators },
};
