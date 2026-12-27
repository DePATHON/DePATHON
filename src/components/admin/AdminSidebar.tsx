import {
  LayoutDashboard,
  ClipboardList,
  ShieldCheck,
  CheckCircle2,
  XCircle,
  Users,
  ScrollText,
  Settings,
  LogOut,
  ChevronLeft,
  ChevronRight,
  X,
} from 'lucide-react';
import type { AdminSection } from './adminTheme';

interface AdminSidebarProps {
  activeSection: AdminSection;
  onSelectSection: (section: AdminSection) => void;
  onLogout: () => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  underReviewCount: number;
}

interface NavItem {
  id: AdminSection;
  label: string;
  icon: typeof LayoutDashboard;
  badge?: number;
}

export function AdminSidebar({
  activeSection,
  onSelectSection,
  onLogout,
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
  underReviewCount,
}: AdminSidebarProps) {
  const navItems: NavItem[] = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'registrations', label: 'All Registrations', icon: ClipboardList },
    {
      id: 'verification',
      label: 'Payment Verification',
      icon: ShieldCheck,
      badge: underReviewCount > 0 ? underReviewCount : undefined,
    },
    { id: 'verified', label: 'Verified Teams', icon: CheckCircle2 },
    { id: 'rejected', label: 'Rejected Payments', icon: XCircle },
    { id: 'participants', label: 'Participants', icon: Users },
    { id: 'audit', label: 'Audit Log', icon: ScrollText },
    { id: 'settings', label: 'Admin Settings', icon: Settings },
  ];

  const handleNavClick = (id: AdminSection) => {
    onSelectSection(id);
    onCloseMobile();
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-[#070b08]/95 backdrop-blur-xl border-r border-[#1D761C]/35">
      {/* Brand Header */}
      <div className="flex items-center justify-between px-4 py-4 border-b border-[#1D761C]/25">
        <div className="flex items-center gap-3 overflow-hidden">
          <img
            src="/images/depathon-logo.png"
            alt="DEPATHON"
            className="h-8 w-8 object-contain shrink-0"
          />
          {!collapsed && (
            <div className="min-w-0">
              <p className="font-display text-sm font-bold tracking-[0.14em] text-[#DBD8CC] truncate">
                DEPATHON
              </p>
              <p className="text-[10px] font-mono-tech uppercase tracking-[0.2em] text-[#07C894]">
                Admin Ops
              </p>
            </div>
          )}
        </div>

        {/* Desktop collapse toggle */}
        <button
          type="button"
          onClick={onToggleCollapse}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          className="hidden lg:inline-flex items-center justify-center w-7 h-7 rounded-md border border-[#585855]/40 text-[#DBD8CC]/70 hover:text-[#04FC9D] hover:border-[#07C894]/50 transition-colors cursor-pointer"
        >
          {collapsed ? (
            <ChevronRight className="w-4 h-4" />
          ) : (
            <ChevronLeft className="w-4 h-4" />
          )}
        </button>

        {/* Mobile close button */}
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation"
          className="lg:hidden inline-flex items-center justify-center w-8 h-8 rounded-md border border-[#585855]/40 text-[#DBD8CC]/70 hover:text-[#04FC9D]"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Navigation Items */}
      <nav className="flex-1 overflow-y-auto py-4 px-2.5 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeSection === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNavClick(item.id)}
              title={collapsed ? item.label : undefined}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left text-sm transition-all duration-150 cursor-pointer relative ${
                isActive
                  ? 'bg-[#152416] text-[#04FC9D] border border-[#07C894]/45 shadow-[0_0_16px_rgba(7,200,148,0.14)]'
                  : 'text-[#DBD8CC]/75 hover:text-[#DBD8CC] hover:bg-[#152416]/45 border border-transparent'
              }`}
            >
              {isActive && (
                <span
                  aria-hidden="true"
                  className="absolute left-0 top-2 bottom-2 w-1 rounded-r bg-[#04FC9D]"
                />
              )}
              <Icon
                className={`w-4 h-4 shrink-0 ${
                  isActive ? 'text-[#04FC9D]' : 'text-[#DBD8CC]/60'
                }`}
              />
              {!collapsed && (
                <span className="flex-1 truncate font-medium">
                  {item.label}
                </span>
              )}
              {!collapsed && item.badge !== undefined && (
                <span className="px-2 py-0.5 rounded-full text-[10px] font-mono-tech font-semibold bg-[#B07D37]/25 text-[#B07D37] border border-[#B07D37]/50">
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Logout */}
      <div className="p-2.5 border-t border-[#1D761C]/25">
        <button
          type="button"
          onClick={onLogout}
          title={collapsed ? 'Logout' : undefined}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-red-300/85 hover:text-red-200 hover:bg-red-950/35 border border-transparent hover:border-red-500/35 transition-colors cursor-pointer"
        >
          <LogOut className="w-4 h-4 shrink-0" />
          {!collapsed && <span className="font-medium">Logout</span>}
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside
        className={`hidden lg:block shrink-0 transition-all duration-200 ${
          collapsed ? 'w-[72px]' : 'w-64'
        }`}
      >
        <div className="sticky top-0 h-screen">{sidebarContent}</div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/75 backdrop-blur-sm"
            onClick={onCloseMobile}
          />
          <aside className="relative z-10 w-72 max-w-[85vw] h-full">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
}
