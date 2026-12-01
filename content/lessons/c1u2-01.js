// C1-U2 도함수: 정의와 기본 규칙 · 레슨 1: 할선에서 접선으로 (순간변화율)
// 파일럿(2026-12-01): "풀어 쓰기" 기준 레슨. 왜 필요한가 → 숫자로 먼저 → 일반화(식 읽기) → 유도 → 흔한 오해 순서.
// 범위: "한 점에서의" 순간변화율까지. 도함수를 함수로 보는 것과 미분가능성은 c1u2-02가 다룬다.
import { createGraph, COL, fmt } from '../../js/viz/graph.js';
import { randInt, nonzero, pick, shuffle } from '../../js/practice/engine.js';
import { terms } from '../../js/core/term.js';

const term = terms();
const c = (col, s) => `<span style="color:${col}">${s}</span>`; // 그림 속 색과 같은 색으로 글자 칠하기
// 다항식 TeX: poly([[3, 'x^2'], [-1, 'x'], [2, '']]) → "3x^2 - x + 2"
const poly = ts => ts.filter(([k]) => k).map(([k, v], i) => (k < 0 ? (i ? ' - ' : '-') : i ? ' + ' : '') + (Math.abs(k) === 1 && v ? '' : Math.abs(k)) + v).join('') || '0';
const num = x => String(+x.toFixed(6)); // 부동소수점 꼬리 제거: 6.000999999 → 6.001

// ---------- 숫자로 먼저: f(x) = x², a = 3 ----------
const sq = x => x * x;
const q3 = h => (sq(3 + h) - sq(3)) / h; // 간격 h짜리 할선 기울기 = 6 + h
const HS = [1, 0.5, 0.1, 0.01, 0.001];
const numTable = `<table class="numtab">
  <tr><th>간격 $h$</th>${HS.map(h => `<td>${h}</td>`).join('')}</tr>
  <tr><th>$\\dfrac{(3+h)^2 - 9}{h}$</th>${HS.map(h => `<td>${num(q3(h))}</td>`).join('')}</tr>
  <tr><th>간격 $h$</th>${HS.map(h => `<td>${-h}</td>`).join('')}</tr>
  <tr><th>$\\dfrac{(3+h)^2 - 9}{h}$</th>${HS.map(h => `<td>${num(q3(-h))}</td>`).join('')}</tr></table>`;

// 할선 여러 개를 부채꼴로 겹쳐 그리기: h가 줄수록 한 직선으로 모인다
function fanDraw(g, s) {
  g.fn(sq, COL.f, 2.5);
  const hs = HS.slice(0, s.k);
  for (const h of hs) for (const sgn of s.neg ? [1, -1] : [1]) {
    const hh = sgn * h;
    g.line(3, 9, q3(hh), COL.sec, 1.5);
    g.dot(3 + hh, sq(3 + hh), COL.sec, 4);
  }
  g.dot(3, 9, COL.f, 6); g.text(3, 9, 'P(3, 9)', COL.f);
  const last = hs[hs.length - 1];
  return `할선 ${hs.length * (s.neg ? 2 : 1)}개를 그렸습니다.<br>
    가장 짧은 간격 $h = ${last}$: 기울기 ${c(COL.sec, num(q3(last)))}${s.neg ? `, $h = ${-last}$: 기울기 ${c(COL.sec, num(q3(-last)))}` : ''}<br>
    <span class="muted">간격이 줄수록 할선들이 한 직선으로 겹쳐집니다.</span>`;
}

// ---------- 평균 = 할선: 위치-시간 그래프 ----------
const trip = t => 160 * (t / 2) ** 2 * (3 - t) ; // 0~2시간, 0~160km로 가는 매끄러운 곡선
function avgDraw(g, s) {
  const A = s.points.A, B = s.points.B;
  g.fn(trip, COL.f, 2.5, null, 0, 2);
  if (Math.abs(B.x - A.x) <= 1e-6) return `두 점이 겹쳤습니다. 이동 거리 0 km ÷ 걸린 시간 0 h 는 $\\frac{0}{0}$ 이라 평균 속도를 정할 수 없습니다.<br><span class="muted">두 점을 끌어 구간을 바꿔 보세요.</span>`;
  const m = (B.y - A.y) / (B.x - A.x || 1e-9);
  if (Math.abs(B.x - A.x) > 1e-6) g.line(A.x, A.y, m, COL.sec, 2);
  g.segment(A.x, A.y, B.x, A.y, COL.gray, 2, [3, 3]);
  g.segment(B.x, A.y, B.x, B.y, COL.df, 2.5);
  return `${c(COL.df, `이동 거리 ${fmt(B.y - A.y, 1)} km`)} ÷ ${c(COL.gray, `걸린 시간 ${fmt(B.x - A.x, 2)} h`)}<br>
    = ${c(COL.sec, `평균 속도 <b>${fmt(m, 1)} km/h</b>`)}<br><span class="muted">두 점을 끌어 구간을 바꿔 보세요.</span>`;
}

