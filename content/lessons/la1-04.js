// LA1 벡터와 공간 · 레슨 4: 내적은 그림자이자 유사도다
import { createPlane, PALETTE as C, dot, norm, fmt } from '../../js/viz/plane2d.js';
import { randInt, nonzero, pick } from '../../js/practice/engine.js';
import { vec, sym } from '../../js/core/tex.js';
import { terms } from '../../js/core/term.js';

const term = terms();
const U = sym(C.u, 'u'), V = sym(C.v, 'v');

// v를 u 위로 정사영한 그림자, 각도, 내적 값
function dotDraw(g, s) {
  const { u, v } = s.vectors;
  const uu = [u.x, u.y], vv = [v.x, v.y], nu = norm(uu), nv = norm(vv);
  if (!nu || !nv) return '영벡터와의 내적은 0입니다.';
  const R = g.range * 3, e = [uu[0] / nu, uu[1] / nu];
  g.line(-R * e[0], -R * e[1], R * e[0], R * e[1], '#cfd5df', 1, [4, 4]);
  const p = dot(uu, vv) / nu; // 부호 있는 그림자 길이
  const P = [p * e[0], p * e[1]];
  g.line(vv[0], vv[1], P[0], P[1], C.proj, 1.5, [5, 4]);
  g.arrow(0, 0, P[0], P[1], C.proj, '', 5);
  // 각도 호
  const a0 = Math.atan2(uu[1], uu[0]), a1 = Math.atan2(vv[1], vv[0]);
  let da = a1 - a0; while (da > Math.PI) da -= 2 * Math.PI; while (da < -Math.PI) da += 2 * Math.PI;
  const ctx = g.ctx, k = ctx.canvas.width / (2 * g.range), cx = g.range * k;
  ctx.strokeStyle = '#1d2433'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(cx, cx, 0.7 * k, -a0, -(a0 + da), da > 0); ctx.stroke();
  const d = dot(uu, vv), cos = d / (nu * nv), th = Math.acos(Math.max(-1, Math.min(1, cos))) * 180 / Math.PI;
  const mood = Math.abs(d) < 1e-9 ? '직각: 서로 무관(직교)' : d > 0 ? '예각: 비슷한 방향' : '둔각: 반대 방향';
  return `u·v = ${fmt(u.x)}×${fmt(v.x)} + ${fmt(u.y)}×${fmt(v.y)} = <b>${fmt(d)}</b><br>
    |u||v|cos θ = ${fmt(nu)} × ${fmt(nv)} × ${fmt(cos, 3)} = ${fmt(nu * nv * cos)}<br>
    θ = ${fmt(th, 1)}° (${mood})<br>
    <b style="color:${C.proj}">v의 그림자 길이 = ${fmt(p)}</b><br>코사인 유사도 = <b>${fmt(cos, 3)}</b>`;
}

const generators = [
  rng => { // 내적 계산
    const u = [nonzero(rng), nonzero(rng)], v = [nonzero(rng), nonzero(rng)], d = dot(u, v);
    return {
      kind: 'numeric', answer: d, expected: String(d),
      prompt: `$${vec(...u)} \\cdot ${vec(...v)}$ 는?`,
      hints: ['같은 자리끼리 곱해서 모두 더합니다.', `$(${u[0]})(${v[0]}) + (${u[1]})(${v[1]})$`],
      solution: `$${u[0] * v[0]} + ${u[1] * v[1]} = ${d}$`,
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
      prompt: `빨간 벡터 ${V}를 끌어서 ${U}와 <b>직교</b>하게 만드세요. ($\\mathbf u\\cdot\\mathbf v = 0$, $\\mathbf v \\ne \\mathbf 0$)`,
      mount: el => createPlane(el, { size: 340, range: 5, snap: 0.5, vectors: [{ id: 'u', x: u[0], y: u[1], color: C.u, label: 'u' }, { id: 'v', x: 2, y: 2, color: C.v, label: 'v', draggable: true }],
        draw: (g, s) => `u·v = <b>${fmt(dot(u, [s.vectors.v.x, s.vectors.v.y]))}</b>` }),
      check: api => { const v = api.get().v; return norm(v) > 0 && Math.abs(dot(u, v)) < 1e-9; },
      expected: { get: () => ({ v: [-u[1], u[0]] }) },
      hints: ['그림자(보라색)의 길이가 0이 되는 곳을 찾으세요.', `$(a, b)$ 에 직교하는 벡터의 예: $(-b, a)$`],
      solution: `예: $\\mathbf v = ${vec(-u[1], u[0])}$ → $${u[0]}\\cdot(${-u[1]}) + ${u[1]}\\cdot ${u[0]} = 0$`,
    };
  },
];

