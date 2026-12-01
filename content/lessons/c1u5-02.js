// C1-U5 함수 분석 · 레슨 2: 오목·볼록과 변곡점 (AI★)
// 카드형(2026-12-01). 왜 필요한가 → 숫자로 먼저(기울기의 변화) → 직접 해 보기 → 일반화(볼록, 접선의 위치) → 유도 → 변곡점 → 2계 판정법 → 흔한 오해 → 풀이 예제 → AI 연결(볼록성과 학습).
// 용어: 아래로 볼록 = convex(∪), 위로 볼록 = concave(∩). 본문에서는 이 두 말만 쓴다.
// 범위: 학습률의 상한(η < 2/f″)은 c1u5-05에서 유도한다. 여기서는 예고만 한다.
import { createGraph, COL, fmt, dfdx } from '../../js/viz/graph.js';
import { P as PAL } from '../../js/viz/palette.js';
import { randInt, pick, shuffle } from '../../js/practice/engine.js';
import { terms } from '../../js/core/term.js';

const term = terms();
const c = (col, s) => `<span style="color:${col}">${s}</span>`; // 그림 속 색과 같은 색으로 글자 칠하기
const sgn = (b) => (b < 0 ? `- ${-b}` : `+ ${b}`);
const fac = c => (c ? `(x ${sgn(-c)})` : 'x'); // (x - c), c = 0 이면 x
const mono = (c, v) => (c ? `${c < 0 ? '-' : '+'} ${Math.abs(c) === 1 ? '' : Math.abs(c)}${v}` : ''); // ±1 계수는 숫자 생략
const co = k => (k === 1 ? '' : k === -1 ? '-' : k);
const d2 = (f, x, h = 1e-3) => (f(x + h) - 2 * f(x) + f(x - h)) / (h * h);
const UP = COL.ddf, DOWN = COL.sec; // 아래로 볼록 = 녹색, 위로 볼록 = 보라 (역할 색)
const UPS = PAL.greenSoft, DOWNS = PAL.violetSoft;

// ---------- 직접 해 보기: 볼록성 색칠 ----------
const FUNCS = {
  cubic: { name: '삼차: (x³ − 3x)/2', f: x => (x ** 3 - 3 * x) / 2, infl: [0], x: [-2.6, 2.6], y: [-3, 3] },
  quartic: { name: '사차: x⁴/12 − x²/2', f: x => x ** 4 / 12 - x * x / 2, infl: [-1, 1], x: [-3.4, 3.4], y: [-1.6, 3.1] },
  sin: { name: 'sin x', f: Math.sin, infl: [0, Math.PI, -Math.PI], x: [-4.5, 4.5], y: [-2, 2] },
  x4: { name: 'x⁴ (f″(0) = 0 이지만 변곡점 아님)', f: x => x ** 4 / 4, infl: [], x: [-2.2, 2.2], y: [-0.6, 2.4] },
};
function concDraw(g, s) {
  const F = FUNCS[s.which], [x0, x1] = g.X, n = 90;
  for (let i = 0; i < n; i++) {
    const a = x0 + (x1 - x0) * i / n, b = x0 + (x1 - x0) * (i + 1) / n, k = d2(F.f, (a + b) / 2);
    g.fn(F.f, Math.abs(k) < 1e-6 ? COL.f : k > 0 ? UP : DOWN, 3, null, a, b);
  }
  for (const x of F.infl) { g.dot(x, F.f(x), COL.tan, 6, true); g.text(x, F.f(x), '변곡점', COL.tan, 12); }
  const x = s.points.p.x, m = dfdx(F.f, x), k = d2(F.f, x);
  g.line(x, F.f(x), m, COL.tan, 1.8);
  if (s.showDD) g.fn(t => d2(F.f, t), COL.df, 1.8, [6, 4]);
  const kind = Math.abs(k) < 0.01 ? 'f″ ≈ 0' : k > 0 ? `${c(UP, '<b>아래로 볼록</b>')}: ${c(COL.tan, '접선')}이 곡선 <b>아래</b>, 기울기가 커지는 중` : `${c(DOWN, '<b>위로 볼록</b>')}: ${c(COL.tan, '접선')}이 곡선 <b>위</b>, 기울기가 작아지는 중`;
  return `x = ${fmt(x, 2)} · f′(x) = ${fmt(m, 3)} · f″(x) = ${fmt(k, 3)}<br>${kind}`;
}

// ---------- 왜 필요한가: 똑같이 증가하는 두 곡선 ----------
const acc = x => x * x, dec = x => 4 * x - x * x;
function twoDraw(g, s) {
  const x = s.xx;
  g.fn(acc, UP, 2.5, null, 0, 2); g.fn(dec, DOWN, 2.5, null, 0, 2);
  g.tangent(acc, x, UP, 1.2); g.tangent(dec, x, DOWN, 1.2);
  g.dot(x, acc(x), UP, 5); g.dot(x, dec(x), DOWN, 5);
  return `$x = ${fmt(x, 2)}$<br>${c(UP, `$y = x^2$ 의 기울기 $${fmt(2 * x, 2)}$`)} (점점 커짐)<br>${c(DOWN, `$y = 4x - x^2$ 의 기울기 $${fmt(4 - 2 * x, 2)}$`)} (점점 작아짐)`;
}

// ---------- 숫자로 먼저: x³ 의 기울기 표 ----------
const XS = [-2, -1, 0, 1, 2], d1 = x => 3 * x * x;
const numTable = `<table class="numtab">
  <tr><th>$x$</th>${XS.map(x => `<td>${x}</td>`).join('')}</tr>
  <tr><th>기울기 $f'(x) = 3x^2$</th>${XS.map(x => `<td>${d1(x)}</td>`).join('')}</tr>
  <tr><th>다음 칸까지 기울기 변화</th>${XS.map((x, i) => `<td>${i < XS.length - 1 ? (d => (d > 0 ? c(UP, '+' + d) : c(DOWN, '−' + -d)))(d1(XS[i + 1]) - d1(x)) : ''}</td>`).join('')}</tr>
  <tr><th>$f''(x) = 6x$</th>${XS.map(x => `<td>${6 * x}</td>`).join('')}</tr></table>`;

