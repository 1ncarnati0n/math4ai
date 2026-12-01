// C1-U7 미분방정식 · 레슨 3: 지수 성장과 감쇠 모델 (y' = ky)
// 카드형(2026-12-01): 숫자(2배씩 느는 세균) → 같은 시간 = 같은 비율 → y' = ky 읽기 → 변수분리로 유도 → 반감기 → 냉각 법칙 → 로그 눈금.
// 범위: y' = ky 와 평형값과의 차이가 감쇠하는 모델까지. 수치로 푸는 오일러 방법은 c1u7-04가 다룬다.
import { createGraph, COL, fmt } from '../../js/viz/graph.js';
import { P as PAL } from '../../js/viz/palette.js';
import { randInt, pick, shuffle } from '../../js/practice/engine.js';
import { terms } from '../../js/core/term.js';

const term = terms();
const c = (col, s) => `<span style="color:${col}">${s}</span>`; // 그림 속 색과 같은 색으로 글자 칠하기
const num = (x, d = 4) => String(+x.toFixed(d)); // 부동소수점 꼬리 제거

// ---------- 숫자로 먼저: 1시간마다 2배가 되는 세균 100마리 ----------
const bact = t => 100 * 2 ** t;
const TB = [0, 1, 2, 3, 4, 5];
const bactTable = `<table class="numtab">
  <tr><th>시각 $t$ (시간)</th>${TB.map(t => `<td>${t}</td>`).join('')}</tr>
  <tr><th>세균 수 $y$</th>${TB.map(t => `<td>${bact(t)}</td>`).join('')}</tr>
  <tr><th>다음 1시간 동안 늘어난 수</th>${TB.map(t => `<td>${bact(t + 1) - bact(t)}</td>`).join('')}</tr>
  <tr><th>늘어난 수 ÷ 지금 수</th>${TB.map(t => `<td>${(bact(t + 1) - bact(t)) / bact(t)}</td>`).join('')}</tr></table>`;

// ---------- 숫자로 먼저: y = e^{0.3t}, 1씩 지날 때의 비율 ----------
const e3 = t => Math.exp(0.3 * t);
const TE = [0, 1, 2, 3, 4, 5];
const ratioTable = `<table class="numtab">
  <tr><th>$t$</th>${TE.map(t => `<td>${t}</td>`).join('')}</tr>
  <tr><th>$y = e^{0.3t}$</th>${TE.map(t => `<td>${num(e3(t))}</td>`).join('')}</tr>
  <tr><th>$y(t+1) \\div y(t)$</th>${TE.map(t => `<td>${num(e3(t + 1) / e3(t))}</td>`).join('')}</tr></table>`;

// k·y0 슬라이더가 달린 지수 곡선 (직접 해 보기 두 카드가 함께 쓴다)
const expMount = el => createGraph(el, { x: [-0.5, 10], y: [-0.5, 8], state: { k: 0.3, y0: 1 },
  points: [{ id: 't', x: 2, on: () => 0, color: COL.sec, draggable: true, min: 0, max: 10 }],
  controls: `<label class="row">k <input type="range" min="-1" max="1" step="0.01" data-s="k"> <span data-out="k"></span></label>
    <label class="row">y₀ <input type="range" min="0.5" max="6" step="0.1" data-s="y0"> <span data-out="y0"></span></label>`,
  draw: (g, s) => { s.points.t.y = s.y0 * Math.exp(s.k * s.points.t.x); return expDraw(g, s); } });

// ---------- 연속 복리: (1 + 1/n)^n ----------
const NS = [1, 2, 12, 365, 1000000];
const NS_LABEL = ['1년에 1번', '반년마다', '매달', '매일', '백만 번'];
const compTable = `<table class="numtab">
  <tr><th>이자를 붙이는 횟수 $n$</th>${NS.map((n, i) => `<td>${NS_LABEL[i]}</td>`).join('')}</tr>
  <tr><th>$\\left(1 + \\frac1n\\right)^n$</th>${NS.map(n => `<td>${num((1 + 1 / n) ** n, 5)}</td>`).join('')}</tr></table>`;
const CONT = 1000 * Math.exp(0.05 * 10), ANNUAL = 1000 * 1.05 ** 10;

// ---------- 뉴턴의 냉각: 실온 20°C, 처음 90°C, 차이가 10분마다 절반 ----------
const ROOM = 20, coffee = t => ROOM + 70 * 2 ** (-t / 10);

// ---------- 탄소-14 ----------
const HL = 5730, kC = -Math.log(2) / HL;
const age25 = Math.log(0.25) / kC, age10 = Math.log(0.1) / kC;

