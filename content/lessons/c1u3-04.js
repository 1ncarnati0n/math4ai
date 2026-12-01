// C1-U3 도함수: 연쇄법칙과 심화 · 레슨 4: 역함수의 도함수
// 카드형(2026-12-01): 왜 필요한가(되돌리는 함수) → 숫자로 먼저(세제곱근의 기울기 = 1/12) → 직접 해 보기(거울 삼각형) → 일반화 → 유도(연쇄법칙·음함수 미분) → ln, arctan, arcsin → 오해 → 예제 → AI 연결(로짓, 정규화 흐름).
// 범위: 1변수 역함수. 고차원(야코비안 행렬식)은 예고만 한다.
import { createGraph, COL, fmt } from '../../js/viz/graph.js';
import { randInt, pick, shuffle } from '../../js/practice/engine.js';
import { terms } from '../../js/core/term.js';

const term = terms();
const c = (col, s) => `<span style="color:${col}">${s}</span>`; // 그림 속 색과 같은 색으로 글자 칠하기
const num = x => String(+x.toFixed(6));
const toNum = s => { const t = String(s).replace(/\s+/g, '').replace('−', '-'); if (t.includes('/')) { const [a, b] = t.split('/'); return parseFloat(a) / parseFloat(b); } return parseFloat(t); };
const near = (v, tol = 1e-3) => s => Math.abs(toNum(s) - v) <= tol;
const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
const fracTex = (p, q) => { if (q < 0) { p = -p; q = -q; } const g = gcd(p, q) || 1; p /= g; q /= g; return q === 1 ? String(p) : `${p < 0 ? '-' : ''}\\frac{${Math.abs(p)}}{${q}}`; };
const frac = (p, q) => { if (q < 0) { p = -p; q = -q; } const g = gcd(p, q) || 1; return q / g === 1 ? String(p / g) : `${p / g}/${q / g}`; };
const sig = z => 1 / (1 + Math.exp(-z));
const logit = p => (p > 0 && p < 1 ? Math.log(p / (1 - p)) : NaN);

const FN = {
  exp: { label: 'eˣ ↔ ln x', f: Math.exp, inv: x => (x > 0 ? Math.log(x) : NaN), df: Math.exp, lo: -2.5, hi: 1.3, ftex: 'e^x', itex: '\\ln x' },
  cube: { label: 'x³ ↔ ∛x', f: x => x ** 3, inv: Math.cbrt, df: x => 3 * x * x, lo: -1.45, hi: 1.45, ftex: 'x^3', itex: '\\sqrt[3]{x}' },
  sq: { label: 'x² (x ≥ 0) ↔ √x', f: x => (x >= 0 ? x * x : NaN), inv: x => (x >= 0 ? Math.sqrt(x) : NaN), df: x => 2 * x, lo: 0, hi: 1.9, ftex: 'x^2', itex: '\\sqrt{x}' },
};

// f 위의 점 (a, f(a))와 y = x 에 대해 뒤집은 점 (f(a), a). 기울기 삼각형의 가로·세로가 서로 바뀐다
function mirrorDraw(g, s) {
  const F = FN[s.which], P = s.points.P;
  if (s.last !== s.which) { s.last = s.which; P.x = (F.lo + F.hi) / 2 + 0.3; }
  P.x = Math.max(F.lo, Math.min(F.hi, P.x));
  const a = P.x, b = F.f(a), m = F.df(a);
  P.y = b;
  g.line(0, 0, 1, COL.axis, 1.5, [6, 4]);
  g.fn(F.f, COL.f, 2.5);
  g.fn(F.inv, COL.df, 2.5);
  g.line(a, b, m, COL.f, 1.5, [4, 3]);
  if (Math.abs(m) < 1e-6) g.vline(b, COL.df, 1.5, [4, 3]); else g.line(b, a, 1 / m, COL.df, 1.5, [4, 3]);
  // 기울기 삼각형: 가로 0.5
  const d = 0.5;
  g.segment(a, b, a + d, b, COL.sec, 2); g.segment(a + d, b, a + d, b + m * d, COL.tan, 2);
  g.segment(b, a, b, a + d, COL.sec, 2); g.segment(b, a + d, b + m * d, a + d, COL.tan, 2);
  g.dot(b, a, COL.df, 7);
  g.segment(a, b, b, a, COL.axis, 1, [2, 3]);
  return `${c(COL.f, `$f = ${F.ftex}$: 점 $(${fmt(a, 2)}, ${fmt(b, 2)})$, 기울기 $${fmt(m, 3)}$`)}<br>
    ${c(COL.df, `$f^{-1} = ${F.itex}$: 점 $(${fmt(b, 2)}, ${fmt(a, 2)})$, 기울기 $${Math.abs(m) < 1e-6 ? '\\infty' : fmt(1 / m, 3)}$`)}<br>
    두 기울기의 곱 = ${Math.abs(m) < 1e-6 ? '정의 안 됨 (수평 ↔ 수직)' : fmt(m * (1 / m), 3)}<br>
    <span class="muted">${c(COL.sec, '가로')}와 ${c(COL.tan, '세로')}가 거울에서 자리를 바꿉니다.</span>`;
}

// ---------- 왜 필요한가: eˣ 와 ln x 의 거울상 ----------
function pairDraw(g, s) {
  const a = s.a, b = Math.exp(a);
  g.line(0, 0, 1, COL.axis, 1.5, [6, 4]);
  g.fn(Math.exp, COL.f, 2.5); g.fn(x => (x > 0 ? Math.log(x) : NaN), COL.df, 2.5);
  g.segment(a, b, b, a, COL.gray, 1, [3, 3]);
  g.dot(a, b, COL.f, 6); g.dot(b, a, COL.df, 6);
  return `${c(COL.f, `$e^x$ 위의 점 $(${fmt(a, 2)}, ${fmt(b, 3)})$`)} ↔ ${c(COL.df, `$\\ln x$ 위의 점 $(${fmt(b, 3)}, ${fmt(a, 2)})$`)}<br>
    <span class="muted">좌표의 순서만 바뀝니다. 두 점은 점선 $y = x$ 에 대해 대칭입니다.</span>`;
}

