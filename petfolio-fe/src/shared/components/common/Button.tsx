import React, { ElementType, ButtonHTMLAttributes, AnchorHTMLAttributes } from 'react';
import { adaptive, colors } from '@/shared/styles/colors';

// 1. 인터페이스 정의 (명세서 내용 완벽 반영)
export interface BaseButtonProps {
  /** 버튼의 태그를 변경할 수 있음 */
  as?: 'button' | 'a';
  /** 버튼의 컬러에 따라 색상이 변경됨 */
  color?: 'primary' | 'danger' | 'light' | 'dark';
  /** 버튼의 형태(채움, 반투명)를 결정합니다. */
  variant?: 'fill' | 'weak';
  /** 버튼의 표시 방식(너비, 형태)을 결정 */
  display?: 'inline' | 'block' | 'full';
  /** 버튼의 크기를 결정 */
  size?: 'small' | 'medium' | 'large' | 'xlarge';
  /** true일 경우 버튼에 로딩 스피너가 표시 */
  loading?: boolean;
  /** true일 경우 버튼이 비활성화 */
  disabled?: boolean;
  /** 기존 HTML 태그의 style 속성을 변경할 때 사용 */
  htmlStyle?: React.CSSProperties;
  children?: React.ReactNode;
}

// button과 a 태그의 기본 HTML 속성을 모두 지원하도록 타입 병합
export type ButtonProps = BaseButtonProps &
  Omit<ButtonHTMLAttributes<HTMLButtonElement>, keyof BaseButtonProps> &
  Omit<AnchorHTMLAttributes<HTMLAnchorElement>, keyof BaseButtonProps>;

// --- 스타일 맵핑 ---
const sizeStyles: Record<string, React.CSSProperties> = {
  small: { padding: '0 12px', height: '32px', fontSize: '14px', borderRadius: '6px' },
  medium: { padding: '0 16px', height: '40px', fontSize: '15px', borderRadius: '8px' },
  large: { padding: '0 20px', height: '48px', fontSize: '16px', borderRadius: '12px' },
  xlarge: { padding: '0 24px', height: '56px', fontSize: '17px', borderRadius: '16px' },
};

const displayStyles: Record<string, React.CSSProperties> = {
  inline: { display: 'inline-flex', width: 'auto' },
  block: { display: 'flex', width: '100%' },
  full: { display: 'flex', width: '100%', borderRadius: '0' }, // full은 보통 모서리 둥글기가 없음
};

export const Button = React.forwardRef<HTMLElement, ButtonProps>(
  (
    {
      as = 'button',
      color = 'primary',
      variant = 'fill',
      display = 'inline',
      size = 'xlarge',
      loading = false,
      disabled = false,
      type = 'button',
      htmlStyle,
      children,
      className,
      'aria-label': ariaLabel,
      href,
      ...rest
    },
    ref
  ) => {
    const Component = as as ElementType;

    // 토스 컬러 팔레트 기반 근사치 설정 (CSS 변수로 덮어쓰기 가능하도록 설계)
    const getThemeStyles = (): React.CSSProperties => {
      let baseStyle: React.CSSProperties = {};
      
      if (variant === 'fill') {
        switch (color) {
          case 'primary': baseStyle = { '--button-background-color': colors.blue500, '--button-color': colors.white } as React.CSSProperties; break;
          case 'danger': baseStyle = { '--button-background-color': colors.red500, '--button-color': colors.white } as React.CSSProperties; break;
          case 'dark': baseStyle = { '--button-background-color': adaptive.grey700, '--button-color': colors.white } as React.CSSProperties; break;
          case 'light': baseStyle = { '--button-background-color': colors.white, '--button-color': adaptive.grey600 } as React.CSSProperties; break;
        }
      } else if (variant === 'weak') {
        switch (color) {
          case 'primary': baseStyle = { '--button-background-color': colors.blue100, '--button-color': colors.blue600 } as React.CSSProperties; break;
          case 'danger': baseStyle = { '--button-background-color': colors.red100, '--button-color': colors.red600 } as React.CSSProperties; break;
          case 'dark': baseStyle = { '--button-background-color': adaptive.grey100, '--button-color': adaptive.grey600 } as React.CSSProperties; break;
          case 'light': baseStyle = { '--button-background-color': 'rgba(255, 255, 255, 0.15)', '--button-color': colors.white } as React.CSSProperties; break;
        }
      }
      return baseStyle;
    };

    const isInteractionDisabled = disabled || loading;

    // --- 최종 병합된 스타일 ---
    const combinedStyle: React.CSSProperties = {
      ...displayStyles[display],
      ...sizeStyles[size],
      ...getThemeStyles(),
      alignItems: 'center',
      justifyContent: 'center',
      border: 'none',
      cursor: isInteractionDisabled ? 'not-allowed' : 'pointer',
      fontWeight: 600,
      textDecoration: 'none',
      position: 'relative',
      overflow: 'hidden',
      transition: 'background-color 0.2s ease, opacity 0.2s ease',
      // CSS 변수를 실제 속성에 매핑
      backgroundColor: 'var(--button-background-color)',
      color: 'var(--button-color)',
      opacity: isInteractionDisabled ? 'var(--button-disabled-opacity-color, 0.5)' : 1,
      ...htmlStyle,
    };

    // --- 접근성(A11y) 속성 정리 ---
    const accessibilityProps = {
      'aria-disabled': isInteractionDisabled,
      'aria-busy': loading,
      // 로딩 중이거나 텍스트가 없을 때를 대비한 aria-label
      'aria-label': loading && !ariaLabel ? '처리 중' : ariaLabel,
    };

    return (
      <Component
        ref={ref}
        type={as === 'button' ? type : undefined}
        href={as === 'a' ? href : undefined}
        disabled={as === 'button' ? isInteractionDisabled : undefined}
        style={combinedStyle}
        className={className}
        onClick={isInteractionDisabled ? undefined : rest.onClick}
        {...accessibilityProps}
        {...rest}
      >
        {/* 텍스트(Children) - 로딩 시 투명하게 처리하여 버튼 너비 유지 */}
        <span style={{ opacity: loading ? 0 : 1, display: 'flex', alignItems: 'center', gap: '8px' }}>
          {children}
        </span>

        {/* 로딩 인디케이터 (점 3개) */}
        {loading && (
          <span
            style={{
              position: 'absolute',
              left: '50%',
              top: '50%',
              transform: 'translate(-50%, -50%)',
              display: 'flex',
              gap: '4px',
            }}
            aria-hidden="true"
          >
            {[0, 1, 2].map((i) => (
              <span
                key={i}
                style={{
                  width: '6px',
                  height: '6px',
                  backgroundColor: 'currentColor',
                  borderRadius: '50%',
                  opacity: 0.6,
                  // 실제 환경에서는 여기에 CSS 애니메이션 클래스를 추가하면 좋다고 하는데 할 수 있음 해봐야겠다.
                }}
              />
            ))}
          </span>
        )}
      </Component>
    );
  }
);

Button.displayName = 'Button';
export default Button; 