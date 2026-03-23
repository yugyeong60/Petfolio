import { useState, useEffect } from 'react';

interface AnalysisData {
    mySpending: number;
    averageSpending: number;
    standardDeviation: number;
    comparisonCount: number;
    topPercentage: number;
}

interface NormalDistributionChartProps {
    analysisData: AnalysisData;
}

const NormalDistributionChart = ({ analysisData }: NormalDistributionChartProps) => {
    const [animated, setAnimated] = useState(false);
    const { mySpending, averageSpending, standardDeviation, topPercentage } = analysisData;

    useEffect(() => {
        const timer = setTimeout(() => setAnimated(true), 50);
        return () => clearTimeout(timer);
    }, [analysisData]);

    const width = 500;
    const height = 200;
    const cx = width / 2;
    const baselineY = 160;
    const scaleX = 130 / standardDeviation;
    const peakHeight = 110;

    const normalPDF = (x: number, mu: number, sigma: number) =>
        (1 / (sigma * Math.sqrt(2 * Math.PI))) * Math.exp(-0.5 * Math.pow((x - mu) / sigma, 2));

    const maxPDF = normalPDF(averageSpending, averageSpending, standardDeviation);
    const toSvgX = (val: number) => cx + (val - averageSpending) * scaleX;
    const toSvgY = (val: number) => baselineY - (normalPDF(val, averageSpending, standardDeviation) / maxPDF) * peakHeight;

    const range = 3.5;
    const startVal = averageSpending - range * standardDeviation;
    const endVal = averageSpending + range * standardDeviation;
    const steps = 120;
    const stepSize = (endVal - startVal) / steps;

    let fullCurvePath = `M ${toSvgX(startVal)},${baselineY} `;
    for (let i = 0; i <= steps; i++) { const v = startVal + i * stepSize; fullCurvePath += `L ${toSvgX(v)},${toSvgY(v)} `; }
    fullCurvePath += `L ${toSvgX(endVal)},${baselineY} Z`;

    let curveStrokePath = `M ${toSvgX(startVal)},${baselineY} `;
    for (let i = 0; i <= steps; i++) { const v = startVal + i * stepSize; curveStrokePath += `L ${toSvgX(v)},${toSvgY(v)} `; }
    curveStrokePath += `L ${toSvgX(endVal)},${baselineY}`;

    let rightAreaPath = `M ${toSvgX(mySpending)},${baselineY} `;
    const rightSteps = 60;
    const rightStepSize = (endVal - mySpending) / rightSteps;
    for (let i = 0; i <= rightSteps; i++) { const v = mySpending + i * rightStepSize; rightAreaPath += `L ${toSvgX(v)},${toSvgY(v)} `; }
    rightAreaPath += `L ${toSvgX(endVal)},${baselineY} Z`;

    const myX = toSvgX(mySpending);
    const myY = toSvgY(mySpending);
    const avgX = toSvgX(averageSpending);

    const formatMoney = (val: number) => {
        if (val >= 10000) { const man = val / 10000; return `₩${Number.isInteger(man) ? man : man.toFixed(1)}만`; }
        return `₩${val.toLocaleString()}`;
    };

    return (
        <div className="relative w-full max-w-2xl mx-auto">
            {}
            <div className="flex justify-end mb-2 pr-2">
                <span className="bg-pet-red-light text-pet-red px-3.5 py-1 rounded-xl text-sm font-bold">
                    상위 {topPercentage}%
                </span>
            </div>

            <svg
                viewBox={`0 0 ${width} ${height + 30}`}
                className="w-full h-auto overflow-visible"
                style={{
                    clipPath: animated ? 'inset(0 0% 0 0)' : 'inset(0 100% 0 0)',
                    transition: 'clip-path 1s ease-out',
                }}
            >
                <defs>
                    <linearGradient id="curveFill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="var(--color-pet-grad-start)" stopOpacity="0.9" />
                        <stop offset="100%" stopColor="var(--color-pet-grad-end)" stopOpacity="0.6" />
                    </linearGradient>
                    <linearGradient id="rightFill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="var(--color-pet-grad-right-start)" stopOpacity="0.5" />
                        <stop offset="100%" stopColor="var(--color-pet-grad-right-end)" stopOpacity="0.3" />
                    </linearGradient>
                </defs>

                <path d={fullCurvePath} className="fill-[url(#curveFill)] stroke-none" />
                <path d={rightAreaPath} className="fill-[url(#rightFill)] stroke-none" />
                <path d={curveStrokePath} className="fill-none stroke-pet-brown-warm [stroke-width:2] [stroke-linejoin:round]" />

                {}
                <line x1={avgX} y1={baselineY} x2={avgX} y2={baselineY - peakHeight - 5}
                    className="stroke-pet-brown-warm [stroke-width:1.5] [stroke-dasharray:4_3]" />

                {}
                <line x1={myX} y1={baselineY} x2={myX} y2={myY}
                    className="stroke-pet-brown-line [stroke-width:2]" />

                {}
                <g>
                    <rect x={myX - 42} y={myY - 34} width="84" height="26" rx="13" className="fill-pet-brown-badge" />
                    <text x={myX} y={myY - 17} textAnchor="middle" className="fill-white text-[13px] font-bold">
                        나 {formatMoney(mySpending)}
                    </text>
                </g>

                {}
                <text x={avgX} y={baselineY + 20} textAnchor="middle" className="fill-pet-text-sub text-[13px] font-semibold">
                    평균 {formatMoney(averageSpending)}
                </text>
            </svg>
        </div>
    );
};

export default NormalDistributionChart;