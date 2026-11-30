// 레슨 셸: lesson.html?id=<레슨id> 의 레슨 모듈을 불러와 템플릿 순서대로 렌더링한다.
import { findLesson } from '../content/curriculum.js';
import { renderMath } from './core/katex-render.js';
import { runPractice } from './practice/engine.js';
import { getState } from './core/store.js';
import { LABELS } from './core/mastery.js';

const TAGS = { hook: '예측', explore: '탐험', explain: '설명', example: '풀이 예제', ai: 'AI 연결' };
const main = document.querySelector('main');
const id = new URLSearchParams(location.search).get('id');
const meta = findLesson(id);

if (!meta || !meta.lesson.ready) {
  main.innerHTML = `<p>레슨을 찾을 수 없거나 아직 작성되지 않았습니다: <code>${id}</code></p><a href="index.html">← 대시보드</a>`;
} else {
  const lesson = (await import(`../content/lessons/${id}.js`)).default;
  document.title = `${lesson.title} · 수학 시각화`;
  const lvl = getState().skills[lesson.skill] ?? 'notStarted';
  main.innerHTML = `<p class="muted"><a href="index.html">대시보드</a> › ${meta.course.title} › ${meta.unit.title}</p>
    <h1>${lesson.title} <span class="lvl ${lvl}">${LABELS[lvl]}</span></h1>`;

  for (const s of lesson.sections) {
    const sec = document.createElement('section');
    sec.className = 'section ' + s.kind;
    sec.innerHTML = `<div class="tag">${TAGS[s.kind] ?? s.kind}${s.kind === 'ai' ? ` <span class="badge ai-${s.level}">AI${s.level === 'star' ? '★' : ''}</span>` : ''}</div>
      <h2>${s.title}</h2>${s.html ?? ''}`;
    if (s.steps) { // 풀이 예제: 한 단계씩 펼치기
      const box = document.createElement('div');
      box.className = 'steps';
      box.innerHTML = s.steps.map((t, k) => `<div class="step ${k ? 'hidden' : ''}">${t}</div>`).join('') + '<button>다음 단계 ▸</button>';
      const btn = box.querySelector('button');
      btn.onclick = () => {
        const next = box.querySelector('.step.hidden');
        next?.classList.remove('hidden');
        if (!box.querySelector('.step.hidden')) btn.remove();
      };
      sec.append(box);
    }
    if (s.mount) { const host = document.createElement('div'); sec.append(host); s.mount(host); }
    main.append(sec);
  }

  const prac = document.createElement('section');
  prac.className = 'section practice';
  prac.innerHTML = '<div class="tag">연습</div><h2>연습 문제</h2><div class="practice-root"></div>';
  main.append(prac);
  renderMath(main);
  runPractice(prac.querySelector('.practice-root'), { skill: lesson.skill, ...lesson.practice, render: renderMath });
}
