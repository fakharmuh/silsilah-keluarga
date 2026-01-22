'use server';

import { createClient } from '@supabase/supabase-js';
import { revalidatePath } from 'next/cache';

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
  {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  }
);

export async function createUserAction(formData: FormData) {
  const email = formData.get('email') as string;
  const password = formData.get('password') as string;
  const firstName = formData.get('firstName') as string;
  const lastName = formData.get('lastName') as string;
  const role = formData.get('role') as string;

  console.log(`Creating user: ${email} with role: ${role}`);

  const { data: authData, error: authError } = await supabaseAdmin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { first_name: firstName, last_name: lastName }
  });

  if (authError) {
    console.error("Auth Error:", authError);
    return { error: authError.message };
  }
  
  if (!authData.user) return { error: 'Gagal membuat user' };

  const userId = authData.user.id;

  const { error: profileError } = await supabaseAdmin
    .from('user_profiles')
    .upsert({ 
        id: userId, 
        role: role 
    });

  if (profileError) {
    console.error("Profile Error:", profileError);
    await supabaseAdmin.auth.admin.deleteUser(userId);
    return { error: 'Gagal set role: ' + profileError.message };
  }

  revalidatePath('/roles');
  return { success: true };
}

export async function deleteUserAction(userId: string) {
  const { error } = await supabaseAdmin.auth.admin.deleteUser(userId);

  if (error) return { error: error.message };

  revalidatePath('/roles');
  return { success: true };
}