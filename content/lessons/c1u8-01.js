// C1-U8 적분의 응용 · 레슨 1: 평균값과 누적 변화
// 카드형(2026-12-01). 흐름: 유한 평균 → 표본을 늘린 평균(리만 합) → 평균값 공식 → 평균값 정리 → 순변화(나중 = 처음 + ∫변화율).
// 범위: 평균값과 순변화까지. 확률밀도와 기댓값은 이 단원의 마지막 레슨(c1u8-04)이 다룬다.
import { createGraph, COL, fmt } from '../../js/viz/graph.js';
import { P as PAL } from '../../js/viz/palette.js';
import { randInt, nonzero, pick, shuffle } from '../../js/practice/engine.js';
import { terms } from '../../js/core/term.js';

const term = terms();
const c = (col, s) => `<span style="color:${col}">${s}</span>`; // 그림 속 색과 같은 색으로 글자 칠하기
const num = s => { const t = String(s).trim(); return t.includes('/') ? t.split('/').reduce((a, b) => +a / +b) : parseFloat(t); };
const near = (v, tol = 1e-6) => s => Math.abs(num(s) - v) <= tol;
const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
const fracStr = (n, d) => { const k = gcd(n, d) * Math.sign(d); return d / k === 1 ? String(n / k) : `${n / k}/${d / k}`; };
const fracTex = (n, d) => { const k = gcd(n, d) * Math.sign(d), N = n / k, D = d / k; return D === 1 ? String(N) : `${N < 0 ? '-' : ''}\\frac{${Math.abs(N)}}{${D}}`; };
const r4 = x => String(+x.toFixed(4)); // 표에 쓰는 반올림

// ---------- 숫자로 먼저: f(x) = x² 의 [0, 3] 평균, 오른쪽 끝 표본 n개 ----------
const sq = x => x * x;
const sampleAvg = (f, a, b, n) => { let s = 0; for (let k = 1; k <= n; k++) s += f(a + (b - a) * k / n); return s / n; };
const NS = [3, 6, 30, 300];
const sampleTable = `<table class="numtab">
  <tr><th>표본 수 $n$</th>${NS.map(n => `<td>${n}</td>`).join('')}</tr>
  <tr><th>$\\dfrac{1}{n}\\sum f(x_k)$</th>${NS.map(n => `<td>${r4(sampleAvg(sq, 0, 3, n))}</td>`).join('')}</tr></table>`;

function sampleDraw(g, s) {
  const n = Math.round(s.n), xs = Array.from({ length: n }, (_, k) => 3 * (k + 1) / n);
  const avg = sampleAvg(sq, 0, 3, n);
  g.fn(sq, COL.f, 2.5, null, 0, 3.2);
  for (const x of xs) { g.segment(x, 0, x, sq(x), COL.df, n > 40 ? 1 : 2); g.dot(x, sq(x), COL.df, n > 40 ? 2 : 4); }
  g.hline(avg, COL.sec, 2, []);
  if (s.exact) g.hline(3, COL.tan, 2, [6, 4]);
  return `표본 ${n}개: ${c(COL.df, '막대 높이')}의 평균 = ${c(COL.sec, `<b>${fmt(avg, 4)}</b>`)}<br>
    ${s.exact ? c(COL.tan, '점선: 표본을 무한히 늘렸을 때의 평균 3') : '<span class="muted">"극한 보기"를 켜면 표본 평균이 다가가는 높이가 보입니다.</span>'}`;
}

// ---------- 직접 해 보기: f(x) = 2 + sin x + 0.3x,  F(x) = 2x - cos x + 0.15x² ----------
const f = x => 2 + Math.sin(x) + 0.3 * x;
const F = x => 2 * x - Math.cos(x) + 0.15 * x * x;

function avgDraw(g, s) {
  let a = s.points.a.x, b = s.points.b.x;
  if (a > b) [a, b] = [b, a];
  if (b - a < 1e-6) return '구간을 넓혀 보세요.';
  const I = F(b) - F(a), avg = I / (b - a);
  g.fillUnder(f, a, b, PAL.blueSoft);
  g.rect(a, 0, b - a, avg, PAL.violetSoft, COL.sec);
  g.fn(f, COL.f, 2.5);
  g.hline(avg, COL.sec, 1.5);
  // f(c) = 평균 인 c 찾기 (구간을 훑어 부호 변화)
  const n = 400;
  for (let i = 0; i < n; i++) {
    const x1 = a + (b - a) * i / n, x2 = a + (b - a) * (i + 1) / n;
    if ((f(x1) - avg) * (f(x2) - avg) <= 0) { g.dot((x1 + x2) / 2, avg, COL.df, 6); g.text((x1 + x2) / 2, avg, 'c', COL.df); break; }
  }
  return `${c(COL.tan, `곡선 아래 넓이 $\\int_a^b f\\,dx = ${fmt(I, 3)}$`)}<br>
    ${c(COL.sec, `평균값 $\\bar f = \\frac{1}{b - a}\\int_a^b f = ${fmt(avg, 3)}$`)}<br>
    <span class="muted">${c(COL.sec, '직사각형')}(높이 $\\bar f$)의 넓이가 ${c(COL.tan, '곡선 아래 넓이')}와 같습니다. ${c(COL.df, '점 c')}: $f(c) = \\bar f$.</span>`;
}

