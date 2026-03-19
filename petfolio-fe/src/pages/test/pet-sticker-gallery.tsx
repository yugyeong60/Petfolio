import React from 'react';
import { PetSticker } from '@/shared/components/common/PetSticker';
import { Box } from '@/shared/components/common/Box';
import { Paragraph } from '@/shared/components/common/Paragraph';
import { Top } from '@/shared/components/common/Top';

export default function PetStickerGallery() {
  const stickerTypes = ['grooming', 'savings', 'medical', 'snacks', 'overspending', 'default'];
  const stickerSizes = ['xs', 'sm', 'md', 'lg', 'xl', 'hero'];

  return (
    <Box background="grey" direction="column" htmlStyle={{ minHeight: '100vh', paddingBottom: '40px' }}>
      <Top
        title={<Top.TitleParagraph>PetSticker<br/>컴포넌트 가이드</Top.TitleParagraph>}
        subtitleTop={<Top.SubtitleParagraph color="blue">공통 컴포넌트 활용</Top.SubtitleParagraph>}
      />

      <Box direction="column" padding="large" gap="xlarge">
        
        {/* 설명 영역 */}
        <Box direction="column" gap="small">
          <Paragraph typography="t4" fontWeight="bold">1. 활동 유형별 스티커 (Types)</Paragraph>
          <Paragraph typography="t6" color="grey600">
            type 속성에 따라 각 활동에 맞는 기본 더미 이미지가 표시됩니다.
          </Paragraph>
          <Box direction="row" gap="medium" htmlStyle={{ flexWrap: 'wrap', marginTop: '1em' }}>
            {stickerTypes.map((type) => (
              <Box key={type} direction="column" alignItems="center" gap="xsmall">
                <PetSticker type={type} size="lg" alt={type} />
                <Paragraph typography="t7" color="grey500">{type}</Paragraph>
              </Box>
            ))}
          </Box>
        </Box>

        {/* 크기별 예시 */}
        <Box direction="column" gap="small">
          <Paragraph typography="t4" fontWeight="bold">2. 크기별 스티커 (Sizes)</Paragraph>
          <Paragraph typography="t6" color="grey600">
            xs(28px)부터 xl(96px)까지 5단계 프리셋을 지원합니다.
          </Paragraph>
          <Box direction="row" alignItems="flex-end" gap="large" htmlStyle={{ marginTop: '1em' }}>
            {stickerSizes.map((size) => (
              <Box key={size} direction="column" alignItems="center" gap="xsmall">
                <PetSticker type="default" size={size as any} alt={size} />
                <Paragraph typography="t7" color="grey500">{size}</Paragraph>
              </Box>
            ))}
          </Box>
        </Box>

        {/* 복합 활용 예시 */}
        <Box direction="column" gap="small">
          <Paragraph typography="t4" fontWeight="bold">3. 레이아웃 내 활용 (Overlap)</Paragraph>
          <Paragraph typography="t6" color="grey600">
            className을 통해 절대 위치(absolute)로 배치하여 알림이나 뱃지처럼 활용할 수 있습니다.
          </Paragraph>
          <Box htmlStyle={{ position: 'relative', width: '200px', height: '100px', backgroundColor: 'white', borderRadius: '16px', boxShadow: '0 4px 12px rgba(0,0,0,0.05)', marginTop: '2em', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Paragraph typography="t5">카드 레이아웃</Paragraph>
            <PetSticker 
              type="savings" 
              size="sm" 
              alt="저금" 
              className="absolute -top-3 -right-3"
            />
          </Box>
        </Box>

        {/* 사용자 정의 이미지 */}
        <Box direction="column" gap="small">
          <Paragraph typography="t4" fontWeight="bold">4. 커스텀 이미지 (imageUrl)</Paragraph>
          <Paragraph typography="t6" color="grey600">
            imageUrl을 직접 전달하면 활동 유형 대신 해당 이미지가 표시됩니다.
          </Paragraph>
          <Box direction="row" gap="medium" htmlStyle={{ marginTop: '1em' }}>
             <PetSticker 
               type="default" 
               size="xl" 
               imageUrl="https://placedog.net/200/200?random" 
               alt="커스텀 강아지" 
             />
          </Box>
        </Box>

      </Box>
    </Box>
  );
}
