// C1-U5 함수 분석 · 레슨 1: 증가·감소와 극값 (AI★)
// 카드형(2026-12-01). 왜 필요한가 → 숫자로 먼저(f′ 부호표) → 직접 해 보기 → 일반화(증가 판정, 극값, 임계점) → 유도(평균값 정리, 페르마) → 1계 판정법 → 흔한 오해 → 풀이 예제 → AI 연결.
// 범위: 1계 도함수까지. 오목·볼록(f″)은 c1u5-02, 닫힌 구간의 최댓값은 c1u5-03, 경사하강법 자체는 c1u5-05.
import { createGraph, COL, fmt, dfdx } from '../../js/viz/graph.js';
import { P as PAL } from '../../js/viz/palette.js';
import { createGD } from '../../js/viz/gd1d.js';
import { randInt, pick, shuffle } from '../../js/practice/engine.js';
import { terms } from '../../js/core/term.js';

const term = terms();
const c = (col, s) => `<span style="color:${col}">${s}</span>`; // 그림 속 색과 같은 색으로 글자 칠하기
const sgn = (b) => (b < 0 ? `- ${-b}` : `+ ${b}`);
const fac = c => (c ? `(x ${sgn(-c)})` : 'x'); // (x - c), c = 0 이면 x
const mono = (c, v) => (c ? `${c < 0 ? '-' : '+'} ${Math.abs(c) === 1 ? '' : Math.abs(c)}${v}` : ''); // ±1 계수는 숫자 생략
const num = x => String(+x.toFixed(6));

/** 아래쪽 띠에 f′ 부호표를 칠한다: f′ > 0 녹색, f′ < 0 주황 */
function signStrip(g, df) {
  const [x0, x1] = g.X, y0 = g.Y[0], hgt = (g.Y[1] - g.Y[0]) * 0.05, n = 160;
  for (let i = 0; i < n; i++) {
    const a = x0 + (x1 - x0) * i / n, b = x0 + (x1 - x0) * (i + 1) / n, d = df((a + b) / 2);
    g.rect(a, y0, b - a, hgt, Math.abs(d) < 1e-9 ? PAL.inkSoft : d > 0 ? PAL.greenSoft : PAL.orangeSoft);
    if (Math.abs(d) >= 1e-9) g.segment(a, y0 + hgt, b, y0 + hgt, d > 0 ? COL.ddf : COL.df, 2.5);
  }
}
const kindOf = (df, x) => { const l = df(x - 1e-3), r = df(x + 1e-3); return l > 0 && r < 0 ? '극대' : l < 0 && r > 0 ? '극소' : '극값 아님'; };
const signWord = m => (Math.abs(m) < 0.02 ? '<b>f′ ≈ 0: 임계점</b> (접선이 수평)' : m > 0 ? c(COL.ddf, '<b>증가</b> (f′ > 0)') : c(COL.df, '<b>감소</b> (f′ &lt; 0)'));

// ---------- 직접 해 보기: 부호표 탐험 ----------
const FUNCS = {
  cubic: { name: '삼차: (x³ − 3x)/2', f: x => (x ** 3 - 3 * x) / 2, df: x => 1.5 * (x * x - 1), crit: [-1, 1], x: [-2.6, 2.6], y: [-3, 3] },
  quartic: { name: '사차: x⁴/4 − x³/3 − x² + 1', f: x => x ** 4 / 4 - x ** 3 / 3 - x * x + 1, df: x => x ** 3 - x * x - 2 * x, crit: [-1, 0, 2], x: [-2.2, 3.2], y: [-2.5, 3] },
  flat: { name: '삼차: x³/3 (평평하지만 극값 아님)', f: x => x ** 3 / 3, df: x => x * x, crit: [0], x: [-2.6, 2.6], y: [-3, 3] },
};
function extDraw(g, s) {
  const F = FUNCS[s.which];
  signStrip(g, F.df);
  if (s.showD) g.fn(F.df, COL.df, 2, [6, 4]);
  g.fn(F.f, COL.f, 2.5);
  for (const x of F.crit) {
    const k = kindOf(F.df, x);
    g.vline(x, COL.axis, 1);
    g.dot(x, F.f(x), COL.sec, 6, true);
    g.text(x, F.f(x), k, COL.sec, 12);
  }
  const x = s.points.p.x, m = F.df(x);
  g.tangent(F.f, x, COL.tan, 2);
  return `x = ${fmt(x, 2)} · ${c(COL.tan, `접선 기울기 f′(x) = ${fmt(m, 3)}`)}<br>${signWord(m)}<br>
    <span class="muted">아래 띠: ${c(COL.ddf, '녹색 = f′ > 0')}, ${c(COL.df, '주황 = f′ &lt; 0')}</span>`;
}

// ---------- 왜 필요한가: 점 몇 개로는 봉우리를 놓친다 ----------
const g3 = x => x ** 3 - 3 * x, dg3 = x => 3 * x * x - 3;
function sampleDraw(g, s) {
  for (const x of [-2, 0, 2]) g.dot(x, g3(x), COL.tan, 6);
  if (s.curve) { g.fn(g3, COL.f, 2.5); g.dot(-1, 2, COL.sec, 6, true); g.text(-1, 2, '봉우리', COL.sec, 12); g.dot(1, -2, COL.sec, 6, true); g.text(1, -2, '골짜기', COL.sec, 12); }
  else for (const [a, b] of [[-2, 0], [0, 2]]) g.segment(a, g3(a), b, g3(b), COL.tan, 1.5, [5, 4]);
  return s.curve ? `실제 곡선 $y = x^3 - 3x$ 는 ${c(COL.sec, '$x = -1$ 의 봉우리')}와 ${c(COL.sec, '$x = 1$ 의 골짜기')}를 지나 갑니다.`
    : `${c(COL.tan, '세 점')} $(-2, -2)$, $(0, 0)$, $(2, 2)$ 만 보면 계속 올라가는 것처럼 보입니다.`;
}

