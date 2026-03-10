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

const SvgFrame = ({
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

export const Mic = (props: IconProps) => (
  <SvgFrame {...props}>
    <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" />
    <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
    <line x1="12" x2="12" y1="19" y2="22" />
  </SvgFrame>
);

export const Joystick = (props: IconProps) => (
  <SvgFrame {...props}>
    <rect x="2" y="6" width="20" height="12" rx="2" />
    <circle cx="8" cy="12" r="2" />
    <path d="M16 10h.01M16 14h.01M14 12h.01M18 12h.01" />
  </SvgFrame>
);

export const PopcornIcon = (props: IconProps) => (
  <SvgFrame {...props}>
    <path d="M4 10h16v12H4z" />
    <path d="M6 10V8a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v2" />
    <path d="M10 6V4a2 2 0 0 1 4 0v2" />
  </SvgFrame>
);

export const CheckCircle = (props: IconProps) => (
  <SvgFrame {...props}>
    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
    <polyline points="22 4 12 14.01 9 11.01" />
  </SvgFrame>
);