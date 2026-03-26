import { PetManagementTab } from '@/features/mypage';

export default function HealthPage() {
  return (
    <div className="pt-4 px-4 pb-24 max-w-[500px] mx-auto min-h-screen" style={{ background: 'var(--color-pet-bg, #faf9f7)' }}>
      <PetManagementTab />
    </div>
  );
}
