import { useState, useEffect } from 'react';
import { getProfile, type MemberProfile } from '@/features/user';
import {
  ProfileHeader,
  TabNavigation,
  AccountTab,
  PetManagementTab,
  GroupManagementTab,
  type Tab,
} from '@/features/mypage';

// ==========================================
// MyPage — 계정/반려동물/그룹 관리 탭 화면
// ==========================================

export default function MyPagePage() {
  const [activeTab, setActiveTab] = useState<Tab>('account');
  const [profile, setProfile] = useState<MemberProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await getProfile();
        setProfile(res.data);
      } catch (err) {
        console.error('[마이페이지 프로필 로드 실패]', err);
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, []);

  return (
    <div
      className="max-w-[500px] mx-auto min-h-screen"
      style={{ background: 'var(--color-pet-bg, #faf9f7)', paddingBottom: '32px' }}
    >
      {/* ─── 1. 프로필 헤더 ─── */}
      <ProfileHeader profile={profile} loading={loading} />

      {/* ─── 2. 탭 네비게이션 ─── */}
      <TabNavigation activeTab={activeTab} setActiveTab={setActiveTab} />

      {/* ─── 3. 탭 콘텐츠 ─── */}
      <div className="mx-4 mt-4">
        {activeTab === 'account' && <AccountTab />}
        {activeTab === 'pet' && <PetManagementTab />}
        {activeTab === 'group' && <GroupManagementTab />}
      </div>
    </div>
  );
}