// ---------- 접선과 곡선 사이 ----------
const cubic2 = FUNCS.cubic.f;
function tanDraw(g, s) {
  const a = s.points.p.x, fa = cubic2(a), m = dfdx(cubic2, a), t = x => fa + m * (x - a);
  const lo = Math.max(g.X[0], a - 1.4), hi = Math.min(g.X[1], a + 1.4);
  g.fillBetween(x => Math.max(cubic2(x), t(x)), t, lo, hi, UPS);
  g.fillBetween(x => Math.min(cubic2(x), t(x)), t, lo, hi, DOWNS);
  g.fn(cubic2, COL.f, 2.5);
  g.line(a, fa, m, COL.tan, 2);
  const k = 3 * a;
  return `f″(${fmt(a, 2)}) = ${fmt(k, 2)}<br>${c(UP, '녹색 영역')}: 곡선이 접선 위 · ${c(DOWN, '보라 영역')}: 곡선이 접선 아래<br>
    <span class="muted">$x = 0$ 에 놓으면 곡선이 ${c(COL.tan, '접선')}을 뚫고 지나갑니다.</span>`;
}

// ---------- 변곡점 = 기울기의 극값 ----------
function slopeDraw(g) {
  const f = cubic2, df = x => 1.5 * (x * x - 1);
  g.fn(f, COL.f, 2.5); g.fn(df, COL.df, 2, [6, 4]);
  g.dot(0, 0, COL.tan, 6, true); g.text(0, 0, '변곡점', COL.tan, 12);
  g.dot(0, -1.5, COL.df, 6); g.text(0, -1.5, 'f′ 의 극소', COL.df, 12);
  g.vline(0, COL.axis, 1);
  return `${c(COL.f, '<b>곡선</b> $f(x) = \\frac{x^3 - 3x}{2}$')} · ${c(COL.df, '점선: $f\'(x) = \\frac32(x^2 - 1)$')}<br>변곡점 $x = 0$ 에서 기울기 $f'$ 이 가장 작습니다(가장 가파른 내리막).`;
}

// ---------- 2계 판정 불가: f″(0) = 0 인 세 함수 ----------
const FLAT = {
  x4: { name: 'x⁴', res: '극소', f: x => x ** 4 },
  nx4: { name: '−x⁴', res: '극대', f: x => -(x ** 4) },
  x3: { name: 'x³', res: '극값 아님', f: x => x ** 3 },
};

// ---------- AI 연결 ----------
const logi = w => Math.log(1 + Math.exp(w)) - 0.7 * w; // 볼록 손실 (로지스틱 회귀 1차원)
const wstar = Math.log(0.7 / 0.3);
const sym = w => (w * w - 1) ** 2; // y = w·w·x 꼴 "두 층 모델"의 손실: w 와 −w 가 같은 손실

const WHY = [ // "왜?" 개념 문제
  ['$f\'\' > 0$ 인 구간에서 그래프가 아래로 볼록한 이유는?',
    '$f\'\'$ 은 기울기 $f\'$ 의 변화율이므로, $f\'\' > 0$ 이면 기울기가 점점 커져 곡선이 위로 휘어 오르기 때문',
    ['$f\'\' > 0$ 이면 함숫값이 양수이기 때문', '$f\'\' > 0$ 이면 함수가 증가하기 때문', '$f\'\' > 0$ 이면 기울기가 0이기 때문'],
    '$f\'\'$ 은 "기울기의 기울기"입니다. 양수면 왼쪽에서 오른쪽으로 갈수록 접선이 점점 가팔라지고(또는 덜 내려가고), 그래서 곡선이 ∪ 모양으로 휩니다. 함수가 증가하는지는 $f\'$ 의 부호가 정합니다.'],
  ['$f\'\'(c) = 0$ 인데도 $c$ 가 변곡점이 아닐 수 있는 이유는?',
    '변곡점은 $f\'\'$ 의 부호가 바뀌는 점인데, $f\'\'$ 이 0을 찍고 같은 부호로 돌아갈 수 있기 때문 (예: $x^4$)',
    ['$f\'\'(c) = 0$ 이면 언제나 극값이기 때문', '$f\'\'(c) = 0$ 이면 $f$ 가 그 점에서 정의되지 않기 때문', '변곡점에서는 $f\'(c) = 0$ 이어야 하기 때문'],
    '$x^4$ 은 $f\'\'(x) = 12x^2 \\ge 0$ 이라 $x = 0$ 양쪽 모두 아래로 볼록입니다. 휘는 방향이 바뀌지 않으므로 변곡점이 아닙니다.'],
  ['$f\'(c) = 0$, $f\'\'(c) > 0$ 이면 $c$ 가 극소인 이유를 그림으로 설명하면?',
    '아래로 볼록한 곳에서는 접선이 곡선 아래에 있는데, $c$ 의 접선은 수평선이므로 근처의 곡선이 모두 그 수평선 위에 있기 때문',
    ['$f\'\'(c) > 0$ 이면 $f(c) > 0$ 이기 때문', '$f\'(c) = 0$ 이면 언제나 극소이기 때문', '$f\'\'$ 이 양수면 $f$ 가 증가하기 때문'],
    '접선 $y = f(c)$ 가 곡선 아래에 있다는 말은 근처의 $x$ 에서 $f(x) \\ge f(c)$ 라는 뜻이고, 이것이 바로 극소의 정의입니다.'],
  ['손실 함수가 아래로 볼록(convex)하면 경사하강법이 찾은 "기울기 0인 점"을 믿을 수 있는 이유는?',
    '볼록 함수에서는 모든 접선이 그래프 아래에 있어, 기울기 0인 점의 수평 접선 아래로 내려가는 곳이 없기 때문',
    ['볼록 함수에는 임계점이 없기 때문', '볼록 함수의 기울기는 언제나 양수이기 때문', '볼록 함수는 학습률과 상관없이 한 걸음에 수렴하기 때문'],
    '접선 부등식 $f(x) \\ge f(c) + f\'(c)(x - c)$ 에 $f\'(c) = 0$ 을 넣으면 모든 $x$ 에 대해 $f(x) \\ge f(c)$ 입니다. 극소가 곧 최소가 됩니다.'],
];

