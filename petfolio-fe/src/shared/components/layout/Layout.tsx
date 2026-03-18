import { useRouter } from 'next/router';
import Link from 'next/link';

interface LayoutProps {
    children: React.ReactNode;
}

const navItems = [
    { label: '홈', href: '/home', icon: '🏠', activeIcon: '🏠' },
    { label: '거래내역', href: '/account', icon: '💳', activeIcon: '💳' },
    { label: '가계부', href: '/ledger', icon: '📒', activeIcon: '📒' },
    { label: '리포트', href: '/report', icon: '📊', activeIcon: '📊' },
    { label: '전체', href: '/mypage', icon: '☰', activeIcon: '☰' },
];

export default function Layout({ children }: LayoutProps) {
    const router = useRouter();

    return (
        <div style={{
            minHeight: '100vh',
            background: '#f3f4f6',
            paddingBottom: '68px',
            fontFamily: '"Pretendard", "Noto Sans KR", -apple-system, sans-serif',
        }}>
            {/* 상단 바 — 토스 스타일 */}
            <header style={{
                position: 'sticky', top: 0, zIndex: 50,
                background: '#ffffff',
                padding: '10px 20px',
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <span style={{ fontSize: '1.1em' }}>🐾</span>
                    <span style={{
                        fontSize: '0.82em', fontWeight: 600, color: '#8e8e93',
                        background: '#f3f4f6', padding: '4px 10px', borderRadius: '8px',
                    }}>
                        할 일
                    </span>
                    <span style={{ fontSize: '0.72em', color: '#c7c7cc' }}>›</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                    <span style={{ fontSize: '1.1em', cursor: 'pointer' }}>🔔</span>
                </div>
            </header>

            {/* 메인 컨텐츠 */}
            <main style={{ padding: '8px 16px 16px' }}>
                {children}
            </main>

            {/* 하단 탭 — 토스와 동일한 구조 */}
            <nav style={{
                position: 'fixed', bottom: 0, left: 0, right: 0,
                background: '#ffffff',
                borderTop: '1px solid #f0f0f2',
                display: 'flex', justifyContent: 'space-around',
                alignItems: 'center',
                height: '60px', zIndex: 50,
            }}>
                {navItems.map((item) => {
                    const isActive = router.pathname === item.href;
                    return (
                        <Link key={item.href} href={item.href} style={{
                            display: 'flex', flexDirection: 'column', alignItems: 'center',
                            gap: '1px', textDecoration: 'none',
                            padding: '4px 0', minWidth: '56px',
                        }}>
                            <span style={{
                                fontSize: '1.4em',
                                opacity: isActive ? 1 : 0.35,
                                transition: 'opacity 0.15s',
                            }}>
                                {item.icon}
                            </span>
                            <span style={{
                                fontSize: '0.6em', fontWeight: isActive ? 700 : 500,
                                color: isActive ? '#1a1a2e' : '#8e8e93',
                                marginTop: '1px',
                            }}>
                                {item.label}
                            </span>
                        </Link>
                    );
                })}
            </nav>
        </div>
    );
}
