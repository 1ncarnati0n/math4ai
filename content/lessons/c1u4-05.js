// C1-U4 도함수의 응용 · 레슨 5: 평균값 정리 (AI★)
// 카드형(2026-12): 숫자 → 할선과 평행한 접선 → 정리 읽기 → 롤의 정리 → 기울여서 유도 → 조건 → 중점·구간 단속 → 존재만 → 결과 예고.
// 범위: 정리와 증명 스케치, 간단한 부등식. "f' > 0 이면 증가"의 활용은 c1u5-01이 다룬다(여기서는 예고만).
import { createGraph, COL, fmt, dfdx } from '../../js/viz/graph.js';
import { randInt, pick, shuffle } from '../../js/practice/engine.js';
import { terms } from '../../js/core/term.js';

const term = terms();
const c = (col, s) => `<span style="color:${col}">${s}</span>`; // 그림 속 색과 같은 색으로 글자 칠하기
const sgn = (b) => (b < 0 ? `- ${-b}` : `+ ${b}`);
const num = s => { const t = String(s).trim().replace(',', '.'); return t.includes('/') ? t.split('/').reduce((a, b) => +a / +b) : parseFloat(t); };
const mono = (k, v) => (k ? `${k < 0 ? '-' : '+'} ${Math.abs(k) === 1 ? '' : Math.abs(k)}${v}` : ''); // ±1 계수는 숫자 생략

const FUNCS = {
  cubic: { name: '삼차함수', tex: 'f(x) = \\tfrac13(x^3 - 4x)', f: x => (x ** 3 - 4 * x) / 3, x: [-2.6, 2.6], y: [-2, 2], a: -1.8, b: 2, c: 0.3, lo: -2.6, hi: 2.6 },
  sin: { name: '사인', tex: 'f(x) = \\sin x', f: Math.sin, x: [-0.5, 6.8], y: [-2.2, 2.2], a: 0.5, b: 4, c: 2.5, lo: -0.5, hi: 6.8 },
  sqrt: { name: '제곱근', tex: 'f(x) = 2\\sqrt x', f: x => 2 * Math.sqrt(x), x: [-0.5, 7], y: [-0.8, 6], a: 0, b: 6, c: 4, lo: 0, hi: 7 },
};

/** (lo, hi) 안에서 f'(x) = m 인 점들 (부호 바뀜 + 이분법). 뾰족점·점프에서 생기는 가짜 부호 바뀜은 마지막 확인으로 버린다. */
function mvtPoints(f, lo, hi, m, n = 400) {
  const h = x => dfdx(f, x) - m, out = [];
  let x0 = lo + 1e-6, h0 = h(x0);
  for (let i = 1; i <= n; i++) {
    const x1 = lo + (hi - lo) * i / n - (i === n ? 1e-6 : 0), h1 = h(x1);
    if (h0 === 0) out.push(x0);
    else if (h0 * h1 < 0) { let p = x0, q = x1; for (let k = 0; k < 50; k++) { const r = (p + q) / 2; h(p) * h(r) <= 0 ? (q = r) : (p = r); } out.push((p + q) / 2); }
    x0 = x1; h0 = h1;
  }
  const e = 1e-4, side = x => [(f(x) - f(x - e)) / e, (f(x + e) - f(x)) / e]; // 한쪽 기울기: 뾰족점이면 둘이 다르다
  return out.filter(x => { const [L, R] = side(x); return Math.abs(L - R) < 0.01 && Math.abs((L + R) / 2 - m) < 0.01; });
}

let curKey = 'cubic';
function mvtDraw(g, s) {
  const F = FUNCS[s.which], { a: pa, b: pb, c: pc } = s.points;
  const a = Math.min(pa.x, pb.x), b = Math.max(pa.x, pb.x);
  g.fn(F.f, COL.f, 2.5);
  if (b - a < 1e-3) return '두 끝점을 떨어뜨려 놓으세요.';
  const m = (F.f(b) - F.f(a)) / (b - a);
  g.line(a, F.f(a), m, COL.sec, 1, [6, 4]);
  g.segment(a, F.f(a), b, F.f(b), COL.sec, 3);
  const mc = dfdx(F.f, pc.x), ok = Math.abs(mc - m) < 0.02 && pc.x > a && pc.x < b;
  g.line(pc.x, F.f(pc.x), mc, ok ? COL.ddf : COL.tan, 2.5);
  if (s.show) for (const x of mvtPoints(F.f, a, b, m)) { g.vline(x, COL.ddf, 1.5); g.dot(x, F.f(x), COL.ddf, 6, true); }
  return `할선 기울기 (f(b) − f(a))/(b − a) = <b style="color:${COL.sec}">${fmt(m)}</b><br>
    접선 기울기 f′(c) = <b style="color:${ok ? COL.ddf : COL.tan}">${fmt(mc)}</b><br>
    ${ok ? '<i class="ic ok"></i>평행! 이 c가 평균값 정리가 약속한 점입니다.' : pc.x <= a || pc.x >= b ? 'c를 a와 b 사이로 옮기세요.' : '접선이 할선과 평행해지도록 c를 움직여 보세요.'}`;
}

// ---------- 숫자로 먼저: f(x) = x², [1, 3] ----------
const XQ = [1, 1.5, 2, 2.5, 3];
const sqTable = `<table class="numtab">
  <tr><th>$x$</th>${XQ.map(x => `<td>${x}</td>`).join('')}</tr>
  <tr><th>${c(COL.tan, "접선 기울기 $f'(x) = 2x$")}</th>${XQ.map(x => `<td>${2 * x}</td>`).join('')}</tr></table>`;

// ---------- 롤의 정리: sin x, [0, π] ----------
function rolleDraw(g, s) {
  const b = Math.PI, x = s.x;
  g.fn(Math.sin, COL.f, 2.5, null, -0.3, 3.5);
  g.segment(0, 0, b, 0, COL.sec, 3);
  g.dot(0, 0, COL.sec, 5); g.dot(b, 0, COL.sec, 5);
  const m = Math.cos(x), flat = Math.abs(m) < 0.03;
  g.line(x, Math.sin(x), m, flat ? COL.ddf : COL.tan, 2);
  g.dot(x, Math.sin(x), flat ? COL.ddf : COL.tan, 6);
  return `${c(COL.sec, '양 끝 높이가 같다: $f(0) = f(\\pi) = 0$')}<br>접선 기울기 $\\cos(${fmt(x, 2)}) = ${fmt(m, 3)}$ ${flat ? `<br>${c(COL.ddf, '<b>수평!</b> 가장 높은 점 $x = \\frac{\\pi}{2}$')}` : ''}`;
}

