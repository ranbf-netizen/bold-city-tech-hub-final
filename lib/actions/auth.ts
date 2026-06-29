'use server';

import { createClient } from '@/lib/supabase/server';
import { prisma } from '@/lib/prisma';
import {
  RegisterSchema,
  LoginSchema,
  ForgotPasswordSchema,
  ResetPasswordSchema,
  UpdateProfileSchema,
  type RegisterInput,
  type LoginInput,
  type ForgotPasswordInput,
  type ResetPasswordInput,
  type UpdateProfileInput,
} from '@/lib/validations/auth';
import { getAuthUser } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';

type ActionResult<T = undefined> =
  | { success: true; data?: T }
  | { success: false; error: string };

// ─────────────────────────────────────────
// REGISTER
// ─────────────────────────────────────────

export async function registerUser(input: RegisterInput): Promise<ActionResult> {
  const parsed = RegisterSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0].message };
  }

  const { email, password, firstName, lastName } = parsed.data;

  // Check if email already exists in our DB
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return { success: false, error: 'An account with this email already exists.' };
  }

  const supabase = await createClient();

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo: `${process.env.NEXT_PUBLIC_APP_URL}/api/auth/callback`,
    },
  });

  if (error || !data.user) {
    return { success: false, error: error?.message ?? 'Registration failed. Please try again.' };
  }

  // Create user + profile in our DB
  await prisma.user.create({
    data: {
      id: data.user.id,
      email,
      role: 'CUSTOMER',
      profile: {
        create: { firstName, lastName },
      },
    },
  });

  return { success: true };
}

// ─────────────────────────────────────────
// LOGIN
// ─────────────────────────────────────────

export async function loginUser(input: LoginInput): Promise<ActionResult> {
  const parsed = LoginSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0].message };
  }

  const { email, password } = parsed.data;
  const supabase = await createClient();

  const { data, error } = await supabase.auth.signInWithPassword({ email, password });

  if (error || !data.user) {
    return { success: false, error: 'Invalid email or password.' };
  }

  // Fetch role for redirect
  const dbUser = await prisma.user.findUnique({
    where: { id: data.user.id },
    select: { role: true },
  });

  if (!dbUser) {
    return { success: false, error: 'Account not found. Please contact support.' };
  }

  if (dbUser.role === 'ADMIN' || dbUser.role === 'SUPER_ADMIN') {
    redirect('/admin');
  }

  redirect('/dashboard');
}

// ─────────────────────────────────────────
// LOGOUT
// ─────────────────────────────────────────

export async function logoutUser(): Promise<void> {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect('/login');
}

// ─────────────────────────────────────────
// FORGOT PASSWORD
// ─────────────────────────────────────────

export async function requestPasswordReset(input: ForgotPasswordInput): Promise<ActionResult> {
  const parsed = ForgotPasswordSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0].message };
  }

  const supabase = await createClient();

  // Always return success to prevent email enumeration
  await supabase.auth.resetPasswordForEmail(parsed.data.email, {
    redirectTo: `${process.env.NEXT_PUBLIC_APP_URL}/reset-password`,
  });

  return { success: true };
}

// ─────────────────────────────────────────
// RESET PASSWORD
// ─────────────────────────────────────────

export async function resetPassword(input: ResetPasswordInput): Promise<ActionResult> {
  const parsed = ResetPasswordSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0].message };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({ password: parsed.data.password });

  if (error) {
    return { success: false, error: 'Failed to reset password. Please request a new link.' };
  }

  return { success: true };
}

// ─────────────────────────────────────────
// UPDATE PROFILE
// ─────────────────────────────────────────

export async function updateProfile(input: UpdateProfileInput): Promise<ActionResult> {
  const user = await getAuthUser();
  if (!user) return { success: false, error: 'Not authenticated.' };

  const parsed = UpdateProfileSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0].message };
  }

  await prisma.profile.update({
    where: { userId: user.id },
    data: parsed.data,
  });

  revalidatePath('/dashboard/profile');
  return { success: true };
}

// ─────────────────────────────────────────
// UPDATE AVATAR
// ─────────────────────────────────────────

export async function updateAvatar(avatarUrl: string): Promise<ActionResult> {
  const user = await getAuthUser();
  if (!user) return { success: false, error: 'Not authenticated.' };

  if (!avatarUrl.startsWith('https://')) {
    return { success: false, error: 'Invalid avatar URL.' };
  }

  await prisma.profile.update({
    where: { userId: user.id },
    data: { avatarUrl },
  });

  revalidatePath('/dashboard/profile');
  return { success: true };
}
