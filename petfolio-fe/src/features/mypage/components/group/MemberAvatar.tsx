import React from 'react';

interface MemberAvatarProps {
  imageUrl?: string;
  name: string;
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

export function MemberAvatar({ imageUrl, name }: MemberAvatarProps) {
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
      <svg width="1.2em" height="1.2em" viewBox="0 0 24 24" fill="none">
        <path d="M12 12C14.21 12 16 10.21 16 8C16 5.79 14.21 4 12 4C9.79 4 8 5.79 8 8C8 10.21 9.79 12 12 12Z" fill="currentColor" opacity="0.6" />
        <path d="M12 14C9.33 14 4 15.34 4 18V20H20V18C20 15.34 14.67 14 12 14Z" fill="currentColor" opacity="0.6" />
      </svg>
    </div>
  );
}
