// 칸아카데미식 스킬 레벨: 순수 함수로 구현한다(테스트하기 쉽도록).
export const LEVELS = ['notStarted', 'attempted', 'familiar', 'proficient', 'mastered'];
export const LABELS = { notStarted: '시작 전', attempted: '시도함', familiar: '익숙함', proficient: '능숙함', mastered: '숙달' };
export const POINTS = { notStarted: 0, attempted: 0, familiar: 50, proficient: 80, mastered: 100 };

const idx = l => LEVELS.indexOf(l);
const at = i => LEVELS[Math.max(0, Math.min(LEVELS.length - 1, i))];

/** 연습(Exercise) 결과 반영. score는 0~1 */
export function afterExercise(level, score) {
  const i = idx(level);
  if (score < 0.7) {
    // 70% 미만: 익숙함 이상이면 익숙함으로 강등, 아니면 시도함
    return i >= idx('familiar') ? 'familiar' : 'attempted';
  }
  if (score < 1) return i < idx('familiar') ? 'familiar' : level;
  // 만점
  if (i < idx('familiar')) return 'familiar';
  if (level === 'familiar') return 'proficient';
  return level; // 능숙함→숙달은 단원 테스트/코스 챌린지에서만
}

/** 퀴즈·단원 테스트·코스 챌린지에서 해당 스킬 문제 결과 반영 */
export function afterAssessment(level, allCorrect, kind /* 'quiz'|'unitTest'|'challenge' */) {
  const i = idx(level);
  if (!allCorrect) return i > idx('familiar') ? at(i - 1) : (i === 0 ? 'attempted' : level);
  if (i < idx('familiar')) return 'familiar';
  if (level === 'familiar') return 'proficient';
  if (level === 'proficient' && kind !== 'quiz') return 'mastered';
  return level;
}

export function unitMastery(levels) {
  if (!levels.length) return 0;
  return levels.reduce((a, l) => a + POINTS[l], 0) / (levels.length * 100);
}
