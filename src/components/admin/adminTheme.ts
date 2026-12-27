import type {
  PaymentStatus,
  RegistrationRecord,
  RegistrationStatus,
} from '../../types/registration';

export type AdminSection =
  | 'overview'
  | 'registrations'
  | 'verification'
  | 'verified'
  | 'rejected'
  | 'participants'
  | 'audit'
  | 'settings';

export function formatDateTime(iso?: string): string {
  if (!iso) return '—';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatShortDate(iso?: string): string {
  if (!iso) return '—';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function getPaymentStatusBadge(status: PaymentStatus): {
  label: string;
  classes: string;
  dot: string;
} {
  switch (status) {
    case 'VERIFIED':
      return {
        label: 'VERIFIED',
        classes:
          'bg-[#1D761C]/20 text-[#04FC9D] border-[#04FC9D]/40 shadow-[0_0_12px_rgba(4,252,157,0.12)]',
        dot: 'bg-[#04FC9D]',
      };
    case 'UNDER_REVIEW':
      return {
        label: 'UNDER REVIEW',
        classes:
          'bg-[#B07D37]/15 text-[#DBD8CC] border-[#B07D37]/50 shadow-[0_0_12px_rgba(176,125,55,0.12)]',
        dot: 'bg-[#B07D37]',
      };
    case 'REJECTED':
      return {
        label: 'REJECTED',
        classes: 'bg-red-950/50 text-red-300 border-red-500/40',
        dot: 'bg-red-400',
      };
    case 'PENDING':
    default:
      return {
        label: 'PENDING',
        classes: 'bg-[#585855]/20 text-[#DBD8CC]/80 border-[#585855]/50',
        dot: 'bg-[#585855]',
      };
  }
}

export function getRegistrationStatusBadge(status: RegistrationStatus): {
  label: string;
  classes: string;
} {
  switch (status) {
    case 'CONFIRMED':
      return {
        label: 'CONFIRMED',
        classes: 'bg-[#07C894]/15 text-[#04FC9D] border-[#07C894]/40',
      };
    case 'UNDER_REVIEW':
      return {
        label: 'UNDER REVIEW',
        classes: 'bg-[#78461B]/25 text-[#B07D37] border-[#B07D37]/40',
      };
    case 'AWAITING_PAYMENT':
    default:
      return {
        label: 'AWAITING PAYMENT',
        classes: 'bg-[#585855]/15 text-[#DBD8CC]/75 border-[#585855]/40',
      };
  }
}

export interface AdminAnalytics {
  totalRegistrations: number;
  totalParticipants: number;
  pendingPayments: number;
  underReview: number;
  verifiedPayments: number;
  rejectedPayments: number;
  byTeamSize: { size: number; count: number }[];
  byAcademicYear: { year: string; count: number }[];
  byDepartment: { department: string; count: number }[];
  dailyTrends: { date: string; label: string; count: number }[];
}

export function computeAnalytics(
  registrations: RegistrationRecord[],
): AdminAnalytics {
  const totalRegistrations = registrations.length;
  const totalParticipants = registrations.reduce(
    (sum, r) => sum + r.participants.length,
    0,
  );

  let pendingPayments = 0;
  let underReview = 0;
  let verifiedPayments = 0;
  let rejectedPayments = 0;

  const teamSizeMap = new Map<number, number>([
    [1, 0],
    [2, 0],
    [3, 0],
    [4, 0],
  ]);
  const yearMap = new Map<string, number>([
    ['First Year', 0],
    ['Second Year', 0],
  ]);
  const deptMap = new Map<string, number>();
  const dailyMap = new Map<string, number>();

  for (const reg of registrations) {
    switch (reg.paymentStatus) {
      case 'PENDING':
        pendingPayments++;
        break;
      case 'UNDER_REVIEW':
        underReview++;
        break;
      case 'VERIFIED':
        verifiedPayments++;
        break;
      case 'REJECTED':
        rejectedPayments++;
        break;
    }

    teamSizeMap.set(reg.teamSize, (teamSizeMap.get(reg.teamSize) ?? 0) + 1);

    for (const p of reg.participants) {
      yearMap.set(p.academicYear, (yearMap.get(p.academicYear) ?? 0) + 1);
      const dept = p.department.trim() || 'Unspecified';
      deptMap.set(dept, (deptMap.get(dept) ?? 0) + 1);
    }

    const dayKey = reg.createdAt.slice(0, 10);
    if (dayKey) {
      dailyMap.set(dayKey, (dailyMap.get(dayKey) ?? 0) + 1);
    }
  }

  const byTeamSize = Array.from(teamSizeMap.entries()).map(([size, count]) => ({
    size,
    count,
  }));

  const byAcademicYear = Array.from(yearMap.entries()).map(([year, count]) => ({
    year,
    count,
  }));

  const byDepartment = Array.from(deptMap.entries())
    .map(([department, count]) => ({ department, count }))
    .sort((a, b) => b.count - a.count);

  const dailyTrends = Array.from(dailyMap.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, count]) => ({
      date,
      label: formatShortDate(date),
      count,
    }));

  return {
    totalRegistrations,
    totalParticipants,
    pendingPayments,
    underReview,
    verifiedPayments,
    rejectedPayments,
    byTeamSize,
    byAcademicYear,
    byDepartment,
    dailyTrends,
  };
}
