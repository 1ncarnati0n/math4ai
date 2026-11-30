// C1-U4 도함수의 응용 · 레슨 1: 직선 운동, 위치·속도·가속도 (AI★)
import { createGraph, COL, fmt } from '../../js/viz/graph.js';
import { randInt, pick } from '../../js/practice/engine.js';
import { terms } from '../../js/core/term.js';

const term = terms();
const sgn = (b) => (b < 0 ? `- ${-b}` : `+ ${b}`);
const mono = (c, v) => (c ? `${c < 0 ? '-' : '+'} ${Math.abs(c) === 1 ? '' : Math.abs(c)}${v}` : ''); // ±1 계수는 숫자 생략
const poly3 = (p, q, r) => `${p === 1 ? '' : p === -1 ? '-' : p}t^3 ${mono(q, 't^2')} ${mono(r, 't')}`;

// s(t) = t^3 - 6t^2 + 9t: t = 1, 3 에서 멈추고 방향을 바꾼다
const S = t => t ** 3 - 6 * t * t + 9 * t, V = t => 3 * t * t - 12 * t + 9, A = t => 6 * t - 12;
const TRACK = -0.7, TMAX = 4.2;
let gen = 0;

function motionDraw(g, s) {
  const t = s.t;
  g.fn(S, COL.f, 2.5, null, 0, TMAX);
  if (s.showV) g.fn(V, COL.df, 2, [6, 4], 0, TMAX);
  if (s.showA) g.fn(A, COL.ddf, 2, [2, 3], 0, TMAX);
  g.vline(t, COL.axis, 1);
  // 왼쪽 세로 직선 = 입자가 실제로 움직이는 선
  g.segment(TRACK, -1, TRACK, 7, COL.ink, 1.5);
  for (let u = 0; u < t; u += 0.1) g.dot(TRACK - 0.15, S(u), 'rgba(61,123,217,0.35)', 2);
  g.segment(TRACK, S(t), t, S(t), 'rgba(61,123,217,0.4)', 1, [3, 3]);
  g.arrow(TRACK, S(t), TRACK, S(t) + V(t) * 0.25, COL.df, 3);
  g.dot(TRACK, S(t), COL.f, 8);
  g.dot(t, S(t), COL.f, 5);
  if (s.showV) g.dot(t, V(t), COL.df, 5);
  if (s.showA) g.dot(t, A(t), COL.ddf, 5);
  const v = V(t), a = A(t);
  const dir = Math.abs(v) < 0.05 ? '<b>정지</b> (방향을 바꾸는 순간)' : v > 0 ? '양의 방향(위)으로 이동' : '음의 방향(아래)으로 이동';
  const sp = Math.abs(v) < 0.05 || Math.abs(a) < 0.05 ? '' : v * a > 0 ? ' · <b>빨라지는 중</b> (v, a 부호 같음)' : ' · <b>느려지는 중</b> (v, a 부호 다름)';
  return `t = ${fmt(t, 2)}<br><span style="color:${COL.f}">위치 s = ${fmt(S(t), 2)}</span> · <span style="color:${COL.df}">속도 v = ${fmt(v, 2)}</span> · <span style="color:${COL.ddf}">가속도 a = ${fmt(a, 2)}</span><br>${dir}${sp}`;
}

/** s(t) = t^3 - 1.5(p+q)t^2 + 3pq t: v = 3(t - p)(t - q) */
const PQ = [[1, 3], [2, 4], [1, 5], [3, 5], [2, 6], [1, 7]];
const restCurve = ([p, q]) => ({ B: -1.5 * (p + q), C: 3 * p * q, s: t => t ** 3 - 1.5 * (p + q) * t * t + 3 * p * q * t, v: t => 3 * (t - p) * (t - q), a: t => 6 * t - 3 * (p + q) });

