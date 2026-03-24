import React, { useState } from 'react';
import Lottie from 'lottie-react';
import astronautData from '@/shared/components/lottle/Nice astronaut flies with rocket.json';
import { GROUP_LABELS, type AstronautGroup } from '@/shared/utils/lottieGroupUtils';

interface InteractiveLottieProps {
  onGroupClick?: (group: AstronautGroup, label: string) => void;
  size?: number;
}

/**
 * 히트박스(Hitbox) 오버레이 방식
 * 전체 애니메이션을 하나로 렌더링하고, 각 영역 위에 투명 클릭 영역 배치
 */

interface HitboxArea {
  group: AstronautGroup;
  top: string;
  left: string;
  width: string;
  height: string;
  borderRadius?: string;
}

// 이미지 기준 각 요소의 대략적 위치 (% 기반)
const HITBOXES: HitboxArea[] = [
  // 별 (왼쪽 노란 별)
  { group: 'stars', top: '35%', left: '8%', width: '20%', height: '18%', borderRadius: '50%' },
  // 행성 (오른쪽 토성)
  { group: 'planet', top: '35%', left: '68%', width: '22%', height: '18%', borderRadius: '50%' },
  // 우주인 (중앙 상단)
  { group: 'astronaut', top: '5%', left: '25%', width: '48%', height: '55%', borderRadius: '12%' },
  // 로켓 + 연기 (중앙 하단)
  { group: 'rocketSmoke', top: '50%', left: '15%', width: '68%', height: '45%', borderRadius: '12%' },
  // 배경 (하늘색 원)
  { group: 'background', top: '12%', left: '15%', width: '68%', height: '60%', borderRadius: '50%' },
];

export const InteractiveLottie = ({ onGroupClick, size = 400 }: InteractiveLottieProps) => {
  const [hoveredGroup, setHoveredGroup] = useState<AstronautGroup | null>(null);

  // 배경은 z가 가장 낮고, 우주인/별/행성이 위에
  const renderOrder: AstronautGroup[] = ['background', 'rocketSmoke', 'astronaut', 'stars', 'planet'];

  return (
    <div style={{ position: 'relative', width: size, height: size }}>
      {/* 전체 애니메이션 */}
      <Lottie
        animationData={astronautData}
        loop
        autoplay
        style={{ width: '100%', height: '100%' }}
      />

      {/* 히트박스 오버레이 */}
      {renderOrder.map((group, idx) => {
        const box = HITBOXES.find(h => h.group === group)!;
        const isHovered = hoveredGroup === group;

        return (
          <div
            key={group}
            onClick={(e) => {
              e.stopPropagation();
              onGroupClick?.(group, GROUP_LABELS[group]);
            }}
            onMouseEnter={() => setHoveredGroup(group)}
            onMouseLeave={() => setHoveredGroup(null)}
            style={{
              position: 'absolute',
              top: box.top,
              left: box.left,
              width: box.width,
              height: box.height,
              borderRadius: box.borderRadius || '8px',
              zIndex: idx + 1,
              cursor: 'pointer',
              transition: 'all 0.25s ease',
              background: isHovered ? 'rgba(100, 160, 255, 0.15)' : 'transparent',
              border: isHovered ? '2px solid rgba(100, 160, 255, 0.5)' : '2px solid transparent',
              boxShadow: isHovered ? '0 0 16px rgba(100, 160, 255, 0.3)' : 'none',
            }}
            title={GROUP_LABELS[group]}
          />
        );
      })}

      {/* 호버 라벨 */}
      {hoveredGroup && (
        <div
          style={{
            position: 'absolute',
            bottom: -4,
            left: '50%',
            transform: 'translateX(-50%)',
            background: 'rgba(0,0,0,0.75)',
            color: '#fff',
            padding: '5px 16px',
            borderRadius: 16,
            fontSize: '0.82rem',
            fontWeight: 600,
            zIndex: 100,
            pointerEvents: 'none',
            whiteSpace: 'nowrap',
            backdropFilter: 'blur(4px)',
          }}
        >
          {GROUP_LABELS[hoveredGroup]}
        </div>
      )}
    </div>
  );
};

export default InteractiveLottie;
