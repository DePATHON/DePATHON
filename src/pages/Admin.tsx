import { useCallback, useEffect, useState } from 'react';
import { Menu, RefreshCw, ShieldAlert } from 'lucide-react';
import type {
  AdminSession,
  AuditLogEntry,
  RegistrationRecord,
} from '../types/registration';
import {
  deleteRegistration,
  getAdminSession,
  isDevMockMode,
  listAuditLogs,
  listRegistrations,
  rejectPayment,
  signInAdmin,
  signOutAdmin,
  verifyPayment,
} from '../services/registrationService';
import type { AdminSection } from '../components/admin/adminTheme';
import { AdminLogin } from '../components/admin/AdminLogin';
import { AdminSidebar } from '../components/admin/AdminSidebar';
import { OverviewSection } from '../components/admin/OverviewSection';
import { RegistrationsTable } from '../components/admin/RegistrationsTable';
import {
  PaymentVerificationCenter,
  type VerificationTab,
} from '../components/admin/PaymentVerificationCenter';
import { ParticipantsDirectory } from '../components/admin/ParticipantsDirectory';
import { AuditLogView } from '../components/admin/AuditLogView';
import { AdminSettingsView } from '../components/admin/AdminSettingsView';
import { RegistrationDetailsModal } from '../components/admin/RegistrationDetailsModal';
import {
  DeleteTeamConfirmDialog,
  RejectReasonDialog,
  ScreenshotLightbox,
  VerifyConfirmDialog,
} from '../components/admin/VerificationDialogs';

