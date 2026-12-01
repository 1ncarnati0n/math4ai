// C1-U6 적분 · 레슨 4: 부정적분과 기본 공식 (역도함수의 가족 F + C)
// 카드형(2026-12-01): 왜 필요한가(기본정리 2부는 역도함수를 요구) → 숫자로 먼저(기울기가 같은 곡선들) → 유도(F + C 뿐인 이유, 거듭제곱 공식, ln|x|) → 공식표 → 초기조건 → 흔한 오해.
// 범위: 미분 공식을 거꾸로 읽어 얻는 기본 공식과 선형성까지. 합성함수의 적분(치환)은 c1u6-05가 다룬다.
import { createGraph, COL, fmt } from '../../js/viz/graph.js';
import { P as PAL } from '../../js/viz/palette.js';
import { randInt, nonzero, pick, shuffle } from '../../js/practice/engine.js';
import { terms } from '../../js/core/term.js';

const term = terms();
const c = (col, s) => `<span style="color:${col}">${s}</span>`;
const num = s => { const t = String(s).trim(); return t.includes('/') ? t.split('/').reduce((a, b) => +a / +b) : parseFloat(t); };
const near = (v, tol = 1e-6) => s => Math.abs(num(s) - v) <= tol;
const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
const fracStr = (n, d) => { const k = gcd(n, d) * Math.sign(d); return d / k === 1 ? String(n / k) : `${n / k}/${d / k}`; };
const fracTex = (n, d) => { const k = gcd(n, d) * Math.sign(d), N = n / k, D = d / k; return D === 1 ? String(N) : `${N < 0 ? '-' : ''}\\frac{${Math.abs(N)}}{${D}}`; };
const sgnTerm = (cc, s) => (cc === 0 ? '' : `${cc < 0 ? '-' : '+'} ${Math.abs(cc) === 1 && s ? '' : Math.abs(cc)}${s}`);
const dec = (x, d = 6) => String(+x.toFixed(d));
const P = v => (v < 0 ? `(${v})` : String(v));

// 탐험: 도함수 f 와 역도함수 가족 F + C
const FAM = {
  x2: { f: x => x * x, F: x => x ** 3 / 3, ftex: 'x^2', Ftex: '\\tfrac13 x^3' },
  cos: { f: Math.cos, F: Math.sin, ftex: '\\cos x', Ftex: '\\sin x' },
  lin: { f: x => x - 1, F: x => x * x / 2 - x, ftex: 'x - 1', Ftex: '\\tfrac12x^2 - x' },
};

function famDraw(g, s) {
  const Fm = FAM[s.which], x = s.points.x.x;
  for (let k = -3; k <= 3; k++) {
    const on = Math.abs(k - s.C) < 1e-9;
    g.fn(t => Fm.F(t) + k, on ? COL.ddf : PAL.greenSoft, on ? 2.8 : 1.5);
    g.line(x, Fm.F(x) + k, Fm.f(x), on ? COL.tan : PAL.blueSoft, on ? 2 : 1);
  }
  g.fn(Fm.f, COL.f, 2, [6, 4]);
  g.vline(x, COL.sec, 1);
  return `${c(COL.f, `$f(x) = ${Fm.ftex}$ (점선)`)} &nbsp;·&nbsp; ${c(COL.ddf, `$F(x) = ${Fm.Ftex} ${s.C < 0 ? '-' : '+'} ${Math.abs(s.C)}$`)}<br>
    $x = ${fmt(x, 2)}$ 에서 모든 곡선의 ${c(COL.tan, '접선 기울기')} $= f(${fmt(x, 2)}) = ${fmt(Fm.f(x), 3)}$`;
}

// 숫자로 먼저: x², x² + 5, x² − 100
const CANDS = [[0, 'x^2'], [5, 'x^2 + 5'], [-100, 'x^2 - 100']];
const slope = (F, x, h = 1e-4) => (F(x + h) - F(x - h)) / (2 * h);
const candTable = `<table class="numtab">
  <tr><th>함수</th><th>$x = 1$ 기울기</th><th>$x = 2$ 기울기</th><th>$x = 3$ 기울기</th></tr>
  ${CANDS.map(([k, tex]) => `<tr><th>$${tex}$</th>${[1, 2, 3].map(x => `<td>${dec(slope(t => t * t + k, x), 4)}</td>`).join('')}</tr>`).join('')}</table>`;

function shiftDraw(g) {
  for (const k of [-2, 0, 2]) { g.fn(t => t * t + k, COL.ddf, 2); g.line(1, 1 + k, 2, COL.tan, 1.5, [5, 4]); g.dot(1, 1 + k, COL.tan, 4); }
  return `세 곡선 $y = x^2 - 2,\\ x^2,\\ x^2 + 2$ 의 $x = 1$ ${c(COL.tan, '접선')}은 모두 기울기 2로 평행합니다.`;
}

