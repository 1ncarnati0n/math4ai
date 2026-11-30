// 연습 엔진: 문제 생성기 목록에서 N문제를 뽑아 하나씩 풀게 하고, 결과를 마스터리/간격반복에 반영한다.
// 문제 객체 형식 (생성기 generate(rng)가 반환):
//   { prompt, kind: 'numeric'|'choice'|'manipulate', answer?, choices?, tol?, hints: [], solution,
//     mount?(el) -> api,  check?(input|api) -> boolean }
import { update } from '../core/store.js';
import { afterExercise, LABELS } from '../core/mastery.js';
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

/** 정답 판정 (DOM 없이 테스트 가능) */
export function grade(problem, input) {
  if (problem.check) return problem.check(input);
  if (problem.kind === 'numeric') {
    const v = parseFloat(String(input).replace(',', '.'));
    return Number.isFinite(v) && Math.abs(v - problem.answer) <= (problem.tol ?? 1e-6);
  }
  return String(input) === String(problem.answer);
}

export function runPractice(root, { skill, generators, count = 5, render }) {
  const seed = Date.now() & 0xffffffff;
  const rng = mulberry32(seed);
  const problems = Array.from({ length: count }, (_, i) => generators[i % generators.length](rng));
  let i = 0, firstTryCorrect = 0, tried = false, hintsShown = 0;

  function show() {
    const p = problems[i];
    tried = false; hintsShown = 0;
    root.innerHTML = `
      <div class="prob-head">문제 ${i + 1} / ${count}</div>
      <div class="prob-prompt">${p.prompt}</div>
      <div class="prob-viz"></div>
      <div class="prob-answer">${
        p.kind === 'numeric' ? '<input class="ans" inputmode="decimal" placeholder="답 입력">' :
        p.kind === 'choice' ? p.choices.map((c, k) => `<label class="choice"><input type="radio" name="ch" value="${k}"> ${c}</label>`).join('') : ''}
      </div>
      <div class="prob-actions"><button data-a="check" class="primary">확인</button><button data-a="hint">힌트</button></div>
      <div class="prob-hints"></div>
      <div class="prob-feedback"></div>`;
    const vizApi = p.mount ? p.mount(root.querySelector('.prob-viz')) : null;
    render?.(root);
    root.querySelector('[data-a=hint]').onclick = () => {
      if (hintsShown >= p.hints.length) return;
      tried = true; // 힌트를 보면 첫 시도 정답으로 치지 않는다
      root.querySelector('.prob-hints').insertAdjacentHTML('beforeend', `<div class="hint">💡 ${p.hints[hintsShown++]}</div>`);
      render?.(root);
    };
    root.querySelector('[data-a=check]').onclick = () => {
      const input = p.kind === 'manipulate' ? vizApi
        : p.kind === 'choice' ? root.querySelector('input[name=ch]:checked')?.value
        : root.querySelector('.ans').value;
      if (input == null || input === '') return;
      const ok = grade(p, input);
      if (!tried && ok) firstTryCorrect++;
      tried = true;
      const fb = root.querySelector('.prob-feedback');
      fb.className = 'prob-feedback ' + (ok ? 'ok' : 'bad');
      fb.innerHTML = ok ? `✅ 정답! <div class="solution">${p.solution}</div><button data-a="next" class="primary">다음</button>`
        : '❌ 다시 시도해 보세요. 막히면 힌트를 열어 보세요.';
      render?.(root);
      fb.querySelector('[data-a=next]')?.addEventListener('click', () => { i++; i < count ? show() : finish(); });
    };
  }

  function finish() {
    const score = firstTryCorrect / count;
    let before, after;
    update(s => {
      before = s.skills[skill] ?? 'notStarted';
      after = afterExercise(before, score);
      s.skills[skill] = after;
      if (after === 'proficient' || after === 'mastered' || s.reviews[skill]) s.reviews[skill] = schedule(s.reviews[skill], score >= 0.7);
    });
    root.innerHTML = `<div class="prob-done">
      <h3>연습 완료: 첫 시도 정답 ${firstTryCorrect}/${count}</h3>
      <p>스킬 레벨: <b>${LABELS[before]}</b> → <b>${LABELS[after]}</b></p>
      <p class="muted">${after === 'proficient' ? '능숙함에 도달했습니다. 단원 테스트에서 만점이면 숙달이 됩니다. 복습 일정에 등록했습니다.' :
        after === 'mastered' ? '숙달 상태입니다.' : '만점을 받으면 다음 레벨로 올라갑니다.'}</p>
      <button data-a="again" class="primary">다시 연습</button></div>`;
    root.querySelector('[data-a=again]').onclick = () => runPractice(root, { skill, generators, count, render });
  }
  show();
}
