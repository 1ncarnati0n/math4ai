// C1-U7 미분방정식 · 레슨 1: 미분방정식과 기울기장
// 카드형(2026-12-01): 왜 필요한가 → 숫자로 먼저(점마다 기울기 계산) → 기울기장 → 해의 가족·초기조건 → 평형해 → 오해 → 예제.
// 범위: 미분방정식이 무엇이고 기울기장으로 해의 모양을 읽는 법, 해인지 확인하는 법까지. 공식으로 푸는 법(변수분리)은 c1u7-02.
import { createGraph, COL, fmt } from '../../js/viz/graph.js';
import { createSlopeField, drawField } from '../../js/viz/slope-field.js';
import { P as PAL } from '../../js/viz/palette.js';
import { randInt, nonzero, pick, shuffle } from '../../js/practice/engine.js';
import { terms } from '../../js/core/term.js';

const term = terms();
const c = (col, s) => `<span style="color:${col}">${s}</span>`; // 그림 속 색과 같은 색으로 글자 칠하기
const num = x => String(+x.toFixed(6));

// 기울기 m 인 짧은 선분을 (x, y) 에 화면 길이가 일정하게 그린다 (drawField 와 같은 방식)
function seg(g, x, y, m, W, H, half = 9, col = PAL.field, w = 1.6) {
  const ux = W / (g.X[1] - g.X[0]), uy = H / (g.Y[1] - g.Y[0]); // 수학 단위 1 이 화면에서 몇 px 인가
  const vx = ux, vy = m * uy, L = Math.hypot(vx, vy);
  const dx = half * vx / L / ux, dy = half * vy / L / uy;
  g.segment(x - dx, y - dy, x + dx, y + dy, col, w);
}

// 탐험용 방정식
const EQS = {
  grow: { tex: "y' = y", F: (x, y) => y },
  xonly: { tex: "y' = x", F: x => x },
  xmy: { tex: "y' = x - y", F: (x, y) => x - y },
  logi: { tex: "y' = y(2 - y)", F: (x, y) => y * (2 - y) },
  circ: { tex: "y' = -x / y", F: (x, y) => -x / y },
};

function fieldInfo(g, s, info) {
  const E = EQS[s.which];
  return `$${E.tex}$<br>초기점 $(${fmt(info.x0, 2)}, ${fmt(info.y0, 2)})$<br>그 점의 기울기 $= ${fmt(info.slope, 3)}$<br>
    <span class="muted">빈 곳을 클릭하거나 ${c(COL.df, '주황 점')}을 끌어 초기점을 바꾸세요.</span>`;
}

// ---------- 숫자로 먼저: y' = y 를 격자점마다 계산 ----------
const GX = [-2, -1, 0, 1, 2], GY = [2, 1, 0, -1, -2];
const gridTable = `<table class="numtab">
  <tr><th>$y$ \\ $x$</th>${GX.map(x => `<td><b>${x}</b></td>`).join('')}</tr>
  ${GY.map(y => `<tr><th>$y = ${y}$</th>${GX.map(x => `<td>${num(EQS.grow.F(x, y))}</td>`).join('')}</tr>`).join('\n  ')}</table>`;

// 격자점 몇 개에서 시작해 촘촘한 기울기장으로
function buildDraw(g, s) {
  const W = 460, H = 340;
  if (s.dense) drawField(g, EQS.grow.F, { width: W, height: H, density: 19 });
  else for (const x of GX) for (const y of GY) {
    seg(g, x, y, y, W, H, 12, COL.tan, 2.2);
    g.text(x, y, String(y), COL.gray, 11);
  }
  return s.dense
    ? '같은 규칙을 촘촘한 격자에서 계산했습니다. 선분들이 흐름처럼 보이기 시작합니다.'
    : `격자점 25개에 ${c(COL.tan, '기울기 선분')}을 그렸습니다. 작은 숫자가 그 점의 기울기 $y' = y$ 입니다.`;
}

// ---------- 해의 가족: y' = x ----------
function familyDraw(g, s) {
  const W = 460, H = 320, f = C => x => x * x / 2 + C;
  drawField(g, x => x, { width: W, height: H, density: 17 });
  for (let C = -3; C <= 3; C += 1) g.fn(f(C), COL.gray, 1, [4, 4]);
  g.fn(f(s.C), COL.tan, 2.8);
  g.dot(0, s.C, COL.df, 6);
  return `초기조건 $y(0) = ${fmt(s.C, 2)}$<br>${c(COL.tan, `해: $y = \\tfrac12x^2 ${s.C < 0 ? '-' : '+'} ${fmt(Math.abs(s.C), 2)}$`)}<br>
    <span class="muted">${c(COL.gray, '점선')}은 가족의 다른 해들입니다. 모두 위아래로 평행이동한 모양입니다.</span>`;
}