// ---------- 숫자로 먼저: f(x) = x³ − 3x 와 f′ ----------
const XS = [-2, -1.5, -1, -0.5, 0, 0.5, 1, 1.5, 2];
const sgnCell = v => (Math.abs(v) < 1e-12 ? '0' : v > 0 ? c(COL.ddf, '+') : c(COL.df, '−'));
const numTable = `<table class="numtab">
  <tr><th>$x$</th>${XS.map(x => `<td>${x}</td>`).join('')}</tr>
  <tr><th>$f(x) = x^3 - 3x$</th>${XS.map(x => `<td>${num(g3(x))}</td>`).join('')}</tr>
  <tr><th>$f'(x) = 3x^2 - 3$</th>${XS.map(x => `<td>${num(dg3(x))}</td>`).join('')}</tr>
  <tr><th>$f'$ 의 부호</th>${XS.map(x => `<td>${sgnCell(dg3(x))}</td>`).join('')}</tr></table>`;

// ---------- 페르마: 봉우리 양쪽 할선의 기울기 ----------
function fermatDraw(g, s) {
  const a = -1, fa = g3(a), h = Math.abs(s.h) < 1e-6 ? 1e-6 : s.h, m = (g3(a + h) - fa) / h;
  g.fn(g3, COL.f, 2.5);
  g.line(a, fa, m, COL.sec, 2);
  g.line(a, fa, 0, COL.tan, 1.5, [6, 4]);
  g.dot(a + h, g3(a + h), COL.sec, 6); g.dot(a, fa, COL.f, 6); g.text(a, fa, 'P (극대)', COL.f, 12);
  return `$h = ${fmt(h, 2)}$ · ${c(COL.sec, `할선 기울기 $= ${fmt(m, 3)}$`)}<br>
    ${h > 0 ? 'Q가 오른쪽: 내려가는 쪽이라 기울기 ≤ 0' : 'Q가 왼쪽: 올라오는 쪽이라 기울기 ≥ 0'}<br>
    <span class="muted">양쪽에서 0으로 보내면 ${c(COL.tan, '수평선(기울기 0)')}만 남습니다.</span>`;
}

// ---------- 1계 판정법: 네 가지 경우 ----------
const CASES = {
  max: { name: '−x² + 2 (+ → −)', f: x => 2 - x * x, df: x => -2 * x },
  min: { name: 'x² (− → +)', f: x => x * x, df: x => 2 * x },
  none: { name: 'x³ (+ → +)', f: x => x ** 3, df: x => 3 * x * x },
  abs: { name: '|x| (f′ 없음, − → +)', f: x => Math.abs(x), df: x => Math.sign(x) },
};
function caseDraw(g, s) {
  const F = CASES[s.which];
  signStrip(g, F.df);
  g.fn(F.f, COL.f, 2.5);
  g.dot(0, F.f(0), COL.sec, 6, true);
  const l = F.df(-0.5), r = F.df(0.5), sg = v => (v > 0 ? c(COL.ddf, '+') : c(COL.df, '−'));
  const verdict = l > 0 && r < 0 ? '부호가 + → − : <b>극대</b>' : l < 0 && r > 0 ? '부호가 − → + : <b>극소</b>' : '부호가 바뀌지 않음: <b>극값 아님</b>';
  return `$x = 0$ 의 왼쪽 $f'$: ${sg(l)} · 오른쪽 $f'$: ${sg(r)}<br>${c(COL.sec, verdict)}`;
}

// ---------- AI 연결: 평평한 점에서 멈춰 버리는 경사하강법 ----------
const PLATEAU = { name: 'f(x) = x⁴/4 − x³', f: x => x ** 4 / 4 - x ** 3, df: x => x ** 3 - 3 * x * x, x: [-1.5, 4.3], y: [-8, 6], x0: -1.2 };

// f'(x) = 3(x - p)(x - q), p < q, p + q 짝수 → 정수 계수
const PQ = [];
for (let p = -3; p <= 2; p++) for (const d of [2, 4]) PQ.push([p, p + d]);
const cubicOf = ([p, q], d = 0) => ({ B: -1.5 * (p + q), C: 3 * p * q, D: d, f: x => x ** 3 - 1.5 * (p + q) * x * x + 3 * p * q * x + d });
const cubicTex = ({ B, C, D }) => `x^3 ${mono(B, 'x^2')} ${mono(C, 'x')} ${D ? sgn(D) : ''}`;

const WHY = [ // "왜?" 개념 문제: [질문, 정답, 오답들, 해설]
  ['$f\'(c) = 0$ 이라는 사실만으로 $c$ 에서 극값이라고 말할 수 없는 이유는?',
    '$f\'$ 의 부호가 $c$ 앞뒤에서 바뀌지 않을 수 있기 때문 (예: $x^3$ 의 $x = 0$)',
    ['$f\'(c) = 0$ 인 점에서는 $f$ 가 정의되지 않기 때문', '극값은 $f\'$ 이 존재하지 않는 점에서만 생기기 때문', '$f\'(c) = 0$ 이면 언제나 극대이기 때문'],
    '$f\'(c) = 0$ 은 접선이 수평이라는 뜻일 뿐입니다. $x^3$ 은 $x = 0$ 에서 접선이 수평이지만 양쪽 모두 $f\' > 0$ 이라 계속 올라갑니다. 극값인지는 부호가 바뀌는지로 판정합니다.'],
  ['구간에서 $f\' > 0$ 이면 $f$ 가 증가한다는 것을 보일 때 평균값 정리가 필요한 이유는?',
    '두 점 사이의 함숫값 차이 $f(x_2) - f(x_1)$ 을 그 사이 어느 점의 기울기 $f\'(\\xi)$ 와 연결해 주기 때문',
    ['$f\'$ 이 연속임을 보장해 주기 때문', '$f$ 가 미분가능함을 보장해 주기 때문', '극값의 위치를 알려 주기 때문'],
    '$f\'$ 은 한 점의 정보이고 "증가"는 두 점 사이의 비교입니다. 평균값 정리 $f(x_2) - f(x_1) = f\'(\\xi)(x_2 - x_1)$ 가 그 둘을 잇고, $f\'(\\xi) > 0$ 이면 차이가 양수가 됩니다.'],
  ['$f(x) = |x|$ 는 $x = 0$ 에서 $f\'$ 이 존재하지 않는다. 그래도 이 점을 극값 후보(임계점)에 넣어야 하는 이유는?',
    '페르마 정리는 $f\'(c)$ 가 존재할 때만 $f\'(c) = 0$ 을 말하므로, $f\'$ 이 없는 점에서는 극값이 숨어 있을 수 있기 때문',
    ['$f\'$ 이 없는 점은 언제나 극대이기 때문', '$|x|$ 는 $x = 0$ 에서 연속이 아니기 때문', '$f\'$ 이 없으면 $f\'(0) = 0$ 으로 보기 때문'],
    '페르마 정리의 조건은 "극값이고 $f\'(c)$ 가 존재하면"입니다. 뾰족한 점처럼 $f\'$ 이 없는 곳은 이 정리가 걸러 주지 못하므로 따로 후보에 넣어야 합니다. $|x|$ 는 실제로 $x = 0$ 에서 극소입니다.'],
  ['극댓값이 그 함수의 최댓값보다 작을 수 있는 이유는?',
    '극대는 "그 점 근처"에서만 가장 크다는 뜻이고, 멀리 떨어진 곳의 값과는 비교하지 않기 때문',
    ['극댓값은 언제나 최댓값과 같기 때문에 작을 수 없다', '극댓값은 $f\'$ 의 값이고 최댓값은 $f$ 의 값이기 때문', '극대는 끝점에서만 생기기 때문'],
    '$x^3 - 3x$ 의 극댓값은 $f(-1) = 2$ 이지만 $x = 3$ 이면 $f(3) = 18$ 로 더 큽니다. 극대는 동네 봉우리일 뿐입니다.'],
];

