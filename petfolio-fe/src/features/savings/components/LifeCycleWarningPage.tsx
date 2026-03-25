import React from 'react';
import { Box } from '@/shared/components/common/Box';
import { Paragraph } from '@/shared/components/common/Paragraph';
import { adaptive, colors } from '@/shared/styles/colors';
import { useLifeCycleData } from './lifecycle/useLifeCycleData';
import { LifeCycleChecklistView } from './lifecycle/LifeCycleChecklistView';
import { Activity } from '@/shared/components/ui/icon';
import type { PetItem } from '@/features/group/types/pet';
import { Badge } from '@/shared/components/common/Badge';

// Import Lottie 
import Lottie from 'lottie-react';
import happyDogAnimation from '@/shared/components/lottle/Happy Dog.json';
import blinkingKittyAnimation from '@/shared/components/lottle/Blinking Kitty.json';

const LifeCycleWarningPage: React.FC = () => {
  const {
    pets,
    selectedPetIndex,
    setSelectedPetIndex,
    lifeCycleData,
    lcLoading,
    selectedStageIndex,
    setSelectedStageIndex,
    stickerImageUrl,
    stages,
    selectedStage,
    currentPet,
  } = useLifeCycleData();

  const currentPetTyped = currentPet as PetItem | undefined;

  return (
    <div
      style={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #F8FAFC 0%, #F1F5F9 100%)',
        padding: '1rem',
        boxSizing: 'border-box',
        paddingBottom: '8rem',
      }}
    >
      {/* ── Top Pet Selector (Instagram Story Style) ────────────── */}
      {pets.length > 1 && (
        <div style={{ display: 'flex', gap: '1rem', overflowX: 'auto', padding: '0.5rem 0.25rem 1.25rem 0.25rem', scrollbarWidth: 'none', WebkitOverflowScrolling: 'touch' }}>
          {pets.map((p, idx) => {
            const isSelected = selectedPetIndex === idx;
            return (
              <div 
                key={p.id} 
                onClick={() => setSelectedPetIndex(idx)}
                style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.4rem', cursor: 'pointer', flexShrink: 0, opacity: isSelected ? 1 : 0.6, transition: 'opacity 0.2s' }}
              >
                <div style={{ 
                  width: '60px', height: '60px', borderRadius: '50%', padding: '3px',
                  background: isSelected ? 'linear-gradient(45deg, #8FBC8F, #3cb371)' : 'transparent',
                  transition: 'all 0.2s ease',
                }}>
                  <div style={{ 
                    width: '100%', height: '100%', borderRadius: '50%', backgroundColor: p.species === 'DOG' ? 'rgba(194,149,106,0.15)' : 'rgba(106,149,194,0.15)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', border: '2px solid white'
                  }}>
                    {p.imageUrl ? (
                      <img src={p.imageUrl} alt={p.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    ) : (
                      <Lottie animationData={p.species === 'DOG' ? happyDogAnimation : blinkingKittyAnimation} loop autoplay style={{ width: 44, height: 44 }} />
                    )}
                  </div>
                </div>
                <span style={{ fontSize: '0.8rem', fontWeight: isSelected ? 700 : 500, color: isSelected ? adaptive.grey900 : adaptive.grey500 }}>
                  {p.name.length > 4 ? p.name.substring(0, 4) + '..' : p.name}
                </span>
              </div>
            );
          })}
        </div>
      )}

      {/* ── Header Area ─────────────────────────────────────────── */}
      <Box
        direction="row"
        alignItems="center"
        justifyContent="space-between"
        htmlStyle={{ marginBottom: '1.25rem', padding: '0 0.25rem' }}
      >
        <Box direction="row" alignItems="center" gap="small">
          {/* Lottie Avatar */}
          <div className="w-[44px] h-[44px] rounded-full flex items-center justify-center overflow-hidden flex-shrink-0 shadow-sm"
               style={{ background: currentPetTyped?.species === 'DOG' ? 'rgba(194, 149, 106, 0.15)' : 'rgba(106, 149, 194, 0.15)' }}>
            <Lottie 
              animationData={currentPetTyped?.species === 'DOG' ? happyDogAnimation : blinkingKittyAnimation}
              loop 
              autoplay 
              style={{ width: 44, height: 44 }} 
            />
          </div>
          <Box direction="column">
            <Paragraph typography="t4" fontWeight="bold" color={adaptive.grey900}>
              {currentPetTyped?.name ? `${currentPetTyped.name}의 건강지도` : '연령별 건강 지도'}
            </Paragraph>
            <Paragraph typography="st7" color={adaptive.grey500}>
              성장 단계별 맞춤 가이드
            </Paragraph>
          </Box>
        </Box>

        {/* Current Age Badge */}
        {lifeCycleData?.currentStageName && (
          <Badge 
            size="small" 
            color="green" 
            variant="fill" 
            className="!bg-[#8FBC8F] !text-white !rounded-full px-3 py-1.5 font-bold shadow-md"
          >
            현재 나이: {lifeCycleData.currentStageName.split(' ')[0]}
          </Badge>
        )}
      </Box>

      {/* Pet Selector Dropdown removed and placed as avatars at the top */}

      {/* ── Stages Tab Bar ─────────────────────────────────────── */}
      {!lcLoading && stages.length > 0 && (
        <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem', overflowX: 'auto', padding: '0 0.25rem', paddingBottom: '0.5rem', scrollbarWidth: 'none', WebkitOverflowScrolling: 'touch' }}>
          {stages.map((stage, idx) => {
            const isSelected = selectedStageIndex === idx;
            const cleanName = stage.stageName.split(' ')[0];

            return (
              <button
                key={stage.stageName}
                onClick={() => setSelectedStageIndex(idx)}
                style={{
                  flex: '1 0 auto',
                  minWidth: '70px',
                  padding: '0.65rem 1rem',
                  borderRadius: '1rem',
                  border: `1.5px solid ${isSelected ? '#8FBC8F' : 'transparent'}`,
                  background: isSelected ? '#8FBC8F' : 'rgba(255, 255, 255, 0.6)',
                  backdropFilter: isSelected ? 'none' : 'blur(4px)',
                  color: isSelected ? colors.white : adaptive.grey600,
                  fontSize: '0.9rem',
                  fontWeight: isSelected ? 800 : 600,
                  cursor: 'pointer',
                  transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                  boxShadow: isSelected ? '0 8px 16px rgba(143, 188, 143, 0.3)' : '0 2px 4px rgba(0,0,0,0.02)',
                  whiteSpace: 'nowrap',
                  textAlign: 'center',
                  transform: isSelected ? 'translateY(-2px)' : 'translateY(0)',
                }}
              >
                {cleanName}
              </button>
            );
          })}
        </div>
      )}

      {/* ── Checklist Area ─────────────────────────────────────── */}
      {lcLoading ? (
        <Box padding="xlarge" alignItems="center" justifyContent="center">
          <Paragraph typography="st6" color={adaptive.grey500}>데이터를 불러오는 중입니다...</Paragraph>
        </Box>
      ) : selectedStage && currentPetTyped ? (
          <div style={{ animation: 'fadeInTab 0.4s cubic-bezier(0.16, 1, 0.3, 1)' }}>
            <style>{`
              @keyframes fadeInTab {
                from { opacity: 0; transform: translateY(10px) scale(0.98); }
                to { opacity: 1; transform: translateY(0) scale(1); }
              }
            `}</style>
            
            <Box direction="column" gap="medium">
              {/* Stage Guide Box (Glassmorphism) */}
              <Box
                direction="row"
                gap="small"
                padding="medium"
                htmlStyle={{
                  background: 'rgba(255, 255, 255, 0.7)',
                  backdropFilter: 'blur(12px)',
                  border: '1px solid rgba(255, 255, 255, 0.8)',
                  borderRadius: '1.25rem',
                  marginBottom: '0.5rem',
                  boxShadow: '0 8px 32px rgba(0,0,0,0.04)',
                  alignItems: 'flex-start'
                }}
              >
                <div style={{ marginTop: '0.1rem', background: '#ecfdf5', padding: '0.4rem', borderRadius: '50%' }}>
                  <Activity size="small" color="#10b981" />
                </div>
                <Paragraph typography="st6" color={adaptive.grey800} style={{ lineHeight: 1.6, fontWeight: 600 }}>
                  {selectedStage.petMessage?.detail || selectedStage.stageSummary}
                </Paragraph>
              </Box>

              <LifeCycleChecklistView
                key={`${currentPetTyped.id}-${selectedStageIndex}`} 
                title="건강 관리 체크리스트"
                stageName={selectedStage.stageName.split(' ')[0]} 
                checklist={selectedStage.checklist}
                petId={currentPetTyped.id}
                stickerImageUrl={stickerImageUrl}
              />
            </Box>
          </div>
      ) : (
        <Box padding="xlarge" alignItems="center" justifyContent="center" htmlStyle={{ marginTop: '2rem' }}>
          <div style={{ fontSize: '3rem', marginBottom: '1rem', opacity: 0.8 }}>🏥</div>
          <Paragraph typography="t5" fontWeight="bold" color={adaptive.grey800} textAlign="center" style={{ marginBottom: '0.5rem' }}>
            건강 관리 데이터를 불러올 수 없어요
          </Paragraph>
          <Paragraph typography="st6" color={adaptive.grey500} textAlign="center">
            해당 품종({currentPetTyped?.breed || '알 수 없음'})과 나이에 맞는<br/>생애주기 정보가 아직 준비되지 않았거나<br/>서버 연결 문제가 발생했습니다.
          </Paragraph>
        </Box>
      )}
    </div>
  );
};

export default LifeCycleWarningPage;
