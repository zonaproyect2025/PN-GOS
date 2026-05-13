'use server';

import { createClient } from '@/utils/supabase/server';
import { cookies } from 'next/headers';

export async function setCurrentLocal(localId: number) {
  const cookieStore = await cookies();
  cookieStore.set('current_local_id', String(localId), {
    path: '/',
    maxAge: 60 * 60 * 24 * 7,
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
  });
  return { success: true };
}

export async function getUserContext() {
  const supabase = await createClient();
  const cookieStore = await cookies();
  
  try {
    // 1. Usuario Auth
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return null;

    const localId = cookieStore.get('current_local_id')?.value;
    let localName = 'Sin Sede';
    
    if (localId) {
       const { data: loc } = await supabase.schema('core').from('locations').select('name').eq('id', localId).single();
       if(loc) localName = loc.name;
    }

    // 2. Buscar en iam.profiles
    const { data: profile } = await supabase
      .schema('iam')
      .from('profiles')
      .select('id, full_name') // 'id' aquí es el profile_id
      .eq('user_id', user.id)
      .maybeSingle();

    if (profile) {
      let roleName = 'staff_no_sede';
      
      if (localId) {
        const { data: assignment } = await supabase
          .schema('iam')
          .from('staff_assignments')
          .select('role_id')
          .eq('profile_id', profile.id)
          .eq('local_id', Number(localId))
          .eq('is_active', true)
          .maybeSingle();

        if (assignment && assignment.role_id) {
            const { data: role } = await supabase
              .schema('iam')
              .from('roles')
              .select('name')
              .eq('id', assignment.role_id)
              .single();
            if(role) roleName = role.name;
        }
      }

      // --- CORRECCIÓN AQUÍ ---
      return {
        id: user.id,            // auth.users.id
        email: user.email,
        name: profile.full_name,
        localId: localId ? Number(localId) : null,
        localName,
        roleName,
        profileId: profile.id   // <--- ESTA LÍNEA FALTABA
      };
    }

    // ... resto del código (miembros, guest, etc.)
    return { id: user.id, email: user.email, name: user.email, localId: null, localName: 'Sin Sede', roleName: 'guest', profileId: null };

  } catch (e) {
    console.error("Error en getUserContext", e);
    return null;
  }
}