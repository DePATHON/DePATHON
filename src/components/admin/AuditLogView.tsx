import { ScrollText, CheckCircle2, XCircle } from 'lucide-react';
import type { AuditLogEntry } from '../../types/registration';
import { formatDateTime } from './adminTheme';

interface AuditLogViewProps {
  logs: AuditLogEntry[];
}

export function AuditLogView({ logs }: AuditLogViewProps) {
  const sorted = [...logs].sort((a, b) =>
    b.createdAt.localeCompare(a.createdAt),
  );

  return (
    <div className="space-y-5">
      <div>
        <p className="text-[11px] font-mono-tech uppercase tracking-[0.24em] text-[#07C894]">
          Security & Compliance
        </p>
        <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-[0.12em] text-[#DBD8CC]">
          AUDIT LOG
        </h1>
      </div>

      <div className="rounded-xl bg-[#0a0f0b]/85 border border-[#1D761C]/35 overflow-hidden">
        {sorted.length === 0 ? (
          <div className="p-10 text-center text-sm text-[#DBD8CC]/60 flex flex-col items-center gap-2">
            <ScrollText className="w-6 h-6 text-[#585855]" />
            No verification or rejection actions recorded yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#1D761C]/25 text-[10px] font-mono-tech uppercase tracking-[0.16em] text-[#585855] bg-[#050606]/70">
                  <th className="py-3 px-4">Timestamp</th>
                  <th className="py-3 px-4">Registration ID</th>
                  <th className="py-3 px-4">Action</th>
                  <th className="py-3 px-4">Admin ID</th>
                  <th className="py-3 px-4">Reason / Notes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1D761C]/15 text-xs">
                {sorted.map((entry) => (
                  <tr
                    key={entry.id}
                    className="hover:bg-[#152416]/30 transition-colors"
                  >
                    <td className="py-3 px-4 font-mono-tech text-[#DBD8CC]/70 whitespace-nowrap">
                      {formatDateTime(entry.createdAt)}
                    </td>
                    <td className="py-3 px-4 font-mono-tech text-[#04FC9D] font-medium whitespace-nowrap">
                      {entry.registrationNumber}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      {entry.action === 'VERIFIED' ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-mono-tech bg-[#1D761C]/25 text-[#04FC9D] border border-[#04FC9D]/40">
                          <CheckCircle2 className="w-3 h-3" />
                          VERIFIED
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-mono-tech bg-red-950/60 text-red-300 border border-red-500/40">
                          <XCircle className="w-3 h-3" />
                          REJECTED
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 font-mono-tech text-[#DBD8CC]/80">
                      {entry.adminId}
                    </td>
                    <td className="py-3 px-4 text-[#DBD8CC]/80">
                      {entry.reason || '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
