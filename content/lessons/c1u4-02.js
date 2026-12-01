// C1-U4 도함수의 응용 · 레슨 2: 관련 변화율 (AI★)
// 카드형(2026-12): 사다리 관찰 → 숫자 표 → 관계식을 t로 미분(유도) → 절차 → 원·구 → 오해 → 예제 순서.
// 전제: 음함수 미분과 연쇄법칙(c1u3). 범위: 관계식을 시간으로 미분해 변화율끼리 잇는 것까지.
import { createGraph, COL, fmt } from '../../js/viz/graph.js';
import { P as PAL } from '../../js/viz/palette.js';
import { pick, shuffle } from '../../js/practice/engine.js';
import { terms } from '../../js/core/term.js';

const term = terms();
const c = (col, s) => `<span style="color:${col}">${s}</span>`; // 그림 속 색과 같은 색으로 글자 칠하기
const r4 = x => String(+x.toFixed(4)); // 표에 넣을 숫자: 소수 넷째 자리
const num = s => { const t = String(s).trim().replace(',', '.'); return t.includes('/') ? t.split('/').reduce((a, b) => +a / +b) : parseFloat(t); };
const LAD = 5;
let gen = 0;

/** 길이 L 사다리 장면: 벽(x = 0), 바닥(y = 0), 발 (x, 0), 꼭대기 (0, y) */
function ladderScene(g, x, L, r, long = true) {
  const y = Math.sqrt(Math.max(0, L * L - x * x)), dy = y > 1e-9 ? -x / y * r : -Infinity;
  g.rect(-0.25 * L / 5, 0, 0.25 * L / 5, L * 1.05, PAL.inkSoft);
  g.segment(0, 0, 0, L * 1.05, COL.f, 2.5);
  g.segment(-0.25 * L / 5, 0, L * 1.45, 0, COL.f, 2.5);
  g.segment(x, 0, 0, y, COL.f, 6);
  const k = 0.6 * L / 5;
  g.arrow(x, 0.08 * L / 5, x + r * k, 0.08 * L / 5, COL.sec, 3);
  g.arrow(0.1 * L / 5, y, 0.1 * L / 5, y + Math.max(-3 * L / 5, dy * k), COL.df, 3);
  g.dot(x, 0, COL.sec, 6); g.dot(0, y, COL.df, 6);
  if (long) { g.text(x / 2, -0.02, 'x', COL.sec); g.text(-0.05, y / 2, 'y', COL.df); }
  return { y, dy };
}

// ---------- 숫자로 먼저: 발이 1 m/s 로 멀어질 때 ----------
const XS = [1, 2, 3, 4, 4.5, 4.9];
const ladY = x => Math.sqrt(LAD * LAD - x * x);
const ladTable = `<table class="numtab">
  <tr><th>${c(COL.sec, '발의 위치 $x$')} (m)</th>${XS.map(x => `<td>${x}</td>`).join('')}</tr>
  <tr><th>${c(COL.df, '꼭대기 높이 $y$')} (m)</th>${XS.map(x => `<td>${r4(ladY(x))}</td>`).join('')}</tr>
  <tr><th>${c(COL.df, '$\\frac{dy}{dt}$')} (m/s)</th>${XS.map(x => `<td>${r4(-x / ladY(x))}</td>`).join('')}</tr></table>`;
// x = 3 에서 Δt초 뒤: 실제로 높이가 얼마나 줄었나
const DT = [0.1, 0.01, 0.001];
const fdTable = `<table class="numtab">
  <tr><th>시간 간격 $\\Delta t$ (s)</th>${DT.map(d => `<td>${d}</td>`).join('')}</tr>
  <tr><th>$\\Delta t$ 뒤 높이 $y$</th>${DT.map(d => `<td>${(ladY(3 + d)).toFixed(6)}</td>`).join('')}</tr>
  <tr><th>$\\dfrac{\\Delta y}{\\Delta t}$</th>${DT.map(d => `<td>${r4((ladY(3 + d) - 4) / d)}</td>`).join('')}</tr></table>`;

// ---------- 원형 물결: 고리의 넓이 ≈ 둘레 × 두께 ----------
const circ = (r, rev = false, n = 120) => { const pts = []; for (let i = 0; i <= n; i++) { const t = (rev ? -1 : 1) * 2 * Math.PI * i / n; pts.push([r * Math.cos(t), r * Math.sin(t)]); } return pts; };
function ringDraw(g, s) {
  const r = s.r, dr = s.dr, R = r + dr;
  g.poly(circ(r), PAL.inkSoft);
  g.poly([...circ(R), ...circ(r, true)], PAL.blueSoft); // 바깥 원(반시계) + 안쪽 원(시계) = 고리
  g.fn(x => Math.sqrt(r * r - x * x), COL.f, 2, null, -r, r); g.fn(x => -Math.sqrt(r * r - x * x), COL.f, 2, null, -r, r);
  g.fn(x => Math.sqrt(R * R - x * x), COL.tan, 2, null, -R, R); g.fn(x => -Math.sqrt(R * R - x * x), COL.tan, 2, null, -R, R);
  g.segment(0, 0, r, 0, COL.f, 2); g.text(r / 2 - 0.3, 0, 'r', COL.f);
  g.segment(r, 0, R, 0, COL.df, 4);
  const ring = Math.PI * (R * R - r * r), approx = 2 * Math.PI * r * dr;
  return `${c(COL.tan, `고리의 실제 넓이 $\\pi\\big((r + \\Delta r)^2 - r^2\\big) = ${fmt(ring, 4)}$`)}<br>
    둘레 × ${c(COL.df, '두께')} $= 2\\pi r\\,\\Delta r = ${fmt(approx, 4)}$<br>
    <span class="muted">차이 $\\pi(\\Delta r)^2 = ${fmt(ring - approx, 4)}$: 두께가 얇을수록 상대적으로 작아집니다.</span>`;
}

