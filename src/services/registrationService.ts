import type {
  AcademicYear,
  AdminSession,
  AuditLogEntry,
  ParticipantInput,
  ParticipantRecord,
  PaymentRecord,
  PaymentStatus,
  RegistrationRecord,
  RegistrationStatus,
  TeamSize,
} from '../types/registration'
import { getSupabaseClient, isSupabaseConfigured } from './supabaseClient'

const REGISTRATIONS_STORAGE_KEY = 'depathon_dev_registrations_v1'
const AUDIT_STORAGE_KEY = 'depathon_dev_audit_v1'
const ADMIN_SESSION_STORAGE_KEY = 'depathon_dev_admin_session_v1'

export function isDevMockMode(): boolean {
  return !isSupabaseConfigured()
}

function generateId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  return `dep-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`
}

function getStorage(): Storage | null {
  if (typeof window === 'undefined' || typeof window.localStorage === 'undefined') {
    return null
  }
  return window.localStorage
}

function buildSeedData(): { registrations: RegistrationRecord[]; auditLogs: AuditLogEntry[] } {
  const now = Date.now()
  const hoursAgo = (h: number) => new Date(now - h * 60 * 60 * 1000).toISOString()

  const reg1Id = '11111111-1111-4111-8111-111111111001'
  const reg2Id = '11111111-1111-4111-8111-111111111002'
  const reg3Id = '11111111-1111-4111-8111-111111111003'
  const reg4Id = '11111111-1111-4111-8111-111111111004'
  const reg5Id = '11111111-1111-4111-8111-111111111005'

  const registrations: RegistrationRecord[] = [
    {
      id: reg1Id,
      registrationNumber: 'DEP-2026-0001',
      teamName: 'Team Chronos',
      teamSize: 4,
      leaderName: 'Aarav Kulkarni',
      leaderEmail: 'aarav.kulkarni@college.edu',
      leaderPhone: '9876543210',
      academicYear: 'Second Year',
      department: 'Computer Engineering',
      paymentStatus: 'VERIFIED',
      registrationStatus: 'CONFIRMED',
      createdAt: hoursAgo(48),
      participants: [
        {
          id: 'p-1001-1',
          registrationId: reg1Id,
          fullName: 'Aarav Kulkarni',
          email: 'aarav.kulkarni@college.edu',
          phone: '9876543210',
          academicYear: 'Second Year',
          department: 'Computer Engineering',
          role: 'LEADER',
        },
        {
          id: 'p-1001-2',
          registrationId: reg1Id,
          fullName: 'Diya Deshmukh',
          email: 'diya.deshmukh@college.edu',
          phone: '9876543211',
          academicYear: 'Second Year',
          department: 'Computer Engineering',
          role: 'MEMBER',
        },
        {
          id: 'p-1001-3',
          registrationId: reg1Id,
          fullName: 'Rohan Joshi',
          email: 'rohan.joshi@college.edu',
          phone: '9876543212',
          academicYear: 'First Year',
          department: 'Information Technology',
          role: 'MEMBER',
        },
        {
          id: 'p-1001-4',
          registrationId: reg1Id,
          fullName: 'Sneha Patil',
          email: 'sneha.patil@college.edu',
          phone: '9876543213',
          academicYear: 'Second Year',
          department: 'Computer Engineering',
          role: 'MEMBER',
        },
      ],
      payment: {
        id: 'pay-1001',
        registrationId: reg1Id,
        amount: 60,
        paymentStatus: 'VERIFIED',
        transactionReference: 'UTR429810394812',
        verifiedBy: 'dev-admin-01',
        verifiedAt: hoursAgo(40),
        createdAt: hoursAgo(48),
      },
    },
    {
      id: reg2Id,
      registrationNumber: 'DEP-2026-0002',
      teamName: 'Quantum Forge',
      teamSize: 2,
      leaderName: 'Ishaan Verma',
      leaderEmail: 'ishaan.verma@college.edu',
      leaderPhone: '9823456780',
      academicYear: 'First Year',
      department: 'AI & Data Science',
      paymentStatus: 'UNDER_REVIEW',
      registrationStatus: 'UNDER_REVIEW',
      createdAt: hoursAgo(14),
      participants: [
        {
          id: 'p-1002-1',
          registrationId: reg2Id,
          fullName: 'Ishaan Verma',
          email: 'ishaan.verma@college.edu',
          phone: '9823456780',
          academicYear: 'First Year',
          department: 'AI & Data Science',
          role: 'LEADER',
        },
        {
          id: 'p-1002-2',
          registrationId: reg2Id,
          fullName: 'Meera Nair',
          email: 'meera.nair@college.edu',
          phone: '9823456781',
          academicYear: 'First Year',
          department: 'AI & Data Science',
          role: 'MEMBER',
        },
      ],
      payment: {
        id: 'pay-1002',
        registrationId: reg2Id,
        amount: 60,
        paymentStatus: 'UNDER_REVIEW',
        transactionReference: 'UTR429905128734',
        createdAt: hoursAgo(14),
      },
    },
    {
      id: reg3Id,
      registrationNumber: 'DEP-2026-0003',
      teamName: 'Shadow Byte',
      teamSize: 1,
      leaderName: 'Kabir Sharma',
      leaderEmail: 'kabir.sharma@college.edu',
      leaderPhone: '9765432109',
      academicYear: 'First Year',
      department: 'Information Technology',
      paymentStatus: 'PENDING',
      registrationStatus: 'AWAITING_PAYMENT',
      createdAt: hoursAgo(9),
      participants: [
        {
          id: 'p-1003-1',
          registrationId: reg3Id,
          fullName: 'Kabir Sharma',
          email: 'kabir.sharma@college.edu',
          phone: '9765432109',
          academicYear: 'First Year',
          department: 'Information Technology',
          role: 'LEADER',
        },
      ],
      payment: {
        id: 'pay-1003',
        registrationId: reg3Id,
        amount: 60,
        paymentStatus: 'PENDING',
        transactionReference: '',
        createdAt: hoursAgo(9),
      },
    },
    {
      id: reg4Id,
      registrationNumber: 'DEP-2026-0004',
      teamName: 'Nova Pulse',
      teamSize: 3,
      leaderName: 'Ananya Gokhale',
      leaderEmail: 'ananya.gokhale@college.edu',
      leaderPhone: '9811223344',
      academicYear: 'Second Year',
      department: 'Electronics & Telecommunication',
      paymentStatus: 'REJECTED',
      registrationStatus: 'AWAITING_PAYMENT',
      createdAt: hoursAgo(26),
      participants: [
        {
          id: 'p-1004-1',
          registrationId: reg4Id,
          fullName: 'Ananya Gokhale',
          email: 'ananya.gokhale@college.edu',
          phone: '9811223344',
          academicYear: 'Second Year',
          department: 'Electronics & Telecommunication',
          role: 'LEADER',
        },
        {
          id: 'p-1004-2',
          registrationId: reg4Id,
          fullName: 'Pranav More',
          email: 'pranav.more@college.edu',
          phone: '9811223345',
          academicYear: 'Second Year',
          department: 'Electronics & Telecommunication',
          role: 'MEMBER',
        },
        {
          id: 'p-1004-3',
          registrationId: reg4Id,
          fullName: 'Tanvi Bhosale',
          email: 'tanvi.bhosale@college.edu',
          phone: '9811223346',
          academicYear: 'First Year',
          department: 'Computer Engineering',
          role: 'MEMBER',
        },
      ],
      payment: {
        id: 'pay-1004',
        registrationId: reg4Id,
        amount: 60,
        paymentStatus: 'REJECTED',
        transactionReference: 'UTR000011223344',
        rejectionReason: 'UTR reference did not match any ₹60 PhonePe credit. Please verify and resubmit.',
        createdAt: hoursAgo(26),
      },
    },
    {
      id: reg5Id,
      registrationNumber: 'DEP-2026-0005',
      teamSize: 4,
      leaderName: 'Vivaan Rao',
      leaderEmail: 'vivaan.rao@college.edu',
      leaderPhone: '9890123456',
      academicYear: 'Second Year',
      department: 'Computer Engineering',
      paymentStatus: 'UNDER_REVIEW',
      registrationStatus: 'UNDER_REVIEW',
      createdAt: hoursAgo(3),
      participants: [
        {
          id: 'p-1005-1',
          registrationId: reg5Id,
          fullName: 'Vivaan Rao',
          email: 'vivaan.rao@college.edu',
          phone: '9890123456',
          academicYear: 'Second Year',
          department: 'Computer Engineering',
          role: 'LEADER',
        },
        {
          id: 'p-1005-2',
          registrationId: reg5Id,
          fullName: 'Riya Chavan',
          email: 'riya.chavan@college.edu',
          phone: '9890123457',
          academicYear: 'Second Year',
          department: 'Information Technology',
          role: 'MEMBER',
        },
        {
          id: 'p-1005-3',
          registrationId: reg5Id,
          fullName: 'Aditya Sawant',
          email: 'aditya.sawant@college.edu',
          phone: '9890123458',
          academicYear: 'First Year',
          department: 'Computer Engineering',
          role: 'MEMBER',
        },
        {
          id: 'p-1005-4',
          registrationId: reg5Id,
          fullName: 'Neha Iyer',
          email: 'neha.iyer@college.edu',
          phone: '9890123459',
          academicYear: 'Second Year',
          department: 'AI & Data Science',
          role: 'MEMBER',
        },
      ],
      payment: {
        id: 'pay-1005',
        registrationId: reg5Id,
        amount: 60,
        paymentStatus: 'UNDER_REVIEW',
        transactionReference: 'UTR429998877665',
        createdAt: hoursAgo(3),
      },
    },
  ]

  const auditLogs: AuditLogEntry[] = [
    {
      id: 'audit-1002',
      registrationId: reg4Id,
      registrationNumber: 'DEP-2026-0004',
      action: 'REJECTED',
      reason: 'UTR reference did not match any ₹60 PhonePe credit. Please verify and resubmit.',
      adminId: 'dev-admin-01',
      createdAt: hoursAgo(20),
    },
    {
      id: 'audit-1001',
      registrationId: reg1Id,
      registrationNumber: 'DEP-2026-0001',
      action: 'VERIFIED',
      adminId: 'dev-admin-01',
      createdAt: hoursAgo(40),
    },
  ]

  return { registrations, auditLogs }
}

