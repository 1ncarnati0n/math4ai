// C1-U6 적분 · 레슨 1: 리만 합 — 넓이를 직사각형으로
import { createGraph, COL, fmt } from '../../js/viz/graph.js';
import { randInt, pick, shuffle } from '../../js/practice/engine.js';
import { terms } from '../../js/core/term.js';

const term = terms();
const num = s => { const t = String(s).trim(); return t.includes('/') ? t.split('/').reduce((a, b) => +a / +b) : parseFloat(t); };
const near = (v, tol = 1e-6) => s => Math.abs(num(s) - v) <= tol;

// 탐험용 함수: [0, 4] 위에서 넓이를 직사각형으로 근사
const FUNCS = {
  quad: { tex: 'f(x) = \\tfrac14 x^2 + \\tfrac12', f: x => x * x / 4 + 0.5, exact: 64 / 12 + 2 },
  sqrt: { tex: 'f(x) = \\sqrt{x}', f: x => Math.sqrt(Math.max(0, x)), exact: 16 / 3 },
  wave: { tex: 'f(x) = 1.5 + \\sin(1.5x)', f: x => 1.5 + Math.sin(1.5 * x), exact: 6 + (1 - Math.cos(6)) / 1.5 },
};
const SAMPLE = { left: 0, mid: 0.5, right: 1 };

function riemann(f, a, b, n, t) {
  const dx = (b - a) / n;
  let S = 0;
  for (let i = 0; i < n; i++) S += f(a + (i + t) * dx) * dx;
  return S;
}

function riemannDraw(g, s) {
  const F = FUNCS[s.which], n = Math.round(s.n), t = SAMPLE[s.rule], dx = 4 / n;
  for (let i = 0; i < n; i++) {
    const xs = (i + t) * dx, h = F.f(xs);
    const over = (F.f(i * dx) + F.f((i + 1) * dx)) / 2 < h; // 대략 넘치는지 표시
    g.rect(i * dx, 0, dx, h, over ? 'rgba(122,94,168,0.28)' : COL.area, COL.f);
    if (n <= 24) g.dot(xs, h, COL.sec, 3.5);
  }
  g.fn(F.f, COL.f, 2.5, null, 0, 4.6);
  const S = riemann(F.f, 0, 4, n, t);
  return `$${F.tex}$, $[0, 4]$<br>$n = ${n}$, $\\Delta x = ${fmt(dx, 4)}$<br>
    직사각형 넓이의 합 = <b>${fmt(S, 4)}</b><br>실제 넓이 = <b>${fmt(F.exact, 4)}</b><br>
    오차 = ${fmt(S - F.exact, 4)}`;
}

const RULE_KO = { left: '왼쪽 끝점', right: '오른쪽 끝점', mid: '중점' };

