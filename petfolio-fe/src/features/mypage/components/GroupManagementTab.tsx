'use client';

import React, { useState, useEffect, useCallback } from 'react';
import BottomSheet from '@/shared/components/common/BottomSheet';
import { Card } from '@/shared/components/common/Card';
import { ListRow } from '@/shared/components/common/ListRow';
import { getInviteCode, refreshInviteCode, getGroupMembers, kickMember, leaveGroup } from '@/features/group/api/group';
import { getProfile } from '@/features/user/api/getProfile';
import type { GroupMember } from '@/features/group/types/group';
import { InviteCodeSection } from './group/InviteCodeSection';
import { MemberListSection } from './group/MemberListSection';
import { LeaveGroupSection } from './group/LeaveGroupSection';

export function GroupManagementTab() {
  const [inviteCode, setInviteCode] = useState('');
  const [members, setMembers] = useState<GroupMember[]>([]);
  const [myRole, setMyRole] = useState('');
  const [groupName, setGroupName] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [leaveSheetOpen, setLeaveSheetOpen] = useState(false);
  const [kickTarget, setKickTarget] = useState<GroupMember | null>(null);

  const isHost = myRole === 'HOST';

  // ── 데이터 로딩 ──
  const loadData = useCallback(async () => {
    try {
      // 1. 프로필 정보를 먼저 가져와 그룹 가입 여부를 확인합니다.
      const profileRes = await getProfile();
      const profile = profileRes.data;
      
      setMyRole(profile?.role ?? '');
      setGroupName(profile?.groupName ?? '');

      // 2. 그룹에 소속되어 있다고 판단되는 경우에만 상세 정보를 가져옵니다. (403 방지)
      if (profile?.groupName && profile.groupName !== 'null' && profile.groupName !== 'undefined') {
        const results = await Promise.allSettled([
          getGroupMembers(),
          getInviteCode(),
        ]);

        const [membersRes, inviteRes] = results;

        if (membersRes.status === 'fulfilled') {
          setMembers(membersRes.value.data?.members ?? []);
        } else {
          console.warn('멤버 목록 로딩 실패 (정상 처리됨):', membersRes.reason?.message || membersRes.reason);
        }

        if (inviteRes.status === 'fulfilled') {
          setInviteCode(inviteRes.value.data?.inviteCode ?? '');
        } else {
          console.warn('초대 코드 로딩 실패 (정상 처리됨):', inviteRes.reason?.message || inviteRes.reason);
        }
      }
    } catch (e: unknown) {
      console.warn('데이터 로딩 실패 (정상 처리됨):', (e as Error)?.message || e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadData(); }, [loadData]);

  // ── 핸들러 ──
  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      const res = await refreshInviteCode();
      setInviteCode(res.data?.inviteCode ?? '');
    } catch (e) {
      console.error('초대 코드 갱신 실패', e);
    } finally {
      setRefreshing(false);
    }
  };

  const handleKickConfirm = async () => {
    if (!kickTarget) return;
    setKickTarget(null);
    try {
      await kickMember(kickTarget.userId);
      setMembers((prev) => prev.filter((m) => m.userId !== kickTarget.userId));
    } catch (e) {
      console.error('멤버 강퇴 실패', e);
    }
  };

  const handleLeaveConfirm = async () => {
    setLeaveSheetOpen(false);
    try {
      await leaveGroup();
      window.location.reload();
    } catch (e) {
      console.error('그룹 탈퇴 실패', e);
    }
  };

  // ── 로딩 스켈레톤 ──
  if (loading) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <Card elevation="low" radius="large"><ListRow.Loader verticalPadding="large" /></Card>
        <Card elevation="low" radius="large">
          {[0, 1, 2].map((i) => <ListRow.Loader key={i} type="circle" verticalPadding="medium" />)}
        </Card>
      </div>
    );
  }

  // ── 그룹이 없는 경우 ──
  if (!groupName) {
    return (
      <div style={{ padding: '4rem 1rem', textAlign: 'center' }}>
        <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🏠</div>
        <div style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--color-pet-text, #3d2c1e)', marginBottom: '0.5rem' }}>
          소속된 그룹이 없습니다
        </div>
        <p style={{ fontSize: '0.85rem', color: 'var(--color-pet-text-muted, #b0a090)', lineHeight: 1.5 }}>
          함께 반려동물을 관리할<br />그룹을 생성하거나 초대 코드로 참여해 보세요.
        </p>
      </div>
    );
  }

  // ── 렌더 ──
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', paddingBottom: '2rem' }}>
      <InviteCodeSection
        inviteCode={inviteCode}
        isHost={isHost}
        refreshing={refreshing}
        onRefresh={handleRefresh}
      />

      <MemberListSection
        members={members}
        groupName={groupName}
        isHost={isHost}
        onKick={setKickTarget}
      />

      <LeaveGroupSection onLeave={() => setLeaveSheetOpen(true)} />

      {/* 강퇴 확인 BottomSheet */}
      {kickTarget && (
        <BottomSheet
          title={`${kickTarget.nickname || kickTarget.name}님을 강퇴하시겠어요?`}
          subtitle="강퇴된 구성원은 그룹에서 제거됩니다."
          actions={[{ label: '강퇴하기', danger: true, onClick: handleKickConfirm }]}
          onClose={() => setKickTarget(null)}
        />
      )}

      {/* 탈퇴 확인 BottomSheet */}
      {leaveSheetOpen && (
        <BottomSheet
          title="그룹에서 탈퇴하시겠어요?"
          subtitle={isHost ? '방장이 탈퇴하면 권한이 위임되거나 그룹이 삭제됩니다.' : '탈퇴 후에는 그룹 정보를 볼 수 없습니다.'}
          actions={[{ label: '탈퇴하기', danger: true, onClick: handleLeaveConfirm }]}
          onClose={() => setLeaveSheetOpen(false)}
        />
      )}
    </div>
  );
}