function readDevRegistrations(): RegistrationRecord[] {
  const storage = getStorage()
  if (!storage) {
    return buildSeedData().registrations
  }
  const raw = storage.getItem(REGISTRATIONS_STORAGE_KEY)
  if (!raw) {
    const seed = buildSeedData()
    storage.setItem(REGISTRATIONS_STORAGE_KEY, JSON.stringify(seed.registrations))
    if (!storage.getItem(AUDIT_STORAGE_KEY)) {
      storage.setItem(AUDIT_STORAGE_KEY, JSON.stringify(seed.auditLogs))
    }
    return seed.registrations
  }
  try {
    return JSON.parse(raw) as RegistrationRecord[]
  } catch {
    return []
  }
}

function writeDevRegistrations(records: RegistrationRecord[]): void {
  const storage = getStorage()
  if (!storage) return
  storage.setItem(REGISTRATIONS_STORAGE_KEY, JSON.stringify(records))
}

function readDevAuditLogs(): AuditLogEntry[] {
  const storage = getStorage()
  if (!storage) {
    return buildSeedData().auditLogs
  }
  const raw = storage.getItem(AUDIT_STORAGE_KEY)
  if (!raw) {
    const seed = buildSeedData()
    storage.setItem(AUDIT_STORAGE_KEY, JSON.stringify(seed.auditLogs))
    return seed.auditLogs
  }
  try {
    return JSON.parse(raw) as AuditLogEntry[]
  } catch {
    return []
  }
}

