// C1-U1 극한과 연속 · 레슨 2: 극한 계산하기 (대입 → 인수분해 → 유리화)
// 카드형(2026-12-01): 숫자로 먼저 → 확대 렌즈 → 극한 법칙 → 세 가지 결과 분류 → 인수분해·유리화 유도 → 오해 순서.
// 범위: 0/0 꼴을 대수적으로 푸는 기법까지. 연속의 정의는 c1u1-03, 무한대에서의 극한은 c1u1-04.
import { createGraph, COL, fmt } from '../../js/viz/graph.js';
import { randInt, nonzero, pick, shuffle } from '../../js/practice/engine.js';
import { terms } from '../../js/core/term.js';

const term = terms();
const c = (col, s) => `<span style="color:${col}">${s}</span>`; // 그림 속 색과 같은 색으로 글자 칠하기
const sgn = (b) => (b < 0 ? `- ${-b}` : `+ ${b}`);
const xs = b => (b ? `x ${sgn(b)}` : 'x'); // "x + 3", "x - 2", 상수가 0이면 "x"
const gcd = (p, q) => (q ? gcd(q, p % q) : Math.abs(p));
// p/q 를 기약분수로(분모는 양수). 정수면 정수로
const frac = (p, q) => { const g = gcd(p, q) * Math.sign(q), n = p / g, d = q / g; return d === 1 ? `${n}` : `\\dfrac{${n}}{${d}}`; };

// ---------- 숫자로 먼저: (√(x+4) − 2)/x, x → 0 ----------
const rt = x => (Math.sqrt(x + 4) - 2) / x;
const XS = [0.1, 0.01, 0.001];
const rtTable = `<table class="numtab">
  <tr><th>$x$</th>${XS.map(x => `<td>${-x}</td>`).join('')}${XS.slice().reverse().map(x => `<td>${x}</td>`).join('')}</tr>
  <tr><th>$\\dfrac{\\sqrt{x+4} - 2}{x}$</th>${XS.map(x => `<td>${rt(-x).toFixed(6)}</td>`).join('')}${XS.slice().reverse().map(x => `<td>${rt(x).toFixed(6)}</td>`).join('')}</tr></table>`;

// 확대 렌즈: x=0 주변을 확대하면 구멍 난 곡선이 직선처럼 보이고 그 높이가 극한값
function zoomDraw(g, s) {
  g.fn(rt, COL.f, 2.5);
  g.dot(0, 0.25, COL.f, 5, true);
  g.hline(0.25, COL.df, 1);
  return `확대 배율 ×${fmt(2 ** s.z, 0)} · ${c(COL.df, '구멍의 높이 = 0.25')}<br><span class="muted">확대할수록 곡선은 직선처럼 보이지만 구멍은 그대로 남습니다.</span>`;
}

// c/0 꼴: 1/(x−1)² 은 x = 1 근처에서 한없이 커진다
function blowDraw(g) {
  const f = x => 1 / ((x - 1) * (x - 1));
  g.fn(f, COL.f, 2.5, null, g.X[0], 1 - 1e-4); g.fn(f, COL.f, 2.5, null, 1 + 1e-4, g.X[1]);
  g.vline(1, COL.df, 1.5);
  return `$x = 1$ 을 넣으면 $\\frac{1}{0}$. 분자는 1에 머무는데 분모만 0으로 줄어 값이 ${c(COL.df, '세로 점선')} 근처에서 치솟습니다.`;
}

// 인수분해: (x² − 5x + 6)/(x − 2) = x − 3 에서 (2, −1)만 빠진 직선
function factorDraw(g, s) {
  const f = x => (x * x - 5 * x + 6) / (x - 2);
  g.fn(f, COL.f, 2.5);
  g.dot(2, -1, COL.f, 6, true);
  if (s.showLine) g.fn(x => x - 3, COL.tan, 1.5, [6, 4]);
  return `구멍 $(2, -1)$: 극한은 $-1$ 입니다.${s.showLine ? `<br>${c(COL.tan, '점선 $y = x - 3$')}은 구멍만 빼고 원래 그래프와 완전히 겹칩니다.` : ''}`;
}

// 유리화 전후: 두 식의 그래프는 x = 0만 빼고 같다
function conjDraw(g, s) {
  g.fn(rt, COL.f, 3);
  if (s.after) g.fn(x => 1 / (Math.sqrt(x + 4) + 2), COL.tan, 1.5, [6, 4]);
  g.dot(0, 0.25, COL.f, 6, true);
  return s.after ? `${c(COL.tan, '점선')}: $\\dfrac{1}{\\sqrt{x+4} + 2}$ 는 $x = 0$ 에서도 정의되어 값 $\\frac14$ 를 가집니다.` : '유리화 전: $x = 0$ 에서 정의되지 않음';
}

