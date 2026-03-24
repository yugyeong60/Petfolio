import React, { useState } from 'react';
import { Paragraph } from '@/shared/components/common/Paragraph';
import { adaptive, colors } from '@/shared/styles/colors';
import { SavingsChecklist, ChecklistItem } from '../SavingsChecklist';
import { Activity, CheckCircle } from '@/shared/components/ui/icon';
import { Box } from '@/shared/components/common/Box';

// Stage badge configuration using theme tokens
const STAGE_COLORS: Record<string, { bg: string; text: string; icon: React.ReactNode }> = {
  default: { bg: colors.blue500, text: colors.white, icon: <Activity color={colors.white} size="medium" /> },
};
const stageStyle = () => STAGE_COLORS.default;

interface WarningModalProps {
  stageName: string;
  headline: string;
  detail: string;
  checklist: { category: string; description: string }[];
  onClose: () => void;
  petId: number;
  partKey: string;
}

export const WarningModal: React.FC<WarningModalProps> = ({
  stageName,
  headline,
  detail,
  checklist,
  onClose,
  petId,
  partKey,
}) => {
  const storageKey = `petfolio_hlth_ck_${petId}_${partKey}`;
  const stage = stageStyle();

  const [checklistItems, setChecklistItems] = useState<ChecklistItem[]>(() => {
    let savedCheckedIds: string[] = [];
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) savedCheckedIds = JSON.parse(saved);
    } catch (e) {
      console.error('Failed to load checklist persistence', e);
    }
    return checklist.map((c, i) => {
      const id = String(i);
      return { id, label: c.category, description: c.description, isChecked: savedCheckedIds.includes(id) };
    });
  });

  const completedCount = checklistItems.filter(i => i.isChecked).length;
  const allDone = completedCount === checklistItems.length && checklistItems.length > 0;

  const handleToggle = (id: string) => {
    setChecklistItems(prev => {
      const next = prev.map(item => item.id === id ? { ...item, isChecked: !item.isChecked } : item);
      const checkedIds = next.filter(item => item.isChecked).map(item => item.id);
      localStorage.setItem(storageKey, JSON.stringify(checkedIds));
      return next;
    });
  };

  return (
    <>
      {/* Backdrop */}
      <div
        style={{
          position:        'fixed',
          inset:           0,
          backgroundColor: 'rgba(15, 15, 35, 0.55)',
          zIndex:          50,
          backdropFilter:  'blur(4px)',
          WebkitBackdropFilter: 'blur(4px)',
          animation:       'lcwFadeIn 0.2s ease-out',
        }}
        onClick={onClose}
      />

      {/* Sheet */}
      <div
        style={{
          position:       'fixed',
          inset:          0,
          zIndex:         51,
          display:        'flex',
          alignItems:     'flex-end',
          justifyContent: 'center',
          pointerEvents:  'none',
        }}
      >
        <div
          style={{
            width:           '100%',
            maxWidth:        '480px',
            background:      'rgba(255,255,255,0.97)',
            backdropFilter:  'blur(20px)',
            WebkitBackdropFilter: 'blur(20px)',
            borderRadius:    '1.75rem 1.75rem 0 0',
            boxShadow:       '0 -8px 40px rgba(99, 102, 241, 0.15), 0 -2px 12px rgba(0,0,0,0.08)',
            padding:         '0 0 2.5rem',
            pointerEvents:   'auto',
            animation:       'lcwSlideUp 0.3s cubic-bezier(0.34, 1.56, 0.64, 1)',
            maxHeight:       '85vh',
            overflowY:       'auto',
          }}
        >
          {/* Drag handle */}
          <div style={{ display: 'flex', justifyContent: 'center', padding: '0.9rem 0 0.5rem' }}>
            <div style={{ width: '3rem', height: '0.28rem', borderRadius: '9999px', backgroundColor: adaptive.grey200 }} />
          </div>

          {/* Hero Header */}
          <div
            style={{
              background:  stage.bg,
              margin:      '0 0 1.5rem',
              padding:     '1.25rem 1.5rem 1.5rem',
              position:    'relative',
              overflow:    'hidden',
            }}
          >
            {/* Decorative circles */}
            <div style={{ position: 'absolute', top: '-30px', right: '-30px', width: '120px', height: '120px', background: 'rgba(255,255,255,0.08)', borderRadius: '50%' }} />
            <div style={{ position: 'absolute', bottom: '-20px', left: '-20px', width: '80px', height: '80px', background: 'rgba(255,255,255,0.06)', borderRadius: '50%' }} />

            <Box direction="row" alignItems="center" gap="xsmall" htmlStyle={{ marginBottom: '0.6rem', position: 'relative', zIndex: 1 }}>
              {stage.icon}
              <span style={{ fontSize: '0.72rem', fontWeight: 700, color: 'rgba(255,255,255,0.75)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                {stageName}
              </span>
            </Box>
            <Paragraph typography="t3" fontWeight="bold" style={{ color: '#fff', lineHeight: 1.3, position: 'relative', zIndex: 1 }}>
              {headline}
            </Paragraph>

            {/* Progress bar */}
            {checklistItems.length > 0 && (
              <div style={{ marginTop: '1rem', position: 'relative', zIndex: 1 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.3rem' }}>
                  <span style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.75)', fontWeight: 600 }}>건강 체크 현황</span>
                  <span style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.9)', fontWeight: 700 }}>
                    {allDone ? '🎉 모두 완료!' : `${completedCount} / ${checklistItems.length}`}
                  </span>
                </div>
                <div style={{ height: '0.35rem', backgroundColor: 'rgba(255,255,255,0.25)', borderRadius: '9999px', overflow: 'hidden' }}>
                  <div
                    style={{
                      height: '100%',
                      width:  `${checklistItems.length > 0 ? (completedCount / checklistItems.length) * 100 : 0}%`,
                      background: 'rgba(255,255,255,0.9)',
                      borderRadius: '9999px',
                      transition: 'width 0.5s cubic-bezier(0.34, 1.56, 0.64, 1)',
                    }}
                  />
                </div>
              </div>
            )}
          </div>

          {/* Body */}
          <div style={{ padding: '0 1.5rem' }}>
            <Paragraph typography="st6" color={adaptive.grey600} style={{ lineHeight: 1.7, marginBottom: '1.5rem' }}>
              {detail}
            </Paragraph>

            {checklistItems.length > 0 && (
              <SavingsChecklist
                title="건강 체크리스트"
                items={checklistItems}
                onToggle={handleToggle}
              />
            )}

            <button
              type="button"
              onClick={onClose}
              style={{
                marginTop:       '1.5rem',
                width:           '100%',
                padding:         '0.9rem',
                borderRadius:    '1rem',
                border:          'none',
                background:      colors.blue500,
                color:           colors.white,
                fontSize:        '0.95rem',
                fontWeight:      700,
                cursor:          'pointer',
                boxShadow:       `0 4px 12px ${colors.blue500}66`,
                transition:      'opacity 0.2s',
              }}
              onMouseEnter={e => (e.currentTarget.style.opacity = '0.88')}
              onMouseLeave={e => (e.currentTarget.style.opacity = '1')}
            >
              <Box direction="row" alignItems="center" justifyContent="center" gap="xsmall">
                <CheckCircle size="small" color={colors.white} />
                <span>확인했어요</span>
              </Box>
            </button>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes lcwFadeIn  { from { opacity: 0; } to { opacity: 1; } }
        @keyframes lcwSlideUp { from { transform: translateY(100%); } to { transform: translateY(0); } }
      `}</style>
    </>
  );
};
