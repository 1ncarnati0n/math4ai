// 중간 확인 질문: 설명 사이에 끼워 넣는 짧은 질문. 바로 채점하지만 숙달도에는 반영하지 않는다.
// onDone(ok): 맞히거나 답을 보면 호출(카드 모드에서 "계속" 버튼을 켠다)
// { prompt, kind: 'numeric'|'choice', answer, choices?, tol?, check?, expected, why, hint? }
import { grade } from './engine.js';

export function mountCheck(el, c, render, onDone) {
  const name = uid(); // 한 질문의 보기들은 같은 라디오 그룹
  el.className = 'check';
  el.innerHTML = `<div class="check-head">확인 질문</div>
    <div class="check-prompt">${c.prompt}</div>
    ${c.kind === 'choice'
      ? `<div class="check-choices">${c.choices.map((t, k) => `<label class="choice"><input type="radio" name="${name}" value="${k}"> <span>${t}</span></label>`).join('')}</div>`
      : ''}
    <div class="row">${c.kind === 'numeric' ? '<input class="ans" inputmode="decimal" placeholder="답" autocomplete="off">' : ''}
      <button data-a="check">확인</button>${c.hint ? '<button data-a="hint">힌트</button>' : ''}<button data-a="show">답 보기</button></div>
    <div class="fb"></div>`;
  const fb = el.querySelector('.fb');
  const show = (ok, reveal) => {
    fb.innerHTML = ok ? `<span style="color:var(--ok)"><i class="ic ok"></i>맞습니다.</span><div class="why">${c.why}</div>`
      : reveal ? `<span class="muted">정답: ${c.kind === 'choice' ? c.choices[c.answer] : c.answer}</span><div class="why">${c.why}</div>`
      : '<span style="color:var(--bad)"><i class="ic bad"></i>아직 아닙니다. 다시 생각해 보거나 힌트를 열어 보세요.</span>';
    render?.(fb);
    if (ok || reveal) onDone?.(ok);
  };
  const input = () => c.kind === 'choice' ? el.querySelector('input[type=radio]:checked')?.value : el.querySelector('.ans').value;
  el.querySelector('[data-a=check]').onclick = () => { const v = input(); if (v == null || v === '') return; show(grade(c, v), false); };
  el.querySelector('.ans')?.addEventListener('keydown', e => { if (e.key === 'Enter') el.querySelector('[data-a=check]').click(); });
  el.querySelector('[data-a=show]').onclick = () => show(false, true);
  el.querySelector('[data-a=hint]')?.addEventListener('click', () => { fb.innerHTML = `<div class="hint"><i class="ic hint"></i>${c.hint}</div>`; render?.(fb); });
}
let n = 0;
const uid = () => `chk${++n}`;