// ---------- 평균값 정리 그림: sin x on [0, π] ----------
function mvtDraw(g) {
  const avg = 2 / Math.PI, c1 = Math.asin(avg), c2 = Math.PI - c1;
  g.fillUnder(Math.sin, 0, Math.PI, PAL.blueSoft);
  g.rect(0, 0, Math.PI, avg, PAL.violetSoft, COL.sec);
  g.fn(Math.sin, COL.f, 2.5, null, -0.3, 3.5);
  for (const x of [c1, c2]) { g.segment(x, 0, x, avg, COL.df, 1.5, [4, 3]); g.dot(x, avg, COL.df, 6); }
  g.text(c1, avg, 'c₁', COL.df); g.text(c2, avg, 'c₂', COL.df);
  return `${c(COL.sec, `평균 높이 $\\frac{2}{\\pi} \\approx ${fmt(avg, 3)}$`)}<br>${c(COL.df, `$c_1 \\approx ${fmt(c1, 3)}$, $c_2 \\approx ${fmt(c2, 3)}$`)}`;
}

// ---------- 순변화: 물탱크 유입률 r(t) = 4 - t, 처음 10 L ----------
const rate = t => 4 - t;
const vol = T => 10 + 4 * T - T * T / 2;
function tankDraw(g, s) {
  const T = s.T;
  g.fillUnder(rate, 0, T, PAL.blueSoft, PAL.orangeSoft);
  g.fn(rate, COL.f, 2.5, null, 0, 6);
  g.vline(T, COL.sec, 1.5, []);
  const pos = Math.min(T, 4), plus = 4 * pos - pos * pos / 2, minus = T > 4 ? (T - 4) ** 2 / 2 : 0;
  return `$\\int_0^{${fmt(T, 2)}} r(t)\\,dt = ${c(COL.tan, fmt(plus, 3))}${minus ? ` - ${c(COL.df, fmt(minus, 3))}` : ''} = ${fmt(plus - minus, 3)}$ L<br>
    물의 양 $V(${fmt(T, 2)}) = 10 + ${fmt(plus - minus, 3)} = $ <b>${fmt(vol(T), 3)} L</b><br>
    <span class="muted">${c(COL.tan, '위쪽 넓이')}는 들어온 물, ${c(COL.df, '아래쪽 넓이')}는 빠져나간 물입니다.</span>`;
}

// ---------- 변위와 이동 거리: v(t) = 3 - t on [0, 5] ----------
const vel = t => 3 - t;
function velDraw(g) {
  g.fillUnder(vel, 0, 5, PAL.blueSoft, PAL.orangeSoft);
  g.fn(vel, COL.f, 2.5, null, 0, 5);
  g.text(1, 0.6, '+4.5', COL.tan); g.text(3.8, -0.9, '−2', COL.df);
  return `${c(COL.tan, '앞으로 간 거리 4.5 m')}, ${c(COL.df, '뒤로 간 거리 2 m')}<br>변위 $\\int_0^5 v\\,dt = 4.5 - 2 = 2.5$ m`;
}

// ---------- 연습 문제 ----------
const WHY = [ // [질문, 정답, 오답들, 해설]
  ['평균값 공식 $\\bar f = \\dfrac{1}{b - a}\\displaystyle\\int_a^b f(x)\\,dx$ 에서 적분을 $b - a$ 로 나누는 이유는?',
    '곡선 아래 넓이를 밑변 길이로 나누면, 넓이가 같은 직사각형의 높이가 되기 때문',
    ['적분값이 항상 너무 크게 나오기 때문', '구간의 끝점 두 개로 평균을 내기 위해서', '$b - a$ 가 표본의 개수이기 때문'],
    '평균값은 "곡선을 평평하게 폈을 때의 높이"입니다. 직사각형 넓이 = 높이 × 밑변이므로, 높이 = 넓이 ÷ 밑변 $= \\frac{1}{b-a}\\int_a^b f$ 입니다. 리만 합으로 보면 $\\frac1n = \\frac{\\Delta x}{b - a}$ 에서 나온 나눗셈입니다.'],
  ['적분의 평균값 정리("$f(c) = \\bar f$ 인 $c$ 가 있다")에 $f$ 가 <b>연속</b>이라는 조건이 필요한 이유는?',
    '연속이어야 최솟값과 최댓값 사이의 높이를 빠짐없이 지나므로, 평균 높이도 반드시 지나기 때문',
    ['연속이 아니면 적분을 정의할 수 없기 때문', '연속이 아니면 평균값이 음수가 되기 때문', '연속이면 $f$ 가 일정해지기 때문'],
    '평균값은 언제나 최솟값과 최댓값 사이에 있습니다. 연속함수는 중간값 정리에 따라 그 사이의 모든 높이를 지나므로 평균 높이도 지납니다. 0에서 1로 뚝 뛰는 계단함수는 평균이 0.5여도 0.5라는 값을 한 번도 갖지 않습니다.'],
  ['속도 $v(t)$ 에 대해 $\\displaystyle\\int_0^T v(t)\\,dt$ 가 총 이동 거리와 다를 수 있는 이유는?',
    '뒤로 움직인 구간($v \\lt 0$)의 넓이는 음수로 더해져 앞으로 간 거리를 상쇄하기 때문',
    ['적분은 근삿값이라 오차가 있기 때문', '속도를 적분하면 가속도가 되기 때문', '처음 위치를 더하지 않았기 때문'],
    '$\\int v\\,dt$ 는 위치의 순변화(변위)입니다. 앞으로 3 m, 뒤로 2 m 갔다면 변위는 1 m 이지만 이동 거리는 5 m 입니다. 이동 거리는 $\\int |v|\\,dt$ 입니다.'],
  ['일차함수 $f(x) = mx + k$ 는 평균값이 $\\dfrac{f(a) + f(b)}{2}$ 이지만, $f(x) = x^2$ 은 그렇지 않은 이유는?',
    '일차함수 아래 영역은 사다리꼴이라 넓이가 (양끝 높이의 평균) × 폭이지만, 휘어진 곡선 아래는 사다리꼴이 아니기 때문',
    ['$x^2$ 은 연속함수가 아니기 때문', '$x^2$ 은 음수 값을 갖기 때문', '평균값은 언제나 양끝의 평균이고, 계산 실수 때문에 다르게 보일 뿐이다'],
    '일차함수는 곧은 선이라 양끝 사이를 고르게 지나므로 사다리꼴 넓이 공식이 정확히 맞습니다. $x^2$ 은 아래로 볼록해서 곡선이 양끝을 잇는 직선보다 아래에 있고, 실제로 $[0, 3]$ 에서 평균은 3인데 양끝 평균은 4.5입니다.'],
];

