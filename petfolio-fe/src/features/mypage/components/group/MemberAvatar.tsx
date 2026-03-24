import React from 'react';
import Image from 'next/image';
import { MEMBER_PROFILES, DEFAULT_PROFILE } from '@/shared/constants/memberProfiles';

interface MemberAvatarProps {
  imageUrl?: string;
  name: string;
  userId?: number;
}

const avatarStyle: React.CSSProperties = {
  width: '2.4em',
  height: '2.4em',
  borderRadius: '50%',
  background: 'var(--color-pet-badge-bg, #f0ece6)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  flexShrink: 0,
  fontSize: '1rem',
  color: 'var(--color-pet-text-muted, #b0a090)',
  overflow: 'hidden',
};

export function MemberAvatar({ imageUrl, name, userId }: MemberAvatarProps) {
  // userId가 있으면 로컬 프로필 이미지 사용
  const localProfile = userId ? MEMBER_PROFILES[userId] : undefined;

  if (localProfile) {
    return (
      <div style={avatarStyle}>
        <Image src={localProfile} alt={name} width={48} height={48} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
      </div>
    );
  }

  if (imageUrl) {
    return (
      <div style={avatarStyle}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={imageUrl} alt={name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
      </div>
    );
  }

  return (
    <div style={avatarStyle}>
      <Image src={DEFAULT_PROFILE} alt={name} width={48} height={48} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
    </div>
  );
}
