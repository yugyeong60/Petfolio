import { useState } from "react";
import Header from "./Header";
import Sidebar from "./Sidebar";

interface LayoutProps {
    children: React.ReactNode;
}

export default function Layout({ children }: LayoutProps) {
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);

    const toggleSidebar = () => setIsSidebarOpen((prev) => !prev);
    const closeSidebar = () => setIsSidebarOpen(false);

    return (
        <div className="min-h-screen pt-14 bg-[var(--color-pet-layout-bg)] transition-colors duration-300">
            <Header onToggle={toggleSidebar} />
            <Sidebar isOpen={isSidebarOpen} onClose={closeSidebar} onToggle={toggleSidebar} />
            <div className={`transition-all duration-300 ${isSidebarOpen ? 'ml-60' : 'ml-16'}`}>
                <main className="p-4">
                    {children}
                </main>
            </div>
        </div>
    );
}
