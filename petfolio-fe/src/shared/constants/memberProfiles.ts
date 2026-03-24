import account1 from '@/shared/components/ui/account/account1.png';
import account2 from '@/shared/components/ui/account/account2.png';
import account3 from '@/shared/components/ui/account/account3.png';
import type { StaticImageData } from 'next/image';

/**
 * 사용자 ID → 프로필 이미지 매핑
 * 그룹 구성원, 랭킹 등 모든 곳에서 동일한 이미지를 사용합니다.
 */
export const MEMBER_PROFILES: Record<number, StaticImageData> = {
  1: account1,
  2: account2,
  3: account3,
};

/** 기본 프로필 이미지 (매핑 없을 때) */
export const DEFAULT_PROFILE = account1;

/** 순위 → 프로필 이미지 (랭킹용) */
export const RANK_PROFILES: Record<number, StaticImageData> = {
  1: account1,
  2: account2,
  3: account3,
};
