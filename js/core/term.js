// 용어 병기: 레슨 안에서 처음 나올 때만 "고유벡터(eigenvector)", 이후에는 "고유벡터".
// 사용: const term = terms(); term('고유벡터', 'eigenvector')
export function terms() {
  const seen = new Set();
  return (ko, en) => {
    if (seen.has(ko)) return ko;
    seen.add(ko);
    return `<span class="term" title="${en}">${ko}<span class="en">(${en})</span></span>`;
  };
}
