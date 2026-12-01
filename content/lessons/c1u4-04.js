// C1-U4 도함수의 응용 · 레슨 4: 로피탈 정리 (AI★)
// 카드형(2026-12): 숫자 표 → 0/0이 왜 부정형인가 → 확대 관찰 → 선형 근사로 유도 → 반복 적용 → ∞/∞ → 다른 부정형 → 오해 → 예제.
// 범위: 본문 유도는 직전 레슨의 선형 근사로 한다. 코시 평균값 정리를 쓰는 엄밀한 증명은 extras(다음 레슨의 평균값 정리 예고).
import { createGraph, COL, fmt, dfdx } from '../../js/viz/graph.js';
import { pick, shuffle } from '../../js/practice/engine.js';
import { terms } from '../../js/core/term.js';

const term = terms();
const c = (col, s) => `<span style="color:${col}">${s}</span>`; // 그림 속 색과 같은 색으로 글자 칠하기
const r7 = x => String(+x.toFixed(7));
const num = s => { const t = String(s).trim().replace(',', '.'); return t.includes('/') ? t.split('/').reduce((a, b) => +a / +b) : parseFloat(t); };
const frac = (p, q) => { const g = (a, b) => (b ? g(b, a % b) : Math.abs(a)); const d = g(p, q) * Math.sign(q); return q / d === 1 ? `${p / d}` : `\\frac{${p / d}}{${q / d}}`; };
const co = k => (k === 1 ? '' : k === -1 ? '-' : k);

const PAIRS = {
  expm1: { name: '(eˣ − 1) / x', ftex: 'e^x - 1', gtex: 'x', f: x => Math.expm1(x), g: x => x, a: 0, L: 1 },
  sin3: { name: 'sin 3x / 2x', ftex: '\\sin 3x', gtex: '2x', f: x => Math.sin(3 * x), g: x => 2 * x, a: 0, L: 1.5 },
  ln: { name: 'ln x / (x² − 1)', ftex: '\\ln x', gtex: 'x^2 - 1', f: Math.log, g: x => x * x - 1, a: 1, L: 0.5 },
  cos: { name: '(1 − cos x) / x²', ftex: '1 - \\cos x', gtex: 'x^2', f: x => 1 - Math.cos(x), g: x => x * x, a: 0, L: 0.5 },
};
const ASPECT = 360 / 520;

function lhDraw(g, s) {
  const P = PAIRS[s.which], a = P.a, w = 2 / 2 ** s.z;
  g.fn(P.f, COL.f, 2.5); g.fn(P.g, COL.df, 2.5);
  const mf = dfdx(P.f, a, 1e-4), mg = dfdx(P.g, a, 1e-4);
  g.line(a, 0, mf, COL.f, 1.2, [6, 4]); g.line(a, 0, mg, COL.df, 1.2, [6, 4]);
  const x = a + 0.6 * w, fx = P.f(x), gx = P.g(x);
  g.segment(x, 0, x, fx, COL.f, 4); g.segment(x + w * 0.02, 0, x + w * 0.02, gx, COL.df, 4);
  g.dot(a, 0, COL.f, 5);
  const flat = Math.abs(mf) < 1e-3 && Math.abs(mg) < 1e-3;
  return `x = ${fmt(x, 6)}<br>높이의 비 ${c(COL.f, 'f(x)')} / ${c(COL.df, 'g(x)')} = <b>${fmt(fx / gx, 5)}</b><br>
    ${flat ? '접선 기울기가 둘 다 0 → 한 번 더 미분: f″(a)/g″(a) = <b>' + fmt(P.L, 4) + '</b>' : `접선 기울기의 비 f′(a)/g′(a) = <b>${fmt(mf / mg, 4)}</b>`}`;
}

// ---------- 숫자로 먼저 ----------
const XS = [0.1, 0.01, 0.001];
const sin3 = x => Math.sin(3 * x) / (2 * x);
const sinTable = `<table class="numtab">
  <tr><th>$x$</th>${XS.map(x => `<td>${x}</td>`).join('')}${XS.map(x => `<td>${-x}</td>`).join('')}</tr>
  <tr><th>$\\dfrac{\\sin 3x}{2x}$</th>${XS.map(x => `<td>${r7(sin3(x))}</td>`).join('')}${XS.map(x => `<td>${r7(sin3(-x))}</td>`).join('')}</tr></table>`;
const ZZ = [ // 모두 0/0 꼴인데 답은 제각각
  { tex: '\\dfrac{x}{x}', f: x => x / x, lim: '1' },
  { tex: '\\dfrac{x^2}{x}', f: x => x * x / x, lim: '0' },
  { tex: '\\dfrac{5x}{x}', f: x => 5 * x / x, lim: '5' },
  { tex: '\\dfrac{x}{x^2}', f: x => x / (x * x), lim: '\\text{발산}' },
];
const zzTable = `<table class="numtab">
  <tr><th>식 ($x \\to 0^+$)</th>${XS.map(x => `<td>$x = ${x}$</td>`).join('')}<th>극한</th></tr>
  ${ZZ.map(z => `<tr><th>$${z.tex}$</th>${XS.map(x => `<td>${r7(z.f(x))}</td>`).join('')}<td>$${z.lim}$</td></tr>`).join('')}</table>`;
const omc = x => (1 - Math.cos(x)) / (x * x);
const cosTable = `<table class="numtab">
  <tr><th>$x$</th>${XS.map(x => `<td>${x}</td>`).join('')}</tr>
  <tr><th>$\\dfrac{1 - \\cos x}{x^2}$</th>${XS.map(x => `<td>${r7(omc(x))}</td>`).join('')}</tr></table>`;
