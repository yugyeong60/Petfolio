import React, { useState, useRef, useEffect, useId } from 'react';
import { adaptive, colors } from '@/shared/styles/colors';

// ==========================================
// 1. 타입 및 보조 인터페이스 정의
// ==========================================

/**
 * 개별 옵션 데이터 구조
 * <Select options={[{ label: '개', value: 'dog' }, ...]} />
 */
export interface SelectOption {
  /** 사용자에게 보여지는 텍스트 */
  label: string;
  /** 실제로 전달되는 값 */
  value: string;
  /** true일 경우 선택 불가 */
  disabled?: boolean;
}

/**
 * Select 컴포넌트 크기
 */
type SelectSize = 'small' | 'medium' | 'large';

// ==========================================
// 2. 상수: 크기 매핑 테이블
// ==========================================

/**
 * SelectSize → 높이 / 폰트 크기 / 패딩 매핑
 * Button.tsx의 sizeStyles와 동일한 방식으로 정의합니다.
 */
const SIZE_STYLES: Record<SelectSize, React.CSSProperties> = {
  small:  { height: '2em',   fontSize: '0.875em', padding: '0 0.75em' },  // 32px 기준
  medium: { height: '2.5em', fontSize: '0.9375em', padding: '0 1em' },    // 40px 기준
  large:  { height: '3em',   fontSize: '1em',     padding: '0 1.25em' },  // 48px 기준
};

// ==========================================
// 3. 메인 인터페이스 정의
// ==========================================

/**
 * Select 컴포넌트 Props
 */
export interface SelectProps {
  /** 드롭다운에 표시될 옵션 목록 */
  options: SelectOption[];

  /**
   * 현재 선택된 값 (제어 컴포넌트)
   * value를 전달하면 외부에서 상태를 완전히 제어합니다.
   */
  value?: string;

  /**
   * 최초 렌더링 시 선택된 값 (비제어 컴포넌트)
   * value를 전달하지 않을 때 내부적으로 상태를 관리합니다.
   */
  defaultValue?: string;

  /**
   * 아무 옵션도 선택되지 않았을 때 표시할 플레이스홀더 텍스트
   * @default '선택하세요'
   */
  placeholder?: string;

  /**
   * 옵션 선택 시 호출되는 콜백
   * @param value 선택된 옵션의 value
   */
  onChange?: (value: string) => void;

  /** 컴포넌트 크기 (@default 'medium') */
  size?: SelectSize;

  /** true일 경우 전체 너비를 차지 (@default false) */
  fullWidth?: boolean;

  /** true일 경우 비활성화 */
  disabled?: boolean;

  /** 추가 인라인 스타일 */
  htmlStyle?: React.CSSProperties;

  /** 추가 className */
  className?: string;
}

// ==========================================
// 4. 메인 Select 컴포넌트
// ==========================================

/**
 * Select
 *
 * 옵션 목록 중 하나를 선택할 수 있는 커스텀 드롭다운 컴포넌트입니다.
 * 네이티브 <select> 대신 커스텀 UI를 사용해 디자인 시스템과 일관성을 유지합니다.
 * 제어 컴포넌트(value + onChange) 및 비제어 컴포넌트(defaultValue) 방식을 모두 지원합니다.
 *
 * @example
 * // 제어 컴포넌트
 * const [pet, setPet] = useState('dog');
 * <Select
 *   options={[{ label: '개', value: 'dog' }, { label: '고양이', value: 'cat' }]}
 *   value={pet}
 *   onChange={(val) => setPet(val)}
 * />
 *
 * @example
 * // 비제어 컴포넌트
 * <Select
 *   options={[{ label: '개', value: 'dog' }, { label: '고양이', value: 'cat' }]}
 *   defaultValue="cat"
 *   onChange={(val) => console.log(val)}
 * />
 */
