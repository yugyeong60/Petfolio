import React from 'react';
import type { BottomSheetAction, BottomSheetProps } from './types';

const BottomSheet: React.FC<BottomSheetProps> = ({
  title,
  subtitle,
  actions,
  onClose,
}) => {
  return (
    <>
      {/* 오버레이 */}
      <div
        className="fixed inset-0 bg-black/40 z-50 transition-opacity duration-200"
        onClick={onClose}
      />
      {/* 시트 */}
      <div className="fixed bottom-0 left-0 right-0 z-50 bg-pet-surface rounded-t-2xl shadow-lg animate-slide-up">
        {/* 핸들 바 */}
        <div className="flex justify-center pt-3 pb-1">
          <div className="w-10 h-1 rounded-full bg-pet-grid" />
        </div>

        {/* 타이틀 영역 */}
        {(title || subtitle) && (
          <div className="px-5 py-3 border-b border-pet-border">
            {title && <p className="text-sm font-semibold text-pet-text">{title}</p>}
            {subtitle && <p className="text-xs text-pet-text-muted mt-0.5">{subtitle}</p>}
          </div>
        )}

        {/* 액션 목록 */}
        <div className="flex flex-col">
          {actions.map((action, idx) => (
            <button
              key={idx}
              type="button"
              className={`flex items-center gap-3 px-5 py-4 text-left text-sm font-medium border-none bg-transparent cursor-pointer transition-colors ${
                action.danger
                  ? 'text-pet-red hover:bg-pet-red/5'
                  : 'text-pet-text hover:bg-pet-badge-bg'
              }`}
              onClick={action.onClick}
            >
              {action.icon && <span className="flex items-center">{action.icon}</span>}
              {action.label}
            </button>
          ))}
        </div>

        {/* 취소 버튼 */}
        <div className="px-4 pt-2 pb-6">
          <button
            type="button"
            className="w-full py-3 rounded-xl text-sm font-semibold text-pet-text-muted bg-pet-grid border-none cursor-pointer hover:bg-pet-border transition-colors"
            onClick={onClose}
          >
            취소
          </button>
        </div>
      </div>

      {/* 슬라이드업 애니메이션 */}
      <style>{`
        @keyframes slideUp {
          from { transform: translateY(100%); }
          to { transform: translateY(0); }
        }
        .animate-slide-up {
          animation: slideUp 0.25s ease-out;
        }
      `}</style>
    </>
  );
};

BottomSheet.displayName = 'BottomSheet';
export default BottomSheet;
