import React from 'react';

export interface RankingEntry {
    rank: number;
    name: string;
    imageUrl: string;
    totalAmount: number;
    spending: number;
}

interface RankingPodiumProps {
    entries: RankingEntry[];
}

const RankingPodium = ({ entries }: RankingPodiumProps) => {
    const sorted = [...entries].sort((a, b) => a.rank - b.rank);
    const first = sorted.find(e => e.rank === 1);
    const second = sorted.find(e => e.rank === 2);
    const third = sorted.find(e => e.rank === 3);
    const displayOrder = [second, first, third];

    const podiumConfig: Record<number, {
        podiumH: string;
        bg: string;
        imgSize: string;
        imgBorder: string;
        nameSize: string;
        spendingLabel: string;
        spendingValue: string;
    }> = {
        1: {
            podiumH: 'h-48',
            bg: 'bg-pet-podium-1',
            imgSize: 'w-32 h-32',
            imgBorder: 'border-[5px] border-white shadow-xl',
            nameSize: 'text-2xl',
            spendingLabel: 'text-white/80',
            spendingValue: 'text-white',
        },
        2: {
            podiumH: 'h-32',
            bg: 'bg-pet-podium-2',
            imgSize: 'w-22 h-22',
            imgBorder: 'border-[3px] border-pet-podium-border-2 shadow-md',
            nameSize: 'text-xl',
            spendingLabel: 'text-pet-red',
            spendingValue: 'text-pet-text',
        },
        3: {
            podiumH: 'h-24',
            bg: 'bg-pet-podium-3',
            imgSize: 'w-20 h-20',
            imgBorder: 'border-[3px] border-pet-podium-border-3 shadow-md',
            nameSize: 'text-lg',
            spendingLabel: 'text-pet-red',
            spendingValue: 'text-pet-text',
        },
    };

    const formatAmount = (val: number) => val.toLocaleString();

    return (
        <div className="w-full max-w-2xl mx-auto">
            <div className="flex items-center gap-2 mb-8">
                <span className="text-2xl">🏆</span>
                <h2 className="text-xl font-bold text-pet-text">랭킹</h2>
            </div>

            <div className="flex items-end justify-center">
                {displayOrder.map((entry) => {
                    if (!entry) return null;
                    const config = podiumConfig[entry.rank];
                    return (
                        <div key={entry.rank} className="flex flex-col items-center flex-1">
                            <p className={`${config.nameSize} font-bold text-pet-text mb-1`}>
                                {entry.name}
                            </p>
                            <p className="text-sm text-pet-text-sub mb-3">
                                {formatAmount(entry.totalAmount)}원
                            </p>
                            <div className={`${config.imgSize} rounded-2xl overflow-hidden mb-4 ${config.imgBorder}`}>
                                <img src={entry.imageUrl} alt={entry.name} className="w-full h-full object-cover" />
                            </div>
                            <div className={`w-full ${config.podiumH} ${config.bg} rounded-t-2xl flex flex-col items-center justify-center gap-1.5 px-4`}>
                                {entry.rank === 1 && (
                                    <span className="bg-pet-badge-bg text-pet-brown-master text-xs font-extrabold tracking-wide px-4 py-1.5 rounded-lg mb-1">
                                        MASTER PAYER
                                    </span>
                                )}
                                <p className="text-sm font-bold">
                                    <span className={`${config.spendingLabel} font-semibold`}>지출 </span>
                                    <span className={config.spendingValue}>{formatAmount(entry.spending)}</span>
                                </p>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default RankingPodium;
