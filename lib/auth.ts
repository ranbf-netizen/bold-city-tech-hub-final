import { createClient } from '@/lib/supabase/server';
import { prisma } from '@/lib/prisma';
import { redirect } from 'next/navigation';
import type { Role } from '@/types/prisma';

export type AuthUser = {
  id: string;
  email: string;
  role: Role;
  emailVerified: boolean;
  profile: {
    firstName: string;
    lastName: string;
    avatarUrl: string | null;
  } | null;
};

/**
 * Returns the current authenticated user with profile, or null if not logged in.
 */
export async function getAuthUser(): Promise<AuthUser | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  const dbUser = await prisma.user.findUnique({
    where: { id: user.id },
    include: {
      profile: {
        select: { firstName: true, lastName: true, avatarUrl: true },
      },
    },
  });

  if (!dbUser) return null;

  return {
    id: dbUser.id,
    email: dbUser.email,
    role: dbUser.role,
    emailVerified: dbUser.emailVerified,
    profile: dbUser.profile,
  };
}

/**
 * Returns the current user or redirects to /login.
 */
export async function requireAuth(): Promise<AuthUser> {
  const user = await getAuthUser();
  if (!user) redirect('/login');
  return user;
}

/**
 * Returns the current user if they have the required role, or throws.
 */
export async function requireRole(role: Role): Promise<AuthUser> {
  const user = await requireAuth();
  const roleHierarchy: Role[] = ['GUEST', 'CUSTOMER', 'ADMIN', 'SUPER_ADMIN'];
  const userLevel = roleHierarchy.indexOf(user.role);
  const requiredLevel = roleHierarchy.indexOf(role);

  if (userLevel < requiredLevel) {
    redirect('/dashboard');
  }

  return user;
}

/**
 * Returns true if user has at least the given role.
 */
export function hasRole(userRole: Role, requiredRole: Role): boolean {
  const hierarchy: Role[] = ['GUEST', 'CUSTOMER', 'ADMIN', 'SUPER_ADMIN'];
  return hierarchy.indexOf(userRole) >= hierarchy.indexOf(requiredRole);
}