const generators = [
  rng => { // 평균값: p x² + q on [0, b]
    const p = nonzero(rng, -3, 3), q = randInt(rng, -2, 4), b = randInt(rng, 1, 4);
    // 평균 = p b²/3 + q
    const N = p * b * b + 3 * q;
    return {
      kind: 'numeric', answer: N / 3, expected: fracStr(N, 3), check: near(N / 3),
      prompt: `$f(x) = ${p === 1 ? '' : p === -1 ? '-' : p}x^2${q ? ` ${q < 0 ? '-' : '+'} ${Math.abs(q)}` : ''}$ 의 $[0, ${b}]$ 에서의 평균값은? <span class="muted">(분수 가능)</span>`,
      hints: ['$\\bar f = \\dfrac{1}{b - a}\\displaystyle\\int_a^b f(x)\\,dx$', `$\\int_0^{${b}} f\\,dx = \\frac{${p}\\cdot${b}^3}{3}${q ? ` + ${q < 0 ? `(${q})` : q}\\cdot${b}` : ''}$`],
      solution: `$\\bar f = \\dfrac{1}{${b}}\\left(\\dfrac{${p * b ** 3}}{3}${q ? ` + ${q * b < 0 ? `(${q * b})` : q * b}` : ''}\\right) = ${fracTex(N, 3)}$`,
    };
  },
  rng => { // 누적 변화: 물탱크
    const a = pick(rng, [2, 4, 6]), b = nonzero(rng, -3, 5), T = randInt(rng, 2, 6), V0 = randInt(rng, 10, 50);
    const ans = V0 + a * T * T / 2 + b * T;
    return {
      kind: 'numeric', answer: ans, expected: String(ans),
      prompt: `물탱크에 물이 $r(t) = ${a}t ${b < 0 ? '-' : '+'} ${Math.abs(b)}$ (L/분)의 속도로 들어옵니다(음수면 빠져나감). 처음에 ${V0} L 였다면 ${T}분 뒤 물의 양(L)은?`,
      hints: ['나중 양 = 처음 양 + 변화율의 적분 ($\\int_0^T r(t)\\,dt$)', `$\\int_0^{${T}} (${a}t ${b < 0 ? '-' : '+'} ${Math.abs(b)})\\,dt = ${a / 2}\\cdot${T}^2 ${b < 0 ? '-' : '+'} ${Math.abs(b)}\\cdot${T}$`],
      solution: `$${V0} + ${a * T * T / 2} ${b < 0 ? '-' : '+'} ${Math.abs(b * T)} = ${ans}$ L`,
    };
  },
  rng => { // 의미 고르기
    const Q = [
      { tex: '\\int_0^T v(t)\\,dt', ans: 0 }, { tex: '\\int_0^T |v(t)|\\,dt', ans: 1 },
      { tex: '\\frac1T\\int_0^T v(t)\\,dt', ans: 2 }, { tex: 'v(T) - v(0)', ans: 3 },
    ];
    const cq = pick(rng, Q), base = ['변위 (위치의 변화)', '총 이동 거리', '평균 속도', '속도의 변화'], order = shuffle(rng, [0, 1, 2, 3]);
    const ans = String(order.indexOf(cq.ans));
    return {
      kind: 'choice', choices: order.map(k => base[k]), answer: ans, expected: ans,
      prompt: `$v(t)$ 가 직선 위를 움직이는 물체의 속도일 때, $\\displaystyle ${cq.tex}$ 가 뜻하는 것은?`,
      hints: ['속도를 적분하면 위치의 변화입니다. 뒤로 간 구간은 음수로 셉니다.', '절댓값을 붙이면 뒤로 간 거리도 양수로 더해집니다.'],
      solution: ['$\\int v\\,dt$ = 위치의 순변화(변위)입니다.', '$\\int |v|\\,dt$ = 방향과 관계없이 움직인 총 거리입니다.', '변위를 시간으로 나눈 평균 속도입니다.', '가속도를 적분한 값, 즉 속도의 변화입니다.'][cq.ans],
    };
  },
  rng => { // 평균 높이 직사각형 끌기
    const m = pick(rng, [0.5, 1]), k = pick(rng, [1, 1.5, 2]), avg = 2 * m + k, fl = x => m * x + k;
    return {
      kind: 'manipulate',
      prompt: `$f(x) = ${m === 1 ? '' : m}x + ${k}$ 의 $[0, 4]$ 위 평균값을 찾으세요. ${c(COL.sec, '보라 점')}을 위아래로 끌어 직사각형의 넓이가 곡선 아래 넓이와 같아지게 하세요.`,
      mount: el => {
        const api = createGraph(el, { width: 380, height: 280, x: [-0.5, 4.5], y: [-0.5, 7],
          points: [{ id: 'h', x: 2, y: 0.5, color: COL.sec, draggable: true, min: 2, max: 2, snap: 0.25 }],
          draw: (g, s) => { const h = s.points.h.y; g.fillUnder(fl, 0, 4); g.rect(0, 0, 4, h, PAL.violetSoft, COL.sec); g.fn(fl, COL.f, 2.5);
            return `직사각형 넓이 = ${fmt(4 * h, 3)}<br>곡선 아래 넓이 = ${fmt(4 * avg, 3)}`; } });
        return { get: () => ({ h: api.state.points.h.y }) };
      },
      check: api => Math.abs(api.get().h - avg) < 1e-6,
      expected: { get: () => ({ h: avg }) },
      hints: ['직사각형 넓이 $4\\bar f$ 가 $\\int_0^4 f\\,dx$ 와 같아야 합니다.', '일차함수의 평균값은 구간 가운데에서의 함숫값입니다.'],
      solution: `$\\int_0^4 f = ${8 * m} + ${4 * k} = ${4 * avg}$, $\\bar f = ${4 * avg}/4 = ${avg} = f(2)$.`,
    };
  },
  rng => { // 여러 단계: 속도 v(t) = t - k 의 총 이동 거리
    const k = randInt(rng, 1, 3), T = k + randInt(rng, 1, 3);
    const back = k * k / 2, fwd = (T - k) ** 2 / 2, ans = back + fwd;
    return {
      kind: 'numeric', answer: ans, expected: String(ans),
      prompt: `직선 위를 움직이는 물체의 속도가 $v(t) = t - ${k}$ (m/s) 입니다. $t = 0$ 부터 $t = ${T}$ 까지 움직인 <b>총 이동 거리</b>(m)는?`,
      hints: [
        `1단계: 방향이 바뀌는 시각을 찾으세요. $v(t) = 0$ 이면 $t = ${k}$ 입니다. 그 전에는 $v \\lt 0$(뒤로), 그 뒤에는 $v \\gt 0$(앞으로).`,
        `2단계: 뒤로 간 거리 $= \\int_0^{${k}} (${k} - t)\\,dt = \\frac{${k}^2}{2} = ${back}$`,
        `3단계: 앞으로 간 거리 $= \\int_{${k}}^{${T}} (t - ${k})\\,dt = \\frac{${T - k}^2}{2} = ${fwd}$. 두 거리를 더하세요(빼지 않습니다).`,
      ],
      solution: `$\\int_0^{${T}} |t - ${k}|\\,dt = ${back} + ${fwd} = ${ans}$ m. 참고로 변위는 $${fwd} - ${back} = ${fwd - back}$ m 입니다.`,
    };
  },
  rng => { // "왜?" 개념 문제
    const [prompt, right, wrongs, why] = pick(rng, WHY);
    const choices = shuffle(rng, [right, ...wrongs]);
    const k = String(choices.indexOf(right));
    return { kind: 'choice', choices, answer: k, expected: k, prompt, hints: ['평균값은 "넓이를 평평하게 편 직사각형의 높이", 적분은 "부호가 있는 넓이"라는 두 그림을 떠올리세요.'], solution: why };
  },
];

