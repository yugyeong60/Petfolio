import React, { useState } from 'react';
import { Box } from '@/shared/components/common/Box';
import { Paragraph } from '@/shared/components/common/Paragraph';
import { Top } from '@/shared/components/common/Top';
import SupplyProgressBar from '@/features/supplies/components/SupplyProgressBar';
import { Badge } from '@/shared/components/common/Badge';

const supplies = [
    {
        id: 2,
        name: "져키 간식 (소고기)",
        category: "간식",
        pet: "초코",
        lastPurchase: "2026-02-15",
        cycle: 30, // 3/17 소진 예상
    },
    {
        id: 4,
        name: "관절 영양제 (조인트에이드)",
        category: "약/영양제",
        pet: "나비",
        lastPurchase: "2026-03-20",
        cycle: 60, // 다음 달 너머
    },
    {
        id: 3,
        name: "로얄캐닌 인도어 4kg",
        category: "사료",
        pet: "나비",
        lastPurchase: "2026-03-03",
        cycle: 40, // 4/12 소진 예상
    },
    {
        id: 1,
        name: "오리젠 퍼피 사료 11.4kg",
        category: "사료",
        pet: "초코",
        lastPurchase: "2026-03-13",
        cycle: 40,
    },
    {
        id: 5,
        name: "모래 (후드형)",
        category: "위생/소모품",
        pet: "나비",
        lastPurchase: "2026-03-19",
        cycle: 30,
    },
    {
        id: 6,
        name: "넥스가드 스펙트라 (예방약)",
        category: "약/영양제",
        pet: "초코",
        lastPurchase: "2026-03-02",
        cycle: 30, // 4/1 소진 예상
    },
];

