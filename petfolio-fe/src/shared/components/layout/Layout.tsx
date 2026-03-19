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
        <div className="min-h-screen bg-[var(--color-pet-layout-bg)] pb-[68px] font-[Pretendard,'Noto_Sans_KR',-apple-system,sans-serif]">
            {/* 상단 헤더 — 웜 브라운 */}
            <header className="sticky top-0 z-50 bg-[var(--color-pet-header-bg)] border-b border-[var(--color-pet-header-border)] px-5 py-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <span className="text-[1.2em]">🐾</span>
                    <span className="text-[1.05em] font-extrabold text-[var(--color-pet-header-text)] tracking-tight">
                        Petfolio
                    </span>
                </div>
                <div className="flex items-center gap-3.5">
                    <button
                        onClick={() => router.push('/mypage')}
                        className="w-[34px] h-[34px] rounded-full overflow-hidden border-2 border-[var(--color-pet-border)] cursor-pointer p-0 bg-[var(--color-pet-surface)] flex items-center justify-center shadow-[0_1px_4px_rgba(0,0,0,0.06)]"
                        type="button"
                        aria-label="마이페이지"
                    >
                        <Image
                            src={accountIcon}
                            alt="프로필"
                            width={34}
                            height={34}
                            className="object-cover rounded-full"
                        />
                    </button>
                </div>
            </header>

            {/* 메인 컨텐츠 */}
            <main className="px-4 pt-3 pb-4">
                {children}
            </main>

            {/* 하단 탭 — 웜 브라운 */}
            <nav className="fixed bottom-0 left-0 right-0 bg-[var(--color-pet-header-bg)] border-t border-[var(--color-pet-header-border)] flex justify-around items-center h-[62px] z-50">
                {navItems.map((item) => {
                    const isActive = router.pathname === item.href;
                    return (
                        <Link key={item.href} href={item.href}
                            className="flex flex-col items-center gap-0.5 no-underline py-1 min-w-[48px]">
                            <Image
                                src={item.pngIcon}
                                alt={item.label}
                                width={24}
                                height={24}
                                className="object-contain transition-opacity duration-150"
                                style={{ opacity: isActive ? 1 : 0.4 }}
                            />
                            <span
                                className="text-[0.58em] mt-px"
                                style={{
                                    fontWeight: isActive ? 700 : 500,
                                    color: isActive ? 'var(--color-pet-header-text)' : 'var(--color-pet-text-muted)',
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