const generators = [
  rng => { // 극대/극소 위치
    const pq = pick(rng, PQ), F = cubicOf(pq), which = randInt(rng, 0, 1), ans = pq[which];
    return {
      kind: 'numeric', answer: ans, expected: String(ans),
      prompt: `$f(x) = ${cubicTex(F)}$ 가 <b>${which ? '극소' : '극대'}</b>가 되는 $x$ 는?`,
      hints: ['$f\'(x) = 0$ 인 임계점을 찾고, 그 앞뒤에서 $f\'$ 의 부호를 보세요.', `$f'(x) = 3x^2 ${mono(2 * F.B, 'x')} ${F.C ? sgn(F.C) : ''} = 3${fac(pq[0])}${fac(pq[1])}$`],
      solution: `$f' = 3${fac(pq[0])}${fac(pq[1])}$ 의 부호는 $+, -, +$ 이므로 $x = ${pq[0]}$ 에서 극대, $x = ${pq[1]}$ 에서 극소입니다.`,
    };
  },
  rng => { // 극댓값
    const pq = pick(rng, PQ), d = randInt(rng, -3, 3), F = cubicOf(pq, d), val = F.f(pq[0]);
    return {
      kind: 'numeric', answer: val, tol: 1e-6, expected: String(val),
      prompt: `$f(x) = ${cubicTex(F)}$ 의 <b>극댓값</b>은?`,
      hints: [`$f'(x) = 3${fac(pq[0])}${fac(pq[1])}$`, `부호가 $+$ 에서 $-$ 로 바뀌는 $x = ${pq[0]}$ 에서 극대입니다. 그 점의 함숫값을 구하세요.`],
      solution: `극대점 $x = ${pq[0]}$, 극댓값 $f(${pq[0]}) = ${val}$`,
    };
  },
  rng => { // 1계 도함수 판정
    const c = randInt(rng, -4, 4), k = pick(rng, [-3, -2, -1, 1, 2, 3]), m = pick(rng, [1, 2]);
    const ans = m === 2 ? 2 : k > 0 ? 1 : 0;
    const choices = ['극대', '극소', '극값이 아니다'];
    const base = c ? `(x ${sgn(-c)})` : 'x';
    return {
      kind: 'choice', choices, answer: String(ans), expected: String(ans),
      prompt: `$f'(x) = ${k === 1 ? '' : k === -1 ? '-' : k}${base}${m === 2 ? '^2' : ''}$ 일 때, $f$ 는 $x = ${c}$ 에서?`,
      hints: [`$x = ${c}$ 의 왼쪽과 오른쪽에서 $f'$ 의 부호를 각각 구하세요.`, '부호가 $+ \\to -$ 이면 극대, $- \\to +$ 이면 극소, 바뀌지 않으면 극값이 아닙니다.'],
      solution: m === 2 ? `$${fac(c)}^2 \\ge 0$ 이라 $f'$ 의 부호가 양쪽에서 같습니다. 임계점이지만 극값이 아닙니다.` : `$f'$ 의 부호가 ${k > 0 ? '$- \\to +$ 이므로 극소' : '$+ \\to -$ 이므로 극대'}입니다.`,
    };
  },
  rng => { // 그림 조작: 극소점으로
    const pq = pick(rng, PQ), F = cubicOf(pq), [p, q] = pq, X = [p - 1.4, q + 1.4];
    let lo = Infinity, hi = -Infinity; for (let i = 0; i <= 100; i++) { const y = F.f(X[0] + (X[1] - X[0]) * i / 100); lo = Math.min(lo, y); hi = Math.max(hi, y); }
    const pad = (hi - lo) * 0.1;
    return {
      kind: 'manipulate',
      prompt: `곡선 $f(x) = ${cubicTex(F)}$ 위의 점을 끌어 <b>극소점</b>에 놓으세요.`,
      mount: el => createGraph(el, { width: 380, height: 280, x: X, y: [lo - pad, hi + pad],
        points: [{ id: 'p', x: p - 1, color: COL.ink, draggable: true, on: F.f, snap: 0.05 }],
        draw: (g, s) => { g.fn(F.f, COL.f, 2.5); g.tangent(F.f, s.points.p.x, COL.tan, 1.5); return `x = ${fmt(s.points.p.x, 2)} · f′(x) = ${fmt(dfdx(F.f, s.points.p.x), 2)}`; } }),
      check: api => Math.abs(api.get().p - q) < 0.06,
      expected: { get: () => ({ p: q }) },
      hints: ['극소점에서는 접선이 수평이고, 왼쪽은 내리막, 오른쪽은 오르막입니다.', '골짜기 바닥을 찾으세요.'],
      solution: `$f'(x) = 3${fac(p)}${fac(q)}$ 의 부호가 $x = ${q}$ 에서 $- \\to +$ 로 바뀌므로 극소점은 $x = ${q}$ 입니다.`,
    };
  },
  rng => { // 여러 단계: 극댓값 − 극솟값
    const pq = pick(rng, PQ), d = randInt(rng, -4, 4), F = cubicOf(pq, d), [p, q] = pq, M = F.f(p), m = F.f(q), ans = M - m;
    return {
      kind: 'numeric', answer: ans, tol: 1e-6, expected: String(ans),
      prompt: `$f(x) = ${cubicTex(F)}$ 의 (극댓값) − (극솟값)을 구하세요.`,
      hints: [
        `1단계: 미분해 인수분해합니다. $f'(x) = 3x^2 ${mono(2 * F.B, 'x')} ${F.C ? sgn(F.C) : ''} = 3${fac(p)}${fac(q)}$`,
        `2단계: 부호표를 그립니다. $x \\lt ${p}$ 에서 $+$, $${p} \\lt x \\lt ${q}$ 에서 $-$, $x \\gt ${q}$ 에서 $+$. 그래서 $x = ${p}$ 가 극대, $x = ${q}$ 가 극소입니다.`,
        `3단계: 두 점의 함숫값을 계산해 뺍니다. 상수항 ${d}는 두 값에 똑같이 더해지므로 차이에는 영향이 없습니다.`,
      ],
      solution: `극댓값 $f(${p}) = ${M}$, 극솟값 $f(${q}) = ${m}$, 차이 $${M} - (${m}) = ${ans}$`,
    };
  },
  rng => { // "왜?" 개념 문제
    const [prompt, right, wrongs, why] = pick(rng, WHY);
    const choices = shuffle(rng, [right, ...wrongs]);
    const k = String(choices.indexOf(right));
    return { kind: 'choice', choices, answer: k, expected: k, prompt, hints: ['$f\'$ 은 한 점의 기울기, 증가·극값은 여러 점의 비교라는 차이를 떠올리세요.'], solution: why };
  },
];

