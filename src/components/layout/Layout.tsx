import { Outlet, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Logo } from '../brand/Logo';
import { cn } from '../../utils/cn';
import {
  LayoutDashboard,
  Users,
  Calendar,
  FileText,
  Bell,
  Brain,
  FlaskConical,
  LogOut,
  Menu,
  ChevronDown,
  User,
  Shield,
  Stethoscope,
} from 'lucide-react';

const navigation = {
  patient: [
    { name: 'Dashboard', href: '/patient/dashboard', icon: LayoutDashboard },
    { name: 'Appointments', href: '/patient/appointments', icon: Calendar },
    { name: 'Documents', href: '/patient/documents', icon: FileText },
    { name: 'Notifications', href: '/patient/notifications', icon: Bell },
    { name: 'My Results', href: '/patient/results', icon: Brain },
    { name: 'Profile', href: '/patient/profile', icon: User },
  ],
  secretary: [
    { name: 'Dashboard', href: '/secretary/dashboard', icon: LayoutDashboard },
    { name: 'Patients', href: '/secretary/patients', icon: Users },
    { name: 'Appointments', href: '/secretary/appointments', icon: Calendar },
    { name: 'Test Results', href: '/secretary/test-results', icon: FlaskConical },
    { name: 'Documents', href: '/secretary/documents', icon: FileText },
    { name: 'Profile', href: '/secretary/profile', icon: User },
  ],
  doctor: [
    { name: 'Dashboard', href: '/doctor/dashboard', icon: LayoutDashboard },
    { name: 'Patients', href: '/doctor/patients', icon: Users },
    { name: 'Appointments', href: '/doctor/appointments', icon: Calendar },
    { name: 'Record Visit', href: '/doctor/visits/new', icon: Stethoscope },
    { name: 'Tests', href: '/doctor/tests', icon: FlaskConical },
    { name: 'Predictions', href: '/doctor/predictions', icon: Brain },
    { name: 'Profile', href: '/doctor/profile', icon: User },
  ],
};

export function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // Start each page at the top (the router keeps the previous page's scroll otherwise)
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  
  const role = user?.role || 'patient';
  const navItems = navigation[role as keyof typeof navigation] || navigation.patient;
  
  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-surface-50 lg:flex">
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 bg-white border-r border-surface-200 transition-all duration-300 ease-in-out',
          'lg:sticky lg:top-0 lg:h-screen lg:flex-shrink-0 lg:translate-x-0',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full',
          collapsed ? 'w-20' : 'w-64'
        )}
        aria-label="Main navigation"
      >
        <div className="flex h-full flex-col">
          <div className={cn('flex h-16 items-center border-b border-surface-200 px-4', collapsed && 'justify-center')}>
            <NavLink to="/" className={cn('flex items-center gap-2', collapsed && 'justify-center')}>
              <div className="w-8 h-8 rounded-lg bg-primary-600 flex items-center justify-center">
                <Brain className="w-5 h-5 text-white" />
              </div>
              {!collapsed && (
                <Logo className="text-xl" />
              )}
            </NavLink>
            <button
              onClick={() => setCollapsed(!collapsed)}
              className={cn('ml-auto p-2 rounded-lg text-surface-500 hover:bg-surface-100', collapsed && 'hidden lg:block')}
              aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              aria-expanded={!collapsed}
            >
              <ChevronDown className={cn('w-5 h-5 transition-transform', collapsed && 'rotate-180')} />
            </button>
          </div>

          <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-1" aria-label="Navigation">
            {navItems.map((item) => (
              <NavLink
                key={item.name}
                to={item.href}
                className={cn(
                  'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200',
                  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2',
                  location.pathname === item.href || location.pathname.startsWith(item.href + '/')
                    ? 'bg-primary-50 text-primary-700'
                    : 'text-surface-600 hover:bg-surface-100 hover:text-surface-900',
                  collapsed && 'justify-center px-2'
                )}
                aria-current={location.pathname === item.href || location.pathname.startsWith(item.href + '/') ? 'page' : undefined}
                title={collapsed ? item.name : undefined}
                onClick={() => setSidebarOpen(false)}
              >
                <item.icon className="w-5 h-5 flex-shrink-0" aria-hidden="true" />
                {!collapsed && <span>{item.name}</span>}
              </NavLink>
            ))}
          </nav>

          <div className={cn('border-t border-surface-200 p-4', collapsed && 'px-2')}>
            <div className={cn('flex items-center gap-3 px-3 py-2', collapsed && 'justify-center')}>
              <div className="w-9 h-9 rounded-full bg-primary-100 flex items-center justify-center flex-shrink-0">
                <User className="w-5 h-5 text-primary-600" />
              </div>
              {!collapsed && (
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-surface-900 truncate">{user?.fullName}</p>
                  <p className="text-xs text-surface-500 capitalize">{user?.role}</p>
                </div>
              )}
            </div>
            <button
              onClick={handleLogout}
              className={cn(
                'mt-3 w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium text-surface-600 hover:bg-surface-100 hover:text-surface-900 transition-colors',
                collapsed && 'justify-center px-2'
              )}
              title={collapsed ? 'Logout' : undefined}
            >
              <LogOut className="w-5 h-5 flex-shrink-0" />
              {!collapsed && <span>Logout</span>}
            </button>
          </div>
        </div>
      </aside>

      <div className="flex-1 min-w-0">
        <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-surface-200">
          <div className="flex h-16 items-center justify-between px-4 sm:px-6 lg:px-8">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg text-surface-500 hover:bg-surface-100"
              aria-label="Open menu"
            >
              <Menu className="w-6 h-6" />
            </button>
            
            <div className="flex-1 lg:flex-none">
              <h1 className={cn('text-lg font-semibold text-surface-900', collapsed && 'hidden')}>
                {navItems.find(item => location.pathname === item.href || location.pathname.startsWith(item.href + '/'))?.name || 'Dashboard'}
              </h1>
            </div>

            <div className="flex items-center gap-4">
              <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-surface-100 text-sm font-medium text-surface-700">
                <Shield className="w-4 h-4 text-primary-600" />
                <span className="capitalize">{role}</span>
              </div>
            </div>
          </div>
        </header>

        <main className="p-4 sm:p-6 lg:p-8" id="main-content">
          <Outlet />
        </main>
      </div>

      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}
    </div>
  );
}