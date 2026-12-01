// 과목 페이지: course.html?c=<과목id> → 단원별 학습 경로. c=order 이면 추천 학습 순서(전 과목).
import { COURSES } from '../content/curriculum.js';
import { loadProgress, nextIn, orderUnits, courseUnits, unitBlock, continueCard, courseStats, COURSE_DESC } from './dashboard.js';
import './core/pwa.js';

const main = document.querySelector('main');
const cid = new URLSearchParams(location.search).get('c') ?? 'order';
const course = COURSES.find(c => c.id === cid);
if (cid !== 'order' && !course) {
  main.innerHTML = `<p>과목을 찾을 수 없습니다: <code>${cid}</code></p><a href="index.html">과목 목록으로</a>`;
} else {
  const prog = await loadProgress();
  const units = course ? courseUnits(course) : orderUnits();
  const next = nextIn(units, prog.isDone);
  const title = course ? course.title : '추천 학습 순서';
  document.title = `${title} · math4ai`;
  const s = course && courseStats(course, prog);
  main.innerHTML = `<p class="crumbs"><a href="index.html">과목</a> / ${title}</p>
    <h1>${title}</h1>
    <p class="lead muted">${course ? COURSE_DESC[cid] ?? '' : '선형대수를 먼저 익히고 미적분과 다변수로 넘어가는, AI 수학에 맞춘 순서입니다. 과목을 넘나들며 단원을 차례로 보여 줍니다.'}</p>
    ${s ? `<p class="small muted">단원 ${s.units}개 · 레슨 ${s.ready}/${s.total}개 공개 · 완료 ${s.done}개 · 마스터리 ${Math.round(s.mastery * 100)}%</p>` : ''}
    ${continueCard(next, prog, course ? '이 과목에서 이어서' : undefined)}
    <label class="small muted filter"><input type="checkbox" id="aiOnly"> AI 관련 단원만</label>
    <div id="paths"></div>`;
  const render = () => {
    const aiOnly = main.querySelector('#aiOnly').checked;
    main.querySelector('#paths').innerHTML = units.filter(x => !aiOnly || x.unit.ai)
      .map((x, k) => unitBlock(x.unit, course ? `단원 ${course.units.indexOf(x.unit) + 1}` : `${String(k + 1).padStart(2, '0')} · ${x.course.title}`, prog, next)).join('')
      || '<p class="muted">조건에 맞는 단원이 없습니다.</p>';
  };
  main.querySelector('#aiOnly').onchange = render;
  render();
}
