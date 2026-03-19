import React from 'react';
import { Square, CheckSquare } from 'lucide-react';
import { Box } from '@/shared/components/common/Box';
import { Paragraph } from '@/shared/components/common/Paragraph';
import { Badge } from '@/shared/components/common/Badge';
import { adaptive, colors } from '@/shared/styles/colors';

export interface ChecklistItem {
  id: string;
  label: string;
  description: string;
  isChecked: boolean;
}

export interface SavingsChecklistProps {
  title?: string;
  items: ChecklistItem[];
  onToggle?: (id: string) => void;
  className?: string;
}

export const SavingsChecklist: React.FC<SavingsChecklistProps> = ({
  title = '필수 체크리스트 목록',
  items,
  onToggle,
  className = '',
}) => {
  const completedCount = items.filter((item) => item.isChecked).length;
  const totalCount = items.length;

  return (
    <Box direction="column" gap="medium" className={`w-full ${className}`}>
      {/* Header */}
      <Box direction="row" alignItems="center" justifyContent="space-between" className="px-1">
        <div className="bg-white/95 backdrop-blur-sm px-4 py-1.5 rounded-lg shadow-sm border border-gray-100">
          <Paragraph typography="t5" fontWeight="bold" color="grey800">
            {title}
          </Paragraph>
        </div>
        <Badge size="medium" color="grey" variant="fill" className="!bg-[#333] !text-white !rounded-full py-1.5 px-4 font-bold shadow-sm">
          {completedCount} / {totalCount} 완료
        </Badge>
      </Box>

      {/* Checklist items */}
      <Box direction="column" gap="small">
        {items.map((item) => (
          <div
            key={item.id}
            onClick={() => onToggle?.(item.id)}
            className={`
              flex items-center gap-4 p-5 rounded-2xl border-2 
              cursor-pointer transition-all duration-200 shadow-sm
              ${
                item.isChecked
                  ? 'bg-green-50/50 border-green-200'
                  : 'bg-white border-gray-100 hover:border-blue-200'
              }
            `}
          >
            {/* Check Icon */}
            <div className="shrink-0">
              {item.isChecked ? (
                <CheckSquare className="w-7 h-7 text-green-500" />
              ) : (
                <Square className="w-7 h-7 text-gray-300" />
              )}
            </div>

            {/* Text Content */}
            <Box direction="column" gap="none" className="flex-1">
              <Paragraph
                typography="st6"
                fontWeight="bold"
                color={item.isChecked ? 'grey900' : 'grey800'}
                className={item.isChecked ? 'text-green-600' : ''}
              >
                {item.label}
              </Paragraph>
              <Paragraph
                typography="st7"
                color={item.isChecked ? 'grey500' : 'grey600'}
                className="leading-snug mt-0.5"
              >
                {item.description}
              </Paragraph>
            </Box>
          </div>
        ))}
      </Box>
    </Box>
  );
};

export default SavingsChecklist;
