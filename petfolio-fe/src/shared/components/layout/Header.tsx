import { useRouter } from 'next/router';
import { Menu } from '@/shared/components/ui/icon';

const pageTitles: Record<string, string> = {
    '/': '홈',
    '/account': '거래 관리',
    '/ledger': '가계부',
    '/health': '생애주기',
    '/report': '리포트',
    '/supplies': '소모품',
};

interface HeaderProps {
    onToggle: () => void;
}

export default function Header({ onToggle }: HeaderProps) {
    const router = useRouter();
    const title = pageTitles[router.pathname] ?? 'Petfolio';

    return (
        <header
            className="flex items-center h-14 z-[60]"
            style={{
                backgroundColor: '#FFF8F0',
                borderBottom: '1px solid #F0E0CC',
            }}
        >
            {/* 햄버거 버튼 — 사이드바 w-24 영역과 동일한 위치 */}
            <div
                className="flex-shrink-0 flex justify-center items-center"
                style={{ width: '4rem' }}
            >
                <button
                    onClick={onToggle}
                    className="p-1.5 bg-transparent border-none cursor-pointer transition-colors"
                    aria-label="메뉴 토글"
                    style={{ color: '#8B7355', outline: 'none' }}
                >
                    <Menu size="medium" />
                </button>
            </div>

            {/* 로고 */}
            <div className="flex items-center gap-2">
                <span className="text-2xl">🐕</span>
                <h2
                    className="text-xl font-bold"
                    style={{ color: '#5C3D2E' }}
                >
                    Petfolio
                </h2>
            </div>

            {/* 페이지 제목 (중앙) */}
            <div className="flex-1 text-center ml-4">
                <span
                    className="text-lg font-semibold"
                    style={{ color: '#5C3D2E' }}
                >
                    {title}
                </span>
            </div>

            <div className="w-10" />
        </header>
    );
}