const generators = [
  rng => { // 삼차함수의 변곡점
    const a = pick(rng, [1, -1, 2]), k = randInt(rng, -3, 3), c = randInt(rng, -5, 5), d = randInt(rng, -5, 5), b = -3 * a * k;
    return {
      kind: 'numeric', answer: k, expected: String(k),
      prompt: `$f(x) = ${co(a)}x^3 ${mono(b, 'x^2')} ${mono(c, 'x')} ${d ? sgn(d) : ''}$ 의 변곡점의 $x$ 좌표는?`,
      hints: ['변곡점은 $f\'\'$ 의 부호가 바뀌는 곳입니다.', `$f''(x) = ${6 * a}x ${b ? sgn(2 * b) : ''}$`],
      solution: `$f''(x) = ${6 * a}x ${b ? sgn(2 * b) : ''} = 0 \\Rightarrow x = ${k}$. 일차식이라 그 앞뒤로 부호가 바뀝니다.`,
    };
  },
  rng => { // 2계 도함수 판정
    const k = randInt(rng, 1, 3), type = randInt(rng, 0, 2), e = randInt(rng, -4, 4);
    let tex, c, why;
    if (type < 2) { c = type === 0 ? -k : k; tex = `x^3 - ${3 * k * k}x`; why = `$f'(${c}) = 0$, $f''(${c}) = 6\\cdot(${c}) = ${6 * c}$ ${c < 0 ? '< 0 → 위로 볼록 → 극대' : '> 0 → 아래로 볼록 → 극소'}`; }
    else { c = e; tex = `${fac(c)}^4`; why = `$f'(${c}) = f''(${c}) = 0$ 이라 2계 판정법으로는 알 수 없습니다. (실제로는 극소지만, $${fac(c)}^3$ 처럼 극값이 아닌 경우도 $f'' = 0$ 입니다.)`; }
    const choices = ['극대', '극소', '2계 도함수 판정법으로는 판정할 수 없다'];
    return {
      kind: 'choice', choices, answer: String(type), expected: String(type),
      prompt: `$f(x) = ${tex}$ 는 임계점 $x = ${c}$ 에서 $f''(${c})$ 의 부호로 판정하면?`,
      hints: ['$f\'(c) = 0$ 일 때 $f\'\'(c) < 0$ 이면 극대, $f\'\'(c) > 0$ 이면 극소, $f\'\'(c) = 0$ 이면 판정 불가.'],
      solution: why,
    };
  },
  rng => { // f''(x0)
    const a = pick(rng, [1, -1, 2]), b = randInt(rng, -3, 3), c = randInt(rng, -4, 4), x0 = randInt(rng, -2, 2);
    const v = 12 * a * x0 * x0 + 6 * b * x0 + 2 * c;
    return {
      kind: 'numeric', answer: v, expected: String(v),
      prompt: `$f(x) = ${co(a)}x^4 ${mono(b, 'x^3')} ${mono(c, 'x^2')} + 7x$ 에 대해 $f''(${x0})$ 은?`,
      hints: ['두 번 미분합니다.', `$f''(x) = ${12 * a}x^2 ${b ? sgn(6 * b) + 'x' : ''} ${c ? sgn(2 * c) : ''}$`],
      solution: `$f''(${x0}) = ${12 * a}(${x0})^2 + (${6 * b})(${x0}) + (${2 * c}) = ${v}$. ${v > 0 ? '양수이므로 그 근처는 아래로 볼록' : v < 0 ? '음수이므로 그 근처는 위로 볼록' : ''}`,
    };
  },
  rng => { // 구간의 볼록성
    const a = pick(rng, [1, -1]), k = randInt(rng, -3, 3), side = randInt(rng, 0, 1), b = -3 * a * k;
    const pos = (side === 1) === (a > 0); // f'' = 6a(x - k): 오른쪽이고 a>0 이면 양수
    const ans = pos ? 0 : 1;
    const choices = ['아래로 볼록 (f″ > 0)', '위로 볼록 (f″ < 0)'];
    return {
      kind: 'choice', choices, answer: String(ans), expected: String(ans),
      prompt: `$f(x) = ${co(a)}x^3 ${mono(b, 'x^2')}$ 의 그래프는 구간 $${side ? `(${k}, \\infty)` : `(-\\infty, ${k})`}$ 에서?`,
      hints: [`$f''(x) = ${6 * a}x ${b ? sgn(2 * b) : ''} = ${6 * a}${fac(k)}$`],
      solution: `이 구간에서 $f'' = ${6 * a}${fac(k)}$ 은 ${pos ? '양수' : '음수'}이므로 ${choices[ans]} 입니다.`,
    };
  },
  rng => { // 그림 조작: 변곡점
    const k = randInt(rng, -2, 2), c = pick(rng, [-3, -2, 2, 3]);
    const f = x => (x - k) ** 3 / 2 + c * (x - k) / 2, X = [k - 2.5, k + 2.5];
    let lo = Infinity, hi = -Infinity; for (let i = 0; i <= 100; i++) { const y = f(X[0] + 5 * i / 100); lo = Math.min(lo, y); hi = Math.max(hi, y); }
    const pad = (hi - lo) * 0.1;
    return {
      kind: 'manipulate',
      prompt: `곡선 위의 점을 끌어 <b>변곡점</b>(굽은 방향이 바뀌는 점)에 놓으세요. (이번에는 볼록성 색칠 없이 찾아보세요.)`,
      mount: el => createGraph(el, { width: 380, height: 280, x: X, y: [lo - pad, hi + pad],
        points: [{ id: 'p', x: k + 1.6, color: COL.ink, draggable: true, on: f, snap: 0.05 }],
        draw: (g, s) => { g.fn(f, COL.f, 2.5); g.tangent(f, s.points.p.x, COL.tan, 1.5); return `x = ${fmt(s.points.p.x, 2)} · 접선 기울기 = ${fmt(dfdx(f, s.points.p.x), 2)}`; } }),
      check: api => Math.abs(api.get().p - k) < 0.06,
      expected: { get: () => ({ p: k }) },
      hints: ['점을 움직이며 접선 기울기를 보세요. 변곡점에서 기울기는 가장 크거나 가장 작아집니다.', '곡선이 접선을 "뚫고 지나가는" 점입니다.'],
      solution: `$f''(x) = 3${fac(k)}$ 의 부호가 $x = ${k}$ 에서 바뀌므로 변곡점은 $x = ${k}$ 입니다.`,
    };
  },
  rng => { // 여러 단계: 변곡점의 y 좌표
    const k = randInt(rng, -2, 2), cc = randInt(rng, -6, 6), d = randInt(rng, -5, 5);
    const f = x => x ** 3 - 3 * k * x * x + cc * x + d, ans = f(k);
    return {
      kind: 'numeric', answer: ans, tol: 1e-6, expected: String(ans),
      prompt: `$f(x) = x^3 ${mono(-3 * k, 'x^2')} ${mono(cc, 'x')} ${d ? sgn(d) : ''}$ 의 변곡점의 <b>$y$ 좌표</b>를 구하세요.`,
      hints: [
        `1단계: 두 번 미분합니다. $f'(x) = 3x^2 ${mono(-6 * k, 'x')} ${cc ? sgn(cc) : ''}$, $f''(x) = 6x ${k ? sgn(-6 * k) : ''}$`,
        `2단계: $f''(x) = 0$ 에서 $x = ${k}$. $f''$ 은 일차식이라 여기서 부호가 $-$ 에서 $+$ 로 바뀌므로 진짜 변곡점입니다.`,
        `3단계: 원래 함수 $f$ 에 $x = ${k}$ 를 넣습니다($f''$ 이 아니라 $f$ 에 넣어야 합니다).`,
      ],
      solution: `$f''(x) = 6${fac(k)}$ 이므로 변곡점의 $x = ${k}$, $y = f(${k}) = ${ans}$. 변곡점은 $(${k}, ${ans})$ 입니다.`,
    };
  },
  rng => { // "왜?" 개념 문제
    const [prompt, right, wrongs, why] = pick(rng, WHY);
    const choices = shuffle(rng, [right, ...wrongs]);
    const k = String(choices.indexOf(right));
    return { kind: 'choice', choices, answer: k, expected: k, prompt, hints: ['$f\'\'$ 은 "기울기가 어떻게 변하는지"를 말해 준다는 것을 떠올리세요.'], solution: why };
  },
];