const generators = [
  rng => { // 속도
    const p = pick(rng, [1, -1, 2]), q = randInt(rng, -4, 4), r = randInt(rng, -6, 6), t0 = randInt(rng, 0, 3);
    const v = 3 * p * t0 * t0 + 2 * q * t0 + r;
    return {
      kind: 'numeric', answer: v, expected: String(v),
      prompt: `직선 위를 움직이는 입자의 위치가 $s(t) = ${poly3(p, q, r)}$ 일 때, $t = ${t0}$ 에서의 속도 $v(${t0})$ 는?`,
      hints: ['속도는 위치의 도함수: $v(t) = s\'(t)$', `$v(t) = ${3 * p}t^2 ${q ? sgn(2 * q) + 't' : ''} ${r ? sgn(r) : ''}$`],
      solution: `$v(${t0}) = ${3 * p}(${t0})^2 + (${2 * q})(${t0}) + (${r}) = ${v}$`,
    };
  },
  rng => { // 가속도
    const p = pick(rng, [1, -1, 2]), q = randInt(rng, -4, 4), r = randInt(rng, -6, 6), t0 = randInt(rng, 0, 4);
    const a = 6 * p * t0 + 2 * q;
    return {
      kind: 'numeric', answer: a, expected: String(a),
      prompt: `위치가 $s(t) = ${poly3(p, q, r)}$ 일 때, $t = ${t0}$ 에서의 가속도 $a(${t0})$ 는?`,
      hints: ['가속도는 속도의 도함수, 즉 위치의 이계도함수: $a(t) = s\'\'(t)$', `$v(t) = ${3 * p}t^2 ${q ? sgn(2 * q) + 't' : ''} ${r ? sgn(r) : ''}$, $a(t) = ${6 * p}t ${q ? sgn(2 * q) : ''}$`],
      solution: `$a(${t0}) = ${6 * p}\\cdot ${t0} ${q ? sgn(2 * q) : ''} = ${a}$`,
    };
  },
  rng => { // 처음 멈추는 시각
    const [p, q] = pick(rng, PQ), { B, C } = restCurve([p, q]);
    return {
      kind: 'numeric', answer: p, expected: String(p),
      prompt: `$s(t) = t^3 ${sgn(B)}t^2 ${sgn(C)}t$ $(t \\ge 0)$ 인 입자가 <b>처음으로</b> 멈추는(방향을 바꾸는) 시각 $t$ 는? ($t = 0$ 제외)`,
      hints: ['멈춘다 = 속도가 0', `$v(t) = 3t^2 ${sgn(2 * B)}t ${sgn(C)} = 3(t^2 ${sgn(-(p + q))}t + ${p * q})$ 을 인수분해하세요.`],
      solution: `$v(t) = 3(t - ${p})(t - ${q}) = 0$ 이므로 $t = ${p}, ${q}$. 처음은 $t = ${p}$ 이고, 그 앞뒤로 $v$ 의 부호가 바뀌어 방향이 바뀝니다.`,
    };
  },
  rng => { // 빨라지는가 느려지는가
    const [p, q] = pick(rng, PQ), { B, C, v, a } = restCurve([p, q]), mid = (p + q) / 2;
    const t0 = pick(rng, [p / 2, (p + mid) / 2, (mid + q) / 2, q + 1]);
    const ans = v(t0) * a(t0) > 0 ? 0 : 1;
    const choices = ['빨라지고 있다 (속력 증가)', '느려지고 있다 (속력 감소)'];
    return {
      kind: 'choice', choices, answer: String(ans), expected: String(ans),
      prompt: `$s(t) = t^3 ${sgn(B)}t^2 ${sgn(C)}t$ 인 입자는 $t = ${t0}$ 에서?`,
      hints: ['속력 $|v|$ 는 $v$ 와 $a$ 의 부호가 같으면 커지고, 다르면 작아집니다.', `$v(${t0}) = ${fmt(v(t0), 3)}$, $a(${t0}) = ${fmt(a(t0), 3)}$`],
      solution: `$v = ${fmt(v(t0), 3)}$, $a = ${fmt(a(t0), 3)}$: 부호가 ${ans ? '다르므로 느려지고' : '같으므로 빨라지고'} 있습니다.`,
    };
  },
  rng => { // 그림 조작: 멈춘 순간
    const [p, q] = pick(rng, PQ), { B, C, s } = restCurve([p, q]), T = q + 1.5;
    let lo = 0, hi = 0; for (let i = 0; i <= 100; i++) { const y = s(T * i / 100); lo = Math.min(lo, y); hi = Math.max(hi, y); }
    const pad = (hi - lo) * 0.12;
    return {
      kind: 'manipulate',
      prompt: `위치 그래프 $s(t) = t^3 ${sgn(B)}t^2 ${sgn(C)}t$ 위의 점을 끌어 입자가 <b>잠깐 멈춘</b> 순간 중 하나로 옮기세요.`,
      mount: el => createGraph(el, { width: 380, height: 280, x: [-0.3, T], y: [lo - pad, hi + pad],
        points: [{ id: 't', x: (p + q) / 2 + 0.3, color: COL.f, label: 't', draggable: true, on: s, min: 0, max: T, snap: 0.05 }],
        draw: (g, st) => { g.fn(s, COL.f, 2.5, null, 0, T); g.tangent(s, st.points.t.x, COL.tan, 1.5); return `t = ${fmt(st.points.t.x, 2)}`; } }),
      check: api => [p, q].some(r => Math.abs(api.get().t - r) < 0.06),
      expected: { get: () => ({ t: p }) },
      hints: ['멈춘 순간 = 속도 0 = 위치 그래프의 접선이 수평인 곳', '그래프의 봉우리나 골짜기를 찾으세요.'],
      solution: `$v(t) = 3(t - ${p})(t - ${q})$ 이므로 $t = ${p}$ (봉우리) 또는 $t = ${q}$ (골짜기)에서 멈춥니다.`,
    };
  },
];

