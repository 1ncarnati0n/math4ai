// C1-U5 함수 분석 · 레슨 3: 닫힌 구간의 최댓값·최솟값 (AI★)
// 카드형(2026-12-01). 왜 필요한가(극대 ≠ 최대) → 숫자로 먼저 → 직접 해 보기 → 일반화(최대·최소 정리) → 유도(왜 후보만 보면 되나) → 닫힌 구간 방법 → 흔한 오해 → 풀이 예제 → AI 연결(범위가 있는 파라미터).
// 범위: 구간이 주어진 문제까지. 문장제를 식으로 옮기는 최적화는 c1u5-04, 경사하강법은 c1u5-05.
import { createGraph, COL, fmt } from '../../js/viz/graph.js';
import { P as PAL } from '../../js/viz/palette.js';
import { randInt, pick, shuffle } from '../../js/practice/engine.js';
import { terms } from '../../js/core/term.js';

const term = terms();
const c = (col, s) => `<span style="color:${col}">${s}</span>`; // 그림 속 색과 같은 색으로 글자 칠하기
const sgn = (b) => (b < 0 ? `- ${-b}` : `+ ${b}`);
const num = x => String(+x.toFixed(6));
const MAXC = COL.ddf, MINC = COL.df; // 최댓값 = 녹색, 최솟값 = 주황

// 탐험: f(x) = x^4/4 - x^3/3 - x^2 + 1, 임계점 -1, 0, 2
const F = x => x ** 4 / 4 - x ** 3 / 3 - x * x + 1, CRIT = [-1, 0, 2];

function cands(f, crit, a, b) {
  const list = [{ x: a, tag: '끝점' }, ...crit.filter(c => c > a + 1e-9 && c < b - 1e-9).map(x => ({ x, tag: '임계점' })), { x: b, tag: '끝점' }];
  for (const c of list) c.y = f(c.x);
  return list;
}

/** 구간 [a, b] 강조: 띠를 칠하고, 구간 밖 곡선은 회색, 안은 잉크색 */
function intervalCurve(g, f, a, b) {
  g.rect(a, g.Y[0], b - a, g.Y[1] - g.Y[0], PAL.inkSoft);
  g.fn(f, COL.gray, 1.5);
  g.fn(f, COL.f, 3, null, a, b);
}

function closedDraw(g, s) {
  const a = Math.min(s.points.a.x, s.points.b.x), b = Math.max(s.points.a.x, s.points.b.x);
  intervalCurve(g, F, a, b);
  const list = cands(F, CRIT, a, b);
  const ymax = Math.max(...list.map(c => c.y)), ymin = Math.min(...list.map(c => c.y));
  for (const p of list) {
    const top = Math.abs(p.y - ymax) < 1e-9, bot = Math.abs(p.y - ymin) < 1e-9;
    g.dot(p.x, p.y, top ? MAXC : bot ? MINC : COL.axis, 6, !(top || bot));
    if (top) g.text(p.x, p.y, '최댓값', MAXC, 12);
    if (bot) g.text(p.x, p.y, '최솟값', MINC, 12);
  }
  g.hline(ymax, MAXC, 1); g.hline(ymin, MINC, 1);
  return `구간 [${fmt(a, 2)}, ${fmt(b, 2)}]의 후보<br>${list.map(p => `${p.tag} x = ${fmt(p.x, 2)}: f = ${fmt(p.y, 3)}`).join(' · ')}<br>${c(MAXC, `<b>최댓값 ${fmt(ymax, 3)}</b>`)} · ${c(MINC, `<b>최솟값 ${fmt(ymin, 3)}</b>`)}`;
}

// ---------- 왜 필요한가 / 숫자로 먼저: x³ − 3x, [−2, 2.5] ----------
const g3 = x => x ** 3 - 3 * x;
const XS = [-2, -1.5, -1, -0.5, 0, 0.5, 1, 1.5, 2, 2.5];
const ys = XS.map(g3), YMAX = Math.max(...ys), YMIN = Math.min(...ys);
const cell = y => (y === YMAX ? c(MAXC, `<b>${num(y)}</b>`) : y === YMIN ? c(MINC, `<b>${num(y)}</b>`) : num(y));
const numTable = `<table class="numtab">
  <tr><th>$x$</th>${XS.map(x => `<td>${x}</td>`).join('')}</tr>
  <tr><th>$f(x) = x^3 - 3x$</th>${ys.map(y => `<td>${cell(y)}</td>`).join('')}</tr></table>`;

