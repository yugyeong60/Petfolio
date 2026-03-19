import React from 'react';
import { motion } from 'framer-motion';

// ============================================================
// 타입 정의
// ============================================================

/** 스티커 활동 유형 */
export type PetStickerType =
  | 'grooming'
  | 'savings'
  | 'medical'
  | 'snacks'
  | 'overspending'
  | 'default';

/** 스티커 표시 크기 */
export type PetStickerSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | 'hero';

export interface PetStickerProps {
  /**
   * 사용자가 직접 등록한 반려동물 사진 URL.
   * 제공되지 않으면 `type`에 따른 더미 이미지로 폴백됩니다.
   */
  imageUrl?: string;

  /**
   * 스티커의 활동 유형
   */
  type: PetStickerType | string;

  /**
   * 스티커 크기 프리셋
   *
   * xs : 1.75em
   * sm : 2em
   * md : 2.5em
   * lg : 4em
   * xl : 6em
   * hero : 24em (대형 영역 표시용)
   *
   * @default 'md'
   */
  size?: PetStickerSize;

  /** 이미지 접근성 alt 텍스트 */
  alt: string;

  /**
   * 추가 className
   */
  className?: string;
}

// ============================================================
// 더미 스티커 맵
// ============================================================

const dummyStickerMap: Record<string, string> = {
  grooming: 'https://loremflickr.com/96/96/pomeranian,grooming/all',
  savings: 'https://loremflickr.com/96/96/pomeranian,money/all',
  medical: 'https://loremflickr.com/96/96/pomeranian,hospital/all',
  snacks: 'https://loremflickr.com/96/96/pomeranian,snack/all',
  overspending: 'https://loremflickr.com/96/96/pomeranian,sad/all',
  default: 'https://loremflickr.com/96/96/pomeranian/all',
};

// ============================================================
// 크기 맵 (em 단위)
// ============================================================

const sizeClassMap: Record<PetStickerSize, string> = {
  xs: 'w-[1.75em] h-[1.75em]', // 약 28px
  sm: 'w-[2em] h-[2em]',       // 약 32px
  md: 'w-[2.5em] h-[2.5em]',   // 약 40px
  lg: 'w-[4em] h-[4em]',       // 약 64px
  xl: 'w-[6em] h-[6em]',       // 약 96px

  // 대형 스티커
  hero: 'w-[24em] h-[24em]',   // 약 384px
};

// ============================================================
// PetSticker 컴포넌트
// ============================================================

/**
 * PetSticker
 *
 * 사용자의 반려동물 사진(또는 활동 유형별 더미 스티커)을
 * 귀엽고 생동감 있는 팝업 애니메이션과 함께 표시합니다.
 */
export const PetSticker: React.FC<PetStickerProps> = ({
  imageUrl,
  type,
  size = 'md',
  alt,
  className = '',
}) => {
  // ---- 이미지 소스 결정 ----
  const src: string =
    imageUrl && imageUrl.trim() !== ''
      ? imageUrl
      : dummyStickerMap[type] ?? dummyStickerMap.default;

  // ---- className 병합 ----
  const baseClass = [
    'object-cover',
    'drop-shadow-sm',
    'pointer-events-none',
    'rounded-xl',
    'bg-white',
    'p-[0.15em]',
    sizeClassMap[size],
  ].join(' ');

  const mergedClass = [baseClass, className].filter(Boolean).join(' ');

  return (
    <motion.img
      src={src}
      alt={alt}
      className={mergedClass}
      draggable={false}
      initial={{ scale: 0.5, rotate: -10, opacity: 0 }}
      animate={{ scale: 1, rotate: 0, opacity: 1 }}
      transition={{
        type: 'spring',
        stiffness: 300,
        damping: 15,
      }}
      style={{
        userSelect: 'none',
        WebkitUserSelect: 'none',
      }}
      onError={(e) => {
        (e.currentTarget as HTMLImageElement).src = dummyStickerMap.default;
      }}
    />
  );
};

PetSticker.displayName = 'PetSticker';
export default PetSticker;