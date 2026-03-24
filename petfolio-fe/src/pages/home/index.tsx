import React, { useState, useRef } from 'react';
import { useRouter } from 'next/router';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { useUser } from '@/features/user/context/UserContext';

import catPlanet from '@/shared/components/ui/home/cat_planet.png';
import catAstronaut from '@/shared/components/ui/home/cute-cat-astronaut-riding-fish-rocket-cartoon-vector-icon-illustration-animal-science-isolated-flat.png';
import spaceDog from '@/shared/components/ui/home/spacedog.png';
import dogFood from '@/shared/components/ui/home/dog_food.png';
import catReport from '@/shared/components/ui/home/cat_report.png';

const PLANETS = [
  { img: spaceDog,     label: '건강',     path: '/health',    size: 140 },
  { img: catPlanet,    label: '대시보드', path: '/dashboard', size: 120 },
  { img: catAstronaut, label: '가계부',   path: '/ledger',    size: 115 },
  { img: dogFood,      label: '소모품',   path: '/supplies',  size: 105 },
  { img: catReport,    label: '리포트',   path: '/report',    size: 100 },
];

// 흩어질 위치 (px offset from center) — 화면 안에 들어오도록 수정
const SCATTERED_POS = [
  { x: 0,    y: -120 },   // 건강 - 상단 중앙
  { x: 130,  y: -30 },    // 대시보드 - 우측
  { x: -130, y: -10 },    // 가계부 - 좌측
  { x: 100,  y: 120 },    // 소모품 - 우하단
  { x: -90,  y: 140 },    // 리포트 - 좌하단
];

export default function HomePage() {
  const router = useRouter();
  const { user } = useUser();
  const [scattered, setScattered] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const handleInteraction = () => {
    if (!scattered) setScattered(true);
  };

  return (
    <div className="max-w-[500px] mx-auto" style={{ height: 'calc(100vh - 120px)', overflow: 'hidden' }}>
      <div
        ref={containerRef}
        style={{
          position: 'relative',
          width: '100%',
          height: '100%',
          touchAction: 'none',
        }}
        onMouseDown={handleInteraction}
        onTouchStart={handleInteraction}
      >
        {/* 배경 별 */}
        {Array.from({ length: 12 }).map((_, i) => (
          <div
            key={`s-${i}`}
            style={{
              position: 'absolute',
              width: 2 + (i % 3) * 2,
              height: 2 + (i % 3) * 2,
              borderRadius: '50%',
              background: 'var(--color-pet-text-muted, #ccc)',
              opacity: 0.2,
              top: `${10 + (i * 37) % 80}%`,
              left: `${5 + (i * 53) % 90}%`,
            }}
          />
        ))}

        {/* 안내 텍스트 */}
        <motion.div
          initial={{ opacity: 1 }}
          animate={{ opacity: scattered ? 0 : 1 }}
          transition={{ duration: 0.3 }}
          style={{
            position: 'absolute',
            bottom: 40,
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 50,
            pointerEvents: 'none',
            whiteSpace: 'nowrap',
          }}
        >
          <span
            className="text-[0.8rem] font-semibold"
            style={{ color: 'var(--color-pet-text-muted, #aaa)' }}
          >
            터치하여 탐험하기 🚀
          </span>
        </motion.div>

        {/* 행성들 */}
        {PLANETS.map((planet, idx) => {
          const target = SCATTERED_POS[idx];

          return (
            <motion.div
              key={planet.label}
              className="cursor-pointer"
              animate={{
                x: scattered ? target.x : 0,
                y: scattered
                  ? target.y + Math.sin(Date.now() / 1000) * 0 // 초기 위치
                  : 0,
                scale: scattered ? 1 : (idx === 0 ? 1 : 0.5),
                opacity: scattered ? 1 : (idx === 0 ? 1 : 0.2),
              }}
              transition={{
                type: 'spring',
                stiffness: 100,
                damping: 15,
                delay: scattered ? idx * 0.06 : 0,
              }}
              drag
              dragConstraints={containerRef}
              dragElastic={0.15}
              whileDrag={{ scale: 1.12, zIndex: 100 }}
              whileHover={{ scale: 1.06 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => {
                if (scattered) router.push(planet.path);
              }}
              style={{
                position: 'absolute',
                left: '50%',
                top: '45%',
                marginLeft: -planet.size / 2,
                marginTop: -planet.size / 2,
                zIndex: PLANETS.length - idx,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                width: planet.size,
              }}
            >
              <Image
                src={planet.img}
                alt={planet.label}
                width={planet.size}
                height={planet.size}
                className="object-contain drop-shadow-lg pointer-events-none"
                draggable={false}
              />
              <motion.span
                className="text-[0.78rem] font-bold"
                style={{ color: 'var(--color-pet-text)', marginTop: 2 }}
                initial={{ opacity: 0 }}
                animate={{ opacity: scattered ? 1 : (idx === 0 ? 0.6 : 0) }}
                transition={{ delay: scattered ? 0.2 + idx * 0.06 : 0 }}
              >
                {planet.label}
              </motion.span>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