// ---------- 최대·최소 정리: 조건이 깨지는 예 ----------
const EVT = {
  ok: { name: 'x², [−1, 2] (조건 만족)', f: x => x * x, a: -1, b: 2, x: [-1.6, 2.6], y: [-1, 5], note: '닫힌 구간에서 연속: 최댓값 4($x = 2$), 최솟값 0($x = 0$)이 실제로 있습니다.' },
  open: { name: 'x, (0, 1) (열린 구간)', f: x => x, a: 0, b: 1, open: true, x: [-0.4, 1.4], y: [-0.4, 1.4], note: '값이 1에 한없이 다가가지만 끝점이 빠져 있어 1에 도달하지 못합니다. 최댓값이 없습니다(최솟값도 없음).' },
  blow: { name: '1/x, (0, 1] (왼쪽 끝이 열림)', f: x => 1 / x, a: 0, b: 1, openL: true, x: [-0.3, 1.5], y: [-1, 10], note: '$x$ 가 0에 다가가면 값이 끝없이 커집니다. 최댓값이 없습니다.' },
  jump: { name: '뛰는 함수, [0, 2] (불연속)', f: x => (x < 1 ? x : (x - 1) / 2), a: 0, b: 2, jump: true, x: [-0.4, 2.4], y: [-0.4, 1.4], note: '$x = 1$ 직전의 값은 1에 한없이 다가가지만, $x = 1$ 에서 0으로 떨어진 뒤 오른쪽 끝에서도 0.5까지만 올라갑니다. 1에 도달하는 점이 없어 최댓값이 없습니다.' },
};
function evtDraw(g, s) {
  const E = EVT[s.which];
  g.rect(E.a, g.Y[0], E.b - E.a, g.Y[1] - g.Y[0], PAL.inkSoft);
  if (E.jump) { g.fn(E.f, COL.f, 2.5, null, 0, 0.9999); g.fn(E.f, COL.f, 2.5, null, 1, 2); g.dot(1, 1, COL.df, 5, true); g.dot(1, 0, COL.f, 5); g.dot(0, 0, COL.f, 5); g.dot(2, 0.5, COL.f, 5); }
  else g.fn(E.f, COL.f, 2.5, null, E.a + (E.openL ? 0.02 : 0), E.b);
  if (E.open) { g.dot(0, 0, COL.df, 5, true); g.dot(1, 1, COL.df, 5, true); }
  else if (E.openL) g.dot(1, 1, COL.f, 5);
  else if (!E.jump) { g.dot(E.a, E.f(E.a), COL.f, 5); g.dot(E.b, E.f(E.b), COL.f, 5); }
  return `${E.note}<br><span class="muted">${c(COL.df, '빈 점')}: 그래프에 포함되지 않는 점</span>`;
}

// ---------- 풀이 예제 그림 ----------
const ex1 = x => x ** 3 - 3 * x * x + 1;
const cbrt2 = x => Math.cbrt(x) ** 2;
function markCands(g, f, list) {
  const vs = list.map(f), M = Math.max(...vs), m = Math.min(...vs);
  list.forEach((x, i) => { const y = vs[i], top = y === M, bot = y === m; g.dot(x, y, top ? MAXC : bot ? MINC : COL.axis, 6, !(top || bot)); g.text(x, y, `f(${x}) = ${num(y)}`, top ? MAXC : bot ? MINC : COL.axis, 12); });
}

// ---------- AI 연결: 투영 경사하강법 ----------
const PL = w => (w - 2) ** 2, dPL = w => 2 * (w - 2);
const projPath = (w0, lr, n) => { const ws = [w0]; let w = w0; for (let k = 0; k < n; k++) { w = Math.min(1, Math.max(0, w - lr * dPL(w))); ws.push(w); } return ws; };
function projDraw(g, s) {
  intervalCurve(g, PL, 0, 1);
  const ws = projPath(0.2, 0.1, s.k);
  for (let k = 1; k < ws.length; k++) g.segment(ws[k - 1], PL(ws[k - 1]), ws[k], PL(ws[k]), COL.sec, 1.5, [4, 3]);
  ws.forEach((w, k) => g.dot(w, PL(w), COL.sec, k === ws.length - 1 ? 6 : 3.5));
  g.dot(2, 0, COL.axis, 5, true); g.text(2, 0, '구간 밖 바닥', COL.axis, 12);
  const w = ws[ws.length - 1];
  return `${s.k}걸음 뒤 ${c(COL.sec, `$w = ${num(+w.toFixed(4))}$`)} · $L'(w) = ${fmt(dPL(w), 3)}$<br><span class="muted">끝점 $w = 1$ 에 붙어 멈추지만 그곳의 기울기는 0이 아닙니다.</span>`;
}

// 연습용: f(x) = x^3 - 3k^2 x + d, 정수 구간 [a, b]
const cubic = (k, d) => x => x ** 3 - 3 * k * k * x + d;
const ctex = (k, d) => `x^3 - ${3 * k * k}x ${d ? sgn(d) : ''}`;
// 최댓값·최솟값의 위치가 각각 유일한 설정만 미리 모아 둔다 (생성기가 항상 끝나도록)
const UNIQUE = [];
for (const k of [1, 2]) for (let a = -3 * k; a <= k; a++) for (let b = a + 1; b <= 3 * k; b++) {
  const L = cands(cubic(k, 0), [-k, k], a, b), ys = L.map(c => c.y), M = Math.max(...ys), m = Math.min(...ys);
  if (ys.filter(y => Math.abs(y - M) < 1e-9).length === 1 && ys.filter(y => Math.abs(y - m) < 1e-9).length === 1) UNIQUE.push({ k, a, b, L, M, m });
}

// 최댓값 위치 문제용: 끝점이 임계점(±k)이기도 한 구간은 답이 모호하므로 뺀다
const UNIQUE_POS = UNIQUE.filter(C => Math.abs(C.a) !== C.k && Math.abs(C.b) !== C.k);