// ---------- 직접 해 보기: k, y0 바꾸기 ----------
function expDraw(g, s) {
  const { k, y0 } = s, y = t => y0 * Math.exp(k * t), t = s.points.t.x;
  g.fn(y, COL.f, 2.5);
  g.hline(y0, COL.axis, 1);
  if (Math.abs(k) > 0.02) { // 2배/반감 시간마다 표시
    const T = Math.log(2) / Math.abs(k);
    for (let i = 1; i * T <= 10; i++) { g.segment(i * T, 0, i * T, y(i * T), k > 0 ? COL.ddf : COL.df, 1, [4, 3]); g.dot(i * T, y(i * T), k > 0 ? COL.ddf : COL.df, 3.5); }
  }
  g.tangent(y, t, COL.tan, 2);
  const T = Math.abs(k) > 0.02 ? fmt(Math.log(2) / Math.abs(k), 3) : '∞';
  return `$y(t) = ${fmt(y0, 2)}\\,e^{${fmt(k, 2)}t}$<br>
    $t = ${fmt(t, 2)}$: $y = ${fmt(y(t), 3)}$<br>
    ${c(COL.tan, `접선 기울기 $y' = ${fmt(g.dfdx(y, t), 3)}$`)} $= k\\cdot y = ${fmt(k * y(t), 3)}$<br>
    ${k > 0 ? c(COL.ddf, '2배가 되는 시간') : k < 0 ? c(COL.df, '반감기') : '변하지 않음'} $= \\ln 2 / |k| = ${T}$`;
}

// 기울기가 높이에 비례: y = e^{0.5t} 위 여러 점의 접선
function propDraw(g, s) {
  const y = t => Math.exp(0.5 * t);
  g.fn(y, COL.f, 2.5);
  const P = s.points.P;
  for (const t0 of [0, 1.5, 3]) { g.line(t0, y(t0), 0.5 * y(t0), COL.gray, 1, [4, 4]); g.dot(t0, y(t0), COL.gray, 3.5); }
  g.line(P.x, y(P.x), 0.5 * y(P.x), COL.tan, 2);
  g.segment(P.x, 0, P.x, y(P.x), COL.df, 2.5);
  return `${c(COL.df, `높이 $y = ${fmt(y(P.x), 3)}$`)}<br>${c(COL.tan, `접선 기울기 $= ${fmt(0.5 * y(P.x), 3)}$`)}<br>기울기 ÷ 높이 $= ${fmt(0.5, 3)}$ (어디서나 같음)<br>
    <span class="muted">점을 끌어 보세요. 높을수록 가파릅니다.</span>`;
}

// 로그 눈금: ln y = ln y0 + kt 는 직선
function logDraw(g, s) {
  const { k } = s, y0 = 2, y = t => y0 * Math.exp(k * t);
  if (s.log) {
    g.fn(t => Math.log(y(t)), COL.tan, 2.5);
    for (let t = 0; t <= 6; t++) g.dot(t, Math.log(y(t)), COL.tan, 4);
    return `${c(COL.tan, `$\\ln y = \\ln ${y0} ${k < 0 ? '-' : '+'} ${fmt(Math.abs(k), 2)}\\,t$`)}: 기울기 $k = ${fmt(k, 2)}$, 절편 $\\ln ${y0} \\approx ${fmt(Math.log(y0), 3)}$ 인 <b>직선</b><br>
      <span class="muted">눈금 1칸 오를 때마다 원래 양은 $e \\approx 2.718$ 배</span>`;
  }
  g.fn(y, COL.f, 2.5);
  for (let t = 0; t <= 6; t++) g.dot(t, y(t), COL.f, 4);
  return `$y = ${y0}e^{${fmt(k, 2)}t}$: 휘어진 곡선<br><span class="muted">"로그 눈금"을 켜 보세요.</span>`;
}

const SCEN = [
  { tex: '잔고에 연 5%가 연속 복리로 붙는 예금', ans: 0 },
  { tex: '방사성 탄소-14의 남은 양', ans: 1 },
  { tex: '먹이가 넉넉할 때 세균 수', ans: 0 },
  { tex: '실온에 둔 뜨거운 커피와 실온의 온도 차', ans: 1 },
  { tex: '약을 먹은 뒤 혈중 약물 농도(흡수가 끝난 뒤)', ans: 1 },
  { tex: '바이러스 유행 초기의 감염자 수', ans: 0 },
  { tex: '외부 힘이 없을 때 변하지 않는 양', ans: 2 },
];

const WHY = [ // "왜?" 개념 문제: [질문, 정답, 오답들, 해설]
  ['$y\' = ky$ 를 따르는 양의 반감기가 처음 양 $y_0$ 와 상관없이 일정한 이유는?',
    '같은 시간 동안 늘 같은 <b>비율</b>($e^{kT}$ 배)로 변하므로, 절반이 되는 데 걸리는 시간이 출발 양에 달려 있지 않기 때문',
    ['양이 많을수록 더 천천히 줄어들기 때문', '$k$ 가 시간에 따라 바뀌기 때문', '반감기는 처음 양이 1일 때만 정의되기 때문'],
    '$y(t + T) = y_0e^{k(t + T)} = y(t)\\,e^{kT}$ 입니다. 비율 $e^{kT}$ 에는 $y_0$ 도 $t$ 도 없으므로, $e^{kT} = \\frac12$ 이 되는 $T$ 는 하나로 정해집니다.'],
  ['변수분리에서 $\\dfrac{dy}{y} = k\\,dt$ 를 적분하면 $\\ln|y| = kt + C$ 가 되는데, 최종 해를 $y = y_0e^{kt}$ 로 쓸 수 있는 이유는?',
    '$|y| = e^C e^{kt}$ 에서 부호와 $e^C$ 를 상수 하나 $A$ 로 묶고, $t = 0$ 을 넣으면 $A = y(0) = y_0$ 이기 때문',
    ['$\\ln$ 을 없애면 $C$ 가 사라지기 때문', '$e^C$ 는 항상 1이기 때문', '$y$ 는 항상 양수라서 $C = 0$ 이기 때문'],
    '$e^{kt + C} = e^C\\cdot e^{kt}$ 이고, $\\pm e^C$ 는 그냥 상수입니다. 그 상수를 $A$ 라 하면 $y(0) = Ae^0 = A$ 이므로 $A$ 는 처음 양 $y_0$ 입니다.'],
  ['뜨거운 커피가 식을 때 지수 감쇠하는 것은 온도 $T$ 자체가 아니라 $T - T_{\\text{실온}}$ 이다. 그 이유는?',
    '식는 빠르기가 실온과의 온도 <b>차이</b>에 비례하고, 차이가 0이 되면 더는 식지 않기 때문',
    ['온도는 음수가 될 수 없기 때문', '커피는 실온보다 차가워질 때까지 식기 때문', '온도는 섭씨로 재기 때문'],
    '냉각 법칙 $T\' = -k(T - T_{\\text{실온}})$ 에서 $D = T - T_{\\text{실온}}$ 로 두면 $D\' = -kD$ 로 이번 레슨의 방정식 그대로입니다. 그래서 $D$ 가 지수적으로 0을 향하고, $T$ 는 실온을 향합니다.'],
  ['연 5% "연속 복리"로 10년 동안 1000원을 맡기면, 해마다 한 번 5%를 붙일 때보다 조금 더 많아지는 이유는?',
    '이자가 붙자마자 그 이자에도 다시 이자가 붙는 일이 끊임없이 일어나기 때문',
    ['연속 복리는 이자율이 더 높기 때문', '연속 복리는 원금을 두 번 세기 때문', '실제로는 똑같고 반올림 차이일 뿐이기 때문'],
    `연속 복리는 $y' = 0.05y$, 즉 "지금 잔고"에 비례해 끊임없이 늡니다. 결과는 $1000e^{0.5} \\approx ${num(CONT, 2)}$원으로, 1년에 한 번 붙이는 $1000\\cdot1.05^{10} \\approx ${num(ANNUAL, 2)}$원보다 큽니다.`],
];