// ln|x| 와 1/x
function lnDraw(g, s) {
  const x = s.points.p.x, L = t => Math.log(Math.abs(t));
  g.fn(L, COL.ddf, 2.5);
  g.fn(t => 1 / t, COL.df, 2, [6, 4]);
  if (Math.abs(x) > 0.05) { g.line(x, L(x), 1 / x, COL.tan, 1.5); g.dot(x, 1 / x, COL.df, 4); }
  return `${c(COL.ddf, '$y = \\ln|x|$')}, ${c(COL.df, '$y = \\frac1x$ (점선)')}<br>$x = ${fmt(x, 2)}$: ${c(COL.tan, `접선 기울기 $= ${fmt(1 / x, 3)}$`)} $= \\frac1x$`;
}

// 초기조건: F' = 2x, F(1) = 3
function icDraw(g) {
  for (let k = -3; k <= 4; k++) if (k !== 2) g.fn(t => t * t + k, PAL.greenSoft, 1.5);
  g.fn(t => t * t + 2, COL.ddf, 2.8);
  g.dot(1, 3, COL.df, 6); g.text(1, 3, '(1, 3)', COL.df);
  return `가족 $x^2 + C$ 중 점 ${c(COL.df, '(1, 3)')}을 지나는 것은 ${c(COL.ddf, '$x^2 + 2$')} 하나뿐입니다.`;
}

const TABLE = [ // 기본 공식 보기 (정답 + 오답 3개, 모두 서로 다름)
  { f: '\\cos x', ok: '\\sin x + C', bad: ['-\\sin x + C', '\\cos x + C', '-\\cos x + C'] },
  { f: '\\sin x', ok: '-\\cos x + C', bad: ['\\cos x + C', '-\\sin x + C', '\\sin x\\cos x + C'] },
  { f: 'e^x', ok: 'e^x + C', bad: ['xe^{x-1} + C', '\\frac{e^{x+1}}{x+1} + C', 'e^x\\ln x + C'] },
  { f: '\\dfrac1x\\ (x > 0)', ok: '\\ln x + C', bad: ['-\\dfrac{1}{x^2} + C', 'x\\ln x - x + C', 'e^x + C'] },
  { f: '\\sec^2 x', ok: '\\tan x + C', bad: ['\\sec x + C', '\\dfrac{\\sec^3 x}{3} + C', '-\\cot x + C'] },
  { f: '\\sqrt{x}', ok: '\\tfrac23 x^{3/2} + C', bad: ['\\tfrac32 x^{3/2} + C', '\\tfrac12 x^{-1/2} + C', 'x^{3/2} + C'] },
  { f: '\\dfrac{1}{x^2}', ok: '-\\dfrac1x + C', bad: ['\\dfrac1x + C', '\\dfrac{1}{3x^3} + C', '\\ln x^2 + C'] },
];

const WHY = [
  ['$F\' = f$ 인 함수가 하나 있으면, 다른 역도함수는 모두 $F + C$ 꼴인 이유는?',
    '두 역도함수의 차는 도함수가 0이고, 구간에서 도함수가 0인 함수는 상수뿐이기 때문(평균값 정리)',
    ['$C$ 는 아무 의미 없는 기호라 붙여도 되기 때문', '역도함수는 원래 하나뿐이기 때문', '적분할 때 항상 상수를 잃어버리기 때문'],
    '$G\' = F\' = f$ 이면 $(G - F)\' = 0$ 입니다. 평균값 정리로 구간의 두 점 사이 $G - F$ 의 변화는 (기울기 0) × (거리) = 0이므로 $G - F$ 는 상수입니다.'],
  ['거듭제곱 공식 $\\int x^n\\,dx = \\dfrac{x^{n+1}}{n+1} + C$ 에서 $n + 1$ 로 <b>나누는</b> 이유는?',
    '$x^{n+1}$ 을 미분하면 $(n+1)x^n$ 으로 $n + 1$ 이 앞에 곱해지므로, 그것을 상쇄해야 하기 때문',
    ['적분은 차수를 낮추기 때문', '$n + 1$ 이 항상 양수이기 때문', '넓이는 항상 $n + 1$ 보다 작기 때문'],
    '공식은 미분 공식을 거꾸로 읽은 것입니다. $\\left(\\frac{x^{n+1}}{n+1}\\right)\' = \\frac{(n+1)x^n}{n+1} = x^n$. 미분하면 내려오는 지수를 미리 나눠 둔 것입니다.'],
  ['$\\int \\frac1x\\,dx$ 에 거듭제곱 공식을 쓸 수 없는 이유는?',
    '$n = -1$ 이면 $n + 1 = 0$ 으로 나누게 되기 때문. 대신 $(\\ln|x|)\' = \\frac1x$ 를 쓴다',
    ['$\\frac1x$ 는 연속함수가 아니라 적분할 수 없기 때문', '$\\frac1x$ 의 역도함수는 존재하지 않기 때문', '음수 지수에는 거듭제곱 공식이 전혀 통하지 않기 때문'],
    '$x^{-2}$ 같은 다른 음수 지수는 공식이 통합니다($-x^{-1}$). $n = -1$ 하나만 분모가 0이 되어 실패하고, 그 빈자리를 로그 함수가 채웁니다.'],
  ['$\\int x\\cdot x\\,dx \\ne \\left(\\int x\\,dx\\right)\\left(\\int x\\,dx\\right)$ 인 이유는?',
    '곱의 미분은 $(FG)\' = F\'G + FG\'$ 라서, 역도함수끼리 곱해도 원래 곱이 나오지 않기 때문',
    ['적분상수 $C$ 가 두 번 생기기 때문', '실제로는 같으며 $C$ 만 다르기 때문', '$x$ 가 음수일 수 있기 때문'],
    '$\\frac{x^2}{2}\\cdot\\frac{x^2}{2} = \\frac{x^4}{4}$ 를 미분하면 $x^3$ 이지 $x^2$ 이 아닙니다. 선형성(합과 상수배)은 미분에서 그대로 오지만, 곱은 미분 규칙이 다르므로 적분에서도 나눌 수 없습니다.'],
];