function writeDevAuditLogs(logs: AuditLogEntry[]): void {
  const storage = getStorage()
  if (!storage) return
  storage.setItem(AUDIT_STORAGE_KEY, JSON.stringify(logs))
}

function nextDevRegistrationNumber(existing: RegistrationRecord[]): string {
  let maxNum = 0
  for (const reg of existing) {
    const match = /^DEP-2026-(\d+)$/i.exec(reg.registrationNumber)
    if (match) {
      const parsed = Number.parseInt(match[1], 10)
      if (!Number.isNaN(parsed) && parsed > maxNum) {
        maxNum = parsed
      }
    }
  }
  return `DEP-2026-${String(maxNum + 1).padStart(4, '0')}`
}

function normalizeParticipants(
  teamSize: TeamSize,
  participants: ParticipantInput[]
): ParticipantInput[] {
  if (![1, 2, 3, 4].includes(teamSize)) {
    throw new Error('Team size must be between 1 and 4 participants.')
  }
  if (!Array.isArray(participants) || participants.length !== teamSize) {
    throw new Error(`Expected ${teamSize} participant(s), received ${participants?.length ?? 0}.`)
  }
  return participants.map((p, index) => {
    const fullName = p.fullName.trim()
    const email = p.email.trim()
    const phone = p.phone.trim()
    const department = p.department.trim()
    if (!fullName || !email || !phone || !department) {
      throw new Error(`Participant ${index + 1} is missing required details.`)
    }
    return {
      fullName,
      email,
      phone,
      academicYear: p.academicYear,
      department,
      role: index === 0 ? 'LEADER' : 'MEMBER',
    }
  })
}

