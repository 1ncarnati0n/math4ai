// C1-U6 적분 · 레슨 4: 부정적분과 기본 공식 (역도함수의 가족 F + C)
import { createGraph, COL, fmt } from '../../js/viz/graph.js';
import { randInt, nonzero, pick, shuffle } from '../../js/practice/engine.js';
import { terms } from '../../js/core/term.js';

const term = terms();
const num = s => { const t = String(s).trim(); return t.includes('/') ? t.split('/').reduce((a, b) => +a / +b) : parseFloat(t); };
const near = (v, tol = 1e-6) => s => Math.abs(num(s) - v) <= tol;
const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
const fracStr = (n, d) => { const k = gcd(n, d) * Math.sign(d); return d / k === 1 ? String(n / k) : `${n / k}/${d / k}`; };
const fracTex = (n, d) => { const k = gcd(n, d) * Math.sign(d), N = n / k, D = d / k; return D === 1 ? String(N) : `${N < 0 ? '-' : ''}\\frac{${Math.abs(N)}}{${D}}`; };
const sgnTerm = (c, s) => (c === 0 ? '' : `${c < 0 ? '-' : '+'} ${Math.abs(c) === 1 && s ? '' : Math.abs(c)}${s}`);

// 탐험: 도함수 f 와 역도함수 가족 F + C
const FAM = {
  x2: { f: x => x * x, F: x => x ** 3 / 3, ftex: 'x^2', Ftex: '\\tfrac13 x^3' },
  cos: { f: Math.cos, F: Math.sin, ftex: '\\cos x', Ftex: '\\sin x' },
  lin: { f: x => x - 1, F: x => x * x / 2 - x, ftex: 'x - 1', Ftex: '\\tfrac12x^2 - x' },
};

