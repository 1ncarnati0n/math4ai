// 계산 그래프 위젯: 노드마다 순전파 값(COL.f)과 역전파 기울기(COL.df)를 한 단계씩 보여 준다.
// createComputeGraph(root, {
//   width, height,
//   nodes: [
//     { id: 'x', name: 'x', input: true, value: 2, range: [-3, 3, 0.5], pos: [0.1, 0.3] },   // 입력(슬라이더)
//     { id: 'a', name: 'a', op: '×', in: ['w', 'x'], f: (w, x) => w * x, d: (w, x) => [x, w],
//       tex: 'w\\,x', pos: [0.4, 0.4] },                                                       // 연산 노드
//   ],                                       // nodes는 위상 순서(입력 → 출력)로 준다. 마지막 노드가 출력 L.
//   step: 0,                                 // 처음 보여 줄 단계 (0 = 입력만, F = 순전파 끝, F+1+F = 역전파 끝)
//   lossName: 'L',                           // 기울기 표기 ∂L/∂·
//   buttons: false,                          // 단계 버튼 숨기기(연습 문제에서 답이 보이지 않게)
// })
// 단계: 1..F = 연산 노드 순전파, F+1 = 출력 기울기 1로 시작, 그 뒤 출력부터 거꾸로 노드마다 입력에 기울기를 보낸다(+= 누적).
// api: { state, redraw(), values(), grads(), setStep(k), get(), total }
import { P as PAL } from './palette.js';
import { COL, fmt } from './graph.js';
import { renderMath } from '../core/katex-render.js';