async function requireAdminSession(): Promise<AdminSession> {
  const session = await getAdminSession()
  if (!session) {
    throw new Error('Unauthorized: Admin authentication required.')
  }
  return session
}

interface SupabaseRegistrationRow {
  id: string
  registration_number: string
  team_name?: string | null
  team_size: TeamSize
  leader_name: string
  leader_email: string
  leader_phone: string
  academic_year: AcademicYear
  department: string
  payment_status: PaymentStatus
  registration_status: RegistrationStatus
  created_at: string
  participants?: Array<{
    id: string
    registration_id: string
    full_name: string
    email: string
    phone: string
    academic_year: AcademicYear
    department: string
    participant_role: 'LEADER' | 'MEMBER'
  }>
  payments?:
    | Array<{
        id: string
        registration_id: string
        amount: 60
        payment_status: PaymentStatus
        transaction_reference: string
        payment_screenshot_path?: string | null
        verified_by?: string | null
        verified_at?: string | null
        rejection_reason?: string | null
        created_at: string
      }>
    | {
        id: string
        registration_id: string
        amount: 60
        payment_status: PaymentStatus
        transaction_reference: string
        payment_screenshot_path?: string | null
        verified_by?: string | null
        verified_at?: string | null
        rejection_reason?: string | null
        created_at: string
      }
}

function mapSupabaseRow(row: SupabaseRegistrationRow): RegistrationRecord {
  const rawPayment = Array.isArray(row.payments) ? row.payments[0] : row.payments
  const participants: ParticipantRecord[] = (row.participants ?? []).map((p) => ({
    id: p.id,
    registrationId: p.registration_id,
    fullName: p.full_name,
    email: p.email,
    phone: p.phone,
    academicYear: p.academic_year,
    department: p.department,
    role: p.participant_role,
  }))

  const payment: PaymentRecord = rawPayment
    ? {
        id: rawPayment.id,
        registrationId: rawPayment.registration_id,
        amount: 60,
        paymentStatus: rawPayment.payment_status,
        transactionReference: rawPayment.transaction_reference ?? '',
        paymentScreenshotDataUrl: rawPayment.payment_screenshot_path ?? undefined,
        verifiedBy: rawPayment.verified_by ?? undefined,
        verifiedAt: rawPayment.verified_at ?? undefined,
        rejectionReason: rawPayment.rejection_reason ?? undefined,
        createdAt: rawPayment.created_at,
      }
    : {
        id: `pay-${row.id}`,
        registrationId: row.id,
        amount: 60,
        paymentStatus: row.payment_status,
        transactionReference: '',
        createdAt: row.created_at,
      }

  return {
    id: row.id,
    registrationNumber: row.registration_number,
    teamName: row.team_name ?? undefined,
    teamSize: row.team_size,
    leaderName: row.leader_name,
    leaderEmail: row.leader_email,
    leaderPhone: row.leader_phone,
    academicYear: row.academic_year,
    department: row.department,
    paymentStatus: row.payment_status,
    registrationStatus: row.registration_status,
    participants,
    payment,
    createdAt: row.created_at,
  }
}

export async function getMyRegistration(): Promise<RegistrationRecord | null> {
  const supabase = getSupabaseClient()
  if (!supabase) return null

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser()
  if (authError || !user) return null

  const { data, error } = await supabase
    .from('registrations')
    .select('*, participants(*), payments(*)')
    .eq('user_id', user.id)
    .maybeSingle()

  if (error || !data) return null
  return mapSupabaseRow(data as SupabaseRegistrationRow)
}