const XB = [5, 10, 20, 30];
const expTable = `<table class="numtab">
  <tr><th>$x$</th>${XB.map(x => `<td>${x}</td>`).join('')}</tr>
  <tr><th>$x^2$</th>${XB.map(x => `<td>${x * x}</td>`).join('')}</tr>
  <tr><th>$e^x$</th>${XB.map(x => `<td>${Math.exp(x).toExponential(3)}</td>`).join('')}</tr>
  <tr><th>$\\dfrac{x^2}{e^x}$</th>${XB.map(x => `<td>${(x * x / Math.exp(x)).toExponential(3)}</td>`).join('')}</tr></table>`;

const WHY = [ // "왜?"를 묻는 개념 문제: [질문, 정답, 오답들, 해설]
  ['$f(a) = g(a) = 0$ 이고 $g\'(a) \\ne 0$ 일 때 $\\dfrac{f(x)}{g(x)}$ 가 $x \\to a$ 에서 $\\dfrac{f\'(a)}{g\'(a)}$ 에 가까워지는 이유는?',
    '$a$ 근처에서 $f(x) \\approx f\'(a)(x - a)$, $g(x) \\approx g\'(a)(x - a)$ 이고, 공통인 $(x - a)$ 가 약분되기 때문',
    ['$f$ 와 $g$ 를 몫의 미분법으로 미분한 결과이기 때문', '$f(a)$ 와 $g(a)$ 가 0이라 서로 약분되기 때문', '$\\frac00 = 1$ 이기 때문'],
    '선형 근사에서 $f(a) = 0$ 이므로 $f(x) \\approx f\'(a)(x - a)$ 만 남습니다. $g$ 도 같으므로 비는 $\\frac{f\'(a)(x - a)}{g\'(a)(x - a)} = \\frac{f\'(a)}{g\'(a)}$. 두 함수가 0에서 출발하는 "빠르기"의 비가 극한입니다.'],
  ['$\\displaystyle\\lim_{x\\to1}\\frac{x^2 + 1}{x + 1}$ 에 로피탈 정리를 쓰면 안 되는 이유는?',
    '대입하면 $\\frac22 = 1$ 로 부정형이 아니어서, 정리의 전제가 성립하지 않기 때문',
    ['분모가 1차식이기 때문', '$x \\to 1$ 이라서 $x \\to 0$ 이 아니기 때문', '분자를 미분하면 $2x$ 가 되어 복잡해지기 때문'],
    '로피탈 정리는 $\\frac00$ 이나 $\\frac{\\infty}{\\infty}$ 일 때만 성립합니다. 여기에 쓰면 $\\frac{2x}{1} \\to 2$ 라는 틀린 답이 나옵니다. 실제 극한은 그냥 대입한 값 1입니다.'],
  ['$\\dfrac{1 - \\cos x}{x^2}$ 에 로피탈 정리를 한 번 쓰고도 다시 써야 하는 이유는?',
    '한 번 미분한 $\\frac{\\sin x}{2x}$ 도 여전히 $\\frac00$ 꼴이기 때문. 분자·분모의 접선이 둘 다 수평이라 1차 정보로는 비가 정해지지 않는다',
    ['로피탈 정리는 항상 두 번 쓰는 것이 규칙이기 때문', '분모가 $x^2$ 이면 무조건 두 번 미분해야 하기 때문', '처음 한 번은 틀린 값을 주기 때문'],
    '$x = 0$ 에서 $1 - \\cos x$ 와 $x^2$ 의 기울기가 모두 0입니다. 두 함수가 0에서 "기울기 0"으로 출발하므로, 다음 정보인 휘는 정도(이계도함수)의 비 $\\frac{\\cos 0}{2} = \\frac12$ 가 극한이 됩니다.'],
  ['$\\displaystyle\\lim_{x\\to\\infty}\\frac{x + \\sin x}{x}$ 에서 $\\frac{f\'}{g\'} = 1 + \\cos x$ 의 극한이 없는데도 원래 극한이 1인 이유는?',
    '로피탈 정리는 "$\\frac{f\'}{g\'}$ 의 극한이 있으면 같다"는 한 방향만 말하고, 없을 때는 아무것도 말하지 않기 때문',
    ['로피탈 정리가 틀렸기 때문', '$\\sin x$ 는 미분할 수 없기 때문', '원래 극한도 사실은 존재하지 않기 때문'],
    '$\\frac{x + \\sin x}{x} = 1 + \\frac{\\sin x}{x} \\to 1$ 입니다. 로피탈 정리는 충분조건일 뿐이라, $\\frac{f\'}{g\'}$ 가 진동해 극한이 없으면 다른 방법을 써야 합니다.'],
];