// |dy/dt| / |dx/dt| = x / y 를 x 의 함수로
const ratio = x => x / ladY(x);

const WHY = [ // "왜?"를 묻는 개념 문제: [질문, 정답, 오답들, 해설]
  ['관련 변화율 문제에서 주어진 순간의 숫자($x = 3$ 등)를 <b>미분한 다음에</b> 대입하는 이유는?',
    '먼저 대입하면 변하는 양이 상수로 굳어 그 도함수가 0이 되어 버리기 때문',
    ['미분한 다음에 대입하면 계산이 더 짧기 때문', '숫자를 먼저 넣으면 식이 성립하지 않기 때문', '순서는 상관없고 습관일 뿐이기 때문'],
    '$x^2 + y^2 = 25$ 에 $x = 3$ 을 먼저 넣으면 $y = 4$ 라는 상수만 남고, 그걸 미분하면 $\\frac{dy}{dt} = 0$ 이라는 틀린 답이 나옵니다. 관계식은 모든 순간에 성립하므로 미분할 수 있지만, $x = 3$ 은 한 순간에만 맞는 사실입니다.'],
  ['$x^2 + y^2 = 25$ 를 $t$ 로 미분할 때 $x^2$ 의 도함수가 $2x$ 가 아니라 $2x\\frac{dx}{dt}$ 인 이유는?',
    '$x$ 자체가 $t$ 의 함수이므로 연쇄법칙에 따라 바깥 함수의 도함수에 안쪽 $x(t)$ 의 도함수를 곱해야 하기 때문',
    ['$t$ 로 미분할 때는 항상 $\\frac{dx}{dt}$ 를 붙이는 약속이기 때문', '$x$ 가 상수이기 때문', '$2x$ 와 $2x\\frac{dx}{dt}$ 는 같은 값이기 때문'],
    '$x^2$ 은 사실 $(x(t))^2$ 입니다. 연쇄법칙으로 $\\frac{d}{dt}(x(t))^2 = 2x(t)\\cdot x\'(t)$. 이 곱해진 $x\'(t)$ 가 바로 우리가 다루려는 변화율이 식 안으로 들어오는 통로입니다.'],
  ['원의 넓이가 일정한 비율($\\frac{dA}{dt} = c$)로 늘 때 반지름이 점점 느리게 커지는 이유는?',
    '$\\frac{dA}{dt} = 2\\pi r\\frac{dr}{dt}$ 이므로, 둘레 $2\\pi r$ 이 커질수록 같은 넓이를 채우는 데 필요한 두께가 얇아지기 때문',
    ['원이 커지면 넓이가 줄어들기 때문', '반지름의 변화율은 항상 넓이의 변화율과 같기 때문', '$\\pi$ 가 상수이기 때문'],
    '같은 양의 물감을 더 긴 둘레에 고르게 바르면 두께가 얇아집니다. 식으로는 $\\frac{dr}{dt} = \\frac{c}{2\\pi r}$ 이라 $r$ 이 커질수록 작아집니다.'],
  ['사다리 꼭대기의 속도 $\\frac{dy}{dt} = -\\frac{x}{y}\\frac{dx}{dt}$ 가 $y \\to 0$ 일 때 무한히 커지는데, 현실의 사다리는 그렇지 않은 이유는?',
    '"꼭대기가 벽에 붙어 있다"는 모형의 가정이 그 전에 깨져서, 사다리가 벽에서 떨어지기 때문',
    ['식이 틀렸기 때문', '$y = 0$ 에서도 식은 유한한 값을 주기 때문', '발의 속력이 자동으로 줄어들기 때문'],
    '수학은 가정 안에서만 맞습니다. 관계식 $x^2 + y^2 = 25$ 는 꼭대기가 벽에 닿아 있을 때만 성립하고, 실제 사다리는 바닥 가까이에서 벽을 떠납니다. 모형이 성립하는 범위를 확인하는 습관이 필요합니다.'],
];

const TRI = [[3, 4, 5], [4, 3, 5], [6, 8, 10], [8, 6, 10], [5, 12, 13], [12, 5, 13]];

