// C1-U2 도함수: 정의와 기본 규칙 · 레슨 6: 삼각·지수·로그 함수의 도함수
// 카드형(2026-12): 사인의 기울기 표 → 덧셈정리 + 두 기본 극한 → 코사인·라디안 → bˣ 의 기울기는 자기 높이에 비례 → e → ln x (로그 법칙으로) → tan.
// 범위: 연쇄법칙(c1u3)을 쓰지 않는다. (bˣ)' = bˣ ln b 의 "ln b" 확인은 수치로, 증명은 다음 단원으로 미룬다.
import { createGraph, COL, fmt } from '../../js/viz/graph.js';
import { randInt, nonzero, pick, shuffle } from '../../js/practice/engine.js';
import { terms } from '../../js/core/term.js';

const term = terms();
const c = (col, s) => `<span style="color:${col}">${s}</span>`; // 그림 속 색과 같은 색으로 글자 칠하기
const poly = ts => ts.filter(([k]) => k).map(([k, v], i) => (k < 0 ? (i ? ' - ' : '-') : i ? ' + ' : '') + (Math.abs(k) === 1 && v ? '' : Math.abs(k)) + v).join('') || '0';
const cf = k => (k === 1 ? '' : k === -1 ? '-' : String(k)); // 계수 표기
const num = (x, d = 6) => String(+x.toFixed(d));
const cd = (f, x, h = 1e-5) => (f(x + h) - f(x - h)) / (2 * h); // 중앙 차분

// ---------- 숫자로 먼저: sin x 의 기울기 표 ----------
const SX = [['0', 0], ['\\frac{\\pi}{6}', Math.PI / 6], ['\\frac{\\pi}{4}', Math.PI / 4], ['\\frac{\\pi}{3}', Math.PI / 3], ['\\frac{\\pi}{2}', Math.PI / 2], ['\\frac{2\\pi}{3}', 2 * Math.PI / 3], ['\\pi', Math.PI]];
const sinTable = `<table class="numtab">
  <tr><th>$x$</th>${SX.map(([t]) => `<td>$${t}$</td>`).join('')}</tr>
  <tr><th>$\\sin x$ 의 기울기</th>${SX.map(([, x]) => `<td>${num(cd(Math.sin, x), 4)}</td>`).join('')}</tr>
  <tr><th>$\\cos x$</th>${SX.map(([, x]) => `<td>${num(Math.cos(x), 4)}</td>`).join('')}</tr></table>`;
function sinSlopeDraw(g) {
  g.fn(Math.sin, COL.f, 2.5);
  for (const [, x] of SX) { g.segment(x - 0.35, Math.sin(x) - 0.35 * Math.cos(x), x + 0.35, Math.sin(x) + 0.35 * Math.cos(x), COL.tan, 2); g.dot(x, Math.sin(x), COL.tan, 4); }
  return `${c(COL.f, '$y = \\sin x$')} 와 표의 점들에서의 ${c(COL.tan, '짧은 접선')}`;
}

// ---------- 직접 해 보기: 기울기 자취로 f′를 그려 보고 정답 공식과 비교 ----------
const FN = {
  sin: { label: 'sin x', f: Math.sin, df: Math.cos, ans: 'cos x', x0: -3 },
  cos: { label: 'cos x', f: Math.cos, df: x => -Math.sin(x), ans: '−sin x', x0: -3 },
  exp: { label: 'eˣ', f: Math.exp, df: Math.exp, ans: 'eˣ (자기 자신!)', x0: -3 },
  ln: { label: 'ln x', f: x => (x > 0 ? Math.log(x) : NaN), df: x => (x > 0 ? 1 / x : NaN), ans: '1/x', x0: 0.3 },
};
function traceDraw(g, s) {
  const F = FN[s.which], P = s.points.P;
  if (s.last !== s.which) { s.trail = []; s.last = s.which; P.x = F.x0; }
  if (s.which === 'ln' && P.x < 0.15) P.x = 0.15;
  P.y = F.f(P.x);
  const m = F.df(P.x);
  s.trail.push([P.x, m]);
  if (s.trail.length > 600) s.trail.shift();
  g.fn(F.f, COL.f, 2.5);
  if (s.reveal) g.fn(F.df, COL.df, 2, [6, 4]);
  for (const [tx, ty] of s.trail) g.dot(tx, ty, COL.df, 1.8);
  g.line(P.x, P.y, m, COL.tan, 2);
  g.dot(P.x, m, COL.df, 7);
  return `${c(COL.tan, '접선 기울기')} = ${c(COL.df, '점의 높이')} = <b>${fmt(m, 3)}</b><br>${s.reveal ? c(COL.df, `정답: $f'$ = <b>${F.ans}</b>`) : '<span class="muted">자취가 어떤 함수처럼 보이나요?</span>'}`;
}

// ---------- 두 기본 극한: 단위원에서 호의 길이 h 와 높이 sin h ----------
const LIMS = [1, 0.5, 0.1, 0.01];
const limTable = `<table class="numtab">
  <tr><th>$h$</th>${LIMS.map(h => `<td>${h}</td>`).join('')}</tr>
  <tr><th>$\\dfrac{\\sin h}{h}$</th>${LIMS.map(h => `<td>${num(Math.sin(h) / h)}</td>`).join('')}</tr>
  <tr><th>$\\dfrac{\\cos h - 1}{h}$</th>${LIMS.map(h => `<td>${num((Math.cos(h) - 1) / h)}</td>`).join('')}</tr></table>`;
function circleDraw(g, s) {
  const h = s.h, n = 120;
  for (let i = 0; i < n; i++) { const a = 2 * Math.PI * i / n, b = 2 * Math.PI * (i + 1) / n; g.segment(Math.cos(a), Math.sin(a), Math.cos(b), Math.sin(b), COL.gray, 1); }
  for (let i = 0; i < 60; i++) { const a = h * i / 60, b = h * (i + 1) / 60; g.segment(Math.cos(a), Math.sin(a), Math.cos(b), Math.sin(b), COL.tan, 3.5); }
  g.segment(0, 0, 1, 0, COL.gray, 1.5); g.segment(0, 0, Math.cos(h), Math.sin(h), COL.gray, 1.5);
  g.segment(Math.cos(h), 0, Math.cos(h), Math.sin(h), COL.df, 3);
  g.segment(Math.cos(h), 0, 1, 0, COL.ddf, 3);
  g.dot(Math.cos(h), Math.sin(h), COL.f, 5);
  return `${c(COL.tan, `호의 길이 = 각 $h = ${fmt(h, 3)}$`)} · ${c(COL.df, `높이 $\\sin h = ${fmt(Math.sin(h), 4)}$`)} · 비율 $\\frac{\\sin h}{h} = ${fmt(Math.sin(h) / h, 4)}$<br>
    ${c(COL.ddf, `빈틈 $1 - \\cos h = ${fmt(1 - Math.cos(h), 4)}$`)}<span class="muted"> (h보다 훨씬 빨리 작아짐)</span>`;
}

