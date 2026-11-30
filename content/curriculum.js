// 코스 → 단원 → 레슨. ai: 'star'(핵심, 심화 카드) | 'link'(연결 박스) | null
// verified: 칸아카데미 단원명을 출처로 확인했으면 true. false인 단원명은 실제 사이트와 대조해야 한다.
// 레슨 id는 content/lessons/<id>.js 파일과 대응한다. ready:false인 레슨은 아직 작성 전이다.
export const ORDER = ['la1', 'c1u1', 'c1u2', 'c1u3', 'c1u4', 'c1u5', 'c1u6', 'c1u8', 'c2u1', 'c2u2', 'c2u4',
  'c1u7', 'c2u3', 'c2u5', 'c2u6', 'la2', 'la3', 'mv1', 'mv2', 'mv3', 'mv4', 'mv5', 'x1', 'x2', 'x3', 'x4'];

export const COURSES = [
  { id: 'la', title: '선형대수', units: [
    { id: 'la1', title: '벡터와 공간', ai: 'star', verified: true, lessons: [
      { id: 'la1-01', title: '벡터는 화살표이자 숫자 목록', ready: true },
      { id: 'la1-02', title: '선형결합과 생성(span)', ready: true },
      { id: 'la1-03', title: '일차독립과 기저', ready: true },
      { id: 'la1-04', title: '내적: 그림자와 유사도', ready: true },
      { id: 'la1-05', title: '외적과 평면의 법선', ready: false },
      { id: 'la1-06', title: '연립방정식과 가우스 소거', ready: false },
      { id: 'la1-07', title: '영공간과 열공간', ready: false },
    ] },
    { id: 'la2', title: '행렬 변환', ai: 'star', verified: true, lessons: [
      { id: 'la2-01', title: '선형변환은 격자를 변형한다', ready: true },
    ] },
    { id: 'la3', title: '다른 좌표계(기저)', ai: 'star', verified: true, lessons: [] },
  ] },
  { id: 'c1', title: '미적분 1', units: [
    { id: 'c1u1', title: '극한과 연속', ai: null, verified: true, lessons: [] },
    { id: 'c1u2', title: '도함수: 정의와 기본 규칙', ai: 'star', verified: false, lessons: [] },
    { id: 'c1u3', title: '도함수: 연쇄법칙과 심화', ai: 'star', verified: false, lessons: [] },
    { id: 'c1u4', title: '도함수의 응용', ai: 'star', verified: false, lessons: [] },
    { id: 'c1u5', title: '함수 분석', ai: 'star', verified: false, lessons: [] },
    { id: 'c1u6', title: '적분', ai: 'link', verified: false, lessons: [] },
    { id: 'c1u7', title: '미분방정식', ai: 'link', verified: false, lessons: [] },
    { id: 'c1u8', title: '적분의 응용', ai: 'link', verified: false, lessons: [] },
  ] },
  { id: 'c2', title: '미적분 2', units: [
    { id: 'c2u1', title: '적분 복습', ai: 'link', verified: true, lessons: [] },
    { id: 'c2u2', title: '적분 기법', ai: null, verified: true, lessons: [] },
    { id: 'c2u3', title: '미분방정식', ai: 'link', verified: false, lessons: [] },
    { id: 'c2u4', title: '적분의 응용', ai: 'link', verified: false, lessons: [] },
    { id: 'c2u5', title: '매개변수·극좌표·벡터값 함수', ai: null, verified: false, lessons: [] },
    { id: 'c2u6', title: '급수', ai: 'link', verified: false, lessons: [] },
  ] },
  { id: 'mv', title: '다변수 미적분', units: [
    { id: 'mv1', title: '다변수 함수 생각하기', ai: 'star', verified: true, lessons: [] },
    { id: 'mv2', title: '다변수 함수의 도함수', ai: 'star', verified: true, lessons: [] },
    { id: 'mv3', title: '다변수 도함수의 응용', ai: 'star', verified: true, lessons: [] },
    { id: 'mv4', title: '다변수 함수의 적분', ai: 'link', verified: true, lessons: [] },
    { id: 'mv5', title: 'Green·Stokes·발산 정리', ai: null, verified: false, lessons: [] },
  ] },
  { id: 'x', title: 'AI 심화 트랙', units: [
    { id: 'x1', title: '고유값분해와 PCA', ai: 'star', verified: true, lessons: [] },
    { id: 'x2', title: 'SVD와 저랭크 근사', ai: 'star', verified: true, lessons: [] },
    { id: 'x3', title: '벡터·행렬 미분과 역전파', ai: 'star', verified: true, lessons: [] },
    { id: 'x4', title: '경사하강법 변형의 기하학', ai: 'star', verified: true, lessons: [] },
  ] },
];

export function findUnit(unitId) {
  for (const c of COURSES) for (const u of c.units) if (u.id === unitId) return { course: c, unit: u };
  return null;
}

export function findLesson(lessonId) {
  for (const c of COURSES) for (const u of c.units) for (const l of u.lessons)
    if (l.id === lessonId) return { course: c, unit: u, lesson: l };
  return null;
}
