import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from './contexts/AuthContext';
import {
    Stethoscope,
    CalendarPlus,
    CalendarCheck,
    CalendarDays,
    CreditCard,
    Users,
    Settings,
    LogOut,
    Menu,
    Building,
    FileBarChart,
    BookOpen,
    Bed,
    UserPlus,
    DoorOpen,
    Box,
    Terminal,
    Shield,
    ListFilter,
    Zap,
    Home,
    Clock,
    TrendingUp,
    Wallet,
    Globe,
    BarChart3,
    ChevronDown
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

// Icon used for each accordion category header
const categoryIcons: Record<string, React.ComponentType<{ className?: string }>> = {
    externalClinics: CalendarPlus,
    inpatient: Bed,
    financial: Wallet,
    reports: BarChart3,
    management: Settings,
    system: Terminal,
    help: BookOpen,
};

export default function Layout() {
    const [sidebarOpen, setSidebarOpen] = useState(true);
    const [expandedCats, setExpandedCats] = useState<Record<string, boolean>>({});
    const location = useLocation();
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

    const navItems = [
        // Dashboard (standalone – always at top)
        { icon: Home, label: t('nav.dashboard'), path: '/dashboard', roles: ['ALL'], category: 'dashboard', component: 'DASHBOARD' },

        // External Clinics — Booking, Appointments, Reservations, Installments
        { icon: CalendarPlus, label: t('nav.bookAppointment'), path: '/dashboard/book-appointment', roles: ['RECEPTIONIST', 'ADMINISTRATOR'], category: 'externalClinics', component: 'BOOK_APPOINTMENT' },
        { icon: CalendarCheck, label: t('nav.appointments'), path: '/dashboard/appointments', roles: ['ACCOUNTANT', 'ADMINISTRATOR', 'DOCTOR', 'MANAGER', 'REVIEWER'], category: 'externalClinics', component: 'APPOINTMENTS' },
        { icon: CalendarDays, label: t('nav.reservations'), path: '/dashboard/reservations', roles: ['ACCOUNTANT', 'ADMINISTRATOR', 'MANAGER', 'REVIEWER'], category: 'externalClinics', component: 'RESERVATIONS' },
        { icon: CreditCard, label: t('nav.installments'), path: '/dashboard/installments', roles: ['RECEPTIONIST', 'ACCOUNTANT', 'ADMINISTRATOR', 'MANAGER', 'REVIEWER'], category: 'externalClinics', component: 'INSTALLMENTS' },

        // Inpatient (Hospital) — Admissions, Bed Map, Surgery Packages, Inventory, Rooms
        { icon: UserPlus, label: t('nav.hmsAdmission'), path: '/dashboard/hms/admission', roles: ['RECEPTIONIST', 'ADMINISTRATOR'], category: 'inpatient', component: 'HMS_ADMISSION' },
        { icon: Bed, label: t('nav.hmsBedMap'), path: '/dashboard/hms/bed-map', roles: ['RECEPTIONIST', 'ADMINISTRATOR', 'MANAGER', 'ACCOUNTANT'], category: 'inpatient', component: 'HMS_BED_MAP' },
        { icon: Clock, label: t('nav.hmsAdmissionsHistory'), path: '/dashboard/hms/admissions-history', roles: ['RECEPTIONIST', 'ADMINISTRATOR', 'ACCOUNTANT', 'MANAGER', 'REVIEWER'], category: 'inpatient', component: 'HMS_ADMISSIONS_HISTORY' },
        { icon: ListFilter, label: t('nav.hmsSurgeryPackages'), path: '/dashboard/hms/surgery-packages', roles: ['ACCOUNTANT', 'ADMINISTRATOR', 'MANAGER'], category: 'inpatient', component: 'HMS_SURGERY_PACKAGES' },
        { icon: Box, label: t('nav.hmsInventory'), path: '/dashboard/hms/inventory', roles: ['ACCOUNTANT', 'ADMINISTRATOR', 'MANAGER'], category: 'inpatient', component: 'HMS_INVENTORY' },
        { icon: DoorOpen, label: t('nav.hmsRooms'), path: '/dashboard/hms/rooms', roles: ['ADMINISTRATOR', 'MANAGER'], category: 'inpatient', component: 'HMS_ROOMS' },

        // Financial — Surgery Financials, Quick Payment, Shift Handover
        { icon: TrendingUp, label: t('nav.surgeryFinancials', { defaultValue: 'Surgery Financials' }), path: '/dashboard/hms/surgery-financials', roles: ['ADMINISTRATOR', 'ACCOUNTANT'], category: 'financial', component: 'SURGERY_FINANCIALS' },
        { icon: Wallet, label: t('nav.hmsQuickPayment', { defaultValue: 'Quick Payment' }), path: '/dashboard/hms/quick-payment', roles: ['RECEPTIONIST', 'ACCOUNTANT', 'ADMINISTRATOR'], category: 'financial', component: 'HMS_QUICK_PAYMENT' },
        { icon: Wallet, label: t('shift.title', { defaultValue: 'Shift Handover' }), path: '/dashboard/hms/shifts', roles: ['RECEPTIONIST', 'ACCOUNTANT', 'ADMINISTRATOR'], category: 'financial', component: 'HMS_SHIFTS' },

        // Reports — HMS Reports, Doctor Revenue, Clinic Reports
        { icon: BarChart3, label: t('nav.hmsReports'), path: '/dashboard/hms/reports', roles: ['ACCOUNTANT', 'ADMINISTRATOR', 'MANAGER', 'REVIEWER'], category: 'reports', component: 'HMS_REPORTS' },
        { icon: TrendingUp, label: t('nav.hmsDoctorRevenueReport', { defaultValue: 'Doctor Revenue' }), path: '/dashboard/hms/doctor-revenue-report', roles: ['ACCOUNTANT', 'ADMINISTRATOR', 'MANAGER', 'REVIEWER'], category: 'reports', component: 'HMS_DOCTOR_REVENUE_REPORT' },
        { icon: FileBarChart, label: t('nav.reports'), path: '/dashboard/reports', roles: ['ACCOUNTANT', 'ADMINISTRATOR', 'REVIEWER', 'MANAGER'], category: 'reports', component: 'REPORTS' },

        // Management & Configuration — Doctors, Clinics, External Parties, Services, Surgery Roles
        { icon: Users, label: t('nav.doctors'), path: '/dashboard/doctors', roles: ['ADMINISTRATOR', 'ACCOUNTANT', 'REVIEWER', 'MANAGER'], category: 'management', component: 'DOCTORS' },
        { icon: Stethoscope, label: t('nav.clinics'), path: '/dashboard/clinics', roles: ['ADMINISTRATOR', 'ACCOUNTANT', 'REVIEWER', 'MANAGER'], category: 'management', component: 'CLINICS' },
        { icon: Building, label: t('nav.externalParties'), path: '/dashboard/external-parties', roles: ['ADMINISTRATOR', 'ACCOUNTANT', 'REVIEWER', 'MANAGER'], category: 'management', component: 'EXTERNAL_PARTIES' },
        { icon: Zap, label: t('nav.hmsServices'), path: '/dashboard/hms/services', roles: ['ACCOUNTANT', 'ADMINISTRATOR', 'MANAGER'], category: 'management', component: 'HMS_SERVICES' },
        { icon: Shield, label: t('nav.hmsSurgeryRoles'), path: '/dashboard/hms/surgery-roles', roles: ['ADMINISTRATOR', 'MANAGER'], category: 'management', component: 'HMS_SURGERY_ROLES' },

        // System — Users, Audit Logs, Settings
        { icon: Users, label: t('nav.users'), path: '/dashboard/users', roles: ['ADMINISTRATOR', 'MANAGER', 'REVIEWER'], category: 'system', component: 'USERS' },
        { icon: Terminal, label: t('nav.auditLogs'), path: '/dashboard/audit-logs', roles: ['ADMINISTRATOR', 'MANAGER', 'REVIEWER'], category: 'system', component: 'AUDIT_LOGS' },
        { icon: Settings, label: t('nav.settings'), path: '/dashboard/settings', roles: ['ADMINISTRATOR'], category: 'system', component: 'SETTINGS' },

        // Help & Support
        { icon: BookOpen, label: t('nav.manual'), path: '/dashboard/manual', roles: ['ALL'], category: 'help', component: 'MANUAL' },
    ];

    const { hasPermission } = useAuth();

    const filteredNav = navItems.filter(item =>
        item.roles.includes('ALL') || hasPermission(item.component, 'canView')
    );

    const categories = ['dashboard', 'externalClinics', 'inpatient', 'financial', 'reports', 'management', 'system', 'help'];

    return (
        <div className="flex h-screen bg-gray-50 overflow-hidden">
            {/* Mobile dark overlay – tap to close */}
            {sidebarOpen && (
                <div
                    className="fixed inset-0 bg-black/50 z-40 lg:hidden"
                    onClick={() => setSidebarOpen(false)}
                />
            )}

            {/* ── Sidebar ─────────────────────────────────────────────────────── */}
            <aside
                style={{ width: sidebarOpen ? '256px' : '72px' }}
                className={cn(
                    // Always a flex column; width is driven by inline style so it animates
                    'flex flex-col bg-white border-r border-slate-200',
                    'transition-[width] duration-300 ease-in-out overflow-hidden',
                    // Desktop: static in flow; Mobile: fixed overlay
                    'lg:relative lg:translate-x-0 lg:z-auto',
                    'fixed inset-y-0 left-0 z-50',
                    // On mobile only: slide off-screen when closed
                    !sidebarOpen && '-translate-x-full lg:translate-x-0'
                )}
            >
                {/* Header row */}
                <div className="flex items-center justify-between h-16 px-4 border-b border-slate-100 flex-shrink-0">
                    {/* App name – fades & shrinks when collapsed */}
                    <span
                        className={cn(
                            'font-bold text-lg text-blue-600 whitespace-nowrap transition-all duration-300 overflow-hidden',
                            sidebarOpen ? 'opacity-100 max-w-[160px]' : 'opacity-0 max-w-0'
                        )}
                    >
                        {t('app.name')}
                    </span>

                    {/* Toggle button (desktop only – mobile uses the header button) */}
                    <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => setSidebarOpen(prev => !prev)}
                        className="h-9 w-9 flex-shrink-0 hidden lg:inline-flex"
                        aria-label={sidebarOpen ? 'Collapse sidebar' : 'Expand sidebar'}
                    >
                        <Menu className="h-5 w-5" />
                    </Button>
                </div>

                {/* Nav links */}
                <nav className="flex-1 py-3 overflow-y-auto overflow-x-hidden custom-scrollbar">
                    {categories.map(cat => {
                        const items = filteredNav.filter(item => item.category === cat);
                        if (items.length === 0) return null;

                        // Dashboard is rendered as a standalone link, not an accordion
                        if (cat === 'dashboard') {
                            return items.map(item => (
                                <div key={item.path} className="px-2 mb-1">
                                    <Link
                                        to={item.path}
                                        title={!sidebarOpen ? item.label : undefined}
                                        aria-label={item.label}
                                        className={cn(
                                            'flex items-center gap-3 py-2.5 rounded-lg transition-colors group',
                                            'focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500',
                                            location.pathname === item.path
                                                ? 'bg-blue-50 text-blue-600 font-semibold'
                                                : 'text-slate-600 hover:bg-blue-50 hover:text-blue-600',
                                            sidebarOpen ? 'px-3' : 'px-0 justify-center'
                                        )}
                                        onClick={() => {
                                            if (window.innerWidth < 1024) setSidebarOpen(false);
                                        }}
                                    >
                                        <item.icon className="h-5 w-5 flex-shrink-0 transition-transform group-hover:scale-110" />
                                        {sidebarOpen && (
                                            <span className="text-sm font-medium whitespace-nowrap overflow-hidden text-ellipsis">
                                                {item.label}
                                            </span>
                                        )}
                                    </Link>
                                </div>
                            ));
                        }

                        // Determine if this category is expanded
                        const isActive = items.some(item => location.pathname.startsWith(item.path));
                        const isExpanded = expandedCats[cat] ?? isActive;
                        const CatIcon = categoryIcons[cat];

                        return (
                            <div key={cat} className="mb-1">
                                {/* Accordion header */}
                                {sidebarOpen ? (
                                    <button
                                        type="button"
                                        onClick={() => setExpandedCats(prev => ({ ...prev, [cat]: !isExpanded }))}
                                        className={cn(
                                            'w-full flex items-center gap-3 px-4 py-2 text-left rounded-lg transition-colors',
                                            'hover:bg-slate-50 group',
                                            isActive ? 'text-blue-600' : 'text-slate-500'
                                        )}
                                        aria-expanded={isExpanded}
                                    >
                                        {CatIcon && <CatIcon className="h-4 w-4 flex-shrink-0" />}
                                        <span className="flex-1 text-xs font-bold uppercase tracking-widest whitespace-nowrap overflow-hidden text-ellipsis">
                                            {t(`nav.categories.${cat}`)}
                                        </span>
                                        <ChevronDown
                                            className={cn(
                                                'h-3.5 w-3.5 flex-shrink-0 transition-transform duration-200',
                                                isExpanded ? 'rotate-0' : '-rotate-90'
                                            )}
                                        />
                                    </button>
                                ) : (
                                    <div className="h-px bg-slate-100 mx-3 mb-2 mt-2" />
                                )}

                                {/* Collapsible children */}
                                <div
                                    className={cn(
                                        'overflow-hidden transition-all duration-200 ease-in-out',
                                        sidebarOpen
                                            ? isExpanded ? 'max-h-[500px] opacity-100' : 'max-h-0 opacity-0'
                                            : 'max-h-[500px] opacity-100'
                                    )}
                                >
                                    <div className={cn('px-2 space-y-0.5', sidebarOpen && 'ml-2')}>
                                        {items.map(item => (
                                            <Link
                                                key={item.path}
                                                to={item.path}
                                                title={!sidebarOpen ? item.label : undefined}
                                                aria-label={item.label}
                                                className={cn(
                                                    'flex items-center gap-3 py-2 rounded-lg transition-colors group',
                                                    'focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500',
                                                    location.pathname.startsWith(item.path)
                                                        ? 'bg-blue-50 text-blue-600 font-semibold'
                                                        : 'text-slate-600 hover:bg-blue-50 hover:text-blue-600',
                                                    sidebarOpen ? 'px-3' : 'px-0 justify-center'
                                                )}
                                                onClick={() => {
                                                    if (window.innerWidth < 1024) setSidebarOpen(false);
                                                }}
                                            >
                                                <item.icon className="h-4.5 w-4.5 flex-shrink-0 transition-transform group-hover:scale-110" />
                                                {sidebarOpen && (
                                                    <span className="text-sm font-medium whitespace-nowrap overflow-hidden text-ellipsis">
                                                        {item.label}
                                                    </span>
                                                )}
                                            </Link>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </nav>

                {/* Logout */}
                <div className="p-3 border-t border-slate-100 flex-shrink-0">
                    <Button
                        variant="ghost"
                        title={!sidebarOpen ? t('app.logout') : undefined}
                        aria-label="Logout"
                        className={cn(
                            'w-full text-red-500 hover:text-red-700 hover:bg-red-50 transition-colors',
                            sidebarOpen ? 'justify-start gap-3 px-3' : 'justify-center px-0'
                        )}
                        onClick={handleLogout}
                    >
                        <LogOut className="h-5 w-5 flex-shrink-0" />
                        {sidebarOpen && (
                            <span className="text-sm font-medium whitespace-nowrap">{t('app.logout')}</span>
                        )}
                    </Button>
                </div>
            </aside>

            {/* ── Main ────────────────────────────────────────────────────────── */}
            <main className="flex-1 flex flex-col overflow-hidden min-w-0">
                {/* Top header bar */}
                <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-4 md:px-6 flex-shrink-0">
                    <div className="flex items-center gap-3">
                        {/* Mobile menu toggle */}
                        <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => setSidebarOpen(prev => !prev)}
                            className="h-9 w-9 lg:hidden"
                            aria-label={sidebarOpen ? 'Close sidebar' : 'Open sidebar'}
                        >
                            <Menu className="h-5 w-5" />
                        </Button>

                        <div>
                            <h2 className="text-base md:text-lg font-bold text-slate-800">
                                {t('auth.welcomeBack')}, {user?.username}
                            </h2>
                            <p className="text-xs text-slate-500 hidden sm:block">{t('app.dashboardSubtitle')}</p>
                        </div>
                    </div>

                    <div className="flex items-center gap-2 md:gap-4">
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={changeLanguage}
                            className="gap-1.5 h-9 touch-manipulation"
                            aria-label={`Switch language. Current: ${i18n.language === 'en' ? 'English' : 'Arabic'}`}
                        >
                            <Globe className="h-4 w-4" />
                            <span className="hidden sm:inline text-sm">{i18n.language === 'en' ? 'Arabic' : 'English'}</span>
                            <span className="sm:hidden text-sm">{i18n.language === 'en' ? 'AR' : 'EN'}</span>
                        </Button>

                        <div className="hidden sm:block text-right">
                            <p className="text-sm font-medium text-slate-700">{user?.username}</p>
                            <p className="text-xs text-slate-500">{user?.role}</p>
                        </div>

                        <div
                            className="h-9 w-9 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-bold text-sm border-2 border-blue-200"
                            role="img"
                            aria-label={`User avatar for ${user?.username}`}
                        >
                            {user?.username?.substring(0, 2).toUpperCase()}
                        </div>
                    </div>
                </header>

                {/* Page content */}
                <div className="flex-1 overflow-auto p-4 md:p-6 lg:p-8">
                    <div className="max-w-7xl mx-auto">
                        <Outlet />
                    </div>
                </div>
            </main>
        </div>
    );
}