const generators = [
  rng => { // 리만 합 직접 계산
    const p = randInt(rng, 1, 2), q = randInt(rng, 0, 3), n = randInt(rng, 3, 5), rule = pick(rng, ['left', 'right', 'mid']);
    const t = SAMPLE[rule], f = x => p * x * x + q;
    const xs = Array.from({ length: n }, (_, i) => i + t);
    const S = xs.reduce((acc, x) => acc + f(x), 0); // Δx = 1
    return {
      kind: 'numeric', answer: S, expected: String(S), check: near(S),
      prompt: `$f(x) = ${p === 1 ? '' : p}x^2 ${q ? `+ ${q}` : ''}$ 의 $[0, ${n}]$ 위 넓이를 $n = ${n}$ 개의 직사각형(${RULE_KO[rule]} 기준)으로 근사하세요. 리만 합의 값은?`,
      hints: [`$\\Delta x = \\frac{${n} - 0}{${n}} = 1$ 입니다.`, `표본점은 $x = ${xs.join(', ')}$ 입니다. 각 높이 $f(x)$ 에 $\\Delta x = 1$ 을 곱해 더하세요.`],
      solution: `$\\sum f(x_i^*)\\,\\Delta x = ${xs.map(x => fmt(f(x), 4)).join(' + ')} = ${fmt(S, 4)}$`,
    };
  },
  rng => { // 과소/과대 추정
    const cases = [
      { tex: 'f(x) = e^x', I: '[0, 2]', inc: true }, { tex: 'f(x) = \\sqrt{x}', I: '[1, 4]', inc: true },
      { tex: 'f(x) = \\dfrac1x', I: '[1, 3]', inc: false }, { tex: 'f(x) = 4 - x^2', I: '[0, 2]', inc: false },
      { tex: 'f(x) = x^3', I: '[0, 2]', inc: true }, { tex: 'f(x) = e^{-x}', I: '[0, 3]', inc: false },
    ];
    const c = pick(rng, cases), rule = pick(rng, ['left', 'right']);
    const under = (c.inc && rule === 'left') || (!c.inc && rule === 'right');
    const choices = ['실제 넓이보다 작다 (과소추정)', '실제 넓이보다 크다 (과대추정)', '실제 넓이와 정확히 같다'];
    const ans = under ? '0' : '1';
    return {
      kind: 'choice', choices, answer: ans, expected: ans,
      prompt: `$${c.tex}$ 의 $${c.I}$ 위 넓이를 ${RULE_KO[rule]} 리만 합으로 근사하면?`,
      hints: [`먼저 이 구간에서 $f$가 증가하는지 감소하는지 보세요.`, '증가함수에서 왼쪽 끝점은 각 칸의 가장 낮은 높이, 오른쪽 끝점은 가장 높은 높이입니다.'],
      solution: `이 구간에서 $f$는 ${c.inc ? '증가' : '감소'}함수입니다. ${RULE_KO[rule]}은 각 칸에서 가장 ${under ? '낮은' : '높은'} 높이를 쓰므로 ${under ? '모자랍니다' : '넘칩니다'}.`,
    };
  },
  rng => { // 표본점 위치
    const a = randInt(rng, -2, 2), dx = pick(rng, [0.5, 1, 2]), n = randInt(rng, 4, 6), b = a + n * dx;
    const i = randInt(rng, 1, n), rule = pick(rng, ['left', 'right', 'mid']);
    const x = a + (i - 1 + SAMPLE[rule]) * dx;
    return {
      kind: 'numeric', answer: x, expected: String(x), check: near(x),
      prompt: `구간 $[${a}, ${b}]$ 를 $n = ${n}$ 등분합니다. ${RULE_KO[rule]} 리만 합에서 <b>${i}번째</b> 직사각형의 표본점 $x_${i}^*$ 는?`,
      hints: [`$\\Delta x = \\frac{${b} - (${a})}{${n}} = ${dx}$`, `$i$번째 칸은 $[a + (i - 1)\\Delta x,\\ a + i\\,\\Delta x]$ 입니다 ($a = ${a}$, $i = ${i}$).`],
      solution: `${i}번째 칸은 $[${fmt(a + (i - 1) * dx)}, ${fmt(a + i * dx)}]$ 이고, ${RULE_KO[rule]} 표본점은 $${fmt(x)}$ 입니다.`,
    };
  },
  rng => { // 시그마 표기 읽기
    const n = randInt(rng, 3, 7), b = pick(rng, [2, 3, 4, 6].filter(v => v !== n)); // n ≠ b 여야 보기가 겹치지 않음
    const forms = shuffle(rng, [0, 1, 2]);
    const wrong = [`\\Delta x = ${b * 2}/${n}`, `\\Delta x = ${n}/${b}`, `\\Delta x = 1/${n}`];
    const choices = [`\\Delta x = ${b}/${n}`, wrong[forms[0]], wrong[forms[1]]].map(t => `$${t}$`);
    const order = shuffle(rng, [0, 1, 2]);
    return {
      kind: 'choice', choices: order.map(k => choices[k]), answer: String(order.indexOf(0)), expected: String(order.indexOf(0)),
      prompt: `$\\displaystyle\\sum_{i=1}^{${n}} f\\!\\left(\\frac{${b}\\,i}{${n}}\\right)\\cdot\\frac{${b}}{${n}}$ 는 $[0, ${b}]$ 위 넓이의 오른쪽 리만 합입니다. 직사각형의 폭은?`,
      hints: ['리만 합은 (높이) × (폭) 의 합입니다. 곱해지는 상수 인수가 폭입니다.'],
      solution: `폭은 $\\Delta x = \\frac{${b} - 0}{${n}} = \\frac{${b}}{${n}}$ 이고, 표본점 $x_i = i\\,\\Delta x = \\frac{${b}i}{${n}}$ 가 오른쪽 끝점입니다.`,
    };
  },
];

