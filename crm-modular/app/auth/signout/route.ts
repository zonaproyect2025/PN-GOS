import { createClient } from '@/utils/supabase/server';
import { NextResponse } from 'next/server';

export async function POST() {
  const supabase = await createClient();

  // 1. Cerrar sesión en Supabase
  await supabase.auth.signOut();

  // 2. Borrar la cookie de local manualmente (por seguridad)
  const response = NextResponse.redirect(new URL('/login', process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'));
  
  response.cookies.set('current_local_id', '', {
    maxAge: -1, // Expira inmediatamente
    path: '/',
  });

  return response;
}