import { supabase } from './supabase/client';

export type UserRole = 'admin' | 'recepcion' | 'doctor';

export async function getUserRole(): Promise<UserRole | null> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;
  
  // We assume the role is stored in user_metadata for simplicity during migration
  // In a final version, this should be in a 'profiles' table with RLS
  return user.user_metadata?.rol as UserRole || 'recepcion';
}

export async function getUserProfile() {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;
  
  return {
    email: user.email,
    nombre: user.user_metadata?.nombre || user.email?.split('@')[0],
    rol: user.user_metadata?.rol as UserRole || 'recepcion'
  };
}
