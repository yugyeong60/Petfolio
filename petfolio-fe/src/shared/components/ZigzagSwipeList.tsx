import React, { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

/* ============================================================
 *  ZigzagSwipeList — 공간적 맵핑 (Spatial Mapping) UI
 *  Yes(포함) → 좌측 정렬 | No(제외) → 우측 정렬
 *  스와이프로 상태 변경, 필터 탭 + 유체 애니메이션
 * ============================================================ */

export interface SwipeItem {
  id: string;
  date: string;
  store: string;
  category: string;
  amount: number;
  time: string;
  isIncluded: boolean;  // Yes = 가계부 포함
}

interface Props {
  items: SwipeItem[];
  onItemChange: (id: string, newState: boolean) => void;
  onItemClick?: (item: SwipeItem) => void;
}

type Filter = 'all' | 'yes' | 'no';

const CATEGORY_ICONS: Record<string, string> = {
  '사료': '🍖', '간식': '🦴', '병원': '🏥', '미용': '✂️',
  '장난감': '🎾', '용품': '🧴', '펫시터': '🧑‍⚕️', '기타': '📦',
};

const SWIPE_THRESHOLD = 80;

export default function ZigzagSwipeList({ items, onItemChange, onItemClick }: Props) {
  const [filter, setFilter] = useState<Filter>('all');

  const filtered = items.filter((item) => {
    if (filter === 'yes') return item.isIncluded;
    if (filter === 'no') return !item.isIncluded;
    return true;
  });

  const filterTabs: { key: Filter; label: string }[] = [
    { key: 'all', label: '전체' },
    { key: 'yes', label: '포함' },
    { key: 'no', label: '제외' },
  ];

  return (
    <div>
      {/* ─── 필터 탭 ─── */}
      <div style={{
        display: 'flex', gap: 8, marginBottom: 16,
        padding: '0 4px',
      }}>
        {filterTabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setFilter(tab.key)}
            style={{
              padding: '8px 16px', borderRadius: 20,
              border: 'none', fontSize: '0.78em', fontWeight: 700,
              cursor: 'pointer', fontFamily: 'inherit',
              transition: 'all 0.25s',
              background: filter === tab.key ? 'var(--color-pet-text-dark)' : '#f0f0f2',
              color: filter === tab.key ? '#fff' : 'var(--color-pet-text-secondary)',
            }}
          >
            {tab.label}
            <span style={{
              marginLeft: 4, fontSize: '0.9em', opacity: 0.7,
            }}>
              {tab.key === 'all' ? items.length
                : tab.key === 'yes' ? items.filter(i => i.isIncluded).length
                : items.filter(i => !i.isIncluded).length}
            </span>
          </button>
        ))}
      </div>

      {/* ─── 범례 ─── */}
      <div style={{
        display: 'flex', justifyContent: 'space-between',
        padding: '0 8px', marginBottom: 12,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#4CD964' }} />
          <span style={{ fontSize: '0.65em', color: 'var(--color-pet-text-secondary)' }}>← 포함 (좌측)</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <span style={{ fontSize: '0.65em', color: 'var(--color-pet-text-secondary)' }}>제외 (우측) →</span>
          <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#FF3B30' }} />
        </div>
      </div>

      {/* ─── 지그재그 리스트 ─── */}
      <div style={{ position: 'relative', minHeight: 100 }}>
        <AnimatePresence mode="popLayout">
          {filtered.map((item) => (
            <SwipeCard
              key={item.id}
              item={item}
              onSwipe={(dir) => {
                if (dir === 'right' && item.isIncluded) onItemChange(item.id, false);
                if (dir === 'left' && !item.isIncluded) onItemChange(item.id, true);
              }}
              onClick={() => onItemClick?.(item)}
            />
          ))}
        </AnimatePresence>

        {filtered.length === 0 && (
          <div style={{
            textAlign: 'center', padding: '40px 0',
            color: 'var(--color-pet-text-dim)', fontSize: '0.85em',
          }}>
            항목이 없습니다
          </div>
        )}
      </div>
    </div>
  );
}