export async function checkTeamNameAvailability(teamName: string): Promise<boolean> {
  const trimmed = teamName.trim()
  if (trimmed.length < 2) {
    return false
  }

  const supabase = getSupabaseClient()
  if (!supabase) {
    const normalized = trimmed.toLowerCase()
    const existing = readDevRegistrations()
    return !existing.some(
      (reg) => (reg.teamName ?? '').trim().toLowerCase() === normalized
    )
  }

  const { data, error } = await supabase.rpc('is_team_name_available', {
    p_team_name: trimmed,
  })
  if (error) {
    throw new Error(error.message)
  }
  return Boolean(data)
}

export async function createRegistration(input: {
  teamName: string
  teamSize: TeamSize
  participants: ParticipantInput[]
}): Promise<RegistrationRecord> {
  const teamName = input.teamName.trim()
  if (teamName.length < 2) {
    throw new Error('Team name must be at least 2 characters.')
  }

  const normalized = normalizeParticipants(input.teamSize, input.participants)
  const leader = normalized[0]
  const supabase = getSupabaseClient()

  if (!supabase) {
    const existing = readDevRegistrations()
    const normalizedTeamName = teamName.toLowerCase()
    if (
      existing.some(
        (reg) => (reg.teamName ?? '').trim().toLowerCase() === normalizedTeamName
      )
    ) {
      throw new Error('Team name already taken. Please choose another team name.')
    }
    const registrationId = generateId()
    const registrationNumber = nextDevRegistrationNumber(existing)
    const createdAt = new Date().toISOString()

    const participantRecords: ParticipantRecord[] = normalized.map((p) => ({
      id: generateId(),
      registrationId,
      fullName: p.fullName,
      email: p.email,
      phone: p.phone,
      academicYear: p.academicYear,
      department: p.department,
      role: p.role,
    }))

    const paymentRecord: PaymentRecord = {
      id: generateId(),
      registrationId,
      amount: 60,
      paymentStatus: 'PENDING',
      transactionReference: '',
      createdAt,
    }

    const record: RegistrationRecord = {
      id: registrationId,
      registrationNumber,
      teamName,
      teamSize: input.teamSize,
      leaderName: leader.fullName,
      leaderEmail: leader.email,
      leaderPhone: leader.phone,
      academicYear: leader.academicYear,
      department: leader.department,
      paymentStatus: 'PENDING',
      registrationStatus: 'AWAITING_PAYMENT',
      participants: participantRecords,
      payment: paymentRecord,
      createdAt,
    }

    writeDevRegistrations([record, ...existing])
    return record
  }

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser()
  if (userError || !user) {
    throw new Error('Authentication required. Please log in to complete registration.')
  }

  const existingForUser = await getMyRegistration()
  if (existingForUser) {
    throw new Error(
      `You already have an active registration (${existingForUser.registrationNumber}). Duplicate registrations are not permitted.`
    )
  }

  const available = await checkTeamNameAvailability(teamName)
  if (!available) {
    throw new Error('Team name already taken. Please choose another team name.')
  }

  const { data: regNumber, error: seqError } = await supabase.rpc('next_registration_number')
  if (seqError || typeof regNumber !== 'string') {
    throw new Error(seqError?.message ?? 'Failed to generate registration number.')
  }

  const registrationId = generateId()
  const { error: regError } = await supabase.from('registrations').insert({
    id: registrationId,
    user_id: user.id,
    registration_number: regNumber,
    team_name: teamName,
    team_size: input.teamSize,
    leader_name: leader.fullName,
    leader_email: leader.email,
    leader_phone: leader.phone,
    academic_year: leader.academicYear,
    department: leader.department,
    payment_status: 'PENDING',
    registration_status: 'AWAITING_PAYMENT',
  })
  if (regError) {
    if (regError.code === '23505' && regError.message.toLowerCase().includes('team_name')) {
      throw new Error('Team name already taken. Please choose another team name.')
    }
    throw new Error(regError.message)
  }

  const { error: partError } = await supabase.from('participants').insert(
    normalized.map((p) => ({
      registration_id: registrationId,
      full_name: p.fullName,
      email: p.email,
      phone: p.phone,
      academic_year: p.academicYear,
      department: p.department,
      participant_role: p.role,
    }))
  )
  if (partError) {
    throw new Error(partError.message)
  }

  const { error: payError } = await supabase.from('payments').insert({
    registration_id: registrationId,
    amount: 60,
    payment_status: 'PENDING',
    transaction_reference: '',
  })
  if (payError) {
    throw new Error(payError.message)
  }

  const created = await getRegistrationById(registrationId)
  if (!created) {
    throw new Error('Registration created but could not be reloaded.')
  }
  return created
}