const WHY = [ // "왜?" 개념 문제
  ['닫힌 구간 방법에서 끝점을 꼭 후보에 넣어야 하는 이유는?',
    '끝점에서는 한쪽 이웃만 있어 $f\' \\ne 0$ 이어도 최댓값·최솟값이 될 수 있기 때문',
    ['끝점에서는 언제나 $f\' = 0$ 이기 때문', '끝점은 언제나 최댓값이기 때문', '끝점에서는 함수가 불연속이기 때문'],
    '페르마 정리는 양쪽에 이웃이 있는 내부의 점에만 적용됩니다. 끝점은 구간 안쪽 한쪽만 비교하면 되므로, 오르막이 구간 끝에서 잘리면 그 끝점이 최댓값이 됩니다.'],
  ['구간 안쪽의 최댓값 지점이 반드시 임계점인 이유는?',
    '내부의 최댓값 지점은 극대점이므로 페르마 정리에 의해 $f\' = 0$ 이거나 $f\'$ 이 존재하지 않기 때문',
    ['최댓값 지점에서는 $f\'\' \\lt 0$ 이기 때문', '구간 안에는 임계점이 하나뿐이기 때문', '최댓값은 언제나 $f\' = 0$ 인 곳에서 생기기 때문'],
    '구간 전체에서 가장 높으면 당연히 그 근처에서도 가장 높으므로 극대입니다. 극대점에서 $f\'$ 이 존재하면 0이고(페르마), 존재하지 않으면 그것도 임계점의 정의에 들어갑니다.'],
  ['$f(x) = \\dfrac1x$ 은 $(0, 1]$ 에서 최댓값이 없다. 최대·최소 정리에 어긋나지 않는 이유는?',
    '구간이 닫혀 있지 않아(0이 빠짐) 정리의 조건을 만족하지 않기 때문',
    ['$\\dfrac1x$ 이 미분가능하지 않기 때문', '정리는 다항함수에만 적용되기 때문', '최솟값이 1이라 최댓값은 필요 없기 때문'],
    '최대·최소 정리는 "닫힌 구간 + 연속"일 때만 존재를 보장합니다. 0이 빠진 구간에서는 값이 끝없이 커질 수 있고, 실제로 그렇습니다.'],
  ['닫힌 구간 방법에서 부호표나 2계 판정 없이 후보의 함숫값만 비교해도 되는 이유는?',
    '최댓값·최솟값이 후보 중에 반드시 있다는 것이 보장되어, 가장 큰 값과 가장 작은 값을 고르기만 하면 되기 때문',
    ['임계점은 언제나 극대이거나 극소이기 때문', '닫힌 구간에서는 $f\'\'$ 이 항상 0이기 때문', '부호표는 열린 구간에서만 쓸 수 있기 때문'],
    '최대·최소 정리가 존재를, 페르마 정리가 위치(임계점 또는 끝점)를 보장합니다. 그러니 각 후보가 극대인지 극소인지 따질 필요 없이 값만 비교하면 됩니다.'],
];

