// 단원 페이지: unit.html?u=<단원id>. 레슨 목록과 스킬 레벨, 단원 테스트(교차 출제).
import { findUnit } from '../content/curriculum.js';
import { renderMath } from './core/katex-render.js';
import { runUnitTest } from './practice/engine.js';
import { getState } from './core/store.js';
import { LABELS, unitMastery } from './core/mastery.js';
import './core/pwa.js';

const main = document.querySelector('main');
const uid = new URLSearchParams(location.search).get('u');
const found = findUnit(uid);

if (!found) {
  main.innerHTML = `<p>단원을 찾을 수 없습니다: <code>${uid}</code></p>`;
} else {
  const { course, unit } = found;
  document.title = `${unit.title} · math4ai`;
  const ready = unit.lessons.filter(l => l.ready);
  const lessons = await Promise.all(ready.map(async l => (await import(`../content/lessons/${l.id}.js`)).default));

  function render() {
    const st = getState();
    const lv = lessons.map(l => st.skills[l.skill] ?? 'notStarted');
    main.innerHTML = `<p class="crumbs"><a href="index.html">과목</a> / <a href="course.html?c=${course.id}">${course.title}</a></p>
      <h1>${unit.title} ${unit.ai === 'star' ? '<span class="badge ai-star">AI 핵심</span>' : unit.ai === 'link' ? '<span class="badge ai-link">AI</span>' : ''}</h1>
      <div class="meter"><div style="width:${Math.round(unitMastery(lv) * 100)}%"></div></div>
      <p class="muted">단원 마스터리 ${Math.round(unitMastery(lv) * 100)}%</p>
      <section class="section"><h2>레슨</h2>${unit.lessons.map(l => {
        const i = lessons.findIndex(x => x.id === l.id);
        return l.ready ? `<div class="lesson-row"><a href="lesson.html?id=${l.id}">${l.title}</a> <span class="lvl ${lv[i]}">${LABELS[lv[i]]}</span></div>`
          : `<div class="lesson-row muted">${l.title} (준비 중)</div>`;
      }).join('') || '<p class="muted">레슨 준비 중</p>'}</section>
      ${lessons.length ? `<section class="section"><h2>단원 테스트</h2>
        <p class="muted">이 단원의 모든 스킬에서 ${lessons.length * 2}문제를 섞어서 냅니다. 스킬별로 만점이면 한 단계 올라가고(능숙함 → 숙달), 틀리면 한 단계 내려갑니다.</p>
        <div class="test-root"><button class="primary" data-a="start">시작</button></div></section>` : ''}`;
    main.querySelector('[data-a=start]')?.addEventListener('click', () =>
      runUnitTest(main.querySelector('.test-root'), { lessons, render: renderMath }));
  }
  render();
}