export async function submitPaymentClaim(
  registrationId: string,
  payload: { transactionReference: string; screenshotDataUrl?: string }
): Promise<RegistrationRecord> {
  const transactionReference = payload.transactionReference.trim()
  if (!transactionReference) {
    throw new Error('Transaction reference / UTR is required to submit a payment claim.')
  }

  const supabase = getSupabaseClient()
  if (!supabase) {
    const records = readDevRegistrations()
    const index = records.findIndex((r) => r.id === registrationId)
    if (index === -1) {
      throw new Error('Registration not found.')
    }

    const current = records[index]
    if (current.paymentStatus === 'VERIFIED') {
      throw new Error('Payment has already been verified.')
    }

    const updated: RegistrationRecord = {
      ...current,
      paymentStatus: 'UNDER_REVIEW',
      registrationStatus: 'UNDER_REVIEW',
      payment: {
        ...current.payment,
        paymentStatus: 'UNDER_REVIEW',
        transactionReference,
        paymentScreenshotDataUrl: payload.screenshotDataUrl ?? current.payment.paymentScreenshotDataUrl,
        rejectionReason: undefined,
      },
    }

    const next = [...records]
    next[index] = updated
    writeDevRegistrations(next)
    return updated
  }

  const { data, error } = await supabase.rpc('submit_payment_claim', {
    p_registration_id: registrationId,
    p_transaction_reference: transactionReference,
    p_screenshot_path: payload.screenshotDataUrl ?? null,
  })
  if (error || !data) {
    throw new Error(error?.message ?? 'Failed to submit payment claim.')
  }
  return data as RegistrationRecord
}

export async function getRegistrationById(idOrNumber: string): Promise<RegistrationRecord | null> {
  const trimmed = idOrNumber.trim()
  if (!trimmed) return null

  const supabase = getSupabaseClient()
  if (!supabase) {
    const records = readDevRegistrations()
    const upper = trimmed.toUpperCase()
    return (
      records.find((r) => r.id === trimmed || r.registrationNumber.toUpperCase() === upper) ?? null
    )
  }

  const { data, error } = await supabase.rpc('get_registration_by_identifier', {
    p_identifier: trimmed,
  })
  if (error) {
    throw new Error(error.message)
  }
  return (data as RegistrationRecord | null) ?? null
}

export async function listRegistrations(): Promise<RegistrationRecord[]> {
  await requireAdminSession()
  const supabase = getSupabaseClient()

  if (!supabase) {
    return readDevRegistrations().sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    )
  }

  const { data, error } = await supabase
    .from('registrations')
    .select('*, participants(*), payments(*)')
    .order('created_at', { ascending: false })

  if (error) {
    throw new Error(error.message)
  }

  return ((data ?? []) as SupabaseRegistrationRow[]).map(mapSupabaseRow)
}

export async function verifyPayment(
  registrationId: string,
  adminId: string
): Promise<RegistrationRecord> {
  const session = await requireAdminSession()
  const actingAdminId = adminId.trim() || session.adminId
  const verifiedAt = new Date().toISOString()

  const supabase = getSupabaseClient()
  if (!supabase) {
    const records = readDevRegistrations()
    const index = records.findIndex((r) => r.id === registrationId)
    if (index === -1) {
      throw new Error('Registration not found.')
    }

    const current = records[index]
    const updated: RegistrationRecord = {
      ...current,
      paymentStatus: 'VERIFIED',
      registrationStatus: 'CONFIRMED',
      payment: {
        ...current.payment,
        paymentStatus: 'VERIFIED',
        verifiedBy: actingAdminId,
        verifiedAt,
        rejectionReason: undefined,
      },
    }

    const next = [...records]
    next[index] = updated
    writeDevRegistrations(next)

    const logs = readDevAuditLogs()
    const entry: AuditLogEntry = {
      id: generateId(),
      registrationId: current.id,
      registrationNumber: current.registrationNumber,
      action: 'VERIFIED',
      adminId: actingAdminId,
      createdAt: verifiedAt,
    }
    writeDevAuditLogs([entry, ...logs])

    return updated
  }

  const { error: payError } = await supabase
    .from('payments')
    .update({
      payment_status: 'VERIFIED',
      verified_by: actingAdminId,
      verified_at: verifiedAt,
      rejection_reason: null,
    })
    .eq('registration_id', registrationId)

  if (payError) throw new Error(payError.message)

  const { error: regError } = await supabase
    .from('registrations')
    .update({
      payment_status: 'VERIFIED',
      registration_status: 'CONFIRMED',
    })
    .eq('id', registrationId)

  if (regError) throw new Error(regError.message)

  const { error: auditError } = await supabase.from('audit_logs').insert({
    registration_id: registrationId,
    action: 'VERIFIED',
    admin_id: actingAdminId,
  })
  if (auditError) throw new Error(auditError.message)

  const reloaded = await getRegistrationById(registrationId)
  if (!reloaded) throw new Error('Registration not found after verification.')
  return reloaded
}

