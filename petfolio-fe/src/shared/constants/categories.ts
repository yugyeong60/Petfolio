/** 카테고리별 색상 — globals.css의 CSS 변수를 var()로 직접 참조 */
export const CATEGORY_COLORS: Record<string, string> = {
  '사료': 'var(--color-cat-food)',
  '병원': 'var(--color-cat-hospital)',
  '간식': 'var(--color-cat-snack)',
  '미용': 'var(--color-cat-grooming)',
  '장난감': 'var(--color-cat-toy)',
  '용품': 'var(--color-cat-supply)',
  '펫시터': 'var(--color-cat-sitter)',
  '기타': 'var(--color-cat-etc)',
  '음식': 'var(--color-cat-food)',
  '식사': 'var(--color-cat-food)',
};

/** 카테고리별 스티커 맵 (나중에 사용자 설정으로 대체) */
export const CATEGORY_STICKERS: Record<string, string> = {
  // 예: '사료': '/stickers/food.png',
};

/** 카테고리 목록 (전역) */
export const CATEGORY_LIST = ['사료', '간식', '병원', '미용', '장난감', '용품', '펫시터', '기타'];

/** 펫 목록 (전역 — 나중에 API로 대체) */
export const PET_LIST: string[] = [];
