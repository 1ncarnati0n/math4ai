// C1-U4 도함수의 응용 · 레슨 1: 직선 운동, 위치·속도·가속도 (AI★)
// 카드형(2026-12): 위치 표 → 순간속도 → 부호와 방향 → 속력과 빨라짐 판정(유도) → 변위와 이동 거리 순서.
// 범위: 직선 위 운동의 미분. 이동 거리를 적분으로 쓰는 것은 적분 단원에서 다룬다.
import { createGraph, COL, fmt } from '../../js/viz/graph.js';
import { P as PAL } from '../../js/viz/palette.js';
import { randInt, pick, shuffle } from '../../js/practice/engine.js';
import { terms } from '../../js/core/term.js';

const term = terms();
const c = (col, s) => `<span style="color:${col}">${s}</span>`; // 그림 속 색과 같은 색으로 글자 칠하기
const num = x => String(+x.toFixed(6)); // 부동소수점 꼬리 제거
const sgn = (b) => (b < 0 ? `- ${-b}` : `+ ${b}`);
const mono = (k, v) => (k ? `${k < 0 ? '-' : '+'} ${Math.abs(k) === 1 ? '' : Math.abs(k)}${v}` : ''); // ±1 계수는 숫자 생략
const poly3 = (p, q, r) => `${p === 1 ? '' : p === -1 ? '-' : p}t^3 ${mono(q, 't^2')} ${mono(r, 't')}`;

// s(t) = t^3 - 6t^2 + 9t: t = 1, 3 에서 멈추고 방향을 바꾼다
const S = t => t ** 3 - 6 * t * t + 9 * t, V = t => 3 * t * t - 12 * t + 9, A = t => 6 * t - 12;
const TRACK = -0.7, TMAX = 4.2;
let gen = 0;

// ---------- 숫자로 먼저: 위치 표와 t = 2 근처 평균속도 ----------
const TS = [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4];
const posTable = `<table class="numtab">
  <tr><th>시각 $t$</th>${TS.map(t => `<td>${t}</td>`).join('')}</tr>
  <tr><th>위치 $s(t)$</th>${TS.map(t => `<td>${num(S(t))}</td>`).join('')}</tr></table>`;
const HS = [1, 0.1, 0.01, 0.001];
const avg2 = h => (S(2 + h) - S(2)) / h; // = -3 + h²
const avgTable = `<table class="numtab">
  <tr><th>간격 $h$</th>${HS.map(h => `<td>${h}</td>`).join('')}</tr>
  <tr><th>$\\dfrac{s(2+h) - s(2)}{h}$</th>${HS.map(h => `<td>${num(avg2(h))}</td>`).join('')}</tr>
  <tr><th>간격 $h$</th>${HS.map(h => `<td>${-h}</td>`).join('')}</tr>
  <tr><th>$\\dfrac{s(2+h) - s(2)}{h}$</th>${HS.map(h => `<td>${num(avg2(-h))}</td>`).join('')}</tr></table>`;

// ---------- 빨라짐/느려짐 표 ----------
const TQ = [0.5, 1.5, 2.5, 3.5];
const word = t => (V(t) * A(t) > 0 ? '빨라짐' : '느려짐');
const speedTable = `<table class="numtab">
  <tr><th>시각 $t$</th>${TQ.map(t => `<td>${t}</td>`).join('')}</tr>
  <tr><th>${c(COL.df, '속도 $v$')}</th>${TQ.map(t => `<td>${num(V(t))}</td>`).join('')}</tr>
  <tr><th>${c(COL.ddf, '가속도 $a$')}</th>${TQ.map(t => `<td>${num(A(t))}</td>`).join('')}</tr>
  <tr><th>속력 $|v|$, 0.1초 뒤</th>${TQ.map(t => `<td>${num(Math.abs(V(t)))} → ${num(Math.abs(V(t + 0.1)))}</td>`).join('')}</tr>
  <tr><th>판정</th>${TQ.map(t => `<td>${word(t)}</td>`).join('')}</tr></table>`;

// '직접 해 보기' 두 카드가 같은 그림을 쓴다. showA: 가속도 그래프를 켠 채로 시작
const motionGraph = (el, showA) => createGraph(el, { x: [-1.2, 4.4], y: [-6, 12], state: { t: 0.4, showV: true, showA },
  controls: `<label class="row">t <input type="range" min="0" max="${TMAX}" step="0.01" data-s="t"></label>
    <label class="row"><input type="checkbox" data-s="showV"> 속도 v(t) 그래프</label>
    <label class="row"><input type="checkbox" data-s="showA"> 가속도 a(t) 그래프</label>
    <div class="row"><button class="primary" data-act="play">재생</button></div>`,
  actions: { play: api => { const my = ++gen; api.animate(u => { if (my === gen) api.state.t = +(u * TMAX).toFixed(3); }, 7000); } },
  draw: motionDraw });