// ---------- 세로줄·가로줄 ----------
function rowColDraw(g, s) {
  const W = 460, H = 300;
  if (s.which === 'x') { g.rect(0.75, g.Y[0], 0.5, g.Y[1] - g.Y[0], PAL.blueSoft); drawField(g, x => x, { width: W, height: H, density: 15 }); }
  else { g.rect(g.X[0], 0.75, g.X[1] - g.X[0], 0.5, PAL.blueSoft); drawField(g, (x, y) => y, { width: W, height: H, density: 15 }); }
  return s.which === 'x'
    ? `$y' = x$: ${c(COL.tan, '칠한 세로줄')}($x = 1$ 근처)의 선분은 높이와 관계없이 모두 기울기 1입니다.`
    : `$y' = y$: ${c(COL.tan, '칠한 가로줄')}($y = 1$ 근처)의 선분은 $x$ 와 관계없이 모두 기울기 1입니다.`;
}

// ---------- 접선 확인: y = e^x 위의 점들 ----------
function tangentDraw(g) {
  const W = 460, H = 320;
  drawField(g, (x, y) => y, { width: W, height: H, density: 17 });
  g.fn(Math.exp, COL.tan, 2.5);
  for (const x of [-2, -1, 0, 0.5, 1]) { const y = Math.exp(x); seg(g, x, y, y, W, H, 22, COL.df, 3); g.dot(x, y, COL.df, 4); }
  return `${c(COL.tan, '곡선 $y = e^x$')} 위의 점마다 ${c(COL.df, '그 점의 기울기장 선분')}을 크게 그렸습니다. 곡선이 선분에 딱 붙어 지나갑니다.`;
}

// 연습 문제용: 기울기장 그림만 (정답 맞히기)
const PICK = [
  { tex: "y' = y", F: (x, y) => y },
  { tex: "y' = x", F: x => x },
  { tex: "y' = -y", F: (x, y) => -y },
  { tex: "y' = x + y", F: (x, y) => x + y },
  { tex: "y' = -x", F: x => -x },
  { tex: "y' = 1", F: () => 1 },
];

const WHY = [ // [질문, 정답, 오답들, 해설]
  ['기울기장 위에서 $y\' = F(x, y)$ 의 해 곡선이 지나는 모든 점에서 선분에 <b>접해야</b> 하는 이유는?',
    '해 $y(x)$ 는 모든 $x$ 에서 $y\'(x) = F(x, y(x))$ 를 만족하므로, 곡선 위 점의 접선 기울기가 그 점의 $F$ 값과 같아야 하기 때문',
    ['선분은 해 곡선을 잘게 자른 조각이기 때문', '선분의 길이가 해의 크기를 나타내기 때문', '기울기장은 해를 먼저 알고 나서 그린 그림이기 때문'],
    '미분방정식이 요구하는 것이 바로 "곡선 위의 점 $(x, y)$ 에서 기울기가 $F(x, y)$" 입니다. 선분은 그 기울기를 그린 것이므로, 해 곡선은 선분과 같은 방향으로 지나갈 수밖에 없습니다.'],
  ['$y\' = y(2 - y)$ 에서 상수함수 $y = 2$ 가 해인 이유는?',
    '$y = 2$ 이면 좌변 $y\' = 0$ 이고 우변도 $2(2 - 2) = 0$ 이라 모든 $x$ 에서 식이 성립하기 때문',
    ['2가 초기값이기 때문', '$y = 2$ 에서 기울기가 가장 크기 때문', '상수함수는 모든 미분방정식의 해이기 때문'],
    '해인지 확인하는 방법은 언제나 같습니다. 후보를 미분해 좌변을 만들고, 후보를 우변에 넣어 두 쪽이 모든 $x$ 에서 같은지 봅니다. 상수 $y = c$ 가 해가 되려면 $F(x, c) = 0$ 이어야 하고, 이런 해를 평형해라고 부릅니다.'],
  ['자율 방정식 $y\' = g(y)$ 의 기울기장에서 같은 가로줄의 선분이 모두 평행한 이유는?',
    '기울기가 $y$ 에만 의존하므로 높이가 같은 점들은 기울기도 같기 때문',
    ['기울기가 $x$ 에만 의존하기 때문', '해 곡선이 모두 직선이기 때문', '가로줄 위에서는 $y\' = 0$ 이기 때문'],
    '가로줄은 $y$ 가 일정한 점들의 모임입니다. 우변에 $x$ 가 없으니 그 줄의 모든 점에서 $g(y)$ 값이 같고, 선분이 평행해집니다. 그래서 해 곡선 하나를 좌우로 옮겨도 여전히 해입니다.'],
  ['미분방정식을 풀 때 초기조건 $y(x_0) = y_0$ 이 필요한 이유는?',
    '방정식만으로는 해가 상수 $C$ 를 품은 가족으로만 정해지고, 그중 하나를 고르려면 한 점의 값이 필요하기 때문',
    ['초기조건이 없으면 기울기장을 그릴 수 없기 때문', '초기조건이 있어야 해가 직선이 되기 때문', '초기조건은 $x = 0$ 에서의 기울기를 정하기 때문'],
    '기울기장은 모든 점에서 방향만 알려 줍니다. 어느 점에서 출발하느냐에 따라 다른 해 곡선을 따라가게 되므로, 출발점(초기조건)을 정해야 해가 하나로 정해집니다.'],
];

