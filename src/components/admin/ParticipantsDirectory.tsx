import { useMemo, useState } from 'react';
import { Search, Users } from 'lucide-react';
import type {
  ParticipantRecord,
  RegistrationRecord,
} from '../../types/registration';
import { getPaymentStatusBadge } from './adminTheme';

interface ParticipantsDirectoryProps {
  registrations: RegistrationRecord[];
  onSelectRegistration: (reg: RegistrationRecord) => void;
}

interface ParticipantRow {
  participant: ParticipantRecord;
  registration: RegistrationRecord;
}

export function ParticipantsDirectory({
  registrations,
  onSelectRegistration,
}: ParticipantsDirectoryProps) {
  const [search, setSearch] = useState('');

  const rows: ParticipantRow[] = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list: ParticipantRow[] = [];
    for (const reg of registrations) {
      for (const participant of reg.participants) {
        if (q) {
          const matches =
            participant.fullName.toLowerCase().includes(q) ||
            participant.email.toLowerCase().includes(q) ||
            participant.phone.toLowerCase().includes(q) ||
            participant.department.toLowerCase().includes(q) ||
            (reg.teamName ?? '').toLowerCase().includes(q) ||
            reg.registrationNumber.toLowerCase().includes(q);
          if (!matches) continue;
        }
        list.push({ participant, registration: reg });
      }
    }
    return list;
  }, [registrations, search]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[11px] font-mono-tech uppercase tracking-[0.24em] text-[#07C894]">
            Individual Registry
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-[0.12em] text-[#DBD8CC]">
            PARTICIPANT DIRECTORY
          </h1>
        </div>
        <div className="inline-flex items-center gap-2 text-xs font-mono-tech text-[#DBD8CC]/70">
          <Users className="w-4 h-4 text-[#07C894]" />
          {rows.length} participants shown
        </div>
      </div>

      <div className="rounded-xl bg-[#0a0f0b]/85 border border-[#1D761C]/35 p-4">
        <div className="relative">
          <Search className="w-4 h-4 text-[#585855] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search participants by name, email, mobile, department, or Registration ID..."
            className="w-full rounded-lg bg-[#050606] border border-[#585855]/50 focus:border-[#07C894] pl-10 pr-3.5 py-2 text-xs text-[#DBD8CC] placeholder:text-[#585855] outline-none"
          />
        </div>
      </div>

      <div className="rounded-xl bg-[#0a0f0b]/85 border border-[#1D761C]/35 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#1D761C]/25 text-[10px] font-mono-tech uppercase tracking-[0.16em] text-[#585855] bg-[#050606]/70">
                <th className="py-3 px-4">Full Name</th>
                <th className="py-3 px-4">Team Name</th>
                <th className="py-3 px-4">Role</th>
                <th className="py-3 px-4">Email</th>
                <th className="py-3 px-4">Mobile</th>
                <th className="py-3 px-4">Department</th>
                <th className="py-3 px-4">Academic Year</th>
                <th className="py-3 px-4">Registration ID</th>
                <th className="py-3 px-4">Payment</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1D761C]/15 text-xs">
              {rows.length === 0 ? (
                <tr>
                  <td
                    colSpan={9}
                    className="py-10 text-center text-[#DBD8CC]/60"
                  >
                    No participants match your search.
                  </td>
                </tr>
              ) : (
                rows.map(({ participant, registration }) => {
                  const pay = getPaymentStatusBadge(registration.paymentStatus);
                  return (
                    <tr
                      key={participant.id}
                      onClick={() => onSelectRegistration(registration)}
                      className="hover:bg-[#152416]/40 transition-colors cursor-pointer"
                    >
                      <td className="py-3 px-4 font-medium text-[#DBD8CC]">
                        {participant.fullName}
                      </td>
                      <td className="py-3 px-4 font-medium text-[#04FC9D]/90">
                        {registration.teamName || '—'}
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-mono-tech uppercase border ${
                            participant.role === 'LEADER'
                              ? 'bg-[#B07D37]/20 text-[#B07D37] border-[#B07D37]/45'
                              : 'bg-[#152416] text-[#07C894] border-[#1D761C]/40'
                          }`}
                        >
                          {participant.role}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-[#DBD8CC]/75">
                        {participant.email}
                      </td>
                      <td className="py-3 px-4 font-mono-tech text-[#DBD8CC]/80">
                        {participant.phone}
                      </td>
                      <td className="py-3 px-4 text-[#DBD8CC]/75">
                        {participant.department}
                      </td>
                      <td className="py-3 px-4 text-[#DBD8CC]/75 whitespace-nowrap">
                        {participant.academicYear}
                      </td>
                      <td className="py-3 px-4 font-mono-tech text-[#04FC9D] font-medium whitespace-nowrap">
                        {registration.registrationNumber}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-mono-tech border ${pay.classes}`}
                        >
                          {pay.label}
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