export async function rejectPayment(
  registrationId: string,
  adminId: string,
  reason: string
): Promise<RegistrationRecord> {
  const session = await requireAdminSession()
  const trimmedReason = reason.trim()
  if (!trimmedReason) {
    throw new Error('A non-empty rejection reason is required.')
  }

  const actingAdminId = adminId.trim() || session.adminId
  const nowIso = new Date().toISOString()

  const supabase = getSupabaseClient()
  if (!supabase) {
    const records = readDevRegistrations()
    const index = records.findIndex((r) => r.id === registrationId)
    if (index === -1) {
      throw new Error('Registration not found.')
    }

    const current = records[index]
    const updated: RegistrationRecord = {
      ...current,
      paymentStatus: 'REJECTED',
      registrationStatus: 'AWAITING_PAYMENT',
      payment: {
        ...current.payment,
        paymentStatus: 'REJECTED',
        rejectionReason: trimmedReason,
        verifiedBy: undefined,
        verifiedAt: undefined,
      },
    }

    const next = [...records]
    next[index] = updated
    writeDevRegistrations(next)

    const logs = readDevAuditLogs()
    const entry: AuditLogEntry = {
      id: generateId(),
      registrationId: current.id,
      registrationNumber: current.registrationNumber,
      action: 'REJECTED',
      reason: trimmedReason,
      adminId: actingAdminId,
      createdAt: nowIso,
    }
    writeDevAuditLogs([entry, ...logs])

    return updated
  }

  const { error: payError } = await supabase
    .from('payments')
    .update({
      payment_status: 'REJECTED',
      rejection_reason: trimmedReason,
      verified_by: null,
      verified_at: null,
    })
    .eq('registration_id', registrationId)

  if (payError) throw new Error(payError.message)

  const { error: regError } = await supabase
    .from('registrations')
    .update({
      payment_status: 'REJECTED',
      registration_status: 'AWAITING_PAYMENT',
    })
    .eq('id', registrationId)

  if (regError) throw new Error(regError.message)

  const { error: auditError } = await supabase.from('audit_logs').insert({
    registration_id: registrationId,
    action: 'REJECTED',
    reason: trimmedReason,
    admin_id: actingAdminId,
  })
  if (auditError) throw new Error(auditError.message)

  const reloaded = await getRegistrationById(registrationId)
  if (!reloaded) throw new Error('Registration not found after rejection.')
  return reloaded
}

export async function deleteRegistration(registrationId: string): Promise<void> {
  await requireAdminSession()
  const supabase = getSupabaseClient()

  if (!supabase) {
    const records = readDevRegistrations()
    const next = records.filter((r) => r.id !== registrationId)
    if (next.length === records.length) {
      throw new Error('Registration not found.')
    }
    writeDevRegistrations(next)
    const logs = readDevAuditLogs().filter((l) => l.registrationId !== registrationId)
    writeDevAuditLogs(logs)
    return
  }

  const { error } = await supabase
    .from('registrations')
    .delete()
    .eq('id', registrationId)

  if (error) {
    throw new Error(error.message)
  }
}