// ---------- 기울여서 유도: f 에서 할선을 뺀 h ----------
const TF = x => (x ** 3 - 4 * x) / 3, TA = -1.8, TB = 2;
const TM = (TF(TB) - TF(TA)) / (TB - TA), SEC = x => TF(TA) + TM * (x - TA), TH = x => TF(x) - SEC(x);
const TC = mvtPoints(TF, TA, TB, TM);
function tiltDraw(g, s) {
  const k = s.k; // 0 = 원래 곡선, 1 = 할선을 뺀 곡선
  const F = x => TF(x) - k * SEC(x);
  g.fn(F, COL.f, 2.5, null, TA - 0.4, TB + 0.4);
  g.segment(TA, F(TA), TB, F(TB), COL.sec, 3);
  for (const x of TC) { g.line(x, F(x), dfdx(F, x), COL.ddf, 2); g.dot(x, F(x), COL.ddf, 5); }
  return k < 0.01 ? `원래 곡선 $f$ 와 ${c(COL.sec, '할선')}. ${c(COL.ddf, '평행한 접선')}의 위치를 기억하세요.`
    : k > 0.99 ? `할선을 뺀 곡선 $h = f - \\ell$: ${c(COL.sec, '양 끝 높이가 0으로 같고')}, ${c(COL.ddf, '같은 자리')}에서 접선이 수평입니다.`
      : `기울이는 중 (${Math.round(k * 100)}%)`;
}

// ---------- 조건이 깨지면 ----------
const BAD = {
  ok: { name: 'sin x, [0, 4] (조건 만족)', pieces: [[Math.sin, -0.5, 4.5]], f: Math.sin, a: 0, b: 4, x: [-0.5, 4.5], y: [-1.6, 1.6], why: '닫힌 구간에서 연속, 열린 구간에서 미분 가능: 평행한 접선이 있습니다.' },
  abs: { name: '|x|, [−1, 2] (뾰족한 점)', pieces: [[Math.abs, -1.5, 2.5]], f: Math.abs, a: -1, b: 2, x: [-1.5, 2.5], y: [-0.5, 2.5], why: '$x = 0$ 에서 미분 불가능합니다. 기울기는 $-1$ 아니면 $1$ 뿐이라 할선 기울기 $\\frac13$ 과 같은 접선이 없습니다.' },
  cusp: { name: 'x^(2/3), [−1, 1] (첨점)', pieces: [[x => Math.cbrt(x * x), -1.4, 1.4]], f: x => Math.cbrt(x * x), a: -1, b: 1, x: [-1.4, 1.4], y: [-0.4, 1.4], why: '$x = 0$ 에서 접선이 수직이라 미분 불가능합니다. 할선 기울기는 0인데, 기울기가 0인 접선은 어디에도 없습니다.' },
  jump: { name: '점프가 있는 함수, [0, 2]', pieces: [[() => 0.3, -0.3, 1 - 1e-9], [() => 1.3, 1, 2.3]], f: x => (x < 1 ? 0.3 : 1.3), a: 0, b: 2, x: [-0.3, 2.3], y: [-0.3, 1.8], why: '$x = 1$ 에서 끊겨 연속이 아닙니다. 할선 기울기는 $\\frac12$ 인데 나머지 모든 곳에서 기울기는 0입니다.' },
};
function badDraw(g, s) {
  const B = BAD[s.which], m = (B.f(B.b) - B.f(B.a)) / (B.b - B.a);
  for (const [f, lo, hi] of B.pieces) g.fn(f, COL.f, 2.5, null, lo, hi);
  if (s.which === 'jump') { g.dot(1, 0.3, COL.f, 5, true); g.dot(1, 1.3, COL.f, 5); }
  g.segment(B.a, B.f(B.a), B.b, B.f(B.b), COL.sec, 3);
  g.dot(B.a, B.f(B.a), COL.sec, 5); g.dot(B.b, B.f(B.b), COL.sec, 5);
  const cs = mvtPoints(B.f, B.a, B.b, m);
  for (const x of cs) { g.line(x, B.f(x), m, COL.ddf, 2); g.dot(x, B.f(x), COL.ddf, 6); }
  return `${c(COL.sec, `할선 기울기 ${fmt(m, 3)}`)}<br>${cs.length ? c(COL.ddf, `평행한 접선: ${cs.length}곳`) : '<b>평행한 접선 없음</b>'}<br><span class="muted">${B.why}</span>`;
}

// e^x, [0, 1]: c = ln(e − 1)
const EC = Math.log(Math.E - 1);

const WHY = [ // "왜?"를 묻는 개념 문제: [질문, 정답, 오답들, 해설]
  ['평균값 정리를 롤의 정리로부터 증명할 때, $f$ 에서 할선을 빼는 이유는?',
    '할선을 빼면 양 끝 높이가 같아져 롤의 정리를 쓸 수 있고, 수평 접선이 원래 곡선에서는 할선과 평행한 접선이 되기 때문',
    ['할선을 빼면 함수가 미분 가능해지기 때문', '할선을 빼면 곡선이 직선이 되기 때문', '할선의 기울기가 0이기 때문'],
    '$h(x) = f(x) - \\ell(x)$ 는 $h(a) = h(b) = 0$ 입니다. 롤의 정리로 $h\'(c) = 0$ 인 $c$ 가 있고, $h\'(c) = f\'(c) - (\\text{할선 기울기})$ 이므로 $f\'(c)$ 가 할선 기울기와 같습니다. 직선을 빼도 기울기 차이만 일정하게 바뀔 뿐입니다.'],
  ['$f(x) = |x|$ 의 구간 $[-1, 2]$ 에 평균값 정리를 쓸 수 없는 이유는?',
    '구간 안의 $x = 0$ 에서 미분 가능하지 않아서, 실제로 할선 기울기 $\\frac13$ 과 같은 접선 기울기가 없기 때문',
    ['$|x|$ 는 연속함수가 아니기 때문', '구간의 길이가 3이라 너무 길기 때문', '끝점 $x = -1$ 에서 미분 가능하지 않기 때문'],
    '$|x|$ 는 연속이지만 $x = 0$ 에서 뾰족합니다. 기울기는 $-1$ (왼쪽)과 $1$ (오른쪽)뿐이라 $\\frac{2 - 1}{2 - (-1)} = \\frac13$ 이 될 수 없습니다. 조건이 깨지면 결론도 깨질 수 있습니다.'],
  ['구간 단속 카메라가 "평균 속력이 110 km/h 였다면 어느 순간 정확히 110 km/h 였다"고 말할 수 있는 이유는?',
    '위치가 시간에 대해 연속이고 미분 가능하므로, 평균값 정리로 순간속도가 평균속도와 같은 순간이 반드시 있기 때문',
    ['카메라가 매 순간 속력을 재기 때문', '자동차는 항상 일정한 속력으로 달리기 때문', '평균 속력은 최고 속력과 같기 때문'],
    '$s(t)$ 에 평균값 정리를 쓰면 $s\'(c) = \\frac{s(T) - s(0)}{T}$ 인 순간 $c$ 가 있습니다. 차의 위치는 순간이동하지 않고(연속), 속도가 정의되므로(미분 가능) 조건이 성립합니다.'],
  ['이차함수 $f(x) = px^2 + qx + r$ 에서 평균값 정리의 $c$ 가 항상 구간의 중점인 이유는?',
    '할선 기울기가 $p(a + b) + q$ 이고, $f\'(c) = 2pc + q$ 를 이와 같게 놓으면 $c = \\frac{a + b}{2}$ 가 되기 때문',
    ['모든 함수에서 $c$ 는 중점이기 때문', '이차함수는 대칭이라 꼭짓점이 중점이기 때문', '$f\'$ 가 상수이기 때문'],
    '$\\frac{f(b) - f(a)}{b - a} = \\frac{p(b^2 - a^2) + q(b - a)}{b - a} = p(a + b) + q$ 입니다. 도함수 $2px + q$ 가 1차식이라 구간 위에서 고르게 변하므로, 평균값을 정확히 가운데에서 지납니다. 삼차함수부터는 중점이 아닙니다.'],
];