const generators = [
  rng => { // 사다리
    const [x, y, L] = pick(rng, TRI), r = pick(rng, [0.5, 1, 2, 3]);
    const ans = -x * r / y;
    return {
      kind: 'numeric', answer: ans, tol: 0.01, expected: ans.toFixed(4),
      check: s => Math.abs(num(s) - ans) < 0.01,
      prompt: `길이 ${L} m 사다리의 발이 벽에서 ${r} m/s 로 멀어지고 있습니다. 발이 벽에서 ${x} m 떨어진 순간, 꼭대기 높이의 변화율 $\\frac{dy}{dt}$ 는? <span class="muted">(m/s, 내려가면 음수, 분수 가능)</span>`,
      hints: [`$x^2 + y^2 = ${L * L}$ 을 $t$ 로 미분하면 $2x\\frac{dx}{dt} + 2y\\frac{dy}{dt} = 0$`, `그 순간 $y = \\sqrt{${L * L} - ${x * x}} = ${y}$`],
      solution: `$\\dfrac{dy}{dt} = -\\dfrac{x}{y}\\dfrac{dx}{dt} = -\\dfrac{${x}}{${y}}\\cdot ${r} ${Math.abs(ans - +fmt(ans, 4)) < 1e-12 ? '=' : '\\approx'} ${fmt(ans, 4)}$ m/s`,
    };
  },
  rng => { // 원형 물결
    const r = pick(rng, [2, 3, 4, 5, 10]), dr = pick(rng, [1, 2, 3, 0.5]), k = 2 * r * dr;
    return {
      kind: 'numeric', answer: k, tol: 1e-6, expected: String(k),
      prompt: `연못에 퍼지는 원형 물결의 반지름이 ${dr} cm/s 로 커집니다. 반지름이 ${r} cm 인 순간 넓이의 변화율은 $\\frac{dA}{dt} = k\\pi$ cm²/s 입니다. $k$ 는?`,
      hints: ['$A = \\pi r^2$ 을 $t$ 로 미분하세요. $r$ 도 $t$ 의 함수입니다.', '$\\frac{dA}{dt} = 2\\pi r\\frac{dr}{dt}$'],
      solution: `$\\dfrac{dA}{dt} = 2\\pi\\cdot ${r}\\cdot ${dr} = ${k}\\pi$`,
    };
  },
  rng => { // 풍선
    const r = pick(rng, [1, 2, 3, 5]), ans = pick(rng, [0.25, 0.5, 1, 2]), K = 4 * r * r * ans;
    return {
      kind: 'numeric', answer: ans, tol: 1e-3, expected: String(ans),
      check: s => Math.abs(num(s) - ans) < 1e-3,
      prompt: `구 모양 풍선에 공기를 $${K === 1 ? '' : K}\\pi$ cm³/s 로 넣고 있습니다. 반지름이 ${r} cm 인 순간 반지름의 변화율 $\\frac{dr}{dt}$ 는? <span class="muted">(cm/s)</span>`,
      hints: ['$V = \\frac43\\pi r^3$ 이므로 $\\frac{dV}{dt} = 4\\pi r^2\\frac{dr}{dt}$', `$${K === 1 ? '' : K}\\pi = 4\\pi\\cdot ${r * r}\\cdot\\frac{dr}{dt}$`],
      solution: `$\\dfrac{dr}{dt} = \\dfrac{${K === 1 ? '' : K}\\pi}{4\\pi\\cdot ${r * r}} = ${ans}$ cm/s`,
    };
  },
  rng => { // 개념 선택
    const cases = [
      { q: '사다리 발이 <b>일정한 속력</b>으로 벽에서 멀어질 때, 꼭대기가 내려오는 속력은?', choices: ['점점 빨라진다', '점점 느려진다', '일정하다'], ans: 0, why: '$|\\frac{dy}{dt}| = \\frac{x}{y}\\frac{dx}{dt}$ 에서 $x$ 는 커지고 $y$ 는 작아지므로 점점 빨라집니다.' },
      { q: '사다리 꼭대기가 내려오는 속력이 발의 속력과 같아지는 순간은?', choices: ['$x = y$ (45° 기울기)', '$x = 2y$', '$y = 2x$'], ans: 0, why: '$\\frac{x}{y} = 1$, 즉 $x = y$ 일 때입니다.' },
      { q: '원의 넓이가 <b>일정한 비율</b> $\\frac{dA}{dt} = c$ 로 늘 때, 반지름이 커지는 속력은?', choices: ['점점 빨라진다', '점점 느려진다', '일정하다'], ans: 1, why: '$\\frac{dr}{dt} = \\frac{c}{2\\pi r}$ 이므로 $r$ 이 커질수록 느려집니다.' },
      { q: '관련 변화율 문제에서 $t$ 로 미분하기 <b>전에</b> 해야 할 일은?', choices: ['변수 사이의 관계식(방정식)을 세운다', '주어진 순간의 숫자를 먼저 대입한다', '답의 부호부터 정한다'], ans: 0, why: '숫자를 먼저 넣으면 변하는 양이 상수가 되어 미분하면 0이 됩니다. 관계식 → $t$ 로 미분 → 대입 순서입니다.' },
    ];
    const cs = pick(rng, cases);
    return {
      kind: 'choice', choices: cs.choices, answer: String(cs.ans), expected: String(cs.ans),
      prompt: cs.q,
      hints: ['관계식을 $t$ 로 미분한 식을 보고, 어떤 양이 커지고 작아지는지 따져 보세요.'],
      solution: cs.why,
    };
  },
  rng => { // 그림 조작: 두 속력이 같아지는 위치
    const L = pick(rng, [5, 10, 13]), W = 1.6 * L, H = W * 9 / 13;
    return {
      kind: 'manipulate',
      prompt: `길이 ${L} 사다리의 발(${c(COL.sec, '점')})을 끌어, 꼭대기가 내려오는 속력이 발이 미끄러지는 속력과 <b>같아지는</b> 위치에 놓으세요.`,
      mount: el => createGraph(el, { width: 390, height: 270, x: [-0.1 * L, W - 0.1 * L], y: [-0.06 * L, H - 0.06 * L],
        points: [{ id: 'x', x: 0.25 * L, color: COL.sec, draggable: true, on: () => 0, min: 0.05 * L, max: 0.99 * L, hidden: true }],
        draw: (g, s) => { const x = s.points.x.x, { y, dy } = ladderScene(g, x, L, 1, false); g.dot(x, 0, COL.sec, 7); return `x = ${fmt(x, 2)}, y = ${fmt(y, 2)}<br>dx/dt = 1, dy/dt = ${fmt(dy, 3)}`; } }),
      check: api => Math.abs(api.get().x - L / Math.SQRT2) < 0.04 * L,
      expected: { get: () => ({ x: L / Math.SQRT2 }) },
      hints: ['$\\left|\\frac{dy}{dt}\\right| = \\frac{x}{y}\\left|\\frac{dx}{dt}\\right|$', '$\\frac{x}{y} = 1$ 인 곳, 즉 사다리가 45°로 기운 곳입니다.'],
      solution: `$x = y = \\dfrac{${L}}{\\sqrt2} \\approx ${fmt(L / Math.SQRT2, 2)}$ 에서 두 속력이 같습니다.`,
    };
  },
  rng => { // 여러 단계: 직각으로 멀어지는 두 자동차
    const [x, y, z] = pick(rng, TRI), vx = pick(rng, [20, 30, 40, 60]), vy = pick(rng, [20, 30, 40, 50]);
    const ans = (x * vx + y * vy) / z;
    return {
      kind: 'numeric', answer: ans, tol: 0.01, expected: String(+ans.toFixed(4)),
      prompt: `교차로에서 자동차 A는 동쪽으로 ${vx} km/h, 자동차 B는 북쪽으로 ${vy} km/h 로 멀어지고 있습니다. A가 교차로에서 ${x} km, B가 ${y} km 떨어진 순간, 두 차 사이 거리 $z$ 는 몇 km/h 로 늘고 있을까요?`,
      hints: [
        '1단계: 관계식. 두 도로가 직각이므로 $x^2 + y^2 = z^2$.',
        '2단계: $t$ 로 미분하고 2로 나눕니다: $x\\frac{dx}{dt} + y\\frac{dy}{dt} = z\\frac{dz}{dt}$.',
        `3단계: 그 순간 $z = \\sqrt{${x * x} + ${y * y}} = ${z}$. 값을 대입해 $\\frac{dz}{dt}$ 를 구합니다.`,
      ],
      solution: `$${x}\\cdot${vx} + ${y}\\cdot${vy} = ${z}\\,\\frac{dz}{dt}$ 이므로 $\\frac{dz}{dt} = \\dfrac{${x * vx + y * vy}}{${z}} ${Math.abs(ans - +fmt(ans, 4)) < 1e-12 ? '=' : '\\approx'} ${fmt(ans, 4)}$ km/h.`,
    };
  },
  rng => { // "왜?" 개념 문제
    const [prompt, right, wrongs, why] = pick(rng, WHY);
    const choices = shuffle(rng, [right, ...wrongs]);
    const k = String(choices.indexOf(right));
    return { kind: 'choice', choices, answer: k, expected: k, prompt, hints: ['변하는 양은 모두 $t$ 의 함수이고, 관계식은 모든 순간에 성립한다는 점을 떠올리세요.'], solution: why };
  },
];

