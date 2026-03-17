import React from 'react';
import { motion } from 'motion/react';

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
export type PetStickerSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

export interface PetStickerProps {
  /**
   * 사용자가 직접 등록한 반려동물 사진 URL.
   * 제공되지 않으면 `type`에 따른 더미 이미지로 폴백됩니다.
   */
  imageUrl?: string;

  /**
   * 스티커의 활동 유형.
   * 'grooming' | 'savings' | 'medical' | 'snacks' | 'overspending' | 'default'
   */
  type: PetStickerType | string;

  /**
   * 스티커 크기 프리셋.
   * - xs: 28 × 28 px (모바일 달력 셀용)
   * - sm: 32 × 32 px (데스크탑 달력 셀용)
   * - md: 40 × 40 px (상세 뷰 헤더용, 기본값)
   * - lg: 64 × 64 px
   * - xl: 96 × 96 px
   * @default 'md'
   */
  size?: PetStickerSize;

  /** 이미지 접근성 alt 텍스트 */
  alt: string;

  /**
   * 추가 className (예: 'absolute -top-1 -right-1').
   * 기본 스타일과 병합됩니다.
   */
  className?: string;
}

// ============================================================
// 더미 스티커 맵 (강아지 사진 플레이스홀더 적용)
// (실제 서비스에서는 사용자가 등록한 반려동물 사진 imageUrl이 우선 적용됩니다.)
// ============================================================

const dummyStickerMap: Record<string, string> = {
  grooming:     'https://loremflickr.com/96/96/pomeranian,grooming/all',
  savings:      'https://loremflickr.com/96/96/pomeranian,money/all',
  medical:      'https://loremflickr.com/96/96/pomeranian,hospital/all',
  snacks:       'https://loremflickr.com/96/96/pomeranian,snack/all',
  overspending: 'https://loremflickr.com/96/96/pomeranian,sad/all',
  default:      'https://loremflickr.com/96/96/pomeranian/all',
};

// ============================================================
// 크기 맵 (px 값 → Tailwind 클래스)
// ============================================================

const sizeClassMap: Record<PetStickerSize, string> = {
  xs: 'w-7 h-7',     // 28 × 28
  sm: 'w-8 h-8',     // 32 × 32
  md: 'w-10 h-10',   // 40 × 40
  lg: 'w-16 h-16',   // 64 × 64
  xl: 'w-24 h-24',   // 96 × 96
};

// ============================================================
// PetSticker 컴포넌트
// ============================================================

/**
 * PetSticker
 *
 * 사용자의 반려동물 사진(또는 활동 유형별 더미 스티커)을
 * 귀엽고 생동감 있는 팝업 애니메이션과 함께 표시합니다.
 *
 * ### 사용 예시
 *
 * ```tsx
 * // 달력 셀 상단에 스티커 고정
 * <PetSticker
 *   type="grooming"
 *   size="sm"
 *   alt="그루밍 지출"
 *   className="absolute -top-1 -right-1"
 * />
 * ```
 *
 * ### 애니메이션
 * \`motion/react\`(Framer Motion) 기반으로 마운트 시
 * scale 0.5 → 1, rotate -10deg → 0deg 스프링 효과가 발생하여
 * 귀여운 탄성 pop 느낌을 줍니다.
 */
export const PetSticker: React.FC<PetStickerProps> = ({
  imageUrl,
  type,
  size = 'md',
  alt,
  className = '',
}) => {
  // ---- 이미지 소스 결정 ----
  // imageUrl 이 제공되면 우선 사용, 아니면 dummyStickerMap 에서 가져옴
  const src: string =
    imageUrl && imageUrl.trim() !== ''
      ? imageUrl
      : (dummyStickerMap[type] ?? dummyStickerMap.default);

  // ---- className 병합 ----
  const baseClass = [
    'object-cover',
    'drop-shadow-sm',
    'pointer-events-none',
    'rounded-xl',
    'bg-white',
    'p-[2px]',
    sizeClassMap[size as PetStickerSize] ?? sizeClassMap.md,
  ].join(' ');

  const mergedClass = [baseClass, className].filter(Boolean).join(' ');

  return (
    <motion.img
      src={src}
      alt={alt}
      className={mergedClass}
      draggable={false}
      // -- 프레이머 모션(motion/react) 팝업 애니메이션 설정 --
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
        // 이미지 로드 실패 시 안전 폴백
        (e.currentTarget as HTMLImageElement).src = dummyStickerMap.default;
      }}
    />
  );
};

PetSticker.displayName = 'PetSticker';
export default PetSticker;