const generators = [
  rng => { // 기본 0/0: 답 k/m
    const k = pick(rng, [1, 2, 3, 4, 5]), m = pick(rng, [1, 2, 3, 4].filter(v => v !== k)), L = k / m;
    const T = pick(rng, [
      { tex: `\\frac{\\sin ${co(k)}x}{${co(m)}x}`, fp: `${co(k)}\\cos ${co(k)}x`, gp: `${m}` },
      { tex: `\\frac{e^{${co(k)}x} - 1}{\\sin ${co(m)}x}`, fp: `${co(k)}e^{${co(k)}x}`, gp: `${co(m)}\\cos ${co(m)}x` },
      { tex: `\\frac{\\ln(1 + ${co(k)}x)}{${co(m)}x}`, fp: `\\frac{${k}}{1 + ${co(k)}x}`, gp: `${m}` },
    ]);
    return {
      kind: 'numeric', answer: L, tol: 1e-3, expected: String(L), check: s => Math.abs(num(s) - L) < 1e-3,
      prompt: `$\\displaystyle\\lim_{x\\to0} ${T.tex}$ 는? <span class="muted">(분수 가능, 예: <code>3/2</code>)</span>`,
      hints: ['대입하면 $\\frac00$ 꼴이므로 분자와 분모를 <b>각각</b> 미분합니다.', `분자의 도함수 $${T.fp}$, 분모의 도함수 $${T.gp}$`],
      solution: `$\\displaystyle\\lim_{x\\to0}\\frac{${T.fp}}{${T.gp}} = \\frac{${k}}{${m}}${frac(k, m) === `\\frac{${k}}{${m}}` ? '' : ` = ${frac(k, m)}`}$`,
    };
  },
  rng => { // 두 번 적용: (1 - cos kx)/x^2
    const k = pick(rng, [1, 2, 3, 4, 5, 6]), L = k * k / 2;
    return {
      kind: 'numeric', answer: L, tol: 1e-3, expected: String(L), check: s => Math.abs(num(s) - L) < 1e-3,
      prompt: `$\\displaystyle\\lim_{x\\to0} \\frac{1 - \\cos ${co(k)}x}{x^2}$ 는? <span class="muted">(분수 가능)</span>`,
      hints: [`한 번 미분해도 $\\frac{${co(k)}\\sin ${co(k)}x}{2x}$ 로 여전히 $\\frac00$ 입니다.`, '한 번 더 미분하세요.'],
      solution: `$\\displaystyle\\lim\\frac{${co(k)}\\sin ${co(k)}x}{2x} = \\lim\\frac{${co(k * k)}\\cos ${co(k)}x}{2} = ${frac(k * k, 2)}$`,
    };
  },
  rng => { // (e^{ax} - 1 - ax)/x^2
    const a = pick(rng, [1, 2, 3, 4, -2, -3]), L = a * a / 2;
    return {
      kind: 'numeric', answer: L, tol: 1e-3, expected: String(L), check: s => Math.abs(num(s) - L) < 1e-3,
      prompt: `$\\displaystyle\\lim_{x\\to0} \\frac{e^{${co(a)}x} - 1 ${a < 0 ? '+' : '-'} ${co(Math.abs(a))}x}{x^2}$ 는? <span class="muted">(분수 가능)</span>`,
      hints: ['$\\frac00$ 꼴입니다. 한 번 미분하면 어떻게 되나요?', `한 번: $\\dfrac{${co(a)}e^{${co(a)}x} ${a < 0 ? '+' : '-'} ${Math.abs(a)}}{2x}$ (여전히 $\\frac00$), 두 번: $\\dfrac{${co(a * a)}e^{${co(a)}x}}{2}$`],
      solution: `로피탈 정리를 두 번 적용하면 $\\dfrac{${co(a * a)}e^{0}}{2} = ${frac(a * a, 2)}$`,
    };
  },
  rng => { // 적용 가능한가
    const cases = [
      { tex: '\\lim_{x\\to0}\\frac{\\sin x}{x}', ans: 0 }, { tex: '\\lim_{x\\to2}\\frac{x^2 - 4}{x - 2}', ans: 0 }, { tex: '\\lim_{x\\to1}\\frac{\\ln x}{x - 1}', ans: 0 },
      { tex: '\\lim_{x\\to\\infty}\\frac{x^2}{e^x}', ans: 1 }, { tex: '\\lim_{x\\to\\infty}\\frac{\\ln x}{x}', ans: 1 }, { tex: '\\lim_{x\\to0^+}\\frac{\\ln x}{1/x}', ans: 1 },
      { tex: '\\lim_{x\\to1}\\frac{x^2 + 1}{x + 1}', ans: 2 }, { tex: '\\lim_{x\\to0}\\frac{\\cos x}{x + 1}', ans: 2 }, { tex: '\\lim_{x\\to0}\\frac{e^x}{x^2 + 2}', ans: 2 },
    ];
    const cs = pick(rng, cases);
    const choices = ['$\\frac00$ 꼴: 바로 적용할 수 있다', '$\\frac{\\infty}{\\infty}$ 꼴: 바로 적용할 수 있다', '부정형이 아니다: 적용하면 안 된다(그냥 대입)'];
    return {
      kind: 'choice', choices, answer: String(cs.ans), expected: String(cs.ans),
      prompt: `$\\displaystyle ${cs.tex}$ 에 로피탈 정리를 쓸 수 있는가?`,
      hints: ['먼저 대입해서 꼴을 확인하세요. 로피탈 정리는 $\\frac00$ 이나 $\\frac{\\infty}{\\infty}$ 일 때만 씁니다.'],
      solution: cs.ans === 2 ? '대입하면 바로 값이 나옵니다. 부정형이 아닌데 로피탈 정리를 쓰면 틀린 답이 나옵니다(예: $\\frac{x^2 + 1}{x + 1}$ 을 미분하면 $\\frac{2x}{1} \\to 2$ 이지만 실제 극한은 1).' : `대입하면 ${['$\\frac00$', '$\\frac{\\infty}{\\infty}$'][cs.ans]} 꼴이므로 분자·분모를 각각 미분해도 됩니다.`,
    };
  },
  rng => { // 여러 단계: 세 번 적용 (sin kx - kx)/x^3 = -k^3/6
    const k = pick(rng, [1, 2, 3]), L = -(k ** 3) / 6;
    return {
      kind: 'numeric', answer: L, tol: 1e-3, expected: `${-(k ** 3)}/6`,
      prompt: `$\\displaystyle\\lim_{x\\to0} \\frac{\\sin ${co(k)}x - ${co(k)}x}{x^3}$ 는? <span class="muted">(분수 가능, 예: <code>-1/6</code>)</span>`,
      hints: [
        `1단계: $\\frac00$ 꼴이므로 각각 미분하면 $\\dfrac{${co(k)}\\cos ${co(k)}x - ${k}}{3x^2}$. $x = 0$ 을 넣으면 다시 $\\frac00$ 입니다.`,
        `2단계: 한 번 더: $\\dfrac{${-(k * k) === -1 ? '-' : -(k * k)}\\sin ${co(k)}x}{6x}$. 여전히 $\\frac00$ 입니다.`,
        `3단계: 한 번 더: $\\dfrac{${-(k ** 3) === -1 ? '-' : -(k ** 3)}\\cos ${co(k)}x}{6}$. 이제 대입할 수 있습니다.`,
      ],
      solution: `로피탈 정리를 세 번 적용하면 $\\dfrac{${co(-(k ** 3))}\\cos 0}{6} = ${frac(-(k ** 3), 6)}$. 음수인 이유: $\\sin ${co(k)}x$ 는 $x > 0$ 에서 접선 $${co(k)}x$ 보다 조금 아래에 있습니다.`,
    };
  },
  rng => { // "왜?" 개념 문제
    const [prompt, right, wrongs, why] = pick(rng, WHY);
    const choices = shuffle(rng, [right, ...wrongs]);
    const k = String(choices.indexOf(right));
    return { kind: 'choice', choices, answer: k, expected: k, prompt, hints: ['로피탈 정리는 "0에서 출발하는 두 함수의 빠르기 비교"라는 그림을 떠올리세요.'], solution: why };
  },
];