// ---------- 지수함수: (bʰ − 1)/h 의 표 ----------
const BS = [['2', 2], ['e', Math.E], ['3', 3]];
const EH = [0.1, 0.01, 0.001];
const expTable = `<table class="numtab">
  <tr><th>밑 $b$</th>${EH.map(h => `<td>$h = ${h}$</td>`).join('')}<td>모이는 값</td></tr>
  ${BS.map(([t, b]) => `<tr><th>$\\dfrac{${t}^h - 1}{h}$</th>${EH.map(h => `<td>${num((b ** h - 1) / h)}</td>`).join('')}<td>${num(Math.log(b), 4)}</td></tr>`).join('')}</table>`;
function expTanDraw(g) {
  for (const [, b] of [BS[0], BS[2]]) { g.fn(x => b ** x, COL.f, 2.5); g.line(0, 1, Math.log(b), COL.tan, 1.5); }
  g.dot(0, 1, COL.tan, 6);
  g.text(1.3, 2 ** 1.3, '2ˣ', COL.f); g.text(0.95, 3 ** 0.95 + 0.3, '3ˣ', COL.f);
  return `두 곡선 모두 $(0, 1)$ 을 지납니다. ${c(COL.tan, '접선')}의 기울기: $2^x$ 는 약 0.693, $3^x$ 는 약 1.099`;
}

// ---------- 직접 해 보기: bˣ 의 x = 0 에서의 기울기. b = e 일 때 정확히 1 ----------
function baseDraw(g, s) {
  const b = s.b, f = x => b ** x, k = Math.log(b);
  g.fn(Math.exp, COL.ddf, 1.5, [5, 4]);
  g.line(0, 1, 1, COL.gray, 1, [4, 4]);
  g.fn(f, COL.f, 2.5);
  g.line(0, 1, k, COL.tan, 2);
  g.dot(0, 1, COL.tan, 6);
  const near = Math.abs(b - Math.E) < 0.03;
  return `$b = ${fmt(b, 3)}$<br>${c(COL.tan, `$x = 0$ 의 접선 기울기 $k_b \\approx ${fmt(k, 3)}$`)}<br>
    ${near ? '<i class="ic ok"></i>$b \\approx e = 2.718\\ldots$ : 기울기 1, 도함수 = 자기 자신!' : `<span class="muted">${c(COL.ddf, '초록 점선')} = $e^x$, ${c(COL.gray, '회색 점선')} = 기울기 1. ${c(COL.tan, '접선')}이 ${c(COL.gray, '회색 점선')}과 겹치는 $b$ 를 찾아보세요.</span>`}`;
}

// ---------- 로그: eˣ 와 ln x 는 y = x 에 대해 거울상 ----------
function mirrorDraw(g, s) {
  const a = s.a, A = [a, Math.exp(a)], B = [Math.exp(a), a];
  g.segment(-3, -3, 5, 5, COL.gray, 1, [4, 4]);
  g.fn(Math.exp, COL.f, 2.5);
  g.fn(x => (x > 0 ? Math.log(x) : NaN), COL.sec, 2.5);
  g.line(A[0], A[1], Math.exp(a), COL.tan, 2);
  g.line(B[0], B[1], 1 / Math.exp(a), COL.df, 2);
  g.segment(A[0], A[1], B[0], B[1], COL.gray, 1, [2, 3]);
  g.dot(...A, COL.tan, 6); g.dot(...B, COL.df, 6);
  return `${c(COL.f, '$y = e^x$')} 위의 점 $(${fmt(A[0], 2)}, ${fmt(A[1], 2)})$: ${c(COL.tan, `기울기 $${fmt(Math.exp(a), 3)}$`)}<br>
    ${c(COL.sec, '$y = \\ln x$')} 위의 거울 점 $(${fmt(B[0], 2)}, ${fmt(B[1], 2)})$: ${c(COL.df, `기울기 $${fmt(1 / Math.exp(a), 3)} = \\frac{1}{${fmt(B[0], 2)}}$`)}`;
}

// ---------- 풀이 예제: eˣ 와 ln x 의 접선 ----------
function tangentPairDraw(g) {
  g.segment(-3, -3, 5, 5, COL.gray, 1, [4, 4]);
  g.fn(Math.exp, COL.f, 2.5);
  g.fn(x => (x > 0 ? Math.log(x) : NaN), COL.sec, 2.5);
  g.line(0, 1, 1, COL.tan, 2); g.line(1, 0, 1, COL.df, 2);
  g.dot(0, 1, COL.tan, 6); g.dot(1, 0, COL.df, 6);
  return `${c(COL.tan, '$y = x + 1$')}: $e^x$ 의 $x = 0$ 접선 · ${c(COL.df, '$y = x - 1$')}: $\\ln x$ 의 $x = 1$ 접선`;
}

// ---------- 연습 문제 ----------
// 도함수 짝 (TeX)
const PAIRS = [
  ['\\sin x', '\\cos x'], ['\\cos x', '-\\sin x'], ['e^x', 'e^x'], ['\\ln x', '\\frac{1}{x}'],
  ['2^x', '2^x \\ln 2'], ['\\log_2 x', '\\frac{1}{x \\ln 2}'], ['\\tan x', '\\sec^2 x'], ['-\\cos x', '\\sin x'],
];