// ---------- 탐험: 할선 → 접선 ----------
const FN = {
  sq: { label: 'x²', f: x => x * x, df: x => 2 * x },
  cub: { label: '½x³ − 1.5x', f: x => 0.5 * x ** 3 - 1.5 * x, df: x => 1.5 * x * x - 1.5 },
};
function secDraw(g, s) {
  const F = FN[s.which], P = s.points.P;
  P.y = F.f(P.x);
  const a = P.x, h = Math.abs(s.h) < 1e-9 ? 1e-9 : s.h, fa = F.f(a), fb = F.f(a + h);
  const m = (fb - fa) / h;
  g.fn(F.f, COL.f, 2.5);
  if (s.showTan) g.line(a, fa, F.df(a), COL.tan, 2, [6, 4]);
  if (Math.abs(s.h) < 1e-9) return `$h = 0$ 이면 Q가 P와 겹쳐 할선이 정해지지 않습니다($\\frac{0}{0}$).<br><span class="muted">$h$ 를 0이 아닌 아주 작은 값으로 두고 보세요.</span>`;
  g.line(a, fa, m, COL.sec, 2.5);
  g.segment(a, fa, a + h, fa, COL.gray, 2, [3, 3]);   // 가로 변화 h
  g.segment(a + h, fa, a + h, fb, COL.df, 2.5);       // 세로 변화 f(a+h) − f(a)
  g.dot(a + h, fb, COL.sec, 6);
  g.text(a + h, fb, 'Q', COL.sec);
  return `$a = ${fmt(a, 2)}$, &nbsp;$h = ${fmt(h, 4)}$<br>
    ${c(COL.df, `세로 변화 $f(a+h) - f(a) = ${fmt(fb - fa, 4)}$`)}<br>
    ${c(COL.sec, `할선 기울기 $= ${fmt(m, 4)}$`)}<br>
    ${s.showTan ? c(COL.tan, `접선 기울기 $= ${fmt(F.df(a), 4)}$`) + `<br><span class="muted">둘의 차이: ${fmt(m - F.df(a), 4)}</span>` : '<span class="muted">"접선 보기"를 켜면 할선이 어디로 가는지 보입니다.</span>'}`;
}

// ---------- 연습 문제 ----------
const WHY = [ // "왜?"를 묻는 개념 문제: [질문, 정답, 오답들, 해설]
  ['$f(x) = x^2$ 의 $x = 3$ 에서 $\\dfrac{(3+h)^2 - 9}{h}$ 를 계산할 때 $h = 0$ 을 바로 넣지 않는 이유는?',
    '분모가 0이 되어 식 자체가 정의되지 않기 때문에, $h \\ne 0$ 인 채로 정리한 뒤 극한을 본다',
    ['$h = 0$ 을 넣으면 답이 0이 나오기 때문', '$h$ 는 항상 양수여야 하기 때문', '$h = 0$ 이면 함숫값 $f(3)$ 이 정의되지 않기 때문'],
    '$h = 0$ 이면 $\\frac{0}{0}$ 이 되어 아무 값도 아닙니다. 그래서 $h \\ne 0$ 일 때 약분해 $6 + h$ 를 얻고, $h$ 가 0으로 다가갈 때의 극한 6을 봅니다.'],
  ['$\\dfrac{(3+h)^2 - 9}{h}$ 를 약분해 $6 + h$ 로 바꾸는 것이 정당한 이유는?',
    '이 식은 $h \\ne 0$ 일 때만 다루고, 그때는 분자·분모를 $h$ 로 나눌 수 있기 때문',
    ['$h$ 가 아주 작아서 무시해도 되기 때문', '분모의 $h$ 와 분자의 $h$ 는 항상 지워도 되기 때문', '$h = 0$ 에서 두 식의 값이 같기 때문'],
    '극한은 $h = 0$ 에서의 값이 아니라 $h \\ne 0$ 인 값들이 어디로 가는지를 봅니다. $h \\ne 0$ 이면 $h$ 로 나누는 것이 문제없으므로, 두 식은 $h = 0$ 을 뺀 모든 곳에서 같습니다.'],
  ['$s(t)$ 가 위치일 때, 0시부터 2시까지 출발점으로 되돌아왔다면 평균속도는 0이다. 이것으로 알 수 있는 것은?',
    '중간에 멈춰 있었는지 알 수 없다. 평균은 양 끝만 보기 때문이다',
    ['2시간 내내 멈춰 있었다', '어느 순간에도 속도가 0인 적이 없었다', '순간속도도 항상 0이었다'],
    '평균변화율은 두 점 $(0, s(0))$, $(2, s(2))$ 를 잇는 할선 하나의 기울기입니다. 그 사이에 무슨 일이 있었는지는 알려 주지 않습니다. 그래서 순간변화율이 필요합니다.'],
  ['할선의 두 번째 점 Q를 P의 <b>왼쪽</b>($h < 0$)에서 다가오게 해도 같은 접선 기울기를 얻어야 하는 이유는?',
    '극한이 존재하려면 $h$ 가 양쪽 어느 방향에서 0으로 가도 같은 값으로 모여야 하기 때문',
    ['왼쪽에서 오면 기울기의 부호가 반대가 되기 때문', '$h < 0$ 은 정의에 쓰지 않기 때문', '왼쪽 할선은 항상 접선보다 가파르기 때문'],
    '$\\lim_{h\\to0}$ 은 양쪽 극한이 모두 같을 때만 존재합니다(극한 단원). 숫자 표에서도 $h = -0.001$ 일 때 5.999, $h = 0.001$ 일 때 6.001로 양쪽에서 6에 모였습니다.'],
];