const generators = [
  rng => { // 거듭제곱 공식의 계수
    const n = randInt(rng, 1, 5), k = nonzero(rng, -6, 6);
    const co = t => (String(t) === '1' ? '' : String(t) === '-1' ? '-' : t), xn = n === 1 ? 'x' : `x^{${n}}`; // 계수 ±1, 지수 1은 생략
    return {
      kind: 'numeric', answer: k / (n + 1), expected: fracStr(k, n + 1), check: near(k / (n + 1)),
      prompt: `$\\displaystyle\\int ${co(k)}${xn}\\,dx = c\\,x^{${n + 1}} + C$ 일 때 $c$ 는? <span class="muted">(분수 가능)</span>`,
      hints: ['거듭제곱 공식: $\\int x^n\\,dx = \\dfrac{x^{n+1}}{n+1} + C$ ($n \\ne -1$).', '상수배는 적분 밖으로 나옵니다.'],
      solution: `$${k}\\cdot\\dfrac{x^{${n + 1}}}{${n + 1}}$ 이므로 $c = ${fracTex(k, n + 1)}$. 확인: $\\left(${co(fracTex(k, n + 1))}x^{${n + 1}}\\right)' = ${co(k)}${xn}$.`,
    };
  },
  rng => { // 기본 공식 고르기
    const row = pick(rng, TABLE);
    const opts = shuffle(rng, [row.ok, ...row.bad]);
    const ans = String(opts.indexOf(row.ok));
    return {
      kind: 'choice', choices: opts.map(t => `$${t}$`), answer: ans, expected: ans,
      prompt: `$\\displaystyle\\int ${row.f}\\,dx$ 는?`,
      hints: ['보기 하나하나를 <b>미분</b>해 보세요. 미분해서 피적분함수가 나오는 것이 답입니다.'],
      solution: `$\\left(${row.ok.replace(' + C', '')}\\right)' = ${row.f.replace('\\ (x > 0)', '')}$ 이므로 답은 $${row.ok}$.`,
    };
  },
  rng => { // 초기조건으로 C 결정
    const a = nonzero(rng, -2, 2), b = randInt(rng, -4, 4), cc = randInt(rng, -5, 5), x0 = nonzero(rng, -3, 3);
    const ans = a * x0 * x0 + b * x0 + cc;
    return {
      kind: 'numeric', answer: ans, expected: String(ans),
      prompt: `$F'(x) = ${2 * a}x ${sgnTerm(b, '')}$ 이고 $F(0) = ${cc}$ 일 때 $F(${x0})$ 는?`,
      hints: [`부정적분: $F(x) = ${a === 1 ? '' : a === -1 ? '-' : a}x^2 ${sgnTerm(b, 'x')} + C$.`, `$F(0) = C = ${cc}$`],
      solution: `$F(x) = ${a === 1 ? '' : a === -1 ? '-' : a}x^2 ${sgnTerm(b, 'x')} ${sgnTerm(cc, '')}$ 이므로 $F(${x0}) = ${ans}$`,
    };
  },
  rng => { // 곡선을 위아래로 끌어 초기조건 맞추기: F = x² + C, F(x1) = y1
    const x1 = pick(rng, [-1, 1]), C0 = pick(rng, [-1.5, -1, -0.5, 0.5, 1, 1.5]), y1 = x1 * x1 + C0;
    return {
      kind: 'manipulate',
      prompt: `${c(COL.ddf, '곡선')} $y = x^2 + C$ 는 $F'(x) = 2x$ 의 역도함수입니다. $y$축 위의 점을 위아래로 끌어 곡선이 점 $(${x1}, ${y1})$ 을 지나게 하세요.`,
      mount: el => {
        const api = createGraph(el, { width: 380, height: 280, x: [-2.5, 2.5], y: [-3, 4],
          points: [{ id: 'c', x: 0, y: -2.5, color: COL.ddf, draggable: true, min: 0, max: 0, snap: 0.5 }],
          draw: (g, s) => { const C = s.points.c.y; g.fn(t => t * t + C, COL.ddf, 2.5); g.dot(x1, y1, COL.df, 6); g.text(x1, y1, `(${x1}, ${y1})`, COL.df); return `$C = ${fmt(C, 2)}$`; } });
        return { get: () => ({ C: api.state.points.c.y }) };
      },
      check: api => Math.abs(api.get().C - C0) < 1e-6,
      expected: { get: () => ({ C: C0 }) },
      hints: ['$C$ 를 바꾸면 곡선 전체가 위아래로 평행이동합니다. 모양(기울기)은 그대로입니다.', `$${x1 * x1} + C = ${y1}$ 을 풀어 보세요.`],
      solution: `$(${x1})^2 + C = ${y1}$ 이므로 $C = ${C0}$, 즉 $F(x) = x^2 ${C0 < 0 ? '-' : '+'} ${Math.abs(C0)}$.`,
    };
  },
  rng => { // 여러 단계: 3차 역도함수 + 초기조건 + 다른 점의 값
    const p = nonzero(rng, -2, 2), q = randInt(rng, -3, 3), r = randInt(rng, -4, 4), y1 = randInt(rng, -5, 5);
    const C = y1 - (p + q + r), ans = 8 * p + 4 * q + 2 * r + C;
    const Fx = `${p === 1 ? '' : p === -1 ? '-' : p}x^3 ${sgnTerm(q, 'x^2')} ${sgnTerm(r, 'x')}`;
    return {
      kind: 'numeric', answer: ans, expected: String(ans),
      prompt: `$F'(x) = ${3 * p}x^2 ${sgnTerm(2 * q, 'x')} ${sgnTerm(r, '')}$ 이고 $F(1) = ${y1}$ 일 때 $F(2)$ 는?`,
      hints: [
        `1단계: 항별로 거듭제곱 공식을 쓰면 $F(x) = ${Fx} + C$.`,
        `2단계: $F(1) = ${p + q + r} + C = ${y1}$ 에서 $C = ${C}$.`,
        '3단계: 완성된 $F$ 에 $x = 2$ 를 넣으세요.',
      ],
      solution: `$F(x) = ${Fx} ${sgnTerm(C, '')}$, $F(2) = ${8 * p} + ${P(4 * q)} + ${P(2 * r)} + ${P(C)} = ${ans}$. (다른 길: $F(2) = F(1) + \\int_1^2 F'(x)\\,dx$.)`,
    };
  },
  rng => { // "왜?" 개념 문제
    const [prompt, right, wrongs, why] = pick(rng, WHY);
    const choices = shuffle(rng, [right, ...wrongs]);
    const k = String(choices.indexOf(right));
    return { kind: 'choice', choices, answer: k, expected: k, prompt, hints: ['적분 공식은 모두 미분 공식을 거꾸로 읽은 것입니다. 보기의 함수를 미분해 보세요.'], solution: why };
  },
];