function motionDraw(g, s) {
  const t = s.t;
  g.fn(S, COL.f, 2.5, null, 0, TMAX);
  if (s.showV) g.fn(V, COL.df, 2, [6, 4], 0, TMAX);
  if (s.showA) g.fn(A, COL.ddf, 2, [2, 3], 0, TMAX);
  g.vline(t, COL.axis, 1);
  // 왼쪽 세로 직선 = 입자가 실제로 움직이는 선
  g.segment(TRACK, -1, TRACK, 7, COL.f, 1.5);
  for (let u = 0; u < t; u += 0.1) g.dot(TRACK - 0.15, S(u), PAL.inkSoft, 2.5);
  g.segment(TRACK, S(t), t, S(t), COL.gray, 1, [3, 3]);
  g.arrow(TRACK, S(t), TRACK, S(t) + V(t) * 0.25, COL.df, 3);
  g.dot(TRACK, S(t), COL.f, 8);
  g.dot(t, S(t), COL.f, 5);
  if (s.showV) g.dot(t, V(t), COL.df, 5);
  if (s.showA) g.dot(t, A(t), COL.ddf, 5);
  const v = V(t), a = A(t);
  const dir = Math.abs(v) < 0.05 ? '<b>정지</b> (방향을 바꾸는 순간)' : v > 0 ? '양의 방향(위)으로 이동' : '음의 방향(아래)으로 이동';
  const sp = Math.abs(v) < 0.05 || Math.abs(a) < 0.05 ? '' : v * a > 0 ? ' · <b>빨라지는 중</b> (v, a 부호 같음)' : ' · <b>느려지는 중</b> (v, a 부호 다름)';
  return `t = ${fmt(t, 2)}<br>${c(COL.f, `위치 s = ${fmt(S(t), 2)}`)} · ${c(COL.df, `속도 v = ${fmt(v, 2)}`)} · ${c(COL.ddf, `가속도 a = ${fmt(a, 2)}`)}<br>${dir}${sp}`;
}

// 속도 그래프와 부호: 위(양수) 영역과 아래(음수) 영역을 칠한다
function signDraw(g) {
  g.fillUnder(V, 0, 4, PAL.blueSoft, PAL.orangeSoft);
  g.fn(V, COL.df, 2.5, null, 0, 4.2);
  g.dot(1, 0, COL.f, 5); g.dot(3, 0, COL.f, 5);
  g.text(1, 0, 't = 1', COL.f); g.text(3, 0, 't = 3', COL.f);
  return `${c(COL.df, '$v(t) = 3t^2 - 12t + 9 = 3(t-1)(t-3)$')}`;
}

// 속도와 속력
function speedDraw(g, s) {
  g.fn(V, COL.df, 2, [6, 4], 0, 4.2);
  g.fn(t => Math.abs(V(t)), COL.sec, 3, null, 0, 4.2);
  const t = s.t;
  g.vline(t, COL.axis, 1);
  g.dot(t, V(t), COL.df, 5); g.dot(t, Math.abs(V(t)), COL.sec, 6);
  return `t = ${fmt(t, 2)} · ${c(COL.df, `속도 v = ${fmt(V(t), 2)}`)} · ${c(COL.sec, `속력 |v| = ${fmt(Math.abs(V(t)), 2)}`)}`;
}

// 변위와 이동 거리: 가로 = 위치, 세로 = 시간(아래로 흐름)
function pathDraw(g, s) {
  const T = s.T, n = 400;
  let dist = 0;
  g.hline(0, COL.axis, 1, null);
  for (let i = 0; i < n; i++) {
    const t0 = T * i / n, t1 = T * (i + 1) / n;
    g.segment(S(t0), -t0, S(t1), -t1, COL.f, 2.5);
    dist += Math.abs(S(t1) - S(t0));
  }
  for (const tt of [1, 3]) if (tt <= T) { g.dot(S(tt), -tt, COL.df, 6); g.text(S(tt), -tt, `t=${tt} 방향 전환`, COL.df, 12); }
  g.dot(0, 0, COL.f, 5); g.text(0, 0, '출발', COL.f, 12);
  g.dot(S(T), -T, COL.tan, 7);
  g.arrow(0, 0.35, S(T), 0.35, COL.sec, 2.5);
  return `t = 0 → ${fmt(T, 2)} <span class="muted">(세로 눈금 −1은 t = 1초)</span><br>${c(COL.sec, `변위 $s(${fmt(T, 2)}) - s(0) = ${fmt(S(T) - S(0), 3)}$`)}<br>
    이동 거리(실제로 지나온 길) $= ${fmt(dist, 3)}$`;
}

// 위로 던진 공: s = 19.6t - 4.9t²
const BS = t => 19.6 * t - 4.9 * t * t, BV = t => 19.6 - 9.8 * t;

/** s(t) = t^3 - 1.5(p+q)t^2 + 3pq t: v = 3(t - p)(t - q) */
const PQ = [[1, 3], [2, 4], [1, 5], [3, 5], [2, 6], [1, 7]];
const restCurve = ([p, q]) => ({ B: -1.5 * (p + q), C: 3 * p * q, s: t => t ** 3 - 1.5 * (p + q) * t * t + 3 * p * q * t, v: t => 3 * (t - p) * (t - q), a: t => 6 * t - 3 * (p + q) });