const WHY = [ // [질문, 정답, 오답들, 해설]
  ['$(\\sin x)\' = \\cos x$ 가 성립하려면 각을 라디안으로 재야 하는 이유는?',
    '기본 극한 $\\frac{\\sin h}{h} \\to 1$ 은 호의 길이와 각이 같은 라디안에서만 성립하기 때문',
    ['도(°)로는 사인값을 계산할 수 없기 때문', '라디안이 더 큰 단위이기 때문', '코사인은 라디안에서만 정의되기 때문'],
    '단위원에서 라디안 각 $h$ 는 호의 길이 그 자체이고, 높이 $\\sin h$ 와 호의 길이의 비가 1로 갑니다. 각을 도로 재면 $\\sin(1°) \\approx 0.01745$ 처럼 $\\frac{\\pi}{180}$ 이라는 배율이 끼어들어 $(\\sin x)\' = \\frac{\\pi}{180}\\cos x$ 가 됩니다.'],
  ['$b^x$ 의 도함수가 언제나 자기 자신의 상수배인 이유는?',
    '$\\frac{b^{x+h} - b^x}{h} = b^x\\cdot\\frac{b^h - 1}{h}$ 로 $b^x$ 가 묶여 나오고, 남은 부분은 $x$ 와 무관하기 때문',
    ['$b^x$ 는 거듭제곱 법칙을 따르기 때문', '$b^x$ 의 그래프가 직선이기 때문', '모든 함수의 도함수는 자기 자신의 상수배이기 때문'],
    '지수법칙 $b^{x+h} = b^x b^h$ 덕분에 차분몫에서 $b^x$ 가 통째로 빠져나옵니다. 남은 $\\frac{b^h - 1}{h}$ 은 $h$ 만의 식이라 극한이 하나의 상수 $k_b$ 이고, 그래서 $(b^x)\' = k_b\\, b^x$ 입니다.'],
  ['$e$ 를 "특별한 밑"이라고 부르는 이유는?',
    '$e^x$ 의 $x = 0$ 에서의 기울기가 정확히 1이 되도록 고른 밑이라서, $(e^x)\' = e^x$ 이기 때문',
    ['$e$ 가 정수이기 때문', '$e^x$ 의 그래프만 $(0, 1)$ 을 지나기 때문', '$e$ 가 가장 큰 밑이기 때문'],
    '모든 $b^x$ 는 $(0, 1)$ 을 지나고 도함수가 $k_b\\,b^x$ 입니다. $k_2 \\approx 0.693$, $k_3 \\approx 1.099$ 사이 어딘가에 $k_b = 1$ 인 밑이 있고, 그것이 $e \\approx 2.718$ 입니다.'],
  ['$(\\ln 5x)\'$ 이 $\\frac{1}{5x}$ 가 아니라 $\\frac{1}{x}$ 인 이유는?',
    '$\\ln 5x = \\ln 5 + \\ln x$ 이고, 상수 $\\ln 5$ 는 미분하면 0이기 때문',
    ['로그의 도함수는 항상 $\\frac{1}{x}$ 이기 때문', '$\\ln 5x = (\\ln 5)(\\ln x)$ 이기 때문', '$\\ln 5x = 5\\ln x$ 이기 때문'],
    '로그 법칙으로 $\\ln 5x = \\ln 5 + \\ln x$ 입니다. 그래프로는 $\\ln x$ 를 위로 $\\ln 5$ 만큼 올린 것이라 기울기는 그대로 $\\frac1x$ 입니다.'],
];

const generators = [
  rng => { // a sin x + b cos x 의 미분계수
    const a = nonzero(rng, -4, 4), b = nonzero(rng, -4, 4), k = randInt(rng, 0, 2);
    const xt = ['0', '\\frac{\\pi}{2}', '\\pi'][k];
    const ans = [a, -b, -a][k];
    return {
      kind: 'numeric', answer: ans, expected: String(ans),
      prompt: `$f(x) = ${a === 1 ? '' : a === -1 ? '-' : a}\\sin x ${b < 0 ? '-' : '+'} ${Math.abs(b) === 1 ? '' : Math.abs(b)}\\cos x$ 일 때 $f'\\left(${xt}\\right)$ 는?`,
      hints: ["$(\\sin x)' = \\cos x$, $(\\cos x)' = -\\sin x$", `$f'(x) = ${poly([[a, '\\cos x'], [-b, '\\sin x']])}$`],
      solution: `$f'(x) = ${poly([[a, '\\cos x'], [-b, '\\sin x']])}$. $x = ${xt}$ 에서 $\\cos = ${[1, 0, -1][k]},\\ \\sin = ${[0, 1, 0][k]}$ 이므로 $f'(${xt}) = ${ans}$`,
    };
  },
  rng => { // a eˣ + b ln x 의 미분계수
    const a = nonzero(rng, -3, 3), b = nonzero(rng, -5, 5), x0 = pick(rng, [1, 2]);
    const ans = a * Math.exp(x0) + b / x0;
    return {
      kind: 'numeric', answer: ans, tol: 0.006, expected: ans.toFixed(2),
      prompt: `$f(x) = ${a === 1 ? '' : a === -1 ? '-' : a}e^x ${b < 0 ? '-' : '+'} ${Math.abs(b) === 1 ? '' : Math.abs(b)}\\ln x$ 일 때 $f'(${x0})$ 는? <span class="muted">(소수 둘째 자리까지, $e \\approx 2.71828$)</span>`,
      hints: ["$(e^x)' = e^x$, $(\\ln x)' = \\dfrac1x$", `$f'(${x0}) = ${cf(a)}e^{${x0}} ${b < 0 ? '-' : '+'} \\dfrac{${Math.abs(b)}}{${x0}}$`],
      solution: `$f'(x) = ${cf(a)}e^x ${b < 0 ? '-' : '+'} \\dfrac{${Math.abs(b)}}{x}$ 이므로 $f'(${x0}) = ${a}\\cdot${fmt(Math.exp(x0), 4)} ${b < 0 ? '-' : '+'} ${fmt(Math.abs(b) / x0, 4)} \\approx ${ans.toFixed(2)}$`,
    };
  },
  rng => { // 도함수 짝 맞추기
    const k = randInt(rng, 0, PAIRS.length - 1), [f, df] = PAIRS[k];
    const others = shuffle(rng, PAIRS.map(p => p[1]).filter(d => d !== df)).slice(0, 3);
    const choices = shuffle(rng, [df, ...others]);
    const ans = choices.indexOf(df);
    return {
      kind: 'choice', choices: choices.map(t => `$${t}$`), answer: String(ans), expected: String(ans),
      prompt: `$\\dfrac{d}{dx}\\left(${f}\\right)$ 는?`,
      hints: ['사인→코사인→−사인→−코사인→사인 으로 돕니다. 지수함수 $b^x$ 의 도함수는 자기 자신 × $\\ln b$, 로그함수 $\\log_b x$ 는 $\\frac{1}{x\\ln b}$, $\\tan x = \\frac{\\sin x}{\\cos x}$ 는 몫의 법칙으로.'],
      solution: `$\\dfrac{d}{dx}\\left(${f}\\right) = ${df}$`,
    };
  },
  rng => { // 조작: ln x 위에서 기울기 k인 점
    const k = pick(rng, [0.5, 1, 2]), target = 1 / k;
    const f = x => Math.log(x);
    return {
      kind: 'manipulate',
      prompt: `곡선 $y = \\ln x$ 위의 점 P를 접선 기울기가 $${k}$ 인 곳으로 옮기세요.`,
      mount: el => createGraph(el, { width: 380, height: 280, x: [-0.5, 5], y: [-2.5, 2.5],
        points: [{ id: 'P', x: 4, on: f, color: COL.f, label: 'P', draggable: true, snap: 0.5, min: 0.5, max: 4.5 }],
        draw: (g, s) => { g.fn(x => (x > 0 ? Math.log(x) : NaN), COL.f, 2.5); const a = s.points.P.x; g.line(a, f(a), 1 / a, COL.tan, 2); return `${c(COL.tan, '접선 기울기')} = <b>${fmt(1 / a)}</b>`; } }),
      check: api => Math.abs(api.get().P - target) < 0.13,
      expected: { get: () => ({ P: target }) },
      hints: ["$(\\ln x)' = \\dfrac1x$", `$\\dfrac1x = ${k}$ 를 풀면?`],
      solution: `$\\dfrac1x = ${k}$ 이므로 $x = ${target}$. 로그함수는 오른쪽으로 갈수록 점점 완만해집니다.`,
    };
  },
  rng => { // 여러 단계: x = 0 에서의 접선으로 x = 1 의 값 어림하기
    const a = nonzero(rng, -3, 3), b = nonzero(rng, -3, 3), k = randInt(rng, -3, 3);
    const f0 = a + k, m = a + b, ans = f0 + m;
    return {
      kind: 'numeric', answer: ans, expected: String(ans),
      prompt: `$f(x) = ${poly([[a, 'e^x'], [b, '\\sin x'], [k, '\\cos x']])}$ 의 $x = 0$ 에서의 접선을 $y = mx + n$ 이라 할 때, 이 접선의 $x = 1$ 에서의 값 $m + n$ 은?`,
      hints: [
        `1단계: 접점의 높이 $f(0)$. $e^0 = 1$, $\\sin 0 = 0$, $\\cos 0 = 1$ 이므로 $f(0) = ${f0}$. 이것이 $n$ 입니다.`,
        `2단계: 도함수 $f'(x) = ${poly([[a, 'e^x'], [b, '\\cos x'], [-k, '\\sin x']])}$.`,
        `3단계: 기울기 $m = f'(0) = ${m}$. 이제 $m + n$ 을 계산하세요.`,
      ],
      solution: `$n = f(0) = ${f0}$, $m = f'(0) = ${a} + (${b}) = ${m}$. 접선은 $y = ${poly([[m, 'x'], [f0, '']])}$ 이고 $x = 1$ 에서 ${ans}. (실제 값은 $f(1) \\approx ${fmt(a * Math.E + b * Math.sin(1) + k * Math.cos(1), 3)}$ 입니다. 접선은 접점 가까이에서만 좋은 어림입니다.)`,
    };
  },
  rng => { // "왜?" 개념 문제
    const [prompt, right, wrongs, why] = pick(rng, WHY);
    const choices = shuffle(rng, [right, ...wrongs]);
    const k = String(choices.indexOf(right));
    return { kind: 'choice', choices, answer: k, expected: k, prompt, hints: ['차분몫을 써 보고, 덧셈정리·지수법칙·로그 법칙으로 무엇이 묶여 나오는지 보세요.'], solution: why };
  },
];

