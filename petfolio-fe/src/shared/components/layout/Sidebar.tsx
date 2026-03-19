import Link from 'next/link';
import { useRouter } from 'next/router';
import Image from 'next/image';

// 메뉴 아이콘 PNG 이미지 import
import payIcon from '@/shared/components/ui/menu/pay.png';
import accountbookIcon from '@/shared/components/ui/menu/accountbook.png';
import healthcareIcon from '@/shared/components/ui/menu/healthcare.png';
import reportIcon from '@/shared/components/ui/menu/report.png';
import foodIcon from '@/shared/components/ui/menu/food.png';

interface SidebarProps {
    isOpen: boolean;
    onClose: () => void;
    onToggle: () => void;
}

const menuItems = [
    { label: '거래 관리', href: '/account', icon: payIcon },
    { label: '가계부', href: '/ledger', icon: accountbookIcon },
    { label: '생애주기', href: '/health', icon: healthcareIcon },
    { label: '리포트', href: '/report', icon: reportIcon },
    { label: '소모품', href: '/supplies', icon: foodIcon },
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
                                <Image
                                    src={item.icon}
                                    alt={item.label}
                                    width={28}
                                    height={28}
                                    className="object-contain"
                                    style={{ opacity: isActive ? 1 : 0.7 }}
                                />
                            </div>
                            {isOpen && <span className="whitespace-nowrap text-base">{item.label}</span>}
                        </Link>
                    );
                })}
            </nav>
        </aside>
    );
}
