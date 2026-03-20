import React from 'react';
import { Card } from '@/shared/components/common/Card';
import { ListRow } from '@/shared/components/common/ListRow';

interface LeaveGroupSectionProps {
  onLeave: () => void;
}

export function LeaveGroupSection({ onLeave }: LeaveGroupSectionProps) {
  return (
    <Card elevation="low" radius="large">
      <ListRow
        border="none"
        verticalPadding="medium"
        withTouchEffect
        onClick={onLeave}
        left={
          <svg width="1.1em" height="1.1em" viewBox="0 0 24 24" fill="none" stroke="var(--color-pet-red, #e05c5c)" strokeWidth="2">
            <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4" />
            <polyline points="16 17 21 12 16 7" />
            <line x1="21" y1="12" x2="9" y2="12" />
          </svg>
        }
        contents={
          <div>
            <div style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--color-pet-red, #e05c5c)', marginBottom: '0.15em' }}>
              그룹 탈퇴
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--color-pet-text-muted, #b0a090)' }}>
              호스트는 구성원이 본인뿐일 때만 가능하며, 없다 시 그룹이 삭제됩니다.
            </div>
          </div>
        }
      />
    </Card>
  );
}
