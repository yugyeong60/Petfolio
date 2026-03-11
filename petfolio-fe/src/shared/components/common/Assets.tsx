import React from "react";

type IconSize = 'small' | 'medium' | 'large';

const iconSizeMap: Record<IconSize, number> = {
  small: 16,
  medium: 24,
  large: 32,
}

export interface IconProps extends React.SVGProps<SVGSVGElement> {
  size?: IconSize;
}

/**
 * 공통 SVG 래퍼 컴포넌트
 * 모든 아이콘은 이 SvgFrame을 감싸서 사용하면
 * 프로젝트에서 정한 size, stroke 스타일이 자동 적용됩니다.
 *
 * 사용 예시 (ui/icon/ 하위에서):
 *   import { SvgFrame, IconProps } from '@/shared/components/common/Assets';
 *   export const MyIcon = (props: IconProps) => (
 *     <SvgFrame {...props}><path d="..." /></SvgFrame>
 *   );
 */
export const SvgFrame = ({
  size = 'medium',
  className = '',
  children,
  ...props
}: IconProps & { children: React.ReactNode }) => {
  const pixelSize = iconSizeMap[size];

  return (
    <svg
      width={pixelSize}
      height={pixelSize}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`shrink-0 transition-colors ${className}`}
      {...props}
    >
      {children}
    </svg>
  );
};