export function Admin() {
  const [session, setSession] = useState<AdminSession | null>(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  const [registrations, setRegistrations] = useState<RegistrationRecord[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([]);
  const [isLoadingData, setIsLoadingData] = useState(false);
  const [dataError, setDataError] = useState<string | null>(null);

  const [activeSection, setActiveSection] = useState<AdminSection>('overview');
  const [verificationTab, setVerificationTab] =
    useState<VerificationTab>('UNDER_REVIEW');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [selectedRegistration, setSelectedRegistration] =
    useState<RegistrationRecord | null>(null);
  const [verifyTarget, setVerifyTarget] = useState<RegistrationRecord | null>(
    null,
  );
  const [rejectTarget, setRejectTarget] = useState<RegistrationRecord | null>(
    null,
  );
  const [deleteTarget, setDeleteTarget] = useState<RegistrationRecord | null>(
    null,
  );
  const [isModerating, setIsModerating] = useState(false);
  const [zoomedScreenshot, setZoomedScreenshot] = useState<{
    src: string;
    regNumber: string;
  } | null>(null);
  const [toast, setToast] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const devMock = isDevMockMode();

  const showToast = useCallback(
    (type: 'success' | 'error', message: string) => {
      setToast({ type, message });
      window.setTimeout(() => {
        setToast((prev) => (prev?.message === message ? null : prev));
      }, 4500);
    },
    [],
  );

  const loadAdminData = useCallback(async () => {
    setIsLoadingData(true);
    setDataError(null);
    try {
      const [regs, logs] = await Promise.all([
        listRegistrations(),
        listAuditLogs(),
      ]);
      setRegistrations(regs);
      setAuditLogs(logs);
      setSelectedRegistration((prev) =>
        prev ? regs.find((r) => r.id === prev.id) ?? null : null,
      );
    } catch (err) {
      setDataError(
        err instanceof Error ? err.message : 'Failed to load admin records.',
      );
    } finally {
      setIsLoadingData(false);
    }
  }, []);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const existing = await getAdminSession();
        if (!mounted) return;
        setSession(existing);
        if (existing) {
          await loadAdminData();
        }
      } finally {
        if (mounted) setAuthChecked(true);
      }
    })();
    return () => {
      mounted = false;
    };
  }, [loadAdminData]);

  const handleLogin = async (email: string, password: string) => {
    setIsLoggingIn(true);
    setAuthError(null);
    try {
      const newSession = await signInAdmin(email, password);
      setSession(newSession);
      await loadAdminData();
    } catch (err) {
      setAuthError(
        err instanceof Error ? err.message : 'Invalid admin credentials.',
      );
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await signOutAdmin();
    setSession(null);
    setRegistrations([]);
    setAuditLogs([]);
    setSelectedRegistration(null);
  };

  const handleSelectSection = (section: AdminSection) => {
    setActiveSection(section);
    if (section === 'verification') {
      setVerificationTab('UNDER_REVIEW');
    } else if (section === 'verified') {
      setVerificationTab('VERIFIED');
    } else if (section === 'rejected') {
      setVerificationTab('REJECTED');
    }
  };

  const handleConfirmVerify = async () => {
    if (!verifyTarget || !session) return;
    setIsModerating(true);
    try {
      const updated = await verifyPayment(verifyTarget.id, session.adminId);
      await loadAdminData();
      setVerifyTarget(null);
      showToast(
        'success',
        `Payment verified for ${updated.registrationNumber} (${updated.leaderName}).`,
      );
    } catch (err) {
      showToast(
        'error',
        err instanceof Error ? err.message : 'Failed to verify payment.',
      );
    } finally {
      setIsModerating(false);
    }
  };

  const handleConfirmReject = async (reason: string) => {
    if (!rejectTarget || !session) return;
    setIsModerating(true);
    try {
      const updated = await rejectPayment(
        rejectTarget.id,
        session.adminId,
        reason,
      );
      await loadAdminData();
      setRejectTarget(null);
      showToast(
        'success',
        `Payment rejected for ${updated.registrationNumber}.`,
      );
    } catch (err) {
      showToast(
        'error',
        err instanceof Error ? err.message : 'Failed to reject payment.',
      );
    } finally {
      setIsModerating(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget || !session) return;
    setIsModerating(true);
    try {
      const deletedNumber = deleteTarget.registrationNumber;
      const deletedLeader = deleteTarget.leaderName;
      await deleteRegistration(deleteTarget.id);
      await loadAdminData();
      setDeleteTarget(null);
      showToast(
        'success',
        `Deleted team ${deletedNumber} (${deletedLeader}) from Supabase.`,
      );
    } catch (err) {
      showToast(
        'error',
        err instanceof Error ? err.message : 'Failed to delete team.',
      );
    } finally {
      setIsModerating(false);
    }
  };

  if (!authChecked) {
    return (
      <div className="min-h-screen bg-[#050606] text-[#DBD8CC] flex items-center justify-center font-mono-tech text-xs tracking-[0.2em] uppercase">
        Initializing Command Center...
      </div>
    );
  }

  if (!session) {
    return (
      <AdminLogin
        onLogin={handleLogin}
        errorMessage={authError}
        isSubmitting={isLoggingIn}
      />
    );
  }

  const underReviewCount = registrations.filter(
    (r) => r.paymentStatus === 'UNDER_REVIEW',
  ).length;

  return (
    <div className="min-h-screen bg-[#050606] text-[#DBD8CC] flex relative">
      {/* Ambient Doomsday Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_15%_10%,rgba(29,118,28,0.14),transparent_45%),radial-gradient(circle_at_85%_85%,rgba(176,125,55,0.06),transparent_45%)]"
      />

      <AdminSidebar
        activeSection={activeSection}
        onSelectSection={handleSelectSection}
        onLogout={handleLogout}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        underReviewCount={underReviewCount}
      />

      <div className="flex-1 min-w-0 flex flex-col relative z-10">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 flex flex-wrap items-center justify-between gap-3 px-4 sm:px-7 py-3.5 bg-[#050606]/90 backdrop-blur-md border-b border-[#1D761C]/30">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation"
              className="lg:hidden p-2 rounded-lg border border-[#1D761C]/40 text-[#DBD8CC] hover:text-[#04FC9D]"
            >
              <Menu className="w-4 h-4" />
            </button>
            <span className="text-xs font-mono-tech uppercase tracking-[0.2em] text-[#07C894]">
              DEPATHON // ADMIN
            </span>
            {devMock && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-mono-tech uppercase tracking-wider bg-[#78461B]/25 text-[#B07D37] border border-[#B07D37]/45">
                <ShieldAlert className="w-3 h-3" />
                Dev-Mock Mode
              </span>
            )}
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => void loadAdminData()}
              disabled={isLoadingData}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0a0f0b] border border-[#1D761C]/40 hover:border-[#07C894]/60 text-xs font-mono-tech text-[#DBD8CC]/85 hover:text-[#04FC9D] transition-colors cursor-pointer"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${isLoadingData ? 'animate-spin' : ''}`}
              />
              <span className="hidden sm:inline">Sync</span>
            </button>
            <span className="hidden sm:inline text-xs font-mono-tech text-[#DBD8CC]/65">
              {session.email}
            </span>
            <a
              href="/"
              className="text-xs font-mono-tech uppercase tracking-wider text-[#DBD8CC]/65 hover:text-[#04FC9D] transition-colors"
            >
              Site →
            </a>
          </div>
        </header>

        {/* Main Workspace */}
        <main className="flex-1 p-4 sm:p-7 max-w-[1440px] w-full mx-auto">
          {dataError && (
            <div className="mb-5 rounded-lg bg-red-950/60 border border-red-500/45 px-4 py-3 text-xs text-red-200">
              {dataError}
            </div>
          )}

          {toast && (
            <div
              role="status"
              className={`mb-5 rounded-lg px-4 py-3 text-xs font-mono-tech border ${
                toast.type === 'success'
                  ? 'bg-[#152416] border-[#04FC9D]/50 text-[#04FC9D]'
                  : 'bg-red-950/70 border-red-500/50 text-red-200'
              }`}
            >
              {toast.message}
            </div>
          )}

          {activeSection === 'overview' && (
            <OverviewSection
              registrations={registrations}
              onSelectRegistration={setSelectedRegistration}
              onViewAllRegistrations={() => setActiveSection('registrations')}
            />
          )}

          {activeSection === 'registrations' && (
            <RegistrationsTable
              registrations={registrations}
              onSelectRegistration={setSelectedRegistration}
            />
          )}

          {(activeSection === 'verification' ||
            activeSection === 'verified' ||
            activeSection === 'rejected') && (
            <PaymentVerificationCenter
              registrations={registrations}
              activeTab={verificationTab}
              onTabChange={(tab) => {
                setVerificationTab(tab);
                if (tab === 'UNDER_REVIEW') setActiveSection('verification');
                if (tab === 'VERIFIED') setActiveSection('verified');
                if (tab === 'REJECTED') setActiveSection('rejected');
              }}
              onVerifyClick={setVerifyTarget}
              onRejectClick={setRejectTarget}
              onDeleteClick={setDeleteTarget}
              onSelectRegistration={setSelectedRegistration}
              onZoomScreenshot={(src, regNumber) =>
                setZoomedScreenshot({ src, regNumber })
              }
              title={
                activeSection === 'verified'
                  ? 'VERIFIED TEAMS'
                  : activeSection === 'rejected'
                    ? 'REJECTED PAYMENTS'
                    : 'PAYMENT VERIFICATION CENTER'
              }
            />
          )}

          {activeSection === 'participants' && (
            <ParticipantsDirectory
              registrations={registrations}
              onSelectRegistration={setSelectedRegistration}
            />
          )}

          {activeSection === 'audit' && <AuditLogView logs={auditLogs} />}

          {activeSection === 'settings' && (
            <AdminSettingsView
              session={session}
              onRefreshData={loadAdminData}
              isRefreshing={isLoadingData}
            />
          )}
        </main>
      </div>

      {/* Modals */}
      {selectedRegistration && (
        <RegistrationDetailsModal
          registration={selectedRegistration}
          onClose={() => setSelectedRegistration(null)}
          onVerifyClick={(reg) => setVerifyTarget(reg)}
          onRejectClick={(reg) => setRejectTarget(reg)}
          onZoomScreenshot={(src, regNumber) =>
            setZoomedScreenshot({ src, regNumber })
          }
        />
      )}

      {verifyTarget && (
        <VerifyConfirmDialog
          registration={verifyTarget}
          isSubmitting={isModerating}
          onConfirm={handleConfirmVerify}
          onClose={() => setVerifyTarget(null)}
        />
      )}

      {rejectTarget && (
        <RejectReasonDialog
          registration={rejectTarget}
          isSubmitting={isModerating}
          onConfirm={handleConfirmReject}
          onClose={() => setRejectTarget(null)}
        />
      )}

      {deleteTarget && (
        <DeleteTeamConfirmDialog
          registration={deleteTarget}
          isSubmitting={isModerating}
          onConfirm={handleConfirmDelete}
          onClose={() => setDeleteTarget(null)}
        />
      )}

      {zoomedScreenshot && (
        <ScreenshotLightbox
          src={zoomedScreenshot.src}
          registrationNumber={zoomedScreenshot.regNumber}
          onClose={() => setZoomedScreenshot(null)}
        />
      )}
    </div>
  );
}

export default Admin;
