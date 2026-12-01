// 연습 엔진
// 문제 객체 (생성기 generate(rng)의 반환값):
//   { prompt, kind: 'numeric'|'choice'|'manipulate', answer?, choices?, tol?, hints: [], solution, expected,
//     mount?(el) -> api,  check?(input|api) -> boolean }
// - runPractice: 한 스킬의 연습(Exercise) → afterExercise
// - runUnitTest: 단원의 여러 스킬을 교차 출제 → 스킬별 afterAssessment('unitTest')
import { update } from '../core/store.js';
import { afterExercise, afterAssessment, LABELS } from '../core/mastery.js';
import { schedule } from '../core/srs.js';

export function mulberry32(seed) {
  return () => {
    seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export const randInt = (rng, lo, hi) => lo + Math.floor(rng() * (hi - lo + 1));
export const pick = (rng, arr) => arr[Math.floor(rng() * arr.length)];
export const nonzero = (rng, lo = -3, hi = 3) => { let v; do v = randInt(rng, lo, hi); while (v === 0); return v; };
export const shuffle = (rng, arr) => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

/** "3, -1" 같은 입력을 숫자 배열로 */
export const parseNums = s => String(s).replace(/[()[\]]/g, ' ').split(/[,\s]+/).filter(Boolean).map(Number);
/** 벡터(숫자 배열) 정답용 check 생성 */
export const vecCheck = (target, tol = 1e-6) => s => { const v = parseNums(s); return v.length === target.length && v.every((x, i) => Math.abs(x - target[i]) <= tol); };

/** "3", "-0.25", "-3/4", "1,5" 같은 입력을 숫자로. 해석할 수 없으면 NaN */
export function parseNumber(input) {
  const t = String(input).trim().replace(',', '.').replace(/\s+/g, '');
  const m = t.match(/^([+-]?[\d.]+)\/([+-]?[\d.]+)$/);
  if (m) return +m[1] / +m[2];
  return /^[+-]?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/i.test(t) ? +t : NaN;
}

/** 정답 판정 (DOM 없이 테스트 가능) */
export function grade(problem, input) {
  if (problem.check) return problem.check(input);
  if (problem.kind === 'numeric') {
    const v = parseNumber(input);
    return Number.isFinite(v) && Math.abs(v - problem.answer) <= (problem.tol ?? 1e-6);
  }
  return String(input) === String(problem.answer);
}

/** 문제 하나를 root에 그린다. 끝나면 onNext(firstTryCorrect) 호출 */
function renderProblem(root, p, { head, render, onNext }) {
  let tried = false, hintsShown = 0;
  root.innerHTML = `
    <div class="prob-head">${head}</div>
    <div class="prob-prompt">${p.prompt}</div>
    <div class="prob-viz"></div>
    <div class="prob-answer">${
      p.kind === 'numeric' ? '<div class="q-num"><input class="ans big" inputmode="decimal" placeholder="답" autocomplete="off"></div>' :
      p.kind === 'choice' ? choicesHtml(p.choices, 'ch') : ''}
    </div>
    <div class="prob-actions"><button data-a="check" class="primary">확인</button>${p.hints?.length ? '<button data-a="hint">힌트</button>' : ''}</div>
    <div class="prob-hints"></div>
    <div class="prob-feedback"></div>`;
  const vizApi = p.mount ? p.mount(root.querySelector('.prob-viz')) : null;
  render?.(root);
  root.querySelector('.ans')?.addEventListener('keydown', e => { if (e.key === 'Enter') root.querySelector('[data-a=check]').click(); });
  root.querySelector('[data-a=hint]')?.addEventListener('click', () => {
    if (hintsShown >= p.hints.length) return;
    tried = true; // 힌트를 보면 첫 시도 정답으로 치지 않는다
    root.querySelector('.prob-hints').insertAdjacentHTML('beforeend', `<div class="hint"><i class="ic hint"></i><span>${p.hints[hintsShown++]}</span></div>`);
    render?.(root);
  });
  let firstTry = null;
  root.querySelector('[data-a=check]').addEventListener('click', () => {
    const input = p.kind === 'manipulate' ? vizApi
      : p.kind === 'choice' ? root.querySelector('input[name=ch]:checked')?.value
      : root.querySelector('.ans').value;
    if (input == null || input === '') return;
    const ok = grade(p, input);
    if (firstTry === null) firstTry = ok && !tried;
    tried = true;
    const fb = root.querySelector('.prob-feedback');
    fb.className = 'prob-feedback ' + (ok ? 'ok' : 'bad');
    fb.innerHTML = ok ? `<i class="ic ok"></i>정답! <div class="solution">${p.solution}</div><button data-a="next" class="primary">다음</button>`
      : '<i class="ic bad"></i>다시 시도해 보세요. 막히면 힌트를 열어 보세요.';
    render?.(root);
    fb.querySelector('[data-a=next]')?.addEventListener('click', () => onNext(firstTry));
  });
}

/** 연습 결과(첫 시도 정답 비율)를 스킬 레벨과 복습 일정에 반영한다 */
export function recordPractice(skill, score) {
  let before, after;
  update(s => {
    before = s.skills[skill] ?? 'notStarted';
    after = afterExercise(before, score);
    s.skills[skill] = after;
    if (after === 'proficient' || after === 'mastered' || s.reviews[skill]) s.reviews[skill] = schedule(s.reviews[skill], score >= 0.7);
  });
  return { before, after };
}

/** 객관식 보기를 큰 타일로. 보기가 모두 짧으면 2열 */
const plainLen = t => String(t).replace(/<[^>]+>/g, '').replace(/\$\$?[^$]*\$\$?/g, m => 'x'.repeat(Math.min(12, Math.ceil(m.length / 3)))).length;
export function choicesHtml(choices, name) {
  const two = choices.length % 2 === 0 && choices.every(t => plainLen(t) <= 18);
  return `<div class="tiles${two ? ' two' : ''}">${choices.map((t, k) => `<label class="choice"><input type="radio" name="${name}" value="${k}"><span>${t}</span></label>`).join('')}</div>`;
}

export function runPractice(root, { skill, generators, count = 5, render, onFinish }) {
  const rng = mulberry32(Date.now() & 0xffffffff);
  const problems = shuffle(rng, Array.from({ length: count }, (_, i) => generators[i % generators.length])).map(g => g(rng));
  let i = 0, correct = 0;
  const next = () => renderProblem(root, problems[i], {
    head: `문제 ${i + 1} / ${count}`, render,
    onNext: ok => { correct += ok ? 1 : 0; ++i < count ? next() : finish(); },
  });
  function finish() {
    const score = correct / count;
    const { before, after } = recordPractice(skill, score);
    root.innerHTML = `<div class="prob-done">
      <h3>연습 완료: 첫 시도 정답 ${correct}/${count}</h3>
      <p>스킬 레벨: <b>${LABELS[before]}</b> → <b>${LABELS[after]}</b></p>
      <p class="muted">${after === 'proficient' ? '능숙함에 도달했습니다. 단원 테스트에서 만점이면 숙달이 됩니다. 복습 일정에 등록했습니다.' :
        after === 'mastered' ? '숙달 상태입니다.' : '만점을 받으면 다음 레벨로 올라갑니다.'}</p>
      <button data-a="again" class="primary">다시 연습</button></div>`;
    root.querySelector('[data-a=again]').onclick = () => runPractice(root, { skill, generators, count, render, onFinish });
    onFinish?.({ score, before, after });
  }
  next();
}

/** 단원 테스트: lessons = [{skill, title, practice:{generators}}], 스킬마다 perSkill 문제를 섞어서 출제 */
export function runUnitTest(root, { lessons, perSkill = 2, render, onFinish }) {
  const rng = mulberry32(Date.now() & 0xffffffff);
  const items = shuffle(rng, lessons.flatMap(l => Array.from({ length: perSkill }, () => ({ skill: l.skill, title: l.title, p: pick(rng, l.practice.generators)(rng) }))));
  const results = {}; // skill -> allCorrect
  let i = 0;
  const next = () => renderProblem(root, items[i].p, {
    head: `단원 테스트 ${i + 1} / ${items.length}`, render,
    onNext: ok => {
      results[items[i].skill] = (results[items[i].skill] ?? true) && ok;
      ++i < items.length ? next() : finish();
    },
  });
  function finish() {
    const rows = [];
    update(s => {
      for (const l of lessons) {
        const before = s.skills[l.skill] ?? 'notStarted';
        const after = afterAssessment(before, results[l.skill], 'unitTest');
        s.skills[l.skill] = after;
        s.reviews[l.skill] = schedule(s.reviews[l.skill], results[l.skill]);
        rows.push(`<tr><td>${l.title}</td><td>${results[l.skill] ? '<i class="ic ok"></i>' : '<i class="ic bad"></i>'}</td><td>${LABELS[before]} → <b>${LABELS[after]}</b></td></tr>`);
      }
    });
    root.innerHTML = `<div class="prob-done"><h3>단원 테스트 결과</h3>
      <table class="result"><tr><th>스킬</th><th>만점</th><th>레벨</th></tr>${rows.join('')}</table>
      <button data-a="again" class="primary">다시 보기</button></div>`;
    root.querySelector('[data-a=again]').onclick = () => runUnitTest(root, { lessons, perSkill, render, onFinish });
    onFinish?.();
  }
  next();
}
