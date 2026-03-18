import React from 'react';
import { Box } from '@/shared/components/common/Box';
import { Paragraph } from '@/shared/components/common/Paragraph';
import { Top } from '@/shared/components/common/Top';
import { SpeechBubble } from '@/features/savings/components/SpeechBubble';

export default function SpeechBubbleGallery() {
  return (
    <Box background="grey" direction="column" htmlStyle={{ minHeight: '100vh', paddingBottom: '100px' }}>
      <Top title={<Top.TitleParagraph>SpeechBubble Gallery</Top.TitleParagraph>} />

      <Box direction="column" gap="large" padding="medium">
        
        {/* Case 1: Standard Positions */}
        <Box direction="column" gap="small">
          <Paragraph typography="t5" fontWeight="bold">1. Standard Positions</Paragraph>
          <div className="grid grid-cols-2 gap-20 p-10 bg-white rounded-xl border border-gray-100">
            <div className="relative h-20 flex items-center justify-center border border-dashed border-gray-300 rounded">
                <span className="text-gray-400 text-xs">Anchor</span>
                <SpeechBubble position="top" className="absolute -top-12">Position: Top (Default)</SpeechBubble>
            </div>
            <div className="relative h-20 flex items-center justify-center border border-dashed border-gray-300 rounded">
                <span className="text-gray-400 text-xs">Anchor</span>
                <SpeechBubble position="bottom" className="absolute -bottom-12">Position: Bottom</SpeechBubble>
            </div>
            <div className="relative h-20 flex items-center justify-center border border-dashed border-gray-300 rounded">
                <span className="text-gray-400 text-xs">Anchor</span>
                <SpeechBubble position="left" className="absolute -left-40">Position: Left</SpeechBubble>
            </div>
            <div className="relative h-20 flex items-center justify-center border border-dashed border-gray-300 rounded">
                <span className="text-gray-400 text-xs">Anchor</span>
                <SpeechBubble position="right" className="absolute -right-44">Position: Right</SpeechBubble>
            </div>
          </div>
        </Box>

        {/* Case 2: Tail Alignments (Top Position) */}
        <Box direction="column" gap="small">
          <Paragraph typography="t5" fontWeight="bold">2. Tail Alignments (Top Position)</Paragraph>
          <div className="flex flex-col gap-12 p-10 bg-white rounded-xl border border-gray-100">
            <div className="relative border border-dashed border-gray-300 h-10 w-full rounded flex items-center px-4">
                <span className="text-gray-400 text-xs text-center w-full">Full Width Anchor</span>
                <SpeechBubble position="top" tailPosition="start" className="absolute -top-12 left-0">Tail: Start (Left 16px)</SpeechBubble>
            </div>
            <div className="relative border border-dashed border-gray-300 h-10 w-full rounded flex items-center px-4">
                 <span className="text-gray-400 text-xs text-center w-full">Full Width Anchor</span>
                <SpeechBubble position="top" tailPosition="center" className="absolute -top-12 left-1/2 -translate-x-1/2">Tail: Center</SpeechBubble>
            </div>
            <div className="relative border border-dashed border-gray-300 h-10 w-full rounded flex items-center px-4">
                 <span className="text-gray-400 text-xs text-center w-full">Full Width Anchor</span>
                <SpeechBubble position="top" tailPosition="end" className="absolute -top-12 right-0">Tail: End (Right 16px)</SpeechBubble>
            </div>
          </div>
        </Box>

        {/* Case 3: Complex Content (Buttons, Cards) */}
        <Box direction="column" gap="small">
          <Paragraph typography="t5" fontWeight="bold">3. Complex Content (Buttons, Cards)</Paragraph>
          <div className="flex flex-wrap gap-12 p-10 bg-white rounded-xl border border-gray-100 items-start">
            
            {/* Button inside SpeechBubble */}
            <div className="relative pt-16">
              <div className="w-10 h-10 bg-gray-200 rounded flex items-center justify-center text-xs text-gray-400">Anchor</div>
              <SpeechBubble className="absolute top-0 left-1/2 -translate-x-1/2">
                <div className="flex flex-col gap-2">
                  <Paragraph typography="st6">새로운 소식이 있습니다!<br/>
                    영빈쿤이 드디어 예비군을 가게 되었습니다 영빈님은 예삐군을<br/>
                    가기 싫다고 했지만<br/>
                    국방의 의무를 다하기 위해<br/>
                    결국 떠났습니다.<br/>
                    유남생<br/>
                    세이<br/>
                    호 <br/>
                  </Paragraph>
                  <button className="bg-blue-500 text-white text-xs px-3 py-1.5 rounded-md hover:bg-blue-600 transition-colors">
                    자세히 보기
                  </button>
                </div>
              </SpeechBubble>
            </div>

            {/* Custom Card/Status inside SpeechBubble */}
            <div className="relative pt-24">
              <div className="w-10 h-10 bg-gray-200 rounded flex items-center justify-center text-xs text-gray-400">Anchor</div>
              <SpeechBubble className="absolute top-0 left-1/2 -translate-x-1/2" backgroundColor="#F9FAFB">
                <div className="flex items-center gap-3 bg-white p-2 rounded-lg border border-gray-100 shadow-sm">
                  <div className="w-8 h-8 bg-yellow-100 rounded-full flex items-center justify-center text-yellow-600">💰</div>
                  <div>
                    <Paragraph typography="st7" fontWeight="bold">저축 목표 달성!</Paragraph>
                    <Paragraph typography="st8" color="grey500">이번 달 목표를 100% 채웠어요.</Paragraph>
                  </div>
                </div>
              </SpeechBubble>
            </div>

            {/* Action Group inside SpeechBubble */}
            <div className="relative pt-16">
              <div className="w-10 h-10 bg-gray-200 rounded flex items-center justify-center text-xs text-gray-400">Anchor</div>
              <SpeechBubble className="absolute top-0 left-1/2 -translate-x-1/2">
                <div className="flex gap-2">
                  <button className="p-1 px-2 border rounded text-[10px] hover:bg-gray-50">취소</button>
                  <button className="p-1 px-2 bg-red-500 text-white border border-red-500 rounded text-[10px] hover:bg-red-600">삭제</button>
                </div>
              </SpeechBubble>
            </div>

          </div>
        </Box>

      </Box>
    </Box>
  );
}