export async function listAuditLogs(): Promise<AuditLogEntry[]> {
  await requireAdminSession()
  const supabase = getSupabaseClient()

  if (!supabase) {
    return readDevAuditLogs().sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    )
  }

  const { data, error } = await supabase
    .from('audit_logs')
    .select('id, registration_id, action, reason, admin_id, created_at, registrations(registration_number)')
    .order('created_at', { ascending: false })

  if (error) {
    throw new Error(error.message)
  }

  interface SupabaseAuditRow {
    id: string
    registration_id: string
    action: 'VERIFIED' | 'REJECTED'
    reason: string | null
    admin_id: string
    created_at: string
    registrations: { registration_number: string } | Array<{ registration_number: string }> | null
  }

  return ((data ?? []) as unknown as SupabaseAuditRow[]).map((row) => {
    const regRel = Array.isArray(row.registrations) ? row.registrations[0] : row.registrations
    return {
      id: row.id,
      registrationId: row.registration_id,
      registrationNumber: regRel?.registration_number ?? row.registration_id,
      action: row.action,
      reason: row.reason ?? undefined,
      adminId: row.admin_id,
      createdAt: row.created_at,
    }
  })
}

export async function signInAdmin(email: string, password: string): Promise<AdminSession> {
  const trimmedEmail = email.trim()
  if (!trimmedEmail || !password) {
    throw new Error('Email and password are required.')
  }

  const supabase = getSupabaseClient()
  if (!supabase) {
    if (!import.meta.env.DEV) {
      throw new Error(
        'Dev-mock admin sign-in is disabled outside development mode. Configure Supabase to sign in.'
      )
    }

    const expectedEmail =
      (import.meta.env.VITE_DEV_ADMIN_EMAIL as string | undefined)?.trim() || 'admin@depathon.dev'
    const expectedPassword =
      (import.meta.env.VITE_DEV_ADMIN_PASSWORD as string | undefined) || 'depathon-dev-admin'

    if (trimmedEmail.toLowerCase() !== expectedEmail.toLowerCase() || password !== expectedPassword) {
      throw new Error('Invalid admin credentials.')
    }

    const session: AdminSession = {
      adminId: 'dev-admin-01',
      email: expectedEmail,
      role: 'ADMIN',
      mode: 'dev-mock',
    }
    const storage = getStorage()
    storage?.setItem(ADMIN_SESSION_STORAGE_KEY, JSON.stringify(session))
    return session
  }

  const { data, error } = await supabase.auth.signInWithPassword({
    email: trimmedEmail,
    password,
  })
  if (error || !data.user) {
    throw new Error(error?.message ?? 'Invalid admin credentials.')
  }

  const { data: adminRow, error: adminError } = await supabase
    .from('admin_users')
    .select('id, email, role')
    .eq('auth_user_id', data.user.id)
    .maybeSingle()

  if (adminError || !adminRow) {
    await supabase.auth.signOut()
    throw new Error('Access denied: This account is not an authorized DEPATHON admin.')
  }

  return {
    adminId: adminRow.id,
    email: adminRow.email ?? data.user.email ?? trimmedEmail,
    role: adminRow.role ?? 'ADMIN',
    mode: 'supabase',
  }
}

export async function getAdminSession(): Promise<AdminSession | null> {
  const supabase = getSupabaseClient()
  if (!supabase) {
    if (!import.meta.env.DEV) {
      return null
    }
    const storage = getStorage()
    const raw = storage?.getItem(ADMIN_SESSION_STORAGE_KEY)
    if (!raw) return null
    try {
      const parsed = JSON.parse(raw) as AdminSession
      return parsed && parsed.adminId ? parsed : null
    } catch {
      return null
    }
  }

  const { data, error } = await supabase.auth.getUser()
  if (error || !data.user) {
    return null
  }

  const { data: adminRow } = await supabase
    .from('admin_users')
    .select('id, email, role')
    .eq('auth_user_id', data.user.id)
    .maybeSingle()

  if (!adminRow) {
    return null
  }

  return {
    adminId: adminRow.id,
    email: adminRow.email ?? data.user.email ?? '',
    role: adminRow.role ?? 'ADMIN',
    mode: 'supabase',
  }
}

export async function signOutAdmin(): Promise<void> {
  const supabase = getSupabaseClient()
  if (!supabase) {
    const storage = getStorage()
    storage?.removeItem(ADMIN_SESSION_STORAGE_KEY)
    return
  }
  await supabase.auth.signOut()
}