export default {
  id: 'c1u8-01',
  title: '평균값과 누적 변화',
  skill: 'c1u8.average-value',
  cards: [
    { tag: '생각해 보기', title: '하루의 평균 기온',
      html: `<p>하루 동안의 기온이 곡선 $T(t)$ 로 주어졌다고 합시다. 오전 6시, 낮 12시, 저녁 6시의 기온 세 개를 평균하면 "하루 평균 기온"이라고 부를 만한 숫자가 나옵니다.</p>
        <p>그런데 세 시각 대신 다른 세 시각을 고르면 답이 달라집니다. 열 시각, 백 시각을 골라도 마찬가지로 조금씩 다릅니다. 그렇다면 <b>모든 순간</b>의 기온을 평균한다는 것은 무슨 뜻일까요? 그리고 그 평균과 기온이 정확히 같았던 순간이 하루 중에 반드시 있을까요?</p>
        <p>이번 레슨은 이 두 질문에 답하고, 같은 도구로 "변화율을 알 때 총량이 얼마나 바뀌었나"도 계산합니다.</p>` },

    { tag: '왜 필요한가', title: '고르는 점에 따라 달라지는 평균',
      html: `<p>함수의 평균도 숫자처럼 내 봅시다. $f(x) = x^2$ 의 $[0, 3]$ 을 $n$ 조각으로 똑같이 나눠, 각 조각의 오른쪽 끝에서 잰 높이들을 평균합니다.</p>
        <p>${c(COL.df, '막대')}가 잰 높이들, ${c(COL.sec, '가로선')}이 그 평균입니다. $n$ 이 작으면 평균이 크게 흔들리지만, 키우면 한 높이에 자리를 잡습니다.</p>`,
      mount: el => createGraph(el, { x: [-0.3, 3.4], y: [-0.5, 9.5], width: 480, height: 320, state: { n: 3, exact: false },
        controls: `<label class="row">표본 수 n <input type="range" min="1" max="60" step="1" data-s="n"><b data-out="n"></b></label>
          <label class="row"><input type="checkbox" data-s="exact"> 극한 보기</label>`,
        draw: sampleDraw }) },

    { tag: '숫자로 먼저', title: '표본을 늘리면 3으로 모인다',
      html: `<p>아래 숫자는 앞 카드의 그림과 같은 계산(오른쪽 끝 표본 $n$ 개의 평균)을 실제로 한 값입니다.</p>
        ${sampleTable}
        <p>표본이 3개일 때는 4.667이었지만 300개일 때는 3.015입니다. 표본을 끝없이 늘리면 값은 <b>3</b>에 다가갑니다. 이 극한값을 "모든 점에서의 평균", 즉 $f$ 의 ${term('평균값', 'average value')}이라고 부르면 자연스럽습니다.</p>
        <p>남은 문제는 이 극한을 매번 표로 구하지 않고 바로 계산하는 방법입니다. 다음 카드에서 이 평균이 사실은 이미 아는 대상, 리만 합과 정적분이라는 것을 봅니다.</p>` },

    { tag: '유도', title: '표본 평균은 변장한 리만 합',
      html: `<p>표본 평균 $\\dfrac{1}{n}\\sum_{k=1}^{n} f(x_k)$ 를 한 줄씩 바꿔 써 보면 정적분이 나타납니다. "다음 단계"를 눌러 따라가 보세요.</p>`,
      steps: [
        '<b>1단계.</b> 구간 $[a, b]$ 를 $n$ 등분하면 한 조각의 폭은 $\\Delta x = \\dfrac{b - a}{n}$ 입니다. 이 식을 $\\frac1n$ 에 대해 풀면 $$\\frac{1}{n} = \\frac{\\Delta x}{b - a}.$$',
        '<b>2단계.</b> 표본 평균의 $\\frac1n$ 을 이것으로 바꿉니다. $$\\frac{1}{n}\\sum_{k=1}^{n} f(x_k) = \\frac{1}{b - a}\\sum_{k=1}^{n} f(x_k)\\,\\Delta x.$$ 오른쪽의 합은 직사각형 $n$ 개의 넓이를 더한 <b>리만 합</b>입니다.',
        '<b>3단계.</b> $n \\to \\infty$ 이면 리만 합은 정적분으로 갑니다. $\\frac{1}{b-a}$ 는 $n$ 과 상관없는 상수라 그대로 남습니다. $$\\lim_{n\\to\\infty}\\frac{1}{n}\\sum_{k=1}^{n} f(x_k) = \\frac{1}{b - a}\\int_a^b f(x)\\,dx.$$',
        '<b>확인.</b> $f(x) = x^2$, $[0, 3]$ 이면 $\\int_0^3 x^2\\,dx = \\left[\\frac{x^3}{3}\\right]_0^3 = 9$ 이고, $\\frac{1}{3}\\times 9 = 3$. 표에서 본 극한값 3과 정확히 같습니다.',
      ],
      check: { kind: 'numeric', answer: 2, expected: '2',
        prompt: '같은 방법으로 $f(x) = x$ 의 $[0, 4]$ 에서의 평균값을 구하세요.',
        hint: '$\\int_0^4 x\\,dx = \\left[\\frac{x^2}{2}\\right]_0^4$ 를 구간 길이 4로 나눕니다.',
        why: '$\\int_0^4 x\\,dx = 8$ 이고 $\\frac{8}{4} = 2$. 직선이라 구간 가운데 $x = 2$ 에서의 값 $f(2) = 2$ 와 같습니다.' } },

    { tag: '일반화', title: '평균값 공식 읽기',
      html: `<p>지금까지의 결과를 식 하나로 정리합니다. 구간 $[a, b]$ 에서 $f$ 의 평균값은</p>
        <p class="big-idea">$$\\bar f = \\frac{1}{b - a}\\int_a^b f(x)\\,dx$$</p>
        <p>입니다. 기호를 하나씩 읽어 봅시다.</p>`,
      steps: [
        '$\\bar f$ ("에프 바"): 평균값. 위에 그은 막대는 통계에서 평균을 나타내는 관습입니다.',
        `$\\int_a^b f(x)\\,dx$: 곡선 아래의 (부호 있는) 넓이. 다음 카드 그림의 ${c(COL.tan, '색칠한 넓이')}입니다.`,
        '$b - a$: 구간의 길이, 즉 밑변. 표본 평균에서 "개수로 나누기"가 연속인 경우에는 "길이로 나누기"가 됩니다.',
        `$\\bar f$ 를 높이로, $b - a$ 를 밑변으로 하는 ${c(COL.sec, '직사각형')}의 넓이는 $\\bar f\\,(b - a) = \\int_a^b f\\,dx$. 평균값은 <b>울퉁불퉁한 넓이를 같은 밑변의 직사각형으로 평평하게 폈을 때의 높이</b>입니다.`,
      ] },

    { tag: '직접 해 보기', title: '넓이를 평평하게 펴기',
      html: `<p>${c(COL.sec, '점 a')}와 ${c(COL.tan, '점 b')}를 끌어 구간을 바꿔 보세요. ${c(COL.tan, '곡선 아래 넓이')}와 ${c(COL.sec, '직사각형')}의 넓이는 언제나 같습니다. 곡선이 직사각형 위로 튀어나온 부분과 직사각형이 곡선 위로 남는 부분의 넓이가 맞아떨어집니다.</p>
        <p>${c(COL.df, '점 c')}는 곡선이 평균 높이를 지나는 곳입니다. 구간을 어떻게 잡아도 이런 점이 있는지 살펴보세요.</p>`,
      mount: el => createGraph(el, { x: [-0.5, 8], y: [-0.5, 6.5],
        points: [{ id: 'a', x: 0.5, on: () => 0, color: COL.sec, draggable: true, label: 'a', min: 0 }, { id: 'b', x: 6, on: () => 0, color: COL.tan, draggable: true, label: 'b', min: 0 }],
        draw: avgDraw }) },

    { tag: '일반화', title: '평균과 같은 순간은 반드시 있다',
      html: `<p>그림에서 ${c(COL.df, '점 c')}가 늘 나타났던 것은 우연이 아닙니다. ${term('적분의 평균값 정리', 'mean value theorem for integrals')}는 이렇게 말합니다. $f$ 가 $[a, b]$ 에서 연속이면</p>
        <p>$$f(c) = \\bar f = \\frac{1}{b - a}\\int_a^b f(x)\\,dx$$</p>
        <p>를 만족하는 $c$ 가 $[a, b]$ 안에 적어도 하나 있습니다.</p>
        <p>이유는 두 단계입니다. 첫째, 평균은 가장 낮은 값과 가장 높은 값 사이에 있습니다($m \\le \\bar f \\le M$). 둘째, 연속함수는 끊기지 않으므로 최솟값에서 최댓값까지 가는 동안 그 사이의 모든 높이를 지납니다(중간값 정리). 그러니 평균 높이도 한 번은 지납니다. 기온으로 말하면, 하루 중 기온이 정확히 하루 평균과 같았던 순간이 반드시 있습니다.</p>` },

    { tag: '일반화', title: '연속이 아니면 깨진다',
      html: '<p>앞 카드의 정리에는 "$f$ 가 연속"이라는 조건이 붙어 있었습니다. 이 조건이 왜 필요한지 확인해 봅시다.</p>',
      check: { kind: 'choice', answer: 2, expected: '2',
        choices: ['$f(x) = x^2$ 의 $[0, 3]$', '$f(x) = \\sin x$ 의 $[0, \\pi]$', '$x \\lt 1$ 이면 0, $x \\ge 1$ 이면 1인 계단함수의 $[0, 2]$', '$f(x) = 5$ 의 $[0, 1]$'],
        prompt: '다음 중 $f(c) = \\bar f$ 인 $c$ 가 <b>없는</b> 경우는?',
        hint: '정리의 조건은 "연속"이었습니다. 연속이 아닌 함수를 찾고, 그 평균값을 직접 구해 보세요.',
        why: '계단함수의 $[0, 2]$ 평균은 $\\frac{0\\cdot1 + 1\\cdot1}{2} = 0.5$ 인데, 이 함수는 0과 1만 가지므로 0.5를 한 번도 지나지 않습니다. 끊긴 곳에서 평균 높이를 건너뛰어 버리는 것입니다. 나머지는 모두 연속이라 정리가 성립합니다.' } },

    { tag: '흔한 오해', title: '평균값에 대한 오해',
      html: `<div class="note warn"><b>오해 1. "평균값은 양 끝 값의 평균 $\\frac{f(a) + f(b)}{2}$ 이다"</b>
          직선일 때만 맞습니다. $f(x) = x^2$ 의 $[0, 3]$ 에서 양끝 평균은 $\\frac{0 + 9}{2} = 4.5$ 이지만 실제 평균값은 3입니다. 곡선이 아래로 볼록해서 양 끝을 뺀 모든 곳에서 양끝을 잇는 직선보다 낮기 때문입니다.</div>
        <div class="note warn"><b>오해 2. "평균값은 최댓값과 최솟값의 가운데다"</b>
          역시 일반적으로 틀립니다. 평균값은 각 높이가 <b>얼마나 오래</b> 유지되는지를 반영합니다. $x^2$ 은 $[0, 3]$ 에서 낮은 값에 오래 머물러서, 평균 3이 가운데 4.5보다 낮습니다.</div>
        <div class="note warn"><b>오해 3. "평균값 정리의 $c$ 는 하나뿐이다"</b>
          "적어도 하나"입니다. 다음 풀이 예제의 $\\sin x$ 처럼 둘 이상일 수 있습니다.</div>` },

    { tag: '풀이 예제', title: 'sin x의 평균 높이',
      html: '<p>문제: $f(x) = \\sin x$ 의 $[0, \\pi]$ 에서의 평균값과, $f(c) = \\bar f$ 인 $c$ 를 모두 구하라. 먼저 직접 풀어 본 뒤 한 단계씩 펼쳐 보세요.</p>',
      mount: el => createGraph(el, { x: [-0.3, 3.5], y: [-0.2, 1.25], width: 460, height: 260, draw: mvtDraw }),
      steps: [
        '넓이: $\\sin x$ 의 역도함수는 $-\\cos x$ 이므로 $\\int_0^\\pi \\sin x\\,dx = [-\\cos x]_0^\\pi = -\\cos\\pi + \\cos 0 = 1 + 1 = 2$.',
        '평균값: 구간 길이 $\\pi$ 로 나누어 $\\bar f = \\dfrac{2}{\\pi} \\approx 0.637$. 최댓값 1의 약 64%입니다.',
        `평균값 정리의 점: $\\sin c = \\frac{2}{\\pi}$. 계산기로 $c_1 = \\arcsin(2/\\pi) \\approx 0.690$ 이고, 사인 그래프는 $x = \\frac{\\pi}{2}$ 에 대해 좌우 대칭이므로 $c_2 = \\pi - 0.690 \\approx 2.451$ 도 답입니다.`,
        `해석: 그림의 ${c(COL.sec, '직사각형')}(높이 $\\frac2\\pi$, 밑변 $\\pi$)의 넓이는 2로, 아치 아래 넓이와 같습니다. 아치는 ${c(COL.df, '두 점')}에서 평균 높이를 가로지릅니다.`,
      ] },

    { tag: '왜 필요한가', title: '변화율을 알 때 총량은?',
      html: `<p>이제 같은 적분을 다른 질문에 씁니다. 물탱크에 물이 들어오는 속도(유입률) $r(t)$ 만 알고, 물의 양 $V(t)$ 는 모른다고 합시다. 유입률은 곧 물의 양의 변화율, $V'(t) = r(t)$ 입니다.</p>
        <p>미적분의 기본정리는 "변화율을 적분하면 원래 함수의 변화가 된다"고 말합니다.</p>
        <p class="big-idea">$$\\int_a^b V'(t)\\,dt = V(b) - V(a) \\quad\\Longleftrightarrow\\quad V(b) = V(a) + \\int_a^b r(t)\\,dt$$</p>
        <p>오른쪽 식을 말로 하면 <b>나중 양 = 처음 양 + 변화율의 적분</b>입니다. $V(b) - V(a)$ 를 ${term('순변화', 'net change')}라고 부릅니다. 중간에 늘고 줄어든 것을 모두 셈한 뒤의 "알짜" 변화라는 뜻입니다.</p>` },

    { tag: '직접 해 보기', title: '물탱크의 물 쌓기',
      html: `<p>처음 10 L 가 든 탱크에 유입률 $r(t) = 4 - t$ (L/분)로 물이 들어옵니다. $t = 4$ 분부터는 $r$ 이 음수라 물이 빠져나갑니다.</p>
        <p>시각 $T$ 를 옮겨 보세요. ${c(COL.tan, '축 위쪽 넓이')}는 들어온 물이라 더하고, ${c(COL.df, '축 아래쪽 넓이')}는 빠져나간 물이라 뺍니다. 물이 가장 많은 순간은 언제인가요?</p>`,
      mount: el => createGraph(el, { x: [-0.3, 6.3], y: [-2.5, 4.5], width: 480, height: 300, state: { T: 2 },
        controls: '<label class="row">시각 T <input type="range" min="0" max="6" step="0.1" data-s="T"><b data-out="T"></b></label>',
        draw: tankDraw }) },

    { tag: '숫자로 먼저', title: '변위와 이동 거리',
      html: `<p>속도 $v(t)$ 는 위치 $s(t)$ 의 변화율이므로 $\\int_a^b v\\,dt = s(b) - s(a)$, 즉 위치의 순변화인 ${term('변위', 'displacement')}입니다. 뒤로 간 구간은 음수로 셉니다.</p>
        <p>예: $v(t) = 3 - t$ (m/s), $0 \\le t \\le 5$. 처음 3초는 앞으로, 그 뒤 2초는 뒤로 움직입니다. 삼각형 넓이로 계산하면 앞으로 $\\frac12\\cdot3\\cdot3 = 4.5$ m, 뒤로 $\\frac12\\cdot2\\cdot2 = 2$ m 입니다.</p>`,
      mount: el => createGraph(el, { x: [-0.3, 5.5], y: [-2.5, 3.5], width: 440, height: 260, draw: velDraw }) },

    { tag: '숫자로 먼저', title: '총 이동 거리',
      html: '<p>변위는 뒤로 간 구간을 음수로 셉니다. 그러면 실제로 움직인 <b>총 이동 거리</b>는 어떻게 셀까요? 앞 카드의 물체로 계산해 봅시다.</p>',
      check: { kind: 'numeric', answer: 6.5, expected: '6.5',
        prompt: '이 물체가 5초 동안 실제로 움직인 <b>총 이동 거리</b>(m)는?',
        hint: '방향과 상관없이 움직인 길이를 모두 더합니다. 뒤로 간 거리도 양수로 셉니다.',
        why: '이동 거리 $= \\int_0^5 |v(t)|\\,dt = 4.5 + 2 = 6.5$ m. 변위 $\\int_0^5 v\\,dt = 4.5 - 2 = 2.5$ m 와 다릅니다. 변위는 "출발점에서 얼마나 떨어졌나", 이동 거리는 "주행 거리계가 얼마나 늘었나"입니다.' } },

    { tag: '흔한 오해', title: '누적 변화에 대한 오해',
      html: `<div class="note warn"><b>오해 4. "$\\int_a^b r(t)\\,dt$ 가 곧 나중의 양이다"</b>
          적분은 <b>변화량</b>만 줍니다. 나중 양을 알려면 처음 양을 더해야 합니다. 물탱크 예에서 $\\int_0^6 r\\,dt = 6$ L 이지만, 6분 뒤의 물은 $10 + 6 = 16$ L 입니다.</div>
        <div class="note warn"><b>오해 5. "속도를 적분하면 이동 거리다"</b>
          속도를 적분하면 변위입니다. 방향이 바뀌면 앞뒤가 상쇄되므로, 이동 거리는 $\\int |v|\\,dt$ 로 따로 구합니다. 실제로 계산할 때는 $v = 0$ 인 시각에서 구간을 나눠 각 부분의 넓이를 양수로 더합니다.</div>
        <div class="note warn"><b>오해 6. "변화율이 음수가 되는 순간부터 양이 줄었으니, 그때가 가장 적다"</b>
          거꾸로입니다. 변화율이 양수에서 음수로 바뀌는 순간은 늘던 양이 줄기 시작하는 때, 즉 <b>가장 많은</b> 때입니다. 물탱크는 $t = 4$ 에서 18 L 로 가장 많습니다.</div>` },

    { tag: '풀이 예제', title: '물탱크, 식으로 끝까지',
      html: '<p>문제: 처음 10 L 인 탱크에 $r(t) = 4 - t$ (L/분)로 물이 드나든다. (1) $t$ 분 뒤 물의 양 $V(t)$, (2) 물이 가장 많은 시각과 그때의 양, (3) 6분 뒤의 양을 구하라.</p>',
      steps: [
        '(1) 나중 = 처음 + 적분: $V(t) = 10 + \\int_0^t (4 - u)\\,du = 10 + \\left[4u - \\tfrac{u^2}{2}\\right]_0^t = 10 + 4t - \\tfrac{t^2}{2}$. (적분 변수를 $u$ 로 바꾼 것은 위끝 $t$ 와 헷갈리지 않기 위해서입니다.)',
        '(2) $V\'(t) = r(t) = 4 - t$ 가 양수에서 음수로 바뀌는 $t = 4$ 에서 최대. $V(4) = 10 + 16 - 8 = 18$ L.',
        '(3) $V(6) = 10 + 24 - 18 = 16$ L. 4분부터 6분까지 빠져나간 물은 $\\int_4^6 (t - 4)\\,dt = 2$ L 이고, 실제로 $18 - 2 = 16$ 입니다.',
        '덤: 0~6분 동안의 평균 유입률은 $\\frac{1}{6}\\int_0^6 r\\,dt = \\frac{6}{6} = 1$ L/분. 평균값과 순변화는 "순변화 = 평균 변화율 × 시간"으로 이어져 있습니다.',
      ] },

    { tag: 'AI 연결', title: '평균은 적분, 누적은 적분',
      html: `<p>${term('균등분포', 'uniform distribution')} $X \\sim U[a, b]$ 는 구간의 모든 점을 똑같이 뽑는 무작위 수입니다. 이때 $f(X)$ 의 기댓값은 정확히 이번 레슨의 평균값입니다: $\\mathbb E[f(X)] = \\frac{1}{b - a}\\int_a^b f(x)\\,dx$. 그래서 무작위로 점을 많이 뽑아 $f$ 값을 평균하면(몬테카를로) 적분을 근사할 수 있고, 이것이 고차원 적분을 다루는 기계학습의 기본 도구입니다. 점마다 가중치를 다르게 주는 일반적인 기댓값은 이 단원의 마지막 레슨에서 다룹니다.</p>
        <p>강화학습의 에이전트가 받는 보상의 흐름 $r(t)$ 를 적분한 누적 보상 $\\int r(t)\\,dt$ 는 순변화이고, 이를 시간으로 나눈 평균 보상은 평균값입니다. 학습 곡선의 "에폭 평균 손실"도 같은 구조입니다.</p>` },
  ],
  extras: [
    { kind: 'rigor', title: '적분의 평균값 정리 증명',
      html: `<p>$f$ 가 $[a, b]$ 에서 연속이면 최솟값 $m$ 과 최댓값 $M$ 이 있고, $m \\le f \\le M$ 을 적분하면</p>
        $$m(b - a) \\le \\int_a^b f \\le M(b - a) \\ \\Longrightarrow\\ m \\le \\bar f \\le M$$
        <p>중간값 정리로 $f(c) = \\bar f$ 인 $c$ 가 있습니다. ∎</p>
        <p>다른 시각: $F(x) = \\int_a^x f$ 에 미분의 평균값 정리를 쓰면 $F'(c) = \\frac{F(b) - F(a)}{b - a}$, 즉 $f(c) = \\bar f$. 두 평균값 정리는 기본정리로 연결된 같은 정리입니다.</p>` },
  ],
  practice: { count: 7, generators },
};