const generators = [
  rng => { // 한 점에서의 기울기
    const a = nonzero(rng, -3, 3), b = nonzero(rng, -3, 3), x0 = randInt(rng, -3, 3), y0 = randInt(rng, -3, 3);
    const m = a * x0 + b * y0;
    return {
      kind: 'numeric', answer: m, expected: String(m),
      prompt: `미분방정식 $y' = ${a === 1 ? '' : a === -1 ? '-' : a}x ${b < 0 ? '-' : '+'} ${Math.abs(b) === 1 ? '' : Math.abs(b)}y$ 의 해 곡선이 점 $(${x0}, ${y0})$ 을 지난다. 그 점에서 해 곡선의 기울기는?`,
      hints: ['미분방정식은 "각 점에서의 기울기 규칙"입니다. 해를 몰라도 기울기는 바로 계산됩니다.', `$x = ${x0}$, $y = ${y0}$ 를 우변에 넣으세요.`],
      solution: `$y' = (${a})(${x0}) + (${b})(${y0}) = ${m}$`,
    };
  },
  rng => { // 기울기장 보고 방정식 고르기
    const opts = shuffle(rng, PICK).slice(0, 4), k = randInt(rng, 0, 3), E = opts[k];
    return {
      kind: 'choice', choices: opts.map(o => `$${o.tex}$`), answer: String(k), expected: String(k),
      prompt: '아래 기울기장에 해당하는 미분방정식은?',
      mount: el => createGraph(el, { width: 360, height: 300, x: [-3, 3], y: [-2.5, 2.5], draw: g => { drawField(g, E.F, { width: 360, height: 300, density: 15, color: COL.f }); return ''; } }),
      hints: ['선분의 기울기가 $x$ 에만 따라 바뀌는지(세로줄마다 같음), $y$ 에만 따라 바뀌는지(가로줄마다 같음) 보세요.', '$x$축 위($y = 0$)나 $y$축 위($x = 0$)의 선분이 수평인지도 확인하세요.'],
      solution: `$${E.tex}$: ${E.tex === "y' = 1" ? '모든 선분이 기울기 1로 평행합니다.' : E.tex.includes('x + y') ? '직선 $y = -x$ 위에서 수평이고 오른쪽 위로 갈수록 가팔라집니다.' : E.tex.includes('x') ? '같은 세로줄의 선분은 모두 평행하고, $y$축 위에서 수평입니다.' : '같은 가로줄의 선분은 모두 평행하고, $x$축 위에서 수평입니다.'}`,
    };
  },
  rng => { // 해인지 확인
    const k = pick(rng, [2, 3, -1, -2]), C = pick(rng, [2, 3, 5]), K = k === -1 ? '-' : String(k);
    const ok = `y = ${C}e^{${K}x}`;
    const bad = [`y = e^{${K}x} + ${C}`, `y = ${C}e^{x}`, `y = ${K}x^{2}`];
    const opts = shuffle(rng, [ok, ...bad]), ans = String(opts.indexOf(ok));
    const Kdot = k === -1 ? '-' : `${k}\\cdot`;
    return {
      kind: 'choice', choices: opts.map(t => `$${t}$`), answer: ans, expected: ans,
      prompt: `다음 중 미분방정식 $y' = ${K}y$ 의 해는?`,
      hints: [`보기를 미분해서 $y'$ 와 $${K}y$ 가 같은지 직접 확인하세요.`],
      solution: `$y = ${C}e^{${K}x}$ 이면 $y' = ${C * k}e^{${K}x} = ${Kdot} ${C}e^{${K}x} = ${K}y$ 로 성립합니다. 다른 보기는 상수항이 남거나 지수가 맞지 않습니다.`,
    };
  },
  rng => { // 초기점 끌어 목표점 지나게: y' = x, 해 y = x²/2 + C
    const x1 = pick(rng, [-2, 2]), C0 = pick(rng, [-1, -0.5, 0.5, 1, 1.5]), y1 = x1 * x1 / 2 + C0;
    return {
      kind: 'manipulate',
      prompt: `기울기장은 $y' = x$ 입니다. $y$축 위의 ${c(COL.df, '주황 초기점')}을 위아래로 끌어 ${c(COL.tan, '해 곡선')}이 ${c(COL.sec, `점 $(${x1}, ${y1})$`)} 을 지나게 하세요.`,
      mount: el => {
        const api = createSlopeField(el, { width: 380, height: 300, x: [-3, 3], y: [-3, 4], F: x => x, density: 15, clickToMove: false,
          start: { x: 0, y: -2.5, min: 0, max: 0, snap: 0.5 },
          draw: (g, s, info) => { g.dot(x1, y1, COL.sec, 6); g.text(x1, y1, `(${x1}, ${y1})`, COL.sec); return `초기값 $y(0) = ${fmt(info.y0, 2)}$`; } });
        return { get: () => ({ y0: api.state.points.p.y }) };
      },
      check: api => Math.abs(api.get().y0 - C0) < 1e-6,
      expected: { get: () => ({ y0: C0 }) },
      hints: ['$y\' = x$ 의 해는 $y = \\frac12x^2 + C$ 꼴이고, $C = y(0)$ 입니다.', `$\\frac12(${x1})^2 + C = ${y1}$`],
      solution: `$2 + C = ${y1}$ 이므로 $y(0) = C = ${C0}$.`,
    };
  },
  rng => { // 여러 단계: y' = 2x + p, y(x0) = y0 → y(x1)
    const p = randInt(rng, -4, 4), x0 = randInt(rng, -2, 2), y0 = randInt(rng, -5, 5);
    let x1 = randInt(rng, -3, 3); if (x1 === x0) x1 = x0 + 1;
    const Cc = y0 - x0 * x0 - p * x0, ans = x1 * x1 + p * x1 + Cc;
    const rhs = `2x${p ? ` ${p < 0 ? '-' : '+'} ${Math.abs(p)}` : ''}`, prim = `x^2${p ? ` ${p < 0 ? '-' : '+'} ${Math.abs(p) === 1 ? '' : Math.abs(p)}x` : ''}`;
    return {
      kind: 'numeric', answer: ans, expected: String(ans),
      prompt: `초기값 문제 $y' = ${rhs}$, $y(${x0}) = ${y0}$ 의 해에 대해 $y(${x1})$ 은?`,
      hints: [
        `1단계: 우변에 $y$ 가 없으므로 그냥 적분입니다. $y = ${prim} + C$`,
        `2단계: 초기조건을 넣어 $C$ 를 구합니다. $${x0 * x0 + p * x0} + C = ${y0}$ 이므로 $C = ${Cc}$`,
        `3단계: $x = ${x1}$ 을 넣으세요.`,
      ],
      solution: `$y = ${prim} ${Cc < 0 ? '-' : '+'} ${Math.abs(Cc)}$ 이므로 $y(${x1}) = ${x1 * x1} ${p * x1 < 0 ? '-' : '+'} ${Math.abs(p * x1)} ${Cc < 0 ? '-' : '+'} ${Math.abs(Cc)} = ${ans}$.`,
    };
  },
  rng => { // "왜?" 개념 문제
    const [prompt, right, wrongs, why] = pick(rng, WHY);
    const choices = shuffle(rng, [right, ...wrongs]);
    const k = String(choices.indexOf(right));
    return { kind: 'choice', choices, answer: k, expected: k, prompt, hints: ['미분방정식은 "모든 점에서 기울기가 얼마여야 하는가"라는 규칙이라는 것을 떠올리세요.'], solution: why };
  },
];