// 풀이 예제: (x² − 9)/(x² − x − 6) — x = 3은 구멍, x = −2는 약분되지 않아 수직 점근선
function ex1Draw(g) {
  const f = x => (x * x - 9) / (x * x - x - 6);
  g.fn(f, COL.f, 2.5);
  g.dot(3, 1.2, COL.f, 6, true); g.text(3, 1.2, '(3, 1.2)', COL.f);
  g.vline(-2, COL.df, 1.5);
  return `$x = 3$ 은 약분되어 구멍이 되고, 약분되지 않는 $x = -2$ 에서는 ${c(COL.df, '세로 점선')} 근처에서 값이 치솟습니다($\\frac{c}{0}$ 꼴).`;
}

// ---------- 연습 문제 ----------
const WHY = [ // [질문, 정답, 오답들, 해설]
  ['$\\dfrac{x^2 - 9}{x - 3}$ 에서 $x = 3$ 을 넣으면 $\\frac00$ 이 된다. 분자가 $(x - 3)$ 으로 나누어떨어질 것을 미리 알 수 있는 이유는?',
    '분자가 $x = 3$ 에서 0이므로 인수정리에 의해 $(x - 3)$ 을 인수로 갖기 때문',
    ['분모와 분자는 항상 같은 인수를 갖기 때문', '$\\frac00 = 1$ 이기 때문', '제곱식은 항상 인수분해되기 때문'],
    '다항식 $p(x)$ 가 $p(3) = 0$ 이면 $p(x) = (x - 3)q(x)$ 꼴로 쓸 수 있습니다(인수정리). 그래서 분자와 분모가 동시에 0이 되는 $\\frac00$ 꼴에서는 공통 인수 $(x - 3)$ 을 찾을 수 있습니다.'],
  ['$\\dfrac{\\sqrt{x + 9} - 3}{x}$ 에 켤레식 $\\sqrt{x + 9} + 3$ 을 위아래에 곱하는 이유는?',
    '$(\\sqrt{x+9} - 3)(\\sqrt{x+9} + 3) = x$ 가 되어 분모의 $x$ 와 약분할 인수가 드러나기 때문',
    ['근호를 없애면 항상 극한이 0이 되기 때문', '분모를 0이 아니게 만들기 위해', '켤레식을 곱하면 식의 값이 바뀌어 계산이 쉬워지기 때문'],
    '$(a - b)(a + b) = a^2 - b^2$ 를 이용하면 분자가 $(x + 9) - 9 = x$ 가 됩니다. 숨어 있던 인수 $x$ 가 드러나 분모와 약분되고, 남은 $\\frac{1}{\\sqrt{x+9}+3}$ 에는 대입할 수 있습니다. 위아래에 같은 것을 곱했으니 식의 값은 그대로입니다.'],
  ['$\\displaystyle\\lim_{x\\to2}\\frac{x + 1}{(x - 2)^2}$ 처럼 대입하면 $\\frac{3}{0}$ 이 나오는 경우, 약분으로 해결되지 않는 이유는?',
    '분자는 0이 아닌 3에 머무르므로 분모와 공통 인수 $(x - 2)$ 가 없고, 값이 한없이 커지기 때문',
    ['$\\frac30 = 0$ 이므로 극한이 0이기 때문', '$\\frac30$ 은 $\\frac00$ 과 같은 부정형이기 때문', '분모를 전개하면 약분할 수 있기 때문'],
    '분자가 0이 아니면 $(x - 2)$ 를 인수로 가질 수 없습니다. 분모만 0으로 줄어드니 몫의 크기는 한없이 커지고, 극한은 유한한 값으로 존재하지 않습니다.'],
  ['$\\lim f = 0$, $\\lim g = 0$ 일 때 몫의 법칙 $\\lim\\frac{f}{g} = \\frac{\\lim f}{\\lim g}$ 를 쓸 수 없는 이유는?',
    '몫의 법칙은 분모의 극한이 0이 아닐 때만 성립하기 때문',
    ['분자의 극한이 0이면 어떤 법칙도 쓸 수 없기 때문', '$\\frac00 = 0$ 이기 때문', '극한 법칙은 다항식에만 쓰기 때문'],
    '$\\frac{\\lim f}{\\lim g}$ 가 $\\frac00$ 이 되어 아무 값도 아닙니다. 이때 실제 극한은 함수마다 달라서(1/4, −1, 존재하지 않음 등) 식을 변형해 확인해야 합니다.'],
];

