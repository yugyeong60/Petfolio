import React from 'react';
import { useRouter } from 'next/router';
import { PetRegisterWizard } from '@/features/pet/components/PetRegisterWizard';

export default function OnboardingStep2() {
  const router = useRouter();
  const inviteCode = (router.query.inviteCode as string) || '';
  const fromMyPage = router.query.from === 'mypage';

  return (
    <PetRegisterWizard
      inviteCode={inviteCode}
      onComplete={() => router.replace(fromMyPage ? '/mypage' : '/home')}
    />
  );
}
