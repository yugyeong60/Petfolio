import Link from 'next/link';
import { useRouter } from 'next/router';
import { Home, Wallet, Book, Activity, BarChart, Package } from '@/shared/components/ui/icon';

interface SidebarProps {
    isOpen: boolean;
    onClose: () => void;
    onToggle: () => void;
}

const menuItems = [
    { label: '홈', href: '/', icon: Home },
    { label: '거래 관리', href: '/account', icon: Wallet },
    { label: '가계부', href: '/ledger', icon: Book },
    { label: '생애주기', href: '/health', icon: Activity },
    { label: '리포트', href: '/report', icon: BarChart },
    { label: '소모품', href: '/supplies', icon: Package },
];

export default function Sidebar({ isOpen, onClose, onToggle }: SidebarProps) {
    const router = useRouter();

    return (
        <aside
            className={`fixed top-14 left-0 h-[calc(100vh-3.5rem)] z-50
                flex flex-col pt-4 pb-4 transition-all duration-300 ease-in-out overflow-hidden
                bg-[var(--color-pet-header-bg)] border-r border-[var(--color-pet-header-border)]
                ${isOpen ? 'w-[15rem]' : 'w-16'}`}
        >
            <nav className="flex flex-col gap-1 mt-2">
                {menuItems.map((item) => {
                    const isActive = router.pathname === item.href;
                    const IconComponent = item.icon;
                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            onClick={onClose}
                            className={`flex items-center no-underline transition-all duration-200
                                ${isActive ? 'text-[var(--color-pet-header-text)] font-semibold' : 'text-[var(--color-pet-sidebar-icon)] font-normal'}`}
                            title={item.label}
                        >
                            <div className="w-16 h-12 flex items-center justify-center shrink-0">
                                <IconComponent size="medium" />
                            </div>
                            {isOpen && <span className="whitespace-nowrap text-base">{item.label}</span>}
                        </Link>
                    );
                })}
            </nav>
        </aside>
    );
}
