import { useRouter } from 'next/router';
import Link from 'next/link';
import Image from 'next/image';

import homeIcon from '@/shared/components/ui/menu/home.png';
import payIcon from '@/shared/components/ui/menu/pay.png';
import accountbookIcon from '@/shared/components/ui/menu/account_expendables.png';
import healthcareIcon from '@/shared/components/ui/menu/healty.png';
import reportIcon from '@/shared/components/ui/menu/account_report.png';
import suppliesIcon from '@/shared/components/ui/menu/account_expendables.png';
import accountIcon from '@/shared/components/ui/account/account.png';
import { useUser } from '@/features/user/context/UserContext';

interface LayoutProps {
    children: React.ReactNode;
}

const navItems = [
    { label: '홈', href: '/home', pngIcon: homeIcon },
    { label: '거래관리', href: '/account', pngIcon: payIcon },
    { label: '가계부', href: '/ledger', pngIcon: accountbookIcon },
    { label: '애완동물', href: '/health', pngIcon: healthcareIcon },
    { label: '소모품', href: '/supplies', pngIcon: suppliesIcon },
    { label: '리포트', href: '/report', pngIcon: reportIcon },
];

export default function Layout({ children }: LayoutProps) {
    const router = useRouter();
    const { user } = useUser();

    return (
        <div className="min-h-screen bg-[var(--color-pet-layout-bg)] pb-[68px] font-[Pretendard,'Noto_Sans_KR',-apple-system,sans-serif]">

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
                        className="flex items-center gap-2 pl-1.5 pr-3 py-1.5 rounded-full cursor-pointer bg-[var(--color-pet-surface)] hover:bg-gray-100 transition-colors border border-[var(--color-pet-border)] shadow-[0_1px_4px_rgba(0,0,0,0.06)]"
                        type="button"
                        aria-label="마이페이지"
                    >
                        <div className="w-[28px] h-[28px] rounded-full overflow-hidden flex items-center justify-center shrink-0 border border-gray-200 bg-white">
                            {user?.imageUrl ? (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img
                                    src={user.imageUrl}
                                    alt="프로필"
                                    className="w-full h-full object-cover"
                                />
                            ) : (
                                <Image
                                    src={accountIcon}
                                    alt="프로필"
                                    width={28}
                                    height={28}
                                    className="object-cover"
                                />
                            )}
                        </div>
                        <span className="text-[0.9rem] font-bold text-[var(--color-pet-header-text)] max-w-[100px] truncate">
                            {user?.nickname || '사용자'}
                        </span>
                    </button>
                </div>
            </header>

            <main className="relative px-4 pt-3 pb-4">
                {children}
            </main>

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