// ---------- 숫자로 먼저: ∛x 의 x = 8 에서의 기울기 ----------
const HS = [0.1, 0.01, 0.001];
const cq = h => (Math.cbrt(8 + h) - 2) / h;
const numTable = `<table class="numtab">
  <tr><th>$h$</th>${HS.map(h => `<td>${h}</td>`).join('')}${HS.map(h => `<td>${-h}</td>`).join('')}</tr>
  <tr><th>$\\dfrac{\\sqrt[3]{8 + h} - 2}{h}$</th>${HS.map(h => `<td>${num(cq(h))}</td>`).join('')}${HS.map(h => `<td>${num(cq(-h))}</td>`).join('')}</tr></table>`;

// ---------- 수평 접선 ↔ 수직 접선 ----------
function flatDraw(g, s) {
  g.line(0, 0, 1, COL.axis, 1.5, [6, 4]);
  g.fn(x => x ** 3, COL.f, 2.5); g.fn(Math.cbrt, COL.df, 2.5);
  const a = s.a, m = 3 * a * a;
  g.line(a, a ** 3, m, COL.f, 1.5, [4, 3]);
  if (m < 1e-6) g.vline(0, COL.df, 1.5, [4, 3]); else g.line(a ** 3, a, 1 / m, COL.df, 1.5, [4, 3]);
  g.dot(a, a ** 3, COL.f, 5); g.dot(a ** 3, a, COL.df, 5);
  return `${c(COL.f, `$x^3$ 의 기울기 $3a^2 = ${fmt(m, 4)}$`)}<br>${c(COL.df, `$\\sqrt[3]{x}$ 의 기울기 $= ${m < 1e-6 ? '\\infty\\ (수직)' : fmt(1 / m, 3)}$`)}<br>
    <span class="muted">$a$ 를 0으로 보내면 한쪽은 수평, 다른 쪽은 수직이 됩니다.</span>`;
}

// ---------- AI 연결: 시그모이드와 로짓 ----------
function logitDraw(g, s) {
  const p = s.p, z = logit(p), ds = p * (1 - p);
  g.line(0, 0, 1, COL.axis, 1.5, [6, 4]);
  g.fn(sig, COL.f, 2.5); g.fn(logit, COL.df, 2.5);
  g.line(z, p, ds, COL.f, 1.5, [4, 3]); g.line(p, z, 1 / ds, COL.df, 1.5, [4, 3]);
  g.dot(z, p, COL.f, 5); g.dot(p, z, COL.df, 5);
  return `${c(COL.f, `$\\sigma$ 의 기울기 $p(1 - p) = ${fmt(ds, 4)}$`)}<br>${c(COL.df, `로짓의 기울기 $\\dfrac{1}{p(1 - p)} = ${fmt(1 / ds, 3)}$`)}`;
}
const PS = [0.5, 0.9, 0.99, 0.999];
const logitTable = `<table class="numtab">
  <tr><th>확률 $p$</th>${PS.map(p => `<td>${p}</td>`).join('')}</tr>
  <tr><th>로짓 $z = \\ln\\frac{p}{1-p}$</th>${PS.map(p => `<td>${fmt(logit(p), 3)}</td>`).join('')}</tr>
  <tr><th>$\\dfrac{dz}{dp} = \\dfrac{1}{p(1-p)}$</th>${PS.map(p => `<td>${fmt(1 / (p * (1 - p)), 2)}</td>`).join('')}</tr></table>`;

// ---------- AI 연결: 정규화 흐름 x = eᶻ ----------
function flowDraw(g, s) {
  const z0 = s.z, dz = 0.25, x0 = Math.exp(z0), x1 = Math.exp(z0 + dz);
  g.fn(Math.exp, COL.f, 2.5);
  g.rect(z0, -0.35, dz, 0.3, COL.tan);
  g.rect(g.X[0], x0, 0.3, x1 - x0, COL.df);
  g.segment(z0, 0, z0, x0, COL.gray, 1, [3, 3]); g.segment(z0 + dz, 0, z0 + dz, x1, COL.gray, 1, [3, 3]);
  g.segment(g.X[0], x0, z0, x0, COL.gray, 1, [3, 3]); g.segment(g.X[0], x1, z0 + dz, x1, COL.gray, 1, [3, 3]);
  return `${c(COL.tan, `$z$ 구간의 폭 ${dz}`)} → ${c(COL.df, `$x$ 구간의 폭 ${fmt(x1 - x0, 3)}`)} (약 $f'(z) = e^{z} = ${fmt(x0, 3)}$ 배)<br>
    같은 확률이 ${fmt((x1 - x0) / dz, 2)}배 넓은 구간에 퍼지므로 밀도는 약 $\\dfrac{1}{${fmt(x0, 3)}}$ 배가 됩니다.`;
}