export default {
  id: 'c1u6-01',
  title: '리만 합: 넓이를 직사각형으로',
  skill: 'c1u6.riemann-sum',
  sections: [
    { kind: 'hook', title: '먼저 예측해 보기',
      html: `<p>곡선 $y = \\tfrac14x^2 + \\tfrac12$ 아래, $x = 0$ 부터 $4$ 까지의 넓이를 구하고 싶습니다. 넓이 공식은 직사각형·삼각형 같은 곧은 도형에만 있습니다. <b>직사각형 4개</b>로 덮으면 실제보다 클까요, 작을까요? 직사각형을 400개로 늘리면 어떻게 될까요?</p>` },
    { kind: 'explore', title: '직사각형 늘려 보기',
      html: `<p>슬라이더로 직사각형 개수 $n$ 을 바꾸고, 높이를 정하는 규칙(왼쪽·중점·오른쪽 끝점)을 바꿔 보세요. 보라 칸은 곡선 위로 <b>넘치는</b> 칸입니다. $n$ 이 커질수록 합은 어디로 다가가나요?</p>`,
      mount: el => createGraph(el, { x: [-0.3, 4.6], y: [-0.5, 5], state: { which: 'quad', n: 4, rule: 'left' },
        controls: `<label class="row">함수 <select data-s="which"><option value="quad">x²/4 + 1/2</option><option value="sqrt">√x</option><option value="wave">1.5 + sin 1.5x</option></select></label>
          <label class="row">규칙 <select data-s="rule"><option value="left">왼쪽 끝점</option><option value="mid">중점</option><option value="right">오른쪽 끝점</option></select></label>
          <label class="row">n <input type="range" min="1" max="60" step="1" data-s="n"> <span data-out="n"></span></label>
          <button data-act="anim">n = 1 → 60 애니메이션</button>`,
        draw: riemannDraw,
        actions: { anim: api => api.animate(t => { api.state.n = Math.max(1, Math.round(1 + 59 * t * t)); }, 2500) } }) },
    { kind: 'explain', title: '핵심 아이디어',
      html: `<p class="big-idea">곡선 아래 넓이를 폭 $\\Delta x$ 인 직사각형 $n$ 개로 잘게 나눠 더한 것이 ${term('리만 합', 'Riemann sum')}이다. 칸을 무한히 잘게 하면 리만 합은 실제 넓이로 수렴한다.</p>
        <p>$[a, b]$ 를 $n$ 등분하면 $\\Delta x = \\dfrac{b - a}{n}$, $i$번째 칸에서 높이를 재는 점 $x_i^*$ (${term('표본점', 'sample point')})을 골라</p>
        $$S_n = \\sum_{i=1}^{n} f(x_i^*)\\,\\Delta x$$
        <ul><li><b>왼쪽 끝점</b> $x_i^* = a + (i-1)\\Delta x$, <b>오른쪽 끝점</b> $x_i^* = a + i\\,\\Delta x$, <b>중점</b> $x_i^* = a + (i - \\tfrac12)\\Delta x$.</li>
        <li>증가함수에서는 왼쪽 합 ≤ 넓이 ≤ 오른쪽 합 (감소함수는 반대). 중점 규칙은 넘치는 부분과 모자라는 부분이 상쇄되어 보통 훨씬 정확합니다.</li></ul>` },
    { kind: 'example', title: '풀이 예제',
      steps: [
        '문제: $f(x) = x^2$ 의 $[0, 2]$ 위 넓이를 $n = 4$ 오른쪽 리만 합으로 근사하라.',
        '$\\Delta x = \\frac{2 - 0}{4} = 0.5$. 오른쪽 끝점은 $x = 0.5,\\ 1,\\ 1.5,\\ 2$.',
        '높이: $0.25,\\ 1,\\ 2.25,\\ 4$. 합 $= 7.5$.',
        '$S_4 = 7.5 \\times 0.5 = 3.75$. 실제 넓이는 $\\frac83 \\approx 2.667$ 이므로 과대추정입니다($x^2$ 이 증가함수라 오른쪽 끝점이 늘 높음).',
        '$n$ 을 키우면: $S_{100} \\approx 2.707$, $S_{1000} \\approx 2.671$ 로 $\\frac83$ 에 다가갑니다.',
      ] },
    { kind: 'ai', level: 'link', title: 'AI 연결: 평균은 리만 합이다',
      html: `<ul><li>데이터셋 전체의 손실 $\\frac1N\\sum_i \\ell(x_i)$ 는 "분포 위의 적분(기댓값)"을 표본점에서 잰 리만 합 같은 근사입니다. 미니배치는 그중 일부 표본점만 쓰는 더 거친 근사입니다.</li>
        <li>몬테카를로 적분은 표본점을 격자 대신 <b>무작위</b>로 뽑는 리만 합입니다. 차원이 높으면 격자는 칸 수가 폭발하지만 무작위 표본은 그렇지 않아서, 딥러닝의 확률 계산 대부분이 이 방식을 씁니다.</li></ul>` },
    { kind: 'rigor', title: '수렴과 오차의 크기',
      html: `<p>$f$가 $[a, b]$ 에서 증가하면 오른쪽 합과 왼쪽 합의 차는</p>
        $$R_n - L_n = \\sum_{i=1}^n \\big(f(x_i) - f(x_{i-1})\\big)\\Delta x = \\big(f(b) - f(a)\\big)\\frac{b - a}{n}$$
        <p>(망원 합). 실제 넓이는 둘 사이에 끼어 있고, 차이가 $\\frac1n$ 에 비례해 0으로 가므로 두 합은 같은 값으로 수렴합니다. 이것이 단조함수가 적분 가능하다는 증명입니다.</p>
        <p>오차의 크기: 왼쪽·오른쪽 합은 $O(1/n)$, 중점 규칙은 $|f''| \\le K$ 일 때 $|E| \\le \\dfrac{K(b-a)^3}{24n^2}$ 즉 $O(1/n^2)$ 입니다. 탐험에서 중점 규칙의 오차가 훨씬 빨리 줄어든 이유입니다.</p>` },
  ],
  practice: { count: 6, generators },
};