const generators = [
  rng => { // 반감기 n번 지난 뒤 남은 양
    const T = pick(rng, [2, 3, 5, 8, 10]), n = randInt(rng, 1, 4), y0 = 2 ** randInt(rng, 4, 6) * pick(rng, [1, 3, 5]);
    const ans = y0 / 2 ** n;
    return {
      kind: 'numeric', answer: ans, expected: String(ans),
      prompt: `반감기가 ${T}시간인 물질 ${y0} mg 이 있습니다. ${n * T}시간 뒤 남은 양(mg)은?`,
      hints: [`${n * T}시간은 반감기 ${n}번입니다.`, `매 반감기마다 절반: $${y0}\\cdot (1/2)^{${n}}$`],
      solution: `$y = ${y0}\\cdot 2^{-${n * T}/${T}} = ${y0} / ${2 ** n} = ${ans}$ mg`,
    };
  },
  rng => { // 반감기 → k  (소수 셋째 자리)
    const T = pick(rng, [2, 4, 5, 7, 10, 20]), grow = rng() < 0.5;
    const k = (grow ? 1 : -1) * Math.log(2) / T;
    return {
      kind: 'numeric', answer: k, tol: 0.0006, expected: k.toFixed(3),
      prompt: `$y' = ky$ 를 따르는 양이 ${T}년마다 ${grow ? '2배가 됩니다' : '절반이 됩니다'}. $k$ 는? <span class="muted">(소수 셋째 자리까지, $\\ln 2 \\approx 0.6931$)</span>`,
      hints: [`$e^{k\\cdot ${T}} = ${grow ? 2 : '\\tfrac12'}$`, `양변에 $\\ln$: $${T}k = ${grow ? '' : '-'}\\ln 2$`],
      solution: `$k = ${grow ? '' : '-'}\\dfrac{\\ln 2}{${T}} \\approx ${k.toFixed(4)}$`,
    };
  },
  rng => { // 성장/감쇠 판별
    const sc = pick(rng, SCEN), choices = ['$k > 0$ (지수 성장)', '$k < 0$ (지수 감쇠)', '$k = 0$ (일정)'];
    return {
      kind: 'choice', choices, answer: String(sc.ans), expected: String(sc.ans),
      prompt: `${sc.tex}을(를) $y' = ky$ 로 모델링할 때 $k$ 의 부호는?`,
      hints: ['양이 많을수록 더 빨리 늘어나면 성장, 더 빨리 줄어들면 감쇠입니다.'],
      solution: ['변화율이 양에 비례해 커지므로 $k > 0$.', '줄어드는 속도가 남은 양에 비례하므로 $k < 0$.', '변화율이 0이면 $k = 0$.'][sc.ans],
    };
  },
  rng => { // 감쇠 곡선 위의 점을 반감 지점으로 끌기
    const T = pick(rng, [1, 2, 3, 4]), y0 = pick(rng, [2, 3, 4]), k = Math.log(2) / T, f = t => y0 * Math.exp(-k * t);
    return {
      kind: 'manipulate',
      prompt: `곡선은 $y = ${y0}e^{-kt}$ 이고 반감기는 ${T}입니다. 곡선 위의 점을 끌어 <b>양이 처음의 절반</b>이 되는 시각에 놓으세요.`,
      mount: el => createGraph(el, { width: 380, height: 260, x: [-0.3, 9], y: [-0.3, y0 + 0.5],
        points: [{ id: 't', x: 0.5, on: f, color: COL.sec, draggable: true, min: 0, max: 8.5, snap: 0.5 }],
        draw: (g, s) => { g.fn(f, COL.f, 2.5); g.hline(y0 / 2, COL.df, 1); return `$t = ${fmt(s.points.t.x, 2)}$, $y = ${fmt(f(s.points.t.x), 3)}$`; } }),
      check: api => Math.abs(api.get().t - T) < 1e-6,
      expected: { get: () => ({ t: T }) },
      hints: [`${c(COL.df, '주황 가로선')} $y = ${y0 / 2}$ 과 곡선이 만나는 곳입니다.`, '반감기의 정의가 곧 답입니다.'],
      solution: `$${y0}e^{-kt} = ${y0 / 2}$ 인 $t$ 는 반감기 $t = ${T}$.`,
    };
  },
  rng => { // 여러 단계: 냉각 법칙
    const D0 = pick(rng, [64, 80, 96]), t1 = pick(rng, [5, 10, 15]), n = pick(rng, [2, 3]), R = 20;
    const T0 = R + D0, T1 = R + D0 / 2, ans = R + D0 / 2 ** n;
    return {
      kind: 'numeric', answer: ans, expected: String(ans),
      prompt: `실온 ${R}°C 인 방에 ${T0}°C 의 국을 두었더니 ${t1}분 뒤 ${T1}°C 가 되었습니다. 뉴턴의 냉각 법칙 $T' = -k(T - ${R})$ 을 따른다면 처음부터 ${n * t1}분 뒤의 온도(°C)는?`,
      hints: [
        `1단계: 지수 감쇠하는 것은 실온과의 차이 $D = T - ${R}$ 입니다. 처음 $D = ${D0}$, ${t1}분 뒤 $D = ${D0 / 2}$.`,
        `2단계: 차이가 ${t1}분 만에 절반이 되었으니 차이의 반감기가 ${t1}분입니다. ${n * t1}분은 반감기 ${n}번.`,
        `3단계: $D = ${D0}\\cdot(1/2)^{${n}} = ${D0 / 2 ** n}$, 온도는 실온에 이 차이를 더합니다.`,
      ],
      solution: `차이: $${D0} \\to ${D0 / 2} \\to \\cdots$, 반감기 ${t1}분. ${n * t1}분 뒤 차이 $= ${D0}/${2 ** n} = ${D0 / 2 ** n}$, 온도 $= ${R} + ${D0 / 2 ** n} = ${ans}$°C.`,
    };
  },
  rng => { // "왜?" 개념 문제
    const [prompt, right, wrongs, why] = pick(rng, WHY);
    const choices = shuffle(rng, [right, ...wrongs]);
    const k = String(choices.indexOf(right));
    return { kind: 'choice', choices, answer: k, expected: k, prompt, hints: ['$y\' = ky$ 의 핵심은 "변화의 빠르기가 지금 양에 비례한다"는 것입니다. 이것이 무엇을 일정하게 만드는지 생각해 보세요.'], solution: why };
  },
];