// ---------- 연습 문제 ----------
const WHY = [ // [질문, 정답, 오답들, 해설]
  ['$b = f(a)$ 일 때 $(f^{-1})\'(b) = \\dfrac{1}{f\'(a)}$ 에서 $f\'$ 을 $b$ 가 아니라 $a$ 에서 계산하는 이유는?',
    '역함수 그래프의 점 $(b, a)$ 는 원래 그래프의 점 $(a, b)$ 를 뒤집은 것이므로, 대응하는 원래 점의 기울기를 써야 하기 때문',
    ['$a$ 가 $b$ 보다 항상 작기 때문', '$f\'(b)$ 는 항상 0이기 때문', '역함수는 $x$ 와 $y$ 의 이름만 바꾼 같은 함수이기 때문'],
    '거울에 비친 두 점은 서로 대응합니다. 역함수 그래프의 $(b, a)$ 에서의 접선은 원래 그래프의 $(a, b)$ 에서의 접선을 뒤집은 것이므로 $f\'(a)$ 를 씁니다.'],
  ['$f\'(a) = 0$ 이면 역함수가 $b = f(a)$ 에서 미분가능하지 않은 이유는?',
    '원래 그래프의 수평 접선이 뒤집히면 수직 접선이 되어 기울기가 무한대가 되기 때문',
    ['역함수가 그 점에서 정의되지 않기 때문', '기울기가 0의 역수인 0이 되기 때문', '원래 함수가 그 점에서 불연속이기 때문'],
    '수평선(기울기 0)을 $y = x$ 에 대해 뒤집으면 수직선이 됩니다. $\\sqrt[3]{x}$ 는 원점에서 정의되고 연속이지만 접선이 수직이라 미분가능하지 않습니다.'],
  ['$f(f^{-1}(x)) = x$ 를 미분해 역함수의 도함수를 얻을 수 있는 이유는?',
    '좌변이 합성함수라서 연쇄법칙을 쓸 수 있고, 우변 $x$ 의 도함수는 1이기 때문',
    ['좌변과 우변이 한 점에서만 같기 때문', '$f$ 와 $f^{-1}$ 의 도함수가 같기 때문', '$f^{-1}(x) = \\frac{1}{f(x)}$ 이기 때문'],
    '연쇄법칙으로 $f\'(f^{-1}(x))\\cdot(f^{-1})\'(x) = 1$ 이고, 나누면 공식이 나옵니다. 등식이 구간 전체에서 성립하므로 양변을 미분할 수 있습니다.'],
  ['$\\arcsin x$ 의 도함수 $\\dfrac{1}{\\cos y}$ 에서 $\\cos y = +\\sqrt{1 - x^2}$ 로 양의 제곱근을 고르는 이유는?',
    '$y = \\arcsin x$ 는 $-\\frac{\\pi}{2}$ 와 $\\frac{\\pi}{2}$ 사이의 값이고, 그 범위에서 $\\cos y \\ge 0$ 이기 때문',
    ['제곱근은 언제나 양수로만 쓰기 때문', '$\\arcsin x$ 는 감소함수이기 때문', '$x$ 가 항상 양수이기 때문'],
    '역함수가 되려면 사인의 정의역을 $[-\\frac\\pi2, \\frac\\pi2]$ 로 제한해야 하고, 그 구간에서 코사인은 0 이상입니다. 그래서 $\\arcsin x$ 는 어디서나 증가하고 기울기가 양수입니다.'],
];

const generators = [
  rng => { // f(x) = x³ + px + q 의 역함수 미분계수
    const p = randInt(rng, 1, 4), q = randInt(rng, -3, 3), a = randInt(rng, -2, 2);
    const b = a ** 3 + p * a + q, D = 3 * a * a + p;
    return {
      kind: 'numeric', answer: 1 / D, check: near(1 / D, 1e-4), expected: `1/${D}`,
      prompt: `$f(x) = x^3 + ${p === 1 ? '' : p}x${q ? ` ${q < 0 ? '-' : '+'} ${Math.abs(q)}` : ''}$ 는 증가함수라 역함수가 있다. $(f^{-1})'(${b})$ 는? <span class="muted">(분수 가능, 예: <code>1/8</code>)</span>`,
      hints: [`먼저 $f(a) = ${b}$ 인 $a$를 찾으세요(작은 정수를 대입해 보세요).`, `$(f^{-1})'(b) = \\dfrac{1}{f'(a)}$, $f'(x) = 3x^2 + ${p}$`],
      solution: `$f(${a}) = ${b}$ 이므로 $f^{-1}(${b}) = ${a}$. $f'(${a}) = ${D}$ 이므로 $(f^{-1})'(${b}) = \\dfrac{1}{${D}}$`,
    };
  },
  rng => { // arctan, arcsin 미분계수
    const which = randInt(rng, 0, 1);
    if (which === 0) {
      const x0 = pick(rng, [0, 1, -1, 2, 3, -2]), ans = 1 / (1 + x0 * x0);
      return {
        kind: 'numeric', answer: ans, check: near(ans, 1e-4), expected: x0 ? `1/${1 + x0 * x0}` : '1',
        prompt: `$\\dfrac{d}{dx}\\arctan x$ 를 $x = ${x0}$ 에서 구하세요. <span class="muted">(분수 가능)</span>`,
        hints: ['$y = \\arctan x \\iff \\tan y = x$. 양변을 미분하면 $\\sec^2 y \\cdot y\' = 1$.', '$\\sec^2 y = 1 + \\tan^2 y = 1 + x^2$ 이므로 $y\' = \\dfrac{1}{1 + x^2}$'],
        solution: `$\\dfrac{1}{1 + (${x0})^2} = ${x0 ? `\\dfrac{1}{${1 + x0 * x0}}` : '1'}$`,
      };
    }
    const [x0, ansTex, ans] = pick(rng, [['0', '1', 1], ['0.6', '\\frac{5}{4}', 1.25], ['0.8', '\\frac{5}{3}', 5 / 3], ['-0.6', '\\frac{5}{4}', 1.25]]);
    return {
      kind: 'numeric', answer: ans, check: near(ans, 0.006), expected: String(ans),
      prompt: `$\\dfrac{d}{dx}\\arcsin x$ 를 $x = ${x0}$ 에서 구하세요. <span class="muted">(분수 또는 소수)</span>`,
      hints: ['$y = \\arcsin x \\iff \\sin y = x$. 양변을 미분하면 $\\cos y\\cdot y\' = 1$.', '$\\cos y = \\sqrt{1 - x^2}$ (y는 $[-\\frac\\pi2, \\frac\\pi2]$ 에 있으므로 양수)'],
      solution: `$\\dfrac{1}{\\sqrt{1 - (${x0})^2}} = ${ansTex}$`,
    };
  },
  rng => { // 표에서 역함수 미분계수 고르기
    const a = randInt(rng, 1, 3), b = a + randInt(rng, 2, 4), p = randInt(rng, 2, 6), q = p + randInt(rng, 1, 3);
    const right = `$\\frac{1}{${p}}$`, choices = shuffle(rng, [right, `$${p}$`, `$\\frac{1}{${q}}$`, `$-\\frac{1}{${p}}$`]), ans = String(choices.indexOf(right));
    return {
      kind: 'choice', choices, answer: ans, expected: ans,
      prompt: `$f(${a}) = ${b}$, $f'(${a}) = ${p}$, $f'(${b}) = ${q}$ 이다. $(f^{-1})'(${b})$ 는?`,
      hints: [`$f^{-1}(${b}) = ${a}$ 입니다. 원래 함수의 기울기는 <b>대응하는 점</b> $x = ${a}$ 에서 봐야 합니다.`],
      solution: `$(f^{-1})'(${b}) = \\dfrac{1}{f'(f^{-1}(${b}))} = \\dfrac{1}{f'(${a})} = \\dfrac{1}{${p}}$. $f'(${b}) = ${q}$ 는 함정입니다.`,
    };
  },
  rng => { // 조작: ln x 위에서 역수 기울기
    const a = pick(rng, [0.5, 1, 2]), k = 1 / a;
    const f = x => Math.log(x);
    return {
      kind: 'manipulate',
      prompt: `$y = \\ln x$ 는 $e^x$ 의 역함수입니다. 점 P를 끌어서 $\\ln x$ 의 접선 기울기가 $${k}$ 인 곳에 놓으세요. (점선 곡선 $e^x$ 위의 대응점에서 기울기는 그 역수 $${a}$ 입니다.)`,
      mount: el => createGraph(el, { width: 360, height: 300, x: [-1.5, 4.5], y: [-2, 3.5],
        points: [{ id: 'P', x: 4, on: f, color: COL.df, label: 'P', draggable: true, snap: 0.5, min: 0.5, max: 4 }],
        draw: (g, s) => {
          g.line(0, 0, 1, COL.axis, 1, [6, 4]); g.fn(Math.exp, COL.f, 1.5, [5, 4]); g.fn(x => (x > 0 ? Math.log(x) : NaN), COL.df, 2.5);
          const x = s.points.P.x; g.line(x, f(x), 1 / x, COL.tan, 2); g.dot(f(x), x, COL.f, 5);
          return `ln x 의 기울기 = <b>${fmt(1 / x)}</b>`;
        } }),
      check: api => Math.abs(api.get().P - a) < 0.13,
      expected: { get: () => ({ P: a }) },
      hints: ['$(\\ln x)\' = \\dfrac1x$', `$\\dfrac1x = ${k}$`],
      solution: `$x = ${a}$. 대응점 $(\\ln ${a}, ${a})$ 에서 $e^x$ 의 기울기는 $e^{\\ln ${a}} = ${a}$ 이고, 그 역수가 $${k}$ 입니다.`,
    };
  },
  rng => { // 여러 단계: 역함수 그래프의 접선의 y절편
    const p = randInt(rng, 1, 3), a = randInt(rng, -1, 2), b = a ** 3 + p * a, D = 3 * a * a + p;
    const ans = a - b / D; // 접선 y = a + (x − b)/D 의 y절편
    return {
      kind: 'numeric', answer: ans, check: near(ans, 1e-4), expected: frac(a * D - b, D),
      prompt: `$f(x) = x^3 + ${p === 1 ? '' : p}x$ 의 역함수를 $g$ 라 하자. $y = g(x)$ 의 그래프 위의 점 $(${b}, ${a})$ 에서 그은 접선의 y절편을 구하세요. <span class="muted">(분수 가능)</span>`,
      hints: [
        `1단계: 점 $(${b}, ${a})$ 는 $f$ 의 그래프 위의 점 $(${a}, ${b})$ 를 뒤집은 것입니다. 확인: $f(${a}) = ${b}$.`,
        `2단계: $f'(x) = 3x^2 + ${p}$ 이므로 $f'(${a}) = ${D}$.`,
        `3단계: 역함수의 기울기 $g'(${b}) = \\dfrac{1}{${D}}$.`,
        `4단계: 접선 $y = ${a} + \\dfrac{1}{${D}}\\big(x - ${b < 0 ? `(${b})` : b}\\big)$ 에 $x = 0$ 을 넣으세요.`,
      ],
      solution: `y절편 $= ${a} - \\dfrac{${b}}{${D}} = ${fracTex(a * D - b, D)}$.`,
    };
  },
  rng => { // "왜?" 개념 문제
    const [prompt, right, wrongs, why] = pick(rng, WHY);
    const choices = shuffle(rng, [right, ...wrongs]);
    const k = String(choices.indexOf(right));
    return { kind: 'choice', choices, answer: k, expected: k, prompt, hints: ['역함수 그래프는 원래 그래프를 $y = x$ 에 대해 뒤집은 것입니다. 기울기 = 세로 ÷ 가로를 떠올리세요.'], solution: why };
  },
];

