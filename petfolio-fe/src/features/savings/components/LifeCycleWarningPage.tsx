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
import { Activity, Mic } from '@/shared/components/ui/icon';
import type { PetItem } from '@/features/group/types/pet';
import Lottie from 'lottie-react';
import happyDogAnimation from '@/shared/components/lottle/Happy Dog.json';
import blinkingKittyAnimation from '@/shared/components/lottle/Blinking Kitty.json';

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

  const stageSummary = lifeCycleData
    ? (stages.find(s => s.stageName === lifeCycleData.currentStageName)?.stageSummary ?? stages[0]?.stageSummary)
    : null;

  const currentPetTyped = currentPet as PetItem | undefined;

  return (
    <div
      style={{
        minHeight:       '100vh',
        background:      adaptive.grey100,
        padding:         '1rem',
        boxSizing:       'border-box',
      }}
    >
      {/* Keyframe styles */}
      <style>{`
        @keyframes lcPulse {
          0%, 100% { transform: translate(-50%, -50%) scale(1);    opacity: 0.85; filter: drop-shadow(0 2px 4px rgba(0,0,0,0.4)); }
          50%       { transform: translate(-50%, -50%) scale(1.12); opacity: 1;    filter: drop-shadow(0 4px 8px rgba(0,0,0,0.5)); }
        }
        @keyframes lcSelectedPulse {
          0%, 100% { transform: translate(-50%, -50%) scale(1);    filter: drop-shadow(0 0 8px ${colors.red500}80); }
          50%       { transform: translate(-50%, -50%) scale(1.08); filter: drop-shadow(0 0 16px ${colors.red500}FF); }
        }
        @keyframes lcFloat {
          0%, 100% { transform: translateY(0px); }
          50%       { transform: translateY(-6px); }
        }
        @keyframes lcGlow {
          0%, 100% { opacity: 0.6; }
          50%       { opacity: 1;   }
        }
      `}</style>

      <Card
        elevation="high"
        htmlStyle={{
          maxWidth:     '480px',
          margin:       '0 auto',
          padding:      '1.5rem 1.25rem 2rem',
          borderRadius: '1.5rem',
          background:   'rgba(255,255,255,0.92)',
          backdropFilter: 'blur(12px)',
        }}
      >
        {/* ── Header ─────────────────────────────────────────── */}
        <Box
          direction="row"
          alignItems="center"
          justifyContent="space-between"
          htmlStyle={{ marginBottom: '1rem' }}
        >
          <Box direction="column">
            <Box direction="row" alignItems="center" gap="xsmall">
              <div className="w-[44px] h-[44px] rounded-full flex items-center justify-center overflow-hidden flex-shrink-0"
                   style={{ background: currentPetTyped?.species === 'DOG' ? 'rgba(194, 149, 106, 0.15)' : 'rgba(106, 149, 194, 0.15)' }}>
                <Lottie 
                  animationData={currentPetTyped?.species === 'DOG' ? happyDogAnimation : blinkingKittyAnimation}
                  loop 
                  autoplay 
                  style={{ width: 40, height: 40 }} 
                />
              </div>
              <Paragraph typography="t3" fontWeight="bold" color={adaptive.grey800}>
                생애주기 건강 가이드
              </Paragraph>
            </Box>
            {currentPetTyped && (
              <Paragraph typography="st6" color={adaptive.grey500} style={{ marginTop: '0.2rem' }}>
                {currentPetTyped.name} · {currentPetTyped.breed}
              </Paragraph>
            )}
          </Box>

          {pets.length > 1 && (
            <select
              value={selectedPetIndex}
              onChange={e => setSelectedPetIndex(Number(e.target.value))}
              style={{
                fontSize:        '0.82rem',
                fontWeight:      600,
                color:           adaptive.grey700,
                backgroundColor: adaptive.grey50,
                border:          `1px solid ${adaptive.grey300}`,
                borderRadius:    '0.625rem',
                padding:         '0.3rem 0.6rem',
                cursor:          'pointer',
              }}
            >
              {pets.map((p, i) => (
                <option key={p.id} value={i}>{p.name}</option>
              ))}
            </select>
          )}
        </Box>

        {/* ── Current Stage Badge ──────────────────────────────── */}
        {lifeCycleData?.currentStageName && (
          <div
            style={{
              background:    colors.blue100,
              border:        `1.5px solid ${colors.blue500}`,
              borderRadius:  '0.875rem',
              padding:       '0.6rem 1rem',
              marginBottom:  '1.25rem',
              display:       'flex',
              alignItems:    'center',
              gap:           '0.5rem',
              boxShadow:     `0 4px 12px ${colors.blue100}`,
            }}
          >
            <Activity size="small" color={colors.blue600} />
            <Paragraph typography="st6" fontWeight="semibold" style={{ color: colors.blue600 }}>
              현재 생애 단계:{' '}
              <span style={{ fontWeight: 700 }}>{lifeCycleData.currentStageName}</span>
            </Paragraph>
          </div>
        )}

        {/* ── Pet Sticker + Glow Pedestal ─────────────────────── */}
        <Box direction="column" alignItems="center" htmlStyle={{ marginBottom: '1.25rem', position: 'relative' }}>
          <Paragraph typography="st6" fontWeight="semibold" color={adaptive.grey500} style={{ marginBottom: '0.75rem', textAlign: 'center' }}>
            발자국을 눌러 건강 정보를 확인하세요 ✨
          </Paragraph>

          <div style={{ position: 'relative', display: 'inline-block' }}>

            {/* Glowing pedestal */}
            <div
              style={{
                position:     'absolute',
                bottom:       '-12px',
                left:         '50%',
                transform:    'translateX(-50%)',
                width:        '75%',
                height:       '40px',
                background:   `radial-gradient(ellipse, ${colors.blue500}40 0%, transparent 75%)`,
                filter:       'blur(6px)',
                borderRadius: '50%',
                animation:    'lcGlow 2.5s ease-in-out infinite',
                zIndex:       0,
              }}
            />

            {/* Pet sticker — floats gently */}
            <div style={{ animation: 'lcFloat 4s ease-in-out infinite', position: 'relative', zIndex: 1 }}>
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
            </div>

            {/* Paw Overlays */}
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
                    position:  'absolute',
                    top:       pos.top,
                    left:      pos.left,
                    transform: 'translate(-50%, -50%)',
                    background:'none',
                    border:    'none',
                    padding:   0,
                    cursor:    'pointer',
                    zIndex:    10,
                    animation: isSelected
                      ? 'lcSelectedPulse 1.5s ease-in-out infinite'
                      : 'lcPulse 2.2s ease-in-out infinite',
                  }}
                  aria-label={`${part.label} 정보 보기`}
                >
                  <PawPrintIcon />
                </button>
              );
            })}

            {lcLoading && (
              <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 15 }}>
                <Paragraph typography="st6" color={colors.white} style={{ background: adaptive.grey800, padding: '0.5rem 0.875rem', borderRadius: '0.625rem', backdropFilter: 'blur(4px)' }}>
                  분석 중…
                </Paragraph>
              </div>
            )}
          </div>
        </Box>

        {/* ── Speech Bubble Summary ────────────────────────────── */}
        {stageSummary && (
          <div style={{ position: 'relative', marginTop: '0.5rem' }}>
            {/* Bubble tail */}
            <div style={{
              position:    'absolute',
              top:         '-10px',
              left:        '50%',
              transform:   'translateX(-50%)',
              width:       0,
              height:      0,
              borderLeft:  '10px solid transparent',
              borderRight: '10px solid transparent',
              borderBottom:`10px solid ${colors.white}`,
            }} />
            <div
              style={{
                background:   colors.white,
                border:       `1.5px solid ${adaptive.grey200}`,
                boxShadow:    '0 4px 12px rgba(0,0,0,0.05)',
                borderRadius: '1rem',
                padding:      '0.875rem 1.125rem',
              }}
            >
              <Box direction="row" alignItems="center" gap="xsmall" htmlStyle={{ marginBottom: '0.25rem' }}>
                <Mic size="small" color={adaptive.grey600} />
                <Paragraph typography="st6" fontWeight="semibold" color={adaptive.grey800}>
                  {currentPet?.name ?? '우리 아이'}가 말해요
                </Paragraph>
              </Box>
              <Paragraph typography="st6" color={adaptive.grey600} style={{ lineHeight: 1.65 }}>
                {stageSummary}
              </Paragraph>
            </div>
          </div>
        )}
      </Card>

      {/* ── Modal ────────────────────────────────────────────── */}
      {selectedPartKey && selectedStage && currentPet && (
        <WarningModal
          stageName={selectedStage.stageName}
          headline={selectedStage.petMessage.headline}
          detail={selectedStage.petMessage.detail}
          checklist={selectedStage.checklist}
          onClose={() => setSelectedPartKey(null)}
          petId={currentPet.id}
          partKey={selectedPartKey}
        />
      )}
    </div>
  );
};

export default LifeCycleWarningPage;
