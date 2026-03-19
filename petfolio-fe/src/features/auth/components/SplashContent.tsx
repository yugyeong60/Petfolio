import React from 'react';
import Lottie from 'lottie-react';
import loadingAnimation from '@/shared/components/lottle/Animation - 1713176146899.json';

/**
 * SplashContent — 연한 갈색 스플래시 + Lottie 로딩
 */
export const SplashContent: React.FC = () => (
  <div className="flex flex-col items-center gap-4 animate-[fadeIn_0.8s_ease-out]">
    {/* Lottie 로딩 애니메이션 */}
    <Lottie animationData={loadingAnimation} loop autoplay renderer={"canvas" as any}
      style={{ width: 120, height: 120 }} />

    {/* 타이틀 */}
    <div className="text-center">
      <h1 className="text-[2.4em] font-extrabold m-0 tracking-tight text-[#3a2e22]">
        Petfolio
      </h1>
      <p className="text-[0.85em] text-[#a08c78] mt-1.5 tracking-[0.08em]">
        반려동물 가계부
      </p>
    </div>
  </div>
);

export default SplashContent;
