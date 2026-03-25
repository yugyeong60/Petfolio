import React from 'react';
import Image from 'next/image';
import { Box } from '@/shared/components/common/Box';
import { Badge } from '@/shared/components/common/Badge';
import { Paragraph } from '@/shared/components/common/Paragraph';
import { HoverActionGroup } from '@/features/supplies/components/HoverActionGroup';
import type { ConsumableItem } from '@/features/supplies/types/consumable';
import { CATEGORY_IMAGES } from '@/shared/constants/categories';
import suppliesHeaderImg from '@/shared/components/ui/category/supplies.png';
import {
  getDaysLeft,
  getStatus,
  getCategoryBadgeColor,
  getElapsedDays,
  getProgressPercent,
} from '../utils/dateUtils';

interface SupplyListProps {
  today: Date;
  supplies: ConsumableItem[];
  loading: boolean;
  onDelete: (id: number) => void;
  onEdit: (id: number) => void;
  onOpenAddSheet: () => void;
}

const PROGRESS_COLORS = {
  normal: { bar: 'var(--color-status-success)', bg: 'var(--color-status-success-bg)' },
  warning: { bar: 'var(--color-status-warning)', bg: 'var(--color-status-warning-bg)' },
  danger: { bar: 'var(--color-status-danger)', bg: 'var(--color-status-danger-bg)' },
} as const;

export function SupplyList({ today, supplies, loading, onDelete, onEdit, onOpenAddSheet }: SupplyListProps) {
  return (
    <Box
      background="white"
      radius="large"
      padding="none"
      direction="column"
      htmlStyle={{ border: '1px solid var(--color-supply-border)', overflow: 'hidden' }}
    >
      <div
        style={{
          padding: '0.875rem 1rem',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          borderBottom: '1px solid var(--color-supply-divider)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Image src={suppliesHeaderImg} alt="소모품" width={40} height={40} className="object-contain" />
          <Paragraph typography="t5" fontWeight="bold" color="grey800">
            <Paragraph.Text>소모품 목록</Paragraph.Text>
          </Paragraph>
          <Badge size="small" color="grey" variant="outline">
            {supplies.length}개
          </Badge>
        </div>
        <button
          onClick={onOpenAddSheet}
          style={{
            background: 'var(--color-pet-caramel, #c2956a)',
            color: '#fff',
            border: 'none',
            borderRadius: '20px',
            padding: '0.4rem 0.85rem',
            fontSize: '0.82rem',
            fontWeight: 700,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '0.3rem',
          }}
        >
          + 품목 추가
        </button>
      </div>

      {loading && (
        <div
          style={{
            padding: '2rem',
            textAlign: 'center',
            color: 'var(--color-ui-muted)',
            fontSize: '0.85rem',
          }}
        >
          불러오는 중...
        </div>
      )}

      {!loading && supplies.length === 0 && (
        <div
          style={{
            padding: '2.5rem 1rem',
            textAlign: 'center',
            color: 'var(--color-ui-dim)',
            fontSize: '0.85rem',
          }}
        >
          등록된 소모품이 없습니다
        </div>
      )}

      {!loading &&
        supplies.map((item, idx) => {
          const daysLeft = getDaysLeft(item.nextPurchaseDate, today);
          const status = getStatus(daysLeft);
          const badgeColor = getCategoryBadgeColor(item.categoryName);
          const elapsed = getElapsedDays(item.lastPurchaseDate, today);
          const percent = getProgressPercent(elapsed, item.purchaseCycleDays);
          const colors = PROGRESS_COLORS[status];

          const cycleLabel = daysLeft <= 0
            ? '소진됨'
            : `${elapsed}/${item.purchaseCycleDays}일`;

          const daysColor =
            status === 'danger'
              ? 'var(--color-status-danger)'
              : status === 'warning'
              ? 'var(--color-status-warning)'
              : 'var(--color-pet-brown)';

          return (
            <div
              key={item.id}
              className="group"
              style={{
                position: 'relative',
                display: 'flex',
                alignItems: 'center',
                padding: '0.85rem 1rem',
                borderTop: idx === 0 ? 'none' : '1px solid #F5F5F5',
                gap: '0.75rem',
              }}
            >
              {CATEGORY_IMAGES[item.categoryName] && (
                <div className="w-8 h-8 flex items-center justify-center shrink-0">
                  <Image src={CATEGORY_IMAGES[item.categoryName]} alt={item.categoryName} width={28} height={28} className="object-contain" />
                </div>
              )}
              <Badge size="small" color={badgeColor} variant="outline">
                {item.categoryName}
              </Badge>

              <Paragraph
                typography="t6"
                fontWeight="semibold"
                color="grey800"
                style={{ flex: 1, minWidth: 0 }}
              >
                <Paragraph.Text>{item.name}</Paragraph.Text>
              </Paragraph>

              {/* 주기 프로그레스 바 */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  flexShrink: 0,
                  minWidth: '120px',
                }}
              >
                <div
                  style={{
                    flex: 1,
                    height: '6px',
                    borderRadius: '3px',
                    background: colors.bg,
                    overflow: 'hidden',
                    minWidth: '60px',
                  }}
                >
                  <div
                    style={{
                      width: `${percent}%`,
                      height: '100%',
                      borderRadius: '3px',
                      background: colors.bar,
                      transition: 'width 0.3s ease',
                    }}
                  />
                </div>
                <span
                  style={{
                    fontSize: '0.75rem',
                    fontWeight: 600,
                    color: daysColor,
                    whiteSpace: 'nowrap',
                  }}
                >
                  {cycleLabel}
                </span>
              </div>

              <HoverActionGroup
                onEdit={() => onEdit(item.id)}
                onDelete={() => onDelete(item.id)}
              />
            </div>
          );
        })}
    </Box>
  );
}
