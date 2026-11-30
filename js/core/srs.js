// 단순화한 간격 반복: 맞히면 다음 간격으로, 틀리면 처음부터.
export const INTERVALS_DAYS = [1, 3, 7, 16, 35, 80];
const DAY = 86400000;

export function schedule(card, correct, now = Date.now()) {
  const step = correct ? Math.min((card?.step ?? -1) + 1, INTERVALS_DAYS.length - 1) : 0;
  return { step, due: now + INTERVALS_DAYS[step] * DAY };
}

export function dueSkills(reviews, now = Date.now()) {
  return Object.entries(reviews).filter(([, c]) => c.due <= now).map(([id]) => id);
}
