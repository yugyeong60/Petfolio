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
        cycle: 30,
    },
    {
        id: 4,
        name: "관절 영양제 (조인트에이드)",
        category: "약/영양제",
        pet: "나비",
        lastPurchase: "2026-03-20",
        cycle: 60,
    },
    {
        id: 3,
        name: "로얄캐닌 인도어 4kg",
        category: "사료",
        pet: "나비",
        lastPurchase: "2026-03-03",
        cycle: 40,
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
        cycle: 30,
    },
];

export default function SupplyProgressGallery() {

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

    const dateHeaders = Array.from({ length: daysInMonth }, (_, i) => {
        const d = new Date(minDate);
        d.setDate(minDate.getDate() + i);
        return d;
    });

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

                    <div className="p-5 flex items-center gap-4 border-b border-[#F0F0F0]">
                        <button onClick={() => setViewDate(new Date(currentYear, currentMonth - 1, 1))} className="text-[1.2em] cursor-pointer bg-transparent border-none text-[#666]">{'<'}</button>
                        <h2 className="text-[1.2em] font-bold m-0 text-[#333]">{currentYear}년 {currentMonth + 1}월</h2>
                        <button onClick={() => setViewDate(new Date(currentYear, currentMonth + 1, 1))} className="text-[1.2em] cursor-pointer bg-transparent border-none text-[#666]">{'>'}</button>
                    </div>

                    <div className="relative w-full overflow-x-auto">
                        <div className="min-w-[800px] flex flex-col">

                            <div className="flex border-b border-[#F0F0F0] bg-[#FAFAFA] h-9">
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

                            <div className="relative h-[350px] bg-white">

                                <div className="absolute inset-0 flex pointer-events-none">
                                    {dateHeaders.map((_, i) => (
                                        <div key={i} style={{ flex: 1, borderRight: '1px dashed #F5F5F5' }} />
                                    ))}
                                </div>

                                {today >= minDate && today <= maxDate && (
                                    <div style={{
                                        position: 'absolute', top: 0, bottom: 0, width: '1px', backgroundColor: '#E57373', zIndex: 10,
                                        left: `${getXPercent(today) + (100 / daysInMonth) / 2}%`, transform: 'translateX(-50%)'
                                    }}>
                                        <div style={{ position: 'absolute', top: '2px', left: '50%', transform: 'translate(-50%, -50%)', width: '6px', height: '6px', borderRadius: '50%', backgroundColor: '#E57373' }} />
                                    </div>
                                )}

                                {}
                                <div style={{ position: 'absolute', top: '16px', left: 0, right: 0, bottom: 0, display: 'flex', flexDirection: 'column', gap: '12px' }}>
                                    {supplies.map((item, index) => {
                                        const startDate = parseDate(item.lastPurchase);
                                        const endDate = new Date(startDate.getTime() + item.cycle * 86400000);

                                        const boundStart = startDate < minDate ? minDate : startDate;

                                        const boundEnd = endDate > maxDate ? new Date(currentYear, currentMonth, maxDate.getDate()) : endDate;

                                        if (startDate > maxDate || endDate < minDate) return null;

                                        const startX = getXPercent(boundStart);

                                        const endX = Math.min(100, getXPercent(boundEnd) + (100 / daysInMonth));

                                        const width = Math.max(endX - startX, 1.5);

                                        const daysLeft = Math.ceil((endDate.getTime() - today.getTime()) / 86400000);
                                        let status: 'normal' | 'warning' | 'danger' = 'normal';
                                        if (daysLeft <= 0) status = 'danger';
                                        else if (daysLeft <= 7) status = 'warning';

                                        const catTheme = getCategoryStyles(item.category);

                                        return (
                                            <div key={item.id} style={{ position: 'relative', height: '28px', width: '100%'}}>
                                                <div
                                                    style={{
                                                        position: 'absolute',
                                                        left: `${startX}%`,
                                                        width: `${width}%`,
                                                        height: '100%',
                                                        padding: '0 4px',
                                                        boxSizing: 'border-box'
                                                    }}
                                                >
                                                    {}
                                                    <SupplyProgressBar
                                                        trackColor={catTheme.track}
                                                        status={status}
                                                        height={28}
                                                        className="shadow-sm"
                                                        onEdit={() => console.log('Edit clicked for', item.name)}
                                                        onDelete={() => console.log('Delete clicked for', item.name)}
                                                    >
                                                        {}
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