export default function SupplyProgressGallery() {
    // 예시를 위해 2026년 3월 5일을 오늘로 고정
    const today = new Date(2026, 2, 5); 
    const [viewDate, setViewDate] = useState(new Date(today.getFullYear(), today.getMonth(), 1));

    const parseDate = (dateStr: string) => {
        const [y, m, d] = dateStr.split('-').map(Number);
        return new Date(y, m - 1, d);
    };

    const currentYear = viewDate.getFullYear();
    const currentMonth = viewDate.getMonth();
    const minDate = new Date(currentYear, currentMonth, 1);
    const maxDate = new Date(currentYear, currentMonth + 1, 0); 
    const daysInMonth = maxDate.getDate();

    // 일자 헤더 배열 생성
    const dateHeaders = Array.from({ length: daysInMonth }, (_, i) => {
        const d = new Date(minDate);
        d.setDate(minDate.getDate() + i);
        return d;
    });

    // 날짜를 달의 퍼센트로 변환 (왼쪽 끝 기준)
    const getXPercent = (date: Date) => {
        const diffDays = (date.getTime() - minDate.getTime()) / (1000 * 60 * 60 * 24);
        return Math.max(0, Math.min(100, (diffDays / daysInMonth) * 100));
    };

    const getCategoryStyles = (category: string) => {
        switch (category) {
            case "사료": return { color: "#FF9800", track: "#FFF3E0", text: "#E65100" };
            case "간식": return { color: "#FFC107", track: "#FFF8E1", text: "#F57F17" };
            case "약/영양제": return { color: "#4CAF50", track: "#E8F5E9", text: "#2E7D32" };
            case "위생/소모품": return { color: "#2196F3", track: "#E3F2FD", text: "#1565C0" };
            default: return { color: "#9E9E9E", track: "#F5F5F5", text: "#616161" };
        }
    };

    return (
        <Box background="grey" direction="column" htmlStyle={{ minHeight: '100vh', paddingBottom: '60px' }}>
            <Top
                title={<Top.TitleParagraph>Supply Timeline</Top.TitleParagraph>}
                subtitleTop={<Top.SubtitleParagraph color="blue">타임라인 레이아웃 실사례</Top.SubtitleParagraph>}
            />

            <Box direction="column" gap="large" padding="medium">
                <Paragraph typography="t5" color="grey800" fontWeight="bold">SupplyProgressBar를 활용한 캘린더 타임라인</Paragraph>

                <Box background="white" radius="large" padding="none" direction="column" htmlStyle={{ border: '1px solid #EAEAEA', overflow: 'hidden' }}>
                    
                    {/* Header: Year / Month */}
                    <div style={{ padding: '20px', display: 'flex', alignItems: 'center', gap: '16px', borderBottom: '1px solid #F0F0F0' }}>
                        <button onClick={() => setViewDate(new Date(currentYear, currentMonth - 1, 1))} style={{ fontSize: '1.2em', cursor: 'pointer', background: 'none', border: 'none', color: '#666' }}>{'<'}</button>
                        <h2 style={{ fontSize: '1.2em', fontWeight: 'bold', margin: 0, color: '#333' }}>{currentYear}년 {currentMonth + 1}월</h2>
                        <button onClick={() => setViewDate(new Date(currentYear, currentMonth + 1, 1))} style={{ fontSize: '1.2em', cursor: 'pointer', background: 'none', border: 'none', color: '#666' }}>{'>'}</button>
                    </div>

                    {/* Timeline Container */}
                    <div style={{ position: 'relative', width: '100%', overflowX: 'auto' }}>
                        <div style={{ minWidth: '800px', display: 'flex', flexDirection: 'column' }}>
                            
                            {/* Dates Header Row */}
                            <div style={{ display: 'flex', borderBottom: '1px solid #F0F0F0', backgroundColor: '#FAFAFA', height: '36px' }}>
                                {dateHeaders.map((date, i) => {
                                    const isToday = date.getTime() === today.getTime();
                                    const isSunday = date.getDay() === 0;
                                    return (
                                        <div key={i} style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', borderRight: '1px solid #F5F5F5', position: 'relative', minWidth: '24px' }}>
                                            <span style={{ 
                                                fontSize: '11px',
                                                fontWeight: isToday ? 'bold' : '500', 
                                                color: isToday ? '#FFF' : isSunday ? '#FF8A8A' : '#999',
                                                backgroundColor: isToday ? '#E57373' : 'transparent',
                                                width: '20px', height: '20px',
                                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                borderRadius: '50%'
                                            }}>
                                                {date.getDate()}
                                            </span>
                                        </div>
                                    );
                                })}
                            </div>

                            {/* Timeline Body Area */}
                            <div style={{ position: 'relative', height: '350px', backgroundColor: '#FFF' }}>
                                
                                {/* Background Grid Lines */}
                                <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, display: 'flex', pointerEvents: 'none' }}>
                                    {dateHeaders.map((_, i) => (
                                        <div key={i} style={{ flex: 1, borderRight: '1px dashed #F5F5F5' }} />
                                    ))}
                                </div>

                                {/* Today Red Line Marker */}
                                {today >= minDate && today <= maxDate && (
                                    <div style={{
                                        position: 'absolute', top: 0, bottom: 0, width: '1px', backgroundColor: '#E57373', zIndex: 10,
                                        left: `${getXPercent(today) + (100 / daysInMonth) / 2}%`, transform: 'translateX(-50%)'
                                    }}>
                                        <div style={{ position: 'absolute', top: '2px', left: '50%', transform: 'translate(-50%, -50%)', width: '6px', height: '6px', borderRadius: '50%', backgroundColor: '#E57373' }} />
                                    </div>
                                )}

                                {/* Timeline Bars (Supplies) */}
                                <div style={{ position: 'absolute', top: '16px', left: 0, right: 0, bottom: 0, display: 'flex', flexDirection: 'column', gap: '12px' }}>
                                    {supplies.map((item, index) => {
                                        const startDate = parseDate(item.lastPurchase);
                                        const endDate = new Date(startDate.getTime() + item.cycle * 86400000);
                                        
                                        // 현재 달 화면에 보이는 부분으로 제한
                                        const boundStart = startDate < minDate ? minDate : startDate;
                                        // 끝 날짜가 현재 화면을 벗어나면 마지막 날짜로 캡핑
                                        const boundEnd = endDate > maxDate ? new Date(currentYear, currentMonth, maxDate.getDate()) : endDate; 

                                        // 컴포넌트 전체가 화면 밖이면 그리지 않음
                                        if (startDate > maxDate || endDate < minDate) return null;

                                        // 현재 칸의 왼쪽 가장자리 위치
                                        const startX = getXPercent(boundStart);
                                        // 끝나는 칸의 오른쪽 가장자리 위치
                                        const endX = Math.min(100, getXPercent(boundEnd) + (100 / daysInMonth));
                                        
                                        // 절대 위치 너비
                                        const width = Math.max(endX - startX, 1.5);



                                        // 경과일 기반 상태 판단
                                        const daysLeft = Math.ceil((endDate.getTime() - today.getTime()) / 86400000);
                                        let status: 'normal' | 'warning' | 'danger' = 'normal';
                                        if (daysLeft <= 0) status = 'danger';
                                        else if (daysLeft <= 7) status = 'warning';

                                        const catTheme = getCategoryStyles(item.category);

                                        // 애니메이션 적용을 딜레이 시켜 순차적으로 뜨도록 처리
                                        return (
                                            <div key={item.id} style={{ position: 'relative', height: '28px', width: '100%'}}>
                                                <div 
                                                    style={{ 
                                                        position: 'absolute', 
                                                        left: `${startX}%`, 
                                                        width: `${width}%`, 
                                                        height: '100%', 
                                                        padding: '0 4px', // 칸 안에서 약간의 여백 
                                                        boxSizing: 'border-box'
                                                    }}
                                                >
                                                    {/* 실제 그려질 커스텀 둥근 바 컴포넌트 적용 */}
                                                    <SupplyProgressBar
                                                        trackColor={catTheme.track}
                                                        status={status}
                                                        height={28}
                                                        className="shadow-sm"
                                                        onEdit={() => console.log('Edit clicked for', item.name)}
                                                        onDelete={() => console.log('Delete clicked for', item.name)}
                                                    >
                                                        {/* 안쪽 텍스트를 공통 컴포넌트인 Badge 와 Paragraph 조합으로 대체 */}
                                                        <Box direction="row" gap="small" htmlStyle={{ marginRight: '8px' }}>
                                                            <Badge size="xsmall" color={
                                                                item.category === '사료' ? 'red' : 
                                                                item.category === '간식' ? 'blue' : 
                                                                item.category === '위생/소모품' ? 'grey' : 'green'
                                                            } variant="fill">
                                                                {item.category}
                                                            </Badge>
                                                            <Badge size="xsmall" color="grey" variant="outline">
                                                                {item.pet}
                                                            </Badge>
                                                        </Box>
                                                        
                                                        <Paragraph typography="st7" color="grey800" fontWeight="bold" style={{ flex: 1, textOverflow: 'ellipsis', whiteSpace: 'nowrap', overflow: 'hidden' }}>
                                                            {item.name}
                                                        </Paragraph>
                                                    </SupplyProgressBar>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        </div>
                    </div>
                </Box>
            </Box>
        </Box>
    );
}
