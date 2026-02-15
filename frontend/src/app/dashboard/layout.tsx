'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const navItems = [
    {
        section: 'GENERAL',
        items: [
            { icon: '📊', label: 'Dashboard', href: '/dashboard' },
            { icon: '📁', label: 'Upload Docs', href: '/dashboard/upload' },
        ],
    },
    {
        section: 'MANAGEMENT',
        items: [
            { icon: '🏗️', label: 'Projects', href: '/dashboard/projects' },
            { icon: '📋', label: 'Analyses', href: '/dashboard/analysis' },
        ],
    },
    {
        section: 'SYSTEM',
        items: [
            { icon: '⚙️', label: 'Settings', href: '/dashboard/settings' },
        ],
    },
];

export default function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const pathname = usePathname();

    return (
        <div className="dashboard-layout">
            {/* Floating Orbs */}
            <div className="floating-orbs">
                <div className="orb orb-1" />
                <div className="orb orb-2" />
                <div className="orb orb-3" />
            </div>

            {/* Sidebar */}
            <aside className="sidebar">
                <div className="sidebar-logo">
                    <div className="logo-icon">⚖️</div>
                    <span>Contract<span className="text-gradient">AI</span></span>
                </div>

                <nav className="sidebar-nav">
                    {navItems.map((section) => (
                        <div key={section.section} className="nav-section">
                            <div className="nav-section-title">{section.section}</div>
                            {section.items.map((item) => (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    className={`nav-item ${pathname === item.href ? 'active' : ''}`}
                                >
                                    <span className="nav-icon">{item.icon}</span>
                                    {item.label}
                                </Link>
                            ))}
                        </div>
                    ))}
                </nav>

                <div className="sidebar-footer">
                    <div className="user-info">
                        <div className="user-avatar">DA</div>
                        <div>
                            <div className="user-name">Demo Account</div>
                            <div className="user-role">Contract Engineer</div>
                        </div>
                    </div>
                </div>
            </aside>

            {/* Main Content */}
            <main className="main-content">
                {children}
            </main>
        </div>
    );
}