export default {
  id: 'c1u4-01',
  title: '직선 운동: 위치·속도·가속도',
  skill: 'c1u4.motion',
  sections: [
    { kind: 'hook', title: '먼저 예측해 보기',
      html: '<p>엘리베이터가 위로 올라가다가 점점 느려져 멈추고, 다시 내려옵니다. 멈춘 그 순간 엘리베이터의 속도는 0입니다. 그렇다면 그 순간의 <b>가속도</b>도 0일까요?</p>' },
    { kind: 'explore', title: '움직이는 입자와 세 그래프',
      html: `<p>입자는 왼쪽 세로 직선 위에서만 움직이고, 오른쪽은 그 위치를 시간에 따라 펼친 그래프 $s(t) = t^3 - 6t^2 + 9t$ 입니다. "재생"을 누르거나 $t$ 슬라이더를 움직여 보세요. 빨간 화살표는 속도입니다.</p>
        <ul><li>입자가 방향을 바꾸는 순간, 위치 그래프의 접선은 어떤 모양인가요?</li><li>속도·가속도 그래프를 켜고, 두 값의 부호가 같을 때와 다를 때를 비교해 보세요.</li></ul>`,
      mount: el => createGraph(el, { x: [-1.2, 4.4], y: [-6, 12], state: { t: 0.4, showV: true, showA: false },
        controls: `<label class="row">t <input type="range" min="0" max="${TMAX}" step="0.01" data-s="t"></label>
          <label class="row"><input type="checkbox" data-s="showV"> 속도 v(t) 그래프</label>
          <label class="row"><input type="checkbox" data-s="showA"> 가속도 a(t) 그래프</label>
          <div class="row"><button class="primary" data-act="play">▶ 재생</button></div>`,
        actions: { play: api => { const my = ++gen; api.animate(u => { if (my === gen) api.state.t = +(u * TMAX).toFixed(3); }, 7000); } },
        draw: motionDraw }) },
    { kind: 'explain', title: '핵심 아이디어',
      html: `<p class="big-idea">${term('속도', 'velocity')}는 위치의 순간 변화율, ${term('가속도', 'acceleration')}는 속도의 순간 변화율이다: $v = s'$, $a = v' = s''$.</p>
        <ul><li>$v > 0$: 양의 방향으로, $v < 0$: 음의 방향으로 이동. $v$ 의 부호가 바뀌는 순간 방향을 바꿉니다(그때 $v = 0$).</li>
        <li>${term('속력', 'speed')} $= |v|$. $v$ 와 $a$ 의 부호가 같으면 빨라지고, 다르면 느려집니다.</li>
        <li>멈춘 순간에도 가속도는 0이 아닐 수 있습니다. 공을 위로 던지면 꼭대기에서 $v = 0$ 이지만 $a = -g$ 입니다.</li>
        <li>${term('변위', 'displacement')}는 $s(t_2) - s(t_1)$, 이동 거리는 방향을 바꾼 구간마다 나눠 절댓값을 더한 것입니다.</li></ul>` },
    { kind: 'example', title: '풀이 예제',
      steps: [
        '문제: $s(t) = t^3 - 6t^2 + 9t$ ($0 \\le t \\le 4$)의 운동을 분석하라.',
        '$v(t) = 3t^2 - 12t + 9 = 3(t - 1)(t - 3)$, $a(t) = 6t - 12$.',
        '$t = 1, 3$ 에서 멈춤. $0 < t < 1$: $v > 0$ (위로), $1 < t < 3$: $v < 0$ (아래로), $t > 3$: $v > 0$ (다시 위로).',
        '$t = 1.5$: $v = -2.25 < 0$, $a = -3 < 0$ 으로 부호가 같아 빨라지는 중. $t = 2.5$: $v < 0$, $a = 3 > 0$ 이라 느려지는 중.',
        '변위 $s(4) - s(0) = 4$, 이동 거리 $= |4 - 0| + |0 - 4| + |4 - 0| = 12$ ($s(1) = 4,\\ s(3) = 0,\\ s(4) = 4$).',
      ] },
    { kind: 'ai', level: 'star', title: 'AI 연결: 모멘텀 최적화기는 물리 시뮬레이션이다',
      html: `<ul><li>모멘텀 경사하강법은 파라미터를 <b>위치</b>, 기울기의 반대 $-\\nabla L$ 을 <b>힘(가속도)</b>, 누적된 이동량을 <b>속도</b>로 보는 공의 운동입니다: $v \\leftarrow \\beta v - \\eta\\nabla L$, $w \\leftarrow w + v$. 많은 교재와 구현에서 이 누적 변수를 아예 velocity(속도)라고 부릅니다.</li>
        <li>속도가 있으면 기울기가 0인 평평한 곳이나 작은 언덕을 관성으로 지나갈 수 있습니다(단원 5의 경사하강법 놀이터에서 확인).</li>
        <li><b>학습 곡선 읽기</b>: 손실을 시간에 따른 "위치"로 보면, 1차 변화율은 개선 속도, 2차 변화율은 개선이 둔화되는 정도입니다. 학습률을 줄이거나 조기 종료를 판단할 때 쓰는 신호입니다.</li></ul>` },
    { kind: 'code', title: '측정한 위치에서 속도·가속도 추정하기',
      html: '<p>센서가 0.1초마다 위치를 잰다고 하고, 차분(<code>np.gradient</code>)으로 속도와 가속도를 추정합니다. 측정 잡음을 넣으면 가속도 추정이 얼마나 나빠지는지 보세요.</p>',
      code: `import numpy as np

t = np.arange(0, 4.01, 0.1)
s = t**3 - 6*t**2 + 9*t                 # 실제 위치
noise = 0.0                              # 0.01, 0.05 로 바꿔 보세요
s_meas = s + noise * np.random.randn(len(t))

v_est = np.gradient(s_meas, t, edge_order=2)         # 1차 차분 ≈ 속도
a_est = np.gradient(v_est, t, edge_order=2)          # 2차 차분 ≈ 가속도
v_true, a_true = 3*t**2 - 12*t + 9, 6*t - 12

for k in [0, 10, 15, 30]:
    print(f"t={t[k]:.1f}  v≈{v_est[k]:7.3f} (참 {v_true[k]:7.3f})   a≈{a_est[k]:7.3f} (참 {a_true[k]:7.3f})")
print("속도 최대 오차:", np.abs(v_est - v_true).max().round(4))
print("가속도 최대 오차:", np.abs(a_est - a_true).max().round(4))` },
    { kind: 'rigor', title: '정의와 "빨라짐" 판정의 근거',
      html: `<p><b>정의.</b> 순간 속도는 평균 속도의 극한: $v(t) = \\displaystyle\\lim_{h\\to0}\\frac{s(t + h) - s(t)}{h} = s'(t)$, 가속도는 $a(t) = v'(t)$.</p>
        <p><b>정리.</b> $v(t) \\ne 0$ 일 때, $v(t)a(t) > 0$ 이면 속력이 증가하고 $v(t)a(t) < 0$ 이면 감소한다.</p>
        <p><b>증명.</b> 속력의 제곱 $v^2$ 의 도함수는 연쇄 법칙으로 $\\frac{d}{dt}v^2 = 2v\\,v' = 2va$. 따라서 $va > 0$ 이면 $v^2$, 곧 $|v| = \\sqrt{v^2}$ 이 증가하고, $va < 0$ 이면 감소한다. ∎</p>
        <p><b>이동 거리.</b> $v$ 의 부호가 바뀌는 시각 $t_1 < \\dots < t_k$ 로 구간을 나누면 각 조각에서 $s$ 가 단조이므로, 이동 거리 $= \\sum |s(t_{i+1}) - s(t_i)|$. 나중에 적분으로 $\\int |v|\\,dt$ 라고 쓰게 됩니다.</p>` },
  ],
  practice: { count: 6, generators },
};