const generators = [
  rng => { // 평균변화율
    const p = nonzero(rng, -3, 3), qq = randInt(rng, -4, 4), a = randInt(rng, -3, 2), b = a + randInt(rng, 1, 3);
    const f = x => p * x * x + qq * x, ans = (f(b) - f(a)) / (b - a);
    return {
      kind: 'numeric', answer: ans, expected: String(ans),
      prompt: `$f(x) = ${poly([[p, 'x^2'], [qq, 'x']])}$ 의 구간 $[${a}, ${b}]$ 에서의 평균변화율은?`,
      hints: ['평균변화율 = 두 점을 잇는 할선의 기울기 $= \\dfrac{f(b) - f(a)}{b - a}$', `$f(${b}) = ${f(b)}$, $f(${a}) = ${f(a)}$`],
      solution: `$\\dfrac{f(${b}) - f(${a})}{${b} - (${a})} = \\dfrac{${f(b)} - (${f(a)})}{${b - a}} = ${ans}$`,
    };
  },
  rng => { // 표로 순간속도 추정
    const k = pick(rng, [2, 3, 4, 5]), t0 = randInt(rng, 1, 4);
    const s = t => k * t * t, hs = [0.1, 0.01, 0.001], v = 2 * k * t0;
    return {
      kind: 'numeric', answer: v, tol: 0.05, expected: String(v),
      prompt: `물체의 위치가 $s(t) = ${k}t^2$ (m) 이다. 구간 $[${t0}, ${t0} + h]$ 의 평균속도가 아래와 같을 때, $t = ${t0}$ 에서의 순간속도(m/s)를 추정하세요.<br>
        <table class="numtab"><tr><th>$h$</th>${hs.map(h => `<td>${h}</td>`).join('')}</tr><tr><th>평균속도</th>${hs.map(h => `<td>${((s(t0 + h) - s(t0)) / h).toFixed(4)}</td>`).join('')}</tr></table>`,
      hints: ['$h$ 가 0에 가까워질 때 평균속도가 모이는 값이 순간속도입니다.', `평균속도는 $${2 * k * t0} + ${k}h$ 꼴입니다.`],
      solution: `$\\dfrac{${k}(${t0} + h)^2 - ${k}\\cdot${t0}^2}{h} = ${2 * k * t0} + ${k}h \\to ${v}$ m/s`,
    };
  },
  rng => { // 여러 단계: 정의로 이차함수의 순간변화율 구하기
    const p = nonzero(rng, -3, 3), qq = randInt(rng, -5, 5), r = randInt(rng, -4, 4), a = randInt(rng, -3, 3);
    const f = x => p * x * x + qq * x + r, A = 2 * p * a + qq;
    return {
      kind: 'numeric', answer: A, expected: String(A),
      prompt: `정의 $\\displaystyle\\lim_{h\\to0}\\frac{f(a+h) - f(a)}{h}$ 를 써서 $f(x) = ${poly([[p, 'x^2'], [qq, 'x'], [r, '']])}$ 의 $x = ${a}$ 에서의 순간변화율을 구하세요.`,
      hints: [
        `1단계: $f(${a} + h)$ 를 전개하세요. $(${a} + h)^2 = ${poly([[a * a, ''], [2 * a, 'h'], [1, 'h^2']])}$`,
        `2단계: $f(${a} + h) - f(${a})$ 를 정리하면 상수항이 모두 사라지고 $h$ 가 들어간 항만 남습니다: $${poly([[A, 'h'], [p, 'h^2']])}$`,
        '3단계: $h$ 로 나눈 뒤 $h \\to 0$.',
      ],
      solution: `$f(${a} + h) - f(${a}) = ${poly([[p, `\\big((${a}+h)^2 - ${a * a}\\big)`], [qq, 'h']])} = ${poly([[2 * p * a, 'h'], [p, 'h^2'], [qq, 'h']])}$<br>
        $h$ 로 나누면 $${poly([[A, ''], [p, 'h']])}$, $h \\to 0$ 이면 <b>${A}</b>.`,
    };
  },
  rng => { // 조작: 접선 기울기가 k인 점 찾기
    const k = pick(rng, [-2, -1.5, -1, -0.5, 0.5, 1, 1.5, 2]), target = 2 * k;
    const f = x => x * x / 4;
    return {
      kind: 'manipulate',
      prompt: `곡선 $y = \\dfrac{x^2}{4}$ 위의 점 P를 끌어서, P에서의 <b>접선 기울기가 ${k}</b>가 되게 하세요.`,
      mount: el => createGraph(el, { width: 380, height: 280, x: [-5, 5], y: [-1, 6],
        points: [{ id: 'P', x: 0, on: f, color: COL.f, label: 'P', draggable: true, snap: 0.5 }],
        draw: (g, s) => { g.fn(f, COL.f, 2.5); const a = s.points.P.x; g.line(a, f(a), a / 2, COL.tan, 2); return `접선 기울기 = <b>${fmt(a / 2)}</b>`; } }),
      check: api => Math.abs(api.get().P - target) < 0.13,
      expected: { get: () => ({ P: target }) },
      hints: ['P를 움직이며 접선이 얼마나 기울었는지 보세요.', '이 곡선에서 $x = a$ 의 접선 기울기는 $\\dfrac{a}{2}$ 입니다(위의 $x^2$ 유도와 같은 방법).'],
      solution: `$\\dfrac{a}{2} = ${k}$ 이므로 $a = ${target}$. 기울기가 음수인 곳은 왼쪽(내려가는 쪽)입니다.`,
    };
  },
  rng => { // 해석: 평균 vs 순간
    const a = randInt(rng, 0, 3), b = a + randInt(rng, 1, 4);
    const choices = [`구간 $[${a}, ${b}]$ 의 평균속도`, `$t = ${b}$ 에서의 순간속도`, `$t = ${a}$ 에서의 순간속도`, `$t = ${b}$ 에서의 위치`];
    const ask = pick(rng, [0, 1]);
    const prompt = ask === 0
      ? `$s(t)$ 가 위치일 때, $\\dfrac{s(${b}) - s(${a})}{${b} - ${a}}$ 가 뜻하는 것은?`
      : `$s(t)$ 가 위치일 때, $\\displaystyle\\lim_{h\\to 0}\\dfrac{s(${b} + h) - s(${b})}{h}$ 가 뜻하는 것은?`;
    return {
      kind: 'choice', choices, answer: String(ask), expected: String(ask), prompt,
      hints: ['극한이 없으면 두 점을 잇는 할선(평균), 극한이 있으면 한 점의 접선(순간)입니다.'],
      solution: ask === 0 ? '두 시각 사이의 위치 변화 ÷ 걸린 시간: 평균속도(할선의 기울기)입니다.' : `$h \\to 0$ 으로 간격을 없앴으므로 $t = ${b}$ 에서의 순간속도(접선의 기울기)입니다.`,
    };
  },
  rng => { // "왜?" 개념 문제: 보기 순서를 섞고 정답 위치를 계산한다
    const [prompt, right, wrongs, why] = pick(rng, WHY);
    const choices = shuffle(rng, [right, ...wrongs]);
    const k = String(choices.indexOf(right));
    return { kind: 'choice', choices, answer: k, expected: k, prompt, hints: ['극한은 "그 점에서의 값"이 아니라 "그 점으로 다가갈 때 모이는 값"이라는 것을 떠올리세요.'], solution: why };
  },
];

