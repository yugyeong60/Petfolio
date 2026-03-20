import React, { useState } from 'react';
import { Box } from '@/shared/components/common/Box';
import { Paragraph } from '@/shared/components/common/Paragraph';
import { Top } from '@/shared/components/common/Top';
import { SavingsChecklist, ChecklistItem } from '@/features/savings/components/SavingsChecklist';

const initialItems: ChecklistItem[] = [
  {
    id: '1',
    label: '슬개골(다리)',
    description: '슬개골 탈구 예방을 위한 미끄럼 방지 매트 설치',
    isChecked: false,
  },
  {
    id: '2',
    label: '치석(구강)',
    description: '매일 꾸준하고 적절한 산책(30분~1시간)',
    isChecked: false,
  },
  {
    id: '3',
    label: '산책(활동량)',
    description: '치석 예방을 위한 양치질 습관화',
    isChecked: false,
  },
];

export default function SavingsChecklistGallery() {
  const [items, setItems] = useState<ChecklistItem[]>(initialItems);

  const handleToggle = (id: string) => {
    setItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, isChecked: !item.isChecked } : item
      )
    );
  };

  return (
    <Box background="grey" direction="column" htmlStyle={{ minHeight: '100vh', paddingBottom: '60px' }}>
      <Top
        title={<Top.TitleParagraph>Savings Checklist Gallery</Top.TitleParagraph>}
        subtitleTop={<Top.SubtitleParagraph color="blue">체크리스트 컴포넌트 실사례</Top.SubtitleParagraph>}
      />

      <Box direction="column" gap="large" padding="medium" className="max-w-[600px] mx-auto w-full">
        <Paragraph typography="t5" color="grey800" fontWeight="bold">
          생활 주기별 건강 지도 체크리스트
        </Paragraph>

        {/* 오버레이 느낌을 위한 배경 */}
        <div className="relative bg-white rounded-3xl p-6 shadow-sm border border-gray-100 min-h-[600px]">
           <div className="absolute inset-0 z-0 flex items-center justify-center opacity-10 pointer-events-none">
              <div className="w-64 h-64 bg-gray-200 rounded-full flex items-center justify-center text-4xl">PET IMAGE</div>
           </div>
           
           <div className="relative z-10 h-full flex flex-col">
              <SavingsChecklist 
                items={items} 
                onToggle={handleToggle} 
              />
           </div>
        </div>

        <Box direction="column" gap="small" className="mt-8">
            <Paragraph typography="st6" fontWeight="bold">컴포넌트 특징:</Paragraph>
            <ul className="list-disc list-inside text-sm text-gray-600 space-y-1">
                <li>공통 컴포넌트 통합 (Box, Paragraph, Badge)</li>
                <li>Tailwind CSS 기반 모던 UI</li>
                <li>부드러운 상태 전환 (체크/미체크)</li>
                <li>절대 위치 지원 반응형 레이아웃</li>
            </ul>
        </Box>
      </Box>
    </Box>
  );
}
