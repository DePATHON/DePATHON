import type { AuthChangeEvent, Session, User } from '@supabase/supabase-js'
import { getSupabaseClient } from './supabaseClient'

export interface UserProfile {
  id: string
  full_name: string
  email: string
  created_at: string
  updated_at: string
}

export interface SignUpResult {
  user: User | null
  session: Session | null
  needsEmailConfirmation: boolean
}

function requireClient() {
  const client = getSupabaseClient()
  if (!client) {
    throw new Error('Supabase is not configured. Please check your environment variables.')
  }
  return client
}

function mapAuthError(message: string): string {
  const lower = message.toLowerCase()
  if (lower.includes('invalid login credentials')) {
    return 'Incorrect email or password. Please check your credentials and try again.'
  }
  if (lower.includes('email not confirmed')) {
    return 'Please verify your email address before entering the portal. Check your inbox for the confirmation link.'
  }
  if (lower.includes('user already registered') || lower.includes('already been registered')) {
    return 'An account with this email already exists. Please log in instead.'
  }
  if (lower.includes('rate limit') || lower.includes('too many requests')) {
    return 'Too many attempts. Please wait a moment and try again.'
  }
  if (lower.includes('password should be at least')) {
    return 'Password must be at least 8 characters long.'
  }
  return message
}

export async function getCurrentSession(): Promise<Session | null> {
  const client = getSupabaseClient()
  if (!client) return null
  const { data, error } = await client.auth.getSession()
  if (error) return null
  return data.session
}

export async function getCurrentUser(): Promise<User | null> {
  const client = getSupabaseClient()
  if (!client) return null
  const { data, error } = await client.auth.getUser()
  if (error) return null
  return data.user
}

export function onAuthStateChange(
  callback: (event: AuthChangeEvent, session: Session | null) => void
): () => void {
  const client = getSupabaseClient()
  if (!client) return () => {}
  const {
    data: { subscription },
  } = client.auth.onAuthStateChange(callback)
  return () => subscription.unsubscribe()
}

export async function signInWithEmail(
  email: string,
  password: string
): Promise<{ user: User; session: Session }> {
  const client = requireClient()
  const { data, error } = await client.auth.signInWithPassword({
    email: email.trim(),
    password,
  })
  if (error) {
    throw new Error(mapAuthError(error.message))
  }
  if (!data.user || !data.session) {
    throw new Error('Authentication failed. Please try again.')
  }
  return { user: data.user, session: data.session }
}

export async function signUpWithEmail(params: {
  fullName: string
  email: string
  password: string
  redirectTo?: string
}): Promise<SignUpResult> {
  const client = requireClient()
  const trimmedName = params.fullName.trim()
  const trimmedEmail = params.email.trim().toLowerCase()

  const { data: fnData, error: fnError } = await client.functions.invoke<{
    user?: { id: string; email: string }
    error?: string
  }>('signup-direct', {
    body: {
      fullName: trimmedName,
      email: trimmedEmail,
      password: params.password,
    },
  })

  if (fnError) {
    // Extract error message from FunctionsHttpError response context if available
    let serverMsg: string | null = null
    try {
      const ctx = (fnError as { context?: Response }).context
      if (ctx) {
        const parsed = (await ctx.json()) as { error?: string }
        if (parsed?.error) serverMsg = parsed.error
      }
    } catch {
      // Ignore JSON parse fallback
    }
    throw new Error(mapAuthError(serverMsg || fnError.message))
  }

  if (fnData?.error) {
    throw new Error(mapAuthError(fnData.error))
  }

  const { data: signInData, error: signInError } = await client.auth.signInWithPassword({
    email: trimmedEmail,
    password: params.password,
  })

  if (signInError || !signInData.user || !signInData.session) {
    throw new Error(
      mapAuthError(signInError?.message ?? 'Account created, but automatic sign-in failed.')
    )
  }

  return {
    user: signInData.user,
    session: signInData.session,
    needsEmailConfirmation: false,
  }
}

export async function sendPasswordResetEmail(email: string, redirectTo: string): Promise<void> {
  const client = requireClient()
  const { error } = await client.auth.resetPasswordForEmail(email.trim(), {
    redirectTo,
  })
  if (error) {
    throw new Error(mapAuthError(error.message))
  }
}

export async function updatePassword(newPassword: string): Promise<void> {
  const client = requireClient()
  const { error } = await client.auth.updateUser({
    password: newPassword,
  })
  if (error) {
    throw new Error(mapAuthError(error.message))
  }
}

export async function signOutUser(): Promise<void> {
  const client = getSupabaseClient()
  if (!client) return
  const { error } = await client.auth.signOut()
  if (error) {
    throw new Error(error.message)
  }
}

export async function getUserProfile(userId: string): Promise<UserProfile | null> {
  const client = getSupabaseClient()
  if (!client) return null
  const { data, error } = await client
    .from('profiles')
    .select('id, full_name, email, created_at, updated_at')
    .eq('id', userId)
    .maybeSingle()

  if (error || !data) return null
  return data as UserProfile
}

