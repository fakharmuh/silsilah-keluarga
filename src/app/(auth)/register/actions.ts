'use server';

import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';

export async function registerAction(formData: FormData) {
  const tokenInput = formData.get('familyToken') as string;
  const correctToken = process.env.FAMILY_REGISTRATION_CODE;
  if (tokenInput !== correctToken) {
      return { error: 'Kode Keluarga SALAH! Hubungi admin.' };
  }

  const email = formData.get('email') as string;
  const password = formData.get('password') as string;

  const firstName = formData.get('firstName') as string;
  const lastName = formData.get('lastName') as string;
  const nickname = formData.get('nickname') as string;
  const gender = formData.get('gender') as string;
  const birthDate = formData.get('birthDate') as string;

  const cookieStore = await cookies();
  const supabasePublic = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() { return cookieStore.getAll() },
        setAll(cookiesToSet) { }
      }
    }
  );

  const { error: authError } = await supabasePublic.auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo: `${process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'}/auth/callback`,
      data: { 
        first_name: firstName, 
        last_name: lastName,
        nickname: nickname,
        gender: gender,
        birth_date: birthDate
      }
    }
  });

  if (authError) return { error: authError.message };
  
  // Sukses, suruh cek email
  return { success: true };
}