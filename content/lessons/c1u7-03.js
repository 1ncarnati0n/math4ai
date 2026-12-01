// C1-U7 미분방정식 · 레슨 3: 지수 성장과 감쇠 모델 (y' = ky)
import { createGraph, COL, fmt } from '../../js/viz/graph.js';
import { randInt, pick } from '../../js/practice/engine.js';
import { terms } from '../../js/core/term.js';

const term = terms();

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
    <span style="color:${COL.tan}">기울기 $y' = ${fmt(g.dfdx(y, t), 3)}$</span> $= k\\cdot y = ${fmt(k * y(t), 3)}$<br>
    ${k > 0 ? `<span style="color:${COL.ddf}">2배가 되는 시간</span>` : k < 0 ? `<span style="color:${COL.df}">반감기</span>` : '일정'} $= \\ln 2 / |k| = ${T}$`;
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
    const c = pick(rng, SCEN), choices = ['$k > 0$ (지수 성장)', '$k < 0$ (지수 감쇠)', '$k = 0$ (일정)'];
    return {
      kind: 'choice', choices, answer: String(c.ans), expected: String(c.ans),
      prompt: `${c.tex}을(를) $y' = ky$ 로 모델링할 때 $k$ 의 부호는?`,
      hints: ['양이 많을수록 더 빨리 늘어나면 성장, 더 빨리 줄어들면 감쇠입니다.'],
      solution: ['변화율이 양에 비례해 커지므로 $k > 0$.', '줄어드는 속도가 남은 양에 비례하므로 $k < 0$.', '변화율이 0이면 $k = 0$.'][c.ans],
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
      hints: [`주황 가로선 $y = ${y0 / 2}$ 과 곡선이 만나는 곳입니다.`, '반감기의 정의가 곧 답입니다.'],
      solution: `$${y0}e^{-kt} = ${y0 / 2}$ 인 $t$ 는 반감기 $t = ${T}$.`,
    };
  },
];

export default {
  id: 'c1u7-03',
  title: '지수 성장과 감쇠 모델',
  skill: 'c1u7.exponential',
  sections: [
    { kind: 'hook', title: '먼저 예측해 보기',
      html: `<p>세균 100마리가 1시간마다 2배가 됩니다. 10시간 뒤에는 몇 마리일까요? 그렇다면 "변화의 빠르기가 지금 개수에 비례한다"는 한 문장만으로 이 모든 것을 설명할 수 있을까요?</p>` },
    { kind: 'explore', title: '비례 상수 k 바꿔 보기',
      html: `<p>$k$ 와 처음 양 $y_0$ 를 바꾸고 곡선 위의 점을 끌어 보세요. 파란색 접선의 기울기는 언제나 $k \\times$ (그 점의 높이) 입니다. 점선은 2배(또는 절반)가 되는 시각들인데, 간격이 <b>일정</b>한지 확인해 보세요.</p>`,
      mount: el => createGraph(el, { x: [-0.5, 10], y: [-0.5, 8], state: { k: 0.3, y0: 1 },
        points: [{ id: 't', x: 2, on: t => 0, color: COL.sec, draggable: true, min: 0, max: 10 }],
        controls: `<label class="row">k <input type="range" min="-1" max="1" step="0.01" data-s="k"> <span data-out="k"></span></label>
          <label class="row">y₀ <input type="range" min="0.5" max="6" step="0.1" data-s="y0"> <span data-out="y0"></span></label>`,
        draw: (g, s) => { s.points.t.y = s.y0 * Math.exp(s.k * s.points.t.x); return expDraw(g, s); } }) },
    { kind: 'explain', title: '핵심 아이디어',
      html: `<p class="big-idea">변화율이 현재 양에 비례하면 ($y' = ky$) 해는 지수함수 $y = y_0e^{kt}$ 이다. $k > 0$ 이면 ${term('지수 성장', 'exponential growth')}, $k < 0$ 이면 ${term('지수 감쇠', 'exponential decay')}.</p>
        <p>변수분리: $\\frac{dy}{y} = k\\,dt \\Rightarrow \\ln|y| = kt + C \\Rightarrow y = y_0e^{kt}$.</p>
        <ul><li>같은 시간이 지날 때마다 같은 <b>비율</b>로 변합니다. 그래서 2배가 되는 시간(${term('배가 시간', 'doubling time')})이나 ${term('반감기', 'half-life')}가 출발 시각과 상관없이 일정합니다: $T = \\dfrac{\\ln 2}{|k|}$.</li>
        <li>뉴턴의 냉각 법칙 $T' = -k(T - T_{\\text{실온}})$ 처럼 <b>평형값과의 차이</b>가 지수 감쇠하는 경우도 많습니다.</li></ul>` },
    { kind: 'example', title: '풀이 예제',
      steps: [
        '문제: 탄소-14의 반감기는 약 5730년이다. 남은 양이 처음의 25%인 화석의 나이는?',
        '$y = y_0e^{kt}$, $k = -\\dfrac{\\ln 2}{5730}$.',
        '$25\\% = \\frac14 = \\left(\\frac12\\right)^2$ 이므로 반감기 두 번.',
        '나이 $= 2 \\times 5730 = 11460$년. (공식으로: $t = \\dfrac{\\ln(1/4)}{k} = \\dfrac{2\\ln 2}{\\ln 2 / 5730} = 11460$)',
      ] },
    { kind: 'ai', level: 'link', title: 'AI 연결: 지수 감쇠는 어디에나',
      html: `<ul><li><b>학습률 스케줄</b>: 지수 감쇠 $\\eta_t = \\eta_0e^{-\\lambda t}$ (또는 매 에폭 $\\gamma$ 배). "반감기" 대신 몇 에폭마다 절반이 되는지로 설정하기도 합니다.</li>
        <li><b>지수 이동 평균(EMA)</b>: Adam의 모멘텀, 가중치 EMA는 과거 기울기의 영향이 $\\beta^t$ 로 지수 감쇠합니다. $\\beta = 0.9$ 이면 약 $\\ln 2/\\ln(1/0.9) \\approx 6.6$ 걸음마다 영향이 절반이 됩니다.</li>
        <li><b>가중치 감쇠</b>: 손실 $\\frac\\lambda2\\|\\theta\\|^2$ 만 있으면 기울기 흐름 $\\theta' = -\\lambda\\theta$ 로 가중치가 지수적으로 0을 향해 줄어듭니다.</li></ul>` },
    { kind: 'rigor', title: '해가 이것뿐인 이유',
      html: `<p><b>정리.</b> $y' = ky$ 의 모든 해는 $y = Ce^{kt}$ 꼴이다.</p>
        <p><b>증명.</b> $y$ 가 해라고 하고 $u(t) = y(t)e^{-kt}$ 를 보자. $u' = y'e^{-kt} - kye^{-kt} = (ky - ky)e^{-kt} = 0$. 따라서 $u$ 는 상수 $C$, 즉 $y = Ce^{kt}$. ∎</p>
        <p>이 증명은 $y = 0$ 인 점에서 나누지 않으므로 변수분리보다 깔끔하고, 평형해 $y = 0$ ($C = 0$)도 함께 포함합니다.</p>` },
  ],
  practice: { count: 6, generators },
};