const WHY = [ // "왜?"를 묻는 개념 문제: [질문, 정답, 오답들, 해설]
  ['공을 위로 던지면 꼭대기에서 $v = 0$ 인데도 가속도가 $-9.8$ m/s² 인 이유는?',
    '가속도는 속도의 "값"이 아니라 속도가 "변하는 빠르기"이고, 꼭대기에서도 속도는 양수에서 음수로 계속 변하고 있기 때문',
    ['꼭대기에서는 공이 멈춰 있으므로 사실 가속도도 0이다', '가속도는 위치가 0일 때만 0이 되기 때문', '속도가 0이면 가속도는 항상 음수가 되기 때문'],
    '꼭대기 직전 속도는 작은 양수, 직후는 작은 음수입니다. 속도가 0을 "지나가는" 중일 뿐 멈춰 있는 것이 아니므로, 속도가 0이라는 사실만으로 가속도가 0이 되지는 않습니다. 실제로 중력은 꼭대기에서도 그대로 작용해 가속도는 내내 $-9.8$ m/s² 입니다.'],
  ['$v \\lt 0$ 이고 $a \\lt 0$ 인 물체가 빨라지고 있다고 판정하는 이유는?',
    '속력의 제곱 $v^2$ 의 변화율이 $2va$ 이고, 부호가 같은 두 수의 곱은 양수이므로 속력이 커지기 때문',
    ['가속도가 음수면 항상 느려지기 때문에, 사실 느려지고 있다', '속도가 음수면 항상 빨라지기 때문', '속도와 가속도는 언제나 부호가 같기 때문'],
    '$\\frac{d}{dt}v^2 = 2v\\,a$ 입니다. $v$ 와 $a$ 가 둘 다 음수면 곱이 양수라 $v^2$, 곧 속력 $|v|$ 이 커집니다. 음의 방향으로 달리는 물체를 같은 음의 방향으로 미는 상황입니다.'],
  ['이동 거리를 구할 때 $|s(T) - s(0)|$ 만 계산하면 안 되는 이유는?',
    '중간에 방향을 바꾸면 갔다가 되돌아온 길이 서로 상쇄되어 변위만 남기 때문',
    ['$s(T)$ 와 $s(0)$ 의 부호가 다를 수 있기 때문', '이동 거리는 항상 변위의 두 배이기 때문', '위치 함수가 연속이 아닐 수 있기 때문'],
    '변위는 양 끝 위치만 봅니다. 방향을 바꾼 시각(속도가 0이 되고 부호가 바뀌는 시각)마다 구간을 나누고, 구간별 변위의 절댓값을 더해야 실제로 지나온 길이 됩니다.'],
  ['입자가 방향을 바꾸는 시각을 찾을 때 "$v = 0$ 인 시각"에 더해 "$v$ 의 부호가 바뀌는지"까지 확인하는 이유는?',
    '$v = 0$ 이어도 부호가 그대로면 잠깐 멈췄다가 같은 방향으로 계속 가기 때문',
    ['$v = 0$ 인 시각은 항상 두 개씩 나오기 때문', '부호가 바뀌지 않으면 $v = 0$ 이 될 수 없기 때문', '가속도가 0인 시각과 구별하기 위해서'],
    '예: $s(t) = t^3$ 은 $t = 0$ 에서 $v = 3t^2 = 0$ 이지만 앞뒤로 $v \\ge 0$ 이라 계속 양의 방향으로 갑니다. 방향 전환은 $v$ 의 부호가 바뀌는 곳에서만 일어납니다.'],
];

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
  rng => { // 여러 단계: 이동 거리
    const [p, q] = pick(rng, PQ), { B, C, s } = restCurve([p, q]), T = q + 1;
    const sp = s(p), sq = s(q), sT = s(T), d = Math.abs(sp) + Math.abs(sq - sp) + Math.abs(sT - sq);
    const par = x => (x < 0 ? `(${x})` : `${x}`); // 빼는 수가 음수면 괄호
    return {
      kind: 'numeric', answer: d, expected: String(d),
      prompt: `위치가 $s(t) = t^3 ${sgn(B)}t^2 ${sgn(C)}t$ 인 입자가 $t = 0$ 부터 $t = ${T}$ 까지 실제로 지나온 <b>이동 거리</b>는?`,
      hints: [
        `1단계: 방향을 바꾸는 시각을 찾습니다. $v(t) = 3(t - ${p})(t - ${q})$ 이므로 $t = ${p}, ${q}$.`,
        `2단계: 나눈 구간의 끝 위치를 계산합니다. $s(0) = 0$, $s(${p}) = ${sp}$, $s(${q}) = ${sq}$, $s(${T}) = ${sT}$.`,
        '3단계: 구간마다 위치 변화의 절댓값을 구해 더합니다.',
      ],
      solution: `$|${sp} - 0| + |${sq} - ${par(sp)}| + |${sT} - ${par(sq)}| = ${Math.abs(sp)} + ${Math.abs(sq - sp)} + ${Math.abs(sT - sq)} = ${d}$. (반면 변위 $s(${T}) - s(0) = ${sT}$ 의 크기는 이보다 작습니다.)`,
    };
  },
  rng => { // "왜?" 개념 문제
    const [prompt, right, wrongs, why] = pick(rng, WHY);
    const choices = shuffle(rng, [right, ...wrongs]);
    const k = String(choices.indexOf(right));
    return { kind: 'choice', choices, answer: k, expected: k, prompt, hints: ['속도는 위치의 변화율, 가속도는 속도의 변화율이라는 정의로 돌아가 보세요.'], solution: why };
  },
];