export default {
  id: 'c1u3-04',
  title: '역함수의 도함수',
  skill: 'c1u3.inverse',
  cards: [
    { tag: '생각해 보기', title: '거울에 비친 기울기',
      html: `<p>함수의 그래프를 대각선 $y = x$ 에 대해 거울처럼 뒤집으면 그 함수의 역함수 그래프가 됩니다. 원래 그래프의 어떤 점에서 접선 기울기가 3이었다면, 뒤집힌 그래프의 대응점에서 접선 기울기는 얼마일까요?</p>
        <p>힌트: 기울기는 "세로 변화 ÷ 가로 변화"입니다. 거울에 비추면 가로와 세로는 어떻게 될까요? 이번 레슨에서 이 짐작을 확인하고, 그것으로 $\\ln x$, $\\arctan x$, $\\arcsin x$ 의 도함수를 한꺼번에 얻습니다.</p>` },

    { tag: '왜 필요한가', title: '되돌리는 함수',
      html: `<p>$f(x) = x^3$ 은 2를 8로 보냅니다. 반대로 8을 2로 되돌리는 함수가 세제곱근 $\\sqrt[3]{x}$ 입니다. 이렇게 $f$ 가 한 일을 거꾸로 되돌리는 함수를 ${term('역함수', 'inverse function')}라고 하고 $f^{-1}$ 로 씁니다. $f(a) = b$ 이면 $f^{-1}(b) = a$ 입니다.</p>
        <p>쓸모 있는 함수 중에는 역함수가 많습니다. $\\sqrt{x}$ 는 제곱의, $\\ln x$ 는 $e^x$ 의, $\\arctan x$ 는 $\\tan x$ 의 역함수입니다. AI에서는 시그모이드의 역함수인 로짓이 자주 나옵니다.</p>
        <p>짝이 되는 원래 함수의 도함수는 이미 압니다. 그렇다면 역함수의 도함수는 원래 도함수로부터 바로 얻을 수 있지 않을까요? 이것이 이번 레슨의 출발점입니다.</p>` },

    { tag: '왜 필요한가', title: '역함수 그래프는 거울상',
      html: `<p>${c(COL.f, '$e^x$')} 위의 점 $(a, e^a)$ 는 ${c(COL.df, '$\\ln x$')} 위의 점 $(e^a, a)$ 와 짝입니다. 역함수는 입력과 출력의 역할을 바꾸므로, 그래프에서는 점의 두 좌표가 자리를 바꿉니다.</p>
        <p>좌표를 맞바꾸는 것은 기하학적으로 대각선 $y = x$ 에 대한 대칭입니다. 슬라이더로 $a$ 를 움직여 두 점이 언제나 대각선을 사이에 두고 마주 보는 것을 확인하세요.</p>`,
      mount: el => createGraph(el, { x: [-3, 5], y: [-3, 5], width: 380, height: 380, state: { a: 0.5 },
        controls: '<label class="row">a <input type="range" min="-2.5" max="1.5" step="0.05" data-s="a"><b data-out="a"></b></label>',
        draw: pairDraw }) },

    { tag: '숫자로 먼저', title: '세제곱근의 기울기를 표로',
      html: `<p>$f(x) = x^3$ 은 $x = 2$ 에서 기울기가 $f'(2) = 3\\cdot 2^2 = 12$ 이고, 점 $(2, 8)$ 을 지납니다. 거울 건너편의 짝은 $\\sqrt[3]{x}$ 위의 점 $(8, 2)$ 입니다. 그 점에서의 기울기를 첫 레슨처럼 할선으로 재 봅시다.</p>
        ${numTable}
        <p>양쪽 모두 $0.08333\\ldots$ 로 모입니다. 이 수는 $\\frac{1}{12}$ 입니다. 원래 기울기 12의 <b>역수</b>입니다.</p>` },

    { tag: '숫자로 먼저', title: '가로와 세로가 바뀐다',
      html: `<p>왜 역수일까요? $x^3$ 의 그래프에서 점 $(2, 8)$ 근처에 작은 기울기 삼각형을 그리면, ${c(COL.sec, '가로 1')} 만큼 갈 때 ${c(COL.tan, '세로 약 12')} 만큼 올라갑니다. 이 삼각형을 대각선에 대해 뒤집으면 가로와 세로가 바뀌어, ${c(COL.sec, '세로 1')} 만큼 올라갈 때 ${c(COL.tan, '가로 약 12')} 만큼 갑니다.</p>
        <p>기울기는 세로 ÷ 가로이므로 $\\frac{12}{1}$ 이 $\\frac{1}{12}$ 로 뒤집힙니다. 거울은 기울기를 역수로 만듭니다.</p>`,
      check: { kind: 'numeric', answer: 0.25, expected: '0.25',
        prompt: '$f(x) = x^3 + x$ 는 $f(1) = 2$, $f\'(1) = 4$ 입니다. 역함수 $f^{-1}$ 의 $x = 2$ 에서의 기울기는? (소수로)',
        hint: '점 $(1, 2)$ 를 뒤집으면 $(2, 1)$ 입니다. 그 점의 기울기는 원래 기울기 4의 역수입니다.',
        why: '$\\frac{1}{4} = 0.25$. $x^3 + x$ 의 역함수는 식으로 쓰기 어렵지만, 기울기는 원래 함수만으로 바로 구했습니다.' } },

    { tag: '직접 해 보기', title: '거울에 비친 기울기 삼각형',
      html: `<p>${c(COL.f, '원래 곡선')} 위의 점 P를 끌어 보세요. ${c(COL.df, '역함수 곡선')} 위의 점은 P를 대각선에 대해 뒤집은 짝입니다. 두 점의 작은 삼각형에서 ${c(COL.sec, '가로')}와 ${c(COL.tan, '세로')}가 자리를 바꾸는 것을 보세요. 두 기울기의 곱은 언제나 1입니다.</p>`,
      mount: el => createGraph(el, { width: 440, height: 440, x: [-3, 4], y: [-3, 4], state: { which: 'exp' },
        points: [{ id: 'P', x: 0.3, on: () => 0, color: COL.f, label: 'P', draggable: true }],
        controls: `<label class="row">함수 <select data-s="which">${Object.entries(FN).map(([k, F]) => `<option value="${k}">${F.label}</option>`).join('')}</select></label>`,
        draw: mirrorDraw }) },

    { tag: '직접 해 보기', title: '수평 접선을 거울에 비추면',
      html: `<p>이번에는 메뉴에서 $x^3$ 을 고른 그림입니다. P를 원점에 놓아 보세요.</p>
        <p>원래 곡선의 접선이 수평이 되면, 역함수 쪽에서는 무슨 일이 생기나요?</p>`,
      mount: el => createGraph(el, { width: 440, height: 440, x: [-3, 4], y: [-3, 4], state: { which: 'cube' },
        points: [{ id: 'P', x: 0.3, on: () => 0, color: COL.f, label: 'P', draggable: true }],
        controls: `<label class="row">함수 <select data-s="which">${Object.entries(FN).map(([k, F]) => `<option value="${k}">${F.label}</option>`).join('')}</select></label>`,
        draw: mirrorDraw }) },

    { tag: '일반화', title: '역함수 도함수 공식',
      html: `<p>숫자 예와 그림에서 본 것을 식으로 정리합니다. 원래 함수 $f$ 가 $a$ 를 $b$ 로 보낼 때($b = f(a)$), 역함수의 $b$ 에서의 기울기는 원래 함수의 $a$ 에서의 기울기의 역수입니다.</p>
        <p class="big-idea">$$\\left(f^{-1}\\right)'(b) = \\frac{1}{f'(a)}, \\qquad b = f(a)$$</p>
        <p>기호를 하나씩 읽어 봅시다.</p>`,
      steps: [
        '$b$: 역함수에 넣는 입력. 숫자 예에서는 8이었습니다.',
        '$a = f^{-1}(b)$: 짝이 되는 원래 함수의 입력. "$f$ 에 무엇을 넣어야 $b$ 가 나오나"를 풀어 얻습니다. 숫자 예에서는 $f(2) = 8$ 이므로 $a = 2$.',
        '$f\'(a)$: 원래 그래프의 대응점 $(a, b)$ 에서의 기울기. 숫자 예에서는 12. $b$ 가 아니라 $a$ 에서 잰다는 점이 중요합니다.',
        '$\\dfrac{1}{f\'(a)}$: 거울에 비추면 기울기가 역수가 됩니다. 숫자 예에서는 $\\frac{1}{12}$.',
        '라이프니츠 표기로는 $y = f(x)$ 일 때 $\\dfrac{dx}{dy} = \\dfrac{1}{dy/dx}$ 로 아주 간단해집니다. "$x$ 가 1 변할 때 $y$ 가 12 변한다"는 말은 "$y$ 가 1 변할 때 $x$ 가 $\\frac{1}{12}$ 변한다"는 말과 같습니다.',
      ] },

    { tag: '유도', title: '연쇄법칙으로 증명하기',
      html: '<p>그림으로 본 것을 연쇄법칙으로 증명합니다. 역함수 $f^{-1}$ 이 미분가능하다고 두고 시작합니다(이 가정 자체는 완료 화면의 "더 엄밀하게"에서 다룹니다).</p>',
      steps: [
        '<b>1단계.</b> 역함수의 정의에서 $f$ 와 $f^{-1}$ 을 차례로 적용하면 제자리로 돌아옵니다: $$f\\big(f^{-1}(x)\\big) = x.$$ 이 등식은 정의역 전체에서 성립합니다.',
        '<b>2단계.</b> 양변을 $x$ 로 미분합니다. 좌변은 바깥 $f$, 안쪽 $f^{-1}$ 인 합성함수이므로 연쇄법칙을 씁니다: $$f\'\\big(f^{-1}(x)\\big)\\cdot\\big(f^{-1}\\big)\'(x) = 1.$$',
        '<b>3단계.</b> $f\'(f^{-1}(x)) \\ne 0$ 이면 나눌 수 있습니다: $$\\big(f^{-1}\\big)\'(x) = \\frac{1}{f\'\\big(f^{-1}(x)\\big)}.$$ $x = b$ 를 넣으면 $f^{-1}(b) = a$ 이므로 앞 카드의 공식입니다.',
        '<b>다른 눈으로.</b> 앞 레슨의 음함수 미분으로도 같은 결과가 나옵니다. $y = f^{-1}(x)$ 는 $f(y) = x$ 와 같은 말이고, 양변을 $x$ 로 미분하면 $f\'(y)\\,y\' = 1$, 따라서 $y\' = \\frac{1}{f\'(y)}$ 입니다. 뒤의 세 유도에서 이 방법을 씁니다.',
      ] },

    { tag: '일반화', title: '대응하는 점에서 잰다',
      html: `<p>공식에서 가장 많이 틀리는 곳은 $f'$ 을 <b>어느 점에서</b> 계산하느냐입니다. 역함수의 $b$ 에서의 기울기를 구할 때 $f'(b)$ 를 쓰면 안 됩니다. 원래 그래프에서 $x = b$ 인 점은 거울 건너편의 짝이 아니기 때문입니다.</p>
        <p>순서는 언제나 같습니다. 먼저 $f(a) = b$ 인 $a$ 를 찾고, 그다음 $f'(a)$ 를 구해 뒤집습니다.</p>`,
      check: { kind: 'choice', answer: 1, expected: '1',
        choices: ['$\\dfrac15$', '$\\dfrac12$', '$2$', '$5$'],
        prompt: '$f(1) = 3$, $f\'(1) = 2$, $f\'(3) = 5$ 입니다. $(f^{-1})\'(3)$ 은?',
        hint: '$f^{-1}(3)$ 은 얼마인가요? 그 점에서 $f\'$ 을 구해 뒤집으세요.',
        why: '$f(1) = 3$ 이므로 $f^{-1}(3) = 1$ 이고, $(f^{-1})\'(3) = \\dfrac{1}{f\'(1)} = \\dfrac12$. $f\'(3) = 5$ 는 원래 그래프에서 $x = 3$ 인 점, 즉 짝이 아닌 점의 기울기라서 쓰면 안 됩니다.' } },

    { tag: '일반화', title: '분모가 0에 가까워지면',
      html: `<p>$f'(a) = 0$ 이면 공식의 분모가 0이 됩니다. 슬라이더로 $a$ 를 0에 가깝게 해 보세요. 원래 기울기 $3a^2$ 이 0으로 갈 때 역함수 기울기 $\\frac{1}{3a^2}$ 은 끝없이 커집니다.</p>`,
      mount: el => createGraph(el, { x: [-2, 2], y: [-2, 2], width: 380, height: 380, state: { a: 0.6 },
        controls: '<label class="row">a <input type="range" min="-1.2" max="1.2" step="0.05" data-s="a"><b data-out="a"></b></label>',
        draw: flatDraw }) },

    { tag: '일반화', title: '수평 접선은 수직 접선이 된다',
      html: `<p>앞 카드의 그림으로 보면 이유가 분명합니다. ${c(COL.f, '$x^3$')} 은 원점에서 접선이 수평인데, 수평선을 대각선에 대해 뒤집으면 수직선이 됩니다. 그래서 ${c(COL.df, '$\\sqrt[3]{x}$')} 는 원점에서 접선이 수직이고, 기울기가 정의되지 않아 미분가능하지 않습니다.</p>` },

    { tag: '유도', title: '(ln x)′ = 1/x 다시 보기',
      html: '<p>앞 단원에서는 $(\\ln x)\' = \\frac1x$ 를 로그 법칙과 극한으로 유도했습니다. 이번에는 $e^x$ 의 도함수만으로 다시 유도해 봅니다.</p>',
      steps: [
        '$y = \\ln x$ 는 $e^y = x$ 와 같은 말입니다($x \\gt 0$).',
        '양변을 $x$ 로 미분합니다. 좌변은 연쇄법칙으로 $e^y\\cdot y\'$, 우변은 1: $$e^y\\,y\' = 1.$$',
        '풀면 $y\' = \\dfrac{1}{e^y}$. 이것이 "원래 기울기 $e^y$ 의 역수"입니다.',
        '$e^y = x$ 를 대입해 $x$ 의 식으로 바꿉니다: $$(\\ln x)\' = \\frac{1}{x}.$$ $e^x$ 는 "기울기 = 높이"이므로, 거울 건너편의 $\\ln x$ 는 "기울기 = 1 ÷ 가로 위치"가 됩니다.',
      ] },

    { tag: '유도', title: '(arctan x)′ 구하기',
      html: `<p>$\\tan x$ 를 $-\\frac{\\pi}{2} \\lt x \\lt \\frac{\\pi}{2}$ 로 제한하면 증가함수라 역함수 $\\arctan x$ 가 있습니다. 같은 방법으로 도함수를 구합니다. 그림은 ${c(COL.f, '$\\arctan x$')} 와 그 ${c(COL.df, '도함수')}입니다.</p>`,
      mount: el => createGraph(el, { x: [-5, 5], y: [-1.8, 1.8], width: 480, height: 260,
        draw: g => { g.fn(Math.atan, COL.f, 2.5); g.fn(x => 1 / (1 + x * x), COL.df, 2.5);
          return `${c(COL.f, '$\\arctan x$')}, ${c(COL.df, "$(\\arctan x)' = \\dfrac{1}{1 + x^2}$")}`; } }),
      steps: [
        '$y = \\arctan x$ 이면 $\\tan y = x$.',
        '양변을 $x$ 로 미분: $\\sec^2 y\\cdot y\' = 1$, 즉 $y\' = \\dfrac{1}{\\sec^2 y}$.',
        '$\\sec^2 y = 1 + \\tan^2 y$ 이고 $\\tan y = x$ 이므로 $$(\\arctan x)\' = \\frac{1}{1 + x^2}.$$',
        '해석: 어디서나 양수이므로 $\\arctan x$ 는 늘 증가하고, $x = 0$ 에서 기울기 1로 가장 가파르며, $|x|$ 가 커질수록 0으로 가서 그래프가 $\\pm\\frac{\\pi}{2}$ 에 붙어 평평해집니다. 그림의 두 곡선이 이것을 보여 줍니다.',
      ] },

    { tag: '유도', title: '(arcsin x)′ 구하기',
      html: '<p>$\\sin x$ 를 $-\\frac{\\pi}{2} \\le x \\le \\frac{\\pi}{2}$ 로 제한한 역함수가 $\\arcsin x$ 입니다($-1 \\le x \\le 1$).</p>',
      steps: [
        '$y = \\arcsin x$ 이면 $\\sin y = x$.',
        '양변 미분: $\\cos y\\cdot y\' = 1$, 즉 $y\' = \\dfrac{1}{\\cos y}$.',
        '$\\cos y$ 를 $x$ 로 바꿉니다. $\\cos^2 y = 1 - \\sin^2 y = 1 - x^2$ 이고, $y$ 가 $[-\\frac\\pi2, \\frac\\pi2]$ 에 있으므로 $\\cos y \\ge 0$ 이라 양의 제곱근을 고릅니다: $\\cos y = \\sqrt{1 - x^2}$.',
        '따라서 $$(\\arcsin x)\' = \\frac{1}{\\sqrt{1 - x^2}} \\quad (-1 \\lt x \\lt 1).$$ 양 끝 $x = \\pm 1$ 에서는 원래 사인의 접선이 수평이라 $\\arcsin$ 의 접선이 수직입니다. 앞 카드의 규칙 그대로입니다.',
      ],
      check: { kind: 'numeric', answer: 1.25, expected: '1.25',
        prompt: '$\\dfrac{d}{dx}\\arcsin x$ 를 $x = 0.6$ 에서 구하세요. (소수로)',
        hint: '$1 - 0.6^2 = 0.64$ 이고 그 제곱근은 $0.8$ 입니다.',
        why: '$\\dfrac{1}{\\sqrt{1 - 0.36}} = \\dfrac{1}{0.8} = 1.25$. 확인: $\\sin y = 0.6$ 이면 $\\cos y = 0.8$ 이라 사인의 기울기가 0.8이고, 그 역수가 1.25입니다.' } },

    { tag: '흔한 오해', title: '점과 기호에 대한 오해',
      html: `<div class="note warn"><b>오해 1. "$(f^{-1})'(b) = \\frac{1}{f'(b)}$"</b>
          $f'$ 은 짝이 되는 점 $a = f^{-1}(b)$ 에서 계산해야 합니다. $(\\ln x)'$ 을 예로 들면, $\\frac{1}{(e^x)'} = \\frac{1}{e^x}$ 로 쓰면 틀리고 $\\frac{1}{e^{\\ln x}} = \\frac{1}{x}$ 가 맞습니다.</div>
        <div class="note warn"><b>오해 2. "$f^{-1}(x)$ 는 $\\frac{1}{f(x)}$ 이다"</b>
          $-1$ 은 거듭제곱이 아니라 "되돌리기"를 뜻하는 기호입니다. $\\sin^{-1}x$ 는 $\\arcsin x$ 이고 $\\frac{1}{\\sin x}$ 가 아닙니다. 헷갈릴 때는 $\\arcsin$ 처럼 이름으로 쓰는 편이 안전합니다.</div>` },

    { tag: '흔한 오해', title: '역함수의 존재에 대한 오해',
      html: `<div class="note warn"><b>오해 3. "역함수의 도함수는 도함수의 역함수다"</b>
          $(f^{-1})'$ 과 $(f')^{-1}$ 은 전혀 다릅니다. $f(x) = x^3$ 이면 $(f^{-1})'(x) = \\frac{1}{3}x^{-2/3}$ 인데, $f'(x) = 3x^2$ 의 역함수($x \\ge 0$ 으로 제한했을 때)는 $\\sqrt{x/3}$ 입니다. 공식은 "역수"이지 "역함수"가 아닙니다.</div>
        <div class="note warn"><b>오해 4. "어떤 함수든 역함수가 있다"</b>
          $x^2$ 은 2와 $-2$ 를 모두 4로 보내므로 4를 어디로 되돌릴지 정할 수 없습니다. 역함수가 있으려면 한 구간에서 계속 증가하거나 계속 감소해야 하고, 그래서 $\\sqrt{x}$ 를 만들 때 $x \\ge 0$ 으로 제한합니다. $\\arcsin$, $\\arctan$ 의 정의역 제한도 같은 이유입니다.</div>` },

    { tag: '풀이 예제', title: '풀 수 없는 역함수의 기울기',
      html: '<p>문제: $f(x) = x^3 + 2x + 1$ 의 역함수를 $g$ 라 할 때 $g\'(4)$ 를 구하라. $g$ 를 식으로 쓸 수는 없지만 기울기는 구할 수 있습니다.</p>',
      steps: [
        '역함수가 있는지 확인: $f\'(x) = 3x^2 + 2 \\gt 0$ 이므로 $f$ 는 늘 증가하고, 역함수가 있습니다.',
        '짝 찾기: $f(a) = 4$ 인 $a$ 를 찾습니다. 작은 정수를 넣어 보면 $f(1) = 1 + 2 + 1 = 4$. 따라서 $g(4) = 1$.',
        '원래 기울기: $f\'(1) = 3 + 2 = 5$.',
        '뒤집기: $g\'(4) = \\dfrac{1}{f\'(1)} = \\dfrac{1}{5} = 0.2$. 해석: 역함수의 입력이 4 근처에서 1 늘면 출력은 약 0.2 늘어납니다.',
      ] },

    { tag: 'AI 연결', title: '시그모이드와 로짓',
      html: `<p>이진 분류기는 마지막에 점수 $z$ 를 ${c(COL.f, '시그모이드')} $p = \\sigma(z) = \\frac{1}{1 + e^{-z}}$ 로 확률로 바꿉니다. 거꾸로 확률을 점수로 되돌리는 역함수가 ${c(COL.df, term('로짓', 'logit'))} $z = \\ln\\frac{p}{1 - p}$ 입니다.</p>
        <p>슬라이더로 $p$ 를 1 쪽으로 움직이며 두 곡선의 기울기를 비교해 보세요.</p>`,
      mount: el => createGraph(el, { x: [-4, 4], y: [-4, 4], width: 360, height: 360, state: { p: 0.8 },
        controls: '<label class="row">p <input type="range" min="0.05" max="0.95" step="0.01" data-s="p"><b data-out="p"></b></label>',
        draw: logitDraw }) },

    { tag: 'AI 연결', title: '로짓의 기울기는 역수',
      html: `<p>시그모이드의 도함수는 $\\sigma'(z) = p(1 - p)$ 로 알려져 있습니다(이 단원의 마지막 레슨에서 유도합니다). 그러면 역함수 공식으로 계산 없이 $$\\frac{dz}{dp} = \\frac{1}{p(1 - p)}$$ 를 얻습니다.</p>`,
      check: { kind: 'numeric', answer: 6.25, expected: '6.25',
        prompt: '확률 $p = 0.8$ 에서 로짓의 기울기 $\\dfrac{dz}{dp}$ 는?',
        hint: '$p(1 - p) = 0.8 \\times 0.2$ 의 역수를 구하세요.',
        why: '$p(1 - p) = 0.16$ 이므로 $\\frac{1}{0.16} = 6.25$. 시그모이드 쪽에서는 같은 점의 기울기가 0.16이고, 거울 건너편이라 역수가 됩니다.' } },

    { tag: 'AI 연결', title: '확실할수록 로짓은 민감하다',
      html: `<p>아래 표와 앞에서 본 그림처럼 확률이 1에 가까워질수록 로짓이 급격히 민감해집니다.</p>
        ${logitTable}
        <p>확률 0.99와 0.999는 겨우 0.009 차이지만 로짓으로는 2 이상 차이 납니다. 모델이 "거의 확실하다"는 예측을 더 확실하게 만들려면 점수를 아주 크게 바꿔야 한다는 뜻입니다.</p>` },

    { tag: 'AI 연결', title: '정규화 흐름: 밀도는 기울기로 나뉜다',
      html: `<p>${term('정규화 흐름', 'normalizing flow')}은 다루기 쉬운 분포(예: 정규분포)에서 뽑은 $z$ 를 역함수가 있는 함수 $x = f(z)$ 로 변형해 복잡한 분포를 만드는 생성 모델입니다. 학습하려면 "$x$ 가 나올 확률 밀도"를 계산해야 합니다.</p>
        <p>슬라이더로 $z$ 를 움직이며 두 구간의 폭을 비교해 보세요.</p>`,
      mount: el => createGraph(el, { x: [-2.2, 2], y: [-0.5, 7], width: 420, height: 320, state: { z: 0.5 },
        controls: '<label class="row">z <input type="range" min="-1.5" max="1.6" step="0.05" data-s="z"><b data-out="z"></b></label>',
        draw: flowDraw }) },

    { tag: 'AI 연결', title: '밀도를 바꾸는 배율',
      html: `<p>앞 카드의 그림에서 ${c(COL.tan, '$z$ 의 작은 구간')}이 $f(z) = e^z$ 를 지나면 ${c(COL.df, '$x$ 의 구간')}으로 늘어납니다. 그 안에 담긴 확률은 그대로인데 구간 폭이 약 $f'(z)$ 배가 되므로, 밀도(확률 ÷ 폭)는 $f'(z)$ 로 나뉩니다.</p>
        <p>역함수 공식으로 쓰면 $$p_X(x) = p_Z\\big(f^{-1}(x)\\big)\\cdot\\big(f^{-1}\\big)'(x) = \\frac{p_Z(z)}{f'(z)}$$ 입니다($f$ 가 증가함수일 때). 역함수의 도함수가 밀도를 바꾸는 배율인 셈입니다. 고차원에서는 이 배율이 야코비안 행렬식으로 바뀌며, 선형대수와 다변수 미적분 단원에서 다시 만납니다.</p>` },
  ],
  extras: [
    { kind: 'rigor', title: '역함수 정리 (1변수)',
      html: `<p><b>정리.</b> $f$가 구간에서 연속이고 순증가(또는 순감소)이며, $a$에서 미분가능하고 $f'(a) \\ne 0$ 이면, $f^{-1}$ 은 $b = f(a)$ 에서 미분가능하고 $(f^{-1})'(b) = \\frac{1}{f'(a)}$.</p>
        <p><b>증명 개요.</b> $y \\to b$ 일 때 $x = f^{-1}(y)$ 라 하면, 연속 단조함수의 역함수도 연속이므로 $x \\to a$, 그리고 $y \\ne b \\Rightarrow x \\ne a$. 따라서 $$\\frac{f^{-1}(y) - f^{-1}(b)}{y - b} = \\frac{x - a}{f(x) - f(a)} = \\frac{1}{\\frac{f(x) - f(a)}{x - a}} \\to \\frac{1}{f'(a)}.$$ ∎</p>
        <p><b>공식만 빠르게.</b> $f^{-1}$ 이 미분가능하다는 것을 알면 $f(f^{-1}(x)) = x$ 를 연쇄법칙으로 미분해 $f'(f^{-1}(x))\\cdot(f^{-1})'(x) = 1$ 을 얻습니다. 미분가능성 자체는 위 증명이 보장합니다.</p>` },
  ],
  practice: { count: 7, generators },
};