export default {
  id: 'c1u4-04',
  title: '로피탈 정리',
  skill: 'c1u4.lhopital',
  cards: [
    { tag: '생각해 보기', title: '0을 0으로 나누면?',
      html: `<p>$\\dfrac{\\sin 3x}{2x}$ 에 $x = 0$ 을 넣으면 분자도 0, 분모도 0이라 $\\frac00$ 이 됩니다. 값이 없습니다. 하지만 극한은 $x = 0$ 에서의 값이 아니라 $x$ 가 0에 <b>다가갈 때</b> 식이 어디로 가는지를 묻습니다.</p>
        <p>$x$ 가 0에 아주 가까우면 $\\sin 3x$ 도 $2x$ 도 아주 작은 수입니다. 그런데 "아주 작은 수 ÷ 아주 작은 수"는 무엇이든 될 수 있습니다. 결국 질문은 이것입니다. <b>둘 중 누가 얼마나 더 빨리 0에서 멀어지나?</b></p>
        <p>이번 레슨에서는 이 질문에 도함수로 답하는 ${term('로피탈 정리', "L'Hôpital's rule")}를 다룹니다. 직전 레슨의 선형 근사만 있으면 왜 그런지까지 설명할 수 있습니다.</p>` },

    { tag: '숫자로 먼저', title: '0에 다가가며 계산해 보면',
      html: `<p>$x$ 를 양쪽에서 0에 가깝게 하며 $\\dfrac{\\sin 3x}{2x}$ 를 계산했습니다.</p>
        ${sinTable}
        <p>분자와 분모가 모두 0으로 가는데도 비는 한 수로 모입니다.</p>`,
      check: { kind: 'numeric', answer: 1.5, tol: 1e-3, expected: '1.5',
        prompt: '표를 보고 $\\displaystyle\\lim_{x\\to0}\\frac{\\sin 3x}{2x}$ 의 값을 추정하세요. (분수로 써도 됩니다)',
        hint: '$x = \\pm0.001$ 일 때 값이 1.4999978입니다.',
        why: '양쪽에서 모두 1.5 $= \\frac32$ 로 모입니다. 숫자 3과 2가 어디서 나왔는지 눈여겨 두세요. $\\sin 3x$ 는 0 근처에서 기울기 3으로, $2x$ 는 기울기 2로 0에서 출발합니다.' } },

    { tag: '숫자로 먼저', title: '그래프로 보면 구멍 하나',
      html: `<p>같은 식을 그래프로 그리면 $x = 0$ 자리에만 구멍이 뚫린 매끄러운 곡선입니다.</p>`,
      mount: el => createGraph(el, { x: [-1.2, 1.2], y: [-0.3, 2], width: 460, height: 250,
        draw: g => { g.fn(sin3, COL.sec, 2.5); g.dot(0, 1.5, COL.sec, 5, true); return `${c(COL.sec, '$y = \\frac{\\sin 3x}{2x}$')}: $x = 0$ 에서만 정의되지 않습니다.`; } }) },

    { tag: '왜 필요한가', title: '0/0은 무엇이든 될 수 있다',
      html: `<p>$\\frac00$ 꼴을 ${term('부정형', 'indeterminate form')}이라고 부릅니다. "정해지지 않은 꼴"이라는 뜻입니다. 아래 식들은 모두 $x \\to 0$ 에서 $\\frac00$ 꼴인데 극한은 제각각입니다.</p>
        ${zzTable}
        <p>그러니 $\\frac00$ 이라는 꼴만 보고는 답을 알 수 없고, 분자와 분모가 0으로 가는 <b>빠르기</b>를 비교해야 합니다. 다항식이면 인수분해로 공통인수를 약분해 왔습니다. 하지만 $\\sin 3x$, $e^x - 1$, $\\ln x$ 같은 함수는 인수분해할 수 없습니다. 모든 매끄러운 함수에 통하는 방법이 필요합니다.</p>` },

    { tag: '직접 해 보기', title: '높이의 비 = 기울기의 비',
      html: `<p>${c(COL.f, '곡선 $f$')}(분자)와 ${c(COL.df, '곡선 $g$')}(분모)는 같은 점에서 0이 되고, 점선은 각자의 접선입니다. "확대"를 올려 보세요.</p>
        <p>확대할수록 두 곡선이 접선처럼 보이고, 두 막대 높이의 비가 <b>접선 기울기의 비</b>로 모입니다. 마지막 쌍 $(1 - \\cos x)/x^2$ 은 두 접선이 모두 수평이라 특별하며, 뒤에서 다룹니다.</p>`,
      mount: el => createGraph(el, { state: { which: 'sin3', z: 0 },
        controls: `<label class="row">함수 쌍 <select data-s="which">${Object.entries(PAIRS).map(([k, P]) => `<option value="${k}">${P.name}</option>`).join('')}</select></label>
          <label class="row">확대 <input type="range" min="0" max="12" step="0.1" data-s="z"></label>`,
        view: s => { const a = PAIRS[s.which].a, w = 2 / 2 ** s.z; return { x: [a - w, a + w], y: [-w * ASPECT * 1.6, w * ASPECT * 1.6] }; },
        draw: lhDraw }) },

    { tag: '유도', title: '선형 근사로 이유 보기',
      html: `<p>그림에서 본 것을 식으로 옮깁니다. $f(a) = g(a) = 0$ 이고 두 함수가 $a$ 에서 미분 가능하며 $g'(a) \\ne 0$ 이라고 합시다. 도구는 직전 레슨의 선형 근사 하나입니다.</p>`,
      mount: el => createGraph(el, { x: [-0.6, 0.6], y: [-0.9, 0.9], width: 420, height: 270,
        draw: g => { g.fn(x => Math.sin(3 * x), COL.f, 2.5); g.fn(x => 2 * x, COL.df, 2.5); g.line(0, 0, 3, COL.f, 1.2, [6, 4]);
          g.segment(0.2, 0, 0.2, Math.sin(0.6), COL.f, 4); g.segment(0.21, 0, 0.21, 0.4, COL.df, 4); g.dot(0, 0, COL.f, 5);
          return `${c(COL.f, '$\\sin 3x \\approx 3x$')} · ${c(COL.df, '$2x$')}`; } }),
      steps: [
        `<b>1단계.</b> $a$ 근처에서 선형 근사: ${c(COL.f, "$f(x) \\approx f(a) + f'(a)(x - a)$")}. 그런데 $f(a) = 0$ 이므로 $f(x) \\approx f'(a)(x - a)$.`,
        `<b>2단계.</b> 분모도 마찬가지: ${c(COL.df, "$g(x) \\approx g'(a)(x - a)$")}.`,
        '<b>3단계.</b> 나누면 공통인 $(x - a)$ 가 약분됩니다($x \\ne a$ 이므로 가능): $$\\frac{f(x)}{g(x)} \\approx \\frac{f\'(a)(x - a)}{g\'(a)(x - a)} = \\frac{f\'(a)}{g\'(a)}.$$',
        '<b>4단계.</b> $x \\to a$ 이면 선형 근사의 오차가 $(x - a)$ 보다 빨리 사라지므로 "≈"가 극한에서 "="가 됩니다: $$\\lim_{x\\to a}\\frac{f(x)}{g(x)} = \\frac{f\'(a)}{g\'(a)}.$$',
        '<b>확인.</b> $\\frac{\\sin 3x}{2x}$: $f\'(0) = 3\\cos 0 = 3$, $g\'(0) = 2$. 비는 $\\frac32$, 표의 1.5와 같습니다. 인수분해 대신 "공통인수 $(x - a)$"를 선형 근사가 만들어 준 셈입니다.',
      ] },

    { tag: '일반화', title: '로피탈 정리',
      html: `<p>앞의 유도를 다듬으면, 기울기를 $a$ 에서 계산하는 대신 도함수의 비의 <b>극한</b>을 쓰는 더 강한 형태가 됩니다. 이렇게 해 두면 $f'(a)$, $g'(a)$ 가 다시 0이 되는 경우에도 같은 정리를 거듭 쓸 수 있습니다.</p>
        <p class="big-idea">$$\\lim_{x\\to a}\\frac{f(x)}{g(x)} = \\lim_{x\\to a}\\frac{f'(x)}{g'(x)}$$</p>
        <p>조건을 하나씩 읽어 봅시다.</p>`,
      steps: [
        '<b>부정형일 것.</b> $x \\to a$ 에서 분자와 분모가 둘 다 0으로 가거나($\\frac00$), 둘 다 $\\pm\\infty$ 로 가야 합니다($\\frac{\\infty}{\\infty}$). 이 조건이 가장 중요하고 가장 자주 잊힙니다.',
        '<b>미분 가능할 것.</b> $a$ 근처(그 점 자체는 빼도 됨)에서 $f$ 와 $g$ 가 미분 가능하고, $g\'(x) \\ne 0$ 이어야 합니다.',
        '<b>우변의 극한이 있을 것.</b> $\\lim \\frac{f\'}{g\'}$ 가 존재하거나(또는 $\\pm\\infty$) 해야 결론이 나옵니다. 없으면 정리는 아무것도 말하지 않습니다.',
        '<b>각각 미분.</b> $\\frac{f\'}{g\'}$ 는 분자와 분모를 <b>따로</b> 미분한 것입니다. $\\left(\\frac fg\\right)\'$, 곧 몫의 미분법이 아닙니다.',
        '<b>$a$ 의 자리.</b> $a$ 는 유한한 수뿐 아니라 $\\pm\\infty$ 여도 되고, 한쪽 극한($a^+$, $a^-$)이어도 됩니다.',
      ] },

    { tag: '숫자로 먼저', title: '한 번으로 안 될 때',
      html: `<p>$\\dfrac{1 - \\cos x}{x^2}$ 에 정리를 쓰면 $\\dfrac{\\sin x}{2x}$ 가 되는데, 이것도 $x = 0$ 에서 $\\frac00$ 입니다. 두 함수 모두 0에서 <b>기울기 0</b>으로, 곧 수평으로 출발하기 때문입니다. 1차 정보(기울기)로는 빠르기를 비교할 수 없습니다.</p>
        <p>그럴 때는 한 번 더 씁니다: $\\dfrac{\\cos x}{2} \\to \\dfrac12$. 이번에는 휘는 정도(이계도함수)의 비교입니다. 숫자로 확인하면 정말 0.5로 모입니다.</p>
        ${cosTable}`,
      check: { kind: 'numeric', answer: 2, tol: 1e-3, expected: '2',
        prompt: '$\\displaystyle\\lim_{x\\to0}\\frac{1 - \\cos 2x}{x^2}$ 은?',
        hint: '한 번 미분하면 $\\frac{2\\sin 2x}{2x}$ 로 여전히 $\\frac00$ 입니다. 한 번 더 미분하세요.',
        why: '한 번: $\\frac{2\\sin 2x}{2x}$, 두 번: $\\frac{4\\cos 2x}{2} \\to \\frac42 = 2$. 확인: $x = 0.01$ 이면 $\\frac{1 - \\cos 0.02}{0.0001} = 1.99993\\ldots$ 입니다.' } },

    { tag: '일반화', title: '∞/∞ 꼴과 성장 속도',
      html: `<p>로피탈 정리는 분자와 분모가 둘 다 무한히 커질 때도 성립합니다. 이때는 "누가 더 빨리 커지나"를 비교하는 셈입니다. $x \\to \\infty$ 에서 $\\frac{x^2}{e^x}$ 를 봅시다.</p>
        ${expTable}`,
      mount: el => createGraph(el, { x: [-0.5, 12], y: [-0.1, 0.8], width: 460, height: 230,
        draw: g => { g.fn(x => x * x / Math.exp(x), COL.sec, 2.5, null, 0, 12); g.dot(2, 4 / Math.exp(2), COL.sec, 5);
          return `${c(COL.sec, '$y = \\frac{x^2}{e^x}$')}: $x = 2$ 에서 가장 크고 그 뒤로 0으로 떨어집니다.`; } }) },

    { tag: '일반화', title: '지수 > 거듭제곱 > 로그',
      html: `<p>앞 카드의 $\\frac{x^2}{e^x}$ 에 정리를 두 번 쓰면 $\\dfrac{x^2}{e^x} \\to \\dfrac{2x}{e^x} \\to \\dfrac{2}{e^x} \\to 0$ 입니다. 거듭제곱의 지수가 아무리 커도 미분할 때마다 하나씩 줄어 결국 상수가 되지만, $e^x$ 는 미분해도 그대로입니다. 그래서 <b>지수함수는 어떤 거듭제곱보다 빨리 커지고</b>, 같은 방법으로 <b>거듭제곱은 로그보다 빨리 커집니다</b>.</p>`,
      check: { kind: 'numeric', answer: 0, tol: 1e-6, expected: '0',
        prompt: '$\\displaystyle\\lim_{x\\to\\infty}\\frac{\\ln x}{x}$ 는?',
        hint: '$\\frac{\\infty}{\\infty}$ 꼴입니다. $\\ln x$ 와 $x$ 를 각각 미분하세요.',
        why: '$\\frac{1/x}{1} = \\frac1x \\to 0$. $\\ln x$ 도 끝없이 커지지만 $x$ 보다 훨씬 느립니다. $x = 10^6$ 이어도 $\\ln x \\approx 13.8$ 뿐입니다.' } },

    { tag: '일반화', title: '다른 부정형은 분수로 바꾼다',
      html: '<p>$\\frac00$, $\\frac{\\infty}{\\infty}$ 말고도 부정형이 있습니다. 로피탈 정리는 분수 꼴에만 쓸 수 있으므로, 먼저 식을 분수로 바꿉니다. 꼴마다 요령이 있습니다.</p>',
      steps: [
        '<b>$0 \\cdot \\infty$:</b> 한쪽을 분모로 내립니다. $x\\ln x = \\dfrac{\\ln x}{1/x}$ 로 쓰면 $x \\to 0^+$ 에서 $\\frac{-\\infty}{\\infty}$ 꼴이 됩니다. 어느 쪽을 내릴지는 미분이 쉬워지는 쪽으로 고릅니다.',
        '<b>$\\infty - \\infty$:</b> 통분해 하나의 분수로 만듭니다. $\\dfrac1x - \\dfrac1{\\sin x} = \\dfrac{\\sin x - x}{x\\sin x}$ 는 $x \\to 0$ 에서 $\\frac00$ 꼴입니다.',
        '<b>$1^\\infty$, $0^0$, $\\infty^0$:</b> 지수에 변수가 있으면 로그를 씌웁니다. $y = (1 + x)^{1/x}$ 이면 $\\ln y = \\dfrac{\\ln(1 + x)}{x}$, 이것은 $\\frac00$ 꼴이고 로피탈 정리로 $\\dfrac{1/(1+x)}{1} \\to 1$. 따라서 $y \\to e^1 = e$.',
        '공통 원칙: 꼴을 바꾼 뒤 <b>다시 대입해 부정형인지 확인</b>하고 나서 정리를 씁니다.',
      ] },

    { tag: '흔한 오해', title: '쓰는 법에 대한 오해',
      html: `<div class="note warn"><b>오해 1. "몫의 미분법을 쓰는 것이다"</b>
          $\\left(\\frac fg\\right)' = \\frac{f'g - fg'}{g^2}$ 가 아니라 $\\frac{f'}{g'}$, 분자와 분모를 각각 미분합니다. 몫의 미분법은 $\\frac fg$ 라는 함수의 기울기를 구할 때 쓰는 것이고, 여기서 구하는 것은 함수의 값(극한)입니다.</div>
        <div class="note warn"><b>오해 2. "극한 문제라면 일단 로피탈 정리를 쓴다"</b>
          부정형일 때만 씁니다. $\\displaystyle\\lim_{x\\to1}\\frac{x^2 + 1}{x + 1}$ 은 대입하면 $\\frac22 = 1$ 입니다. 여기에 정리를 쓰면 $\\frac{2x}{1} \\to 2$ 라는 틀린 답이 나옵니다. 언제나 먼저 대입해 꼴을 확인합니다.</div>`,
      check: { kind: 'choice', answer: 2, expected: '2',
        choices: ['$\\displaystyle\\lim_{x\\to0}\\frac{e^x - 1}{x}$', '$\\displaystyle\\lim_{x\\to\\infty}\\frac{x^3}{e^x}$', '$\\displaystyle\\lim_{x\\to0}\\frac{\\cos x}{x + 1}$', '$\\displaystyle\\lim_{x\\to1}\\frac{\\ln x}{x - 1}$'],
        prompt: '다음 중 로피탈 정리를 <b>쓰면 안 되는</b> 극한은?',
        hint: '각각에 대입해 보세요. $\\frac00$ 이나 $\\frac{\\infty}{\\infty}$ 가 아닌 것은?',
        why: '$\\frac{\\cos 0}{0 + 1} = 1$ 로 바로 값이 나오므로 부정형이 아닙니다. 정리를 쓰면 $\\frac{-\\sin x}{1} \\to 0$ 이라는 틀린 답이 나옵니다. 나머지는 $\\frac00$ (첫째, 넷째)이나 $\\frac{\\infty}{\\infty}$ (둘째) 꼴입니다.' } },

    { tag: '흔한 오해', title: '결론에 대한 오해',
      html: `<div class="note warn"><b>오해 3. "$\\frac{f'}{g'}$ 의 극한이 없으면 원래 극한도 없다"</b>
          정리는 한 방향만 말합니다. $\\displaystyle\\lim_{x\\to\\infty}\\frac{x + \\sin x}{x}$ 는 $\\frac{\\infty}{\\infty}$ 꼴이고, $\\frac{f'}{g'} = 1 + \\cos x$ 는 0과 2 사이를 끝없이 오가 극한이 없습니다. 하지만 원래 식은 $1 + \\frac{\\sin x}{x} \\to 1$ 입니다. 정리가 막히면 다른 방법을 찾습니다.</div>
        <div class="note warn"><b>오해 4. "$\\frac{\\sin x}{x} \\to 1$ 도 로피탈 정리로 증명된다"</b>
          계산은 맞지만 논리가 돕니다. $(\\sin x)' = \\cos x$ 를 유도할 때 이미 $\\frac{\\sin x}{x} \\to 1$ 을 썼기 때문입니다. 답을 확인하는 데는 써도 되지만, 그 극한의 증명은 넓이 비교(조임 정리)로 해야 합니다.</div>` },

    { tag: '풀이 예제', title: '두 번 적용하기',
      html: '<p>문제: $\\displaystyle\\lim_{x\\to0}\\frac{e^x - 1 - x}{x^2}$ 를 구하라. 먼저 직접 해 본 뒤 단계를 펼쳐 보세요.</p>',
      steps: [
        '꼴 확인: $x = 0$ 이면 분자 $1 - 1 - 0 = 0$, 분모 0. $\\frac00$ 꼴입니다.',
        '한 번 적용: $\\dfrac{e^x - 1}{2x}$. 다시 대입하면 $\\frac{0}{0}$ 입니다. 분자 $e^x - 1 - x$ 는 0에서 기울기도 0이라(접선이 $y = 0$) 한 번으로는 안 됩니다.',
        '두 번 적용: $\\dfrac{e^x}{2}$. 이제 대입하면 $\\dfrac{e^0}{2} = \\dfrac12$.',
        '숫자 점검: $x = 0.01$ 이면 $\\frac{e^{0.01} - 1.01}{0.0001} = \\frac{0.0000501670\\ldots}{0.0001} \\approx 0.50167$. 0.5에 가깝습니다.',
        '해석: $e^x - (1 + x)$ 는 $e^x$ 와 그 접선(선형 근사)의 차이, 곧 선형 근사의 오차입니다. 그 오차가 $\\frac12 x^2$ 처럼 줄어든다는 뜻이고, 직전 레슨의 $\\frac{f\'\'(0)}{2}h^2$ 과 정확히 맞습니다.',
      ] },

    { tag: '풀이 예제', title: '0 · ∞ 꼴',
      html: '<p>문제: $\\displaystyle\\lim_{x\\to0^+} x\\ln x$ 를 구하라.</p>',
      mount: el => createGraph(el, { x: [-0.1, 1.2], y: [-0.5, 0.2], width: 440, height: 230,
        draw: g => { g.fn(x => x * Math.log(x), COL.sec, 2.5, null, 1e-6, 1.2); g.dot(0, 0, COL.sec, 5, true); g.dot(1 / Math.E, -1 / Math.E, COL.f, 4);
          return `${c(COL.sec, '$y = x\\ln x$')}: 0 쪽으로 가면 높이가 0으로 돌아옵니다.`; } }),
      steps: [
        '꼴 확인: $x \\to 0^+$ 이면 $x \\to 0$, $\\ln x \\to -\\infty$. $0 \\cdot (-\\infty)$ 꼴이라 바로는 정리를 쓸 수 없습니다.',
        '분수로 바꾸기: $x\\ln x = \\dfrac{\\ln x}{1/x}$. 이제 $\\frac{-\\infty}{\\infty}$ 꼴입니다. (반대로 $\\frac{x}{1/\\ln x}$ 로 내리면 미분이 복잡해집니다.)',
        '각각 미분: $\\dfrac{(\\ln x)\'}{(1/x)\'} = \\dfrac{1/x}{-1/x^2} = -x$.',
        '극한: $\\displaystyle\\lim_{x\\to0^+}(-x) = 0$. 따라서 $\\lim_{x\\to0^+} x\\ln x = 0$.',
        '해석: $x$ 가 0으로 가는 힘이 $\\ln x$ 가 $-\\infty$ 로 가는 힘보다 셉니다. 숫자로 $x = 0.001$ 이면 $0.001 \\times (-6.908) \\approx -0.0069$ 입니다.',
      ] },

    { tag: 'AI 연결', title: '엔트로피의 0 · log 0, 그리고 수치 안정성',
      html: `<p><b>엔트로피와 교차 엔트로피.</b> 확률분포의 엔트로피 $H(p) = -\\sum_i p_i\\log p_i$ 에서 확률이 0인 항은 $0\\cdot\\log 0$ 이 됩니다. 방금 구한 극한 $\\lim_{p\\to0^+} p\\log p = 0$ 덕분에 이 항을 0으로 정의하고, 원-핫 레이블의 교차 엔트로피 손실이 잘 정의됩니다. 라이브러리의 <code>xlogy</code>, <code>torch.special.entr</code> 가 이 규칙을 구현합니다.</p>
        <p><b>수치 안정성.</b> 로피탈 정리는 $\\frac{e^x - 1}{x} \\to 1$ 이라고 말하지만, 컴퓨터로 <code>(exp(x) - 1) / x</code> 를 $x = 10^{-12}$ 에서 계산하면 비슷한 두 수의 뺄셈에서 유효숫자가 사라져 엉뚱한 값이 나옵니다. 그래서 <code>expm1</code>, <code>log1p</code>, <code>logsumexp</code> 같은 함수가 따로 있습니다.</p>
        <p><b>성장 속도.</b> $e^x$ 가 어떤 다항식보다 빨리 커지므로, softmax $\\frac{e^{z_i}}{\\sum_j e^{z_j}}$ 는 가장 큰 로짓이 조금만 커도 거의 전부를 가져갑니다.</p>` },
  ],
  extras: [
    { kind: 'code', title: '극한은 1인데 컴퓨터는?',
      html: '<p>$\\frac{e^x - 1}{x}$ 를 그대로 계산할 때와 <code>expm1</code> 을 쓸 때를 비교하고, 0 확률이 있는 엔트로피를 안전하게 계산합니다.</p>',
      code: `import numpy as np

for x in [1e-2, 1e-6, 1e-10, 1e-14, 1e-16]:
    naive = (np.exp(x) - 1) / x
    safe = np.expm1(x) / x
    print(f"x={x:.0e}   그대로: {naive:.12f}   expm1: {safe:.12f}")

p = np.array([0.5, 0.5, 0.0])
with np.errstate(divide="ignore", invalid="ignore"):
    print("그대로 계산한 엔트로피:", -np.sum(p * np.log(p)))          # nan
print("0·log0 = 0 규칙 적용:", -np.sum(np.where(p > 0, p * np.log(np.where(p > 0, p, 1)), 0.0)))` },
    { kind: 'rigor', title: '코시 평균값 정리로 증명하기',
      html: `<p>본문의 유도는 $f'(a)$, $g'(a)$ 가 존재하고 $g'(a) \\ne 0$ 인 경우만 다룹니다. 도함수의 비의 <b>극한</b>을 쓰는 일반적인 형태는 다음 레슨의 평균값 정리를 두 함수로 늘린 정리로 증명합니다.</p>
        <p><b>코시 평균값 정리.</b> $f, g$ 가 $[a, x]$ 에서 연속, $(a, x)$ 에서 미분 가능하고 $g' \\ne 0$ 이면, 어떤 $c \\in (a, x)$ 에 대해 $\\dfrac{f(x) - f(a)}{g(x) - g(a)} = \\dfrac{f'(c)}{g'(c)}$.<br>
        (증명: $h(t) = [f(x) - f(a)]\\,g(t) - [g(x) - g(a)]\\,f(t)$ 는 $h(a) = h(x)$ 이므로 롤의 정리를 쓴다. 롤의 정리는 다음 레슨에서 다룹니다.)</p>
        <p><b>로피탈 정리($\\frac00$, 우극한).</b> $f(a) = g(a) = 0$ 이면 위 식은 $\\dfrac{f(x)}{g(x)} = \\dfrac{f'(c_x)}{g'(c_x)}$, $a \\lt c_x \\lt x$. $x \\to a^+$ 이면 $c_x \\to a^+$ 이므로 $\\lim\\frac{f'}{g'} = L$ 이면 $\\lim\\frac fg = L$. ∎ ($f, g$ 가 $a$ 에서 정의되지 않으면 $f(a) = g(a) = 0$ 으로 정의해 연속으로 만든 뒤 같은 논증을 씁니다.)</p>
        <p><b>주의.</b> 역은 성립하지 않습니다. $\\lim_{x\\to\\infty}\\frac{x + \\sin x}{x} = 1$ 이지만 $\\frac{f'}{g'} = 1 + \\cos x$ 는 극한이 없습니다. $\\frac{f'}{g'}$ 의 극한이 없다고 원래 극한이 없는 것은 아닙니다.</p>` },
  ],
  practice: { count: 7, generators },
};