export default {
  id: 'c1u7-01',
  title: '미분방정식과 기울기장',
  skill: 'c1u7.slope-field',
  cards: [
    { tag: '생각해 보기', title: '규칙만 알고 그래프를 그릴 수 있을까',
      html: `<p>어떤 함수 $y(x)$ 에 대해 아는 것이 딱 하나뿐이라고 합시다. "<b>모든 점에서 그래프의 기울기가 그 점의 높이와 같다</b>." 식으로 쓰면 $y' = y$ 입니다.</p>
        <p>$y(0) = 1$ 에서 출발하면 그래프는 어떤 모양일까요? 높이가 1이니 기울기도 1로 올라가고, 올라가면 높이가 커지니 기울기도 더 커집니다. 그렇다면 $y(0) = -1$ 에서 출발하면요? $y(0) = 0$ 이면요? 그림의 세 출발점에서 곡선이 어디로 갈지 먼저 머릿속으로 그려 보세요.</p>`,
      mount: el => createGraph(el, { x: [-3, 3], y: [-3, 3], width: 460, height: 320,
        draw: g => { drawField(g, EQS.grow.F, { width: 460, height: 320, density: 17 });
          for (const y of [1, 0, -1]) { g.dot(0, y, COL.df, 6); g.text(0, y, `y(0) = ${y}`, COL.df); }
          return `${c(COL.df, '출발점 세 개')}. ${c(PAL.field, '회색 선분')}은 다음 카드들에서 설명합니다.`; } }) },

    { tag: '왜 필요한가', title: '자연은 "변화의 규칙"으로 말한다',
      html: `<p>현실에서 함수의 식을 처음부터 아는 경우는 드뭅니다. 대신 <b>얼마나 빨리 변하는지</b>에 대한 규칙은 자주 압니다.</p>
        <p>세균은 많을수록 더 빨리 늘어납니다(증가 속도 ∝ 개수). 뜨거운 커피는 실온과의 온도 차가 클수록 빨리 식습니다. 공기 저항을 무시하면 떨어지는 물체의 속도는 중력 때문에 매초 같은 양만큼 커집니다. 모두 "함수 자체"가 아니라 "도함수가 무엇과 같은가"를 말하는 문장입니다.</p>
        <p>이처럼 미지의 함수와 그 도함수 사이의 관계를 적은 식을 ${term('미분방정식', 'differential equation')}이라고 합니다. 이 단원에서는 $y\' = F(x, y)$ 꼴, 즉 "기울기가 위치 $(x, y)$ 에 따라 정해진다"는 꼴만 다룹니다.</p>` },

    { tag: '왜 필요한가', title: '답이 숫자가 아니라 함수',
      html: `<p>$x^2 = 4$ 같은 방정식의 답은 숫자($\\pm 2$)입니다. 미분방정식의 답은 <b>함수</b>입니다. 미분방정식의 ${term('해', 'solution')}란 식에 넣었을 때 모든 $x$ 에서 등식을 참으로 만드는 함수 $y(x)$ 입니다.</p>
        <p>그래서 해인지 확인하는 방법도 간단합니다. 후보 함수를 미분해 좌변을 만들고, 후보를 우변에 넣어서, 두 쪽이 모든 $x$ 에서 같은지 보면 됩니다.</p>
        <p>예: $y = e^x$ 는 $y\' = e^x = y$ 이므로 $y\' = y$ 의 해입니다. $y = x^2$ 은 $y\' = 2x$ 인데 이것은 $x^2$ 과 다르므로 해가 아닙니다.</p>`,
      check: { kind: 'choice', answer: 2, expected: '2',
        choices: ['$y = e^{x} + 1$', '$y = 2x$', '$y = 5e^{2x}$', '$y = e^{x^2}$'],
        prompt: '다음 중 $y\' = 2y$ 의 해는?',
        hint: '각 보기를 미분해 보고, 그 결과가 원래 함수의 2배인지 확인하세요.',
        why: '$y = 5e^{2x}$ 이면 연쇄법칙으로 $y\' = 10e^{2x} = 2\\cdot 5e^{2x} = 2y$ 입니다. $e^x + 1$ 은 $y\' = e^x$ 인데 $2y = 2e^x + 2$ 라 다릅니다. 상수 5는 무엇이든 성립한다는 점도 눈여겨 보세요. 해가 하나가 아니라는 신호입니다.' } },

    { tag: '숫자로 먼저', title: '해를 몰라도 기울기는 안다',
      html: `<p>$y\' = y$ 의 해를 아직 모른다고 해 봅시다. 그래도 할 수 있는 일이 있습니다. 해 곡선이 점 $(x, y)$ 를 지난다면, 그 점에서의 기울기는 규칙에 따라 <b>바로 계산</b>됩니다.</p>
        <p>격자점 25개에서 우변 $F(x, y) = y$ 를 계산한 표입니다. (표의 값은 코드로 계산했습니다.)</p>
        ${gridTable}
        <p>같은 <b>가로줄</b>에서는 값이 모두 같습니다. 우변에 $x$ 가 없기 때문입니다. $y = 0$ 줄에서는 기울기가 0, 위로 갈수록 가파르게 올라가고, 아래로 갈수록 가파르게 내려갑니다.</p>` },

    { tag: '숫자로 먼저', title: '숫자를 선분으로 그리면',
      html: `<p>표의 숫자 하나하나를 그 점에 짧은 선분으로 그려 봅시다. 기울기가 2인 점에는 기울기 2인 선분, 0인 점에는 수평 선분을 둡니다.</p>
        <p>그다음 "촘촘하게"를 켜서 같은 계산을 수백 개의 점에서 해 보세요. 선분들이 마치 물결이나 바람의 흐름처럼 보이기 시작합니다. 이 그림을 ${term('기울기장', 'slope field')}(또는 방향장)이라고 부릅니다.</p>`,
      mount: el => createGraph(el, { x: [-2.6, 2.6], y: [-2.6, 2.6], width: 460, height: 340, state: { dense: false },
        controls: '<label class="row"><input type="checkbox" data-s="dense"> 촘촘하게</label>',
        draw: buildDraw }) },

    { tag: '일반화', title: '기울기장 읽기',
      html: `<p>이제 아무 미분방정식에나 쓸 수 있게 기호로 정리합니다. 기울기장은 다음 식을 그림으로 옮긴 것입니다.</p>
        <p class="big-idea">$$y' = F(x, y)$$</p>
        <p>식의 각 부분이 그림의 어디에 해당하는지 하나씩 읽어 봅시다.</p>`,
      steps: [
        '$(x, y)$: 평면 위의 한 점. 해 곡선이 이 점을 <b>지난다면</b> 하는 가정입니다.',
        '$F(x, y)$: 그 점에서 계산한 숫자 하나. 앞의 표에서 칸 하나의 값입니다.',
        `$y'$: 해 곡선의 접선 기울기. 그래서 점 $(x, y)$ 에 기울기 $F(x, y)$ 인 ${c(PAL.field, '짧은 선분')}을 그립니다.`,
        '선분의 길이는 의미가 없습니다. 보기 좋게 모두 같은 길이로 그립니다. 오직 <b>방향</b>만 정보입니다.',
        '해 곡선은 지나는 모든 점에서 그 점의 선분에 접하는 곡선입니다. 기울기장은 "어느 점에 있든 다음에 어느 방향으로 가야 하는지"를 알려 주는 지도입니다.',
      ] },

    { tag: '직접 해 보기', title: '흐름을 따라 해 곡선 그리기',
      html: `<p>$y\' = y$ 의 기울기장입니다. ${c(COL.df, '주황 점')}을 끌거나 빈 곳을 클릭하면 그 점을 지나는 ${c(COL.tan, '해 곡선')}이 선분을 따라 그려집니다.</p>
        <p>첫 카드의 예측을 확인해 보세요. $y(0) = 1$ 이면 점점 가파르게 올라가고, $y(0) = -1$ 이면 거울에 비친 듯 아래로 떨어지며, $y(0) = 0$ 이면 $x$축을 따라 그대로 머뭅니다.</p>`,
      mount: el => createSlopeField(el, { x: [-4, 4], y: [-3, 3], state: { which: 'grow' }, F: (x, y, s) => EQS[s.which].F(x, y),
        start: { x: 0, y: 1 }, draw: fieldInfo }) },

    { tag: '직접 해 보기', title: '다른 방정식의 해 곡선',
      html: `<p>방정식을 바꾸면 ${c(PAL.field, '회색 선분')}의 무늬와 ${c(COL.tan, '해 곡선')}의 모양이 함께 바뀝니다.</p>
        <p>여러 방정식을 골라 초기점을 옮겨 가며 해들의 모양을 비교해 보세요.</p>`,
      mount: el => createSlopeField(el, { x: [-4, 4], y: [-3, 3], state: { which: 'grow' }, F: (x, y, s) => EQS[s.which].F(x, y),
        start: { x: 0, y: 1 },
        controls: `<label class="row">방정식 <select data-s="which">${Object.entries(EQS).map(([k, E]) => `<option value="${k}">${E.tex.replace('y(2 - y)', 'y(2−y)')}</option>`).join('')}</select></label>`,
        draw: fieldInfo }) },

    { tag: '유도', title: '해 곡선은 왜 선분에 접할까',
      html: '<p>그림에서 본 "곡선이 선분에 붙어 지나간다"는 성질을 식으로 확인해 봅시다. $y = e^x$ 와 $y\' = y$ 로 따라갑니다.</p>',
      mount: el => createGraph(el, { x: [-3, 1.6], y: [-0.5, 5], width: 460, height: 320, draw: tangentDraw }),
      steps: [
        '<b>1단계.</b> 해의 뜻: $y(x)$ 가 해라는 것은 모든 $x$ 에서 $y\'(x) = F\\big(x, y(x)\\big)$ 가 성립한다는 것입니다.',
        '<b>2단계.</b> 곡선 위의 점 $\\big(x, y(x)\\big)$ 에서 곡선의 접선 기울기는 $y\'(x)$ 입니다(도함수의 뜻).',
        '<b>3단계.</b> 같은 점의 기울기장 선분의 기울기는 $F\\big(x, y(x)\\big)$ 입니다(기울기장의 뜻).',
        '<b>4단계.</b> 1단계에 의해 두 기울기는 같습니다. 따라서 해 곡선은 지나는 모든 점에서 선분과 같은 방향, 즉 선분에 접합니다.',
        '<b>확인.</b> $y = e^x$ 의 $x = 1$: 곡선의 기울기 $(e^x)\' = e \\approx 2.718$, 기울기장 값 $F(1, e) = e$. 같습니다. 거꾸로 말하면, 선분만 보고 "접하도록" 곡선을 이어 그리면 공식을 몰라도 해의 모양을 얻습니다.',
      ] },

    { tag: '일반화', title: '해는 하나가 아니라 가족',
      html: `<p>$y\' = x$ 는 우변에 $y$ 가 없어 그냥 적분하면 됩니다: $y = \\tfrac12x^2 + C$. 상수 $C$ 가 무엇이든 해이므로, 해는 위아래로 평행이동한 곡선들의 <b>가족</b>입니다.</p>
        <p>슬라이더로 $y(0)$ 를 바꾸면 가족 가운데 한 곡선이 골라집니다.</p>`,
      mount: el => createGraph(el, { x: [-3, 3], y: [-3.5, 4], width: 460, height: 320, state: { C: 1 },
        controls: '<label class="row">y(0) <input type="range" min="-3" max="3" step="0.5" data-s="C"> <b data-out="C"></b></label>',
        draw: familyDraw }) },

    { tag: '일반화', title: '초기조건으로 하나 고르기',
      html: `<p>가족 가운데 하나를 고르려면 한 점의 값이 필요합니다. 이것을 ${term('초기조건', 'initial condition')} $y(x_0) = y_0$ 이라 하고, 방정식과 초기조건을 함께 준 문제를 ${term('초기값 문제', 'initial value problem')}라고 합니다. 앞 카드에서 슬라이더로 $y(0)$ 를 정한 것이 바로 초기조건을 준 것입니다.</p>`,
      check: { kind: 'numeric', answer: 3, expected: '3',
        prompt: '초기값 문제 $y\' = x$, $y(0) = 1$ 의 해에서 $y(2)$ 는?',
        hint: '해는 $y = \\tfrac12x^2 + C$ 꼴이고 $y(0) = C$ 입니다.',
        why: '$y(0) = C = 1$ 이므로 $y = \\tfrac12x^2 + 1$, 따라서 $y(2) = 2 + 1 = 3$. 앞 카드의 그림에서 $y(0) = 1$ 로 두고 $x = 2$ 의 높이를 읽어도 3입니다.' } },

    { tag: '일반화', title: '세로줄이 같은 장',
      html: `<p>우변 $F(x, y)$ 에 어떤 변수가 들어 있는지에 따라 기울기장에 뚜렷한 무늬가 생깁니다.</p>
        <p>$F$ 가 $x$ 에만 의존하면($y\' = f(x)$) 같은 세로줄의 선분이 모두 평행합니다. 이 경우는 그냥 적분 문제이고, 해 곡선들은 서로 위아래로 평행이동한 모양입니다.</p>`,
      mount: el => createGraph(el, { x: [-3, 3], y: [-2.5, 2.5], width: 460, height: 300, state: { which: 'x' }, draw: rowColDraw }) },

    { tag: '일반화', title: '가로줄이 같은 장: 자율 방정식',
      html: `<p>이번에는 $F$ 가 $y$ 에만 의존하는 경우($y\' = g(y)$)입니다. 같은 가로줄의 선분이 모두 평행합니다.</p>
        <p>이런 방정식을 ${term('자율 방정식', 'autonomous equation')}이라고 부릅니다. 규칙이 "시각"과 관계없이 "현재 상태"로만 정해진다는 뜻이고, 해 곡선들은 서로 좌우로 평행이동한 모양입니다.</p>`,
      mount: el => createGraph(el, { x: [-3, 3], y: [-2.5, 2.5], width: 460, height: 300, state: { which: 'y' }, draw: rowColDraw }) },

    { tag: '일반화', title: '움직이지 않는 해: 평형해',
      html: `<p>자율 방정식 $y\' = y(2 - y)$ 를 봅시다. 높이 $y = 0$ 과 $y = 2$ 에서는 우변이 0이라 선분이 수평입니다. 그러면 그 높이에서 출발한 해는 영원히 그 높이에 머뭅니다. 상수함수 $y = 0$, $y = 2$ 가 해인 것이고, 이런 해를 ${term('평형해', 'equilibrium solution')}라고 합니다.</p>
        <p>${c(COL.df, '주황 점')}을 두 ${c(COL.ddf, '평형선')} 사이, 위, 아래로 옮겨 보세요. $0 \\lt y \\lt 2$ 에서는 우변이 양수라 위로, $y \\gt 2$ 에서는 음수라 아래로 가므로 해들이 모두 $y = 2$ 로 모여듭니다. 반대로 $y = 0$ 근처의 해들은 그 선에서 멀어집니다.</p>`,
      mount: el => createSlopeField(el, { x: [-3, 4], y: [-1.5, 3.5], height: 320, F: (x, y) => y * (2 - y),
        start: { x: -2, y: 0.2 },
        draw: (g, s, info) => { g.hline(0, COL.ddf, 2, []); g.hline(2, COL.ddf, 2, []);
          return `초기점 높이 $y = ${fmt(info.y0, 2)}$, 그 점의 기울기 $= ${fmt(info.slope, 3)}$`; } }) },

    { tag: '일반화', title: '평형해 찾기',
      html: '<p>평형해는 방정식만 보고도 찾을 수 있습니다. 다른 자율 방정식에서 직접 찾아봅시다.</p>',
      check: { kind: 'numeric', answer: 3, expected: '3',
        prompt: '$y\' = y(3 - y)$ 의 평형해는 $y = 0$ 과 $y = c$ 입니다. $c$ 는?',
        hint: '평형해는 우변이 0이 되는 높이입니다.',
        why: '$y(3 - y) = 0$ 이면 $y = 0$ 또는 $y = 3$. 상수함수 $y = 3$ 은 $y\' = 0$ 이고 우변도 $3\\cdot 0 = 0$ 이라 해입니다. 이 레슨의 $y(2 - y)$ 와 마찬가지로 $0$ 과 $3$ 사이의 해들은 $y = 3$ 으로 다가갑니다.' } },

    { tag: '흔한 오해', title: '해에 대한 오해',
      html: `<div class="note warn"><b>오해 1. "미분방정식을 풀면 숫자가 나온다"</b>
          미분방정식의 해는 함수입니다. "$y(2)$ 를 구하라" 같은 질문의 답은 숫자지만, 그것은 해(함수)를 먼저 정한 뒤 한 점에서 값을 읽은 것입니다.</div>
        <div class="note warn"><b>오해 2. "해는 하나뿐이다"</b>
          방정식만으로는 상수 $C$ 를 품은 해의 가족이 나옵니다. $y\' = 2y$ 의 $y = Ce^{2x}$ 처럼 $C$ 마다 다른 해가 있고, 초기조건을 주어야 하나로 정해집니다.</div>` },

    { tag: '흔한 오해', title: '기울기장에 대한 오해',
      html: `<div class="note warn"><b>오해 3. "선분이 길면 변화가 빠르다"</b>
          기울기장의 선분은 모두 같은 길이로 그립니다. 변화가 빠른지는 선분이 얼마나 <b>가파른지</b>로 읽습니다.</div>
        <div class="note warn"><b>오해 4. "해 곡선끼리 교차할 수도 있다"</b>
          $F$ 가 매끄러운 보통의 경우에는 교차하지 않습니다. 교차점에서 출발한 해가 두 갈래로 나뉘면, 같은 초기조건에서 해가 둘이 되기 때문입니다. 해가 하나로 정해지는 조건은 완료 화면의 "더 엄밀하게"에서 다룹니다. 다만 평형선에 "다가가기만" 하는 해는 있습니다. $y\' = y(2 - y)$ 의 해들은 $y = 2$ 에 한없이 가까워지지만 닿지는 않습니다.</div>` },

    { tag: '풀이 예제', title: '해의 가족과 초기조건',
      html: '<p>문제: $y = Ce^{-2x}$ 가 $y\' + 2y = 0$ 의 해임을 보이고, $y(0) = 3$ 인 해를 구하라. 먼저 직접 풀어 본 뒤 한 단계씩 펼쳐 보세요.</p>',
      steps: [
        '미분: 연쇄법칙으로 $y\' = C\\cdot(-2)e^{-2x} = -2Ce^{-2x}$.',
        '대입: $y\' + 2y = -2Ce^{-2x} + 2Ce^{-2x} = 0$. $C$ 가 무엇이든 성립하므로 $y = Ce^{-2x}$ 는 해의 가족입니다.',
        '초기조건: $y(0) = Ce^0 = C = 3$.',
        '답: $y = 3e^{-2x}$. 해석하면 $y\' = -2y$ 이므로 높이가 클수록 빨리 줄어들고, 0에 가까워질수록 천천히 줄어듭니다. 실제로 $y(1) = 3e^{-2} \\approx 0.406$ 입니다.',
      ] },

    { tag: '풀이 예제', title: '직선 해가 숨어 있는 방정식',
      html: `<p>문제: $y = x - 1 + Ce^{-x}$ 가 $y\' = x - y$ 의 해임을 보이고, $y(0) = 0$ 인 해를 구하라. 해 가운데 직선이 있는지도 찾아라.</p>`,
      steps: [
        '좌변: $y\' = 1 - Ce^{-x}$.',
        '우변: $x - y = x - (x - 1 + Ce^{-x}) = 1 - Ce^{-x}$. 좌변과 같으므로 모든 $C$ 에 대해 해입니다.',
        '초기조건: $y(0) = -1 + C = 0$ 이므로 $C = 1$, 해는 $y = x - 1 + e^{-x}$. 예를 들어 $y(1) = e^{-1} \\approx 0.368$ 입니다.',
        `직선 해: $C = 0$ 이면 $y = x - 1$. 기울기 1인 직선이고, 실제로 $y' = 1$, $x - y = 1$ 로 맞습니다. 다른 해들은 $Ce^{-x}$ 가 사라지면서 이 직선에 다가갑니다. "직접 해 보기" 카드에서 $y' = x - y$ 를 골라 확인해 보세요.`,
      ] },

    { tag: 'AI 연결', title: '학습은 기울기장을 따라 흐르는 것',
      html: `<p>신경망 학습은 손실 $L(\\theta)$ 를 줄이도록 파라미터 $\\theta$ 를 조금씩 바꾸는 과정입니다. 경사하강법의 한 걸음은 $\\theta \\leftarrow \\theta - \\eta\\nabla L(\\theta)$ 입니다. 학습률 $\\eta$ 를 한없이 작게 하고 걸음 수를 늘리면, 파라미터는 미분방정식 $$\\theta'(t) = -\\nabla L(\\theta)$$ 를 따라 매끄럽게 움직입니다. 이것을 ${term('기울기 흐름', 'gradient flow')}이라고 부릅니다.</p>
        <p>이 레슨의 언어로 말하면, 손실 지형이 기울기장을 만들고 학습은 초기 파라미터에서 출발한 해 곡선입니다. 초기값이 다르면 다른 해 곡선을 따라가 다른 곳에 도착한다는 것도 같습니다.</p>
        <p>최근 모델은 이 생각을 거꾸로 씁니다. Neural ODE는 은닉 상태가 $h'(t) = f_\\theta(h, t)$ 를 따르게 하고, 신경망이 기울기장 $f_\\theta$ 자체를 학습합니다. 확산 모델의 샘플링(probability flow ODE)도 학습된 기울기장을 따라 노이즈에서 이미지로 흘러가는 것입니다.</p>` },
  ],
  extras: [
    { kind: 'rigor', title: '해의 존재와 유일성',
      html: `<p><b>피카르–린델뢰프 정리.</b> $F$ 와 $\\partial F/\\partial y$ 가 $(x_0, y_0)$ 근처에서 연속이면, $y' = F(x, y)$, $y(x_0) = y_0$ 의 해가 $x_0$ 근처에서 <b>존재하고 유일</b>하다.</p>
        <p>그래서 기울기장 위의 해 곡선들은 서로 교차하지 않습니다(교차점에서 두 해가 갈라지면 유일성에 어긋남).</p>
        <p>반례: $y' = 3y^{2/3}$, $y(0) = 0$ 은 $y = 0$ 과 $y = x^3$ 이 모두 해입니다. $\\partial F/\\partial y = 2y^{-1/3}$ 이 $y = 0$ 에서 정의되지 않기 때문입니다. $y' = -x/y$ 도 $y = 0$ 에서 $F$ 가 정의되지 않아 해(원)가 $x$축에서 끝납니다.</p>` },
  ],
  practice: { count: 7, generators },
};
