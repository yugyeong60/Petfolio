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
            className={`fixed top-0 left-0 h-screen z-50
                flex flex-col pt-6 pb-4 transition-all duration-300 ease-in-out overflow-hidden
                ${isOpen ? 'w-[15rem]' : 'w-[4rem]'}`}
            style={{
                backgroundColor: '#FFF8F0',
                borderRight: '1px solid #F0E0CC',
            }}
        >
            <nav className="flex flex-col gap-2 px-2 mt-2">
                {menuItems.map((item) => {
                    const isActive = router.pathname === item.href;
                    const IconComponent = item.icon;
                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            onClick={onClose}
                            className="flex items-center transition-all duration-200 w-full"
                            style={{
                                borderRadius: '12px',
                                color: isActive ? '#5C3D2E' : '#8B7355',
                                backgroundColor: 'transparent',
                                textDecoration: 'none',
                                fontWeight: isActive ? 600 : 400,
                                flexDirection: 'row',
                                alignItems: 'center',
                                gap: '0.75rem',
                                padding: '0.75rem 0',
                                fontSize: '1rem',
                            }}
                            title={item.label}
                        >
                            <div style={{ width: '4rem', display: 'flex', justifyContent: 'center', flexShrink: 0 }}>
                                <IconComponent size="medium" />
                            </div>
                            {isOpen && <span className="whitespace-nowrap">{item.label}</span>}
                        </Link>
                    );
                })}
            </nav>
        </aside>
    );
}