export default {
  id: 'c1u4-02',
  title: '관련 변화율',
  skill: 'c1u4.related-rates',
  cards: [
    { tag: '생각해 보기', title: '미끄러지는 사다리',
      html: `<p>벽에 기대 세운 5 m 사다리가 있습니다. 바닥에 닿은 발을 1초에 1 m씩, <b>일정한 속력</b>으로 벽에서 잡아당깁니다. 꼭대기는 벽을 따라 미끄러져 내려옵니다.</p>
        <p>꼭대기가 내려오는 속력도 일정할까요? 아니면 점점 빨라지거나 점점 느려질까요? 사다리 길이는 변하지 않으니 "발이 움직인 만큼 꼭대기도 움직인다"고 생각하기 쉽습니다.</p>
        <p>예측을 하나 정해 두고 다음 카드에서 직접 움직여 보세요. 이번 레슨에서는 이렇게 <b>서로 묶여 함께 변하는 양들</b>의 변화율을 다룹니다.</p>` },

    { tag: '직접 해 보기', title: '사다리를 당겨 보기',
      html: `<p>"재생"을 누르거나 바닥의 ${c(COL.sec, '점')}(사다리 발)을 끌어 보세요. ${c(COL.sec, '가로 화살표')}는 발의 속도 $\\frac{dx}{dt}$, ${c(COL.df, '세로 화살표')}는 꼭대기의 속도 $\\frac{dy}{dt}$ 입니다.</p>
        <p>발의 속도는 그대로인데 ${c(COL.df, '세로 화살표')}의 길이는 어떻게 변하나요? 발이 벽 가까이 있을 때와 멀리 있을 때를 비교해 보세요.</p>`,
      mount: el => createGraph(el, { x: [-0.6, 7.2], y: [-0.3, 5.1], state: { r: 1 },
        points: [{ id: 'x', x: 1.5, color: COL.sec, draggable: true, on: () => 0, min: 0.3, max: 4.95, hidden: true }],
        controls: `<label class="row">발의 속도 dx/dt <input type="range" min="0.2" max="2" step="0.1" data-s="r"> <span data-out="r"></span> m/s</label>
          <div class="row"><button class="primary" data-act="play">재생</button><button data-act="reset">처음으로</button></div>`,
        actions: {
          play: api => { const my = ++gen, x0 = api.state.points.x.x, dur = Math.max(300, (4.95 - x0) / api.state.r * 1000); api.animate(u => { if (my === gen) api.state.points.x.x = x0 + (4.95 - x0) * u; }, dur); },
          reset: api => { gen++; api.state.points.x.x = 1.5; api.redraw(); },
        },
        draw: (g, s) => {
          const x = s.points.x.x, { y, dy } = ladderScene(g, x, LAD, s.r);
          g.dot(x, 0, COL.sec, 7);
          return `x = ${fmt(x, 2)} m, y = ${fmt(y, 2)} m<br>${c(COL.sec, `dx/dt = ${fmt(s.r, 2)}`)} · ${c(COL.df, `dy/dt = <b>${fmt(dy, 2)}</b>`)} m/s`;
        } }) },

    { tag: '숫자로 먼저', title: '발의 위치마다 꼭대기의 속도',
      html: `<p>발을 1 m/s 로 당길 때, 발의 위치 $x$ 에 따라 꼭대기 높이 $y = \\sqrt{25 - x^2}$ 와 꼭대기의 속도를 계산했습니다(속도를 구하는 식은 곧 유도합니다).</p>
        ${ladTable}
        <p>꼭대기는 처음에는 아주 천천히 내려오다가($x = 1$ 에서 초속 약 0.2 m), 발이 벽에서 멀어질수록 점점 빨라집니다. $x = 4.9$ 에서는 발보다 거의 5배 빠릅니다. 예측과 맞았나요?</p>
        <p>사다리 길이가 일정해도 두 끝이 같은 속력으로 움직이지는 않습니다. 두 끝이 얼마나 빨리 움직이는지는 <b>사다리가 지금 어떤 각도로 서 있는지</b>에 달려 있습니다.</p>` },

    { tag: '숫자로 먼저', title: '아주 짧은 시간만 지켜보기',
      html: `<p>표의 $x = 3$ 칸(속도 $-0.75$)이 맞는지 직접 확인해 봅시다. 발이 $x = 3$ 에 있을 때 꼭대기는 $y = 4$ 에 있습니다. 그로부터 $\\Delta t$ 초 뒤 발은 $3 + \\Delta t$ 에 있으므로, 꼭대기 높이를 다시 계산하면 그동안의 평균속도를 얻습니다.</p>
        ${fdTable}
        <p>시간 간격을 줄일수록 평균속도가 $-0.75$ 로 모입니다. 도함수를 처음 배울 때부터 해 온 "평균 → 순간"과 똑같은 일입니다. 다만 이번에는 $y$ 를 직접 $t$ 의 식으로 쓰지 않고도 그 순간의 변화율을 구하는 방법을 찾을 것입니다.</p>` },

    { tag: '왜 필요한가', title: '둘 다 시간의 함수다',
      html: `<p>이 문제의 핵심은 $x$ 와 $y$ 가 <b>둘 다</b> 시간에 따라 변하는 양, 곧 $x(t)$, $y(t)$ 라는 것입니다. 그런데 우리는 $x(t)$ 나 $y(t)$ 의 공식을 모릅니다. 아는 것은 두 가지뿐입니다.</p>
        <p>첫째, 둘을 묶는 관계식. 벽과 바닥이 직각이고 사다리 길이가 5이므로 피타고라스 정리로 <b>모든 순간</b> $x^2 + y^2 = 25$ 입니다. 둘째, 한쪽의 변화율 $\\frac{dx}{dt} = 1$.</p>
        <p>관계식이 모든 순간에 성립한다면, 양변은 시간에 대해 똑같이 변해야 합니다. 그러니 양변을 $t$ 로 미분해도 등식이 유지되고, 그 결과는 $\\frac{dx}{dt}$ 와 $\\frac{dy}{dt}$ 를 잇는 식이 됩니다. 이렇게 관계식으로 묶인 양들의 변화율을 ${term('관련 변화율', 'related rates')}이라고 합니다.</p>` },

    { tag: '일반화', title: '관계식을 시간으로 미분하기',
      html: `<p>$x^2 + y^2 = 25$ 의 양변을 $t$ 로 미분합니다. 앞 단원의 ${term('음함수 미분', 'implicit differentiation')}과 같은 방법인데, 이번에는 미분하는 변수가 $x$ 가 아니라 시간 $t$ 입니다. 각 항이 무엇이 되는지 하나씩 봅시다.</p>`,
      mount: el => createGraph(el, { x: [-0.6, 7.2], y: [-0.3, 5.1], width: 420, height: 290,
        draw: g => { ladderScene(g, 3, LAD, 1); g.text(1.5, 2.2, '5', COL.f); return `${c(COL.sec, '$x = 3$')}, ${c(COL.df, '$y = 4$')}, 사다리 $= 5$`; } }),
      steps: [
        `${c(COL.sec, '$x^2$')} 은 사실 $\\big(x(t)\\big)^2$ 입니다. 바깥은 제곱, 안쪽은 $x(t)$ 인 합성함수이므로 연쇄법칙으로 $$\\frac{d}{dt}x^2 = 2x\\cdot\\frac{dx}{dt}.$$ 끝에 붙은 ${c(COL.sec, '$\\frac{dx}{dt}$')} 가 발의 속도입니다.`,
        `${c(COL.df, '$y^2$')} 도 같은 이유로 $2y\\cdot\\dfrac{dy}{dt}$ 가 됩니다. ${c(COL.df, '$\\frac{dy}{dt}$')} 가 우리가 구하려는 꼭대기의 속도입니다.`,
        '오른쪽 25는 사다리 길이의 제곱으로 변하지 않는 상수이므로 도함수가 0입니다.',
        '모아 쓰면 $$2x\\frac{dx}{dt} + 2y\\frac{dy}{dt} = 0.$$ 두 변화율이 하나의 식으로 묶였습니다. 이 식은 관계식과 마찬가지로 모든 순간에 성립합니다.',
      ] },

    { tag: '유도', title: '꼭대기 속도의 공식',
      html: '<p>앞의 식에서 $\\frac{dy}{dt}$ 를 풀어내고, 그 공식이 무엇을 말하는지 읽어 봅시다.</p>',
      steps: [
        '<b>1단계.</b> 2로 나누고 이항합니다: $y\\dfrac{dy}{dt} = -x\\dfrac{dx}{dt}$.',
        '<b>2단계.</b> $y \\ne 0$ 이면 $y$ 로 나눕니다: $$\\frac{dy}{dt} = -\\frac{x}{y}\\cdot\\frac{dx}{dt}.$$',
        '<b>3단계.</b> 부호 읽기: $x, y > 0$ 이고 $\\frac{dx}{dt} > 0$ 이면 $\\frac{dy}{dt} \\lt 0$. 발이 멀어지면 꼭대기는 내려갑니다. 당연한 사실이 식에서도 나왔습니다.',
        '<b>4단계.</b> 크기 읽기: 꼭대기 속력은 발 속력의 $\\frac{x}{y}$ 배입니다. 발이 멀어질수록 $x$ 는 커지고 $y$ 는 작아지므로 이 비율은 계속 커집니다. 표에서 본 "점점 빨라짐"의 이유입니다.',
        '<b>5단계.</b> 대입: $x = 3$ 이면 $y = 4$, $\\frac{dy}{dt} = -\\frac34 \\cdot 1 = -0.75$ m/s. 짧은 시간 표의 값과 같습니다. $x = y$ (45°)일 때 두 끝의 속력이 같아집니다.',
      ] },

    { tag: '일반화', title: '비율 x/y가 커지는 모습',
      html: `<p>꼭대기 속력 ÷ 발 속력 $= \\frac{x}{y} = \\frac{x}{\\sqrt{25 - x^2}}$ 를 발의 위치 $x$ 에 대해 그렸습니다. $x = 5/\\sqrt2 \\approx 3.54$ 에서 1을 지나고, $x$ 가 5에 가까워지면 끝없이 커집니다.</p>
        <p>"끝없이"는 현실과 맞지 않습니다. 실제 사다리는 바닥 가까이에서 벽을 떠납니다. 식이 틀린 것이 아니라 "꼭대기가 벽에 붙어 있다"는 가정이 깨진 것입니다. 관계식이 성립하는 범위 안에서만 결론을 믿어야 합니다.</p>`,
      mount: el => createGraph(el, { x: [-0.2, 5.2], y: [-0.5, 6], width: 460, height: 280,
        draw: g => { g.fn(ratio, COL.df, 2.5, null, 0, 4.995); g.hline(1, COL.gray, 1.5); g.dot(5 / Math.SQRT2, 1, COL.f, 5); g.text(5 / Math.SQRT2, 1, 'x = y', COL.f);
          return `${c(COL.df, '$\\frac{x}{y}$')}: 꼭대기가 발보다 몇 배 빠른가`; } }) },

    { tag: '일반화', title: '발이 4 m에 있을 때',
      html: '<p>공식 $\\frac{dy}{dt} = -\\frac{x}{y}\\cdot\\frac{dx}{dt}$ 에 한 순간의 값을 넣어 봅시다. 앞 카드의 그래프에서 $x$ 가 $3.54$ 보다 크면 꼭대기가 발보다 빠르다는 것도 함께 떠올려 보세요.</p>',
      check: { kind: 'numeric', answer: -1.3333, tol: 0.01, expected: '-4/3',
        prompt: '발이 1 m/s 로 멀어지고 발이 벽에서 $x = 4$ m 일 때, 꼭대기의 속도 $\\frac{dy}{dt}$ (m/s)는? (분수로 써도 됩니다)',
        hint: '그 순간 $y = \\sqrt{25 - 16}$ 입니다. $\\frac{dy}{dt} = -\\frac{x}{y}\\frac{dx}{dt}$ 에 넣으세요.',
        why: '$y = 3$ 이므로 $\\frac{dy}{dt} = -\\frac43 \\cdot 1 \\approx -1.333$ m/s. 발보다 빠르게 내려옵니다. $x = 4 > 3.54$ 라서 비율이 1보다 큰 쪽입니다.' } },

    { tag: '일반화', title: '관련 변화율 푸는 순서',
      html: '<p>사다리에서 한 일을 어떤 문제에나 쓸 수 있는 절차로 정리합니다. 순서가 중요합니다. 특히 3과 4의 순서를 바꾸면 틀립니다.</p>',
      steps: [
        '<b>1. 그림과 이름.</b> 그림을 그리고, 시간에 따라 변하는 양마다 이름을 붙입니다($x$, $y$, $r$ …). 변하지 않는 양(사다리 길이)은 숫자로 적어도 됩니다.',
        '<b>2. 관계식.</b> 변하는 양들을 잇는 식을 세웁니다. 피타고라스 정리, 넓이·부피 공식, 닮음비가 자주 쓰입니다. 이 식은 <b>모든 순간</b>에 성립해야 합니다.',
        '<b>3. $t$ 로 미분.</b> 변하는 양마다 연쇄법칙으로 $\\frac{d\\square}{dt}$ 가 붙습니다.',
        '<b>4. 그 순간의 값 대입.</b> 문제가 묻는 한 순간의 값(예: $x = 3$, 그때 $y = 4$)을 이제야 넣고, 모르는 변화율을 풉니다.',
        '<b>5. 점검.</b> 부호(늘어나는가 줄어드는가)와 단위가 상황과 맞는지 확인합니다.',
      ] },

    { tag: '직접 해 보기', title: '퍼지는 물결: 넓이와 반지름',
      html: `<p>연못에 퍼지는 원형 물결의 넓이 $A = \\pi r^2$ 이 어떻게 늘어나는지 봅시다.</p>
        <p>반지름이 $\\Delta r$ 만큼 커지면 넓이는 ${c(COL.tan, '얇은 고리')}만큼 늘어납니다. 고리를 펴면 길이가 둘레 $2\\pi r$, 두께가 ${c(COL.df, '$\\Delta r$')} 인 띠와 거의 같아서, 늘어난 넓이 $\\approx 2\\pi r\\,\\Delta r$ 입니다. 두께를 줄이며 차이가 사라지는지 보세요.</p>`,
      mount: el => createGraph(el, { x: [-5, 5], y: [-3.5, 3.5], width: 460, height: 322, state: { r: 2, dr: 0.5 },
        controls: `<label class="row">반지름 r <input type="range" min="0.5" max="3" step="0.1" data-s="r"><b data-out="r"></b></label>
          <label class="row">두께 Δr <input type="range" min="0.01" max="1" step="0.01" data-s="dr"><b data-out="dr"></b></label>`,
        draw: ringDraw }) },

    { tag: '직접 해 보기', title: '넓이가 일정하게 늘면',
      html: `<p>넓이 $A = \\pi r^2$ 을 $t$ 로 미분하면 $$\\frac{dA}{dt} = 2\\pi r\\,\\frac{dr}{dt}$$ 입니다. 앞 카드의 그림에서 본 "늘어난 넓이 $\\approx 2\\pi r\\,\\Delta r$"을 시간으로 나눈 것과 같습니다.</p>`,
      check: { kind: 'choice', answer: 2, expected: '2',
        choices: ['점점 빨라진다', '일정하다', '점점 느려진다', '처음엔 느려지다가 나중엔 빨라진다'],
        prompt: '물결의 넓이가 <b>일정한 비율</b>로 늘어난다면($\\frac{dA}{dt}$ 일정), 반지름이 커지는 속력 $\\frac{dr}{dt}$ 는?',
        hint: '$\\frac{dr}{dt} = \\dfrac{dA/dt}{2\\pi r}$ 입니다. 분자는 일정하고 분모는 어떻게 되나요?',
        why: '분자는 일정한데 둘레 $2\\pi r$ 은 계속 커지므로 $\\frac{dr}{dt}$ 는 줄어듭니다. 같은 넓이를 더 긴 둘레에 고르게 펴 바르면 두께가 얇아지는 것과 같습니다.' } },

    { tag: '일반화', title: '부풀어 오르는 풍선',
      html: `<p>구 모양 풍선의 부피는 $V = \\frac43\\pi r^3$ 입니다. 그림은 풍선을 반으로 자른 단면입니다.</p>
        <p>같은 방법으로 $t$ 로 미분하면 $$\\frac{dV}{dt} = 4\\pi r^2\\,\\frac{dr}{dt}$$ 입니다. $4\\pi r^2$ 은 구의 겉넓이라서 물결과 똑같이, 늘어난 부피 $\\approx$ ${c(COL.tan, '겉넓이')} × ${c(COL.df, '두께')} 로 읽힙니다.</p>`,
      mount: el => createGraph(el, { x: [-5, 5], y: [-3.5, 3.5], width: 420, height: 294, state: { r: 2.2, dr: 0.35 },
        draw: g => { ringDraw(g, { r: 2.2, dr: 0.35 }); return `단면: 반지름 $r$ 인 구에 ${c(COL.df, '두께 $\\Delta r$')} 인 ${c(COL.tan, '껍질')}이 덧붙습니다.`; } }) },

    { tag: '일반화', title: '공기를 일정하게 넣으면',
      html: `<p>이번에도 공기를 일정하게 넣으면 풍선이 커질수록 반지름은 점점 느리게 커집니다. 처음 불 때는 금방 부풀다가 나중에는 아무리 불어도 별로 커지지 않는 경험과 맞습니다.</p>`,
      check: { kind: 'numeric', answer: 0.5, expected: '0.5',
        prompt: '풍선에 공기를 $8\\pi$ cm³/s 로 넣고 있습니다. 반지름이 2 cm 인 순간 $\\frac{dr}{dt}$ (cm/s)는?',
        hint: '$8\\pi = 4\\pi \\cdot 2^2 \\cdot \\frac{dr}{dt}$ 를 푸세요.',
        why: '$\\frac{dr}{dt} = \\frac{8\\pi}{4\\pi\\cdot 4} = \\frac{8}{16} = 0.5$ cm/s. 반지름이 4 cm 가 되면 같은 공기량에도 $\\frac{8\\pi}{64\\pi} = 0.125$ cm/s 로 4배 느려집니다.' } },

    { tag: '흔한 오해', title: '순서와 부호에 대한 오해',
      html: `<div class="note warn"><b>오해 1. "주어진 숫자를 먼저 넣고 미분해도 된다"</b>
          $x^2 + y^2 = 25$ 에 $x = 3$ 을 먼저 넣으면 $9 + y^2 = 25$, $y = 4$ 라는 <b>상수</b>만 남습니다. 이걸 미분하면 $\\frac{dy}{dt} = 0$, 꼭대기가 멈춰 있다는 틀린 결론이 나옵니다. $x = 3$ 은 한 순간에만 맞는 사실이고, 미분은 "모든 순간에 맞는 식"에만 할 수 있습니다.</div>
        <div class="note warn"><b>오해 2. "변화율은 모두 양수로 넣으면 된다"</b>
          줄어드는 양의 변화율은 음수입니다. 꼭대기 높이가 줄면 $\\frac{dy}{dt} \\lt 0$, 물이 빠지면 $\\frac{dV}{dt} \\lt 0$ 입니다. 문제에서 "초속 2 m 로 내려온다"는 $\\frac{dy}{dt} = -2$ 입니다. 부호를 잘못 넣으면 답의 부호뿐 아니라 크기까지 틀어질 수 있습니다.</div>` },

    { tag: '흔한 오해', title: '비율과 단위에 대한 오해',
      html: `<div class="note warn"><b>오해 3. "한 양이 일정하게 변하면 연결된 양도 일정하게 변한다"</b>
          사다리 발은 일정하게 움직여도 꼭대기는 점점 빨라졌고, 넓이가 일정하게 늘어도 반지름은 점점 느려졌습니다. 관계식이 직선(1차식)일 때만 비율이 일정합니다.</div>
        <div class="note warn"><b>오해 4. "변화율의 단위는 원래 양의 단위와 같다"</b>
          변화율의 단위는 (양의 단위) ÷ (시간의 단위)입니다. 넓이의 변화율은 cm²/s, 부피의 변화율은 cm³/s 입니다. 단위를 따져 보면 $\\frac{dV}{dt} = 4\\pi r^2 \\frac{dr}{dt}$ 의 양변이 모두 cm³/s 로 맞는지 점검할 수 있습니다.</div>` },

    { tag: '풀이 예제', title: '사다리 문제를 처음부터',
      html: '<p>문제: 5 m 사다리의 발이 1 m/s 로 벽에서 멀어진다. 발이 벽에서 3 m 일 때 꼭대기는 얼마나 빨리 내려오는가? 절차의 다섯 단계를 그대로 따릅니다.</p>',
      steps: [
        '그림과 이름: 발까지 거리 $x(t)$, 꼭대기 높이 $y(t)$. 사다리 길이 5는 상수.',
        '관계식: $x^2 + y^2 = 25$.',
        '$t$ 로 미분: $2x\\,\\dfrac{dx}{dt} + 2y\\,\\dfrac{dy}{dt} = 0$.',
        '그 순간 대입: $x = 3$ 이면 $y = \\sqrt{25 - 9} = 4$, $\\frac{dx}{dt} = 1$. $\\;2\\cdot3\\cdot1 + 2\\cdot4\\cdot\\dfrac{dy}{dt} = 0 \\Rightarrow \\dfrac{dy}{dt} = -\\dfrac34$ m/s.',
        '점검: 음수이므로 내려옵니다. 단위 m/s 가 맞습니다. 크기 0.75는 발 속력 1보다 작은데, 아직 $x \\lt y$ 라 사다리가 45°보다 가파르기 때문입니다.',
      ] },

    { tag: '풀이 예제', title: '멀어지는 두 자동차',
      html: '<p>문제: 교차로에서 자동차 A는 동쪽으로 40 km/h, B는 북쪽으로 30 km/h 로 멀어진다. A가 교차로에서 3 km, B가 4 km 떨어진 순간, 두 차 사이의 거리는 얼마나 빨리 늘고 있는가?</p>',
      mount: el => createGraph(el, { x: [-0.8, 5.5], y: [-0.6, 5], width: 400, height: 300,
        draw: g => { g.segment(0, 0, 5.2, 0, COL.gray, 1.5); g.segment(0, 0, 0, 4.8, COL.gray, 1.5);
          g.segment(3, 0, 0, 4, COL.tan, 2.5, [6, 4]);
          g.arrow(3, 0, 4.2, 0, COL.sec, 3); g.arrow(0, 4, 0, 4.9, COL.df, 3);
          g.dot(3, 0, COL.sec, 6); g.dot(0, 4, COL.df, 6); g.text(3, 0, 'A', COL.sec); g.text(0, 4, 'B', COL.df); g.text(1.5, 2, 'z', COL.tan);
          return `${c(COL.sec, '$x = 3$, $\\frac{dx}{dt} = 40$')} · ${c(COL.df, '$y = 4$, $\\frac{dy}{dt} = 30$')} · ${c(COL.tan, '거리 $z$')}`; } }),
      steps: [
        `이름: A의 위치 ${c(COL.sec, '$x(t)$')}, B의 위치 ${c(COL.df, '$y(t)$')}, 두 차 사이 거리 ${c(COL.tan, '$z(t)$')}.`,
        '관계식: 두 도로가 직각이므로 $x^2 + y^2 = z^2$.',
        '$t$ 로 미분하고 2로 나누기: $x\\dfrac{dx}{dt} + y\\dfrac{dy}{dt} = z\\dfrac{dz}{dt}$. 이번에는 세 양이 모두 변하므로 세 변화율이 모두 등장합니다.',
        '그 순간 대입: $z = \\sqrt{9 + 16} = 5$. $\\;3\\cdot40 + 4\\cdot30 = 5\\,\\dfrac{dz}{dt}$, 곧 $240 = 5\\,\\dfrac{dz}{dt}$, $\\dfrac{dz}{dt} = 48$ km/h.',
        '점검: 두 차가 모두 멀어지므로 양수가 맞습니다. 48은 두 속력의 단순한 합 70보다 작습니다. 식을 $\\dfrac{dz}{dt} = \\dfrac{x}{z}\\dfrac{dx}{dt} + \\dfrac{y}{z}\\dfrac{dy}{dt} = \\dfrac35\\cdot40 + \\dfrac45\\cdot30 = 24 + 24$ 로 읽으면, 각 차의 속도 중 두 차를 잇는 선 방향의 몫만 거리를 늘리기 때문입니다.',
      ] },

    { tag: 'AI 연결', title: '역전파와 기울기 흐름',
      html: `<p>신경망은 $w \\to z = wx + b \\to a = \\sigma(z) \\to L$ 처럼 양들이 사슬로 묶인 계산입니다. "$w$ 가 조금 변할 때 손실 $L$ 은 얼마나 빨리 변하나?"는 사다리에서 "발이 움직일 때 꼭대기는 얼마나 빨리 움직이나?"와 같은 종류의 질문입니다. 연쇄법칙으로 묶인 변화율을 이어 붙여 답합니다.</p>
        <p>$$\\frac{\\partial L}{\\partial w} = \\frac{\\partial L}{\\partial a}\\cdot\\frac{\\partial a}{\\partial z}\\cdot\\frac{\\partial z}{\\partial w}$$ 이것을 출력 쪽에서부터 차례로 계산하는 것이 역전파입니다.</p>
        <p>학습률을 아주 작게 한 경사하강법은 연속 시간에서 $\\frac{dw}{dt} = -L'(w)$ 로 볼 수 있습니다(기울기 흐름). 그러면 관련 변화율로 $$\\frac{dL}{dt} = L'(w)\\frac{dw}{dt} = -L'(w)^2 \\le 0$$ 이 되어, 손실이 시간에 따라 <b>절대 늘지 않는다</b>는 것을 한 줄로 보일 수 있습니다. 경사하강법이 왜 작동하는지에 대한 가장 짧은 설명입니다.</p>` },
  ],
  extras: [
    { kind: 'rigor', title: '왜 미분해도 되는가, 그리고 모형의 한계',
      html: `<p>$x(t), y(t)$ 가 미분 가능하고 모든 $t$ 에서 $x(t)^2 + y(t)^2 = 25$ 이면, 좌변은 $t$ 의 함수로서 상수이므로 도함수가 0이다. 연쇄법칙 $\\frac{d}{dt}x(t)^2 = 2x(t)x'(t)$ 로 $2xx' + 2yy' = 0$.</p>
        <p>핵심은 "등식이 한 점이 아니라 어떤 구간의 <b>모든</b> $t$ 에서 성립한다"는 가정입니다. 한 점에서만 같은 두 함수는 도함수가 다를 수 있습니다($t$ 와 $t^2$ 은 $t = 1$ 에서 같지만 도함수는 1과 2). 오해 1이 틀린 이유가 바로 이것입니다.</p>
        <p>$y \\ne 0$ 이어야 $y' = -\\frac{x}{y}x'$ 로 풀 수 있습니다. $y \\to 0^+$ 이면 $|y'| \\to \\infty$ 가 되는데, 실제 사다리는 그 전에 벽에서 떨어집니다. "꼭대기가 벽에 붙어 있다"는 가정이 깨진 것이지 수학이 틀린 것은 아닙니다. 모형의 가정이 성립하는 범위를 확인하는 습관이 필요합니다.</p>` },
  ],
  practice: { count: 7, generators },
};
