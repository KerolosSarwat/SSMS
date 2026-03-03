import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from './contexts/AuthContext';
import {
    Stethoscope,
    LayoutDashboard,
    Calendar,
    CreditCard,
    Users,
    Settings,
    LogOut,
    Menu,
    Building,
    FileBarChart,
    BookOpen,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { Globe } from 'lucide-react';

export default function Layout() {
    const [sidebarOpen, setSidebarOpen] = useState(true);
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const { t, i18n } = useTranslation();

    useEffect(() => {
        document.body.dir = i18n.language === 'ar' ? 'rtl' : 'ltr';
    }, [i18n.language]);

    const changeLanguage = () => {
        const newLang = i18n.language === 'en' ? 'ar' : 'en';
        i18n.changeLanguage(newLang);
    };

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const userRole = user?.role || 'RECEPTIONIST';

    const navItems = [
        { icon: LayoutDashboard, label: t('nav.dashboard'), path: '/dashboard', roles: ['ALL'] },
        { icon: Calendar, label: t('nav.bookAppointment'), path: '/dashboard/book-appointment', roles: ['RECEPTIONIST', 'ADMINISTRATOR'] },
        { icon: Calendar, label: t('nav.appointments'), path: '/dashboard/appointments', roles: ['ACCOUNTANT', 'ADMINISTRATOR', 'DOCTOR', 'MANAGER', 'REVIEWER'] },
        { icon: Calendar, label: t('nav.reservations'), path: '/dashboard/reservations', roles: ['ACCOUNTANT', 'ADMINISTRATOR', 'MANAGER', 'REVIEWER'] },
        { icon: CreditCard, label: t('nav.installments'), path: '/dashboard/installments', roles: ['RECEPTIONIST', 'ACCOUNTANT', 'ADMINISTRATOR', 'MANAGER', 'REVIEWER'] },
        { icon: FileBarChart, label: t('nav.reports'), path: '/dashboard/reports', roles: ['ACCOUNTANT', 'ADMINISTRATOR', 'REVIEWER', 'MANAGER'] },
        { icon: Users, label: t('nav.users'), path: '/dashboard/users', roles: ['ADMINISTRATOR', 'MANAGER', 'REVIEWER'] },
        { icon: Stethoscope, label: t('nav.clinics'), path: '/dashboard/clinics', roles: ['ADMINISTRATOR', 'ACCOUNTANT', 'REVIEWER', 'MANAGER'] },
        { icon: Users, label: t('nav.doctors'), path: '/dashboard/doctors', roles: ['ADMINISTRATOR', 'ACCOUNTANT', 'REVIEWER', 'MANAGER'] },
        { icon: Building, label: t('nav.externalParties'), path: '/dashboard/external-parties', roles: ['ADMINISTRATOR', 'ACCOUNTANT', 'REVIEWER', 'MANAGER'] },
        { icon: Settings, label: t('nav.settings'), path: '/dashboard/settings', roles: ['ADMINISTRATOR'] },
        { icon: BookOpen, label: t('nav.manual', { defaultValue: 'User Manual' }), path: '/dashboard/manual', roles: ['ALL'] },
    ];

    const filteredNav = navItems.filter(item =>
        item.roles.includes('ALL') || item.roles.includes(userRole)
    );

    return (
        <div className="flex h-screen bg-gray-50">
            {/* Sidebar */}
            <aside className={cn(
                "bg-white border-r transition-all duration-300 flex flex-col",
                sidebarOpen ? "w-64" : "w-20"
            )}>
                <div className="p-4 flex items-center justify-between border-b">
                    <h1 className={cn("font-bold text-xl text-blue-600", !sidebarOpen && "hidden")}>{t('app.name')}</h1>
                    <Button variant="ghost" size="icon" onClick={() => setSidebarOpen(!sidebarOpen)}>
                        <Menu className="h-5 w-5" />
                    </Button>
                </div>

                <nav className="flex-1 p-4 space-y-2">
                    {filteredNav.map((item) => (
                        <Link
                            key={item.path}
                            to={item.path}
                            className="flex items-center gap-3 px-3 py-2 rounded-md text-slate-600 hover:bg-blue-50 hover:text-blue-600 transition-colors"
                        >
                            <item.icon className="h-5 w-5" />
                            {sidebarOpen && <span>{item.label}</span>}
                        </Link>
                    ))}
                </nav>

                <div className="p-4 border-t">
                    <Button
                        variant="ghost"
                        className="w-full justify-start text-red-500 hover:text-red-700 hover:bg-red-50"
                        onClick={handleLogout}
                    >
                        <LogOut className="h-5 w-5 mr-3" />
                        {sidebarOpen && t("app.logout")}
                    </Button>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 overflow-auto p-8">
                <header className="mb-8 flex justify-between items-center">
                    <div>
                        <h2 className="text-2xl font-bold text-slate-800">{t('auth.welcomeBack')}, {user?.username}</h2>
                        <p className="text-slate-500">{t('app.dashboardSubtitle')}</p>
                    </div>
                    <div className="flex items-center gap-4">
                        <Button variant="ghost" size="sm" onClick={changeLanguage} className="gap-2">
                            <Globe className="h-4 w-4" />
                            {i18n.language === 'en' ? 'Arabic' : 'English'}
                        </Button>
                        <div className="text-right">
                            <p className="text-sm font-medium text-slate-700">{user?.username}</p>
                            <p className="text-xs text-slate-500">{user?.role}</p>
                        </div>
                        <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-bold">
                            {user?.username?.substring(0, 2).toUpperCase()}
                        </div>
                    </div>
                </header>

                <Outlet />
            </main>
        </div>
    );
}