// ==========================================


// 개별 스와이프 카드


// ==========================================
function SwipeCard({ item, onSwipe, onClick }: {
  item: SwipeItem;
  onSwipe: (dir: 'left' | 'right') => void;
  onClick: () => void;
}) {
  const isLeft = item.isIncluded;

  // exit 방향: Yes→No면 오른쪽으로 나감, No→Yes면 왼쪽으로 나감
  const slideExitX = isLeft ? -300 : 300;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, x: isLeft ? -100 : 100, scale: 0.9 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      exit={{
        opacity: 0,
        x: slideExitX,
        scale: 0.8,
        transition: { duration: 0.3, ease: 'easeInOut' },
      }}
      transition={{
        layout: { type: 'spring', stiffness: 300, damping: 30 },
        opacity: { duration: 0.25 },
        x: { type: 'spring', stiffness: 200, damping: 25 },
        scale: { duration: 0.2 },
      }}
      drag="x"
      dragConstraints={{ left: 0, right: 0 }}
      dragElastic={0.3}
      onDragEnd={(_, info) => {
        if (Math.abs(info.offset.x) > SWIPE_THRESHOLD) {
          onSwipe(info.offset.x > 0 ? 'right' : 'left');
        }
      }}
      onClick={onClick}
      style={{
        display: 'flex',
        justifyContent: isLeft ? 'flex-start' : 'flex-end',
        padding: '4px 0',
        cursor: 'grab',
        userSelect: 'none',
      }}
      whileDrag={{ cursor: 'grabbing' }}
    >
      <motion.div
        style={{
          width: '82%',
          background: '#fff',
          borderRadius: 16,
          padding: '14px 18px',
          display: 'flex', alignItems: 'center', gap: 12,
          boxShadow: '0 1px 4px rgba(0,0,0,0.04)',
          borderLeft: isLeft ? '3px solid #4CD964' : '3px solid transparent',
          borderRight: !isLeft ? '3px solid #FF3B30' : '3px solid transparent',
          position: 'relative',
          overflow: 'hidden',
        }}
        whileHover={{ scale: 1.01 }}
        whileTap={{ scale: 0.98 }}
      >
        {/* 배경 스와이프 힌트 */}
        <div style={{
          position: 'absolute', top: 0, bottom: 0,
          left: isLeft ? 'auto' : 0, right: isLeft ? 0 : 'auto',
          width: 50, display: 'flex', alignItems: 'center', justifyContent: 'center',
          opacity: 0.06, fontSize: '1.2em', pointerEvents: 'none',
        }}>
          {isLeft ? '→' : '←'}
        </div>

        {/* 카테고리 아이콘 */}
        <div style={{
          width: 36, height: 36, borderRadius: 10,
          background: isLeft ? '#f0faf0' : '#faf0f0',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: '1em', flexShrink: 0,
        }}>
          {CATEGORY_ICONS[item.category] || '📦'}
        </div>

        {/* 내용 */}
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{
            fontSize: '0.85em', fontWeight: 600, color: 'var(--color-pet-text-dark)',
            overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
          }}>
            {item.store}
          </div>
          <div style={{ fontSize: '0.65em', color: 'var(--color-pet-text-secondary)', marginTop: 2 }}>
            {item.category} · {item.time}
          </div>
        </div>

        {/* 금액 */}
        <div style={{ textAlign: 'right', flexShrink: 0 }}>
          <div style={{
            fontSize: '0.85em', fontWeight: 700,
            color: item.amount > 0 ? '#007AFF' : 'var(--color-pet-text-dark)',
          }}>
            {item.amount.toLocaleString()}원
          </div>
        </div>

        {/* 상태 뱃지 */}
        <div style={{
          width: 20, height: 20, borderRadius: '50%',
          background: isLeft ? '#4CD964' : '#FF3B30',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          flexShrink: 0, fontSize: '0.6em', color: '#fff', fontWeight: 700,
        }}>
          {isLeft ? '✓' : '✕'}
        </div>
      </motion.div>
    </motion.div>
  );
}