export default {
  id: 'c1u6-04',
  title: '부정적분과 기본 공식',
  skill: 'c1u6.antiderivative',
  cards: [
    { tag: '생각해 보기', title: '미분해서 2x가 되는 함수',
      html: `<p>미분해서 $2x$ 가 되는 함수를 하나 떠올려 보세요. 아마 $x^2$ 이 생각났을 것입니다.</p>
        <p>그렇다면 $x^2 + 5$ 는 어떨까요? $x^2 - 100$ 은요? 미분해서 $2x$ 가 되는 함수는 <b>몇 개</b>나 있을까요? 그리고 그 함수들은 서로 어떤 관계일까요?</p>` },

    { tag: '왜 필요한가', title: '기본정리가 요구하는 것',
      html: `<p>지난 레슨의 기본정리 2부는 정적분을 $F(b) - F(a)$ 로 계산하게 해 줍니다. 단, 미분해서 $f$ 가 되는 함수 $F$, 즉 ${term('역도함수', 'antiderivative')}를 찾을 수 있어야 합니다.</p>
        <p>그러니 적분을 잘하려면 "미분을 거꾸로" 하는 기술이 필요합니다. 이번 레슨은 두 가지를 다룹니다. 첫째, 역도함수가 몇 개이고 어떤 모양인지. 둘째, 자주 쓰는 함수들의 역도함수를 미분 공식에서 거꾸로 읽어 내는 방법입니다.</p>` },

    { tag: '숫자로 먼저', title: '기울기가 똑같은 곡선들',
      html: `<p>세 후보 $x^2$, $x^2 + 5$, $x^2 - 100$ 의 기울기를 여러 점에서 수치로 계산했습니다.</p>
        ${candTable}
        <p>세 함수의 기울기는 모든 점에서 같습니다.</p>` },

    { tag: '숫자로 먼저', title: '상수를 더하면 평행이동',
      html: `<p>기울기가 같은 까닭은 그림에서 보입니다. 상수를 더하면 그래프가 위아래로 <b>평행이동</b>할 뿐, 어느 점에서도 가파른 정도는 바뀌지 않기 때문입니다.</p>
        <p>상수의 도함수는 0이므로 $(x^2 + C)' = 2x$ 입니다.</p>`,
      mount: el => createGraph(el, { x: [-2.5, 2.5], y: [-3, 5], width: 400, height: 280, draw: shiftDraw }) },

    { tag: '직접 해 보기', title: '역도함수의 가족',
      html: `<p>슬라이더 $C$ 로 ${c(COL.ddf, '진한 곡선')}을 위아래로 옮기고, ${c(COL.sec, '세로선')}을 끌어 여러 $x$ 에서 ${c(COL.tan, '접선')}을 비교해 보세요. 연하게 그린 곡선들은 같은 가족의 다른 구성원입니다.</p>
        <p>같은 $x$ 에서 모든 곡선의 접선은 서로 평행하고, 그 기울기는 ${c(COL.f, '점선')}으로 그린 $f(x)$ 의 높이와 같습니다. 함수를 바꿔도 마찬가지입니다.</p>`,
      mount: el => createGraph(el, { x: [-3, 3], y: [-4, 5], state: { which: 'x2', C: 0 },
        points: [{ id: 'x', x: 1, on: () => -3.6, color: COL.sec, draggable: true, label: 'x' }],
        controls: `<label class="row">f <select data-s="which"><option value="x2">x²</option><option value="cos">cos x</option><option value="lin">x − 1</option></select></label>
          <label class="row">C <input type="range" min="-3" max="3" step="1" data-s="C"> <span data-out="C"></span></label>`,
        draw: famDraw }) },

    { tag: '유도', title: '다른 역도함수는 없을까',
      html: `<p>상수를 더한 것들이 모두 역도함수라는 것은 알았습니다. 거꾸로, <b>상수를 더한 것 말고 다른 역도함수는 없을까요?</b> 예를 들어 $x^2$ 과 전혀 다른 모양인데 미분하면 $2x$ 가 되는 함수가 있을 수 있을까요? 구간 위에서는 없습니다.</p>`,
      steps: [
        '<b>1단계.</b> $F$ 와 $G$ 가 둘 다 $f$ 의 역도함수라고 합시다. 차 $H = G - F$ 를 미분하면 $H\' = f - f = 0$.',
        '<b>2단계.</b> 구간의 아무 두 점 $a \\lt b$ 를 잡고 평균값 정리를 쓰면, 어떤 $c$ 에서 $H(b) - H(a) = H\'(c)(b - a) = 0$.',
        '<b>3단계.</b> 그러니 $H(b) = H(a)$. 두 점을 아무렇게나 골랐으므로 $H$ 는 구간 전체에서 같은 값, 즉 상수 $C$ 입니다.',
        '<b>결론.</b> $G = F + C$. 역도함수 하나를 찾으면 나머지는 모두 그것을 위아래로 옮긴 것입니다. 그림으로 말하면 "어디서나 기울기가 같은 두 곡선은 평행이동한 관계"입니다.',
      ] },

    { tag: '일반화', title: '부정적분 기호 읽기',
      html: `<p>역도함수 가족 전체를 한 번에 가리키는 기호가 ${term('부정적분', 'indefinite integral')}입니다.</p>
        <p class="big-idea">$$\\int f(x)\\,dx = F(x) + C \\quad (F' = f)$$</p>`,
      steps: [
        '$\\int \\cdots dx$: 정적분과 같은 기호이지만 <b>끝이 없습니다</b>. 결과는 수가 아니라 함수(들)입니다. 기본정리가 두 개념을 이어 주기 때문에 같은 기호를 씁니다.',
        '$f(x)$: 피적분함수. 미분해서 나와야 하는 함수입니다.',
        `$F(x)$: 역도함수 하나. $C$: ${term('적분상수', 'constant of integration')}. 가족의 구성원을 고르는 손잡이이고, 앞 그림의 슬라이더입니다.`,
        '검산: 답을 미분해서 $f$ 가 나오면 맞습니다. 적분은 틀리기 쉬워도 미분은 기계적이므로, 이 검산을 습관으로 삼으면 좋습니다.',
      ],
      check: { kind: 'choice', answer: 1, expected: '1',
        choices: ['$\\int_0^1 2x\\,dx$ 와 $\\int 2x\\,dx$ 는 모두 수 하나이다', '$\\int_0^1 2x\\,dx$ 는 수 1이고, $\\int 2x\\,dx$ 는 함수들의 가족 $x^2 + C$ 이다', '둘 다 함수 $x^2$ 이다', '$\\int 2x\\,dx$ 는 수 1이고, $\\int_0^1 2x\\,dx$ 는 $x^2 + C$ 이다'],
        prompt: '정적분 $\\int_0^1 2x\\,dx$ 와 부정적분 $\\int 2x\\,dx$ 의 차이를 바르게 말한 것은?',
        hint: '끝이 있으면 넓이(수), 끝이 없으면 역도함수의 가족입니다.',
        why: '$\\int_0^1 2x\\,dx = \\big[x^2\\big]_0^1 = 1$ 은 수이고, $\\int 2x\\,dx = x^2 + C$ 는 함수들입니다. 기본정리가 "가족 중 아무나 골라 양 끝 값의 차를 구하면 정적분"이라고 둘을 이어 줍니다.' } },

    { tag: '유도', title: '거듭제곱 공식: 미분을 거꾸로',
      html: `<p>가장 많이 쓰는 공식부터 만듭니다. 미분 공식 $(x^{m})' = m\\,x^{m-1}$ 을 거꾸로 읽습니다.</p>`,
      steps: [
        '<b>1단계.</b> 미분하면 지수가 1 줄어듭니다. 그러니 $x^n$ 이 나오려면 지수가 $n + 1$ 인 $x^{n+1}$ 에서 출발해야 합니다.',
        '<b>2단계.</b> 그런데 $(x^{n+1})\' = (n+1)x^n$ 으로 앞에 $n + 1$ 이 붙습니다. 이것을 미리 나눠 둡니다.',
        '<b>3단계.</b> $\\left(\\dfrac{x^{n+1}}{n+1}\\right)\' = \\dfrac{(n+1)x^n}{n+1} = x^n$. 따라서 $$\\int x^n\\,dx = \\frac{x^{n+1}}{n+1} + C \\quad (n \\ne -1).$$',
        '<b>확인.</b> $n$ 이 분수나 음수여도 됩니다. $\\int \\sqrt{x}\\,dx = \\int x^{1/2}\\,dx = \\frac{x^{3/2}}{3/2} = \\frac23x^{3/2} + C$, $\\int x^{-2}\\,dx = \\frac{x^{-1}}{-1} = -\\frac1x + C$. 단 $n = -1$ 이면 0으로 나누게 되어 공식이 깨집니다.',
      ],
      check: { kind: 'numeric', answer: 0.2, expected: '1/5',
        prompt: '$\\displaystyle\\int x^4\\,dx = k\\,x^5 + C$ 일 때 $k$ 는? <span class="muted">(분수 가능)</span>',
        hint: '지수를 하나 올리고, 새 지수로 나누세요.',
        why: '$\\frac{x^5}{5}$ 이므로 $k = \\frac15$. 미분해 보면 $\\frac{5x^4}{5} = x^4$ 입니다.' } },

    { tag: '일반화', title: '빈자리 n = −1: ln|x|',
      html: `<p>거듭제곱 공식이 실패하는 $\\int \\frac1x\\,dx$ 는 로그 함수가 채웁니다. 미분 단원에서 $(\\ln x)' = \\frac1x$ ($x > 0$) 였습니다.</p>
        <p>그런데 $\\frac1x$ 는 $x < 0$ 에서도 정의됩니다. $x < 0$ 이면 $\\ln(-x)$ 를 미분해 $\\frac{1}{-x}\\cdot(-1) = \\frac1x$ 이므로 이것이 역도함수입니다. 두 경우를 합쳐</p>
        <p>$$\\int \\frac1x\\,dx = \\ln|x| + C$$</p>
        <p>로 씁니다.</p>` },

    { tag: '일반화', title: '왼쪽 가지에서도 기울기는 1/x',
      html: `<p>점을 왼쪽 가지로 옮겨 ${c(COL.ddf, '$\\ln|x|$')}의 ${c(COL.tan, '접선 기울기')}가 ${c(COL.df, '$\\frac1x$')}와 같은지 확인해 보세요.</p>`,
      mount: el => createGraph(el, { x: [-4, 4], y: [-3, 3], width: 440, height: 280,
        points: [{ id: 'p', x: 1.5, on: () => -2.7, color: COL.tan, draggable: true, label: 'x' }],
        draw: lnDraw }) },

    { tag: '일반화', title: '기본 공식표: 미분표를 거꾸로',
      html: `<p>미분 단원에서 익힌 공식을 오른쪽에서 왼쪽으로 읽으면 적분 공식이 됩니다. 부호에 주의하세요. $(\\cos x)' = -\\sin x$ 이므로 $\\sin x$ 의 역도함수에는 마이너스가 붙습니다.</p>
        <table class="result"><tr><th>미분 공식</th><th>거꾸로 읽은 적분 공식</th></tr>
        <tr><td>$\\left(\\frac{x^{n+1}}{n+1}\\right)' = x^n$</td><td>$\\int x^n\\,dx = \\frac{x^{n+1}}{n+1} + C\\ (n \\ne -1)$</td></tr>
        <tr><td>$(\\ln|x|)' = \\frac1x$</td><td>$\\int \\frac1x\\,dx = \\ln|x| + C$</td></tr>
        <tr><td>$(e^x)' = e^x$</td><td>$\\int e^x\\,dx = e^x + C$</td></tr>
        <tr><td>$(\\sin x)' = \\cos x$</td><td>$\\int \\cos x\\,dx = \\sin x + C$</td></tr>
        <tr><td>$(-\\cos x)' = \\sin x$</td><td>$\\int \\sin x\\,dx = -\\cos x + C$</td></tr>
        <tr><td>$(\\tan x)' = \\sec^2 x$</td><td>$\\int \\sec^2 x\\,dx = \\tan x + C$</td></tr></table>`,
      check: { kind: 'choice', answer: 2, expected: '2',
        choices: ['$\\cos x + C$', '$\\sin x + C$', '$-\\cos x + C$', '$-\\sin x + C$'],
        prompt: '$\\displaystyle\\int \\sin x\\,dx$ 는?',
        hint: '보기를 하나씩 미분해 보세요. $(\\cos x)\' = -\\sin x$ 입니다.',
        why: '$(-\\cos x)\' = -(-\\sin x) = \\sin x$ 이므로 $-\\cos x + C$. $\\cos x$ 를 고르기 쉬운데, 미분하면 $-\\sin x$ 라 부호가 틀립니다.' } },

    { tag: '일반화', title: '선형성: 항별로 적분하기',
      html: `<p>미분이 합과 상수배를 그대로 통과시키므로($(af + bg)' = af' + bg'$), 적분도 그렇습니다.</p>
        <p class="big-idea">$$\\int \\big(a f(x) + b\\,g(x)\\big)dx = a\\int f(x)\\,dx + b\\int g(x)\\,dx$$</p>
        <p>그래서 다항식은 항별로 적분하면 됩니다. 예: $\\int (4x^3 - 6x + 5)\\,dx = x^4 - 3x^2 + 5x + C$. 적분상수는 항마다 붙이지 않고 마지막에 하나만 씁니다. 여러 상수의 합도 결국 상수 하나이기 때문입니다.</p>
        <p>하지만 <b>곱과 나눗셈은 항별로 나눌 수 없습니다</b>. 곱의 미분이 $(FG)' = F'G + FG'$ 로 단순하지 않기 때문입니다. 합성함수의 적분은 다음 레슨에서, 곱의 적분(부분적분)은 이후 단원에서 다룹니다.</p>` },

    { tag: '숫자로 먼저', title: '가족에서 하나 고르기: 초기조건',
      html: `<p>부정적분은 가족 전체를 주므로, 구체적인 함수 하나를 정하려면 정보가 하나 더 필요합니다. 그래프가 지나는 점 하나, 이것을 ${term('초기조건', 'initial condition')}이라 합니다.</p>
        <p>예: $F'(x) = 2x$ 이고 $F(1) = 3$. 가족은 $F(x) = x^2 + C$ 이고, $x = 1$ 을 넣으면 $1 + C = 3$ 에서 $C = 2$ 입니다. 따라서 $F(x) = x^2 + 2$ 입니다.</p>`,
      mount: el => createGraph(el, { x: [-2.5, 2.5], y: [-3.5, 7], width: 400, height: 280, draw: icDraw }) },

    { tag: '숫자로 먼저', title: '고른 함수의 값 구하기',
      html: `<p>초기조건 $F(1) = 3$ 으로 가족 $x^2 + C$ 에서 $F(x) = x^2 + 2$ 하나를 골랐습니다. 이제 이 함수는 어느 점에서나 값이 정해집니다.</p>`,
      check: { kind: 'numeric', answer: 6, expected: '6',
        prompt: '앞에서 정한 $F(x) = x^2 + 2$ 에 대해 $F(2)$ 는?',
        hint: '$2^2 + 2$ 를 계산하세요.',
        why: '$F(2) = 4 + 2 = 6$. 기본정리로도 확인할 수 있습니다: $F(2) = F(1) + \\int_1^2 2x\\,dx = 3 + (4 - 1) = 6$.' } },

    { tag: '흔한 오해', title: '적분상수와 n = −1에 대한 오해',
      html: `<div class="note warn"><b>오해 1. "$+C$ 는 붙여도 그만, 안 붙여도 그만이다"</b>
          부정적분은 가족 전체이므로 $C$ 가 빠지면 답의 일부만 적은 것입니다. 초기조건 문제에서는 $C$ 를 빼먹으면 답이 틀립니다. 정적분에서만 $C$ 가 지워집니다.</div>
        <div class="note warn"><b>오해 2. "$\\int x^{-1}\\,dx = \\frac{x^0}{0}$"</b>
          거듭제곱 공식은 $n = -1$ 에서 쓸 수 없습니다. 답은 $\\ln|x| + C$ 이고, 절댓값을 빼먹으면 $x < 0$ 부분을 잃습니다.</div>` },

    { tag: '흔한 오해', title: '곱과 부호에 대한 오해',
      html: `<div class="note warn"><b>오해 3. "곱의 적분은 적분의 곱이다"</b>
          $\\int x\\cdot x\\,dx = \\frac{x^3}{3} + C$ 인데 $\\frac{x^2}{2}\\cdot\\frac{x^2}{2} = \\frac{x^4}{4}$ 입니다. 미분해 보면 $x^3$ 이 나와 틀린 것이 바로 드러납니다.</div>
        <div class="note warn"><b>오해 4. "$\\int \\sin x\\,dx = \\cos x + C$"</b>
          미분해서 확인하면 $(\\cos x)' = -\\sin x$ 로 부호가 반대입니다. 삼각함수의 부호는 외우기보다 미분 검산으로 잡는 편이 안전합니다.</div>` },

    { tag: '풀이 예제', title: '초기조건이 있는 문제',
      html: '<p>문제: $F\'(x) = 6x^2 - 4\\cos x$, $F(0) = 5$ 인 $F$ 를 구하라.</p>',
      mount: el => createGraph(el, { x: [-2, 2], y: [-12, 22], width: 400, height: 260,
        draw: g => { const F = x => 2 * x ** 3 - 4 * Math.sin(x) + 5; g.fn(F, COL.ddf, 2.5); g.dot(0, 5, COL.df, 6); g.text(0, 5, '(0, 5)', COL.df); return `${c(COL.ddf, '$F(x) = 2x^3 - 4\\sin x + 5$')}`; } }),
      steps: [
        '항별로 적분: $\\int 6x^2\\,dx = 6\\cdot\\frac{x^3}{3} = 2x^3$, $\\int -4\\cos x\\,dx = -4\\sin x$.',
        '가족: $F(x) = 2x^3 - 4\\sin x + C$.',
        '초기조건: $F(0) = 0 - 0 + C = 5$ 이므로 $C = 5$.',
        '답: $F(x) = 2x^3 - 4\\sin x + 5$. 검산: $F\'(x) = 6x^2 - 4\\cos x$ 가 맞습니다.',
      ] },

    { tag: '풀이 예제', title: '지수 꼴로 바꿔 적분하기',
      html: '<p>문제: $\\displaystyle\\int \\left(\\sqrt{x} + \\frac{3}{x^2}\\right)dx$ 를 구하고, 이것으로 $\\displaystyle\\int_1^4 \\sqrt{x}\\,dx$ 도 구하라.</p>',
      steps: [
        '거듭제곱 공식을 쓰려면 먼저 지수 꼴로 바꿉니다: $\\sqrt{x} = x^{1/2}$, $\\frac{3}{x^2} = 3x^{-2}$.',
        '$\\int x^{1/2}\\,dx = \\frac{x^{3/2}}{3/2} = \\frac23 x^{3/2}$, $\\int 3x^{-2}\\,dx = 3\\cdot\\frac{x^{-1}}{-1} = -\\frac3x$.',
        '답: $\\frac23 x^{3/2} - \\frac3x + C$. 검산: $\\left(\\frac23x^{3/2}\\right)\' = x^{1/2}$, $\\left(-\\frac3x\\right)\' = \\frac{3}{x^2}$.',
        '정적분: $\\int_1^4 \\sqrt{x}\\,dx = \\Big[\\frac23x^{3/2}\\Big]_1^4 = \\frac23(8 - 1) = \\frac{14}{3} \\approx 4.667$. ($4^{3/2} = 8$.)',
      ] },

    { tag: '풀이 예제', title: '속도에서 위치로',
      html: '<p>문제: 물체의 속도가 $v(t) = 3t^2 - 2$ (m/s)이고 $t = 0$ 에서 위치가 $s(0) = 1$ m이다. $t = 2$ 초의 위치는?</p>',
      mount: el => createGraph(el, { x: [-0.2, 2.4], y: [-1, 7], width: 400, height: 240,
        draw: g => { const s = t => t ** 3 - 2 * t + 1; g.fn(s, COL.ddf, 2.5, null, 0, 2.3); g.dot(0, 1, COL.df, 5); g.dot(2, 5, COL.df, 5); g.text(2, 5, '(2, 5)', COL.df); return `${c(COL.ddf, '위치 $s(t) = t^3 - 2t + 1$')}`; } }),
      steps: [
        '위치는 속도의 역도함수입니다: $s(t) = \\int (3t^2 - 2)\\,dt = t^3 - 2t + C$.',
        '초기조건 $s(0) = C = 1$ 이므로 $s(t) = t^3 - 2t + 1$.',
        '$s(2) = 8 - 4 + 1 = 5$ m.',
        '해석: 처음에는 $v(0) = -2$ 로 뒤로 가다가 $t = \\sqrt{2/3} \\approx 0.82$ 초에 방향을 바꿉니다. 그래프에서 위치가 조금 내려갔다 올라가는 모습이 그것입니다.',
      ] },

    { tag: 'AI 연결', title: '기울기만 알면 함수는 상수까지만 정해진다',
      html: `<p>손실 함수에 상수를 더해도 기울기는 그대로라 학습 결과가 같습니다. 그래서 교차 엔트로피에서 데이터 엔트로피 같은 상수항을 빼고 써도 됩니다. 경사하강법은 기울기만 보므로, 손실이 "가족 중 어느 것"인지는 신경 쓰지 않습니다.</p>
        <p>에너지 기반 모델이나 점수 기반 확산 모델은 $\\nabla_x \\log p(x)$ (점수)만 학습합니다. 점수를 "적분"해서 얻는 $\\log p$ 는 상수(정규화 상수 $Z$ 의 로그)만큼 정해지지 않는데, 샘플링에는 그 상수가 필요 없다는 것이 이 방법의 핵심입니다. 이번 레슨의 $+C$ 가 바로 그 상수 $-\\log Z$ 입니다.</p>` },
  ],
  extras: [
    { kind: 'rigor', title: '왜 모든 역도함수가 F + C 꼴인가',
      html: `<p><b>정리.</b> 구간 $I$ 에서 $F' = G' = f$ 이면 $G = F + C$ ($C$ 는 상수).</p>
        <p><b>증명.</b> $H = G - F$ 라 하면 $H' = 0$. $I$ 의 임의의 두 점 $a \\lt b$ 에 평균값 정리를 쓰면 $H(b) - H(a) = H'(c)(b - a) = 0$. 따라서 $H$ 는 상수. ∎</p>
        <p>구간이라는 조건이 중요합니다. $f(x) = \\frac1x$ 는 $x \\lt 0$ 과 $x > 0$ 두 조각에서 정의되므로, 각 조각에 서로 다른 상수를 붙인 $\\ln|x| + C_1\\ (x \\lt 0)$, $\\ln|x| + C_2\\ (x > 0)$ 도 역도함수입니다.</p>` },
  ],
  practice: { count: 7, generators },
};
