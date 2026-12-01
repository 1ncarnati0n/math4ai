// 문제 위젯.
// - mountQuestion: 입력 UI(큰 숫자 칸 / 보기 타일 / 조작 그림)와 힌트 자리만 그리고, 채점은 호출자가 한다.
//   카드 모드에서는 "확인"·피드백이 하단 막대에 있으므로 이 함수를 쓴다(js/lesson-cards.js).
// - mountCheck: 확인·힌트·답 보기 버튼과 피드백을 본문 안에 함께 그린다(한 페이지 보기용).
// 문제 객체: { prompt, kind: 'numeric'|'choice'|'manipulate', answer, choices?, tol?, check?, mount?,
//              hint? | hints?, why? | solution?, expected }
import { grade, choicesHtml } from './engine.js';

let n = 0;

export function mountQuestion(el, q, { render, onSubmit, showPrompt = true } = {}) {
  const name = `q${++n}`;
  el.classList.add('question');
  el.innerHTML = `${showPrompt ? `<div class="q-prompt">${q.prompt}</div>` : ''}<div class="q-viz"></div>
    ${q.kind === 'choice' ? choicesHtml(q.choices, name)
      : q.kind === 'numeric' ? '<div class="q-num"><input class="ans big" inputmode="decimal" placeholder="답" autocomplete="off"></div>' : ''}
    <div class="q-hints"></div>`;
  const viz = el.querySelector('.q-viz');
  const api = q.mount ? q.mount(viz) : null;
  if (!q.mount) viz.remove();
  el.querySelector('.ans')?.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); onSubmit?.(); } });
  const hints = q.hints ?? (q.hint ? [q.hint] : []);
  let shown = 0;
  const ctl = {
    api,
    value() {
      if (q.kind === 'manipulate') return api;
      if (q.kind === 'choice') return el.querySelector('input:checked')?.value ?? null;
      return el.querySelector('.ans').value.trim() || null;
    },
    /** true/false, 입력이 비었으면 null */
    grade() { const v = ctl.value(); return v == null ? null : grade(q, v); },
    hasHint: () => shown < hints.length,
    hintsUsed: () => shown,
    showHint() {
      if (shown >= hints.length) return false;
      const box = el.querySelector('.q-hints');
      box.insertAdjacentHTML('beforeend', `<div class="hint"><i class="ic hint"></i><span>${hints[shown++]}</span></div>`);
      render?.(box.lastElementChild);
      return true;
    },
    answerText: () => q.kind === 'choice' ? q.choices[q.answer] : q.kind === 'numeric' ? String(q.answer) : '',
    explain: () => q.why ?? q.solution ?? '',
    /** 채점이 끝나면 입력을 잠그고, 객관식은 정답·오답 타일을 표시한다 */
    lock() {
      el.classList.add('locked');
      el.querySelectorAll('input').forEach(i => { i.disabled = true; });
      if (q.kind === 'choice') {
        el.querySelectorAll('.choice').forEach((lab, k) => {
          if (String(k) === String(q.answer)) lab.classList.add('right');
          else if (lab.querySelector('input').checked) lab.classList.add('wrong');
        });
      }
    },
    onInput(fn) { el.addEventListener('input', fn); el.addEventListener('change', fn); el.addEventListener('pointerup', fn); },
  };
  return ctl;
}

/** 본문 안에 버튼과 피드백까지 그리는 확인 질문(한 페이지 보기). onDone(ok): 맞히거나 답을 보면 호출 */
export function mountCheck(el, c, render, onDone) {
  el.className = 'check';
  el.innerHTML = '<div class="check-head">확인 질문</div><div class="q"></div><div class="row"><button data-a="check">확인</button><button data-a="show">답 보기</button></div><div class="fb"></div>';
  const fb = el.querySelector('.fb');
  const ctl = mountQuestion(el.querySelector('.q'), c, { render, onSubmit: () => el.querySelector('[data-a=check]').click() });
  const show = (ok, reveal) => {
    fb.innerHTML = ok ? `<span style="color:var(--ok)"><i class="ic ok"></i>맞습니다.</span><div class="why">${ctl.explain()}</div>`
      : reveal ? `<span class="muted">정답: ${ctl.answerText()}</span><div class="why">${ctl.explain()}</div>`
      : '<span style="color:var(--bad)"><i class="ic bad"></i>아직 아닙니다. 힌트를 보고 다시 생각해 보세요.</span>';
    if (!ok && !reveal) ctl.showHint();
    if (ok || reveal) ctl.lock();
    render?.(fb);
    if (ok || reveal) onDone?.(ok);
  };
  el.querySelector('[data-a=check]').onclick = () => { const r = ctl.grade(); if (r !== null) show(r, false); };
  el.querySelector('[data-a=show]').onclick = () => show(false, true);
}
