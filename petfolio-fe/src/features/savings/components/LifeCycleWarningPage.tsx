import React from 'react';
import { Card } from '@/shared/components/common/Card';
import { Box } from '@/shared/components/common/Box';
import { Paragraph } from '@/shared/components/common/Paragraph';
import { PetSticker } from '@/shared/components/common/PetSticker';
import { adaptive, colors } from '@/shared/styles/colors';
import { useLifeCycleData } from './lifecycle/useLifeCycleData';
import { WarningModal } from './lifecycle/WarningModal';
import { PawPrintIcon } from './lifecycle/PawPrintIcon';
import { PART_POSITIONS } from './lifecycle/constants';

const LifeCycleWarningPage: React.FC = () => {
  const {
    pets,
    petsLoading,
    stickersLoading,
    selectedPetIndex,
    setSelectedPetIndex,
    lifeCycleData,
    lcLoading,
    selectedPartKey,
    setSelectedPartKey,
    stickerImageUrl,
    stages,
    visibleParts,
    selectedStage,
    currentPet,
  } = useLifeCycleData();

  return (
    <div
      style={{
        minHeight:       '100vh',
        backgroundColor: adaptive.grey100,
        padding:         '1rem',
        boxSizing:       'border-box',
      }}
    >
      <Card
        elevation="medium"
        htmlStyle={{
          maxWidth:  '480px',
          margin:    '0 auto',
          padding:   '1.5rem 1.25rem',
        }}
      >
        {/* ── Header ─────────────────────────────────────────────────────── */}
        <Box
          direction="row"
          alignItems="center"
          justifyContent="space-between"
          htmlStyle={{ marginBottom: '1.25rem' }}
        >
          <Box direction="column">
            <Paragraph typography="t3" fontWeight="bold" color={adaptive.grey800}>
              🐾 생애주기 건강 가이드
            </Paragraph>
            {currentPet && (
              <Paragraph typography="st6" color={adaptive.grey500} style={{ marginTop: '0.2rem' }}>
                {currentPet.name} · {currentPet.breed}
              </Paragraph>
            )}
          </Box>

          {/* Pet selector — if multiple pets */}
          {pets.length > 1 && (
            <select
              value={selectedPetIndex}
              onChange={e => setSelectedPetIndex(Number(e.target.value))}
              style={{
                fontSize:        '0.82rem',
                fontWeight:      600,
                color:           adaptive.grey700,
                backgroundColor: adaptive.grey100,
                border:          `1px solid ${adaptive.grey300}`,
                borderRadius:    '0.5rem',
                padding:         '0.3rem 0.5rem',
                cursor:          'pointer',
              }}
            >
              {pets.map((p, i) => (
                <option key={p.id} value={i}>{p.name}</option>
              ))}
            </select>
          )}
        </Box>

        {/* ── Current Stage Banner ────────────────────────────────────────── */}
        {lifeCycleData?.currentStageName && (
          <div
            style={{
              backgroundColor: colors.blue100,
              border:          `1px solid ${colors.blue500}`,
              borderRadius:    '0.75rem',
              padding:         '0.6rem 1rem',
              marginBottom:    '1.25rem',
              display:         'flex',
              alignItems:      'center',
              gap:             '0.5rem',
            }}
          >
            <span style={{ fontSize: '1rem' }}>🌱</span>
            <Paragraph typography="st6" fontWeight="semibold" color={colors.blue600}>
              현재 생애 단계:{' '}
              <span style={{ fontWeight: 700 }}>{lifeCycleData.currentStageName}</span>
            </Paragraph>
          </div>
        )}

        {/* ── Pet Sticker & Paw Overlays ──────────────────────────────────── */}
        <Box direction="column" alignItems="center" htmlStyle={{ marginBottom: '1.5rem', position: 'relative' }}>
          <Paragraph typography="st6" fontWeight="semibold" color={adaptive.grey600} style={{ marginBottom: '0.75rem', textAlign: 'center' }}>
            발자국을 선택하여 건강 정보를 확인하세요
          </Paragraph>

          <div style={{ position: 'relative', display: 'inline-block' }}>
            {(petsLoading || stickersLoading) ? (
              <div
                style={{
                  width:           '12rem',
                  height:          '12rem',
                  borderRadius:    '50%',
                  backgroundColor: adaptive.grey200,
                  display:         'flex',
                  alignItems:      'center',
                  justifyContent:  'center',
                }}
              >
                <Paragraph typography="st6" color={adaptive.grey400}>로딩 중…</Paragraph>
              </div>
            ) : (
              <PetSticker
                imageUrl={stickerImageUrl}
                type="default"
                size="hero"
                alt={currentPet?.name ?? '반려동물'}
              />
            )}

            {/* Overlaid Paw Prints */}
            {!lcLoading && visibleParts.map(part => {
              const pos = PART_POSITIONS[part.key];
              if (!pos) return null;

              const isSelected = selectedPartKey === part.key;

              return (
                <button
                  key={part.key}
                  type="button"
                  onClick={() => setSelectedPartKey(part.key)}
                  style={{
                    position: 'absolute',
                    top: pos.top,
                    left: pos.left,
                    transform: 'translate(-50%, -50%)',
                    background: 'none',
                    border: 'none',
                    padding: 0,
                    cursor: 'pointer',
                    filter: isSelected ? 'drop-shadow(0 0 8px rgba(240, 68, 82, 0.6))' : 'drop-shadow(0 2px 4px rgba(0,0,0,0.4))',
                    opacity: isSelected ? 1 : 0.8,
                    transition: 'transform 0.2s, filter 0.2s, opacity 0.2s',
                    zIndex: 10,
                  }}
                  onMouseEnter={e => {
                    (e.currentTarget as HTMLButtonElement).style.transform = 'translate(-50%, -50%) scale(1.15)';
                  }}
                  onMouseLeave={e => {
                    (e.currentTarget as HTMLButtonElement).style.transform = 'translate(-50%, -50%) scale(1)';
                  }}
                  aria-label={`${part.label} 정보 보기`}
                >
                  <PawPrintIcon />
                </button>
              );
            })}
            
            {lcLoading && (
              <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                 <Paragraph typography="st6" color={colors.white} style={{ background: 'rgba(0,0,0,0.5)', padding: '0.5rem', borderRadius: '0.5rem' }}>분석 중…</Paragraph>
              </div>
            )}
          </div>
        </Box>

        {/* ── Stage Summary ───────────────────────────────────────────────── */}
        {lifeCycleData && stages.length > 0 && (
          <Box
            direction="column"
            htmlStyle={{
              marginTop:       '0.75rem',
              padding:         '1rem',
              backgroundColor: adaptive.grey50,
              borderRadius:    '0.875rem',
              border:          `1px solid ${adaptive.grey200}`,
            }}
          >
            <Paragraph typography="st6" fontWeight="semibold" color={adaptive.grey700} style={{ marginBottom: '0.4rem' }}>
              📋 현재 단계 요약
            </Paragraph>
            <Paragraph typography="st6" color={adaptive.grey600} style={{ lineHeight: 1.6 }}>
              {stages.find(s => s.stageName === lifeCycleData.currentStageName)?.stageSummary ?? stages[0]?.stageSummary ?? '데이터 없음'}
            </Paragraph>
          </Box>
        )}
      </Card>

      {/* ── Modal ──────────────────────────────────────────────────────────── */}
      {selectedPartKey && selectedStage && (
        <WarningModal
          stageName={selectedStage.stageName}
          headline={selectedStage.petMessage.headline}
          detail={selectedStage.petMessage.detail}
          checklist={selectedStage.checklist}
          onClose={() => setSelectedPartKey(null)}
        />
      )}
    </div>
  );
};

export default LifeCycleWarningPage;
