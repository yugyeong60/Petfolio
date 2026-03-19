import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';

export type SplashPhase = 'loading' | 'needsLogin' | 'ready';

/**
 * 스플래시 화면에서 사용하는 프리페칭 훅
 *
 * - phase='loading': 토큰 확인 + API 호출 중
 * - phase='needsLogin': 토큰 없음 → 커버 플립 후 로그인 폼 표시
 * - phase='ready': 모든 준비 완료 → 메인 화면 이동
 */
export const usePrefetch = () => {
  const router = useRouter();
  const [status, setStatus] = useState('');
  const [phase, setPhase] = useState<SplashPhase>('loading');

  useEffect(() => {
    const run = async () => {
      setStatus('인증 확인 중...');
      await wait(600);

      const token = localStorage.getItem('accessToken');

      if (!token) {
        setStatus('로그인이 필요합니다');
        await wait(800);
        setPhase('needsLogin');
        router.replace('/login');
        return;
      }

      // Critical API 호출
      setStatus('데이터 로딩 중...');
      // TODO: 실제 API 프리페칭

      setStatus('준비 완료!');
      setPhase('ready');
      await wait(500);
      router.replace('/ledger');
    };

    run();
  }, [router]);

  return { status, phase };
};

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