const cubicGen = rng => { // 그림 조작: c 찾기
  const a = pick(rng, [-2, -1.5, -1, -0.5, 0]), b = pick(rng, [0.5, 1, 1.5, 2].filter(v => v - a >= 1.5));
  const f = FUNCS.cubic.f, m = (f(b) - f(a)) / (b - a), r = Math.sqrt((a * a + a * b + b * b) / 3);
  const valid = [r, -r].filter(x => x > a && x < b);
  const ap = x => `${Math.abs(x - +fmt(x)) < 1e-12 ? '=' : '\\approx'} ${fmt(x)}`; // 반올림한 값이면 ≈
  return {
    kind: 'manipulate',
    prompt: `$${FUNCS.cubic.tex}$, 구간 $[${a}, ${b}]$. ${c(COL.tan, '점 $c$')}를 끌어 접선이 ${c(COL.sec, '할선')}과 <b>평행</b>해지게 하세요.`,
    mount: el => createGraph(el, { width: 380, height: 280, x: [-2.6, 2.6], y: [-2, 2],
      points: [{ id: 'c', x: a + 0.1, color: COL.tan, label: 'c', draggable: true, on: f, min: a, max: b }],
      draw: (g, s) => {
        g.fn(f, COL.f, 2.5); g.segment(a, f(a), b, f(b), COL.sec, 3); g.dot(a, f(a), COL.sec, 5); g.dot(b, f(b), COL.sec, 5);
        const x = s.points.c.x; g.line(x, f(x), dfdx(f, x), COL.tan, 2);
        return `${c(COL.sec, `할선 기울기 = ${fmt(m)}`)} · ${c(COL.tan, `f′(c) = ${fmt(dfdx(f, x))}`)}`;
      } }),
    check: api => valid.some(x => Math.abs(api.get().c - x) < 0.05),
    expected: { get: () => ({ c: valid[0] }) },
    hints: ['두 기울기 숫자가 같아지는 곳을 찾으세요.', `$f'(c) = c^2 - \\tfrac43$ 를 할선 기울기 $${fmt(m)}$ 와 같게 놓으면 $c^2 ${ap(r * r)}$`],
    solution: `$c ${valid.map(ap).join('$ 또는 $c ')}$ 에서 접선이 할선과 평행합니다.`,
  };
};

