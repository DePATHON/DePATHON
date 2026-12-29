import { useMemo, useState } from 'react';
import {
  Search,
  ArrowUpDown,
  Eye,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import type {
  PaymentStatus,
  RegistrationRecord,
} from '../../types/registration';
import {
  formatShortDate,
  getPaymentStatusBadge,
  getRegistrationStatusBadge,
} from './adminTheme';

interface RegistrationsTableProps {
  registrations: RegistrationRecord[];
  onSelectRegistration: (reg: RegistrationRecord) => void;
}

const PAGE_SIZE = 10;

export function RegistrationsTable({
  registrations,
  onSelectRegistration,
}: RegistrationsTableProps) {
  const [search, setSearch] = useState('');
  const [teamSizeFilter, setTeamSizeFilter] = useState<string>('ALL');
  const [departmentFilter, setDepartmentFilter] = useState<string>('ALL');
  const [yearFilter, setYearFilter] = useState<string>('ALL');
  const [paymentFilter, setPaymentFilter] = useState<string>('ALL');
  const [sortOrder, setSortOrder] = useState<'newest' | 'oldest'>('newest');
  const [page, setPage] = useState(1);

  const departments = useMemo(() => {
    const set = new Set<string>();
    for (const r of registrations) {
      if (r.department) set.add(r.department);
    }
    return Array.from(set).sort();
  }, [registrations]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return registrations
      .filter((reg) => {
        if (q) {
          const matchesQuery =
            reg.registrationNumber.toLowerCase().includes(q) ||
            (reg.teamName ?? '').toLowerCase().includes(q) ||
            reg.leaderName.toLowerCase().includes(q) ||
            reg.leaderEmail.toLowerCase().includes(q) ||
            reg.leaderPhone.toLowerCase().includes(q);
          if (!matchesQuery) return false;
        }
        if (
          teamSizeFilter !== 'ALL' &&
          reg.teamSize !== Number(teamSizeFilter)
        ) {
          return false;
        }
        if (
          departmentFilter !== 'ALL' &&
          reg.department !== departmentFilter
        ) {
          return false;
        }
        if (yearFilter !== 'ALL' && reg.academicYear !== yearFilter) {
          return false;
        }
        if (
          paymentFilter !== 'ALL' &&
          reg.paymentStatus !== (paymentFilter as PaymentStatus)
        ) {
          return false;
        }
        return true;
      })
      .sort((a, b) =>
        sortOrder === 'newest'
          ? b.createdAt.localeCompare(a.createdAt)
          : a.createdAt.localeCompare(b.createdAt),
      );
  }, [
    registrations,
    search,
    teamSizeFilter,
    departmentFilter,
    yearFilter,
    paymentFilter,
    sortOrder,
  ]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageItems = filtered.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE,
  );

  const resetToFirstPage = () => setPage(1);

  return (
    <div className="space-y-5">
      <div>
        <p className="text-[11px] font-mono-tech uppercase tracking-[0.24em] text-[#07C894]">
          Roster Database
        </p>
        <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-[0.12em] text-[#DBD8CC]">
          ALL REGISTRATIONS
        </h1>
      </div>

      {/* Search & Filter Bar */}
      <div className="rounded-xl bg-[#0a0f0b]/85 border border-[#1D761C]/35 p-4 space-y-3">
        <div className="flex flex-col lg:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#585855] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                resetToFirstPage();
              }}
              placeholder="Search by Registration ID, Team Name, Team Leader, email, or mobile..."
              className="w-full rounded-lg bg-[#050606] border border-[#585855]/50 focus:border-[#07C894] pl-10 pr-3.5 py-2 text-xs text-[#DBD8CC] placeholder:text-[#585855] outline-none"
            />
          </div>

          <button
            type="button"
            onClick={() =>
              setSortOrder((prev) => (prev === 'newest' ? 'oldest' : 'newest'))
            }
            className="inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-lg bg-[#050606] border border-[#585855]/50 hover:border-[#07C894]/60 text-xs font-mono-tech text-[#DBD8CC]/85 cursor-pointer"
          >
            <ArrowUpDown className="w-3.5 h-3.5 text-[#07C894]" />
            Date: {sortOrder === 'newest' ? 'Newest First' : 'Oldest First'}
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <select
            aria-label="Filter by team size"
            value={teamSizeFilter}
            onChange={(e) => {
              setTeamSizeFilter(e.target.value);
              resetToFirstPage();
            }}
            className="rounded-lg bg-[#050606] border border-[#585855]/50 focus:border-[#07C894] px-3 py-2 text-xs text-[#DBD8CC] outline-none"
          >
            <option value="ALL">All Team Sizes</option>
            <option value="1">1 Participant (Individual)</option>
            <option value="2">2 Participants (Duo)</option>
            <option value="3">3 Participants (Squad)</option>
            <option value="4">4 Participants (Full Team)</option>
          </select>

          <select
            aria-label="Filter by department"
            value={departmentFilter}
            onChange={(e) => {
              setDepartmentFilter(e.target.value);
              resetToFirstPage();
            }}
            className="rounded-lg bg-[#050606] border border-[#585855]/50 focus:border-[#07C894] px-3 py-2 text-xs text-[#DBD8CC] outline-none"
          >
            <option value="ALL">All Departments</option>
            {departments.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by academic year"
            value={yearFilter}
            onChange={(e) => {
              setYearFilter(e.target.value);
              resetToFirstPage();
            }}
            className="rounded-lg bg-[#050606] border border-[#585855]/50 focus:border-[#07C894] px-3 py-2 text-xs text-[#DBD8CC] outline-none"
          >
            <option value="ALL">All Academic Years</option>
            <option value="First Year">First Year</option>
            <option value="Second Year">Second Year</option>
          </select>

          <select
            aria-label="Filter by payment status"
            value={paymentFilter}
            onChange={(e) => {
              setPaymentFilter(e.target.value);
              resetToFirstPage();
            }}
            className="rounded-lg bg-[#050606] border border-[#585855]/50 focus:border-[#07C894] px-3 py-2 text-xs text-[#DBD8CC] outline-none"
          >
            <option value="ALL">All Payment Statuses</option>
            <option value="PENDING">Pending</option>
            <option value="UNDER_REVIEW">Under Review</option>
            <option value="VERIFIED">Verified</option>
            <option value="REJECTED">Rejected</option>
          </select>
        </div>
      </div>

      {/* Desktop Table */}
      <div className="hidden md:block rounded-xl bg-[#0a0f0b]/85 border border-[#1D761C]/35 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#1D761C]/25 text-[10px] font-mono-tech uppercase tracking-[0.16em] text-[#585855] bg-[#050606]/70">
                <th className="py-3 px-3.5">Registration ID</th>
                <th className="py-3 px-3.5">Team Name</th>
                <th className="py-3 px-3.5">Team Leader</th>
                <th className="py-3 px-3.5">Email</th>
                <th className="py-3 px-3.5">Mobile Number</th>
                <th className="py-3 px-3.5">Team Size</th>
                <th className="py-3 px-3.5">Department</th>
                <th className="py-3 px-3.5">Academic Year</th>
                <th className="py-3 px-3.5">Payment Status</th>
                <th className="py-3 px-3.5">Registration Status</th>
                <th className="py-3 px-3.5">Registration Date</th>
                <th className="py-3 px-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1D761C]/15 text-xs">
              {pageItems.length === 0 ? (
                <tr>
                  <td
                    colSpan={12}
                    className="py-10 text-center text-[#DBD8CC]/60"
                  >
                    No registrations match your current filters.
                  </td>
                </tr>
              ) : (
                pageItems.map((reg) => {
                  const pay = getPaymentStatusBadge(reg.paymentStatus);
                  const regSt = getRegistrationStatusBadge(
                    reg.registrationStatus,
                  );
                  return (
                    <tr
                      key={reg.id}
                      onClick={() => onSelectRegistration(reg)}
                      className="hover:bg-[#152416]/40 transition-colors cursor-pointer"
                    >
                      <td className="py-3 px-3.5 font-mono-tech text-[#04FC9D] font-medium whitespace-nowrap">
                        {reg.registrationNumber}
                      </td>
                      <td className="py-3 px-3.5 text-[#DBD8CC] font-semibold whitespace-nowrap">
                        {reg.teamName || '—'}
                      </td>
                      <td className="py-3 px-3.5 text-[#DBD8CC] font-medium whitespace-nowrap">
                        {reg.leaderName}
                      </td>
                      <td className="py-3 px-3.5 text-[#DBD8CC]/75">
                        {reg.leaderEmail}
                      </td>
                      <td className="py-3 px-3.5 font-mono-tech text-[#DBD8CC]/80 whitespace-nowrap">
                        {reg.leaderPhone}
                      </td>
                      <td className="py-3 px-3.5 font-mono-tech text-[#DBD8CC]">
                        {reg.teamSize}
                      </td>
                      <td className="py-3 px-3.5 text-[#DBD8CC]/75">
                        {reg.department}
                      </td>
                      <td className="py-3 px-3.5 text-[#DBD8CC]/75 whitespace-nowrap">
                        {reg.academicYear}
                      </td>
                      <td className="py-3 px-3.5 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-mono-tech border ${pay.classes}`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${pay.dot}`}
                          />
                          {pay.label}
                        </span>
                      </td>
                      <td className="py-3 px-3.5 whitespace-nowrap">
                        <span
                          className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-mono-tech border ${regSt.classes}`}
                        >
                          {regSt.label}
                        </span>
                      </td>
                      <td className="py-3 px-3.5 font-mono-tech text-[#DBD8CC]/65 whitespace-nowrap">
                        {formatShortDate(reg.createdAt)}
                      </td>
                      <td
                        className="py-3 px-3.5 text-right whitespace-nowrap"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          type="button"
                          onClick={() => onSelectRegistration(reg)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#152416] hover:bg-[#1D761C]/60 border border-[#1D761C]/45 text-[11px] font-mono-tech text-[#07C894] cursor-pointer"
                        >
                          <Eye className="w-3 h-3" />
                          Details
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobile Cards */}
      <div className="md:hidden space-y-3">
        {pageItems.length === 0 ? (
          <div className="rounded-xl bg-[#0a0f0b]/85 border border-[#1D761C]/35 p-6 text-center text-xs text-[#DBD8CC]/60">
            No registrations match your current filters.
          </div>
        ) : (
          pageItems.map((reg) => {
            const pay = getPaymentStatusBadge(reg.paymentStatus);
            const regSt = getRegistrationStatusBadge(reg.registrationStatus);
            return (
              <div
                key={reg.id}
                onClick={() => onSelectRegistration(reg)}
                className="rounded-xl bg-[#0a0f0b]/85 border border-[#1D761C]/35 p-4 space-y-2.5 cursor-pointer"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono-tech text-xs font-semibold text-[#04FC9D]">
                    {reg.registrationNumber}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono-tech border ${pay.classes}`}
                  >
                    {pay.label}
                  </span>
                </div>
                <div>
                  <p className="text-sm font-semibold text-[#DBD8CC]">
                    {reg.teamName || reg.leaderName}
                  </p>
                  {reg.teamName && (
                    <p className="text-xs text-[#07C894]/85">
                      Leader: {reg.leaderName}
                    </p>
                  )}
                  <p className="text-xs text-[#DBD8CC]/65">{reg.leaderEmail}</p>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono-tech text-[#DBD8CC]/70 pt-2 border-t border-[#1D761C]/20">
                  <span>
                    {reg.teamSize} {reg.teamSize === 1 ? 'Member' : 'Members'} •{' '}
                    {reg.department}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] border ${regSt.classes}`}
                  >
                    {regSt.label}
                  </span>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Pagination */}
      <div className="flex flex-wrap items-center justify-between gap-3 text-xs font-mono-tech text-[#DBD8CC]/70">
        <span>
          Showing {pageItems.length} of {filtered.length} registrations
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={safePage <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#0a0f0b] border border-[#585855]/50 disabled:opacity-40 cursor-pointer"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
            Prev
          </button>
          <span>
            Page {safePage} / {totalPages}
          </span>
          <button
            type="button"
            disabled={safePage >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#0a0f0b] border border-[#585855]/50 disabled:opacity-40 cursor-pointer"
          >
            Next
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
