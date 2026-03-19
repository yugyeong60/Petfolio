import { useRouter } from 'next/router';
import Link from 'next/link';
import Image from 'next/image';

// 메뉴 아이콘 PNG 이미지 import
import homeIcon from '@/shared/components/ui/menu/home.png';
import payIcon from '@/shared/components/ui/menu/pay.png';
import accountbookIcon from '@/shared/components/ui/menu/accountbook.png';
import healthcareIcon from '@/shared/components/ui/menu/healthcare.png';
import reportIcon from '@/shared/components/ui/menu/report.png';
import foodIcon from '@/shared/components/ui/menu/food.png';
import accountIcon from '@/shared/components/ui/menu/account.png';

interface LayoutProps {
    children: React.ReactNode;
}

const navItems = [
    { label: '홈', href: '/home', pngIcon: homeIcon },
    { label: '거래관리', href: '/account', pngIcon: payIcon },
    { label: '가계부', href: '/ledger', pngIcon: accountbookIcon },
    { label: '건강관리', href: '/health', pngIcon: healthcareIcon },
    { label: '식사', href: '/supplies', pngIcon: foodIcon },
    { label: '리포트', href: '/report', pngIcon: reportIcon },
];

export default function Layout({ children }: LayoutProps) {
    const router = useRouter();

    return (
        <div style={{
            minHeight: '100vh',
            background: 'var(--color-pet-layout-bg)',
            paddingBottom: '68px',
            fontFamily: '"Pretendard", "Noto Sans KR", -apple-system, sans-serif',
        }}>
            {/* 상단 헤더 — 웜 브라운 */}
            <header style={{
                position: 'sticky', top: 0, zIndex: 50,
                background: 'var(--color-pet-header-bg)',
                borderBottom: '1px solid var(--color-pet-header-border)',
                padding: '12px 20px',
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ fontSize: '1.2em' }}>🐾</span>
                    <span style={{
                        fontSize: '1.05em', fontWeight: 800,
                        color: 'var(--color-pet-header-text)',
                        letterSpacing: '-0.3px',
                    }}>
                        Petfolio
                    </span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                    <button
                        onClick={() => router.push('/mypage')}
                        style={{
                            width: '34px', height: '34px', borderRadius: '50%',
                            overflow: 'hidden', border: '2px solid var(--color-pet-border)',
                            cursor: 'pointer', padding: 0, background: 'var(--color-pet-surface)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            boxShadow: '0 1px 4px rgba(0,0,0,0.06)',
                        }}
                        type="button"
                        aria-label="마이페이지"
                    >
                        <Image
                            src={accountIcon}
                            alt="프로필"
                            width={34}
                            height={34}
                            style={{ objectFit: 'cover', borderRadius: '50%' }}
                        />
                    </button>
                </div>
            </header>

            {/* 메인 컨텐츠 */}
            <main style={{ padding: '12px 16px 16px' }}>
                {children}
            </main>

            {/* 하단 탭 — 웜 브라운 */}
            <nav style={{
                position: 'fixed', bottom: 0, left: 0, right: 0,
                background: 'var(--color-pet-header-bg)',
                borderTop: '1px solid var(--color-pet-header-border)',
                display: 'flex', justifyContent: 'space-around',
                alignItems: 'center',
                height: '62px', zIndex: 50,
            }}>
                {navItems.map((item) => {
                    const isActive = router.pathname === item.href;
                    return (
                        <Link key={item.href} href={item.href} style={{
                            display: 'flex', flexDirection: 'column', alignItems: 'center',
                            gap: '2px', textDecoration: 'none',
                            padding: '4px 0', minWidth: '48px',
                        }}>
                            <Image
                                src={item.pngIcon}
                                alt={item.label}
                                width={24}
                                height={24}
                                style={{
                                    objectFit: 'contain',
                                    opacity: isActive ? 1 : 0.4,
                                    transition: 'opacity 0.15s',
                                }}
                            />
                            <span style={{
                                fontSize: '0.58em', fontWeight: isActive ? 700 : 500,
                                color: isActive ? 'var(--color-pet-header-text)' : 'var(--color-pet-text-muted)',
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