const generators = [
  rng => { // 이차함수: c는 구간의 중점
    const p = pick(rng, [1, 2, -1, 3]), q = randInt(rng, -4, 4), a = randInt(rng, -3, 2), b = a + randInt(rng, 1, 4);
    const mid = (a + b) / 2;
    return {
      kind: 'numeric', answer: mid, tol: 1e-3, expected: String(mid), check: s => Math.abs(num(s) - mid) < 1e-3,
      prompt: `$f(x) = ${p === 1 ? '' : p === -1 ? '-' : p}x^2 ${mono(q, 'x')}$ 에 구간 $[${a}, ${b}]$ 에서 평균값 정리를 적용할 때, 정리가 보장하는 $c$ 는? <span class="muted">(분수나 소수)</span>`,
      hints: ['$f\'(c) = \\dfrac{f(b) - f(a)}{b - a}$ 를 풀면 됩니다.', `할선 기울기 $= \\dfrac{${p * b * b + q * b} - (${p * a * a + q * a})}{${b - a}} = ${p * (a + b) + q}$`],
      solution: `$f'(c) = ${2 * p}c ${q ? sgn(q) : ''} = ${p * (a + b) + q}$ 이므로 $c = ${mid}$. 이차함수에서는 항상 구간의 <b>중점</b>입니다.`,
    };
  },
  rng => { // x^3 에서 c 구하기
    const a = pick(rng, [0, 1]), b = a + randInt(rng, 1, 3), cc = Math.sqrt((a * a + a * b + b * b) / 3);
    const S = a * a + a * b + b * b, rad = S % 3 ? `\\tfrac{${S}}{3}` : `${S / 3}`; // c² 를 정확한 값으로
    return {
      kind: 'numeric', answer: cc, tol: 0.01, expected: cc.toFixed(3),
      prompt: `$f(x) = x^3$, 구간 $[${a}, ${b}]$ 에서 평균값 정리의 $c$ 는? <span class="muted">(소수 둘째 자리까지)</span>`,
      hints: [`할선 기울기 $= \\dfrac{${b ** 3} - ${a ** 3}}{${b - a}} = ${(b ** 3 - a ** 3) / (b - a)}$`, '$3c^2$ 을 할선 기울기와 같게 놓고, 구간 안의 해를 고르세요.'],
      solution: `$3c^2 = ${(b ** 3 - a ** 3) / (b - a)}$ 이므로 $c = \\sqrt{${rad}} \\approx ${fmt(cc, 3)}$ (구간 안에 있음).`,
    };
  },
  rng => { // 과속 단속: 평균 속력 = 어떤 순간의 속력
    const T = pick(rng, [0.5, 1, 1.5, 2]), v = pick(rng, [80, 90, 100, 110, 120]), D = v * T;
    return {
      kind: 'numeric', answer: v, tol: 1e-6, expected: String(v),
      prompt: `구간 단속 카메라 두 대 사이 ${D} km를 자동차가 정확히 ${T}시간에 달렸습니다. 평균값 정리에 따르면, 어떤 순간 자동차의 (순간) 속력은 반드시 몇 km/h 였을까요?`,
      hints: ['위치 $s(t)$ 는 연속이고 미분 가능합니다.', '어떤 순간 $c$에서 $s\'(c) = \\dfrac{s(T) - s(0)}{T}$'],
      solution: `$\\dfrac{${D}}{${T}} = ${v}$ km/h. 평균 속력이 ${v}이므로, 그 속력을 정확히 지나는 순간이 반드시 있습니다(구간 단속의 수학적 근거).`,
    };
  },
  rng => { // 정리의 조건
    const cases = [
      { tex: 'f(x) = x^2,\\ [0, 3]', ans: 0 }, { tex: 'f(x) = \\sqrt{x},\\ [0, 4]', ans: 0 }, { tex: 'f(x) = \\sin x,\\ [0, \\pi]', ans: 0 },
      { tex: 'f(x) = \\dfrac1x,\\ [-1, 1]', ans: 1 }, { tex: 'f(x) = \\lfloor x \\rfloor,\\ [0, 2]', ans: 1 },
      { tex: 'f(x) = |x|,\\ [-1, 2]', ans: 2 }, { tex: 'f(x) = x^{2/3},\\ [-1, 1]', ans: 2 },
    ];
    const k = pick(rng, cases);
    const choices = ['조건을 만족한다 (c가 보장됨)', '조건 위반: 구간에서 연속이 아님', '조건 위반: 연속이지만 끝점이 아닌 곳에 미분 불가능한 점이 있음'];
    return {
      kind: 'choice', choices, answer: String(k.ans), expected: String(k.ans),
      prompt: `$${k.tex}$ 에 평균값 정리를 적용할 수 있는가?`,
      hints: ['조건 두 가지: 닫힌 구간 $[a, b]$ 에서 연속, 열린 구간 $(a, b)$ 에서 미분 가능.', '끝점에서는 미분 가능하지 않아도 됩니다.'],
      solution: [
        '닫힌 구간에서 연속이고 열린 구간에서 미분 가능하므로 적용됩니다. (끝점에서 미분 불가능해도 괜찮습니다.)',
        '구간 안에서 값이 끊기거나(점프) 정의되지 않는 점이 있어 연속이 아닙니다.',
        '구간 안에 뾰족한 점이나 첨점(접선이 수직인 점)처럼 미분할 수 없는 점이 있습니다. 실제로 할선과 평행한 접선이 없을 수 있습니다.',
      ][k.ans],
    };
  },
  cubicGen,
  rng => { // 여러 단계: 도함수의 상한으로 값의 상한 구하기
    const a = randInt(rng, 0, 3), len = randInt(rng, 2, 5), b = a + len, A = randInt(rng, -3, 6), M = pick(rng, [2, 3, 4, 0.5, 1.5]);
    const ans = A + M * len;
    return {
      kind: 'numeric', answer: ans, tol: 1e-6, expected: String(ans),
      prompt: `$f$ 는 미분 가능하고 $f(${a}) = ${A}$ 이며, 구간 $[${a}, ${b}]$ 의 모든 $x$ 에서 $f'(x) \\le ${M}$ 입니다. $f(${b})$ 가 될 수 있는 가장 큰 값은?`,
      hints: [
        `1단계: 평균값 정리로 $f(${b}) - f(${a}) = f'(c)\\,(${b} - ${a})$ 인 $c$ 가 $(${a}, ${b})$ 안에 있습니다.`,
        `2단계: $f'(c) \\le ${M}$ 이므로 $f(${b}) ${A ? sgn(-A) : ''} \\le ${M} \\times ${len}$.`,
        `3단계: 정리하면 $f(${b}) \\le ${A} + ${M * len}$. 기울기가 내내 ${M}인 직선이면 등호가 됩니다.`,
      ],
      solution: `$f(${b}) \\le ${A} + ${M}\\cdot${len} = ${ans}$. 직선 $f(x) = ${A} + ${M}(x - ${a})$ 가 이 값을 실제로 가지므로 최댓값은 <b>${ans}</b>입니다.`,
    };
  },
  rng => { // "왜?" 개념 문제
    const [prompt, right, wrongs, why] = pick(rng, WHY);
    const choices = shuffle(rng, [right, ...wrongs]);
    const k = String(choices.indexOf(right));
    return { kind: 'choice', choices, answer: k, expected: k, prompt, hints: ['평균값 정리는 "할선 기울기 = 어떤 점의 접선 기울기"라는 것과, 그 조건(연속·미분 가능)을 떠올리세요.'], solution: why };
  },
];