const generators = [
  rng => { // 다항식: 바로 대입
    const a = randInt(rng, -3, 3), p = nonzero(rng), q = randInt(rng, -5, 5), r = randInt(rng, -5, 5);
    const L = p * a * a + q * a + r;
    return {
      kind: 'numeric', answer: L, expected: String(L),
      prompt: `$\\displaystyle\\lim_{x\\to ${a}} \\left(${p === 1 ? '' : p === -1 ? '-' : p}x^2${q ? ` ${q < 0 ? '-' : '+'} ${Math.abs(q) === 1 ? '' : Math.abs(q)}x` : ''}${r ? ` ${sgn(r)}` : ''}\\right)$ 는?`,
      hints: ['다항식은 어디서나 연속이므로 그냥 대입하면 됩니다.', `$${p}(${a})^2 + (${q})(${a}) + (${r})$`],
      solution: `대입하면 $${L}$`,
    };
  },
  rng => { // 인수분해: (x - a)(x - b) / (x - a) → a - b
    const a = nonzero(rng, -4, 4), b = randInt(rng, -4, 4);
    const B = -(a + b), C = a * b, L = a - b;
    return {
      kind: 'numeric', answer: L, expected: String(L),
      prompt: `$\\displaystyle\\lim_{x\\to ${a}} \\frac{x^2 ${B ? (Math.abs(B) === 1 ? (B < 0 ? '- ' : '+ ') : sgn(B)) + 'x' : ''} ${C ? sgn(C) : ''}}{x ${sgn(-a)}}$ 는?`,
      hints: ['대입하면 $\\frac00$ 꼴입니다. 분자를 인수분해하세요.', `분자 $= (x ${sgn(-a)})(${xs(-b)})$`],
      solution: `$\\dfrac{(x ${sgn(-a)})(${xs(-b)})}{x ${sgn(-a)}} = ${xs(-b)} \\to ${b ? `${a} ${sgn(-b)} = ` : ''}${L}$`,
    };
  },
  rng => { // 유리화: (sqrt(x + k^2) - k)/x → 1/(2k)
    const k = pick(rng, [1, 2, 3, 4, 5]), L = 1 / (2 * k);
    return {
      kind: 'numeric', answer: L, tol: 0.001, expected: String(L),
      prompt: `$\\displaystyle\\lim_{x\\to 0} \\frac{\\sqrt{x + ${k * k}} - ${k}}{x}$ 는? <span class="muted">(분수나 소수, 예: <code>0.25</code>)</span>`,
      check: s => { const t = String(s).trim(); const v = t.includes('/') ? t.split('/').reduce((a, b) => +a / +b) : parseFloat(t); return Math.abs(v - L) < 1e-3; },
      hints: ['근호가 있는 $\\frac00$ 꼴은 켤레식 $\\sqrt{\\ } + ' + k + '$ 를 위아래에 곱합니다.', `분자가 $(x + ${k * k}) - ${k * k} = x$ 가 됩니다.`],
      solution: `$\\dfrac{x}{x(\\sqrt{x + ${k * k}} + ${k})} = \\dfrac{1}{\\sqrt{x + ${k * k}} + ${k}} \\to \\dfrac{1}{${2 * k}}$`,
    };
  },
  rng => { // 전략 고르기
    const cases = [
      { tex: '\\lim_{x\\to2}(3x^3 - x)', ans: 0 },
      { tex: '\\lim_{x\\to3}\\frac{x^2 - 9}{x - 3}', ans: 1 },
      { tex: '\\lim_{x\\to0}\\frac{\\sqrt{x + 9} - 3}{x}', ans: 2 },
      { tex: '\\lim_{x\\to1}\\frac{1}{(x - 1)^2}', ans: 3 },
      { tex: '\\lim_{x\\to-1}\\frac{x^2 + 3x + 2}{x + 1}', ans: 1 },
    ];
    const cs = pick(rng, cases);
    const choices = ['바로 대입', '인수분해 후 약분', '켤레식으로 유리화', '극한이 무한대로 발산'];
    return {
      kind: 'choice', choices, answer: String(cs.ans), expected: String(cs.ans),
      prompt: `$\\displaystyle ${cs.tex}$ 를 구하는 데 가장 알맞은 전략은?`,
      hints: ['먼저 대입해 보세요. 값이 나오면 끝, $\\frac00$ 이면 식을 변형, $\\frac{\\text{0이 아닌 수}}{0}$ 이면 발산입니다.'],
      solution: choices[cs.ans],
    };
  },
  rng => { // 여러 단계: 분자·분모를 모두 인수분해 → (x − b)/(x + a), x → a
    const a = nonzero(rng, -4, 4);
    let b; do b = randInt(rng, -4, 4); while (b === a || b === -a);
    const num = a - b, den = 2 * a, L = num / den;
    const B = -(a + b), C = a * b;
    const numTex = `x^2 ${B ? (Math.abs(B) === 1 ? (B < 0 ? '- ' : '+ ') : sgn(B) + '') + 'x' : ''} ${C ? sgn(C) : ''}`;
    return {
      kind: 'numeric', answer: L, tol: 1e-3, expected: `${num}/${den}`,
      prompt: `$\\displaystyle\\lim_{x\\to ${a}} \\frac{${numTex}}{x^2 - ${a * a}}$ 는? <span class="muted">(분수 가능, 예: <code>-3/4</code>)</span>`,
      hints: [
        `1단계: 대입하면 분자 $= 0$, 분모 $= 0$ 이므로 둘 다 $(x ${sgn(-a)})$ 를 인수로 가집니다.`,
        `2단계: 분자 $= (x ${sgn(-a)})(${xs(-b)})$, 분모 $= (x ${sgn(-a)})(x ${sgn(a)})$`,
        `3단계: 약분하면 $\\dfrac{${xs(-b)}}{x ${sgn(a)}}$, 이제 $x = ${a}$ 를 대입하세요.`,
      ],
      solution: `$\\dfrac{(x ${sgn(-a)})(${xs(-b)})}{(x ${sgn(-a)})(x ${sgn(a)})} = \\dfrac{${xs(-b)}}{x ${sgn(a)}} \\to \\dfrac{${num}}{${den}}${frac(num, den) === `\\dfrac{${num}}{${den}}` ? '' : ` = ${frac(num, den)}`}$`,
    };
  },
  rng => { // "왜?" 개념 문제
    const [prompt, right, wrongs, why] = pick(rng, WHY);
    const choices = shuffle(rng, [right, ...wrongs]);
    const k = String(choices.indexOf(right));
    return { kind: 'choice', choices, answer: k, expected: k, prompt, hints: ['$\\frac00$ 은 "공통 인수가 숨어 있다"는 신호이고, $\\frac{c}{0}$ ($c \\ne 0$)은 "값이 한없이 커진다"는 신호입니다.'], solution: why };
  },
];