export default {
  id: 'la1-04',
  title: '내적: 그림자와 유사도',
  skill: 'la1.dot',
  sections: [
    { kind: 'hook', title: '먼저 예측해 보기',
      html: `<p>${V}를 ${U} 주위로 빙 돌린다고 상상해 보세요. 두 화살표의 "닮은 정도"를 숫자 하나로 나타낸다면, 그 숫자는 언제 가장 크고, 언제 0이고, 언제 음수가 될까요?</p>` },
    { kind: 'explore', title: '직접 만져 보기',
      html: `<p>${V}의 끝점을 끌어 보세요. 보라색 화살표는 ${V}가 ${U} 방향으로 드리우는 <b>그림자</b>입니다.</p>
        <ul><li>그림자가 0이 되는 순간의 각도는?</li><li>${V}의 길이만 늘리면 내적은 어떻게 변하나요? 코사인 유사도는?</li></ul>`,
      mount: el => createPlane(el, { snap: 0.25, vectors: [{ id: 'u', x: 3, y: 1, color: C.u, label: 'u', draggable: true }, { id: 'v', x: 1, y: 3, color: C.v, label: 'v', draggable: true }], draw: dotDraw }) },
    { kind: 'explain', title: '핵심 아이디어',
      html: `<p class="big-idea">${term('내적', 'dot product')}은 "한 벡터의 그림자 길이 × 다른 벡터의 길이"이다.</p>
        <p>$$\\mathbf u\\cdot\\mathbf v = u_1v_1 + u_2v_2 + \\cdots + u_nv_n = \\lVert\\mathbf u\\rVert\\,\\lVert\\mathbf v\\rVert\\cos\\theta$$</p>
        <ul><li>부호가 각도를 알려줍니다: 양수 = 예각, 0 = ${term('직교', 'orthogonal')}, 음수 = 둔각.</li>
        <li>길이 효과를 나눠 없애면 방향만 비교하는 ${term('코사인 유사도', 'cosine similarity')}가 됩니다: $\\cos\\theta = \\dfrac{\\mathbf u\\cdot\\mathbf v}{\\lVert\\mathbf u\\rVert\\lVert\\mathbf v\\rVert} \\in [-1, 1]$</li>
        <li>${term('정사영', 'projection')}(그림자 벡터): $\\operatorname{proj}_{\\mathbf u}\\mathbf v = \\dfrac{\\mathbf u\\cdot\\mathbf v}{\\mathbf u\\cdot\\mathbf u}\\,\\mathbf u$</li></ul>` },
    { kind: 'example', title: '풀이 예제',
      steps: [
        `문제: $\\mathbf u = ${vec(1, 2)},\\ \\mathbf v = ${vec(3, 1)}$ 사이의 각을 구하라.`,
        `내적: $1\\cdot3 + 2\\cdot1 = 5$`,
        `길이: $\\lVert\\mathbf u\\rVert = \\sqrt5,\\ \\lVert\\mathbf v\\rVert = \\sqrt{10}$`,
        `$\\cos\\theta = \\dfrac{5}{\\sqrt5\\sqrt{10}} = \\dfrac{5}{\\sqrt{50}} = \\dfrac{1}{\\sqrt2}$ 이므로 $\\theta = 45^\\circ$`,
      ] },
    { kind: 'ai', level: 'star', title: 'AI 연결: 검색, 추천, 어텐션은 모두 내적',
      html: `<ul><li><b>임베딩 검색(RAG)</b>: 질문과 문서를 벡터로 바꾼 뒤 코사인 유사도가 가장 큰 문서를 고릅니다.</li>
        <li><b>어텐션</b>: Transformer는 쿼리 $\\mathbf q$와 키 $\\mathbf k_i$의 내적 $\\mathbf q\\cdot\\mathbf k_i / \\sqrt d$ 로 "어디에 주목할지" 점수를 매기고 softmax로 가중치를 만듭니다.</li>
        <li><b>뉴런 하나</b>: $\\mathbf w\\cdot\\mathbf x + b$, 즉 입력이 가중치 방향과 얼마나 같은 쪽을 향하는지를 잽니다.</li></ul>` },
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
    { kind: 'rigor', title: '코시-슈바르츠 부등식과 두 정의가 같은 이유',
      html: `<p><b>두 정의가 같은 이유.</b> 코사인 법칙 $\\lVert\\mathbf u - \\mathbf v\\rVert^2 = \\lVert\\mathbf u\\rVert^2 + \\lVert\\mathbf v\\rVert^2 - 2\\lVert\\mathbf u\\rVert\\lVert\\mathbf v\\rVert\\cos\\theta$ 의 좌변을 성분으로 전개하면 $\\lVert\\mathbf u\\rVert^2 + \\lVert\\mathbf v\\rVert^2 - 2\\sum u_iv_i$ 이므로 $\\sum u_iv_i = \\lVert\\mathbf u\\rVert\\lVert\\mathbf v\\rVert\\cos\\theta$.</p>
        <p><b>코시-슈바르츠.</b> $|\\mathbf u\\cdot\\mathbf v| \\le \\lVert\\mathbf u\\rVert\\lVert\\mathbf v\\rVert$. 증명: 모든 $t$에 대해 $0 \\le \\lVert\\mathbf u - t\\mathbf v\\rVert^2 = \\lVert\\mathbf u\\rVert^2 - 2t\\,\\mathbf u\\cdot\\mathbf v + t^2\\lVert\\mathbf v\\rVert^2$. 이 $t$에 대한 이차식이 음이 아니므로 판별식 $\\le 0$, 즉 $(\\mathbf u\\cdot\\mathbf v)^2 \\le \\lVert\\mathbf u\\rVert^2\\lVert\\mathbf v\\rVert^2$. ∎</p>
        <p>그래서 $n$차원에서도 $\\cos\\theta = \\frac{\\mathbf u\\cdot\\mathbf v}{\\lVert\\mathbf u\\rVert\\lVert\\mathbf v\\rVert}$ 가 항상 $[-1, 1]$ 안에 있어 "각도"를 정의할 수 있습니다.</p>` },
  ],
  practice: { count: 6, generators },
};