export const Select: React.FC<SelectProps> = ({
  options,
  value,
  defaultValue,
  placeholder   = '선택하세요',
  onChange,
  size          = 'medium',
  fullWidth     = false,
  disabled      = false,
  htmlStyle,
  className     = '',
}) => {

  // ---- 상태 관리 ----
  // 제어 컴포넌트이면 value prop을 사용하고,
  // 비제어 컴포넌트이면 내부 상태로 selectedValue를 관리합니다.
  const isControlled = value !== undefined;
  const [internalValue, setInternalValue] = useState<string | undefined>(defaultValue);
  const selectedValue = isControlled ? value : internalValue;

  // 드롭다운 열림/닫힘 상태 (Tab 컴포넌트처럼 useState로 관리)
  const [isOpen, setIsOpen] = useState(false);

  // 접근성용 고유 ID (useId: React 18+)
  const uid = useId();
  const listboxId = `select-listbox-${uid}`;

  // 외부 클릭 감지를 위한 ref
  const containerRef = useRef<HTMLDivElement>(null);

  // ---- 외부 클릭 시 드롭다운 닫기 ----
  useEffect(() => {
    if (!isOpen) return;

    const handleOutsideClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, [isOpen]);

  // ---- 현재 선택된 옵션의 label 조회 ----
  const selectedLabel = options.find((opt) => opt.value === selectedValue)?.label;

  // ---- 옵션 선택 핸들러 ----
  const handleSelect = (optValue: string) => {
    if (!isControlled) {
      setInternalValue(optValue);
    }
    onChange?.(optValue);
    setIsOpen(false);
  };

  // ---- 스타일 계산 ----
  const sizeStyle = SIZE_STYLES[size];

  // 트리거 버튼 스타일
  // ListHeader.TitleSelector와 동일하게 button 태그 + aria-haspopup="listbox" 사용
  const triggerStyle: React.CSSProperties = {
    display:        'flex',
    alignItems:     'center',
    justifyContent: 'space-between',
    gap:            '0.5em',
    width:          fullWidth ? '100%' : 'auto',
    minWidth:       '8em',
    background:     colors.white,
    border:         `0.0625em solid ${isOpen ? colors.blue500 : adaptive.grey200}`,
    borderRadius:   '0.5em',
    cursor:         disabled ? 'not-allowed' : 'pointer',
    color:          disabled ? adaptive.grey400 : adaptive.grey800,
    transition:     'border-color 0.2s ease',
    userSelect:     'none',
    boxSizing:      'border-box',
    ...sizeStyle,
  };

  // 드롭다운 목록 스타일
  const dropdownStyle: React.CSSProperties = {
    position:        'absolute',
    top:             'calc(100% + 0.25em)',
    left:            0,
    right:           0,
    zIndex:          1000,
    background:      colors.white,
    border:          `0.0625em solid ${adaptive.grey200}`,
    borderRadius:    '0.5em',
    boxShadow:       '0 0.25em 0.75em rgba(0, 0, 0, 0.10)',
    overflowY:       'auto',
    maxHeight:       '15em',      // 대략 6~7개 아이템까지 스크롤 없이 표시
    padding:         '0.25em 0',
  };

  return (
    <>
      {/* hover/focus 스타일: Button.tsx와 동일하게 transition 기반으로 처리 */}
      <style>{`
        .select-option:hover {
          background-color: ${adaptive.grey100};
        }
        .select-option:active {
          background-color: ${adaptive.grey200};
        }
        .select-trigger:not([aria-disabled="true"]):hover {
          border-color: ${adaptive.grey300};
        }
      `}</style>

      {/* 컨테이너: position: relative로 드롭다운 절대 위치 기준점 역할 */}
      <div
        ref={containerRef}
        style={{
          position: 'relative',
          display:  'inline-block',
          width:    fullWidth ? '100%' : 'auto',
          ...htmlStyle,
        }}
        className={className}
      >
        {/* 트리거 버튼 — ListHeader.TitleSelector의 접근성 패턴 계승 */}
        <button
          type="button"
          className="select-trigger"
          aria-haspopup="listbox"
          aria-expanded={isOpen}
          aria-controls={listboxId}
          aria-disabled={disabled}
          disabled={disabled}
          style={triggerStyle}
          onClick={() => !disabled && setIsOpen((prev) => !prev)}
        >
          {/* 선택된 값 또는 플레이스홀더 */}
          <span
            style={{
              color: selectedLabel ? adaptive.grey800 : adaptive.grey400,
              fontSize: 'inherit',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
          >
            {selectedLabel ?? placeholder}
          </span>

          {/* 드롭다운 화살표 (ListHeader.TitleSelector와 동일한 SVG 사용) */}
          <svg
            width="0.75em"
            height="0.75em"
            viewBox="0 0 24 24"
            fill="none"
            style={{
              flexShrink: 0,
              opacity: 0.5,
              transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
              transition: 'transform 0.2s ease',
            }}
          >
            <path
              d="M6 9L12 15L18 9"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>

        {/* 드롭다운 목록 */}
        {isOpen && (
          <ul
            id={listboxId}
            role="listbox"
            aria-label="옵션 목록"
            style={dropdownStyle}
          >
            {options.map((opt) => {
              const isSelected = opt.value === selectedValue;
              const isDisabled = opt.disabled ?? false;

              return (
                <li
                  key={opt.value}
                  role="option"
                  aria-selected={isSelected}
                  aria-disabled={isDisabled}
                  className="select-option"
                  onClick={() => !isDisabled && handleSelect(opt.value)}
                  style={{
                    display:    'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding:    `0.5em 1em`,
                    cursor:     isDisabled ? 'not-allowed' : 'pointer',
                    color:      isDisabled ? adaptive.grey400 : isSelected ? colors.blue500 : adaptive.grey800,
                    fontWeight: isSelected ? 600 : 400,
                    fontSize:   sizeStyle.fontSize,
                    userSelect: 'none',
                    transition: 'background-color 0.15s ease',
                  }}
                >
                  <span>{opt.label}</span>

                  {/* 선택된 항목에 체크 아이콘 표시 */}
                  {isSelected && (
                    <svg
                      width="1em"
                      height="1em"
                      viewBox="0 0 24 24"
                      fill="none"
                      style={{ flexShrink: 0, color: colors.blue500 }}
                    >
                      <path
                        d="M5 13L9 17L19 7"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </>
  );
};

Select.displayName = 'Select';
export default Select;