export default {
  id: 'c1u1-02',
  title: '극한 계산하기: 대입·인수분해·유리화',
  skill: 'c1u1.limit-compute',
  cards: [
    { tag: '생각해 보기', title: '근호가 있는 0/0',
      html: `<p>$\\dfrac{\\sqrt{x + 4} - 2}{x}$ 에 $x = 0$ 을 넣으면 분자는 $\\sqrt4 - 2 = 0$, 분모도 0이라 $\\frac00$ 이 됩니다.</p>
        <p>지난 레슨에서 $\\frac00$ 은 "답이 없다"가 아니라 "더 살펴보라"는 신호라고 했습니다. 이번에는 인수분해도 바로 보이지 않습니다. $x$ 가 0에 다가갈 때 이 식은 어떤 값으로 모일까요? 0일까요, 1일까요, 아니면 다른 값일까요?</p>` },

    { tag: '왜 필요한가', title: '표 대신 식으로 확정하기',
      html: `<p>지난 레슨에서는 0에 가까운 수를 넣어 표를 만들고 극한을 <b>추측</b>했습니다. 하지만 $\\sin(\\pi/x)$ 의 예처럼 표는 우리를 속일 수 있습니다. 게다가 표로는 "0.2500…" 이 정확히 $\\frac14$ 인지, $0.2500001$ 인지 알 수 없습니다.</p>
        <p>이번 레슨의 목표는 극한을 <b>식으로 정확히</b> 계산하는 것입니다. 전략은 단순합니다. 먼저 대입해 보고, 대입이 막히면 막힌 원인을 식에서 찾아 없앤 다음 다시 대입합니다. 이 순서를 익히면 다음 단원에서 도함수를 정의로 계산할 때 그대로 쓸 수 있습니다.</p>` },

    { tag: '숫자로 먼저', title: '0 근처에서 계산한 값',
      html: `<p>그래도 먼저 숫자로 감을 잡아 둡시다. 0의 양쪽에서 계산한 값입니다.</p>
        ${rtTable}
        <p>왼쪽에서는 0.2516, 0.25016, 0.250016으로 위에서 내려오고, 오른쪽에서는 0.2485, 0.24984, 0.249984로 아래에서 올라옵니다. 양쪽이 같은 값을 향하고 있습니다.</p>`,
      check: { kind: 'numeric', answer: 0.25, tol: 1e-9, expected: '1/4',
        prompt: '표가 가리키는 극한값을 분수로 쓰면? (예: <code>1/3</code>)',
        hint: '0.25를 분수로 바꾸면?',
        why: '값들이 0.25, 즉 $\\frac14$ 로 모입니다. 이것이 정확히 $\\frac14$ 라는 사실은 뒤의 "유리화" 카드에서 식으로 확인합니다.' } },

    { tag: '직접 해 보기', title: '확대 렌즈로 구멍 들여다보기',
      html: `<p>${c(COL.f, '곡선')}을 $x = 0$ 주변에서 점점 확대해 보세요. 곡선은 거의 직선처럼 보이지만, $x = 0$ 의 구멍은 아무리 확대해도 메워지지 않습니다.</p>
        <p>곡선이 구멍을 향해 지나는 높이가 ${c(COL.df, '가로 선')}의 높이 0.25입니다. "극한은 구멍의 높이"라는 지난 레슨의 그림이 그대로 성립합니다.</p>`,
      mount: el => createGraph(el, { state: { z: 0 }, controls: '<label class="row">확대 <input type="range" min="0" max="10" step="0.1" data-s="z"></label>', draw: zoomDraw,
        view: s => { const w = 4 / 2 ** s.z, h = 0.75 / 2 ** s.z; return { x: [-w, w], y: [0.25 - h, 0.25 + h] }; } }) },

    { tag: '일반화', title: '극한 법칙: 쪼개서 계산하기',
      html: `<p>복잡한 식의 극한을 계산하려면 식을 쪼갤 수 있어야 합니다. $\\lim_{x\\to a} f(x) = L$, $\\lim_{x\\to a} g(x) = M$ 이 둘 다 존재하면, 합·차·곱·몫·상수배의 극한은 각 극한을 그대로 합·차·곱·몫·상수배한 것과 같습니다. 이를 ${term('극한 법칙', 'limit laws')}이라고 합니다.</p>
        <p>직관은 간단합니다. $f(x)$ 가 $L$ 근처에 있고 $g(x)$ 가 $M$ 근처에 있으면, $f(x) + g(x)$ 는 $L + M$ 근처에 있을 수밖에 없습니다. 하나씩 읽어 봅시다.</p>`,
      steps: [
        '<b>합과 차.</b> $\\lim (f \\pm g) = L \\pm M$.',
        '<b>상수배.</b> $\\lim\\, k f = kL$. 예: $\\lim_{x\\to2} 3x = 3 \\cdot 2 = 6$.',
        '<b>곱.</b> $\\lim (f g) = LM$. 그래서 $\\lim_{x\\to a} x^n = a^n$ 이고, 다항식은 항마다 이 법칙을 써서 <b>그냥 대입</b>하면 됩니다.',
        '<b>몫.</b> $\\lim \\dfrac{f}{g} = \\dfrac{L}{M}$, <b>단 $M \\ne 0$ 일 때만</b>. 이 조건이 이번 레슨의 핵심입니다. $M = 0$ 이면 법칙을 쓸 수 없고, 그때 무엇을 할지가 나머지 카드의 내용입니다.',
      ] },

    { tag: '일반화', title: '대입했을 때 나오는 세 가지 결과',
      html: `<p>분수 꼴의 극한에 일단 대입해 보면 결과는 세 가지 중 하나입니다.</p>
        <p><b>① 보통의 수.</b> 분모가 0이 아니면 몫의 법칙으로 그 값이 곧 극한입니다. 다항식, 분모가 0이 아닌 유리식, 근호·삼각·지수 함수처럼 끊김 없는 ${term('연속함수', 'continuous function')}는 대입이 통합니다(연속의 정확한 뜻은 다음 레슨).</p>
        <p><b>② $\\frac00$.</b> 분자와 분모가 동시에 0으로 갑니다. 둘의 <b>비율</b>은 어떤 값으로든 갈 수 있어 이것만으로는 알 수 없습니다. 그래서 ${term('부정형', 'indeterminate form')}이라고 부르고, 식을 변형해야 합니다.</p>
        <p>세 번째 결과는 다음 카드에서 그래프로 봅니다.</p>` },

    { tag: '일반화', title: '세 번째 결과: c/0 꼴',
      html: `<p><b>③ $\\frac{c}{0}$ ($c \\ne 0$).</b> 분자는 0이 아닌 값에 머무는데 분모만 0으로 줄어드니 몫이 한없이 커집니다. 그림은 $\\dfrac{1}{(x-1)^2}$ 의 예입니다.</p>
        <p>이때 극한은 유한한 값으로 존재하지 않습니다.</p>`,
      mount: el => createGraph(el, { x: [-1, 3], y: [-1, 20], width: 460, height: 280, draw: blowDraw }) },

    { tag: '유도', title: '0/0의 정체: 숨은 공통 인수',
      html: `<p>$\\frac00$ 이 나오는 다항식 분수에는 항상 이유가 있습니다. 한 단계씩 따라가 봅시다. 예: $\\displaystyle\\lim_{x\\to2}\\frac{x^2 - 5x + 6}{x - 2}$.</p>`,
      steps: [
        '<b>1단계.</b> 대입하면 분자 $4 - 10 + 6 = 0$, 분모 $0$. $\\frac00$ 입니다.',
        `<b>2단계.</b> 분자 $p(x) = x^2 - 5x + 6$ 이 $p(2) = 0$ 이라는 것은 2가 분자의 근이라는 뜻입니다. ${term('인수정리', 'factor theorem')}에 따라 근 2를 가지는 다항식은 반드시 $(x - 2)$ 를 인수로 가집니다: $x^2 - 5x + 6 = (x - 2)(x - 3)$.`,
        '<b>3단계.</b> 분모의 $(x - 2)$ 와 같은 인수이므로, $x \\ne 2$ 에서 약분합니다: $$\\frac{(x - 2)(x - 3)}{x - 2} = x - 3 \\quad (x \\ne 2).$$',
        '<b>4단계.</b> 극한은 $x = 2$ 를 보지 않으므로 약분한 식으로 계산해도 됩니다. 이제 분모가 사라졌으니 대입: $2 - 3 = -1$.',
        '<b>정리.</b> $\\frac00$ 은 분자와 분모가 같은 인수 $(x - a)$ 를 나눠 가지고 있다는 신호입니다. 그 인수를 꺼내 지우면 "구멍을 만든 원인"이 사라지고, 남은 식에는 대입할 수 있습니다.',
      ] },

    { tag: '직접 해 보기', title: '약분한 식과 원래 식 겹쳐 보기',
      html: `<p>$\\dfrac{x^2 - 5x + 6}{x - 2}$ 의 그래프는 직선처럼 생겼고 $(2, -1)$ 에 구멍이 있습니다. 체크 상자를 켜서 약분한 식 ${c(COL.tan, '$y = x - 3$')}을 겹쳐 보세요.</p>
        <p>두 그래프는 구멍 한 점만 빼고 완전히 겹칩니다. "약분해도 극한은 같다"는 말을 그림으로 보면 이런 뜻입니다.</p>`,
      mount: el => createGraph(el, { x: [-1, 5], y: [-4, 3], width: 460, height: 300, state: { showLine: false },
        controls: '<label><input type="checkbox" data-s="showLine"> 약분한 식 겹치기</label>', draw: factorDraw }) },

    { tag: '유도', title: '근호가 있으면 켤레식으로',
      html: `<p>처음 질문 $\\displaystyle\\lim_{x\\to0}\\frac{\\sqrt{x + 4} - 2}{x}$ 로 돌아갑니다. 분자에 근호가 있어 인수분해가 보이지 않습니다. 이럴 때는 ${term('켤레식', 'conjugate')}을 씁니다.</p>`,
      steps: [
        '<b>1단계.</b> 곱셈 공식 $(A - B)(A + B) = A^2 - B^2$ 을 떠올립니다. $A = \\sqrt{x+4}$ 이면 $A^2 = x + 4$ 로 근호가 사라집니다.',
        '<b>2단계.</b> 식의 값을 바꾸지 않으려고 위아래에 같은 것 $\\sqrt{x + 4} + 2$ 를 곱합니다: $$\\frac{\\sqrt{x + 4} - 2}{x}\\cdot\\frac{\\sqrt{x + 4} + 2}{\\sqrt{x + 4} + 2} = \\frac{(x + 4) - 4}{x(\\sqrt{x + 4} + 2)}.$$',
        '<b>3단계.</b> 분자가 정확히 $x$ 가 되었습니다. 숨어 있던 공통 인수 $x$ 가 드러났으니 $x \\ne 0$ 에서 약분합니다: $$\\frac{x}{x(\\sqrt{x + 4} + 2)} = \\frac{1}{\\sqrt{x + 4} + 2}.$$',
        '<b>4단계.</b> 남은 식은 $x = 0$ 에서 분모가 $2 + 2 = 4$ 로 0이 아니므로 대입합니다: $\\dfrac{1}{4}$. 표와 확대 렌즈에서 본 0.25가 정확히 $\\frac14$ 였습니다.',
      ],
      mount: el => createGraph(el, { x: [-3, 3], y: [0, 0.6], width: 440, height: 240, state: { after: false },
        controls: '<label><input type="checkbox" data-s="after"> 유리화한 식 겹치기</label>', draw: conjDraw }),
      check: { kind: 'numeric', answer: 1 / 6, tol: 1e-3, expected: '1/6',
        prompt: '같은 방법으로 $\\displaystyle\\lim_{x\\to0}\\frac{\\sqrt{x + 9} - 3}{x}$ 를 구하세요. (분수 가능)',
        hint: '위아래에 $\\sqrt{x + 9} + 3$ 을 곱하면 분자가 $x$ 가 됩니다.',
        why: '$\\dfrac{(x + 9) - 9}{x(\\sqrt{x+9} + 3)} = \\dfrac{1}{\\sqrt{x + 9} + 3} \\to \\dfrac{1}{3 + 3} = \\dfrac16$.' } },

    { tag: '일반화', title: '전략 정리: 먼저 대입',
      html: `<p>지금까지의 내용을 순서도로 정리하면 이렇습니다.</p>
        <p><b>1. 대입한다.</b> 보통의 수가 나오면 그것이 답입니다.</p>
        <p><b>2. $\\frac00$ 이면 공통 인수를 찾는다.</b> 다항식이면 인수분해, 근호가 있으면 켤레식을 곱해 $(x - a)$ 를 꺼낸 뒤 약분하고, 1로 돌아가 다시 대입합니다.</p>
        <p><b>3. $\\frac{c}{0}$ ($c \\ne 0$)이면 발산을 의심한다.</b> 값이 $\\pm\\infty$ 로 가거나, 양쪽 부호가 달라 극한이 없습니다.</p>`,
      check: { kind: 'choice', answer: 2, expected: '2',
        choices: ['바로 대입하면 된다', '분자와 분모를 $x$ 로 나눈다', '켤레식을 곱해 유리화한다', '$\\frac{c}{0}$ 꼴이라 극한이 존재하지 않는다'],
        prompt: '$\\displaystyle\\lim_{x\\to4}\\frac{x - 4}{\\sqrt{x} - 2}$ 를 구하는 데 가장 먼저 시도할 방법은?',
        hint: '대입하면 어떤 꼴이 나오나요? 근호는 어디에 있나요?',
        why: '대입하면 $\\frac00$ 이고 분모에 근호가 있으니 켤레식 $\\sqrt x + 2$ 를 위아래에 곱합니다. 분모가 $x - 4$ 가 되어 분자와 약분되고, $\\sqrt x + 2 \\to 4$ 가 극한입니다. (사실 $x - 4 = (\\sqrt x - 2)(\\sqrt x + 2)$ 로 보면 인수분해로도 같은 결과가 나옵니다.)' } },

    { tag: '흔한 오해', title: '0/0과 c/0에 대한 오해',
      html: `<div class="note warn"><b>오해 1. "$\\frac00 = 1$ 이다" 또는 "$\\frac00 = 0$ 이다"</b>
          $\\frac00$ 은 정해진 값이 없습니다. 이번 레슨에서만 해도 $\\frac00$ 꼴의 극한이 $\\frac14$, $-1$, $\\frac16$ 으로 모두 달랐습니다. 그래서 "부정형"이라고 부릅니다.</div>
        <div class="note warn"><b>오해 2. "$\\frac{3}{0}$ 꼴이면 극한은 0이다"</b>
          분모가 0으로 줄면 몫은 오히려 한없이 커집니다. $\\frac{3}{0.001} = 3000$ 입니다. 몫이 0으로 가는 것은 분모가 0이 아닌 값에 머물고 분자가 0으로 갈 때입니다.</div>` },

    { tag: '흔한 오해', title: '약분에 대한 오해',
      html: `<div class="note warn"><b>오해 3. "약분하면 두 함수는 완전히 같은 함수다"</b>
          $\\frac{x^2 - 5x + 6}{x - 2}$ 는 $x = 2$ 에서 정의되지 않지만 $x - 3$ 은 $-1$ 입니다. 두 함수는 한 점에서 다릅니다. 다만 극한은 그 한 점을 보지 않으므로 극한을 계산할 때는 바꿔 써도 됩니다.</div>
        <div class="note warn"><b>오해 4. "몫의 극한은 언제나 극한의 몫이다"</b>
          몫의 법칙은 분모의 극한이 0이 아닐 때만 성립합니다. 분모의 극한이 0이면 $\\frac{\\lim f}{\\lim g}$ 는 $\\frac00$ 이나 $\\frac{c}{0}$ 이 되어 아무것도 알려 주지 않습니다.</div>` },

    { tag: '풀이 예제', title: '분자와 분모를 모두 인수분해',
      html: '<p>문제: $\\displaystyle\\lim_{x\\to3}\\frac{x^2 - 9}{x^2 - x - 6}$ 을 구하라. 먼저 직접 풀어 본 뒤 한 단계씩 펼쳐 보세요.</p>',
      mount: el => createGraph(el, { x: [-5, 6], y: [-4, 5], width: 460, height: 280, draw: ex1Draw }),
      steps: [
        '대입: 분자 $9 - 9 = 0$, 분모 $9 - 3 - 6 = 0$. $\\frac00$ 이므로 둘 다 $(x - 3)$ 을 인수로 가집니다.',
        '인수분해: 분자 $x^2 - 9 = (x - 3)(x + 3)$, 분모 $x^2 - x - 6 = (x - 3)(x + 2)$.',
        '약분($x \\ne 3$): $\\dfrac{x + 3}{x + 2}$.',
        '다시 대입: 분모가 $3 + 2 = 5 \\ne 0$ 이므로 $\\dfrac{3 + 3}{3 + 2} = \\dfrac65 = 1.2$.',
        '점검: $x = 3.001$ 을 원래 식에 넣으면 $\\frac{0.006001}{0.005001} \\approx 1.19996$ 으로 1.2에 가깝습니다.',
      ] },

    { tag: '풀이 예제', title: '분모에 근호가 있을 때',
      html: '<p>문제: $\\displaystyle\\lim_{x\\to4}\\frac{x - 4}{\\sqrt{x} - 2}$ 를 구하라.</p>',
      steps: [
        '대입: $\\frac{0}{2 - 2} = \\frac00$.',
        '분모의 켤레식 $\\sqrt x + 2$ 를 위아래에 곱합니다: $\\dfrac{(x - 4)(\\sqrt x + 2)}{(\\sqrt x - 2)(\\sqrt x + 2)} = \\dfrac{(x - 4)(\\sqrt x + 2)}{x - 4}$.',
        '$x \\ne 4$ 에서 $(x - 4)$ 를 약분: $\\sqrt x + 2$.',
        '대입: $\\sqrt4 + 2 = 4$.',
        '점검: $x = 3.99$ 이면 약 3.9975, $x = 4.01$ 이면 약 4.0025로 양쪽에서 4에 모입니다.',
      ] },
  ],
  extras: [
    { kind: 'rigor', title: '극한 법칙 증명 예: 합의 법칙',
      html: `<p>$\\lim f = L$, $\\lim g = M$ 이면 $\\lim (f + g) = L + M$.</p>
        <p><b>증명.</b> $\\varepsilon > 0$ 이 주어지면 $|f(x) - L| < \\varepsilon/2$ 가 되는 $\\delta_1$, $|g(x) - M| < \\varepsilon/2$ 가 되는 $\\delta_2$ 가 있다. $\\delta = \\min(\\delta_1, \\delta_2)$ 로 잡으면 삼각부등식으로 $|f + g - (L + M)| \\le |f - L| + |g - M| < \\varepsilon$. ∎</p>
        <p>약분이 정당한 이유: 극한은 $x \\ne a$ 인 점만 보므로, $x \\ne a$ 에서 같은 두 함수는 극한도 같습니다.</p>
        <p><b>인수정리.</b> 다항식 $p$ 를 $(x - a)$ 로 나누면 $p(x) = (x - a)q(x) + r$ 이고, $x = a$ 를 넣으면 $r = p(a)$. 따라서 $p(a) = 0 \\iff (x - a)$ 가 $p$ 의 인수입니다.</p>` },
  ],
  practice: { count: 7, generators },
};
