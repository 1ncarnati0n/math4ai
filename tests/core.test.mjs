import assert from 'node:assert/strict';
import { afterExercise, afterAssessment, unitMastery } from '../js/core/mastery.js';
import { schedule, dueSkills, INTERVALS_DAYS } from '../js/core/srs.js';

// 연습
assert.equal(afterExercise('notStarted', 0.5), 'attempted');
assert.equal(afterExercise('notStarted', 0.8), 'familiar');
assert.equal(afterExercise('attempted', 1), 'familiar');
assert.equal(afterExercise('familiar', 1), 'proficient');
assert.equal(afterExercise('proficient', 1), 'proficient', '연습만으로 숙달 불가');
assert.equal(afterExercise('mastered', 0.6), 'familiar', '숙달도 70% 미만이면 익숙함으로 강등');
assert.equal(afterExercise('proficient', 0.8), 'proficient');

// 평가
assert.equal(afterAssessment('proficient', true, 'unitTest'), 'mastered');
assert.equal(afterAssessment('proficient', true, 'quiz'), 'proficient');
assert.equal(afterAssessment('mastered', false, 'unitTest'), 'proficient');
assert.equal(afterAssessment('notStarted', false, 'quiz'), 'attempted');
assert.equal(afterAssessment('notStarted', true, 'quiz'), 'familiar');

assert.equal(unitMastery(['mastered', 'familiar']), 0.75);

// 간격 반복
const t0 = 0, DAY = 86400000;
let c = schedule(undefined, true, t0);
assert.deepEqual(c, { step: 0, due: INTERVALS_DAYS[0] * DAY });
c = schedule(c, true, t0); assert.equal(c.step, 1);
c = schedule(c, false, t0); assert.equal(c.step, 0);
assert.deepEqual(dueSkills({ a: { due: 5 }, b: { due: 50 } }, 10), ['a']);

console.log('core tests passed');