export default {
  id: 'c1u2-06',
  title: '삼각·지수·로그 함수의 도함수',
  skill: 'c1u2.trig-exp-log',
  cards: [
    { tag: '생각해 보기', title: '사인 곡선의 기울기를 이으면',
      html: `<p>$y = \\sin x$ 의 그래프를 떠올려 보세요. $x = 0$ 에서 가장 가파르게 올라가고, 꼭대기 $x = \\frac\\pi2$ 에서 평평해지고, $x = \\pi$ 에서 가장 가파르게 내려갑니다.</p>
        <p>레슨 3에서 배운 대로 이 기울기들을 높이로 옮겨 찍으면, 0에서 높고, $\\frac\\pi2$ 에서 0이고, $\\pi$ 에서 낮은 그래프가 됩니다. 어디서 많이 본 모양 아닌가요? 이번 레슨은 이 예감을 확인하고, 지수함수와 로그함수에서도 같은 질문을 던집니다.</p>` },

    { tag: '왜 필요한가', title: '거듭제곱이 아닌 함수들',
      html: `<p>지금까지의 규칙(거듭제곱, 선형성, 곱, 몫)은 모두 $x^n$ 을 재료로 하는 함수에 쓰였습니다. 그런데 주기적으로 반복되는 현상에는 $\\sin x$, $\\cos x$ 가, 일정한 비율로 불어나거나 줄어드는 현상에는 $2^x$, $e^x$ 가, 그 반대 방향의 질문(몇 배가 되려면 얼마나 걸리나)에는 $\\ln x$ 가 필요합니다.</p>
        <p>이 함수들은 다항식으로 쓸 수 없으니 거듭제곱 법칙으로는 미분할 수 없습니다. 그래서 다시 정의로 돌아갑니다. 각 함수마다 정의식에서 <b>딱 하나의 새로운 극한</b>이 등장하고, 그 극한만 알면 나머지는 대수 계산입니다.</p>` },

    { tag: '숫자로 먼저', title: '사인의 기울기를 재어 보면',
      html: `<p>$\\sin x$ 위의 여러 점에 ${c(COL.tan, '접선')}을 그렸습니다(각은 ${term('라디안', 'radian')}).</p>
        <p>${c(COL.tan, '접선')}이 $x = 0$ 에서 가장 가파르고, $\\frac\\pi2$ 에서 수평이고, $\\pi$ 에서 내리막입니다. 이 기울기를 숫자로 재어 봅니다.</p>`,
      mount: el => createGraph(el, { x: [-0.5, 3.6], y: [-0.6, 1.5], height: 220, draw: sinSlopeDraw }) },

    { tag: '숫자로 먼저', title: '기울기 줄과 코사인 줄',
      html: `<p>앞 카드의 점들에서 접선 기울기를 아주 작은 간격으로 계산했습니다. 아래 줄에는 같은 점의 $\\cos x$ 값을 적었습니다.</p>
        ${sinTable}
        <p>두 줄이 소수 넷째 자리까지 똑같습니다. 예감대로 사인의 기울기는 코사인입니다.</p>`,
      check: { kind: 'numeric', answer: 0.5, expected: '0.5', tol: 0.001,
        prompt: '표의 규칙대로라면, $\\sin x$ 의 $x = \\frac{\\pi}{3}$ 에서의 기울기는? (소수로)',
        hint: '$\\cos\\frac{\\pi}{3}$ 은 얼마인가요?',
        why: '$\\cos\\frac{\\pi}{3} = \\frac12 = 0.5$. 표의 넷째 열과 같습니다. $x$ 가 $\\frac\\pi3$ 근처에서 조금 늘면 $\\sin x$ 는 그 절반만큼 늘어납니다.' } },

    { tag: '직접 해 보기', title: '기울기 자취로 도함수 알아맞히기',
      html: `<p>함수를 고르고 "자동으로 쓸어 보기"를 누르거나 P를 직접 끌어 보세요. ${c(COL.tan, '접선')}의 기울기가 ${c(COL.df, '점')}의 높이로 찍히고 자취가 남습니다. 자취가 무슨 함수인지 맞혀 본 뒤 정답을 켜세요.</p>
        <p>코사인의 자취는 사인을 뒤집은 모양입니다. 그리고 $e^x$ 에서는 놀라운 일이 일어납니다. 자취가 원래 곡선 위에 그대로 겹칩니다.</p>`,
      mount: el => createGraph(el, { x: [-3.5, 3.5], y: [-2.5, 3.5], state: { which: 'sin', reveal: false, trail: [] },
        points: [{ id: 'P', x: -3, on: () => 0, color: COL.f, label: 'P', draggable: true, min: -3.4, max: 3.4 }],
        controls: `<label class="row">함수 <select data-s="which">${Object.entries(FN).map(([k, F]) => `<option value="${k}">${F.label}</option>`).join('')}</select></label>
          <label class="row"><input type="checkbox" data-s="reveal"> 정답 보기</label>
          <button data-act="sweep">자동으로 쓸어 보기</button>`,
        draw: traceDraw,
        actions: { sweep: api => { const s = api.state, lo = s.which === 'ln' ? 0.15 : -3.4; s.trail = []; api.animate(t => { s.points.P.x = lo + (3.4 - lo) * t; }, 3000); } } }) },

    { tag: '유도', title: '정의로: 사인의 도함수',
      html: '<p>숫자로 본 것을 정의로 확인합니다. 열쇠는 삼각함수의 덧셈정리 $\\sin(x + h) = \\sin x\\cos h + \\cos x\\sin h$ 입니다.</p>',
      steps: [
        '<b>1단계.</b> 차분몫에 덧셈정리를 넣습니다. $$\\frac{\\sin(x+h) - \\sin x}{h} = \\frac{\\sin x\\cos h + \\cos x\\sin h - \\sin x}{h}$$',
        '<b>2단계.</b> $\\sin x$ 가 들어 있는 항과 $\\cos x$ 가 들어 있는 항으로 묶습니다. $$= \\sin x\\cdot\\frac{\\cos h - 1}{h} + \\cos x\\cdot\\frac{\\sin h}{h}$$ $x$ 에 관한 부분과 $h$ 에 관한 부분이 깔끔하게 분리되었습니다.',
        '<b>3단계.</b> 이제 $h$ 에 관한 극한 두 개만 알면 됩니다: $\\displaystyle\\lim_{h\\to0}\\frac{\\cos h - 1}{h}$ 와 $\\displaystyle\\lim_{h\\to0}\\frac{\\sin h}{h}$. 다음 카드에서 각각 0과 1임을 봅니다.',
        '<b>4단계.</b> 그 값을 넣으면 $\\sin x\\cdot 0 + \\cos x\\cdot 1$, 즉 $$(\\sin x)\' = \\cos x.$$',
      ] },

    { tag: '숫자로 먼저', title: '두 기본 극한의 값',
      html: `<p>극한 단원에서 $\\frac{\\sin x}{x}$ 가 0 근처에서 1에 모이는 것을 숫자로 본 적이 있습니다. 두 극한의 값을 다시 계산하면</p>
        ${limTable}
        <p>첫째 줄은 1로, 둘째 줄은 0으로 갑니다. 왜 그런지는 다음 카드의 단위원 그림이 보여 줍니다.</p>` },

    { tag: '숫자로 먼저', title: '두 기본 극한을 원에서 보기',
      html: `<p>라디안 각 $h$ 는 단위원에서 ${c(COL.tan, '호의 길이')} 그 자체입니다.</p>
        <p>$h$ 가 작아지면 호가 거의 곧은 선분이 되어 ${c(COL.df, '높이 $\\sin h$')} 와 길이가 같아지므로 비율이 1로 갑니다. 한편 ${c(COL.ddf, '빈틈 $1 - \\cos h$')} 는 대략 $\\frac{h^2}{2}$ 로 $h$ 보다 훨씬 빨리 줄어서, $h$ 로 나눠도 0으로 갑니다.</p>`,
      mount: el => createGraph(el, { width: 320, height: 320, x: [-0.3, 1.3], y: [-0.3, 1.3], state: { h: 0.8 },
        controls: '<label class="row">h <input type="range" min="0.02" max="1.5" step="0.01" data-s="h"><b data-out="h"></b></label>', draw: circleDraw }) },

    { tag: '일반화', title: '코사인의 도함수',
      html: `<p>코사인 그래프는 사인 그래프를 왼쪽으로 $\\frac\\pi2$ 만큼 옮긴 것입니다: $\\cos x = \\sin\\left(x + \\frac\\pi2\\right)$. 그래프를 옆으로 옮기면 기울기들도 그대로 함께 옮겨집니다. (차분몫 $\\frac{f(x + c + h) - f(x + c)}{h}$ 는 원래 함수의 $x + c$ 에서의 차분몫과 같은 식이기 때문입니다.)</p>
        <p>그래서 코사인의 도함수는 사인의 도함수(코사인)를 똑같이 옮긴 $\\cos\\left(x + \\frac\\pi2\\right)$ 이고, 이것은 $-\\sin x$ 입니다.</p>
        <p class="big-idea">$$(\\sin x)' = \\cos x, \\qquad (\\cos x)' = -\\sin x$$</p>
        <p>미분할 때마다 $\\sin \\to \\cos \\to -\\sin \\to -\\cos \\to \\sin$ 으로 네 번에 한 바퀴 돕니다. 덧셈정리 $\\cos(x+h) = \\cos x\\cos h - \\sin x\\sin h$ 로 사인과 똑같이 유도해도 같은 결과가 나옵니다.</p>`,
      check: { kind: 'numeric', answer: -1, expected: '-1',
        prompt: '$f(x) = \\cos x$ 일 때 $f\'\\left(\\frac{\\pi}{2}\\right)$ 는?',
        hint: '$f\'(x) = -\\sin x$ 이고 $\\sin\\frac\\pi2 = 1$ 입니다.',
        why: '$-\\sin\\frac\\pi2 = -1$. 코사인 그래프는 $x = \\frac\\pi2$ 에서 0을 지나며 가장 가파르게 내려갑니다. 부호를 빠뜨려 1이라고 답하기 쉬운 곳입니다.' } },

    { tag: '일반화', title: '왜 꼭 라디안이어야 할까',
      html: `<p>각을 도(°)로 재면 어떻게 될까요? 1°는 $\\frac{\\pi}{180}$ 라디안이므로, "도 단위 사인"의 0에서의 기울기는 $\\frac{\\sin(1°)}{1} \\approx 0.017452$ 로 1이 아니라 $\\frac{\\pi}{180} \\approx 0.017453$ 입니다.</p>
        <p>그러면 도함수에 언제나 $\\frac{\\pi}{180}$ 이라는 성가신 배율이 붙습니다. 라디안은 각을 "단위원의 호의 길이"로 재는 단위라서, 기본 극한이 깔끔하게 1이 되고 이 배율이 사라집니다. 미적분에서 각을 라디안으로 쓰는 이유가 바로 이것입니다. 라디안은 미분 공식이 가장 단순해지도록 고른 단위입니다.</p>` },

    { tag: '숫자로 먼저', title: '지수함수의 기울기',
      html: `<p>이제 $2^x$ 를 정의로 다룹니다. 그림은 $2^x$, $3^x$ 와 $x = 0$ 에서의 접선입니다.</p>
        <p>지수법칙 $2^{x+h} = 2^x\\cdot 2^h$ 덕분에 차분몫에서 $2^x$ 가 통째로 빠져나옵니다.</p>
        <p>$$\\frac{2^{x+h} - 2^x}{h} = 2^x\\cdot\\frac{2^h - 1}{h}$$</p>
        <p>남은 $\\frac{2^h - 1}{h}$ 은 $x$ 와 상관없는 $h$ 만의 식입니다.</p>`,
      mount: el => createGraph(el, { x: [-2, 1.6], y: [-0.3, 4], height: 240, draw: expTanDraw }) },

    { tag: '숫자로 먼저', title: '밑마다 정해진 상수',
      html: `<p>남은 식 $\\frac{b^h - 1}{h}$ 을 밑 $b$ 를 바꿔 가며 계산해 보면</p>
        ${expTable}
        <p>밑마다 정해진 상수로 모입니다. 이 상수는 $x = 0$ 에서의 기울기이기도 합니다($2^0 = 1$ 이므로). 앞 카드 그림의 접선 기울기 약 0.693과 1.099가 바로 이 값입니다.</p>` },

    { tag: '유도', title: '기울기가 높이에 비례한다',
      html: '<p>앞 카드의 계산을 아무 밑 $b > 0$ 으로 일반화합니다.</p>',
      steps: [
        '<b>1단계.</b> 지수법칙으로 묶어 냅니다: $\\dfrac{b^{x+h} - b^x}{h} = b^x\\cdot\\dfrac{b^h - 1}{h}$.',
        '<b>2단계.</b> $\\displaystyle k_b = \\lim_{h\\to0}\\frac{b^h - 1}{h}$ 라고 이름 붙입니다. 이것은 $b^x$ 의 $x = 0$ 에서의 기울기입니다. 표에서 $k_2 \\approx 0.693$, $k_3 \\approx 1.099$ 였습니다.',
        '<b>3단계.</b> 따라서 $(b^x)\' = k_b\\, b^x$. 지수함수의 기울기는 <b>자기 높이에 비례</b>합니다. 높이가 2배인 곳에서는 기울기도 2배입니다.',
        '<b>의미.</b> "늘어나는 속도가 현재 크기에 비례한다"는 것은 이자, 인구, 세균 번식처럼 스스로 불어나는 모든 양의 특징입니다. 지수함수가 이런 현상을 나타내는 이유가 이 한 줄에 있습니다.',
      ] },

    { tag: '직접 해 보기', title: '기울기가 정확히 1인 밑 찾기',
      html: `<p>$k_2 \\approx 0.693$ 은 1보다 작고 $k_3 \\approx 1.099$ 는 1보다 큽니다. 그렇다면 2와 3 사이에 $k_b = 1$ 인 밑이 있을 것입니다. 그 밑에서는 $(b^x)' = b^x$, 도함수가 자기 자신이 됩니다.</p>
        <p>밑 $b$ 를 움직여 ${c(COL.tan, '접선')}이 기울기 1인 직선과 겹치는 곳을 찾아보세요.</p>`,
      mount: el => createGraph(el, { x: [-2.5, 2.5], y: [-0.5, 4.5], state: { b: 2 },
        controls: '<label class="row">b <input type="range" min="1.2" max="4" step="0.002" data-s="b"><b data-out="b"></b></label>', draw: baseDraw }) },

    { tag: '일반화', title: '자연상수 e',
      html: `<p>$k_b = 1$ 이 되는 밑을 ${term('자연상수', "Euler's number")} $e \\approx 2.71828$ 이라고 부릅니다. 정의 자체가 "$x = 0$ 에서의 기울기가 1인 지수함수의 밑"입니다. 그래서</p>
        <p class="big-idea">$$(e^x)' = e^x$$</p>
        <p>다른 밑의 상수 $k_b$ 는 $e$ 를 밑으로 하는 로그, 즉 ${term('자연로그', 'natural logarithm')} $\\ln b$ 와 같습니다. 표에서 $k_2 \\approx 0.693 = \\ln 2$, $k_3 \\approx 1.0986 = \\ln 3$ 이었습니다. 따라서 $(b^x)' = b^x \\ln b$. 이 사실의 증명은 $b^x = e^{x\\ln b}$ 로 바꿔 쓰고 연쇄법칙을 쓰면 한 줄이라서, 다음 단원에서 합니다.</p>`,
      check: { kind: 'numeric', answer: 5.5452, expected: '5.545', tol: 0.01,
        prompt: '$f(x) = 2^x$ 일 때 $f\'(3)$ 은? (소수 둘째 자리까지, $\\ln 2 \\approx 0.693$)',
        hint: '$f\'(x) = 2^x \\ln 2$ 이고 $2^3 = 8$ 입니다.',
        why: '$8 \\times 0.6931 \\approx 5.545$. 높이 8인 곳의 기울기가 높이의 약 0.693배입니다.' } },

    { tag: '유도', title: '로그의 도함수: 로그 법칙으로',
      html: '<p>$\\ln x$ 의 차분몫은 로그 법칙 $\\ln A - \\ln B = \\ln\\frac AB$ 로 정리할 수 있습니다. 그리고 남는 극한은 $e$ 의 성질로 처리됩니다.</p>',
      steps: [
        '<b>1단계.</b> 로그 법칙: $\\dfrac{\\ln(x+h) - \\ln x}{h} = \\dfrac{1}{h}\\ln\\dfrac{x+h}{x} = \\dfrac1h\\ln\\left(1 + \\dfrac hx\\right)$.',
        '<b>2단계.</b> $t = \\frac hx$ 로 두면 $\\frac1h = \\frac{1}{xt}$ 이므로 $$= \\frac1x\\cdot\\frac{\\ln(1 + t)}{t}.$$ $h \\to 0$ 이면 $t \\to 0$ 입니다. $x$ 에 관한 부분 $\\frac1x$ 이 분리되었습니다.',
        '<b>3단계.</b> 남은 극한 $\\frac{\\ln(1+t)}{t}$ 는 $t = 0.1, 0.01, 0.001$ 일 때 $0.9531, 0.9950, 0.9995$ 로 1에 모입니다. 이유: $s = \\ln(1 + t)$ 로 두면 $t = e^s - 1$ 이고, 이 비율은 $\\frac{s}{e^s - 1}$ 입니다. $e$ 의 정의에 의해 $\\frac{e^s - 1}{s} \\to 1$ 이므로 그 역수도 1로 갑니다.',
        '<b>결론.</b> $$(\\ln x)\' = \\frac{1}{x} \\quad (x > 0).$$ 로그 곡선은 오른쪽으로 갈수록 점점 완만해집니다. 밑이 $b$ 인 로그는 $\\log_b x = \\frac{\\ln x}{\\ln b}$ 이므로 상수배 규칙으로 $(\\log_b x)\' = \\frac{1}{x\\ln b}$.',
      ],
      check: { kind: 'numeric', answer: 0.25, expected: '0.25',
        prompt: '$f(x) = \\ln x$ 일 때 $f\'(4)$ 는? (소수로)',
        hint: '$(\\ln x)\' = \\dfrac1x$.',
        why: '$\\frac14 = 0.25$. $x = 4$ 근처에서 $x$ 가 0.1 늘면 $\\ln x$ 는 약 0.025 늘어납니다. 실제로 $\\ln 4.1 - \\ln 4 \\approx 0.0247$.' } },

    { tag: '직접 해 보기', title: '거울에 비친 기울기',
      html: `<p>$y = \\ln x$ 는 $y = e^x$ 를 대각선 $y = x$ 에 대해 뒤집은 그래프입니다. 점 $(a, e^a)$ 가 거울에 비치면 $(e^a, a)$ 가 됩니다. 뒤집으면 가로와 세로가 바뀌므로 기울기(세로 ÷ 가로)는 <b>역수</b>가 됩니다.</p>
        <p>슬라이더를 움직여 확인해 보세요. ${c(COL.tan, '$e^x$ 쪽 기울기')}는 $e^a$, ${c(COL.df, '$\\ln x$ 쪽 기울기')}는 $\\frac{1}{e^a}$ 입니다.</p>`,
      mount: el => createGraph(el, { x: [-2.5, 4.5], y: [-2.5, 4.5], width: 380, height: 380, state: { a: 0.5 },
        controls: '<label class="row">a <input type="range" min="-1.5" max="1.3" step="0.01" data-s="a"><b data-out="a"></b></label>', draw: mirrorDraw }) },

    { tag: '직접 해 보기', title: '거울에 비친 기울기는 1/x',
      html: `<p>앞 카드 그림에서 거울 점의 가로 좌표는 $x = e^a$ 입니다. 그러니 ${c(COL.df, '$\\ln x$ 쪽 기울기')} $\\frac{1}{e^a}$ 는 곧 $\\frac1x$ 입니다.</p>
        <p>로그 법칙으로 유도한 $(\\ln x)' = \\frac1x$ 과 같은 결론을 그림으로 본 셈입니다. 역함수의 기울기에 대한 일반적인 이야기는 다음 단원에서 다룹니다.</p>` },

    { tag: '일반화', title: '탄젠트와 공식 정리',
      html: `<p>새 함수가 생기면 지난 레슨들의 규칙과 조합할 수 있습니다. 예를 들어 $\\tan x = \\frac{\\sin x}{\\cos x}$ 는 몫의 법칙으로</p>
        <p>$$(\\tan x)' = \\frac{\\cos x\\cdot\\cos x - \\sin x\\cdot(-\\sin x)}{\\cos^2 x} = \\frac{\\cos^2 x + \\sin^2 x}{\\cos^2 x} = \\frac{1}{\\cos^2 x} = \\sec^2 x.$$</p>
        <p>이번 레슨의 결과를 한 표로 모으면 다음과 같습니다.</p>
        <table class="numtab"><tr><th>$f(x)$</th><td>$\\sin x$</td><td>$\\cos x$</td><td>$\\tan x$</td><td>$e^x$</td><td>$b^x$</td><td>$\\ln x$</td><td>$\\log_b x$</td></tr>
          <tr><th>$f'(x)$</th><td>$\\cos x$</td><td>$-\\sin x$</td><td>$\\sec^2 x$</td><td>$e^x$</td><td>$b^x\\ln b$</td><td>$\\frac1x$</td><td>$\\frac{1}{x\\ln b}$</td></tr></table>` },

    { tag: '흔한 오해', title: '새 공식에서 자주 하는 실수',
      html: `<div class="note warn"><b>오해 1. "$(2^x)' = x\\cdot 2^{x-1}$"</b>
          거듭제곱 법칙은 지수가 상수일 때의 규칙입니다. $2^x$ 는 지수가 변수라서 $2^x\\ln 2$ 입니다. $x = 0$ 에서 틀린 공식은 0을 주지만, 그래프 $2^x$ 는 분명히 올라가고 있습니다.</div>
        <div class="note warn"><b>오해 2. "$(\\cos x)' = \\sin x$"</b>
          부호가 빠졌습니다. 코사인은 $0 \\lt x \\lt \\pi$ 에서 내려가므로 기울기가 음수여야 하는데, $\\sin x$ 는 거기서 양수입니다. $-\\sin x$ 가 맞습니다.</div>
        <div class="note warn"><b>오해 3. "각도는 도로 써도 공식이 같다"</b>
          $(\\sin x)' = \\cos x$ 는 라디안에서만 성립합니다. 도를 쓰면 $\\frac{\\pi}{180}$ 이 곱해집니다.</div>
        <div class="note warn"><b>오해 4. "$(\\ln 5x)' = \\frac{1}{5x}$"</b>
          $\\ln 5x = \\ln 5 + \\ln x$ 이므로 도함수는 $\\frac1x$ 입니다. 상수 $\\ln 5$ 는 그래프를 위로 옮길 뿐입니다.</div>` },

    { tag: '풀이 예제', title: '세 종류가 섞인 함수',
      html: '<p>문제: $f(x) = 3e^x - 2\\ln x + \\sin x$ 의 $f\'(1)$ 을 구하라.</p>',
      steps: [
        '<b>선형성.</b> 항별로 미분하고 계수는 그대로 둡니다: $f\'(x) = 3e^x - \\dfrac2x + \\cos x$.',
        '<b>대입.</b> $x = 1$ 을 넣습니다: $f\'(1) = 3e - 2 + \\cos 1$. 여기서 $\\cos 1$ 의 1은 1라디안(약 57°)입니다.',
        '<b>계산.</b> $3 \\times 2.71828 - 2 + 0.54030 \\approx 6.695$.',
        '<b>점검.</b> 세 항이 각각 $8.155$, $-2$, $0.540$ 을 기여합니다. $e^x$ 항이 가장 크므로, $x = 1$ 근처에서 이 함수의 오르막은 주로 지수 부분이 만듭니다.',
      ] },

    { tag: '풀이 예제', title: '두 곡선의 접선이 거울상',
      html: '<p>문제: $y = e^x$ 의 $x = 0$ 에서의 접선과, $y = \\ln x$ 의 $x = 1$ 에서의 접선을 구하라.</p>',
      mount: el => createGraph(el, { x: [-2.5, 4], y: [-2.5, 4], width: 360, height: 360, draw: tangentPairDraw }),
      steps: [
        `<b>$e^x$ 쪽.</b> 접점 $(0, e^0) = (0, 1)$, 기울기 $e^0 = 1$. 접선은 ${c(COL.tan, '$y = x + 1$')}.`,
        `<b>$\\ln x$ 쪽.</b> 접점 $(1, \\ln 1) = (1, 0)$, 기울기 $\\frac11 = 1$. 접선은 ${c(COL.df, '$y = x - 1$')}.`,
        '<b>관찰.</b> 두 접점 $(0, 1)$ 과 $(1, 0)$ 은 대각선 $y = x$ 에 대해 거울상이고, 두 접선도 서로의 거울상입니다(기울기 1의 역수는 1).',
        '<b>쓸모.</b> $e^x$ 는 접선 위에 있으므로 모든 $x$ 에서 $e^x \\ge 1 + x$ 이고, 마찬가지로 $\\ln x \\le x - 1$ 입니다. 0 근처에서는 $e^x \\approx 1 + x$ 라는 어림으로도 씁니다.',
      ] },

    { tag: 'AI 연결', title: '지수와 로그가 학습을 깔끔하게 만든다',
      html: `<p><b>로그 가능도.</b> 모델이 정답에 준 확률들의 곱 $\\prod p_i$ 는 데이터가 많아지면 금방 0에 가까워져 계산이 불안정합니다. 로그를 씌우면 합 $\\sum \\ln p_i$ 가 되어 다루기 쉽습니다. 그리고 $(\\ln p)' = \\frac1p$ 이므로 ${term('교차 엔트로피', 'cross-entropy')} 손실 $-\\ln p$ 는 정답 확률 $p$ 가 작을수록 기울기가 커집니다. 크게 틀린 예측일수록 강하게 고쳐집니다.</p>
        <p><b>sigmoid와 softmax.</b> $e^z$ 는 미분해도 자기 자신이라서, $\\sigma(z) = \\frac{1}{1 + e^{-z}}$ 의 도함수는 $\\sigma(1 - \\sigma)$ 처럼 <b>출력값만으로</b> 쓸 수 있습니다. 역전파 때 따로 계산할 것이 거의 없습니다(다음 단원 활성함수 레슨에서 유도합니다).</p>
        <p><b>위치 인코딩.</b> Transformer의 사인·코사인 위치 인코딩은 위치에 따라 부드럽고 주기적으로 변합니다. 사인·코사인을 고른 핵심 이유는 덧셈정리입니다. 위치 $p + k$ 의 인코딩이 위치 $p$ 의 인코딩을 $k$ 만큼 회전한 것(선형 변환)이 되어, 모델이 상대 위치를 쉽게 읽을 수 있습니다.</p>` },
  ],
  extras: [
    { kind: 'code', title: '공식과 수치 미분 비교 표',
      html: '<p>네 함수의 도함수 공식을 중앙 차분으로 검산합니다. 마지막 줄은 $\\frac{e^h - 1}{h} \\to 1$, 즉 $e$ 의 정의를 확인합니다.</p>',
      code: `import numpy as np

h = 1e-5
num = lambda f, x: (f(x + h) - f(x - h)) / (2 * h)
table = {
    "sin x": (np.sin, np.cos),
    "cos x": (np.cos, lambda x: -np.sin(x)),
    "e^x":   (np.exp, np.exp),
    "ln x":  (np.log, lambda x: 1 / x),
}
xs = np.array([0.5, 1.0, 2.0])
for name, (f, df) in table.items():
    print(f"{name:6s} 공식 {np.round(df(xs), 5)}  수치 {np.round(num(f, xs), 5)}")

for hh in [1e-1, 1e-3, 1e-5]:
    print(f"(e^h - 1)/h, h={hh:g}:", (np.exp(hh) - 1) / hh)` },
    { kind: 'rigor', title: '두 가지 기본 극한에서 모든 것이 나온다',
      html: `<p><b>사인.</b> 덧셈정리로 $\\dfrac{\\sin(x+h) - \\sin x}{h} = \\sin x\\cdot\\dfrac{\\cos h - 1}{h} + \\cos x\\cdot\\dfrac{\\sin h}{h}$. 기본 극한 $\\lim_{h\\to0}\\frac{\\sin h}{h} = 1$ 은 단위원에서 넓이 비교 $\\frac12\\sin h\\cos h \\le \\frac12 h \\le \\frac12\\tan h$ ($0 \\lt h \\lt \\frac\\pi2$)와 조임 정리로 증명합니다(라디안 필요). $\\frac{\\cos h - 1}{h} = -\\frac{\\sin^2 h}{h(\\cos h + 1)} = -\\frac{\\sin h}{h}\\cdot\\frac{\\sin h}{\\cos h + 1} \\to -1\\cdot 0 = 0$.</p>
        <p><b>지수.</b> $\\dfrac{e^{x+h} - e^x}{h} = e^x\\cdot\\dfrac{e^h - 1}{h}$. $e$ 는 바로 $\\lim_{h\\to0}\\frac{e^h - 1}{h} = 1$ 이 되도록 고른 수입니다(동치로 $e = \\lim_{n\\to\\infty}(1 + \\frac1n)^n$). 일반 밑은 $b^x = e^{x\\ln b}$ 와 연쇄법칙으로 $(b^x)' = b^x\\ln b$.</p>
        <p><b>로그.</b> 본문은 로그 법칙과 $\\lim_{t\\to0}\\frac{\\ln(1+t)}{t} = 1$ 을 썼습니다. 다른 방법: $y = \\ln x \\iff x = e^y$. 양변을 $x$ 로 미분하면(음함수 미분, 다음 단원) $1 = e^y y'$, 따라서 $y' = \\frac{1}{e^y} = \\frac1x$.</p>` },
  ],
  practice: { count: 7, generators },
};