export function createComputeGraph(root, opts) {
  const W = opts.width ?? 560, H = opts.height ?? 300, R = 2, RAD = 24;
  const nodes = opts.nodes.map(n => ({ ...n }));
  const byId = Object.fromEntries(nodes.map(n => [n.id, n]));
  const ops = nodes.filter(n => !n.input);
  const F = ops.length, total = 2 * F + 1;
  const L = opts.lossName ?? nodes[nodes.length - 1].name;
  const state = { step: Math.min(total, opts.step ?? 0) };
  for (const n of nodes) if (n.input) state[n.id] = n.value;
  let timer = null;

  const sliders = nodes.filter(n => n.input && n.range).map(n =>
    `<label class="row">$${n.name}$ <input type="range" min="${n.range[0]}" max="${n.range[1]}" step="${n.range[2] ?? 0.5}" value="${n.value}" data-in="${n.id}"><b data-out="${n.id}">${n.value}</b></label>`).join('');
  root.classList.add('viz');
  root.innerHTML = `<canvas width="${W * R}" height="${H * R}" style="width:${W}px;height:${H}px"></canvas>
    <div class="viz-controls">${sliders}${opts.buttons === false ? '' : `
      <div class="row"><button data-cg="prev">◀</button><button data-cg="next" class="primary">다음 단계 ▶</button></div>
      <div class="row"><button data-cg="play">자동 재생</button><button data-cg="reset">처음으로</button></div>`}
      <div class="readout"></div></div>`;
  const cv = root.querySelector('canvas'), ctx = cv.getContext('2d');
  const P = n => [n.pos[0] * W * R, n.pos[1] * H * R];

  function compute() {
    const val = {}, grad = {};
    for (const n of nodes) val[n.id] = n.input ? state[n.id] : n.f(...n.in.map(i => val[i]));
    for (const n of nodes) grad[n.id] = 0;
    const out = nodes[nodes.length - 1];
    grad[out.id] = 1;
    const local = {};
    for (let k = F - 1; k >= 0; k--) {
      const n = ops[k], ds = n.d(...n.in.map(i => val[i]));
      local[n.id] = ds;
      n.in.forEach((i, j) => { grad[i] += grad[n.id] * ds[j]; });
    }
    return { val, grad, local };
  }

  // 현재 단계까지 보이는 값/기울기 (기울기는 부분 누적값)
  function visible(step) {
    const { val, local } = compute();
    const shownVal = new Set(nodes.filter(n => n.input).map(n => n.id));
    ops.slice(0, Math.min(step, F)).forEach(n => shownVal.add(n.id));
    const g = {}, shownGrad = new Set();
    let active = null;
    if (step > F) {
      const out = nodes[nodes.length - 1];
      g[out.id] = 1; shownGrad.add(out.id);
      const back = step - F - 1; // 처리한 연산 노드 수(출력에서부터)
      for (let k = 0; k < back; k++) {
        const n = ops[F - 1 - k];
        n.in.forEach((i, j) => { g[i] = (g[i] ?? 0) + g[n.id] * local[n.id][j]; shownGrad.add(i); });
        if (k === back - 1) active = n;
      }
    }
    return { val, g, local, shownVal, shownGrad, active };
  }

  function describe(step, v) {
    if (step === 0) return `입력값이 정해졌습니다. <b>다음 단계</b>를 눌러 순전파를 시작하세요.`;
    if (step <= F) {
      const n = ops[step - 1];
      return `<b>순전파</b> ${step}/${F}<br>$${n.name} = ${n.tex} = ${fmt(v.val[n.id])}$`;
    }
    if (step === F + 1) return `<b>역전파 시작</b><br>$\\dfrac{\\partial ${L}}{\\partial ${L}} = 1$`;
    const n = v.active;
    const lines = n.in.map((i, j) => {
      const iv = byId[i];
      return `$\\dfrac{\\partial ${L}}{\\partial ${iv.name}} \\mathrel{+}= ${fmt(v.g[n.id])} \\times ${fmt(v.local[n.id][j])}$`;
    });
    return `<b>역전파</b> ${step - F - 1}/${F}: $${n.name}$의 기울기를 입력으로 보냄<br>(위 기울기 × 국소 미분)<br>${lines.join('<br>')}${step === total ? '<br><i class="ic ok"></i>모든 기울기 완성' : ''}`;
  }

  function draw() {
    const v = visible(state.step);
    ctx.clearRect(0, 0, cv.width, cv.height);
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    // 간선
    for (const n of ops) n.in.forEach((i, j) => {
      const a = P(byId[i]), b = P(n);
      const hot = v.active === n;
      const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy), ux = dx / len, uy = dy / len;
      const s = [a[0] + ux * RAD * R, a[1] + uy * RAD * R], e = [b[0] - ux * (RAD + 3) * R, b[1] - uy * (RAD + 3) * R];
      ctx.strokeStyle = ctx.fillStyle = hot ? COL.tan : COL.axis; ctx.lineWidth = (hot ? 3.5 : 2) * R;
      ctx.beginPath(); ctx.moveTo(...s); ctx.lineTo(...e); ctx.stroke();
      const t = Math.atan2(uy, ux), h = 9 * R;
      ctx.beginPath(); ctx.moveTo(...e); ctx.lineTo(e[0] - h * Math.cos(t - .4), e[1] - h * Math.sin(t - .4)); ctx.lineTo(e[0] - h * Math.cos(t + .4), e[1] - h * Math.sin(t + .4)); ctx.fill();
      if (hot) { // 국소 미분 표시
        const mx = (s[0] + e[0]) / 2, my = (s[1] + e[1]) / 2;
        const txt = `×${fmt(v.local[n.id][j])}`;
        ctx.font = `bold ${12 * R}px Geist, Pretendard, system-ui`;
        const tw = ctx.measureText(txt).width + 8 * R;
        ctx.fillStyle = PAL.bg; ctx.fillRect(mx - tw / 2, my - 9 * R, tw, 18 * R);
        ctx.fillStyle = COL.tan; ctx.fillText(txt, mx, my);
      }
    });
    // 노드
    for (const n of nodes) {
      const [x, y] = P(n);
      const done = v.shownVal.has(n.id), isNext = !n.input && state.step <= F && ops[state.step - 1] === n;
      ctx.beginPath(); ctx.arc(x, y, RAD * R, 0, 7);
      ctx.fillStyle = n.input ? PAL.node : PAL.bg; ctx.fill();
      ctx.lineWidth = (isNext || v.active === n ? 3.5 : 2) * R; ctx.strokeStyle = v.active === n ? COL.tan : isNext ? COL.f : COL.ink; ctx.stroke();
      ctx.fillStyle = COL.ink; ctx.font = `bold ${(n.input ? 16 : 18) * R}px Geist, Pretendard, system-ui`;
      ctx.fillText(n.input ? n.name : n.op, x, y + R);
      ctx.font = `bold ${12 * R}px Geist, Pretendard, system-ui`;
      ctx.fillStyle = COL.f;
      ctx.fillText(`${n.input ? '' : n.name + ' = '}${done ? fmt(v.val[n.id]) : '?'}`, x, y + (RAD + 13) * R);
      if (v.shownGrad.has(n.id)) { ctx.fillStyle = COL.df; ctx.fillText(`∂${L}/∂${n.name} = ${fmt(v.g[n.id])}`, x, y - (RAD + 12) * R); }
    }
    const ro = root.querySelector('.readout');
    ro.innerHTML = `${describe(state.step, v)}<br><span class="muted"><span style="color:${COL.f}">■ 값</span>(순전파), <span style="color:${COL.df}">■ 기울기</span> $\\partial ${L}/\\partial(\\cdot)$</span>`;
    renderMath(ro);
    for (const el of root.querySelectorAll('[data-out]')) el.textContent = state[el.dataset.out];
  }

  const stop = () => { if (timer) { clearInterval(timer); timer = null; } const b = root.querySelector('[data-cg=play]'); if (b) b.textContent = '자동 재생'; };
  const api = {
    state, root, total, forwardSteps: F,
    redraw() { draw(); opts.onChange?.(state); },
    values: () => compute().val,
    grads: () => compute().grad,
    setStep(k) { state.step = Math.max(0, Math.min(total, k)); api.redraw(); },
    get: () => ({ step: state.step, ...Object.fromEntries(nodes.filter(n => n.input).map(n => [n.id, state[n.id]])) }),
  };
  if (opts.buttons !== false) {
  root.querySelector('[data-cg=next]').onclick = () => { stop(); api.setStep(state.step + 1); };
  root.querySelector('[data-cg=prev]').onclick = () => { stop(); api.setStep(state.step - 1); };
  root.querySelector('[data-cg=reset]').onclick = () => { stop(); api.setStep(0); };
  root.querySelector('[data-cg=play]').onclick = e => {
    if (timer) return stop();
    if (state.step >= total) api.setStep(0);
    e.target.textContent = '멈춤';
    timer = setInterval(() => { if (!root.isConnected || state.step >= total) return stop(); api.setStep(state.step + 1); }, 900);
  };
  }
  for (const el of root.querySelectorAll('[data-in]')) el.addEventListener('input', () => {
    const x = parseFloat(el.value); if (Number.isFinite(x)) { state[el.dataset.in] = x; api.redraw(); }
  });
  api.redraw();
  if (typeof document !== "undefined") document.fonts?.ready?.then(() => api.redraw()); // 웹폰트 로드 후 캔버스 글자 다시 그리기
  return api;
}