function famDraw(g, s) {
  const Fm = FAM[s.which], x = s.points.x.x;
  for (let c = -3; c <= 3; c++) {
    const on = Math.abs(c - s.C) < 1e-9;
    g.fn(t => Fm.F(t) + c, on ? COL.ddf : 'rgba(47,179,107,0.28)', on ? 2.8 : 1.5);
    g.line(x, Fm.F(x) + c, Fm.f(x), on ? COL.tan : 'rgba(155,89,208,0.25)', on ? 2 : 1);
  }
  g.fn(Fm.f, COL.f, 2, [6, 4]);
  g.vline(x, COL.sec, 1);
  return `$f(x) = ${Fm.ftex}$ (파란 점선)<br><span style="color:${COL.ddf}">$F(x) = ${Fm.Ftex} ${s.C < 0 ? '-' : '+'} ${Math.abs(s.C)}$</span><br>
    $x = ${fmt(x, 2)}$ 에서 모든 곡선의 기울기 $= f(${fmt(x, 2)}) = ${fmt(Fm.f(x), 3)}$<br><span class="muted">위아래로 옮겨도 기울기는 그대로입니다.</span>`;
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

const generators = [
  rng => { // 거듭제곱 공식의 계수
    const n = randInt(rng, 1, 5), k = nonzero(rng, -6, 6);
    return {
      kind: 'numeric', answer: k / (n + 1), expected: fracStr(k, n + 1), check: near(k / (n + 1)),
      prompt: `$\\displaystyle\\int ${k === 1 ? '' : k === -1 ? '-' : k}x^{${n}}\\,dx = c\\,x^{${n + 1}} + C$ 일 때 $c$ 는? <span class="muted">(분수 가능)</span>`,
      hints: ['거듭제곱 공식: $\\int x^n\\,dx = \\dfrac{x^{n+1}}{n+1} + C$ ($n \\ne -1$).', '상수배는 적분 밖으로 나옵니다.'],
      solution: `$${k}\\cdot\\dfrac{x^{${n + 1}}}{${n + 1}}$ 이므로 $c = ${fracTex(k, n + 1)}$. 확인: $\\left(${fracTex(k, n + 1)}x^{${n + 1}}\\right)' = ${k}x^{${n}}$.`,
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
    const a = nonzero(rng, -2, 2), b = randInt(rng, -4, 4), c = randInt(rng, -5, 5), x0 = nonzero(rng, -3, 3);
    const ans = a * x0 * x0 + b * x0 + c;
    return {
      kind: 'numeric', answer: ans, expected: String(ans),
      prompt: `$F'(x) = ${2 * a}x ${sgnTerm(b, '')}$ 이고 $F(0) = ${c}$ 일 때 $F(${x0})$ 는?`,
      hints: [`부정적분: $F(x) = ${a === 1 ? '' : a === -1 ? '-' : a}x^2 ${sgnTerm(b, 'x')} + C$.`, `$F(0) = C = ${c}$`],
      solution: `$F(x) = ${a === 1 ? '' : a === -1 ? '-' : a}x^2 ${sgnTerm(b, 'x')} ${sgnTerm(c, '')}$ 이므로 $F(${x0}) = ${ans}$`,
    };
  },
  rng => { // 곡선을 위아래로 끌어 초기조건 맞추기: F = x² + C, F(x1) = y1
    const x1 = pick(rng, [-1, 1]), C0 = pick(rng, [-1.5, -1, -0.5, 0.5, 1, 1.5]), y1 = x1 * x1 + C0;
    return {
      kind: 'manipulate',
      prompt: `초록 곡선 $y = x^2 + C$ 는 $F'(x) = 2x$ 의 역도함수입니다. $y$축 위의 점을 위아래로 끌어 곡선이 점 $(${x1}, ${y1})$ 을 지나게 하세요.`,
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
];

export default {
  id: 'c1u6-04',
  title: '부정적분과 기본 공식',
  skill: 'c1u6.antiderivative',
  sections: [
    { kind: 'hook', title: '먼저 예측해 보기',
      html: `<p>미분해서 $2x$ 가 되는 함수를 하나 떠올려 보세요. $x^2$ 이 생각났나요? 그렇다면 $x^2 + 5$ 는요? $x^2 - 100$ 은요? 미분해서 $2x$ 가 되는 함수는 <b>몇 개</b>나 있을까요?</p>` },
    { kind: 'explore', title: '역도함수의 가족',
      html: `<p>슬라이더 $C$ 로 초록 곡선을 위아래로 옮기고, 주황 세로선을 끌어 여러 $x$ 에서 접선(보라)을 비교해 보세요. 연한 곡선들은 같은 가족의 다른 구성원입니다. 같은 $x$ 에서 접선들은 어떤 관계인가요?</p>`,
      mount: el => createGraph(el, { x: [-3, 3], y: [-4, 5], state: { which: 'x2', C: 0 },
        points: [{ id: 'x', x: 1, on: () => -3.6, color: COL.sec, draggable: true, label: 'x' }],
        controls: `<label class="row">f <select data-s="which"><option value="x2">x²</option><option value="cos">cos x</option><option value="lin">x − 1</option></select></label>
          <label class="row">C <input type="range" min="-3" max="3" step="1" data-s="C"> <span data-out="C"></span></label>`,
        draw: famDraw }) },
    { kind: 'explain', title: '핵심 아이디어',
      html: `<p class="big-idea">$F' = f$ 인 $F$ 를 $f$ 의 역도함수라 하고, 그 가족 전체 $F(x) + C$ 를 ${term('부정적분', 'indefinite integral')} $\\int f(x)\\,dx$ 로 쓴다. ${term('적분상수', 'constant of integration')} $C$ 는 그래프를 위아래로 옮길 뿐 기울기를 바꾸지 않는다.</p>
        <table class="result"><tr><th>$f(x)$</th><th>$\\int f(x)\\,dx$</th></tr>
        <tr><td>$x^n\\ (n \\ne -1)$</td><td>$\\dfrac{x^{n+1}}{n+1} + C$</td></tr>
        <tr><td>$\\dfrac1x$</td><td>$\\ln|x| + C$</td></tr>
        <tr><td>$e^x$</td><td>$e^x + C$</td></tr>
        <tr><td>$\\cos x$ / $\\sin x$</td><td>$\\sin x + C$ / $-\\cos x + C$</td></tr>
        <tr><td>$\\sec^2 x$</td><td>$\\tan x + C$</td></tr></table>
        <p>선형성: $\\int (af + bg)\\,dx = a\\int f\\,dx + b\\int g\\,dx$. 답은 언제나 <b>미분해서 확인</b>할 수 있습니다. 하나의 값으로 정하려면 ${term('초기조건', 'initial condition')}(예: $F(0) = 3$)이 필요합니다.</p>` },
    { kind: 'example', title: '풀이 예제',
      steps: [
        '문제: $F\'(x) = 6x^2 - 4\\cos x$, $F(0) = 5$ 인 $F$ 를 구하라.',
        '항별로: $\\int 6x^2\\,dx = 2x^3$, $\\int -4\\cos x\\,dx = -4\\sin x$.',
        '가족: $F(x) = 2x^3 - 4\\sin x + C$.',
        '초기조건: $F(0) = 0 - 0 + C = 5$ 이므로 $C = 5$.',
        '$F(x) = 2x^3 - 4\\sin x + 5$. 확인: $F\'(x) = 6x^2 - 4\\cos x$ ✓',
      ] },
    { kind: 'ai', level: 'link', title: 'AI 연결: 기울기만 알면 함수는 상수까지만 정해진다',
      html: `<ul><li>손실 함수에 상수를 더해도 기울기는 그대로라 학습 결과가 같습니다. 그래서 교차 엔트로피에서 데이터 엔트로피 같은 상수항을 빼고 써도 됩니다.</li>
        <li>에너지 기반 모델이나 점수 기반 확산 모델은 $\\nabla_x \\log p(x)$ (점수)만 학습합니다. 점수를 "적분"해서 얻는 $\\log p$ 는 상수(정규화 상수)만큼 모호한데, 샘플링에는 그 상수가 필요 없다는 것이 이 방법의 핵심입니다.</li></ul>` },
    { kind: 'rigor', title: '왜 모든 역도함수가 F + C 꼴인가',
      html: `<p><b>정리.</b> 구간 $I$ 에서 $F' = G' = f$ 이면 $G = F + C$ ($C$ 는 상수).</p>
        <p><b>증명.</b> $H = G - F$ 라 하면 $H' = 0$. $I$ 의 임의의 두 점 $a < b$ 에 평균값 정리를 쓰면 $H(b) - H(a) = H'(c)(b - a) = 0$. 따라서 $H$ 는 상수. ∎</p>
        <p>구간이라는 조건이 중요합니다. $f(x) = \\frac1x$ 는 $x < 0$ 과 $x > 0$ 두 조각에서 정의되므로, 각 조각에 서로 다른 상수를 붙인 $\\ln|x| + C_1,\\ \\ln|x| + C_2$ 도 역도함수입니다.</p>` },
  ],
  practice: { count: 6, generators },
};