export default {
  id: 'c1u5-02',
  title: '오목·볼록과 변곡점',
  skill: 'c1u5.concavity',
  cards: [
    { tag: '생각해 보기', title: 'S자 도로의 한가운데',
      html: `<p>운전대를 왼쪽으로 꺾었다가 오른쪽으로 꺾어야 하는 S자 도로를 떠올려 보세요. 왼쪽으로 꺾은 상태에서 오른쪽으로 꺾은 상태로 넘어가는 동안, 어느 한 순간에는 운전대가 정확히 가운데에 있습니다.</p>
        <p>함수의 그래프도 이렇게 휘는 방향을 바꿉니다. 그 "가운데 순간"은 그래프의 어디이고, 식으로는 무엇으로 알아볼 수 있을까요? 이번 레슨에서는 도함수를 한 번 더 미분한 $f''$ 이 이 질문에 답합니다.</p>` },

    { tag: '왜 필요한가', title: '똑같이 올라가도 모양은 다르다',
      html: `<p>아래 두 곡선은 둘 다 $(0, 0)$ 에서 $(2, 4)$ 까지 계속 올라가서, 레슨 1의 $f'$ 의 부호만으로는 구별되지 않습니다.</p>
        <p>그러나 ${c(UP, '$y = x^2$')} 는 갈수록 가팔라지는 가속형, ${c(DOWN, '$y = 4x - x^2$')} 는 갈수록 완만해지는 감속형입니다. 점을 끌어 두 접선의 기울기 변화를 보세요.</p>`,
      mount: el => createGraph(el, { x: [-0.3, 2.3], y: [-0.5, 4.6], width: 460, height: 300, state: { xx: 0.5 },
        controls: '<label class="row">x <input type="range" min="0" max="2" step="0.01" data-s="xx"><b data-out="xx"></b></label>',
        draw: twoDraw }) },

    { tag: '왜 필요한가', title: '늘어나는 것과 점점 빨리 늘어나는 것',
      html: `<p>앞 카드의 두 곡선은 $f'$ 의 부호가 같아도 휘는 모양이 반대였습니다. 한쪽은 기울기가 점점 커지고, 다른 쪽은 점점 작아졌습니다.</p>
        <p>매출이 "늘고 있다"는 것과 "늘어나는 속도까지 빨라지고 있다"는 것은 다른 정보입니다. 그 차이를 잡는 것이 이번 레슨입니다.</p>` },

    { tag: '숫자로 먼저', title: '기울기가 어떻게 변하는지 세어 보기',
      html: `<p>$f(x) = x^3$ 의 기울기 $f'(x) = 3x^2$ 을 정수 점에서 계산하고, 옆 칸으로 갈 때 기울기가 얼마나 변하는지 적었습니다.</p>
        ${numTable}
        <p>$x = 0$ 의 왼쪽에서는 기울기가 12, 3, 0 으로 ${c(DOWN, '줄어들고')}, 오른쪽에서는 0, 3, 12 로 ${c(UP, '커집니다')}. 기울기가 줄어드는 쪽은 ∩ 모양, 커지는 쪽은 ∪ 모양으로 휩니다. 바꿔 말해 $x = 0$ 에서 휘는 방향이 바뀝니다. 마지막 줄 $f''(x) = 6x$ 의 부호가 정확히 같은 이야기를 합니다.</p>` },

    { tag: '숫자로 먼저', title: '기울기의 기울기',
      html: `<p>$f'$ 도 하나의 함수이므로 다시 미분할 수 있습니다. 이것을 ${term('이계도함수', 'second derivative')} $f''$ 이라고 합니다. $f'$ 이 "높이가 얼마나 빨리 변하나"라면 $f''$ 은 "<b>기울기</b>가 얼마나 빨리 변하나"입니다.</p>
        <p>직선 운동에서 위치의 도함수가 속도, 속도의 도함수가 가속도였던 것과 같습니다. 그래프로는 $f''$ 이 양수면 오른쪽으로 갈수록 접선이 점점 가팔라지고(또는 덜 내려가고), 음수면 점점 눕습니다(또는 더 가파르게 내려갑니다).</p>`,
      check: { kind: 'numeric', answer: 12, expected: '12',
        prompt: '$f(x) = x^3$ 에 대해 $f\'\'(2)$ 는?',
        hint: '$f\'(x) = 3x^2$ 을 한 번 더 미분하세요.',
        why: '$f\'\'(x) = 6x$ 이므로 $f\'\'(2) = 12$. 양수이므로 $x = 2$ 근처에서는 기울기가 커지는 중입니다. 표에서도 기울기가 $x = 1$ 의 3에서 $x = 2$ 의 12로 커졌습니다.' } },

    { tag: '직접 해 보기', title: '휘는 방향을 색으로',
      html: `<p>곡선은 $f'' > 0$ 인 곳이 ${c(UP, '녹색')}, $f'' \\lt 0$ 인 곳이 ${c(DOWN, '보라')}입니다. 점을 끌며 ${c(COL.tan, '접선')}이 곡선의 위에 있는지 아래에 있는지, 접선의 기울기가 커지는지 작아지는지 보세요.</p>
        <p>함수를 바꿔 가며 ${c(COL.tan, '변곡점 표시')}에서 무슨 일이 생기는지도 확인하세요. $x^4$ 는 특별히 살펴볼 만합니다.</p>`,
      mount: el => createGraph(el, { state: { which: 'cubic', showDD: false },
        points: [{ id: 'p', x: -1.5, color: COL.ink, draggable: true, on: (x, s) => FUNCS[s.which].f(x) }],
        controls: `<label class="row">함수 <select data-s="which">${Object.entries(FUNCS).map(([k, F]) => `<option value="${k}">${F.name}</option>`).join('')}</select></label>
          <label class="row"><input type="checkbox" data-s="showDD"> ${c(COL.df, '이계도함수 f″(x) 그래프')}</label>`,
        view: s => { if (s.which !== s.last) { if (s.last) s.points.p.x = FUNCS[s.which].x[0] * 0.6; s.last = s.which; } return { x: FUNCS[s.which].x, y: FUNCS[s.which].y }; },
        draw: concDraw }) },

    { tag: '일반화', title: '아래로 볼록, 위로 볼록',
      html: `<p>휘는 방향에 이름을 붙입니다. 구간에서 기울기 $f'$ 이 증가하면 그래프는 ∪ 모양으로 휘고, 이것을 ${term('아래로 볼록', 'convex')}이라고 합니다. $f'$ 이 감소하면 ∩ 모양이고 ${term('위로 볼록', 'concave')}이라고 합니다.</p>
        <p class="big-idea">$f'' > 0 \\Rightarrow$ 아래로 볼록(∪) &nbsp;&nbsp; $f'' \\lt 0 \\Rightarrow$ 위로 볼록(∩)</p>
        <p>제목의 "오목·볼록"은 이 두 모양을 함께 부르는 말입니다. 교과서마다 "위로 오목" 같은 표현을 섞어 쓰는데, 이 사이트에서는 헷갈리지 않도록 <b>아래로 볼록 / 위로 볼록</b> 두 가지만 씁니다. 머신러닝에서 말하는 convex 함수가 아래로 볼록입니다.</p>`,
      steps: [
        '<b>왜 $f\'\'$ 인가.</b> $f\'\'$ 은 $f\'$ 의 도함수입니다. 레슨 1의 증가 판정을 $f$ 대신 $f\'$ 에 적용하면, $f\'\' > 0$ 인 구간에서 $f\'$ 이 증가합니다.',
        '<b>기울기가 증가하면.</b> 왼쪽에서 오른쪽으로 갈수록 접선이 점점 위를 향합니다. 내려가던 곡선은 덜 내려가고, 올라가던 곡선은 더 가파르게 올라갑니다. 그 결과가 ∪ 모양입니다.',
        '<b>반대로.</b> $f\'\' \\lt 0$ 이면 $f\'$ 이 감소하고, 접선이 점점 아래를 향해 ∩ 모양이 됩니다.',
      ] },

    { tag: '일반화', title: '접선은 곡선의 어느 쪽에 있나',
      html: `<p>휘는 방향은 접선과 곡선의 위치로도 보입니다. 아래로 볼록한 곳에서는 곡선이 ${c(COL.tan, '접선')} 위에(${c(UP, '녹색 영역')}), 위로 볼록한 곳에서는 접선 아래에 놓입니다(${c(DOWN, '보라 영역')}).</p>
        <p>점 P를 끌어 보세요. P가 $x \\gt 0$ 이면 곡선이 접선을 위에서 감싸고, $x \\lt 0$ 이면 아래에서 받칩니다. $x = 0$ 에서는 곡선이 접선을 뚫고 지나갑니다.</p>`,
      mount: el => createGraph(el, { x: [-2.6, 2.6], y: [-3, 3], width: 460, height: 300,
        points: [{ id: 'p', x: 1.2, color: COL.ink, draggable: true, on: cubic2, label: 'P' }],
        draw: tanDraw }) },

    { tag: '유도', title: '왜 접선이 아래에 있을까',
      html: '<p>"$f\'\' > 0$ 이면 접선이 곡선 아래에 있다"를 레슨 1의 도구만으로 증명합니다. 점 $a$ 에서의 접선을 $T(x) = f(a) + f\'(a)(x - a)$ 라 하고, 곡선과 접선의 높이 차이를 새 함수로 봅니다.</p>',
      steps: [
        '<b>1단계.</b> 차이 함수 $g(x) = f(x) - T(x)$ 를 정의합니다. 이 값이 언제나 0 이상이라는 것을 보이면 됩니다. $x = a$ 에서는 $g(a) = f(a) - f(a) = 0$.',
        '<b>2단계.</b> 미분합니다. $T$ 는 기울기 $f\'(a)$ 인 직선이므로 $g\'(x) = f\'(x) - f\'(a)$.',
        '<b>3단계.</b> $f\'\' > 0$ 이므로 $f\'$ 은 증가합니다. 그래서 $x \\lt a$ 이면 $f\'(x) \\lt f\'(a)$, 즉 $g\'(x) \\lt 0$, $x > a$ 이면 $g\'(x) > 0$.',
        '<b>4단계.</b> $g\'$ 의 부호가 $x = a$ 에서 $- \\to +$ 로 바뀝니다. 레슨 1의 증가·감소 판정으로 $g$ 는 $a$ 의 왼쪽에서 감소하고 오른쪽에서 증가하므로 $a$ 에서 가장 작고, 그 값이 $g(a) = 0$ 입니다. 따라서 $g(x) \\ge 0$, 곧 $f(x) \\ge T(x)$. ∎',
        '<b>의미.</b> 아래로 볼록한 함수에서는 한 점의 접선이 곡선 전체의 "바닥 받침"이 됩니다. 이 부등식이 뒤의 AI 연결에서 핵심 역할을 합니다.',
      ] },

    { tag: '일반화', title: '변곡점: 휘는 방향이 바뀌는 점',
      html: `<p>그래프가 연속이고 그 점을 지나며 볼록성이 바뀌는 점을 ${term('변곡점', 'inflection point')}이라고 합니다. S자 도로에서 운전대가 가운데에 오는 순간입니다.</p>
        <p>찾는 방법은 레슨 1의 극값 찾기와 같은 구조입니다. 먼저 $f''(x) = 0$ 이거나 $f''$ 이 존재하지 않는 점을 <b>후보</b>로 모으고, 그 앞뒤에서 $f''$ 의 <b>부호가 실제로 바뀌는지</b> 확인합니다. 후보 명단과 부호 심사, 두 단계입니다.</p>`,
      check: { kind: 'choice', answer: 1, expected: '1',
        choices: ['변곡점이다', '변곡점이 아니다', '이 정보로는 알 수 없다'],
        prompt: '$f(x) = x^4$ 는 $f\'\'(0) = 0$ 입니다. $x = 0$ 은 변곡점일까요?',
        hint: '$f\'\'(x) = 12x^2$ 의 부호를 $x = -0.1$ 과 $x = 0.1$ 에서 각각 보세요.',
        why: '$f\'\'(x) = 12x^2$ 은 $x = 0$ 양쪽에서 모두 양수입니다. 휘는 방향이 바뀌지 않으므로 변곡점이 아닙니다. $f\'\' = 0$ 은 후보 자격일 뿐입니다.' } },

    { tag: '일반화', title: '변곡점은 기울기의 극값',
      html: `<p>변곡점을 다른 눈으로 볼 수도 있습니다. 변곡점에서 $f''$ 의 부호가 바뀐다는 것은 $f'$ 의 증가·감소가 바뀐다는 뜻입니다. 레슨 1의 말로 하면 <b>변곡점은 $f'$ 의 극값</b>입니다.</p>
        <p>위 그림에서 ${c(COL.df, '점선 $f\'$')} 은 $x = 0$ 에서 가장 작습니다. 곡선이 가장 가파르게 내려가는 순간이 바로 변곡점입니다. 감염자 수 곡선에서 "증가 속도가 정점을 찍은 날"이 변곡점이라고 말하는 이유가 이것입니다.</p>`,
      mount: el => createGraph(el, { x: [-2.4, 2.4], y: [-2.5, 3], width: 460, height: 280, draw: slopeDraw }) },

    { tag: '일반화', title: '2계 도함수 판정법',
      html: `<p>임계점에서 극대인지 극소인지 판정할 때, 부호표 대신 $f''$ 한 번의 계산으로 끝낼 수 있습니다. 이것이 ${term('2계 도함수 판정법', 'second derivative test')}입니다.</p>
        <p class="big-idea">$f'(c) = 0$ 이고 $f''(c) > 0 \\Rightarrow$ 극소, &nbsp; $f''(c) \\lt 0 \\Rightarrow$ 극대</p>`,
      steps: [
        '<b>그림으로.</b> $f\'(c) = 0$ 이면 $c$ 의 접선은 수평선 $y = f(c)$ 입니다.',
        '<b>$f\'\'(c) > 0$ 이면</b> $c$ 근처는 아래로 볼록이고, 앞 카드의 유도에 따라 곡선은 접선 위에 있습니다. 수평 접선 위에 있으므로 $f(x) \\ge f(c)$: 컵의 바닥, 극소입니다.',
        '<b>$f\'\'(c) \\lt 0$ 이면</b> 곡선이 수평 접선 아래에 있으므로 모자의 꼭대기, 극대입니다.',
        '<b>장점과 한계.</b> 부호표를 그릴 필요 없이 한 점의 값만 계산하면 됩니다. 대신 $f\'\'(c) = 0$ 이면 아무 결론도 주지 않습니다. 다음 카드에서 그 경우를 봅니다.',
      ],
      check: { kind: 'numeric', answer: -16, expected: '-16',
        prompt: '$f(x) = x^3 - 12x$ 의 임계점 $x = 2$ 에서 $f\'\'(2)$ 의 부호로 극대·극소를 판정하고, 그 점의 함숫값(극값)을 구하세요.',
        hint: '$f\'\'(x) = 6x$ 이므로 $f\'\'(2) = 12 > 0$. 극소입니다. 이제 $f(2)$ 를 계산하세요.',
        why: '$f\'(x) = 3x^2 - 12$, $f\'(2) = 0$. $f\'\'(2) = 12 > 0$ 이라 아래로 볼록, 극소입니다. 극솟값 $f(2) = 8 - 24 = -16$.' } },

    { tag: '일반화', title: 'f″(c) = 0 이면 판정할 수 없다',
      html: `<p>$x^4$, $-x^4$, $x^3$ 은 셋 다 $x = 0$ 에서 $f' = 0$, $f'' = 0$ 입니다. 2계 판정법에 넣을 정보가 완전히 같습니다. 그런데 결과는 극소, 극대, 극값 아님으로 셋 다 다릅니다. 골라서 확인해 보세요.</p>
        <p>그래서 $f''(c) = 0$ 이면 2계 판정법은 "모른다"고 답할 수밖에 없고, 레슨 1의 1계 판정법(부호표)으로 돌아가야 합니다.</p>`,
      mount: el => createGraph(el, { x: [-1.6, 1.6], y: [-1.6, 1.6], width: 420, height: 260, state: { which: 'x4' },
        controls: `<label class="row">함수 <select data-s="which">${Object.entries(FLAT).map(([k, F]) => `<option value="${k}">${F.name}</option>`).join('')}</select></label>`,
        draw: (g, s) => { g.fn(FLAT[s.which].f, COL.f, 2.5); g.line(0, 0, 0, COL.tan, 1.5, [6, 4]); g.dot(0, 0, COL.sec, 6, true);
          return `$x = 0$: $f' = 0$, $f'' = 0$ · 실제로는 <b>${c(COL.sec, FLAT[s.which].res)}</b>`; } }) },

    { tag: '흔한 오해', title: '변곡점에 대한 오해',
      html: `<div class="note warn"><b>오해 1. "$f''(c) = 0$ 이면 변곡점이다"</b>
          $x^4$ 의 $x = 0$ 처럼 $f''$ 이 0을 찍고 같은 부호로 돌아가면 변곡점이 아닙니다. 부호가 바뀌어야 합니다.</div>
        <div class="note warn"><b>오해 2. "변곡점에서는 $f' = 0$ 이다"</b>
          $\\frac{x^3 - 3x}{2}$ 의 변곡점 $x = 0$ 에서 $f'(0) = -1.5$ 입니다. 변곡점에서 0이 되는 것은 $f''$ 이고, $f'$ 은 그 점에서 극값을 가질 뿐 0일 필요는 없습니다. $x^3$ 처럼 둘 다 0인 경우는 특별한 경우입니다.</div>` },

    { tag: '흔한 오해', title: '볼록성과 증가에 대한 오해',
      html: `<div class="note warn"><b>오해 3. "아래로 볼록하면 증가한다"</b>
          $x^2$ 은 어디서나 아래로 볼록이지만 $x \\lt 0$ 에서는 감소합니다. 증가·감소는 $f'$ 의 부호, 볼록성은 $f''$ 의 부호로, 서로 다른 정보입니다. 네 조합(증가하며 아래로 볼록, 증가하며 위로 볼록, …)이 모두 가능합니다.</div>
        <div class="note warn"><b>오해 4. "볼록·오목은 이름일 뿐이라 헷갈릴 일이 없다"</b>
          교과서·나라마다 concave, convex, 오목, 볼록의 짝이 달라 실제로 자주 틀립니다. 머신러닝 문헌의 convex는 ∪ 모양(아래로 볼록), concave는 ∩ 모양(위로 볼록)입니다. 헷갈리면 "$x^2$ 이 convex"라는 기준 하나만 기억하세요.</div>` },

    { tag: '풀이 예제', title: '사차함수의 볼록성과 변곡점',
      html: '<p>문제: $f(x) = x^4 - 4x^3$ 의 볼록성과 변곡점을 구하고, 극값도 판정하라.</p>',
      steps: [
        '<b>두 번 미분.</b> $f\'(x) = 4x^3 - 12x^2 = 4x^2(x - 3)$, $f\'\'(x) = 12x^2 - 24x = 12x(x - 2)$.',
        '<b>$f\'\'$ 의 부호표.</b> 후보는 $x = 0, 2$. $x = -1$: $12(-1)(-3) = 36 > 0$. $x = 1$: $12(1)(-1) = -12 \\lt 0$. $x = 3$: $12(3)(1) = 36 > 0$.',
        '<b>볼록성.</b> 아래로 볼록 $(-\\infty, 0)$, $(2, \\infty)$ · 위로 볼록 $(0, 2)$.',
        '<b>변곡점.</b> 부호가 두 후보에서 모두 바뀌므로 둘 다 변곡점입니다. $f(0) = 0$, $f(2) = 16 - 32 = -16$ 이므로 $(0, 0)$, $(2, -16)$.',
        '<b>극값.</b> 임계점 $x = 0, 3$. $f\'\'(3) = 36 > 0$ 이므로 $x = 3$ 은 극소, 극솟값 $f(3) = 81 - 108 = -27$. $x = 0$ 은 $f\'\'(0) = 0$ 이라 2계 판정이 안 됩니다. 1계 판정으로 보면 $f\' = 4x^2(x - 3)$ 은 $x = 0$ 양쪽에서 모두 음수이므로 극값이 아닙니다. 판정 불가 사례가 실제로 나온 셈입니다.',
      ] },

    { tag: '풀이 예제', title: '종 모양 곡선의 변곡점',
      html: '<p>문제: 정규분포 모양의 곡선 $f(x) = e^{-x^2/2}$ 의 변곡점을 구하라. 확률과 통계, 그리고 AI에서 가장 자주 만나는 곡선입니다.</p>',
      steps: [
        '<b>한 번 미분.</b> 연쇄법칙으로 $f\'(x) = e^{-x^2/2}\\cdot(-x) = -xe^{-x^2/2}$.',
        '<b>두 번 미분.</b> 곱의 법칙으로 $f\'\'(x) = -e^{-x^2/2} + (-x)(-x)e^{-x^2/2} = (x^2 - 1)e^{-x^2/2}$.',
        '<b>부호.</b> $e^{-x^2/2} > 0$ 이므로 $f\'\'$ 의 부호는 $x^2 - 1$ 의 부호입니다. $|x| \\lt 1$ 에서 음수(위로 볼록, 종의 꼭대기), $|x| > 1$ 에서 양수(아래로 볼록, 종의 꼬리).',
        '<b>답.</b> 변곡점은 $x = \\pm 1$, 높이 $e^{-1/2} \\approx 0.6065$. 표준정규분포에서 표준편차 1만큼 떨어진 곳이 바로 변곡점입니다.',
      ] },

    { tag: 'AI 연결', title: '볼록한 손실에서는 극소가 곧 최소',
      html: `<p>모델 학습은 손실 $L(w)$ 를 가장 작게 만드는 $w$ 를 찾는 일이고, 경사하강법은 $L'(w) = 0$ 인 점을 향해 갑니다. 레슨 1에서 본 걱정은 "그 점이 진짜 최소인가?"였습니다. 손실이 <b>아래로 볼록</b>하면 이 걱정이 사라집니다.</p>
        <p>그림은 1차원 로지스틱 회귀 손실 $L(w) = \\ln(1 + e^w) - 0.7w$ 입니다. 점을 어디로 옮겨도 ${c(COL.tan, '접선')}이 곡선 아래에 있습니다.</p>`,
      mount: el => createGraph(el, { x: [-3, 4], y: [0.3, 2.2], width: 460, height: 280,
        points: [{ id: 'p', x: -1.5, color: COL.ink, draggable: true, on: logi }],
        draw: (g, s) => { g.fn(logi, UP, 2.5); const a = s.points.p.x; g.line(a, logi(a), dfdx(logi, a), COL.tan, 1.8);
          g.dot(wstar, logi(wstar), COL.sec, 6, true); g.text(wstar, logi(wstar), '최소', COL.sec, 12);
          return `$L'(${fmt(a, 2)}) = ${fmt(dfdx(logi, a), 3)}$ · ${c(COL.tan, '접선')}은 언제나 곡선 아래<br>최소점 $w^* = \\ln\\frac{0.7}{0.3} \\approx ${fmt(wstar, 4)}$`; } }) },

    { tag: 'AI 연결', title: '볼록하면 왜 극소가 최소인가',
      html: `<p>이유는 유도 카드의 부등식입니다. 아래로 볼록한 함수에서는 어느 점의 접선이든 그래프 전체를 아래에서 받칩니다. $L'(c) = 0$ 이면 그 접선은 수평선 $y = L(c)$ 이므로, 모든 $w$ 에서 $L(w) \\ge L(c)$ 입니다.</p>
        <p>선형 회귀의 평균제곱오차와 로지스틱 회귀의 교차 엔트로피가 이렇게 볼록합니다. 그래서 이 모델들은 시작점과 상관없이 같은 답에 도착하고, 학습 결과를 믿을 수 있습니다.</p>`,
      check: { kind: 'choice', answer: 0, expected: '0',
        choices: ['$c$ 에서 $L$ 이 최솟값을 갖는다', '$c$ 는 극소이지만 최소인지는 알 수 없다', '$c$ 는 극대일 수도 있다'],
        prompt: '손실 $L$ 이 실수 전체에서 아래로 볼록하고 $L\'(c) = 0$ 일 때, 확실히 말할 수 있는 것은?',
        hint: '접선 부등식 $L(w) \\ge L(c) + L\'(c)(w - c)$ 에 $L\'(c) = 0$ 을 넣어 보세요.',
        why: '$L(w) \\ge L(c) + 0\\cdot(w - c) = L(c)$ 가 모든 $w$ 에서 성립하므로 $L(c)$ 는 최솟값입니다. 볼록성이 "동네 최소"를 "전체 최소"로 바꿔 줍니다.' } },

    { tag: 'AI 연결', title: '신경망의 손실은 왜 볼록하지 않을까',
      html: `<p>안타깝게도 신경망의 손실은 볼록하지 않습니다. 가장 단순한 이유는 <b>대칭</b>입니다. 입력에 $w$ 를 두 번 곱하는 작은 "두 층 모델" $y = w\\cdot w\\cdot x$ 로 $y = x$ 를 맞춘다면 손실은 $L(w) = (w^2 - 1)^2$ 이고, $w = 1$ 과 $w = -1$ 이 똑같이 완벽한 답입니다.</p>
        <p>볼록 함수라면 두 점을 잇는 ${c(COL.sec, '현')} 위로 그래프가 올라올 수 없습니다. 그런데 가운데 $w = 0$ 에서 $L(0) = 1$ 로 현보다 높습니다. 실제 신경망에서도 은닉 뉴런 두 개의 역할을 맞바꾸면 손실이 같으므로 최소점이 여러 개 생기고, 그 사이는 더 높아집니다.</p>
`,
      mount: el => createGraph(el, { x: [-1.8, 1.8], y: [-0.3, 2], width: 460, height: 260,
        draw: g => { g.fn(sym, COL.f, 2.5); g.segment(-1, 0, 1, 0, COL.sec, 2.5); g.dot(-1, 0, COL.sec, 6); g.dot(1, 0, COL.sec, 6);
          g.dot(0, 1, COL.df, 6); g.segment(0, 0, 0, 1, COL.df, 1.5, [4, 3]); g.text(0, 1, 'L(0) = 1', COL.df, 12);
          return `${c(COL.sec, '현')}의 가운데 높이는 0인데 ${c(COL.df, '곡선은 1')}: 볼록이 아닙니다.`; } }) },

    { tag: 'AI 연결', title: '볼록하지 않아도 골짜기 바닥은 볼록하다',
      html: `<p>그래서 신경망 학습은 시작점과 학습 과정에 따라 다른 골짜기에 도착합니다.</p>
        <p>그래도 골짜기 바닥 근처에서는 $L'' > 0$ 이라 국소적으로 아래로 볼록하고, 이 ${term('곡률', 'curvature')}(이계도함수)이 얼마나 큰지가 학습률을 얼마나 크게 잡을 수 있는지를 정합니다. 그 관계는 레슨 5에서 직접 유도합니다.</p>` },

    { tag: 'AI 연결', title: '곡률을 쓰면 더 빨리: 뉴턴 방법',
      html: `<p>$f''$ 은 그래프가 얼마나 급하게 휘는지, 즉 곡률의 크기를 알려 줍니다. $f''$ 이 크면 골짜기가 좁고 가파르고, 작으면 넓고 완만합니다.</p>
        <p>곡률을 알면 걸음 크기를 스스로 정할 수 있습니다. 골짜기 바닥 근처를 포물선으로 보면 바닥까지 거리는 기울기 ÷ 곡률이므로 $x \\leftarrow x - \\dfrac{f'(x)}{f''(x)}$ 로 갑니다. 이것이 ${term('뉴턴 방법', "Newton's method")}이고, 진짜 2차 함수라면 한 걸음에 바닥에 도착합니다. 완료 화면의 코드 실습에서 경사하강법과 속도를 비교해 볼 수 있습니다.</p>
        <p>문제는 규모입니다. 가중치가 $n$ 개면 이계도함수를 모은 표(헤세 행렬)는 $n^2$ 칸이라, 수십억 개의 가중치에서는 저장조차 할 수 없습니다. 그래서 실제 학습은 1계 도함수만 쓰는 경사하강법 계열을 쓰고, Adam처럼 기울기의 크기 기록으로 곡률을 대충 흉내 내는 방법이 널리 쓰입니다.</p>` },
  ],
  extras: [
    { kind: 'code', title: '경사하강법 vs 뉴턴 방법',
      html: '<p>1차원 로지스틱 회귀 모양의 볼록 손실 $f(x) = \\log(1 + e^x) - 0.7x$ 의 최솟값($x^* = \\ln\\frac{0.7}{0.3}$)을 두 방법으로 찾습니다.</p>',
      code: `import numpy as np

sig = lambda x: 1 / (1 + np.exp(-x))
df  = lambda x: sig(x) - 0.7               # f'(x)
d2f = lambda x: sig(x) * (1 - sig(x))      # f''(x) > 0 : 아래로 볼록
x_star = np.log(0.7 / 0.3)

x0 = 0.0          # -3.0 으로 바꿔 보세요: 곡률이 거의 0인 곳에서는 뉴턴 걸음이 너무 커져 발산합니다
lr = 2.0
x_gd, x_nt = x0, x0
print(f" k   경사하강(lr={lr}) 오차    뉴턴 오차")
for k in range(8):
    print(f"{k:2d}   {abs(x_gd - x_star):.2e}            {abs(x_nt - x_star):.2e}")
    x_gd = x_gd - lr * df(x_gd)
    x_nt = x_nt - df(x_nt) / d2f(x_nt)` },
    { kind: 'rigor', title: '볼록의 정의와 2계 판정법의 증명',
      html: `<p><b>정의.</b> $f$ 가 구간 $I$ 에서 (아래로) 볼록 $\\iff$ 모든 $x, y \\in I$, $t \\in [0, 1]$ 에 대해 $f(tx + (1 - t)y) \\le tf(x) + (1 - t)f(y)$: 두 점을 잇는 현이 그래프 위에 있다. 이 정의는 미분가능성이 필요 없어서 $|x|$ 같은 함수도 볼록이라고 말할 수 있습니다.</p>
        <p><b>정리.</b> $f''$ 이 존재하면: $f$ 가 $I$ 에서 볼록 $\\iff$ $I$ 에서 $f'' \\ge 0$ $\\iff$ 모든 접선이 그래프 아래에 있다: $f(x) \\ge f(a) + f'(a)(x - a)$.</p>
        <p><b>볼록이면 극소 = 최소.</b> $f'(c) = 0$ 이면 접선 부등식에서 $f(x) \\ge f(c)$ 가 모든 $x$ 에 대해 성립한다. ∎</p>
        <p><b>2계 도함수 판정법.</b> $f'(c) = 0$, $f''(c) > 0$ 이면 $f''(c) = \\lim_{h\\to0}\\frac{f'(c + h)}{h} > 0$ 이므로, 0에 가까운 $h$ 에 대해 $f'(c + h)$ 는 $h$ 와 부호가 같다: $c$ 의 왼쪽에서 $f' \\lt 0$, 오른쪽에서 $f' > 0$. 1계 판정법으로 극소. ∎ (이 증명은 $f''$ 이 $c$ 한 점에서만 존재해도 됩니다.)</p>` },
  ],
  practice: { count: 7, generators },
};
