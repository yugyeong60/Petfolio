import React, { useState } from 'react';
import { Paragraph } from '@/shared/components/common/Paragraph';
import { adaptive, colors } from '@/shared/styles/colors';
import { SavingsChecklist, ChecklistItem } from '../SavingsChecklist';

interface WarningModalProps {
  stageName: string;
  headline: string;
  detail: string;
  checklist: { category: string; description: string }[];
  onClose: () => void;
}

export const WarningModal: React.FC<WarningModalProps> = ({
  stageName,
  headline,
  detail,
  checklist,
  onClose,
}) => {
  const [checklistItems, setChecklistItems] = useState<ChecklistItem[]>(() =>
    checklist.map((c, i) => ({
      id:          String(i),
      label:       c.category,
      description: c.description,
      isChecked:   false,
    }))
  );

  const handleToggle = (id: string) => {
    setChecklistItems(prev =>
      prev.map(item =>
        item.id === id ? { ...item, isChecked: !item.isChecked } : item
      )
    );
  };

  return (
    <>
      <div
        style={{
          position:        'fixed',
          inset:           0,
          backgroundColor: 'rgba(0,0,0,0.45)',
          zIndex:          50,
          backdropFilter:  'blur(2px)',
          WebkitBackdropFilter: 'blur(2px)',
          animation:       'lcwFadeIn 0.15s ease-out',
        }}
        onClick={onClose}
      />
      <div
        style={{
          position:  'fixed',
          inset:     0,
          zIndex:    51,
          display:   'flex',
          alignItems:'flex-end',
          justifyContent: 'center',
          pointerEvents:  'none',
        }}
      >
        <div
          style={{
            width:           '100%',
            maxWidth:        '480px',
            backgroundColor: '#fff',
            borderRadius:    '1.25rem 1.25rem 0 0',
            boxShadow:       '0 -0.25em 1.5em rgba(0,0,0,0.12)',
            padding:         '1.5rem 1.25rem 2rem',
            pointerEvents:   'auto',
            animation:       'lcwSlideUp 0.25s ease-out',
            maxHeight:       '80vh',
            overflowY:       'auto',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '1rem' }}>
            <div
              style={{
                width:           '2.5rem',
                height:          '0.25rem',
                borderRadius:    '9999px',
                backgroundColor: adaptive.grey300,
              }}
            />
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
            <span
              style={{
                fontSize:        '0.75rem',
                fontWeight:      700,
                color:           '#fff',
                backgroundColor: colors.blue500,
                borderRadius:    '0.375rem',
                padding:         '0.15rem 0.6rem',
              }}
            >
              {stageName}
            </span>
          </div>
          <Paragraph typography="t4" fontWeight="bold" color={adaptive.grey800} style={{ marginBottom: '0.5rem' }}>
            {headline}
          </Paragraph>
          <Paragraph typography="st6" color={adaptive.grey600} style={{ lineHeight: 1.6, marginBottom: '1.25rem' }}>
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
              marginTop:       '1.25rem',
              width:           '100%',
              padding:         '0.85rem',
              borderRadius:    '0.875rem',
              border:          'none',
              backgroundColor: adaptive.grey100,
              color:           adaptive.grey700,
              fontSize:        '0.9rem',
              fontWeight:      600,
              cursor:          'pointer',
            }}
          >
            닫기
          </button>
        </div>
      </div>
      <style>{`
        @keyframes lcwFadeIn { from { opacity: 0; } to { opacity: 1; } }
        @keyframes lcwSlideUp { from { transform: translateY(100%); } to { transform: translateY(0); } }
      `}</style>
    </>
  );
};