export default {
  id: 'c1u4-01',
  title: '직선 운동: 위치·속도·가속도',
  skill: 'c1u4.motion',
  cards: [
    { tag: '생각해 보기', title: '멈춘 순간의 가속도',
      html: `<p>엘리베이터가 위로 올라가다가 점점 느려져 꼭대기 층에서 멈추고, 곧바로 다시 내려오기 시작한다고 해 봅시다. 방향이 바뀌는 그 순간 엘리베이터의 속도는 0입니다.</p>
        <p>그렇다면 그 순간의 <b>가속도</b>도 0일까요? "멈췄으니 아무것도 변하지 않는다"는 직관과 "곧 다시 움직이기 시작하니 무언가 변하고 있다"는 직관이 부딪힙니다.</p>
        <p>이번 레슨에서는 지금까지 배운 도함수를 움직임에 적용해 이 질문에 답합니다. 위치를 미분하면 속도, 속도를 미분하면 가속도가 됩니다. 이 두 줄로 움직임의 거의 모든 것을 읽어 낼 수 있습니다.</p>` },

    { tag: '왜 필요한가', title: '움직임을 함수 하나로',
      html: `<p>직선 위를 오가는 입자를 생각합니다. 직선에 눈금을 매기면 입자가 어디 있는지는 숫자 하나로 정해지고, 그 숫자는 시각 $t$ 에 따라 바뀝니다. 이것을 ${term('위치 함수', 'position function')} $s(t)$ 라고 부릅니다. 양수 쪽을 "위"(또는 오른쪽)로 정해 둡니다.</p>
        <p>함수 하나로 움직임 전체를 담았으니, 이제 질문을 함수에 대한 질문으로 바꿀 수 있습니다. "지금 얼마나 빨리, 어느 쪽으로 가나?"는 $s$ 의 순간변화율이고, "속도가 얼마나 빨리 바뀌나?"는 그 순간변화율의 순간변화율입니다.</p>
        <p>이번 레슨 내내 같은 예를 씁니다: $s(t) = t^3 - 6t^2 + 9t$ ($0 \\le t \\le 4$, 단위는 초와 미터). 다음 카드에서 이 입자가 실제로 어떻게 움직이는지 숫자로 먼저 봅니다.</p>` },

    { tag: '숫자로 먼저', title: '0.5초마다 위치를 찍어 보면',
      html: `<p>$s(t) = t^3 - 6t^2 + 9t$ 에 0.5초마다 시각을 넣어 위치를 계산하고, 시간에 따라 펼쳐 찍었습니다.</p>
        <p>주의할 점은 그래프의 곡선 모양이 입자가 지나간 길이 아니라는 것입니다. 입자는 한 직선 위만 오가고, 곡선은 "언제 어디에 있었나"를 기록한 것입니다.</p>`,
      mount: el => createGraph(el, { x: [-0.3, 4.4], y: [-1, 5.5], width: 480, height: 300,
        draw: g => { g.fn(S, COL.f, 2.5, null, 0, 4); for (const t of TS) g.dot(t, S(t), COL.f, 4); return `${c(COL.f, '위치 그래프 $s(t)$')}: 점은 다음 카드 표의 값입니다.`; } }) },

    { tag: '숫자로 먼저', title: '위치 표로 읽기',
      html: `<p>앞 카드의 점들을 표로 정리했습니다.</p>
        ${posTable}
        <p>위치가 0에서 4까지 올라갔다가($t = 1$), 다시 0까지 내려오고($t = 3$), 또 4로 올라갑니다. 입자는 직선 위에서 <b>두 번 방향을 바꿨습니다</b>.</p>` },

    { tag: '숫자로 먼저', title: 't = 2에서의 순간속도',
      html: `<p>$t = 2$ 에서 입자는 위치 2에 있고 내려가는 중입니다. 얼마나 빨리 내려갈까요? 도함수를 처음 배울 때와 같은 우회로를 씁니다. 짧은 간격 $h$ 동안의 <b>평균속도</b> $\\frac{s(2+h) - s(2)}{h}$ 를 계산하고 $h$ 를 줄여 봅니다.</p>
        ${avgTable}
        <p>양쪽 모두 같은 수로 모입니다. 값이 음수라는 것은 위치가 줄어드는 쪽, 즉 아래로 움직인다는 뜻입니다.</p>`,
      check: { kind: 'numeric', answer: -3, expected: '-3',
        prompt: '표를 보고, $t = 2$ 에서의 순간속도(m/s)를 추정하세요.',
        hint: '$h$ 가 0.01, 0.001로 줄 때 값이 어느 수에 붙어 가나요? 부호도 확인하세요.',
        why: '평균속도는 $-2, -2.99, -2.9999, \\ldots$ 로 $-3$ 에 다가갑니다. 실제로 전개하면 $\\frac{s(2+h) - s(2)}{h} = -3 + h^2$ 이라 극한은 정확히 $-3$ 입니다. $s\'(t) = 3t^2 - 12t + 9$ 에 $t = 2$ 를 넣어도 $12 - 24 + 9 = -3$ 입니다.' } },

    { tag: '직접 해 보기', title: '움직이는 입자와 세 그래프',
      html: `<p>왼쪽 세로 직선 위의 ${c(COL.f, '점')}이 실제 입자이고, 오른쪽은 그 ${c(COL.f, '위치 $s(t)$')}를 시간에 따라 펼친 그래프입니다. ${c(COL.df, '화살표')}는 그 순간의 속도입니다. "재생"을 누르거나 $t$ 슬라이더를 움직여 보세요. 입자가 방향을 바꾸는 순간 위치 그래프의 접선은 어떤 모양인가요?</p>`,
      mount: el => motionGraph(el, false) },

    { tag: '직접 해 보기', title: '속도와 가속도의 부호 비교하기',
      html: `<p>이번에는 ${c(COL.df, '속도')}와 ${c(COL.ddf, '가속도')} 그래프를 함께 켰습니다.</p>
        <p>$t$ 를 움직이며 두 값의 부호가 같을 때와 다를 때 입자가 빨라지는지 느려지는지 비교해 보세요.</p>`,
      mount: el => motionGraph(el, true) },

    { tag: '일반화', title: '속도는 위치의 도함수',
      html: `<p>$t = 2$ 에서 한 일을 아무 시각 $t$ 에서나 할 수 있도록 기호로 적습니다. 그 결과가 ${term('속도', 'velocity')}이고, 정의는 앞에서 배운 도함수의 정의와 똑같습니다.</p>
        <p class="big-idea">$$v(t) = \\lim_{h\\to 0}\\frac{s(t+h) - s(t)}{h} = s'(t)$$</p>
        <p>"다음 단계"를 눌러 각 부분이 움직임에서 무엇을 뜻하는지 읽어 봅시다.</p>`,
      steps: [
        `$s(t+h) - s(t)$: 시각 $t$ 부터 $h$ 초 동안 위치가 바뀐 양. 이것을 그 구간의 ${term('변위', 'displacement')}라고 부릅니다.`
          + ' 올라갔으면 양수, 내려갔으면 음수입니다.',
        '$\\dfrac{s(t+h) - s(t)}{h}$: 변위 ÷ 걸린 시간 = 그 구간의 <b>평균속도</b>. 위치 그래프에서는 할선의 기울기입니다.',
        '$\\lim_{h\\to 0}$: 구간을 한 순간으로 줄입니다. 평균속도가 모이는 값이 그 순간의 속도이고, 위치 그래프에서는 접선의 기울기입니다.',
        '단위: 위치가 m, 시간이 s이면 속도는 m/s 입니다. "1초당 몇 미터씩 위치가 바뀌나"를 뜻합니다.',
        `부호: $v > 0$ 이면 위치가 늘어나는 쪽(위)으로, $v \\lt 0$ 이면 줄어드는 쪽(아래)으로 움직입니다. 속도는 빠르기와 <b>방향</b>을 함께 담은 수입니다.`,
      ] },

    { tag: '일반화', title: '가속도는 속도의 도함수',
      html: `<p>속도도 시간에 따라 바뀌는 함수이므로 같은 방법을 한 번 더 쓸 수 있습니다. 속도의 순간변화율을 ${term('가속도', 'acceleration')}라고 합니다.</p>
        <p class="big-idea">$$a(t) = v'(t) = s''(t)$$</p>
        <p>단위는 (m/s)/s, 곧 m/s² 입니다. "1초마다 속도가 몇 m/s씩 바뀌나"를 뜻합니다. 예에서는 $v(t) = 3t^2 - 12t + 9$ 를 한 번 더 미분해 $a(t) = 6t - 12$ 입니다.</p>
        <p>가속도의 부호는 속도가 어느 쪽으로 바뀌는지를 말합니다. $a > 0$ 이면 속도가 커지는(양수 쪽으로 가는) 중이고, $a \\lt 0$ 이면 작아지는 중입니다. 여기서 "속도가 커진다"는 "더 빨라진다"와 다른 말입니다. 이 차이는 몇 장 뒤에서 자세히 다룹니다.</p>` },

    { tag: '일반화', title: '속도의 부호가 방향을 정한다',
      html: `<p>속도를 인수분해하면 $v(t) = 3(t-1)(t-3)$ 입니다. 두 인수의 부호만 보면 속도의 부호를 구간별로 알 수 있습니다.</p>
        <p>$0 \\le t \\lt 1$ 에서는 두 인수가 모두 음수라 ${c(COL.tan, '$v > 0$')}(위로), $1 \\lt t \\lt 3$ 에서는 한 인수만 음수라 ${c(COL.df, '$v \\lt 0$')}(아래로), $t > 3$ 에서는 다시 ${c(COL.tan, '$v > 0$')} 입니다. 위 그림에서 칠한 영역이 이 부호를 보여 줍니다.</p>`,
      mount: el => createGraph(el, { x: [-0.3, 4.4], y: [-5, 12], width: 480, height: 300, draw: signDraw }) },

    { tag: '일반화', title: '방향을 바꾸는 순간',
      html: `<p>입자가 방향을 바꾸는 순간은 속도의 부호가 바뀌는 순간이고, 속도가 연속이므로 그때 반드시 $v = 0$ 을 지납니다. 위치 그래프에서는 접선이 수평인 봉우리와 골짜기입니다.</p>`,
      check: { kind: 'choice', answer: 1, expected: '1',
        choices: ['$0 \\lt t \\lt 1$', '$1 \\lt t \\lt 3$', '$3 \\lt t \\lt 4$', '$0 \\lt t \\lt 4$ 내내'],
        prompt: '입자가 <b>아래로</b>(음의 방향으로) 움직이는 시간 구간은?',
        hint: '아래로 움직인다는 것은 속도가 음수라는 뜻입니다. $3(t-1)(t-3)$ 이 음수인 구간을 찾으세요.',
        why: '$1 \\lt t \\lt 3$ 에서 $t - 1 > 0$, $t - 3 \\lt 0$ 이라 곱이 음수입니다. 위치 표에서도 $s(1) = 4$ 에서 $s(3) = 0$ 으로 줄었습니다.' } },

    { tag: '일반화', title: '속도와 속력은 다르다',
      html: `<p>일상에서는 "속도"와 "속력"을 섞어 쓰지만 여기서는 구분합니다. ${term('속력', 'speed')}은 방향을 뺀 빠르기, 곧 속도의 절댓값 $|v(t)|$ 입니다. 속도계에 찍히는 숫자가 속력입니다.</p>
        <p>그림에서 ${c(COL.df, '점선')}이 속도, ${c(COL.sec, '실선')}이 속력입니다. 속도가 음수인 부분을 가로축 위로 뒤집으면 속력 그래프가 됩니다. $t = 2$ 에서 속도는 $-3$ 으로 가장 작지만, 속력은 3으로 그 구간에서 가장 큽니다.</p>`,
      mount: el => createGraph(el, { x: [-0.3, 4.4], y: [-5, 12], width: 480, height: 300, state: { t: 2 },
        controls: '<label class="row">t <input type="range" min="0" max="4.2" step="0.01" data-s="t"></label>',
        draw: speedDraw }) },

    { tag: '일반화', title: '작아지는 속도, 빨라지는 입자',
      html: `<p>그래서 "속도가 작아진다"와 "느려진다"는 다른 말입니다. $1 \\lt t \\lt 2$ 에서 속도는 $0 \\to -3$ 으로 작아지지만 속력은 $0 \\to 3$ 으로 커집니다. 입자는 빨라지고 있습니다.</p>
        <p>앞 카드의 그림에서 $t$ 를 1에서 2로 움직이며 점선은 내려가고 실선은 올라가는 것을 확인해 보세요.</p>` },

    { tag: '유도', title: '언제 빨라지고 언제 느려지나',
      html: `<p>속력 $|v|$ 이 커지는지 줄어드는지 판정하는 규칙을 직접 유도해 봅시다. 절댓값은 미분하기 불편하므로, 같은 정보를 담은 $v^2$ 을 대신 봅니다. $|v|$ 가 커지는 것과 $v^2$ 이 커지는 것은 같은 말입니다.</p>`,
      steps: [
        '<b>1단계.</b> $v^2$ 을 시간으로 미분합니다. $v$ 가 $t$ 의 함수이므로 연쇄법칙을 씁니다: $$\\frac{d}{dt}\\big(v^2\\big) = 2v \\cdot v\' = 2v\\,a.$$',
        '<b>2단계.</b> $v$ 와 $a$ 의 부호가 <b>같으면</b> $2va > 0$ 이므로 $v^2$ 이 증가하고, 따라서 속력이 커집니다. 빨라지는 중입니다.',
        '<b>3단계.</b> 부호가 <b>다르면</b> $2va \\lt 0$ 이므로 속력이 줄어듭니다. 느려지는 중입니다.',
        '<b>해석.</b> 가속도는 속도에 더해지는 "밀어 주는 방향"입니다. 가는 방향과 같은 쪽으로 밀면 빨라지고, 반대쪽으로 밀면 브레이크가 됩니다. 아래로($v \\lt 0$) 가는데 아래로($a \\lt 0$) 밀면 빨라집니다.',
        '<b>예.</b> $t = 1.5$: $v = -2.25$, $a = -3$, 부호가 같아 빨라짐. $t = 2.5$: $v = -2.25$, $a = 3$, 부호가 달라 느려짐. 같은 속도라도 가속도의 부호에 따라 판정이 갈립니다.',
      ] },

    { tag: '숫자로 먼저', title: '판정을 숫자로 확인하기',
      html: `<p>네 시각에서 속도와 가속도를 계산하고, 실제로 0.1초 뒤 속력이 어떻게 바뀌는지 나란히 놓았습니다.</p>
        ${speedTable}
        <p>규칙대로 부호가 같은 곳($t = 1.5, 3.5$)에서는 속력이 커지고, 다른 곳($t = 0.5, 2.5$)에서는 작아집니다.</p>` },

    { tag: '숫자로 먼저', title: '이유까지 판정하기',
      html: `<p>표의 첫 줄 $t = 0.5$ 를 골라, 빨라지는지 느려지는지와 그 이유를 함께 따져 봅시다.</p>`,
      check: { kind: 'choice', answer: 1, expected: '1',
        choices: ['$v > 0$ 이고 가속도도 양수라서 빨라진다', '$v > 0$ 인데 $a \\lt 0$ 이라서 느려진다', '$v \\lt 0$ 이라서 느려진다', '$a \\lt 0$ 이면 항상 느려지므로 느려진다'],
        prompt: '$t = 0.5$ 에서 입자는 위로 가고 있습니다. 빨라지는 중인가요, 느려지는 중인가요? 이유까지 맞는 것을 고르세요.',
        hint: '$v(0.5) = 3.75$, $a(0.5) = 6(0.5) - 12 = -9$ 입니다. 부호를 비교하세요.',
        why: '$v = 3.75 > 0$, $a = -9 \\lt 0$ 으로 부호가 다르므로 느려집니다. 위로 올라가는데 아래쪽으로 밀리는 상황이고, 실제로 $t = 1$ 에서 멈춥니다. 마지막 보기처럼 "$a \\lt 0$ 이면 항상 느려진다"는 틀렸습니다. $t = 1.5$ 에서는 $a \\lt 0$ 인데도 빨라졌습니다.' } },

    { tag: '일반화', title: '변위와 이동 거리',
      html: `<p>두 시각 사이의 ${term('변위', 'displacement')}는 위치의 변화 $s(t_2) - s(t_1)$ 입니다. 처음과 끝만 봅니다. 반면 <b>이동 거리</b>는 실제로 지나온 길의 길이라서, 갔다가 되돌아온 길도 모두 셉니다.</p>
        <p>그림은 입자의 경로를 옆으로 펼친 것입니다. 가로가 위치, 세로가 시간(아래로 흐름)이고, ${c(COL.df, '점')}은 방향을 바꾼 곳입니다. 슬라이더로 끝 시각을 바꿔 보세요.</p>`,
      mount: el => createGraph(el, { x: [-0.8, 6], y: [-4.4, 0.8], width: 480, height: 300, state: { T: 4 },
        controls: '<label class="row">끝 시각 T <input type="range" min="0.1" max="4" step="0.05" data-s="T"><b data-out="T"></b></label>',
        draw: pathDraw }) },

    { tag: '일반화', title: '이동 거리 구하기',
      html: `<p>이동 거리를 구하는 방법은 이렇습니다. 방향을 바꾸는 시각($v$ 의 부호가 바뀌는 시각)으로 구간을 나누면, 각 구간 안에서는 한 방향으로만 움직이므로 그 구간의 변위의 절댓값이 곧 지나온 길입니다. 이것들을 더합니다.</p>`,
      check: { kind: 'numeric', answer: 12, expected: '12',
        prompt: '$t = 0$ 부터 $t = 4$ 까지의 이동 거리(m)는? 위치 표의 $s(0) = 0$, $s(1) = 4$, $s(3) = 0$, $s(4) = 4$ 를 쓰세요.',
        hint: '구간 $[0, 1]$, $[1, 3]$, $[3, 4]$ 에서 각각 얼마나 움직였는지 절댓값으로 구해 더하세요.',
        why: '$|4 - 0| + |0 - 4| + |4 - 0| = 4 + 4 + 4 = 12$. 반면 변위는 $s(4) - s(0) = 4$ 뿐입니다. 올라갔다 내려온 8 m가 변위에서는 상쇄되었습니다.' } },

    { tag: '흔한 오해', title: '정지와 가속도에 대한 오해',
      html: `<div class="note warn"><b>오해 1. "속도가 0이면 가속도도 0이다"</b>
          처음 질문의 답입니다. 아닙니다. 방향을 바꾸는 순간에도 속도는 양수에서 음수로(또는 반대로) <b>지나가는 중</b>이라 계속 변하고 있고, 속도가 0이라고 해서 그 변화율까지 0일 이유는 없습니다. 예에서 $t = 1$ 이면 $v = 0$ 이지만 $a = -6$ 입니다. 엘리베이터도, 위로 던진 공도 꼭대기에서 가속도가 0이 아닙니다.</div>
        <div class="note warn"><b>오해 2. "가속도가 음수면 느려진다"</b>
          가속도의 부호는 속도가 <b>작아지는지</b>를 말할 뿐, 속력이 줄어드는지는 속도의 부호와 함께 봐야 합니다. $t = 1.5$ 에서 $a = -3 \\lt 0$ 이지만 입자는 아래로 빨라지고 있습니다.</div>` },

    { tag: '흔한 오해', title: '그래프와 거리에 대한 오해',
      html: `<div class="note warn"><b>오해 3. "위치 그래프의 모양이 입자가 지나간 길이다"</b>
          입자는 직선 위만 오갑니다. 그래프의 봉우리는 "높은 곳을 넘었다"가 아니라 "그 시각에 위치가 가장 컸고 거기서 되돌아왔다"는 뜻입니다. 가로축은 공간이 아니라 시간입니다.</div>
        <div class="note warn"><b>오해 4. "이동 거리 = 나중 위치 − 처음 위치"</b>
          그것은 변위입니다. 중간에 방향을 바꾸면 이동 거리는 변위보다 큽니다. $[0, 4]$ 에서 변위는 4, 이동 거리는 12였습니다. 방향을 한 번도 바꾸지 않을 때만 둘의 크기가 같습니다.</div>` },

    { tag: '풀이 예제', title: '운동 전체를 분석하기',
      html: '<p>문제: $s(t) = t^3 - 6t^2 + 9t$ ($0 \\le t \\le 4$)인 입자의 운동을 분석하라. 언제 어느 쪽으로 가는지, 언제 빨라지는지, 변위와 이동 거리는 얼마인지 구한다. 먼저 직접 해 본 뒤 단계를 펼쳐 보세요.</p>',
      steps: [
        '미분 두 번: $v(t) = 3t^2 - 12t + 9 = 3(t-1)(t-3)$, $a(t) = 6t - 12 = 6(t-2)$.',
        '방향: $v = 0$ 인 시각은 $t = 1, 3$. $[0, 1)$ 위로, $(1, 3)$ 아래로, $(3, 4]$ 다시 위로. 두 시각 모두 앞뒤로 부호가 바뀌므로 실제로 방향을 바꿉니다.',
        '가속도의 부호: $t \\lt 2$ 이면 $a \\lt 0$, $t > 2$ 이면 $a > 0$.',
        '빨라짐/느려짐: 경계 $t = 1, 2, 3$ 으로 나누어 $v$ 와 $a$ 의 부호를 비교합니다. $(0, 1)$: $+,-$ 느려짐. $(1, 2)$: $-,-$ 빨라짐. $(2, 3)$: $-,+$ 느려짐. $(3, 4)$: $+,+$ 빨라짐.',
        '거리: $s(0) = 0$, $s(1) = 4$, $s(3) = 0$, $s(4) = 4$. 변위 $= 4$, 이동 거리 $= 4 + 4 + 4 = 12$.',
        '점검: 멈추기 직전($t$ 가 1이나 3 바로 앞)에는 언제나 느려지고, 멈춘 직후에는 빨라집니다. 실제 움직임과 맞는 그림입니다.',
      ] },

    { tag: '풀이 예제', title: '위로 던진 공',
      html: '<p>문제: 공을 위로 던졌더니 $t$ 초 뒤 높이가 $s(t) = 19.6t - 4.9t^2$ (m) 였다. 공이 가장 높이 올라가는 시각과 높이, 그리고 다시 땅에 닿을 때의 속도를 구하라.</p>',
      mount: el => createGraph(el, { x: [-0.3, 4.4], y: [-22, 24], width: 480, height: 300,
        draw: g => { g.fn(BS, COL.f, 2.5, null, 0, 4); g.fn(BV, COL.df, 2, [6, 4], 0, 4); g.hline(-9.8, COL.ddf, 2, [2, 3]);
          g.dot(2, 19.6, COL.f, 5); g.dot(2, 0, COL.df, 5); g.dot(4, -19.6, COL.df, 5);
          return `${c(COL.f, '높이 $s(t)$')} · ${c(COL.df, '속도 $v(t)$')} · ${c(COL.ddf, '가속도 $a = -9.8$')}`; } }),
      steps: [
        '미분: $v(t) = 19.6 - 9.8t$, $a(t) = -9.8$. 가속도는 처음부터 끝까지 일정한 음수입니다. 중력이 늘 아래로 당기기 때문입니다.',
        '가장 높은 곳은 올라가다가($v > 0$) 내려오기($v \\lt 0$) 시작하는 순간, 곧 $v = 0$ 인 순간입니다: $19.6 - 9.8t = 0 \\Rightarrow t = 2$ 초.',
        '그때 높이: $s(2) = 39.2 - 19.6 = 19.6$ m. 이 순간에도 $a = -9.8 \\ne 0$ 입니다. 오해 1의 예입니다.',
        '땅에 닿는 시각: $s(t) = 4.9t(4 - t) = 0$ 에서 $t = 4$ 초. 속도 $v(4) = 19.6 - 39.2 = -19.6$ m/s.',
        '해석: 던진 속도 $v(0) = 19.6$ 과 크기는 같고 방향만 반대입니다. 올라가는 2초 동안은 $v > 0$, $a \\lt 0$ 이라 느려지고, 내려오는 2초 동안은 둘 다 음수라 빨라집니다.',
      ] },

    { tag: 'AI 연결', title: '모멘텀 최적화기는 공의 운동이다',
      html: `<p>경사하강법의 변형인 모멘텀 방법은 이번 레슨의 물리를 그대로 빌려 옵니다. 파라미터 $w$ 를 공의 <b>위치</b>, 손실 기울기의 반대 $-\\nabla L$ 을 공에 걸리는 <b>힘(가속도)</b>, 지금까지 쌓인 이동량 $v$ 를 <b>속도</b>로 봅니다.</p>
        <p>$$v \\leftarrow \\beta v - \\eta\\nabla L, \\qquad w \\leftarrow w + v$$</p>
        <p>첫 식은 "가속도가 속도를 바꾼다"($a = v'$), 둘째 식은 "속도가 위치를 바꾼다"($v = s'$)를 한 걸음씩 흉내 낸 것입니다. $\\beta$ 는 마찰처럼 속도를 조금씩 줄입니다. 많은 구현에서 이 누적 변수를 실제로 velocity라고 부릅니다.</p>
        <p>속도가 있으면 기울기가 0인 평평한 곳이나 작은 언덕을 관성으로 지나갈 수 있습니다. 또 손실을 시간에 따른 "위치"로 보면, 학습 곡선의 1차 변화율은 개선 속도, 2차 변화율은 개선이 둔화되는 정도입니다. 학습률을 줄이거나 학습을 멈출 때를 판단하는 신호가 됩니다.</p>` },
  ],
  extras: [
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
        <p><b>정리.</b> $v(t) \\ne 0$ 일 때, $v(t)a(t) > 0$ 이면 속력이 증가하고 $v(t)a(t) \\lt 0$ 이면 감소한다.</p>
        <p><b>증명.</b> 속력의 제곱 $v^2$ 의 도함수는 연쇄법칙으로 $\\frac{d}{dt}v^2 = 2v\\,v' = 2va$. 따라서 $va > 0$ 이면 $v^2$, 곧 $|v| = \\sqrt{v^2}$ 이 증가하고, $va \\lt 0$ 이면 감소한다. (도함수의 부호와 증가·감소의 관계는 평균값 정리로 엄밀하게 보이며, 이 단원의 마지막 레슨에서 다룹니다.) ∎</p>
        <p><b>이동 거리.</b> $v$ 의 부호가 바뀌는 시각 $t_1 \\lt \\dots \\lt t_k$ 와 양 끝 $t_0$ (시작), $t_{k+1}$ (끝)으로 구간을 나누면 각 조각에서 $s$ 가 단조이므로, 이동 거리 $= \\sum_{i=0}^{k} |s(t_{i+1}) - s(t_i)|$. 나중에 적분으로 $\\int |v|\\,dt$ 라고 쓰게 됩니다.</p>` },
  ],
  practice: { count: 7, generators },
};