export default {
  id: 'c1u4-05',
  title: '평균값 정리',
  skill: 'c1u4.mvt',
  cards: [
    { tag: '생각해 보기', title: '구간 단속 카메라',
      html: `<p>고속도로의 구간 단속 카메라는 차의 순간 속력을 재지 않습니다. 두 지점을 지난 시각만 기록하고, 거리를 걸린 시간으로 나눈 <b>평균 속력</b>만 계산합니다.</p>
        <p>평균 속력이 시속 110 km 로 나왔다고 합시다. 운전자가 "저는 한 순간도 시속 110 km 로 달린 적이 없습니다. 계속 100이었다가 순간 120으로 뛰었을 뿐입니다"라고 주장할 수 있을까요?</p>
        <p>직관적으로는 말이 안 됩니다. 100에서 120으로 가려면 그 사이의 속력을 모두 지나야 하고, 늘 110보다 느리기만 했다면 평균이 110일 수 없습니다. 이 직관을 정확한 정리로 만든 것이 이번 레슨의 주제입니다.</p>` },

    { tag: '숫자로 먼저', title: '평균 기울기를 지나는 순간',
      html: `<p>$f(x) = x^2$ 의 구간 $[1, 3]$ 에서 평균변화율(할선 기울기)은 $\\frac{9 - 1}{3 - 1} = 4$ 입니다. 구간 안의 여러 점에서 접선 기울기 $f'(x) = 2x$ 를 계산해 봅시다.</p>
        ${sqTable}
        <p>접선 기울기는 2에서 6까지 고르게 바뀌고, 그 도중 $x = 2$ 에서 정확히 평균값 4를 지납니다. 그 점에서 접선은 할선과 기울기가 같으니 <b>평행</b>합니다.</p>`,
      mount: el => createGraph(el, { x: [-0.2, 4], y: [-1, 11], width: 440, height: 260,
        draw: g => { const f = x => x * x; g.fn(f, COL.f, 2.5); g.segment(1, 1, 3, 9, COL.sec, 3); g.dot(1, 1, COL.sec, 5); g.dot(3, 9, COL.sec, 5);
          g.line(2, 4, 4, COL.tan, 2); g.dot(2, 4, COL.tan, 6);
          return `${c(COL.sec, '할선: 기울기 4')} · ${c(COL.tan, '$x = 2$ 의 접선: 기울기 4')}`; } }) },

    { tag: '직접 해 보기', title: '할선과 평행한 접선 찾기',
      html: `<p>끝점 $a$, $b$ 와 점 $c$ 를 끌어 보세요. ${c(COL.sec, '굵은 선')}은 두 끝점을 잇는 할선, ${c(COL.tan, '선')}은 $c$ 에서의 접선입니다. 접선이 할선과 평행해지면 ${c(COL.ddf, '색이 바뀝니다')}.</p>
        <p>끝점을 어디에 두든, 함수를 무엇으로 바꾸든 할선과 <b>평행한 접선</b>이 생기나요? 하나뿐인가요? "정답 보기"로 그런 점을 모두 표시할 수 있습니다.</p>`,
      mount: el => { curKey = 'cubic'; return createGraph(el, { state: { which: 'cubic', show: false },
        x: FUNCS.cubic.x, y: FUNCS.cubic.y,
        points: ['a', 'b', 'c'].map(id => ({ id, x: FUNCS.cubic[id], color: id === 'c' ? COL.tan : COL.sec, label: id, draggable: true, on: x => FUNCS[curKey].f(x) })),
        controls: `<label class="row">함수 <select data-s="which">${Object.entries(FUNCS).map(([k, F]) => `<option value="${k}">${F.name}</option>`).join('')}</select></label>
          <label class="row"><input type="checkbox" data-s="show"> 정답(평행한 접선의 위치) 보기</label>`,
        view: s => {
          if (s.which !== curKey) { curKey = s.which; for (const id of ['a', 'b', 'c']) s.points[id].x = FUNCS[curKey][id]; }
          for (const id of ['a', 'b', 'c']) { s.points[id].min = FUNCS[curKey].lo; s.points[id].max = FUNCS[curKey].hi; }
          return { x: FUNCS[curKey].x, y: FUNCS[curKey].y };
        },
        draw: mvtDraw }); } },

    { tag: '일반화', title: '평균값 정리',
      html: `<p>관찰한 것을 정리로 씁니다. 매끄러운 곡선에는 두 끝점을 잇는 할선과 평행한 접선이 적어도 하나 있습니다. 변화율로 말하면, 평균변화율은 어떤 순간의 순간변화율과 같습니다. 이것이 ${term('평균값 정리', 'mean value theorem')}입니다.</p>
        <p class="big-idea">$f$ 가 $[a, b]$ 에서 연속이고 $(a, b)$ 에서 미분 가능하면, 어떤 $c \\in (a, b)$ 에 대해 $$f'(c) = \\frac{f(b) - f(a)}{b - a}.$$</p>
        <p>"다음 단계"를 눌러 각 부분을 읽어 봅시다.</p>`,
      steps: [
        '<b>$[a, b]$ 에서 연속:</b> 끝점까지 포함한 닫힌 구간에서 끊김이 없어야 합니다. 그래프를 펜을 떼지 않고 그릴 수 있다는 뜻입니다.',
        '<b>$(a, b)$ 에서 미분 가능:</b> 끝점을 뺀 열린 구간의 모든 점에서 기울기가 유한한 접선이 하나로 정해져야 합니다. 뾰족한 점이나 접선이 수직인 점이 없어야 합니다. 끝점에서는 미분 가능하지 않아도 됩니다.',
        `<b>$\\frac{f(b) - f(a)}{b - a}$:</b> ${c(COL.sec, '할선')}의 기울기, 곧 구간 전체의 평균변화율입니다.`,
        `<b>$f'(c)$:</b> 점 $c$ 에서의 ${c(COL.tan, '접선')} 기울기, 곧 그 순간의 변화율입니다.`,
        '<b>어떤 $c$ 가 있다:</b> 정리는 그런 $c$ 가 <b>존재한다</b>고만 말합니다. 어디인지, 몇 개인지는 말하지 않습니다. 그리고 $c$ 는 끝점이 아닌 구간 <b>안쪽</b>에 있습니다.',
      ] },

    { tag: '일반화', title: '특별한 경우: 롤의 정리',
      html: `<p>양 끝의 높이가 같다면, 곧 $f(a) = f(b)$ 라면 할선은 수평이고 기울기가 0입니다. 그러면 평균값 정리는 "어딘가에서 $f'(c) = 0$, 접선이 수평"이라고 말합니다. 이 특별한 경우를 ${term('롤의 정리', "Rolle's theorem")}라고 부릅니다.</p>
        <p>직관은 단순합니다. 같은 높이로 돌아오려면 어딘가에서 올라가기를 멈추고 내려가기 시작하거나(꼭대기), 반대로 바닥을 쳐야 합니다. 그 꼭대기나 바닥에서 접선이 수평입니다. 점을 움직여 $\\sin x$ 의 $[0, \\pi]$ 에서 수평 접선을 찾아보세요.</p>`,
      mount: el => createGraph(el, { x: [-0.3, 3.5], y: [-0.4, 1.5], width: 460, height: 240, state: { x: 0.6 },
        controls: '<label class="row">점의 위치 <input type="range" min="0.05" max="3.1" step="0.005" data-s="x"></label>',
        draw: rolleDraw }),
      steps: [
        '<b>꼭대기는 반드시 있다.</b> 닫힌 구간에서 연속인 함수는 최댓값과 최솟값을 가집니다(최대·최소 정리). 함수가 상수가 아니라면 둘 중 적어도 하나는 끝점이 아닌 안쪽 점 $c$ 에서 나옵니다. 양 끝 높이가 같기 때문입니다.',
        '<b>꼭대기에서 기울기는 0이다.</b> $c$ 가 최댓값이면, 오른쪽으로 조금 가면 높이가 줄거나 같으므로 오른쪽 차분몫 $\\frac{f(c+h) - f(c)}{h} \\le 0$ ($h > 0$), 왼쪽 차분몫 $\\ge 0$ ($h \\lt 0$) 입니다. 미분 가능하니 두 극한이 같아야 하고, $\\le 0$ 이면서 $\\ge 0$ 인 수는 0뿐입니다.',
        '<b>결론.</b> $f\'(c) = 0$. 상수함수라면 모든 점에서 $f\' = 0$ 이니 아무 $c$ 나 됩니다.',
      ] },

    { tag: '유도', title: '기울여서 롤의 정리로',
      html: `<p>일반적인 평균값 정리는 롤의 정리에서 바로 나옵니다. 아이디어는 그림을 <b>기울여서</b> 할선을 수평으로 만드는 것입니다. 슬라이더로 곡선에서 할선을 조금씩 빼 보세요. ${c(COL.ddf, '평행한 접선')}이 수평 접선으로 바뀝니다.</p>`,
      mount: el => createGraph(el, { x: [-2.4, 2.6], y: [-2, 2.2], width: 460, height: 300, state: { k: 0 },
        controls: '<label class="row">기울이기 <input type="range" min="0" max="1" step="0.01" data-s="k"></label>',
        draw: tiltDraw }),
      steps: [
        `<b>1단계.</b> 할선을 식으로 씁니다: ${c(COL.sec, "$\\ell(x) = f(a) + m(x - a)$")}, 여기서 $m = \\dfrac{f(b) - f(a)}{b - a}$.`,
        '<b>2단계.</b> 곡선에서 할선을 뺀 함수 $h(x) = f(x) - \\ell(x)$ 를 만듭니다. 그림의 슬라이더 끝 상태입니다.',
        '<b>3단계.</b> 양 끝 높이를 봅니다. $\\ell$ 은 양 끝에서 $f$ 와 만나므로 $h(a) = 0$, $h(b) = 0$. 높이가 같습니다. 또 $h$ 는 $f$ 와 직선의 차이라 $f$ 처럼 연속이고 미분 가능합니다.',
        '<b>4단계.</b> 롤의 정리로 $h\'(c) = 0$ 인 $c \\in (a, b)$ 가 있습니다.',
        '<b>5단계.</b> $h\'(x) = f\'(x) - m$ 이므로 $h\'(c) = 0$ 은 $f\'(c) = m$. 할선 기울기와 같은 접선이 있다는 평균값 정리가 나왔습니다. ∎',
      ] },

    { tag: '일반화', title: '조건이 깨지면 결론도 깨진다',
      html: `<p>두 조건(닫힌 구간에서 연속, 열린 구간에서 미분 가능)은 장식이 아닙니다. 하나라도 깨지면 평행한 접선이 정말로 없을 수 있습니다. 함수를 바꿔 가며 확인해 보세요.</p>`,
      mount: el => createGraph(el, { width: 460, height: 280, state: { which: 'abs' },
        controls: `<label class="row">함수 <select data-s="which">${Object.entries(BAD).map(([k, B]) => `<option value="${k}">${B.name}</option>`).join('')}</select></label>`,
        view: s => ({ x: BAD[s.which].x, y: BAD[s.which].y }),
        draw: badDraw }) },

    { tag: '일반화', title: '조건을 만족하는 함수 고르기',
      html: `<p>앞 카드의 반례들을 떠올리며 네 함수의 조건을 하나씩 따져 보세요.</p>`,
      check: { kind: 'choice', answer: 3, expected: '3',
        choices: ['$f(x) = |x - 1|$, 구간 $[0, 3]$', '$f(x) = \\dfrac1x$, 구간 $[-1, 2]$', '$f(x) = x^{2/3}$, 구간 $[-8, 1]$', '$f(x) = \\sqrt{x}$, 구간 $[0, 9]$'],
        prompt: '평균값 정리의 조건을 <b>만족하는</b> 것은?',
        hint: '각 구간 안에 뾰족한 점, 첨점, 정의되지 않는 점이 있는지 보세요. 끝점에서의 미분 가능성은 필요 없습니다.',
        why: '$\\sqrt x$ 는 $[0, 9]$ 에서 연속이고 $(0, 9)$ 에서 미분 가능합니다. $x = 0$ 에서 미분 불가능하지만 끝점이라 괜찮습니다. 실제로 할선 기울기 $\\frac{3 - 0}{9} = \\frac13$ 과 같은 $\\frac{1}{2\\sqrt c}$ 는 $c = \\frac94$ 에서 나옵니다. 나머지는 구간 안의 $x = 1$ (뾰족), $x = 0$ (정의 안 됨), $x = 0$ (첨점)에서 조건이 깨집니다.' } },

    { tag: '숫자로 먼저', title: '이차함수에서는 언제나 중점',
      html: `<p>$f(x) = x^2$ 의 $[1, 3]$ 에서 $c = 2$ 는 마침 구간의 중점이었습니다. 우연일까요? 일반적인 이차함수 $f(x) = px^2 + qx + r$ 의 $[a, b]$ 로 계산해 봅시다.</p>
        <p>할선 기울기는 $\\dfrac{p(b^2 - a^2) + q(b - a)}{b - a} = p(a + b) + q$ 입니다($b^2 - a^2 = (b - a)(b + a)$ 로 약분). 한편 $f'(c) = 2pc + q$. 둘을 같게 놓으면 $2pc = p(a + b)$, 곧 $$c = \\frac{a + b}{2}.$$</p>
        <p>이차함수의 도함수는 1차식이라 구간 위에서 <b>고르게</b> 변합니다. 고르게 변하는 양은 정확히 가운데에서 평균값을 지납니다. 삼차함수부터는 도함수가 고르게 변하지 않아 $c$ 가 중점에서 벗어납니다.</p>`,
      check: { kind: 'numeric', answer: 2.5, tol: 1e-6, expected: '2.5',
        prompt: '$f(x) = 3x^2 - 5x + 1$ 의 구간 $[1, 4]$ 에서 평균값 정리를 만족하는 $c$ 는?',
        hint: '이차함수이므로 계산하지 않아도 됩니다. 구간의 중점은?',
        why: '$c = \\frac{1 + 4}{2} = 2.5$. 검산: 할선 기울기 $= \\frac{f(4) - f(1)}{3} = \\frac{29 - (-1)}{3} = 10$, $f\'(2.5) = 6(2.5) - 5 = 10$. 같습니다.' } },

    { tag: '일반화', title: '구간 단속의 수학',
      html: `<p>처음 질문으로 돌아갑니다. 차의 위치를 $s(t)$ 라고 하면, 두 카메라 사이의 평균 속력은 할선 기울기 $\\frac{s(T) - s(0)}{T}$ 이고 속도계의 숫자는 접선 기울기 $s'(t)$ 입니다.</p>
        <p>차는 순간이동하지 않으니 $s$ 는 연속이고, 매 순간 속도가 있으니 미분 가능합니다. 조건이 성립하므로 평균값 정리에 따라 $s'(c) = $ 평균 속력인 순간 $c$ 가 <b>반드시</b> 있습니다. "한 순간도 110으로 달린 적이 없다"는 주장은 수학적으로 불가능합니다.</p>
        <p>정리가 말하지 않는 것도 있습니다. 그 순간이 <b>언제</b>였는지는 알 수 없습니다. 단속에는 "어느 순간 110이었다"는 사실만으로 충분합니다.</p>`,
      check: { kind: 'numeric', answer: 125, tol: 1e-6, expected: '125',
        prompt: '두 카메라 사이 25 km를 12분 만에 지났습니다. 평균값 정리에 따라, 이 차가 어떤 순간 반드시 냈던 속력은 몇 km/h 일까요?',
        hint: '12분은 몇 시간인가요? 거리 ÷ 시간을 km/h 로 계산하세요.',
        why: '12분 $= 0.2$ 시간이므로 $\\frac{25}{0.2} = 125$ km/h. 어떤 순간 속도계가 정확히 125를 가리켰습니다.' } },

    { tag: '일반화', title: 'c는 존재만 보장된다',
      html: `<p>평균값 정리는 "있다"는 정리입니다. $c$ 를 찾는 방법을 주지 않고, 하나뿐이라고 말하지도 않습니다.</p>
        <p><b>여러 개일 수 있다.</b> $f(x) = x^3 - x$ 의 $[-2, 2]$ 에서 할선 기울기는 $\\frac{6 - (-6)}{4} = 3$ 이고, $3c^2 - 1 = 3$ 의 해 $c = \\pm\\frac{2}{\\sqrt3} \\approx \\pm 1.155$ 가 둘 다 구간 안에 있습니다. 그림의 ${c(COL.ddf, '두 접선')}이 모두 ${c(COL.sec, '할선')}과 평행합니다.</p>`,
      mount: el => createGraph(el, { x: [-2.5, 2.5], y: [-7, 7], width: 440, height: 280,
        draw: g => { const f = x => x ** 3 - x, r = 2 / Math.sqrt(3); g.fn(f, COL.f, 2.5); g.segment(-2, -6, 2, 6, COL.sec, 3); g.dot(-2, -6, COL.sec, 5); g.dot(2, 6, COL.sec, 5);
          for (const x of [r, -r]) { g.line(x, f(x), 3, COL.ddf, 2); g.dot(x, f(x), COL.ddf, 6); }
          return `${c(COL.f, '$f(x) = x^3 - x$')} · ${c(COL.sec, '할선 기울기 3')} · ${c(COL.ddf, '$c = \\pm 1.155$')}`; } }) },

    { tag: '일반화', title: 'c는 깔끔한 값이 아닐 수도 있다',
      html: `<p><b>깔끔한 값이 아닐 수 있다.</b> $e^x$ 의 $[0, 1]$ 에서는 $e^c = e - 1$, 곧 $c = \\ln(e - 1) \\approx ${fmt(EC, 4)}$ 입니다. 중점 0.5도 아니고 외우기 좋은 수도 아닙니다. 그래도 정리는 이런 $c$ 가 있다는 사실만으로 많은 것을 증명해 냅니다. 다음 카드에서 봅니다.</p>` },

    { tag: '일반화', title: '정리가 주는 것: 기울기로 값을 묶기',
      html: `<p>평균값 정리를 $f(b) = f(a) + f'(c)(b - a)$ 로 고쳐 쓰면 쓸모가 보입니다. $c$ 가 어디인지 몰라도, $f'$ 이 구간 전체에서 어떤 범위에 있는지만 알면 $f(b)$ 의 범위를 알 수 있습니다.</p>
        <p>예를 들어 구간 위에서 늘 $|f'(x)| \\le M$ 이면 $$|f(b) - f(a)| = |f'(c)|\\,(b - a) \\le M(b - a).$$ "기울기가 $M$ 을 넘지 않으면 값도 그 이상 빨리 변할 수 없다"는, 당연해 보이지만 평균값 정리 없이는 증명하기 어려운 사실입니다.</p>
        <p>같은 방법으로 "모든 곳에서 $f' = 0$ 이면 $f$ 는 상수"와 "$f' > 0$ 이면 $f$ 는 증가"도 나옵니다. 다음 단원에서 그래프를 분석할 때 쓰는 이 사실들의 뿌리가 평균값 정리입니다.</p>`,
      check: { kind: 'numeric', answer: 13, tol: 1e-6, expected: '13',
        prompt: '$f$ 는 미분 가능하고 $f(2) = 5$ 이며, $[2, 6]$ 에서 늘 $f\'(x) \\le 2$ 입니다. $f(6)$ 이 될 수 있는 가장 큰 값은?',
        hint: '$f(6) - f(2) = f\'(c)(6 - 2)$ 이고 $f\'(c) \\le 2$ 입니다.',
        why: '$f(6) \\le 5 + 2 \\times 4 = 13$. 기울기 2인 직선 $f(x) = 5 + 2(x - 2)$ 가 실제로 13에 닿으므로 13이 최댓값입니다.' } },

    { tag: '흔한 오해', title: 'c와 조건에 대한 오해',
      html: `<div class="note warn"><b>오해 1. "$c$ 는 구간의 중점이다"</b>
          이차함수에서만 그렇습니다. $x^3 - x$ 의 $[0, 2]$ 에서 $c \\approx 1.155$ 로 중점 1이 아니고, $e^x$ 의 $[0, 1]$ 에서도 $c \\approx 0.541$ 입니다.</div>
        <div class="note warn"><b>오해 2. "할선 기울기와 같은 접선은 어떤 함수에나 있다"</b>
          조건이 필요합니다. $|x|$ 의 $[-1, 2]$ 에서 할선 기울기는 $\\frac13$ 이지만 접선 기울기는 $\\pm 1$ 뿐입니다. 정리를 쓰기 전에 연속성과 미분 가능성을 먼저 확인합니다.</div>` },

    { tag: '흔한 오해', title: '끝점과 쓰임새에 대한 오해',
      html: `<div class="note warn"><b>오해 3. "끝점에서도 미분 가능해야 한다"</b>
          열린 구간 $(a, b)$ 에서만 미분 가능하면 됩니다. $\\sqrt x$ 는 $x = 0$ 에서 접선이 수직이라 미분 불가능하지만, $[0, 9]$ 에 평균값 정리를 쓸 수 있습니다. 반면 연속성은 끝점까지 필요합니다.</div>
        <div class="note warn"><b>오해 4. "$c$ 를 구하지 못하면 정리는 쓸모없다"</b>
          정리의 힘은 $c$ 를 몰라도 된다는 데 있습니다. 「기울기로 값을 묶기」 카드처럼 $f'$ 의 범위만 알면 값의 범위가 나오고, $\\sqrt{101}$ 같은 값의 오차도 묶을 수 있습니다(마지막 풀이 예제).</div>` },

    { tag: '풀이 예제', title: 'c를 직접 구하기',
      html: '<p>문제: $f(x) = x^3 - x$, 구간 $[0, 2]$ 에서 평균값 정리를 만족하는 $c$ 를 모두 구하라.</p>',
      steps: [
        '조건 확인: 다항식이므로 어디서나 연속이고 미분 가능합니다. 정리가 적용됩니다.',
        '할선 기울기: $f(2) = 8 - 2 = 6$, $f(0) = 0$ 이므로 $\\dfrac{6 - 0}{2 - 0} = 3$.',
        '도함수와 같게 놓기: $f\'(c) = 3c^2 - 1 = 3 \\Rightarrow c^2 = \\dfrac43 \\Rightarrow c = \\pm\\dfrac{2}{\\sqrt3}$.',
        '구간 안의 해만 고르기: $-\\dfrac{2}{\\sqrt3} \\lt 0$ 은 버리고, $c = \\dfrac{2}{\\sqrt3} \\approx 1.155$ 하나입니다.',
        '점검: $f\'(1.155) \\approx 3(1.3333) - 1 = 3$. 중점 1이 아닌 오른쪽으로 치우친 이유는, $f\'$ 이 오른쪽으로 갈수록 빨리 커져 평균값 3을 늦게 지나기 때문입니다.',
      ] },

    { tag: '풀이 예제', title: '√101을 묶기',
      html: '<p>문제: 평균값 정리를 써서 $10 \\lt \\sqrt{101} \\lt 10.05$ 임을 보여라.</p>',
      steps: [
        '함수와 구간: $f(x) = \\sqrt x$, $[100, 101]$. 구간에서 연속이고 미분 가능합니다.',
        '정리 적용: $\\sqrt{101} - \\sqrt{100} = f\'(c)(101 - 100) = \\dfrac{1}{2\\sqrt c}$ 인 $c \\in (100, 101)$ 이 있습니다.',
        '$c$ 를 몰라도 범위는 압니다: $c > 100$ 이므로 $\\sqrt c > 10$, 따라서 $\\dfrac{1}{2\\sqrt c} \\lt \\dfrac{1}{20} = 0.05$. 또 분명히 양수입니다.',
        '결론: $0 \\lt \\sqrt{101} - 10 \\lt 0.05$, 곧 $10 \\lt \\sqrt{101} \\lt 10.05$.',
        '확인: 실제 $\\sqrt{101} = 10.04988\\ldots$. 위쪽 경계 10.05가 아주 가깝습니다. 국소 선형 근사 레슨에서 배운 선형 근사 $10 + \\frac{1}{20} = 10.05$ 와 같은 수인데, 평균값 정리는 이것이 <b>상한</b>이라는 보증까지 해 줍니다.',
      ] },

    { tag: 'AI 연결', title: '립시츠 조건, 학습률, 기울기 검사',
      html: `<p><b>${term('립시츠 연속', 'Lipschitz continuity')}.</b> $|f'(x)| \\le M$ 이면 평균값 정리로 $|f(x) - f(y)| \\le M|x - y|$ 입니다. 입력이 조금 바뀌면 출력도 조금만 바뀐다는 보장입니다. 적대적 예제에 강한 모델, WGAN의 판별자, 스펙트럼 정규화가 모두 이 상수 $M$ 을 작게 묶으려는 기법입니다.</p>
        <p><b>학습률의 상한.</b> 손실의 기울기 $L'$ 이 $M$-립시츠(즉 $|L''| \\le M$)이면 학습률 $\\eta \\lt 2/M$ 에서 경사하강법이 손실을 줄입니다. 그 증명의 핵심 단계가 평균값 정리입니다. 기울기 클리핑도 같은 원리로, 한 걸음에 손실이 바뀌는 양을 묶습니다.</p>
        <p><b>기울기 검사.</b> 차분 $\\frac{f(x + h) - f(x)}{h}$ 는 평균값 정리에 따라 정확히 어떤 $c \\in (x, x + h)$ 에서의 $f'(c)$ 입니다. 그래서 $h$ 가 작으면 자동 미분 결과와 거의 같아야 하고, 크게 다르면 역전파 구현에 버그가 있다는 신호입니다.</p>` },
  ],
  extras: [
    { kind: 'rigor', title: '롤의 정리와 평균값 정리의 증명',
      html: `<p><b>롤의 정리.</b> $f$ 가 $[a, b]$ 에서 연속, $(a, b)$ 에서 미분 가능, $f(a) = f(b)$ 이면 $f'(c) = 0$ 인 $c \\in (a, b)$ 가 있다.</p>
        <p><b>증명.</b> 최대·최소 정리로 $f$ 는 $[a, b]$ 에서 최댓값과 최솟값을 가진다. 둘 다 끝점에서만 나오면 $f$ 는 상수이므로 아무 $c$나 된다. 아니면 극값 하나가 내부의 점 $c$ 에서 나오고, 페르마 정리(내부 극값에서 $f'(c) = 0$)로 끝난다. ∎</p>
        <p><b>평균값 정리.</b> 할선을 빼서 양 끝 높이를 맞춘다: $h(x) = f(x) - \\Big[f(a) + \\frac{f(b) - f(a)}{b - a}(x - a)\\Big]$. 그러면 $h(a) = h(b) = 0$ 이므로 롤의 정리로 $h'(c) = f'(c) - \\frac{f(b) - f(a)}{b - a} = 0$. ∎</p>
        <p><b>따름정리.</b> $(a, b)$ 에서 $f' > 0$ 이면 $x_1 \\lt x_2$ 에 대해 $f(x_2) - f(x_1) = f'(c)(x_2 - x_1) > 0$ 이므로 $f$ 는 증가한다. $f' = 0$ 이면 같은 식에서 $f(x_2) = f(x_1)$, 곧 $f$ 는 상수이다.</p>` },
  ],
  practice: { count: 7, generators },
};