const generators = [
  rng => { // 최댓값 또는 최솟값
    const k = pick(rng, [1, 2]), a = randInt(rng, -3 * k, k), b = randInt(rng, a + 1, 3 * k), d = randInt(rng, -5, 5), which = randInt(rng, 0, 1);
    const f = cubic(k, d), L = cands(f, [-k, k], a, b), ys = L.map(c => c.y), ans = which ? Math.min(...ys) : Math.max(...ys);
    return {
      kind: 'numeric', answer: ans, expected: String(ans),
      prompt: `$f(x) = ${ctex(k, d)}$ 의 닫힌 구간 $[${a}, ${b}]$ 에서의 <b>${which ? '최솟값' : '최댓값'}</b>은?`,
      hints: [`임계점: $f'(x) = 3x^2 - ${3 * k * k} = 0 \\Rightarrow x = \\pm ${k}$. 구간 안에 있는 것만 후보입니다.`, '후보 = 구간 안의 임계점 + 두 끝점. 모두 함숫값을 계산해 비교하세요.'],
      solution: `후보: ${L.map(c => `$f(${c.x}) = ${c.y}$`).join(', ')} → ${which ? '최솟값' : '최댓값'} $${ans}$`,
    };
  },
  rng => { // 최댓값의 위치
    const C = pick(rng, UNIQUE_POS), i = C.L.findIndex(c => Math.abs(c.y - C.M) < 1e-9);
    const ans = i === 0 ? 0 : i === C.L.length - 1 ? 1 : 2;
    const choices = [`왼쪽 끝점 $x = ${C.a}$`, `오른쪽 끝점 $x = ${C.b}$`, '구간 안의 임계점'];
    return {
      kind: 'choice', choices, answer: String(ans), expected: String(ans),
      prompt: `$f(x) = ${ctex(C.k, 0)}$ 은 닫힌 구간 $[${C.a}, ${C.b}]$ 에서 어디서 최댓값을 갖는가?`,
      hints: [`임계점은 $x = \\pm ${C.k}$ 입니다. 구간 안에 있는지 확인하세요.`, '후보마다 함숫값을 계산해 비교합니다.'],
      solution: `후보: ${C.L.map(c => `$f(${c.x}) = ${c.y}$`).join(', ')} → 최댓값 $${C.M}$ 은 ${ans === 2 ? `임계점 $x = ${C.L[i].x}$` : `끝점 $x = ${C.L[i].x}$`} 에서.`,
    };
  },
  rng => { // 최대·최소 정리의 조건
    const cases = [
      { tex: 'f(x) = x^2,\\ [-1, 2]', ans: 0 }, { tex: 'f(x) = \\sin x,\\ [0, 10]', ans: 0 }, { tex: 'f(x) = \\dfrac1x,\\ [1, 3]', ans: 0 }, { tex: 'f(x) = e^{-x^2},\\ [-5, 5]', ans: 0 },
      { tex: 'f(x) = \\dfrac1x,\\ (0, 1]', ans: 1 }, { tex: 'f(x) = x,\\ (0, 1)', ans: 1 }, { tex: 'f(x) = \\tan x,\\ [0, \\tfrac{\\pi}{2})', ans: 1 }, { tex: 'f(x) = \\dfrac{1}{x - 2},\\ [0, 3]', ans: 1 },
    ];
    const c = pick(rng, cases);
    const choices = ['최댓값과 최솟값이 반드시 존재한다', '최대·최소 정리로는 존재가 보장되지 않는다'];
    return {
      kind: 'choice', choices, answer: String(c.ans), expected: String(c.ans),
      prompt: `$${c.tex}$ 에 대해 옳은 것은?`,
      hints: ['최대·최소 정리의 조건: <b>닫힌</b> 구간, 그리고 그 구간에서 <b>연속</b>.'],
      solution: c.ans ? '구간이 닫혀 있지 않거나 구간 안에 불연속점이 있어 정리의 조건이 깨집니다. 실제로 값이 끝없이 커지거나, 끝점에 다가가기만 하고 도달하지 못합니다.' : '닫힌 구간에서 연속이므로 최대·최소 정리에 의해 둘 다 존재합니다.',
    };
  },
  rng => { // 그림 조작: 최솟점
    const C = pick(rng, UNIQUE), f = cubic(C.k, 0), lo = C.L.find(c => Math.abs(c.y - C.m) < 1e-9).x, hi = C.L.find(c => Math.abs(c.y - C.M) < 1e-9).x;
    const pad = (C.M - C.m) * 0.15 + 0.5;
    return {
      kind: 'manipulate',
      prompt: `$f(x) = ${ctex(C.k, 0)}$, 구간 $[${C.a}, ${C.b}]$. 점을 끌어 이 구간에서 <b>최솟값</b>을 갖는 위치에 놓으세요.`,
      mount: el => createGraph(el, { width: 380, height: 280, x: [C.a - 0.8, C.b + 0.8], y: [C.m - pad, C.M + pad],
        points: [{ id: 'p', x: hi, color: COL.ink, draggable: true, on: f, min: C.a, max: C.b, snap: 0.05 }],
        draw: (g, s) => { intervalCurve(g, f, C.a, C.b); return `x = ${fmt(s.points.p.x, 2)} · f(x) = ${fmt(f(s.points.p.x), 3)}`; } }),
      check: api => Math.abs(api.get().p - lo) < 0.06,
      expected: { get: () => ({ p: lo }) },
      hints: ['극소점만 보지 말고 끝점도 후보입니다.', `후보: 끝점 $${C.a}, ${C.b}$ 와 구간 안의 임계점`],
      solution: `후보: ${C.L.map(c => `$f(${c.x}) = ${c.y}$`).join(', ')} → 최솟값 $${C.m}$ 은 $x = ${lo}$ 에서.`,
    };
  },
  rng => { // 여러 단계: 최댓값 − 최솟값
    const C = pick(rng, UNIQUE), d = randInt(rng, -5, 5), f = cubic(C.k, d), L = C.L.map(p => ({ x: p.x, y: f(p.x) }));
    const M = Math.max(...L.map(p => p.y)), m = Math.min(...L.map(p => p.y)), ans = M - m;
    const inside = [-C.k, C.k].filter(x => x > C.a && x < C.b);
    return {
      kind: 'numeric', answer: ans, tol: 1e-6, expected: String(ans),
      prompt: `$f(x) = ${ctex(C.k, d)}$ 의 닫힌 구간 $[${C.a}, ${C.b}]$ 에서 (최댓값) − (최솟값)을 구하세요.`,
      hints: [
        `1단계: $f'(x) = 3x^2 - ${3 * C.k * C.k} = 3(x + ${C.k})(x - ${C.k})$ 이므로 임계점은 $x = \\pm ${C.k}$.`,
        `2단계: 구간 $(${C.a}, ${C.b})$ 안에 있는 임계점만 남깁니다: ${inside.length ? inside.map(x => `$x = ${x}$`).join(', ') : '없음'}. 여기에 두 끝점을 더한 것이 후보입니다.`,
        '3단계: 후보마다 함숫값을 계산해 가장 큰 값과 가장 작은 값을 고르고 뺍니다.',
      ],
      solution: `후보: ${L.map(p => `$f(${p.x}) = ${p.y}$`).join(', ')}. 최댓값 $${M}$, 최솟값 $${m}$, 차이 $${ans}$.`,
    };
  },
  rng => { // "왜?" 개념 문제
    const [prompt, right, wrongs, why] = pick(rng, WHY);
    const choices = shuffle(rng, [right, ...wrongs]);
    const k = String(choices.indexOf(right));
    return { kind: 'choice', choices, answer: k, expected: k, prompt, hints: ['"존재 보장"(최대·최소 정리)과 "위치 보장"(페르마 정리)을 나눠 생각해 보세요.'], solution: why };
  },
];

