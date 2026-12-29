export type TeamSize = 1 | 2 | 3 | 4

export type AcademicYear = 'First Year' | 'Second Year'

export type PaymentStatus = 'PENDING' | 'UNDER_REVIEW' | 'VERIFIED' | 'REJECTED'

export type RegistrationStatus = 'AWAITING_PAYMENT' | 'UNDER_REVIEW' | 'CONFIRMED'

export type ParticipantRole = 'LEADER' | 'MEMBER'

export interface ParticipantInput {
  fullName: string
  email: string
  phone: string
  academicYear: AcademicYear
  department: string
  role: ParticipantRole
}

export interface ParticipantRecord {
  id: string
  registrationId: string
  fullName: string
  email: string
  phone: string
  academicYear: AcademicYear
  department: string
  role: ParticipantRole
}

export interface PaymentRecord {
  id: string
  registrationId: string
  amount: 60
  paymentStatus: PaymentStatus
  transactionReference: string
  paymentScreenshotDataUrl?: string
  verifiedBy?: string
  verifiedAt?: string
  rejectionReason?: string
  createdAt: string
}

export interface RegistrationRecord {
  id: string
  registrationNumber: string
  teamName?: string
  teamSize: TeamSize
  leaderName: string
  leaderEmail: string
  leaderPhone: string
  academicYear: AcademicYear
  department: string
  paymentStatus: PaymentStatus
  registrationStatus: RegistrationStatus
  participants: ParticipantRecord[]
  payment: PaymentRecord
  createdAt: string
}

export interface AuditLogEntry {
  id: string
  registrationId: string
  registrationNumber: string
  action: 'VERIFIED' | 'REJECTED'
  reason?: string
  adminId: string
  createdAt: string
}

export interface AdminSession {
  adminId: string
  email: string
  role: string
  mode: 'supabase' | 'dev-mock'
}