export default {
  id: 'c1u7-03',
  title: '지수 성장과 감쇠 모델',
  skill: 'c1u7.exponential',
  cards: [
    { tag: '생각해 보기', title: '세균은 10시간 뒤 몇 마리일까',
      html: `<p>세균 100마리를 먹이가 넉넉한 접시에 두었습니다. 1시간마다 수가 2배가 됩니다. 1시간 뒤 200마리, 2시간 뒤 400마리입니다. 10시간 뒤에는 몇 마리일까요?</p>
        <p>계산 자체는 어렵지 않습니다. 이번 레슨의 진짜 질문은 그다음입니다. "<b>늘어나는 빠르기가 지금 있는 수에 비례한다</b>"는 한 문장만으로 이 모든 숫자를 설명할 수 있을까요? 그리고 같은 문장이 방사성 원소, 식어 가는 커피, 은행 이자에도 그대로 쓰일까요?</p>`,
      check: { kind: 'numeric', answer: 102400, expected: '102400',
        prompt: '10시간 뒤 세균은 몇 마리일까요?',
        hint: '1시간마다 2배이므로 10시간이면 2를 10번 곱합니다. $2^{10} = 1024$.',
        why: '$100 \\times 2^{10} = 100 \\times 1024 = 102400$ 마리. 겨우 10시간 만에 천 배가 넘게 늘었습니다. 이렇게 "곱하기로" 불어나는 변화를 지수적 변화라고 합니다.' } },

    { tag: '왜 필요한가', title: '많을수록 빨리 는다',
      html: `<p>세균은 각자 분열하므로, 많을수록 한 시간 동안 새로 생기는 세균도 많습니다. 100마리면 100마리가, 800마리면 800마리가 늡니다.</p>
        <p><b>늘어나는 빠르기가 지금 양에 비례</b>하는 셈입니다. 그림의 점을 끌어 보면 ${c(COL.df, '높이')}가 클수록 ${c(COL.tan, '접선')}이 가팔라지고, 기울기 ÷ 높이는 늘 0.5입니다.</p>`,
      mount: el => createGraph(el, { x: [-0.5, 5], y: [-0.5, 10], width: 480, height: 320,
        points: [{ id: 'P', x: 2, on: t => Math.exp(0.5 * t), color: COL.tan, draggable: true, min: 0, max: 4.5 }],
        draw: propDraw }) },

    { tag: '왜 필요한가', title: '비례 관계를 식 한 줄로',
      html: `<p>이 관계를 미분방정식으로 쓰면 아주 짧습니다. 지금 양을 $y$, 그 빠르기를 $y'$ 라 하면 $$y' = ky$$ 입니다. $k$ 는 비례 상수입니다. 앞 카드의 그래프는 $k = 0.5$ 인 경우, 즉 $y' = 0.5y$ 를 따르는 곡선입니다.</p>` },

    { tag: '숫자로 먼저', title: '늘어난 수와 지금 수의 비',
      html: `<p>세균 표를 한 줄 더 늘려 봅니다. 매시간 <b>늘어난 수</b>와, 그것을 <b>지금 수로 나눈 값</b>을 적었습니다. 모두 코드로 계산한 값입니다.</p>
        ${bactTable}
        <p>늘어난 수는 100, 200, 400, …으로 계속 커지지만, 지금 수로 나눈 값은 언제나 1입니다. "늘어난 양이 지금 양에 비례한다"가 표에서 그대로 보입니다. 이 비율이 일정하다는 것이 지수적 변화의 지문입니다.</p>` },

    { tag: '숫자로 먼저', title: '같은 시간, 같은 비율',
      html: `<p>세균은 1시간마다 정확히 2배라서 깔끔했습니다. 이번에는 $y' = 0.3y$, $y(0) = 1$ 의 해인 $y = e^{0.3t}$ 를 봅니다(왜 이 식이 해인지는 뒤의 "유도"에서 보입니다). 시간이 1씩 지날 때마다 점을 찍었습니다.</p>
        <p>그래프의 점들은 위로 갈수록 간격이 벌어집니다. 그 벌어지는 방식이 "곱하기로" 일정한지 다음 카드에서 숫자로 확인합니다.</p>`,
      mount: el => createGraph(el, { x: [-0.5, 6], y: [-0.5, 6.5], width: 480, height: 300,
        draw: g => { g.fn(e3, COL.f, 2.5); for (const t of TE) { g.dot(t, e3(t), COL.tan, 4.5); if (t < 5) g.segment(t + 1, e3(t), t + 1, e3(t + 1), COL.df, 2.5); }
          return `${c(COL.df, '세로 막대')}: 1만큼 지날 때 늘어난 양. 길이는 커지지만 지금 높이와의 비는 늘 ${num(Math.exp(0.3) - 1)}입니다.`; } }) },

    { tag: '숫자로 먼저', title: '1씩 지날 때마다 같은 배수',
      html: `<p>앞 카드의 점들에서 시간이 1씩 지날 때 값이 몇 배가 되는지 계산했습니다(코드로 계산한 값).</p>
        ${ratioTable}
        <p>비율이 언제나 $e^{0.3} \\approx ${num(Math.exp(0.3))}$ 입니다. 처음이든 나중이든 <b>같은 시간이 지나면 같은 배수</b>가 곱해집니다.</p>`,
      check: { kind: 'choice', answer: 1, expected: '1',
        choices: ['$t = 0 \\to 1$ 보다 2배쯤 더 크다', '정확히 같은 비율 $e^{0.3}$ 배', '점점 작아진다', '알 수 없다'],
        prompt: '$y = e^{0.3t}$ 에서 $t = 10$ 부터 $t = 11$ 까지 값은 몇 배가 될까요?',
        hint: '$y(11) \\div y(10) = e^{3.3} \\div e^{3}$ 을 지수법칙으로 정리해 보세요.',
        why: '$\\dfrac{e^{0.3\\cdot 11}}{e^{0.3\\cdot 10}} = e^{0.3}$. 출발 시각이 어디든 1만큼 지나면 $e^{0.3}$ 배입니다. 늘어나는 <b>양</b>은 커지지만 <b>비율</b>은 그대로입니다.' } },

    { tag: '직접 해 보기', title: 'k와 처음 양을 바꿔 보기',
      html: `<p>$k$ 와 처음 양 $y_0$ 를 바꾸고 곡선 위의 점을 끌어 보세요. ${c(COL.tan, '접선')}의 기울기는 언제나 $k \\times$(그 점의 높이)입니다.</p>
`,
      mount: expMount },

    { tag: '직접 해 보기', title: '점선 사이의 간격',
      html: `<p>$k > 0$ 이면 ${c(COL.ddf, '점선')}이 2배가 되는 시각마다, $k < 0$ 이면 ${c(COL.df, '점선')}이 절반이 되는 시각마다 찍힙니다.</p>
        <p>간격이 일정한지, $y_0$ 를 바꿔도 그대로인지 확인해 보세요.</p>`,
      mount: expMount },

    { tag: '일반화', title: 'y′ = ky 읽기',
      html: `<p>지금까지 본 현상을 한 줄로 적습니다. 변화의 빠르기가 지금 양에 비례한다는 문장이 그대로 식이 됩니다.</p>
        <p class="big-idea">$$\\frac{dy}{dt} = k\\,y$$</p>
        <p>기호 하나하나가 무엇을 뜻하는지 "다음 단계"로 읽어 봅니다.</p>`,
      steps: [
        '$y(t)$: 시각 $t$ 에서의 양. 세균 수, 잔고, 남은 방사성 원소의 양 등입니다.',
        `$\\dfrac{dy}{dt}$: 그 순간 양이 늘어나는 빠르기. 그래프에서는 ${c(COL.tan, '접선')}의 기울기입니다.`,
        '$k$: 비례 상수. "지금 양 1당 단위 시간에 얼마나 느는가"를 뜻하고, 단위는 1/시간입니다. 예를 들어 $k = 0.3$ 이면 그 순간 양의 30%에 해당하는 빠르기로 늡니다.',
        `$k > 0$ 이면 ${term('지수 성장', 'exponential growth')}, $k < 0$ 이면 ${term('지수 감쇠', 'exponential decay')}입니다. 감쇠에서는 양이 많을수록 <b>더 빨리 줄어듭니다</b>.`,
        '$k = 0$ 이면 $y\' = 0$, 양이 변하지 않습니다. 또 $y = 0$ 이면 $k$ 가 무엇이든 $y\' = 0$ 이라 영원히 0에 머뭅니다. 앞 레슨의 평형해입니다.',
      ] },

    { tag: '유도', title: '변수분리로 풀기',
      html: `<p>앞 레슨의 변수분리법을 그대로 씁니다. $y$ 가 들어간 것은 왼쪽, $t$ 가 들어간 것은 오른쪽으로 모은 뒤 양변을 적분합니다. 한 단계씩 펼쳐 보세요.</p>`,
      steps: [
        '<b>1단계. 분리.</b> $y \\ne 0$ 일 때 양변을 $y$ 로 나누고 $dt$ 를 곱합니다. $$\\frac{dy}{y} = k\\,dt$$',
        '<b>2단계. 적분.</b> $\\int \\frac{dy}{y} = \\ln|y|$ 이고 $\\int k\\,dt = kt$ 이므로 $$\\ln|y| = kt + C$$ 적분상수는 한쪽에만 하나 붙입니다.',
        '<b>3단계. 지수로 풀기.</b> 양변에 $e$ 를 씌웁니다. $|y| = e^{kt + C} = e^C\\,e^{kt}$. 절댓값을 벗기면 $y = \\pm e^C e^{kt}$. $\\pm e^C$ 는 그냥 0이 아닌 상수이므로 $A$ 라 부르면 $y = Ae^{kt}$ 입니다. 처음에 나눗셈으로 제외한 $y = 0$ 도 $A = 0$ 으로 포함됩니다.',
        '<b>4단계. 초기조건.</b> $t = 0$ 을 넣으면 $y(0) = Ae^0 = A$. 그래서 $A$ 는 처음 양 $y_0$ 이고 $$y(t) = y_0\\,e^{kt}$$',
        '<b>확인.</b> 미분하면 $y\' = y_0\\,k\\,e^{kt} = k\\cdot y_0e^{kt} = ky$. 식을 정확히 만족합니다. 앞의 $e^{0.3t}$ 는 $y_0 = 1$, $k = 0.3$ 인 경우였습니다.',
      ] },

    { tag: '유도', title: '2배가 되는 시간, 절반이 되는 시간',
      html: `<p>같은 시간 동안 늘 같은 비율로 변하므로, "2배가 되는 데 걸리는 시간"은 언제 재든 같습니다. 이 시간을 ${term('배가 시간', 'doubling time')}, 감쇠에서 절반이 되는 시간을 ${term('반감기', 'half-life')}라고 부릅니다. 공식을 직접 만들어 봅니다.</p>`,
      steps: [
        '어느 시각 $t$ 에서 $T$ 만큼 지난 뒤의 양은 $y(t + T) = y_0e^{k(t + T)} = y(t)\\cdot e^{kT}$. 비율 $e^{kT}$ 에는 $t$ 도 $y_0$ 도 없습니다.',
        '성장($k > 0$): $e^{kT} = 2$ 가 되는 $T$ 를 찾습니다. 양변에 $\\ln$ 을 취하면 $kT = \\ln 2$, 즉 $T = \\dfrac{\\ln 2}{k}$.',
        '감쇠($k < 0$): $e^{kT} = \\frac12$ 에서 $kT = -\\ln 2$, 즉 $T = \\dfrac{\\ln 2}{-k}$. 두 경우를 합치면 $$T = \\frac{\\ln 2}{|k|} \\approx \\frac{0.693}{|k|}$$',
        `거꾸로 $T$ 를 알면 $k = \\pm\\dfrac{\\ln 2}{T}$. 처음 세균 예는 1시간마다 2배였으니 $k = \\ln 2 \\approx ${num(Math.log(2))}$ 이고, 해는 $y = 100e^{(\\ln 2)t} = 100\\cdot 2^t$ 입니다.`,
      ],
      check: { kind: 'numeric', answer: Math.log(2) / 0.3, tol: 0.01, expected: '2.31',
        prompt: '$y\' = 0.3y$ 를 따르는 양이 2배가 되는 데 걸리는 시간은? (소수 둘째 자리까지)',
        hint: '$T = \\dfrac{\\ln 2}{k}$, $\\ln 2 \\approx 0.693$.',
        why: `$T = \\dfrac{0.6931}{0.3} \\approx ${num(Math.log(2) / 0.3, 3)}$. 앞의 표에서 $t = 0$ 일 때 1이던 값이 $t = 2$ 와 $3$ 사이(${num(e3(2), 3)}에서 ${num(e3(3), 3)})에서 2를 넘은 것과 맞습니다.` } },

    { tag: '일반화', title: '이자를 점점 자주 붙이면',
      html: `<p>연 이율 100%로 1원을 맡긴다고 해 봅시다. 1년에 한 번 이자를 붙이면 2원입니다. 반년마다 50%씩 붙이면 $1.5^2 = 2.25$원, 매달 $\\frac{1}{12}$씩 붙이면 더 많아집니다. 이자에도 이자가 붙기 때문입니다. 횟수 $n$ 을 늘리면 결과는 끝없이 커질까요?</p>
        ${compTable}
        <p>아닙니다. 값은 $e \\approx 2.71828$ 에 모입니다. 이자를 "매 순간" 붙이는 것, 즉 잔고가 $y' = 1\\cdot y$ 를 따르는 것이 ${term('연속 복리', 'continuous compounding')}이고 1년 뒤 잔고가 $e^1$ 입니다. 이것이 $y' = ky$ 의 해에 하필 $e$ 가 등장하는 이유이기도 합니다.</p>
        <p>현실적인 예: 1000원을 연 5% 연속 복리로 10년 두면 $1000e^{0.05\\cdot10} \\approx ${num(CONT, 2)}$원, 1년에 한 번 5%씩이면 $1000\\cdot1.05^{10} \\approx ${num(ANNUAL, 2)}$원입니다.</p>` },

    { tag: '일반화', title: '식어 가는 커피',
      html: `<p>실온 ${ROOM}°C 에 90°C 커피를 두면 처음엔 빨리, 나중엔 천천히 식습니다. 식는 빠르기는 실온과의 <b>온도 차이</b>에 비례합니다. 이것이 ${term('뉴턴의 냉각 법칙', "Newton's law of cooling")}입니다.</p>
        <p>그림은 차이가 10분마다 절반이 되는 경우입니다. ${c(COL.df, '세로 막대')}가 실온과의 차이이고, 온도는 ${c(COL.gray, '실온 점선')}을 향해 다가갑니다.</p>`,
      mount: el => createGraph(el, { x: [-2, 42], y: [-5, 100], width: 480, height: 300,
        points: [{ id: 'P', x: 10, on: coffee, color: COL.df, draggable: true, min: 0, max: 40, snap: 5 }],
        draw: (g, s) => { g.hline(ROOM, COL.gray, 1.5); g.fn(coffee, COL.f, 2.5, null, 0, 42); const t = s.points.P.x;
          g.segment(t, ROOM, t, coffee(t), COL.df, 3);
          return `$t = ${fmt(t, 1)}$분: 온도 $${fmt(coffee(t), 2)}$°C<br>${c(COL.df, `실온과의 차이 $${fmt(coffee(t) - ROOM, 2)}$°C`)}<br><span class="muted">점을 5분 단위로 끌어 보세요.</span>`; } }) },

    { tag: '일반화', title: '차이가 지수 감쇠한다',
      html: `<p>뉴턴의 냉각 법칙을 식으로 쓰면 다음과 같습니다.</p>
        <p>$$T' = -k\\,(T - T_{\\text{실온}})$$</p>
        <p>차이 $D = T - T_{\\text{실온}}$ 로 바꿔 쓰면 실온은 상수라 $D' = T'$ 이므로 $D' = -kD$, 이번 레슨의 식 그대로입니다. 그래서 차이가 지수 감쇠하고, 온도는 실온을 향해 다가갑니다.</p>`,
      check: { kind: 'numeric', answer: coffee(20), expected: String(coffee(20)),
        prompt: '이 커피는 처음 90°C, 10분 뒤 55°C 였습니다. 20분 뒤의 온도는 몇 °C 일까요?',
        hint: '온도가 아니라 실온 20°C 와의 <b>차이</b>가 10분마다 절반이 됩니다. 70 → 35 → ?',
        why: `차이가 $70 \\to 35 \\to 17.5$ 로 줄어들므로 20분 뒤 온도는 $20 + 17.5 = ${coffee(20)}$°C 입니다. 온도 자체가 절반(27.5°C)이 되는 것이 아닙니다.` } },

    { tag: '직접 해 보기', title: '로그를 취하면 직선',
      html: `<p>실제 데이터에서 $k$ 를 어떻게 알아낼까요? $y = y_0e^{kt}$ 의 양변에 $\\ln$ 을 취하면 $\\ln y = \\ln y_0 + k\\,t$, 즉 $t$ 에 대한 <b>일차식</b>이 됩니다.</p>
        <p>세로축을 $\\ln y$ 로 바꾼 "로그 눈금"에서는 지수 곡선이 ${c(COL.tan, '직선')}이 됩니다. 그래서 데이터가 로그 눈금에서 직선이면 지수 모델이 맞고, 그 기울기가 바로 $k$ 입니다.</p>`,
      mount: el => createGraph(el, { x: [-0.5, 6.5], y: [-1, 12], width: 480, height: 300, state: { k: 0.35, log: false },
        view: s => (s.log ? { x: [-0.5, 6.5], y: [-1.5, 3.5] } : { x: [-0.5, 6.5], y: [-1, 12] }),
        controls: `<label class="row">k <input type="range" min="-0.5" max="0.5" step="0.05" data-s="k"> <span data-out="k"></span></label>
          <label class="row"><input type="checkbox" data-s="log"> 로그 눈금 ($\\ln y$ 를 세로축으로)</label>`,
        draw: logDraw }) },

    { tag: '흔한 오해', title: '지수 변화에 대한 오해',
      html: `<div class="note warn"><b>오해 1. "양이 커질수록 2배가 되는 시간도 길어진다"</b>
          100마리가 200마리가 되는 데 1시간이면, 100만 마리가 200만 마리가 되는 데도 1시간입니다. 늘어나는 <b>수</b>는 훨씬 많지만 <b>비율</b>은 같습니다. 배가 시간 $T = \\frac{\\ln 2}{k}$ 에는 양이 들어 있지 않습니다.</div>
        <div class="note warn"><b>오해 2. "반감기를 두 번 지나면 다 없어진다"</b>
          절반의 절반이므로 $\\frac14 = 25\\%$ 가 남습니다. 지수 감쇠는 0에 한없이 가까워질 뿐, 유한한 시간 안에 정확히 0이 되지 않습니다. 반감기 10번 뒤에도 약 $\\frac{1}{1024}$, 0.1% 가량이 남습니다.</div>
        <div class="note warn"><b>오해 3. "$k = 0.05$ 이면 1년에 정확히 5%씩 는다"</b>
          $k$ 는 순간의 비율입니다. 1년 뒤에는 $e^{0.05} \\approx ${num(Math.exp(0.05))}$ 배, 즉 약 ${num((Math.exp(0.05) - 1) * 100, 3)}% 늡니다. 늘어난 양이 다시 늘기 때문에 5%보다 조금 큽니다. $k$ 가 작을 때만 두 값이 거의 같습니다.</div>` },

    { tag: '흔한 오해', title: '모델의 한계',
      html: `<div class="note warn"><b>오해 4. "세균은 영원히 지수적으로 는다"</b>
          $y' = ky$ 는 먹이와 공간이 넉넉할 때만 맞는 모델입니다. 처음 표대로라면 40시간 뒤 세균은 $100\\cdot2^{40} \\approx 10^{14}$ 마리로, 접시에 들어갈 수 없습니다. 실제로는 성장이 느려지며 어떤 상한에 다가갑니다. 그런 상황은 $y' = ky\\,(1 - y/M)$ 같은 다른 방정식(로지스틱 모델)이 설명하고, 이 단원의 기울기장 레슨에서 본 $y' = y(2 - y)$ 가 그 예입니다.</div>
        <div class="note warn"><b>오해 5. "커피 온도는 0°C 를 향해 식는다"</b>
          감쇠하는 것은 온도가 아니라 실온과의 차이입니다. 커피는 실온에 다가갈 뿐, 실온보다 차가워지지 않습니다. 모델을 세울 때는 "무엇이 0을 향하는가"를 먼저 정해야 합니다.</div>` },

    { tag: '풀이 예제', title: '화석의 나이',
      html: `<p>문제: 탄소-14의 반감기는 약 ${HL}년이다. 남아 있는 탄소-14가 처음의 25%인 화석은 몇 년 전 것일까? 10%라면? 먼저 직접 풀어 본 뒤 한 단계씩 펼쳐 보세요.</p>`,
      mount: el => createGraph(el, { x: [-1, 24], y: [-8, 108], width: 480, height: 280,
        draw: g => { const f = t => 100 * 2 ** (-t * 1000 / HL); g.fn(f, COL.f, 2.5, null, 0, 24);
          for (const p of [25, 10]) g.hline(p, COL.gray, 1);
          for (let i = 1; i <= 4; i++) { const x = i * HL / 1000; g.segment(x, 0, x, f(x), COL.df, 1, [4, 3]); g.dot(x, f(x), COL.df, 3.5); }
          g.dot(age25 / 1000, 25, COL.tan, 5); g.dot(age10 / 1000, 10, COL.tan, 5);
          return `가로축: 천 년, 세로축: 남은 비율(%)<br>${c(COL.df, '점선')}: 반감기마다 절반 &nbsp; ${c(COL.tan, '점')}: 25%, 10% 가 되는 시각`; } }),
      steps: [
        `모델: 남은 양 $y = y_0e^{kt}$, 반감기에서 $k = -\\dfrac{\\ln 2}{${HL}} \\approx ${kC.toExponential(4).replace(/e(.+)/, '\\times 10^{$1}')}$ (1/년).`,
        '25%: $\\frac14 = \\left(\\frac12\\right)^2$ 이므로 반감기 두 번입니다. 나이 $= 2 \\times ' + HL + ' = ' + num(age25, 0) + '$년.',
        `공식으로 확인: $e^{kt} = \\frac14$ 에서 $t = \\dfrac{\\ln(1/4)}{k} = \\dfrac{-2\\ln 2}{-\\ln 2/${HL}} = ${num(age25, 0)}$년. 같은 답입니다.`,
        `10%: 반감기의 정수배가 아니므로 공식을 씁니다. $t = \\dfrac{\\ln 0.1}{k} = \\dfrac{${HL}\\,\\ln 10}{\\ln 2} \\approx ${num(age10, 0)}$년. 반감기 3번(12.5%)과 4번(6.25%) 사이이니 앞뒤가 맞습니다.`,
      ] },

    { tag: '풀이 예제', title: '측정값에서 k 찾기',
      html: '<p>문제: 세균이 처음 200마리, 3시간 뒤 1600마리였다. $y\' = ky$ 를 따른다고 할 때 $k$ 와 배가 시간을 구하고, 처음부터 5시간 뒤의 수를 예측하라.</p>',
      steps: [
        '모델에 넣기: $1600 = 200e^{3k}$, 즉 $e^{3k} = 8$.',
        `양변에 $\\ln$: $3k = \\ln 8 = 3\\ln 2$, 그래서 $k = \\ln 2 \\approx ${num(Math.log(2))}$ (1/시간).`,
        '배가 시간: $T = \\dfrac{\\ln 2}{k} = 1$ 시간. 실제로 200 → 400 → 800 → 1600, 세 번 2배가 되었습니다.',
        `예측: $y(5) = 200e^{5\\ln 2} = 200\\cdot 2^5 = ${200 * 2 ** 5}$ 마리.`,
        '점검: 측정 두 개로 미지수 두 개($y_0$, $k$)를 정했습니다. 측정이 더 있으면 앞의 "로그 눈금" 그림처럼 $\\ln y$ 를 그려 직선인지 확인하는 것이 모델이 맞는지 보는 방법입니다.',
      ] },

    { tag: 'AI 연결', title: '학습 속 지수 감쇠',
      html: `<p>딥러닝에는 "같은 걸음마다 같은 비율로 줄어드는" 양이 여러 곳에 있습니다.</p>
        <p><b>학습률 스케줄.</b> 학습률을 $\\eta_t = \\eta_0e^{-\\lambda t}$ 처럼 지수적으로 줄이거나, 에폭마다 $\\gamma$ 배씩 곱합니다. 이것은 $\\eta' = -\\lambda\\eta$ 의 해이고, "몇 에폭마다 절반"이라는 반감기로 설정을 생각하면 직관적입니다.</p>
        <p><b>지수 이동 평균.</b> Adam의 모멘텀이나 가중치 EMA는 과거 평균과 새 값을 $\\beta$ 대 $1 - \\beta$ 로 섞습니다. 그래서 $t$ 걸음 전 기울기의 영향은 $\\beta^t$ 로 지수 감쇠합니다. $\\beta = 0.9$ 이면 영향이 절반이 되는 데 $\\frac{\\ln 2}{\\ln(1/0.9)} \\approx ${num(Math.log(2) / Math.log(1 / 0.9), 2)}$ 걸음이 걸립니다.</p>
        <p><b>가중치 감쇠.</b> 손실이 $\\frac\\lambda2\\|\\theta\\|^2$ 뿐이라면 기울기 흐름은 $\\theta' = -\\lambda\\theta$, 이번 레슨의 식입니다. 가중치는 $\\theta_0e^{-\\lambda t}$ 로 0을 향해 줄어듭니다. 실제 학습은 이것을 한 걸음씩 근사하는데, 그 방법이 다음 레슨의 오일러 방법입니다.</p>` },
  ],
  extras: [
    { kind: 'rigor', title: '해가 이것뿐인 이유',
      html: `<p><b>정리.</b> $y' = ky$ 의 모든 해는 $y = Ce^{kt}$ 꼴이다.</p>
        <p><b>증명.</b> $y$ 가 해라고 하고 $u(t) = y(t)e^{-kt}$ 를 보자. $u' = y'e^{-kt} - kye^{-kt} = (ky - ky)e^{-kt} = 0$. 따라서 $u$ 는 상수 $C$, 즉 $y = Ce^{kt}$. ∎</p>
        <p>이 증명은 $y = 0$ 인 점에서 나누지 않으므로 변수분리보다 깔끔하고, 평형해 $y = 0$ ($C = 0$)도 함께 포함합니다. 또 $\\left(1 + \\frac1n\\right)^n \\to e$ 는 $\\ln$ 을 취하면 $n\\ln\\left(1 + \\frac1n\\right) = \\frac{\\ln(1 + h) - \\ln 1}{h}\\big|_{h = 1/n} \\to (\\ln)'(1) = 1$ 로 보일 수 있습니다.</p>` },
  ],
  practice: { count: 7, generators },
};