export default {
  id: 'c1u5-01',
  title: '증가·감소와 극값',
  skill: 'c1u5.extrema',
  cards: [
    { tag: '생각해 보기', title: '봉우리는 어떻게 알아볼까',
      html: `<p>등산 앱이 보여 주는 높이 그래프를 떠올려 보세요. 그래프를 눈으로 보면 "여기가 봉우리, 저기가 골짜기"라고 바로 말할 수 있습니다.</p>
        <p>그런데 그래프 그림 없이 <b>높이를 계산하는 식</b>만 받았다면 어떨까요? 봉우리는 정확히 어디이고, 거기서 무엇이 성립할까요? 길이 평평한 곳(기울기 0)은 언제나 봉우리나 골짜기일까요?</p>
        <p>이번 레슨은 도함수 $f'$ 하나로 이 질문에 답합니다. 신경망 학습이 "손실의 골짜기 찾기"라는 점에서, 이것은 AI 수학의 출발점이기도 합니다.</p>` },

    { tag: '왜 필요한가', title: '점 몇 개로는 봉우리를 놓친다',
      html: `<p>식만 있을 때 가장 쉬운 방법은 몇 개의 $x$ 에서 값을 계산해 점을 찍는 것입니다. $f(x) = x^3 - 3x$ 에서 $x = -2, 0, 2$ 를 넣으면 $-2, 0, 2$ 가 나옵니다. 점만 보면 계속 올라가는 함수처럼 보입니다.</p>
        <p>"실제 곡선"을 켜 보세요. 점 사이에 봉우리와 골짜기가 숨어 있었습니다.</p>`,
      mount: el => createGraph(el, { x: [-2.6, 2.6], y: [-3, 3], width: 460, height: 300, state: { curve: false },
        controls: '<label class="row"><input type="checkbox" data-s="curve"> 실제 곡선 보기</label>',
        draw: sampleDraw }) },

    { tag: '왜 필요한가', title: '모든 점에서 방향을 알려 주는 도구',
      html: `<p>앞 카드의 점 세 개는 봉우리와 골짜기를 모두 놓쳤습니다. 점을 아무리 촘촘히 찍어도 그 사이에서 무슨 일이 일어나는지는 보장할 수 없습니다.</p>
        <p>우리에게 필요한 것은 <b>모든 점에서 "지금 올라가는 중인지, 내려가는 중인지"</b>를 알려 주는 도구이고, 그것이 도함수입니다.</p>` },

    { tag: '숫자로 먼저', title: '기울기의 부호를 표로',
      html: `<p>$f(x) = x^3 - 3x$ 와 그 도함수 $f'(x) = 3x^2 - 3$ 을 나란히 계산했습니다. 마지막 줄은 $f'$ 의 부호만 따로 적은 것입니다.</p>
        ${numTable}
        <p>$f$ 의 값을 왼쪽부터 읽으면 $-2$ 에서 $2$ 까지 올라갔다가(${c(COL.ddf, '+')} 구간), $2$ 에서 $-2$ 까지 내려오고(${c(COL.df, '−')} 구간), 다시 올라갑니다. $f'$ 이 양수인 곳에서 $f$ 가 올라가고, 음수인 곳에서 내려갑니다. 그리고 방향이 바뀌는 $x = -1$ 과 $x = 1$ 에서 정확히 $f' = 0$ 입니다.</p>` },

    { tag: '숫자로 먼저', title: '부호가 방향을 정하는 이유',
      html: `<p>표의 관찰은 우연이 아닙니다. 국소 선형 근사에서 배웠듯이, $x$ 를 아주 조금 $\\Delta x$ 만큼 움직이면 함숫값은 대략 기울기 × 움직인 거리만큼 변합니다.</p>
        <p>$$f(x + \\Delta x) \\approx f(x) + f'(x)\\,\\Delta x$$</p>
        <p>오른쪽으로 움직이면($\\Delta x > 0$) 변화량 $f'(x)\\Delta x$ 의 부호는 $f'(x)$ 의 부호와 같습니다. 그래서 $f'(x) > 0$ 이면 오른쪽으로 갈 때 값이 올라가고, $f'(x) \\lt 0$ 이면 내려갑니다. 다만 이것은 "근사"라서 아직 증명은 아닙니다. 정확한 근거는 뒤의 "유도" 카드에서 평균값 정리로 채웁니다.</p>`,
      check: { kind: 'numeric', answer: -0.75, tol: 0.005, expected: '-0.75',
        prompt: '표에서 $f(1.5) = -1.125$, $f\'(1.5) = 3.75$ 입니다. 선형 근사로 $f(1.6)$ 을 추정하면?',
        hint: '$\\Delta x = 0.1$ 입니다. $f(1.5) + f\'(1.5)\\times 0.1$ 을 계산하세요.',
        why: '$-1.125 + 3.75 \\times 0.1 = -0.75$. 실제 값은 $1.6^3 - 3\\times1.6 = -0.704$ 로, 근사와 가깝습니다. 기울기가 양수라 값이 올라갔다는 방향은 정확히 맞습니다.' } },

    { tag: '직접 해 보기', title: '부호표를 그림으로',
      html: `<p>곡선 위의 점을 끌어 보세요. ${c(COL.tan, '접선')}의 기울기가 $f'(x)$ 입니다.</p>
        <p>아래 띠는 $f'$ 의 부호를 칠한 <b>부호표</b>로, ${c(COL.ddf, '녹색')}은 $f' > 0$, ${c(COL.df, '주황')}은 $f' \\lt 0$ 입니다. 띠의 색이 바뀌는 곳과 ${c(COL.sec, '봉우리·골짜기 표시')}를 비교하고, "평평하지만 극값 아님" 함수도 꼭 골라 보세요. 접선이 수평인데 띠의 색이 안 바뀌는 점이 있습니다.</p>`,
      mount: el => createGraph(el, { state: { which: 'cubic', showD: false },
        points: [{ id: 'p', x: -1.8, color: COL.ink, draggable: true, on: (x, s) => FUNCS[s.which].f(x) }],
        controls: `<label class="row">함수 <select data-s="which">${Object.entries(FUNCS).map(([k, F]) => `<option value="${k}">${F.name}</option>`).join('')}</select></label>
          <label class="row"><input type="checkbox" data-s="showD"> ${c(COL.df, '도함수 f′(x) 그래프')}</label>`,
        view: s => { if (s.which !== s.last) { if (s.last) s.points.p.x = FUNCS[s.which].x[0] + 0.4; s.last = s.which; } return { x: FUNCS[s.which].x, y: FUNCS[s.which].y }; },
        draw: extDraw }) },

    { tag: '일반화', title: '증가와 감소를 정확히 말하기',
      html: `<p>"올라간다"를 수학의 말로 바꿔 둡니다. 구간 안의 어떤 두 점을 골라도 오른쪽 점의 함숫값이 더 크면 $f$ 가 그 구간에서 ${term('증가', 'increasing')}한다고 합니다. 반대로 언제나 더 작으면 ${term('감소', 'decreasing')}합니다.</p>
        <p class="big-idea">$$x_1 \\lt x_2 \\;\\Rightarrow\\; f(x_1) \\lt f(x_2) \\quad (\\text{증가})$$</p>
        <p>그리고 이번 레슨의 첫 번째 정리는 이렇습니다. 구간 전체에서 $f' > 0$ 이면 $f$ 는 그 구간에서 증가하고, $f' \\lt 0$ 이면 감소합니다. 정의는 "두 점의 비교"이고 정리의 조건은 "각 점의 기울기"라는 점에 주목하세요. 이 둘을 잇는 다리가 필요합니다.</p>`,
      steps: [
        '$x_1, x_2$: 구간 안에서 아무렇게나 고른 두 점입니다. "아무렇게나"가 중요합니다. 몇 개만 확인해서는 안 됩니다.',
        '$f(x_1) \\lt f(x_2)$: 오른쪽 점이 더 높다는 뜻입니다. 이것이 모든 쌍에서 성립해야 증가입니다.',
        `$f'(x) > 0$: 각 점에서 ${c(COL.tan, '접선')}이 오른쪽 위로 기울어 있다는 뜻입니다. 한 점의 정보를 구간 전체에서 모아 두 점의 비교로 바꾸는 것이 다음 카드의 일입니다.`,
      ] },

    { tag: '유도', title: '평균값 정리가 다리를 놓는다',
      html: '<p>평균값 정리(도함수의 응용 단원)는 "두 점을 잇는 할선과 기울기가 같은 접선이 그 사이 어딘가에 있다"는 정리였습니다. 이것으로 $f\' > 0 \\Rightarrow$ 증가를 증명합니다.</p>',
      steps: [
        '<b>1단계.</b> 구간 안의 두 점 $x_1 \\lt x_2$ 를 고릅니다. $f$ 는 이 구간에서 미분가능하므로 $[x_1, x_2]$ 에서 평균값 정리를 쓸 수 있습니다.',
        '<b>2단계.</b> 평균값 정리에 의해 $x_1$ 과 $x_2$ 사이에 어떤 점 $\\xi$ 가 있어서 $$f(x_2) - f(x_1) = f\'(\\xi)\\,(x_2 - x_1).$$',
        '<b>3단계.</b> 오른쪽의 두 인수를 봅니다. $\\xi$ 도 구간 안의 점이므로 가정에 의해 $f\'(\\xi) > 0$ 이고, $x_2 - x_1 > 0$ 입니다. 양수 × 양수 = 양수.',
        '<b>4단계.</b> 따라서 $f(x_2) - f(x_1) > 0$, 즉 $f(x_1) \\lt f(x_2)$. $x_1, x_2$ 를 아무렇게나 골랐으므로 $f$ 는 증가합니다. ∎',
        '<b>덤.</b> 같은 논리로 $f\' \\lt 0$ 이면 감소, 구간 전체에서 $f\' = 0$ 이면 $f(x_2) = f(x_1)$ 이라 상수함수입니다. 선형 근사의 "대략"이 평균값 정리의 "정확히 어떤 $\\xi$ 에서"로 바뀌면서 증명이 완성됩니다.',
      ] },

    { tag: '일반화', title: '극대와 극소: 동네에서 가장 높은 곳',
      html: `<p>점 $c$ 근처의 모든 $x$ 에 대해 $f(x) \\le f(c)$ 이면 $f$ 는 $c$ 에서 ${term('극대', 'local maximum')}이고, $f(c)$ 를 극댓값이라고 합니다. 근처에서 $f(x) \\ge f(c)$ 이면 ${term('극소', 'local minimum')}입니다. 둘을 합쳐 ${term('극값', 'local extremum')}이라고 부릅니다.</p>
        <p>"근처에서"가 핵심입니다. 극대는 동네 뒷산의 꼭대기일 뿐, 전체에서 가장 높은 봉우리가 아닙니다. 그림의 ${c(COL.sec, '극대점')} $x = -1$ 의 값은 $2$ 이지만, 오른쪽으로 가면 곡선은 훨씬 높이 올라갑니다. 전체에서 가장 큰 값(최댓값)은 레슨 3에서 다룹니다.</p>`,
      mount: el => createGraph(el, { x: [-2.6, 3.2], y: [-3, 9], width: 460, height: 300,
        draw: g => { g.fn(g3, COL.f, 2.5); g.hline(2, COL.sec, 1); g.dot(-1, 2, COL.sec, 6); g.text(-1, 2, '극대 (값 2)', COL.sec, 12);
          g.dot(1, -2, COL.sec, 6); g.text(1, -2, '극소', COL.sec, 12);
          return `$f(x) = x^3 - 3x$: 극댓값은 $f(-1) = 2$ 이지만 $f(3) = 18$ 로 더 큰 값이 있습니다.`; } }) },

    { tag: '유도', title: '봉우리에서는 접선이 수평이다 (페르마)',
      html: `<p>극대점 P에서 왜 $f' = 0$ 일까요? 할선으로 직접 확인합니다. P는 동네에서 가장 높으므로 근처의 점 Q는 P보다 낮거나 같습니다.</p>
        <p>슬라이더로 $h$ 를 바꿔 보세요. Q가 오른쪽($h > 0$)이면 ${c(COL.sec, '할선')}은 내려가므로 기울기가 0 이하, Q가 왼쪽($h \\lt 0$)이면 올라오므로 0 이상입니다.</p>`,
      mount: el => createGraph(el, { x: [-2.6, 1.2], y: [-1, 3], width: 460, height: 300, state: { h: 0.8 },
        controls: '<label class="row">h <input type="range" min="-1.2" max="1.2" step="0.01" data-s="h"><b data-out="h"></b></label>',
        draw: fermatDraw }),
      steps: [
        '<b>오른쪽에서.</b> $h > 0$ 이면 분자 $f(c + h) - f(c) \\le 0$, 분모 $h > 0$. 그래서 차분몫 $\\le 0$ 이고, $h \\to 0^+$ 극한도 $\\le 0$ 입니다.',
        '<b>왼쪽에서.</b> $h \\lt 0$ 이면 분자 $\\le 0$, 분모 $\\lt 0$. 음수 ÷ 음수라 차분몫 $\\ge 0$, $h \\to 0^-$ 극한도 $\\ge 0$ 입니다.',
        `<b>결론.</b> $f'(c)$ 가 존재한다면 두 한쪽 극한이 같아야 합니다. 0 이하이면서 0 이상인 수는 0뿐이므로 $f'(c) = 0$. 이것이 ${term('페르마 정리', "Fermat's theorem")}입니다.`,
        '<b>조건 확인.</b> 증명에서 "$f\'(c)$ 가 존재한다면"을 썼습니다. 이 가정이 없으면 결론도 없습니다. 다음 카드에서 이 틈을 메웁니다.',
      ] },

    { tag: '일반화', title: '임계점: 극값의 후보 명단',
      html: `<p>페르마 정리를 뒤집어 읽으면 극값을 찾을 곳이 정해집니다. 극값이 생기는 점 $c$ 에서는 $f'(c) = 0$ 이거나, 아니면 애초에 $f'(c)$ 가 존재하지 않습니다(뾰족한 점 등). 이 두 종류의 점을 ${term('임계점', 'critical point')}이라고 부릅니다.</p>
        <p class="big-idea">임계점: $f'(c) = 0$ 이거나 $f'(c)$ 가 존재하지 않는 정의역 안의 점</p>
        <p>임계점은 <b>후보</b>입니다. 극값은 반드시 임계점 중에 있지만, 임계점이라고 모두 극값은 아닙니다. 후보 명단을 만든 다음 하나씩 심사하는 것이 다음 순서입니다.</p>`,
      check: { kind: 'numeric', answer: 4, expected: '4',
        prompt: '$f(x) = x^3 - 6x^2 + 9x$ 의 임계점은 두 개입니다. 두 임계점의 합은?',
        hint: '$f\'(x) = 3x^2 - 12x + 9$ 를 3으로 묶어 인수분해하세요.',
        why: '$f\'(x) = 3(x^2 - 4x + 3) = 3(x - 1)(x - 3)$ 이므로 임계점은 $x = 1, 3$, 합은 4입니다. 다항함수는 어디서나 미분가능하므로 $f\' = 0$ 인 점만 후보입니다.' } },

    { tag: '일반화', title: '1계 도함수 판정법',
      html: `<p>후보 심사법은 부호표에 이미 들어 있습니다. 임계점 $c$ 를 지날 때 $f'$ 의 부호 변화를 봅니다. 왼쪽에서 올라오다가(+) 오른쪽에서 내려가면(−) $c$ 는 꼭대기, 반대면 바닥입니다. 이것이 ${term('1계 도함수 판정법', 'first derivative test')}입니다.</p>
        <p>네 경우를 골라 보세요. $+ \\to -$ 이면 극대, $- \\to +$ 이면 극소, 부호가 안 바뀌면 극값이 아닙니다. $f'$ 이 없는 $|x|$ 같은 임계점에도 통합니다.</p>`,
      mount: el => createGraph(el, { x: [-2, 2], y: [-2.5, 3], width: 460, height: 280, state: { which: 'max' },
        controls: `<label class="row">함수 <select data-s="which">${Object.entries(CASES).map(([k, F]) => `<option value="${k}">${F.name}</option>`).join('')}</select></label>`,
        draw: caseDraw }) },

    { tag: '일반화', title: '판정법이 맞는 이유',
      html: `<p>판정법은 앞의 두 정리를 이어 붙인 것입니다. $c$ 바로 왼쪽 구간에서 $f' > 0$ 이면 그 구간에서 $f$ 는 증가하므로, 왼쪽 점들은 모두 $f(c)$ 보다 낮습니다. 오른쪽 구간에서 $f' \\lt 0$ 이면 감소하므로 오른쪽 점들도 $f(c)$ 보다 낮습니다. 양쪽 모두 낮으니 $c$ 는 극대입니다.</p>
        <p>부호가 바뀌지 않으면, 예를 들어 양쪽 모두 $+$ 이면 왼쪽은 $f(c)$ 보다 낮고 오른쪽은 높습니다. 꼭대기도 바닥도 아닌, 그냥 지나가는 점입니다.</p>`,
      check: { kind: 'choice', answer: 2, expected: '2',
        choices: ['극대', '극소', '극값이 아니다'],
        prompt: '$f\'(x) = (x - 1)^2(x + 2)$ 일 때, $f$ 는 $x = 1$ 에서?',
        hint: '$x = 0.9$ 와 $x = 1.1$ 에서 $f\'$ 의 부호를 각각 구해 보세요. $(x - 1)^2$ 은 음수가 될 수 있나요?',
        why: '$(x - 1)^2 \\ge 0$ 이고 $x = 1$ 근처에서 $x + 2 > 0$ 이므로 $f\'$ 은 $x = 1$ 양쪽에서 모두 양수입니다. 부호가 바뀌지 않으므로 극값이 아닙니다. 반면 $x = -2$ 에서는 $x + 2$ 의 부호가 바뀌어 $- \\to +$, 극소입니다.' } },

    { tag: '흔한 오해', title: '임계점에 대한 오해',
      html: `<div class="note warn"><b>오해 1. "$f'(c) = 0$ 이면 $c$ 에서 극값이다"</b>
          $x^3$ 은 $x = 0$ 에서 $f' = 0$ 이지만 극값이 아닙니다. $f' = 0$ 은 후보 자격일 뿐이고, 부호가 바뀌어야 극값입니다.</div>
        <div class="note warn"><b>오해 2. "극값은 $f' = 0$ 인 곳에서만 생긴다"</b>
          $|x|$ 는 $x = 0$ 에서 극소이지만 $f'(0)$ 은 존재하지 않습니다. ReLU 같은 꺾인 함수를 다룰 때 특히 중요합니다.</div>` },

    { tag: '흔한 오해', title: '증가와 극값에 대한 오해',
      html: `<div class="note warn"><b>오해 3. "한 점에서라도 $f' = 0$ 이면 증가함수가 아니다"</b>
          $x^3$ 은 $x = 0$ 에서 $f' = 0$ 이지만 실수 전체에서 증가합니다. $x_1 \\lt x_2$ 이면 언제나 $x_1^3 \\lt x_2^3$ 이기 때문입니다. $f' > 0$ 은 증가의 충분조건이지 필요조건이 아닙니다.</div>
        <div class="note warn"><b>오해 4. "극댓값은 극솟값보다 크다"</b>
          서로 다른 동네의 봉우리와 골짜기이므로 크기 비교가 보장되지 않습니다. 예를 들어 $f(x) = x + \\frac1x$ 는 $x = -1$ 에서 극댓값 $-2$, $x = 1$ 에서 극솟값 $2$ 를 가집니다. 극댓값이 극솟값보다 작습니다.</div>` },

    { tag: '풀이 예제', title: '부호표로 증가·감소와 극값 구하기',
      html: '<p>문제: $f(x) = x^3 - 3x^2 - 9x + 5$ 의 증가·감소 구간과 극값을 구하라. 먼저 직접 풀어 본 뒤 한 단계씩 펼쳐 보세요.</p>',
      steps: [
        '<b>미분하고 인수분해.</b> $f\'(x) = 3x^2 - 6x - 9 = 3(x^2 - 2x - 3) = 3(x + 1)(x - 3)$.',
        '<b>임계점.</b> $f\' = 0$ 에서 $x = -1, 3$. 다항함수라 $f\'$ 이 없는 점은 없습니다.',
        '<b>부호표.</b> 두 임계점이 수직선을 세 구간으로 나눕니다. 각 구간에서 아무 점이나 넣어 봅니다. $x = -2$: $3(-1)(-5) = 15 > 0$. $x = 0$: $3(1)(-3) = -9 \\lt 0$. $x = 4$: $3(5)(1) = 15 > 0$.',
        '<b>증가·감소.</b> 증가 구간 $(-\\infty, -1]$, $[3, \\infty)$, 감소 구간 $[-1, 3]$.',
        '<b>극값.</b> $x = -1$ 에서 $+ \\to -$ 이므로 극대, 극댓값 $f(-1) = -1 - 3 + 9 + 5 = 10$. $x = 3$ 에서 $- \\to +$ 이므로 극소, 극솟값 $f(3) = 27 - 27 - 27 + 5 = -22$.',
      ] },

    { tag: '풀이 예제', title: '다항식이 아닌 함수: x e^(−x)',
      html: '<p>문제: $f(x) = xe^{-x}$ 의 극값을 구하라. 곱의 법칙이 필요합니다. 그림은 답을 확인하는 용도로만 쓰고, 먼저 식으로 풀어 보세요.</p>',
      mount: el => createGraph(el, { x: [-0.8, 5], y: [-0.5, 0.6], width: 460, height: 240,
        draw: g => { const f = x => x * Math.exp(-x), df = x => Math.exp(-x) * (1 - x);
          signStrip(g, df); g.fn(f, COL.f, 2.5); g.line(1, f(1), 0, COL.tan, 1.5, [6, 4]); g.dot(1, f(1), COL.sec, 6); g.text(1, f(1), '극대', COL.sec, 12);
          return `${c(COL.ddf, '녹색 띠')}에서 ${c(COL.df, '주황 띠')}로 바뀌는 $x = 1$ 에서 ${c(COL.tan, '접선')}이 수평입니다.`; } }),
      steps: [
        '<b>미분.</b> 곱의 법칙으로 $f\'(x) = 1\\cdot e^{-x} + x\\cdot(-e^{-x}) = e^{-x}(1 - x)$.',
        '<b>임계점.</b> $e^{-x}$ 는 언제나 양수이므로 0이 될 수 없습니다. 그래서 $f\' = 0 \\iff 1 - x = 0 \\iff x = 1$.',
        '<b>부호.</b> $f\'$ 의 부호는 $1 - x$ 의 부호와 같습니다. $x \\lt 1$ 에서 $+$, $x > 1$ 에서 $-$.',
        '<b>결론.</b> $x = 1$ 에서 $+ \\to -$ 이므로 극대, 극댓값 $f(1) = e^{-1} \\approx 0.3679$. 점검: $f(0.9) \\approx 0.3659$, $f(1.1) \\approx 0.3662$ 로 양쪽 모두 조금 낮습니다.',
      ] },

    { tag: 'AI 연결', title: '경사하강법은 임계점에서 멈춘다',
      html: `<p>신경망 학습의 기본 규칙(레슨 5에서 자세히 다룹니다)은 $w \\leftarrow w - \\eta\\,L'(w)$ 입니다. 손실 $L$ 의 기울기 반대쪽으로 조금씩 움직입니다. $L'(w) = 0$ 이 되면 걸음이 0이 되어 멈춥니다. 즉 ${term('경사하강법', 'gradient descent')}은 <b>임계점</b>을 찾는 방법이고, 그 임계점이 극소인지는 스스로 판정하지 못합니다.</p>
        <p>예를 들어 손실 $f(x) = \\frac{x^4}{4} - x^3$ 은 $f'(x) = x^2(x - 3)$ 이라 임계점이 $x = 0$ 과 $x = 3$ 입니다. $x = 0$ 은 $x^3$ 처럼 평평하지만 극값이 아닌 점입니다. 다음 카드에서 경사하강법이 이 점에서 어떻게 되는지 직접 봅니다.</p>` },

    { tag: 'AI 연결', title: '평평한 점에서 멈칫하는 경사하강법',
      html: `<p>손실 $f(x) = \\frac{x^4}{4} - x^3$ 위에서 경사하강법을 실행해 봅니다.</p>
        <p>시작점을 $x \\lt 0$ 에 두고 "실행"을 누르면 걸음이 점점 작아져 $x = 0$ 근처에서 거의 멈춥니다. 시작점을 $0$ 과 $3$ 사이로 옮기면 극소 $x = 3$ 으로 갑니다.</p>`,
      mount: el => createGD(el, { custom: PLATEAU, lr: 0.1, lrMin: 0.01, lrMax: 0.2, maxRun: 80, width: 460, height: 300 }) },

    { tag: 'AI 연결', title: '고차원에서는 안장점이 문제다',
      html: `<p>1차원의 "평평하지만 극값이 아닌 점"은 다변수에서 ${term('안장점', 'saddle point')}이 됩니다. 말 안장처럼 한 방향으로는 오르막, 다른 방향으로는 내리막인 점입니다. 모든 방향의 기울기가 0이라 경사하강법은 여기서도 느려집니다.</p>
        <p>가중치가 수백만 개인 신경망에서는 모든 방향이 동시에 오르막인 진짜 극소보다, 어떤 방향으로는 내려갈 수 있는 안장점이 훨씬 흔하다는 연구가 있습니다. 미니배치에서 오는 잡음(SGD)과 관성(모멘텀)이 이런 평평한 곳을 빠져나가는 데 도움이 됩니다.</p>
        <p>또 ReLU $\\max(0, x)$ 는 $x = 0$ 에서 $|x|$ 처럼 꺾여 도함수가 없습니다. 오해 2에서 본 "$f'$ 이 없는 임계점"입니다. PyTorch 같은 프레임워크는 이런 점에서 기울기를 약속된 값(보통 0)으로 정해 계산을 이어 갑니다.</p>` },
  ],
  extras: [
    { kind: 'rigor', title: '페르마 정리와 판정법의 엄밀한 근거',
      html: `<p><b>페르마 정리.</b> $f$ 가 열린 구간 안의 점 $c$ 에서 극대(또는 극소)이고 $f'(c)$ 가 존재하면 $f'(c) = 0$.</p>
        <p><b>증명(극대).</b> 어떤 $\\delta > 0$ 이 있어 $|h| \\lt \\delta$ 이면 $f(c + h) \\le f(c)$. $0 \\lt h \\lt \\delta$ 이면 $\\frac{f(c + h) - f(c)}{h} \\le 0$ 이므로 우극한 $f'(c) \\le 0$. $-\\delta \\lt h \\lt 0$ 이면 몫이 $\\ge 0$ 이므로 좌극한 $f'(c) \\ge 0$. 둘이 같아야 하므로 $f'(c) = 0$. ∎</p>
        <p><b>증가 판정.</b> $f$ 가 $[a, b]$ 에서 연속, $(a, b)$ 에서 $f' > 0$ 이고 $a \\le x_1 \\lt x_2 \\le b$ 이면, 평균값 정리로 $f(x_2) - f(x_1) = f'(\\xi)(x_2 - x_1) > 0$. 끝점에서의 연속만 있으면 닫힌 구간 $[a, b]$ 전체에서 증가합니다. 그래서 풀이 예제에서 증가 구간을 $[3, \\infty)$ 처럼 닫아서 써도 됩니다.</p>
        <p><b>1계 도함수 판정.</b> $f$ 가 $c$ 에서 연속이고, $(c - \\delta, c)$ 에서 $f' > 0$, $(c, c + \\delta)$ 에서 $f' \\lt 0$ 이면 위의 판정으로 $f$ 는 $[c - \\delta, c]$ 에서 증가, $[c, c + \\delta]$ 에서 감소하므로 근처의 모든 $x$ 에 대해 $f(x) \\le f(c)$. $c$ 에서의 연속 조건이 빠지면 결론이 깨질 수 있습니다(값이 뚝 떨어진 점을 생각해 보세요).</p>
        <p><b>역은 거짓.</b> "$f'(c) = 0 \\Rightarrow$ 극값"은 $x^3$ 으로, "$f$ 증가 $\\Rightarrow f' > 0$"도 $x^3$ 으로 반례가 됩니다. 증가함수에 대해 참인 것은 $f' \\ge 0$ 뿐입니다.</p>` },
  ],
  practice: { count: 7, generators },
};