export default {
  id: 'c1u5-03',
  title: '닫힌 구간의 최댓값·최솟값',
  skill: 'c1u5.closed-interval',
  cards: [
    { tag: '생각해 보기', title: '구간이 오르막 중간에서 끝난다면',
      html: `<p>등산로 지도에서 "입구부터 3km 지점까지" 구간만 걷기로 했습니다. 이 구간에서 가장 높은 지점은 어디일까요? 구간 안에 봉우리가 있다면 그 봉우리일 수도 있습니다.</p>
        <p>그런데 3km 지점이 큰 오르막의 중간이라면 어떨까요? 그 지점은 봉우리가 아닌데도, 구간 안의 어떤 봉우리보다 높을 수 있습니다. 레슨 1의 극값만으로는 이 질문에 답할 수 없습니다.</p>` },

    { tag: '왜 필요한가', title: '극대는 최댓값이 아니다',
      html: `<p>현실의 문제에는 거의 언제나 범위가 있습니다. 시간은 0부터 시작하고, 확률은 0과 1 사이이며, 재료의 길이는 정해져 있습니다. 이렇게 정해진 구간 안에서 <b>가장 큰 값</b>과 <b>가장 작은 값</b>을 찾는 것이 이번 레슨의 목표입니다.</p>
        <p>위 그림은 $f(x) = x^3 - 3x$ 를 구간 $[-2, 2.5]$ 에서 본 것입니다. $x = -1$ 의 극댓값은 2이지만, 구간의 오른쪽 끝 $x = 2.5$ 에서는 값이 8.125로 훨씬 큽니다. 이 구간의 최댓값은 봉우리가 아니라 <b>끝점</b>에서 나옵니다.</p>`,
      mount: el => createGraph(el, { x: [-2.6, 3], y: [-3, 9.5], width: 460, height: 300,
        draw: g => { intervalCurve(g, g3, -2, 2.5); g.dot(-1, 2, COL.sec, 6, true); g.text(-1, 2, '극대 2', COL.sec, 12);
          g.dot(2.5, g3(2.5), MAXC, 6); g.text(2.5, g3(2.5), '끝점 8.125', MAXC, 12);
          return `${c(COL.sec, '극댓값 2')} &lt; ${c(MAXC, '끝점의 값 8.125')}`; } }) },

    { tag: '숫자로 먼저', title: '표로 찾아 보기',
      html: `<p>같은 함수를 구간 $[-2, 2.5]$ 에서 0.5 간격으로 계산했습니다. 가장 큰 값과 가장 작은 값을 표시했습니다.</p>
        ${numTable}
        <p>가장 큰 값 ${c(MAXC, '8.125')} 는 오른쪽 끝점에서, 가장 작은 값 ${c(MINC, '−2')} 는 왼쪽 끝점 $x = -2$ 와 골짜기 $x = 1$ 두 곳에서 나왔습니다. 그런데 표에는 함정이 있습니다. 0.5 간격 사이에 더 높은 봉우리가 숨어 있었다면 놓쳤을 것입니다. 레슨 1에서 본 문제와 같습니다. 그래서 "어디를 확인하면 반드시 찾는가"를 정해 주는 원리가 필요합니다.</p>` },

    { tag: '숫자로 먼저', title: '최댓값과 최솟값의 정의',
      html: `<p>구간 $I$ 안의 <b>모든</b> $x$ 에 대해 $f(x) \\le f(c)$ 이면 $f(c)$ 를 $I$ 에서의 ${term('최댓값', 'absolute maximum')}이라고 합니다. 모든 $x$ 에 대해 $f(x) \\ge f(d)$ 이면 $f(d)$ 가 ${term('최솟값', 'absolute minimum')}입니다.</p>
        <p>극대·극소의 정의와 나란히 놓고 보면 차이가 분명합니다. 극대는 "근처의" 모든 $x$, 최댓값은 "구간 전체의" 모든 $x$ 와 비교합니다. 그래서 최댓값 지점이 구간 안쪽에 있으면 그곳은 자동으로 극대이기도 하지만, 극대라고 최댓값은 아닙니다.</p>`,
      check: { kind: 'numeric', answer: 9, expected: '9',
        prompt: '$f(x) = x^2$ 의 구간 $[-1, 3]$ 에서의 최댓값은?',
        hint: '$x^2$ 은 0에서 멀어질수록 커집니다. 두 끝점 중 0에서 더 먼 쪽은?',
        why: '$f(-1) = 1$, $f(0) = 0$, $f(3) = 9$ 이므로 최댓값은 9 (오른쪽 끝점), 최솟값은 0 (극소점 $x = 0$) 입니다. 극대점이 없는데도 최댓값은 존재합니다.' } },

    { tag: '직접 해 보기', title: '구간을 바꾸며 최댓값 쫓기',
      html: `<p>${c(COL.sec, '끝점 a, b')} 를 끌어 구간을 바꿔 보세요. 빈 점은 후보(끝점과 구간 안의 임계점), ${c(MAXC, '녹색')}은 최댓값, ${c(MINC, '주황')}은 최솟값입니다.</p>
        <p>최댓값이 봉우리(임계점)에서 <b>끝점</b>으로 옮겨 가는 순간을 찾고, 최댓값·최솟값이 후보가 아닌 곳에서 나오는 때가 있는지도 살펴보세요.</p>`,
      mount: el => createGraph(el, { x: [-2.4, 3.2], y: [-2.5, 4], width: 460, height: 260,
        points: [{ id: 'a', x: -1.6, color: COL.sec, label: 'a', draggable: true, on: F }, { id: 'b', x: 2.6, color: COL.sec, label: 'b', draggable: true, on: F }],
        draw: closedDraw }) },

    { tag: '일반화', title: '최대·최소 정리: 언제 반드시 존재하나',
      html: `<p>최댓값을 찾기 전에, 최댓값이 <b>존재하는지</b>부터 따져야 합니다. 없는 것을 찾을 수는 없기 때문입니다. ${term('최대·최소 정리', 'extreme value theorem')}가 그 조건을 줍니다.</p>
        <p class="big-idea">$f$ 가 닫힌 구간 $[a, b]$ 에서 연속이면, $f$ 는 그 구간에서 최댓값과 최솟값을 모두 갖는다.</p>
        <p>조건은 두 개(닫힌 구간, 연속)입니다. 다음 카드에서 보듯이 이 중 하나만 빠져도 결론이 깨질 수 있습니다.</p>` },

    { tag: '일반화', title: '조건이 하나 빠지면',
      html: `<p>예를 골라 조건 두 개(닫힌 구간, 연속) 중 하나가 빠진 경우를 보세요.</p>
        <p>끝점이 빠지면 값이 끝점에 "다가가기만" 하고 도달하지 못하고, 끊긴 곳이 있으면 그 틈으로 최댓값이 빠져나갑니다.</p>`,
      mount: el => createGraph(el, { x: [-1.6, 2.6], y: [-1, 5], width: 460, height: 280, state: { which: 'ok' },
        controls: `<label class="row">예 <select data-s="which">${Object.entries(EVT).map(([k, E]) => `<option value="${k}">${E.name}</option>`).join('')}</select></label>`,
        view: s => ({ x: EVT[s.which].x, y: EVT[s.which].y }),
        draw: evtDraw }) },

    { tag: '일반화', title: '조건을 확인하는 연습',
      html: `<p>최대·최소 정리는 "존재"만 보장할 뿐, 어디에 있는지는 말해 주지 않습니다. 또 조건이 깨졌다고 해서 최댓값이 반드시 없는 것도 아닙니다. 예를 들어 $x^2$ 은 열린 구간 $(-1, 1)$ 에서도 최솟값 0을 가집니다. 다만 그때는 정리가 보장해 주지 않으니 직접 확인해야 합니다.</p>`,
      check: { kind: 'choice', answer: 1, expected: '1',
        choices: ['연속이고 구간이 닫혀 있으므로 반드시 존재한다', '$x = 2$ 에서 연속이 아니므로 정리로는 보장되지 않는다', '분모가 있는 함수에는 정리를 쓸 수 없다'],
        prompt: '$f(x) = \\dfrac{1}{x - 2}$ 의 구간 $[0, 3]$ 에서의 최댓값에 대해 옳은 것은?',
        hint: '구간 $[0, 3]$ 안에 $f$ 가 정의되지 않는 점이 있나요?',
        why: '$x = 2$ 는 구간 안에 있고 그곳에서 $f$ 는 정의되지 않습니다(수직 점근선). 연속 조건이 깨지므로 보장이 없고, 실제로 $x \\to 2^+$ 에서 값이 끝없이 커져 최댓값이 없습니다. 분모가 있어도 $[3, 5]$ 처럼 연속인 구간이면 정리를 쓸 수 있습니다.' } },

    { tag: '유도', title: '왜 후보만 확인하면 될까',
      html: '<p>존재는 보장받았습니다. 이제 위치를 좁힙니다. 최댓값이 $x = c$ 에서 나온다고 하고, $c$ 가 어떤 종류의 점일 수 있는지 따져 봅니다.</p>',
      steps: [
        '<b>경우 1: $c$ 가 끝점.</b> $c = a$ 또는 $c = b$. 이미 후보 명단에 있습니다.',
        '<b>경우 2: $c$ 가 구간 안쪽.</b> 구간 전체에서 가장 높으면 $c$ 근처에서도 가장 높으므로 $c$ 는 <b>극대점</b>입니다.',
        '<b>페르마 정리 적용.</b> 레슨 1에서 보인 대로, 극대점에서 $f\'(c)$ 가 존재하면 $f\'(c) = 0$ 입니다. 존재하지 않으면 그 자체로 임계점입니다. 어느 쪽이든 $c$ 는 <b>임계점</b>입니다.',
        '<b>결론.</b> 최댓값 지점은 끝점이거나 구간 안의 임계점입니다. 최솟값도 똑같습니다. 그러니 이 후보들의 함숫값만 비교하면 됩니다. 표처럼 무한히 많은 점을 볼 필요가 없습니다. ∎',
      ] },

    { tag: '일반화', title: '닫힌 구간 방법',
      html: `<p>앞의 유도를 그대로 절차로 옮긴 것이 ${term('닫힌 구간 방법', 'closed interval method')}입니다. $f$ 가 $[a, b]$ 에서 연속일 때:</p>
        <p class="big-idea">① $(a, b)$ 안의 임계점을 모두 찾는다 → ② 임계점과 두 끝점에서 $f$ 를 계산한다 → ③ 가장 큰 값이 최댓값, 가장 작은 값이 최솟값</p>
        <p>레슨 1·2와 달리 부호표도 2계 판정도 필요 없습니다. 각 후보가 극대인지 극소인지 몰라도, 값을 비교하기만 하면 됩니다. 대신 두 가지를 조심합니다. 구간 <b>밖</b>의 임계점은 버리고, 끝점은 <b>절대 빠뜨리지</b> 않습니다.</p>`,
      check: { kind: 'numeric', answer: 18, expected: '18',
        prompt: '$f(x) = x^3 - 3x$ 의 구간 $[0, 3]$ 에서의 최댓값은?',
        hint: '$f\'(x) = 3x^2 - 3 = 0$ 의 해는 $x = \\pm 1$. 구간 안에 있는 것은 $x = 1$ 뿐입니다. 후보는 $x = 0, 1, 3$.',
        why: '$f(0) = 0$, $f(1) = -2$, $f(3) = 27 - 9 = 18$. 최댓값 18 (끝점 $x = 3$), 최솟값 $-2$ ($x = 1$). $x = -1$ 은 구간 밖이라 후보가 아닙니다.' } },

    { tag: '흔한 오해', title: '후보에 대한 오해',
      html: `<div class="note warn"><b>오해 1. "최댓값은 극댓값 중 가장 큰 것이다"</b>
          끝점이 빠졌습니다. 앞에서 본 $x^3 - 3x$, $[-2, 2.5]$ 처럼 끝점의 값이 모든 극댓값보다 클 수 있습니다. 반대로 구간 안에 극대점이 하나도 없어도 최댓값은 있습니다($x^2$, $[-1, 3]$).</div>
        <div class="note warn"><b>오해 2. "구간 밖의 임계점도 계산해 둬야 안전하다"</b>
          구간 밖 점의 함숫값은 이 문제와 관계가 없습니다. 오히려 그 값이 더 크거나 작으면 틀린 답을 고르게 됩니다. $[0, 3]$ 에서 $x^3 - 3x$ 의 $f(-1) = 2$ 는 후보가 아닙니다.</div>` },

    { tag: '흔한 오해', title: '정리와 답에 대한 오해',
      html: `<div class="note warn"><b>오해 3. "최대·최소 정리의 조건이 깨지면 최댓값이 없다"</b>
          정리는 "조건이 맞으면 있다"만 말합니다. 조건이 깨지면 있을 수도 없을 수도 있으니 직접 확인해야 합니다.</div>
        <div class="note warn"><b>오해 4. "최댓값이 생기는 점은 하나다"</b>
          최댓값(값)은 하나지만, 그 값을 갖는 $x$ 는 여러 개일 수 있습니다. 다음 풀이 예제에서 최솟값 $-3$ 이 두 곳에서 나옵니다. 답을 쓸 때 "값"을 묻는지 "위치"를 묻는지 구별하세요.</div>` },

    { tag: '풀이 예제', title: '삼차함수의 닫힌 구간',
      html: '<p>문제: $f(x) = x^3 - 3x^2 + 1$ 의 $[-1, 4]$ 에서의 최댓값과 최솟값을 구하라. 먼저 직접 풀어 본 뒤 한 단계씩 펼쳐 보세요.</p>',
      mount: el => createGraph(el, { x: [-1.6, 4.6], y: [-5, 19], width: 460, height: 280,
        draw: g => { intervalCurve(g, ex1, -1, 4); markCands(g, ex1, [-1, 0, 2, 4]); return '<span class="muted">후보 네 개를 표시했습니다. 아래 단계와 비교해 보세요.</span>'; } }),
      steps: [
        '<b>연속 확인.</b> 다항함수이므로 $[-1, 4]$ 에서 연속입니다. 최댓값·최솟값이 존재합니다.',
        '<b>임계점.</b> $f\'(x) = 3x^2 - 6x = 3x(x - 2) = 0 \\Rightarrow x = 0, 2$. 둘 다 구간 $(-1, 4)$ 안에 있습니다.',
        '<b>후보값.</b> $f(-1) = -1 - 3 + 1 = -3$, $f(0) = 1$, $f(2) = 8 - 12 + 1 = -3$, $f(4) = 64 - 48 + 1 = 17$.',
        '<b>답.</b> 최댓값 $17$ (끝점 $x = 4$), 최솟값 $-3$ ($x = -1$ 과 $x = 2$ 두 곳). 극대점 $x = 0$ 의 값 1은 최댓값이 아닙니다.',
      ] },

    { tag: '풀이 예제', title: '도함수가 없는 점이 후보일 때',
      html: '<p>문제: $f(x) = x^{2/3}$ 의 $[-1, 8]$ 에서의 최댓값과 최솟값을 구하라. ($x^{2/3} = (\\sqrt[3]{x})^2$ 이라 음수에서도 정의됩니다.)</p>',
      mount: el => createGraph(el, { x: [-2, 9], y: [-0.8, 5], width: 460, height: 260,
        draw: g => { intervalCurve(g, cbrt2, -1, 8); markCands(g, cbrt2, [-1, 0, 8]); return '<span class="muted">$x = 0$ 에서 그래프가 뾰족합니다.</span>'; } }),
      steps: [
        '<b>미분.</b> 거듭제곱 법칙으로 $f\'(x) = \\frac23 x^{-1/3} = \\dfrac{2}{3\\sqrt[3]{x}}$.',
        '<b>임계점.</b> 분자가 2라 $f\'(x) = 0$ 인 점은 없습니다. 하지만 $x = 0$ 에서 분모가 0이 되어 $f\'(0)$ 이 존재하지 않습니다. 정의역 안의 점이므로 임계점입니다.',
        '<b>후보값.</b> $f(-1) = (-1)^2 = 1$, $f(0) = 0$, $f(8) = 2^2 = 4$.',
        '<b>답.</b> 최댓값 4 ($x = 8$), 최솟값 0 ($x = 0$). "$f\' = 0$ 인 점만" 찾았다면 후보가 끝점 둘뿐이라 최솟값을 1로 잘못 답했을 것입니다.',
      ] },

    { tag: 'AI 연결', title: '범위가 있는 파라미터',
      html: `<p>학습에서도 파라미터에 범위가 있는 경우가 많습니다. 확률은 $[0, 1]$ 안에 있어야 하고, 어떤 모델은 가중치 크기를 일정 범위로 묶습니다.</p>
        <p>이때 흔히 쓰는 방법이 ${term('투영 경사하강법', 'projected gradient descent')}입니다. 기울기의 반대 방향으로 한 걸음 간 뒤, 범위를 벗어나면 가장 가까운 경계로 잘라 넣습니다(코드로는 <code>clip</code>). 다음 카드에서 이 방법이 어디에서 멈추는지 봅니다.</p>` },

    { tag: 'AI 연결', title: '경계에서 멈추는 학습',
      html: `<p>그림의 손실 $L(w) = (w - 2)^2$ 의 바닥은 $w = 2$ 이지만 허용 범위는 $[0, 1]$ 입니다.</p>
        <p>$w = 0.2$ 에서 시작해 걸음 수를 늘려 보세요. 반복점은 끝점 $w = 1$ 에 붙어 멈추고, 그곳의 기울기는 $L'(1) = -2$ 로 0이 아닙니다. 닫힌 구간 방법이 말한 대로, 범위가 있으면 답이 기울기 0인 곳이 아니라 <b>끝점</b>일 수 있습니다.</p>`,
      mount: el => createGraph(el, { x: [-0.4, 2.4], y: [-0.4, 4.5], width: 460, height: 280, state: { k: 0 },
        controls: '<label class="row">걸음 수 <input type="range" min="0" max="8" step="1" data-s="k"><b data-out="k"></b></label>',
        draw: projDraw }) },

    { tag: 'AI 연결', title: '끝점에 답이 있는 다른 예',
      html: `<p>동전을 5번 던져 5번 모두 앞면이 나왔다고 합시다. 앞면 확률 $p$ 가 이 결과를 낼 가능성(가능도)은 $p^5$ 이고, $p$ 는 $[0, 1]$ 안에서 골라야 합니다. $p^5$ 은 이 구간에서 계속 증가하므로 최댓값은 끝점 $p = 1$ 에서 나오고, 그곳의 기울기는 $5$ 입니다. 가능도를 최대로 만드는 문제는 다음 레슨에서 더 다룹니다.</p>
        <p>모델을 8비트 정수로 줄이는 ${term('양자화', 'quantization')}에서도 닫힌 구간 방법이 쓰입니다. 어떤 층의 출력이 정해진 입력 범위에서 가질 수 있는 최댓값과 최솟값을 알아야 그 사이를 256칸으로 나눌 수 있기 때문입니다. 활성함수가 단조이면 최댓값·최솟값은 끝점에서 나오므로 계산이 간단해집니다.</p>` },
  ],
  extras: [
    { kind: 'rigor', title: '최대·최소 정리와 방법의 정당성',
      html: `<p><b>최대·최소 정리.</b> $f$ 가 닫힌 구간 $[a, b]$ 에서 연속이면 $f(c) \\ge f(x) \\ge f(d)$ ($\\forall x \\in [a, b]$) 인 $c, d \\in [a, b]$ 가 존재한다. (증명에는 실수의 완비성이 필요하며 해석학에서 다룹니다. 대략: 먼저 $f$ 가 유계임을 보이고, 상한 $M = \\sup f$ 에 다가가는 점열을 잡아 수렴하는 부분열(볼차노–바이어슈트라스)을 뽑으면 그 극한점에서 연속성으로 $f = M$ 이 됩니다.)</p>
        <p><b>조건이 필요한 이유.</b> $(0, 1]$ 에서 $\\frac1x$ 는 한없이 커지고, $(0, 1)$ 에서 $x$ 는 0과 1에 다가가기만 할 뿐 도달하지 않습니다. 닫혀 있음과 연속성 중 하나만 빠져도 결론이 깨질 수 있습니다.</p>
        <p><b>왜 후보만 보면 되는가.</b> 최댓값이 내부의 점 $c$ 에서 나오면 $c$ 는 극대점이므로, $f'(c)$ 가 존재한다면 페르마 정리로 $f'(c) = 0$. 즉 $c$ 는 임계점이다. 그렇지 않으면 끝점이다. ∎</p>
        <p><b>끝점의 최적성 조건.</b> 최솟값이 왼쪽 끝점 $a$ 에서 나오고 $f$ 가 그곳에서 (오른쪽) 미분가능하면 $f'(a) \\ge 0$, 오른쪽 끝점 $b$ 이면 $f'(b) \\le 0$ 입니다. AI 연결 예에서 $L'(1) = -2 \\le 0$ 이 이 조건입니다. 다변수로 일반화한 것이 최적화 이론의 KKT 조건입니다.</p>` },
  ],
  practice: { count: 7, generators },
};