export default {
  id: 'c1u2-01',
  title: '할선에서 접선으로: 순간변화율',
  skill: 'c1u2.secant-tangent',
  cards: [
    { tag: '생각해 보기', title: '속도계의 숫자는 어디서 올까',
      html: `<p>자동차 속도계는 "지금 이 순간 시속 60km"라고 알려 줍니다. 그런데 속도는 원래 <b>움직인 거리 ÷ 걸린 시간</b>입니다.</p>
        <p>"이 순간"에는 걸린 시간이 0이고, 그동안 움직인 거리도 0입니다. 계산하면 $\\frac{0}{0}$, 아무 값도 아닙니다. 그런데도 속도계에는 분명히 숫자가 찍힙니다.</p>
        <p>이번 레슨은 이 질문 하나를 끝까지 따라갑니다. 답이 곧 미적분의 중심 개념인 <b>도함수</b>의 출발점이고, 신경망이 학습할 때 쓰는 <b>기울기</b>와 같은 개념입니다.</p>` },

    { tag: '왜 필요한가', title: '평균은 계산할 수 있다',
      html: `<p>서울에서 대전까지 160km를 2시간 만에 갔다면 평균 속도는 $160 \\div 2 = 80$ km/h 입니다. 중간에 멈췄든 빨리 달렸든 <b>처음과 끝만 보고</b> 계산합니다.</p>
        <p>그래프로 옮기면 가로축이 시간, 세로축이 위치입니다. 평균 속도는 "세로 변화 ÷ 가로 변화", 즉 <b>두 점을 잇는 직선의 기울기</b>입니다. 이 직선을 ${term('할선', 'secant line')}이라고 부릅니다.</p>`,
      mount: el => createGraph(el, { x: [-0.1, 2.2], y: [-15, 180], width: 480, height: 320,
        points: [{ id: 'A', x: 0, on: trip, color: COL.f, label: '출발', draggable: true, min: 0, max: 2 },
          { id: 'B', x: 2, on: trip, color: COL.f, label: '도착', draggable: true, min: 0, max: 2 }],
        draw: avgDraw }) },

    { tag: '왜 필요한가', title: '평균변화율과 그 한계',
      html: `<p>속도에만 해당하는 이야기가 아닙니다. 어떤 함수 $f$ 에서든 $x$ 가 $a$ 에서 $b$ 로 바뀔 때 $f$ 가 평균적으로 얼마나 빨리 변했는지를 ${term('평균변화율', 'average rate of change')}이라고 하고, 이렇게 씁니다.</p>
        <p>$$\\text{평균변화율} = \\frac{f(b) - f(a)}{b - a} = \\frac{\\text{세로 변화}}{\\text{가로 변화}} = \\text{할선의 기울기}$$</p>
        <p>평균변화율은 그냥 나눗셈이라 언제든 계산할 수 있습니다. 하지만 처음과 끝 사이의 일은 전혀 알려 주지 않습니다. 출발점으로 되돌아오는 왕복 여행이라면 평균 속도는 0인데, 그동안 차는 계속 움직였습니다.</p>`,
      check: { kind: 'numeric', answer: 4, expected: '4',
        prompt: '$f(x) = x^2$ 에서 $x$ 가 1에서 3으로 바뀔 때의 평균변화율은?',
        hint: '$f(3) = 9$, $f(1) = 1$ 입니다. 세로 변화 ÷ 가로 변화를 계산하세요.',
        why: '$\\dfrac{f(3) - f(1)}{3 - 1} = \\dfrac{9 - 1}{2} = 4$. 점 $(1, 1)$ 과 $(3, 9)$ 를 잇는 할선의 기울기가 4라는 뜻입니다.' } },

    { tag: '숫자로 먼저', title: '간격을 줄이는 우회로',
      html: `<p>"순간"의 변화율은 바로 계산할 수 없으니 우회로를 택합니다. <b>간격을 아주 짧게 잡은 평균변화율</b>을 계산하고, 간격을 줄일 때 그 값이 어떻게 되는지 지켜봅니다.</p>
        <p>예: $f(x) = x^2$ 의 $x = 3$. 기준점은 $P(3, 9)$, 두 번째 점은 $x = 3 + h$ 에 둡니다. $h$ 는 "가로로 얼마나 떨어졌나"를 나타내는 간격입니다. 할선의 기울기는</p>
        <p>$$\\frac{f(3+h) - f(3)}{(3+h) - 3} = \\frac{(3+h)^2 - 9}{h}$$</p>
        <p>입니다. 다음 카드에서 $h$ 에 실제 숫자를 넣어 봅니다.</p>` },

    { tag: '숫자로 먼저', title: 'h에 숫자를 넣어 보면',
      html: `<p>아래 숫자는 위 식을 실제로 계산한 값입니다. 오른쪽(양수 $h$)과 왼쪽(음수 $h$)에서 모두 다가가 봤습니다.</p>
        ${numTable}
        <p>두 가지가 보입니다. 첫째, $h$ 가 작아질수록 값이 <b>6</b>에 다가갑니다. 둘째, 오른쪽에서는 6보다 조금 크고(6.1, 6.01, 6.001) 왼쪽에서는 조금 작습니다(5.9, 5.99, 5.999). 양쪽 모두 같은 수 6을 향합니다.</p>`,
      check: { kind: 'numeric', answer: 6.0001, expected: '6.0001',
        prompt: '규칙을 이어 가면, $h = 0.0001$ 일 때 값은? (계산기 없이 규칙으로 맞혀 보세요.)',
        hint: '$h = 0.1$ 이면 6.1, $h = 0.01$ 이면 6.01이었습니다. 값과 $h$ 사이에 어떤 관계가 있나요?',
        why: '표의 값은 언제나 $6 + h$ 였습니다. 그래서 $h = 0.0001$ 이면 6.0001입니다. 왜 정확히 $6 + h$ 인지는 뒤의 "유도"에서 식으로 확인합니다.' } },

    { tag: '숫자로 먼저', title: '할선들이 한 직선으로 모인다',
      html: `<p>같은 할선들을 한꺼번에 겹쳐 그렸습니다. 슬라이더로 할선을 하나씩 추가해 보세요. 간격이 줄수록 할선들이 한 직선으로 겹쳐집니다. 그 직선이 $x = 3$ 에서의 <b>접선</b>이고, 기울기가 6입니다.</p>`,
      mount: el => createGraph(el, { x: [0, 5], y: [-2, 18], state: { k: 2, neg: false },
        controls: `<label class="row">할선 수 <input type="range" min="1" max="${HS.length}" step="1" data-s="k"></label>
          <label class="row"><input type="checkbox" data-s="neg"> 왼쪽($h \\lt 0$)에서도</label>`,
        draw: fanDraw }) },

    { tag: '직접 해 보기', title: '할선을 접선으로 접어 넣기',
      html: `<p>${c(COL.f, '<b>곡선</b>')} 위의 점 P를 끌어 기준점을 옮기고, $h$ 를 줄이거나 <b>h → 0</b> 을 눌러 보세요. ${c(COL.sec, '할선')}의 기울기는 ${c(COL.df, '세로 막대')} ÷ ${c(COL.gray, '가로 점선')} 입니다.</p>
        <p>$h$ 가 작아지면 두 길이가 함께 0으로 줄지만, 그 <b>비율</b>은 0이 되지 않고 ${c(COL.tan, '접선')} 기울기에 다가갑니다. $\\frac{0}{0}$ 문제의 답이 이것입니다. 둘 다 0으로 가더라도 둘의 비는 특정한 값으로 모일 수 있습니다.</p>`,
      mount: el => createGraph(el, { x: [-3, 3], y: [-2.5, 6], state: { which: 'sq', h: 1.5, showTan: false },
        points: [{ id: 'P', x: 0.8, on: () => 0, color: COL.f, label: 'P', draggable: true, min: -2.5, max: 2.5 }],
        controls: `<label class="row">함수 <select data-s="which">${Object.entries(FN).map(([k, F]) => `<option value="${k}">${F.label}</option>`).join('')}</select></label>
          <label class="row">h <input type="range" min="-2" max="2" step="0.01" data-s="h"><b data-out="h"></b></label>
          <label class="row"><input type="checkbox" data-s="showTan"> 접선 보기</label>
          <div class="row"><button data-act="shrink">h → 0</button><button data-act="reset">h = 1.5</button></div>`,
        draw: secDraw,
        actions: {
          shrink: api => { const h0 = api.state.h || 1.5; api.animate(t => { api.state.h = h0 * (1 - t) ** 3 + Math.sign(h0) * 0.001 * t; }, 1800); },
          reset: api => { api.state.h = 1.5; api.redraw(); },
        } }) },

    { tag: '일반화', title: '숫자를 기호로',
      html: `<p>숫자 3 대신 아무 점 $a$ 에서 할 수 있도록 기호로 적습니다. 한 번 일반화해 두면 어떤 함수, 어떤 점에서도 같은 절차를 쓸 수 있습니다.</p>
        <p class="big-idea">$$f'(a) = \\lim_{h\\to 0}\\frac{f(a+h) - f(a)}{h}$$</p>
        <p>기호가 많아 보이지만, 하나하나가 앞의 그림 속 무언가에 대응합니다. "다음 단계"를 눌러 하나씩 읽어 봅시다.</p>`,
      steps: [
        '$a$: 기준점 P의 $x$ 좌표. 숫자 예에서는 3이었습니다.',
        `$h$: 두 번째 점 Q까지의 가로 간격(${c(COL.gray, '가로 점선')}). 양수면 Q가 오른쪽, 음수면 왼쪽입니다.`,
        `$f(a+h) - f(a)$: 두 점의 높이 차이(${c(COL.df, '세로 막대')}).`,
        `$\\dfrac{f(a+h) - f(a)}{h}$: 세로 ÷ 가로, 즉 ${c(COL.sec, '할선')}의 기울기. 이 식을 ${term('차분몫', 'difference quotient')}이라고 부릅니다.`,
        '$\\lim_{h\\to 0}$: 간격 $h$ 를 0으로 <b>보내되 0이 되지는 않게</b> 하면서 값이 어디로 모이는지 봅니다. 극한 단원의 그 극한입니다.',
        `$f'(a)$ ("에프 프라임 에이"): 그렇게 모인 값. $a$ 에서의 ${term('순간변화율', 'instantaneous rate of change')} 또는 ${term('미분계수', 'derivative at a point')}라고 부르고, 그림으로는 ${c(COL.tan, '접선')}의 기울기입니다.`,
      ] },

    { tag: '일반화', title: '왜 h = 0을 그냥 넣지 않을까',
      html: `<p>대입하면 $\\frac{f(a) - f(a)}{0} = \\frac{0}{0}$ 이 되어 아무 값도 아닙니다. 차분몫을 $h$ 의 함수로 보면, $h = 0$ 에서만 정의되지 않은 <b>구멍이 있는 함수</b>입니다.</p>
        <p>극한 단원의 "구멍 메우기"와 똑같은 상황입니다. 구멍 자리의 값은 없지만, 구멍 주변의 값들이 어디로 모이는지는 물을 수 있고, 그 답이 $f'(a)$ 입니다.</p>
        <p>${term('접선', 'tangent line')}의 뜻도 여기서 정리됩니다. 접선을 먼저 정해 두고 기울기를 구한 것이 아니라, 거꾸로 "할선들이 모여드는 직선"을 접선이라고 <b>정의</b>한 것입니다.</p>`,
      check: { kind: 'choice', answer: 0, expected: '0',
        choices: ['$h = 0$ 에만 구멍이 뚫린 직선', '$h = 0$ 에서 위아래로 무한히 커지는 곡선(수직 점근선)', '$h = 0$ 에서 값이 뚝 끊겨 뛰는 그래프(점프)', '$h = 0$ 을 포함해 끊김 없는 직선'],
        prompt: '$f(x) = x^2$, $a = 3$ 일 때 $g(h) = \\dfrac{(3+h)^2 - 9}{h}$ 를 $h$ 의 함수로 그리면 어떤 모양일까요?',
        hint: '숫자 표에서 $g(h)$ 는 언제나 $6 + h$ 였습니다. 그런데 $h = 0$ 에서는 정의가 되나요?',
        why: '$h \\ne 0$ 이면 $g(h) = 6 + h$ 이므로 기울기 1인 직선입니다. 다만 $h = 0$ 에서는 $\\frac00$ 이라 정의되지 않으므로 $(0, 6)$ 자리에 구멍이 있습니다. 그 구멍의 높이 6이 바로 $f\'(3)$ 입니다.' } },

    { tag: '유도', title: '왜 정확히 6 + h였을까',
      html: `<p>표에서 본 "$6 + h$" 규칙은 우연이 아닙니다. 3 대신 일반적인 $a$ 로 식을 직접 정리해 봅시다. 한 단계씩 펼쳐집니다.</p>`,
      steps: [
        '<b>1단계.</b> $f(a+h)$ 를 전개합니다: $(a+h)^2 = a^2 + 2ah + h^2$.',
        '<b>2단계.</b> $f(a)$ 를 뺍니다. $a^2$ 이 지워지고 $h$ 가 들어간 항만 남습니다. $$f(a+h) - f(a) = 2ah + h^2$$ 이 단계가 핵심입니다. $h$ 가 없는 부분이 사라지므로 분자 전체를 $h$ 로 묶을 수 있게 됩니다.',
        '<b>3단계.</b> $h$ 로 나눕니다($h \\ne 0$ 이므로 약분 가능). $$\\frac{2ah + h^2}{h} = 2a + h$$',
        '<b>4단계.</b> $h \\to 0$ 이면 $2a + h \\to 2a$. 따라서 $$f(x) = x^2 \\text{ 이면 } f\'(a) = 2a.$$',
        '<b>확인.</b> $a = 3$ 이면 $2a + h = 6 + h$, 표의 규칙과 정확히 같습니다. 이 결과 하나로 모든 점의 접선 기울기를 압니다. $a = -1$ 이면 $-2$ (내려가는 곳), $a = 0$ 이면 $0$ (바닥에서 수평). $a$ 마다 $f\'(a)$ 가 정해진다는 사실은 다음 레슨에서 "도함수"라는 새 함수가 됩니다.',
      ] },

    { tag: '유도', title: '한 번 더: x³',
      html: `<p>같은 네 단계를 그대로 따릅니다. $(a+h)^3 = a^3 + 3a^2h + 3ah^2 + h^3$ 이므로</p>
        <p>$$\\frac{(a+h)^3 - a^3}{h} = \\frac{3a^2h + 3ah^2 + h^3}{h} = 3a^2 + 3ah + h^2 \\xrightarrow{h\\to0} 3a^2.$$</p>
        <p>약분 뒤에 남은 $3ah + h^2$ 는 모두 $h$ 를 곱하고 있어 $h \\to 0$ 이면 함께 사라집니다. <b>할선과 접선의 차이가 바로 이 부분</b>입니다.</p>`,
      check: { kind: 'numeric', answer: 12, expected: '12',
        prompt: '$f(x) = x^3$ 의 $x = 2$ 에서의 순간변화율 $f\'(2)$ 는?',
        hint: '$f\'(a) = 3a^2$ 에 $a = 2$ 를 넣으세요.',
        why: '$3 \\cdot 2^2 = 12$. $h = 0.01$ 로 확인하면 차분몫은 $12 + 3\\cdot2\\cdot0.01 + 0.0001 = 12.0601$ 로, 12에 가깝습니다.' } },

    { tag: '흔한 오해', title: '접선과 평균에 대한 오해',
      html: `<div class="note warn"><b>오해 1. "접선은 곡선과 한 점에서만 만나는 직선이다"</b>
          원에서는 맞지만 일반적으로는 틀립니다. $y = x^3$ 의 $x = 1$ 에서의 접선 $y = 3x - 2$ 는 $x = -2$ 에서 곡선과 또 만납니다. 반대로 포물선 위의 점을 지나는 수직선은 한 점에서만 만나지만 접선이 아닙니다. 접선은 "만나는 점의 개수"가 아니라 "할선들의 극한"으로 정의됩니다.</div>
        <div class="note warn"><b>오해 2. "평균변화율이 0이면 그동안 변하지 않았다"</b>
          왕복 여행의 평균 속도는 0이지만 차는 계속 움직였습니다. 평균변화율은 양 끝만 보므로 사이에서 오르내린 것은 모두 상쇄됩니다.</div>` },

    { tag: '흔한 오해', title: 'h에 대한 오해',
      html: `<div class="note warn"><b>오해 3. "$h$ 는 아주 작은 양수다"</b>
          $h$ 는 음수일 수도 있습니다. 극한이 존재하려면 양쪽에서 같은 값으로 모여야 합니다. 표에서 6.001(오른쪽)과 5.999(왼쪽)가 모두 6을 향했습니다. 양쪽이 서로 다른 값으로 가는 점(예: $|x|$ 의 꺾인 점)에서는 순간변화율이 없습니다. 다음 레슨에서 다룹니다.</div>
        <div class="note warn"><b>오해 4. "$h$ 를 아주 작게 잡으면 정확한 값이다"</b>
          아무리 작은 $h$ 를 넣어도 결과는 여전히 할선의 기울기($6 + h$), 즉 근삿값입니다. 정확한 값 6은 극한을 취해야 얻습니다. 컴퓨터에서는 $h$ 를 너무 작게 하면 반올림 오차로 오히려 나빠지기도 합니다(완료 화면의 코드 실습에서 확인).</div>` },

    { tag: '풀이 예제', title: '내려가는 곳의 접선 기울기',
      html: '<p>문제: $f(x) = x^2 - 4x$ 의 $x = 1$ 에서의 순간변화율을 정의로 구하라. 먼저 직접 풀어 본 뒤 한 단계씩 펼쳐 보세요.</p>',
      steps: [
        '기준값: $f(1) = 1 - 4 = -3$.',
        '$f(1 + h) = (1 + h)^2 - 4(1 + h) = -3 - 2h + h^2$.',
        '세로 변화: $f(1 + h) - f(1) = -2h + h^2$. 예상대로 $h$ 가 없는 항은 사라졌습니다.',
        '$h$ 로 나누기($h \\ne 0$): $-2 + h$.',
        '$h \\to 0$: $f\'(1) = -2$.',
        '해석: 기울기가 음수이므로 $x = 1$ 근처에서 그래프는 내려갑니다. $x$ 가 조금 늘면 $f$ 는 그 약 2배만큼 줄어듭니다. 실제로 $f(1.01) = -3.0199 \\approx -3 - 2\\times0.01$.',
      ] },

    { tag: '풀이 예제', title: '떨어지는 공의 순간속도',
      html: '<p>문제: 공을 떨어뜨린 지 $t$ 초 뒤 떨어진 거리가 $s(t) = 4.9t^2$ (m) 이다. $t = 2$ 초일 때의 순간속도는?</p>',
      steps: [
        '평균속도로 감 잡기. 2~3초: $44.1 - 19.6 = 24.5$ m/s. 2~2.1초: $\\dfrac{21.609 - 19.6}{0.1} = 20.09$ m/s. 간격을 줄이니 어딘가로 모이고 있습니다.',
        '정의로 계산: $\\dfrac{s(2 + h) - s(2)}{h} = \\dfrac{4.9\\big((2+h)^2 - 4\\big)}{h} = \\dfrac{4.9(4h + h^2)}{h} = 4.9(4 + h)$.',
        '$h \\to 0$: $4.9 \\times 4 = 19.6$ m/s. 2초 순간 공은 초속 19.6m(시속 약 70km)로 떨어지고 있습니다.',
        '점검: 평균속도 24.5, 20.09는 모두 19.6보다 컸습니다. 공은 점점 빨라지므로 2초 <b>이후</b> 구간의 평균은 2초 순간보다 클 수밖에 없습니다. 방향이 맞습니다.',
      ] },

    { tag: '다른 눈으로 보기', title: '대나무는 내일 얼마나 자랄까',
      html: `<p>깨봉수학은 미분을 이런 질문으로 엽니다. 대나무가 내일 얼마나 자랄지 예측하고 싶다면, 지난 한 달의 <b>평균</b> 성장 속도보다 <b>바로 직전의 아주 짧은 순간</b>에 얼마나 늘었는지를 보는 편이 낫습니다. 성장 속도 자체가 계속 바뀌기 때문입니다.</p>
        <p>이번 레슨에서 한 일이 정확히 이것입니다. 평균(할선)에서 출발해 간격 $h$ 를 줄여 "직전의 아주 작은 증가량"의 비율(접선 기울기)로 갔습니다. 그 아주 작은 조각을 $d$ 로 쓰고($dx$, $dy$), 그런 조각을 모두 모으는 것이 적분($\\int$)입니다. 조각이 띄엄띄엄하면 $\\Delta$ 와 $\\Sigma$ 가 됩니다.</p>
        <p class="muted small">관점 출처: <a href="https://www.youtube.com/watch?v=t99QiDaFs1c" target="_blank" rel="noopener">깨봉수학, 미분 영상 (YouTube)</a>. 문장은 이 사이트에서 다시 쓴 것입니다.</p>` },
    { tag: 'AI 연결', title: '기울기는 "손실의 순간변화율"',
      html: `<p>신경망은 가중치 $w$ 를 조금씩 바꾸며 손실 $L(w)$ (틀린 정도)를 줄여 학습합니다. "어느 방향으로, 얼마나 바꿀까?"를 알려 주는 것이 이번 레슨의 순간변화율, 손실의 ${term('기울기', 'gradient')} $\\frac{dL}{dw}$ 입니다. 기울기가 양수면 $w$ 를 줄이고, 음수면 늘립니다. 이것이 경사하강법입니다.</p>
        <p>가장 단순한 계산법은 이번 레슨 그대로, 작은 $h$ 로 차분몫을 구하는 <b>수치 미분</b>입니다. 직접 구현한 역전파가 맞는지 검사할 때 실제로 씁니다(gradient check).</p>
        <p>하지만 학습에는 쓰지 않습니다. 가중치가 수십억 개면 손실을 그만큼 더 계산해야 하고, 오해 4처럼 정확도에도 한계가 있기 때문입니다. 그래서 미분 규칙과 연쇄법칙으로 기울기를 <b>정확하게</b> 계산하고, 이를 자동으로 해 주는 것이 PyTorch 같은 프레임워크의 자동 미분입니다.</p>` },
  ],
  extras: [
    { kind: 'code', title: 'h를 줄이면 할선 기울기는 정말 정확해질까?',
      html: '<p>$f(x) = x^2$ 의 $x = 1$ 에서의 기울기(정답 2)를 할선으로 근사합니다. $h$ 를 $10^{-1}$ 부터 $10^{-15}$ 까지 줄이며 어디서 오차가 다시 커지는지 보세요. 양쪽 점을 쓰는 중앙 차분과도 비교합니다.</p>',
      code: `import numpy as np

f = lambda x: x**2
a, exact = 1.0, 2.0

print(" h          전방 차분 오차     중앙 차분 오차")
for k in range(1, 16, 2):
    h = 10.0**-k
    fwd = (f(a + h) - f(a)) / h
    ctr = (f(a + h) - f(a - h)) / (2 * h)
    print(f"1e-{k:02d}   {abs(fwd - exact):.2e}         {abs(ctr - exact):.2e}")

# h가 작아지면 오차가 줄다가, 어느 순간부터 다시 커진다(반올림 오차).
# 딥러닝 프레임워크가 수치 미분 대신 자동 미분을 쓰는 이유 중 하나다.` },
    { kind: 'rigor', title: '정의와 오차의 크기',
      html: `<p>$f$ 가 $a$ 를 포함하는 열린 구간에서 정의되어 있을 때, 극한 $$f'(a) = \\lim_{h\\to 0}\\frac{f(a+h) - f(a)}{h}$$ 이 (유한한 값으로) 존재하면 $f$ 는 $a$ 에서 <b>미분가능</b>하다고 하고, 이 값을 $a$ 에서의 미분계수라고 합니다. 점 $(a, f(a))$ 를 지나고 기울기가 $f'(a)$ 인 직선을 접선이라고 정의합니다.</p>
        <p>ε-δ 로 쓰면: 모든 $\\varepsilon > 0$ 에 대해 어떤 $\\delta > 0$ 이 있어서, $0 < |h| < \\delta$ 이면 $\\left|\\frac{f(a+h) - f(a)}{h} - f'(a)\\right| < \\varepsilon$. $f(x) = x^2$ 이면 이 차이가 정확히 $|h|$ 이므로 $\\delta = \\varepsilon$ 으로 잡으면 됩니다.</p>
        <p>오차의 크기: $f$ 가 두 번 미분가능하면 테일러 정리로 $\\frac{f(a+h) - f(a)}{h} = f'(a) + \\frac{f''(\\xi)}{2}h$ 이므로 전방 차분 오차는 $O(h)$, 중앙 차분은 1차 오차가 상쇄되어 $O(h^2)$ 입니다($f$ 가 세 번 미분가능할 때).</p>` },
  ],
  practice: { count: 7, generators },
};
