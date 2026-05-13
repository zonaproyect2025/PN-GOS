'use server';

import { createClient } from '@/utils/supabase/server';
import { getUserContext } from '@/app/actions';
import { revalidatePath } from 'next/cache';

// 1. Buscar Miembros (DNI o Nombre)
export async function searchMembers(query: string, type: 'dni' | 'name') {
  const supabase = await createClient();
  
  let queryBuilder = supabase
    .schema('members')
    .from('members')
    .select('id, first_name, last_name, dni, status, member_code')
    .order('created_at', { ascending: false });

  if (query) {
    if (type === 'dni') {
      queryBuilder = queryBuilder.ilike('dni', `%${query}%`);
    } else {
      queryBuilder = queryBuilder.or(`first_name.ilike.%${query}%,last_name.ilike.%${query}%`);
    }
  }

  const { data, error } = await queryBuilder.limit(50);
  if (error) {
    console.error("Error buscando miembros:", error);
    return [];
  }
  return data;
}

// ... dentro de app/members/actions.ts

// --- ACCIÓN: Obtener Contratos del Miembro (Sin JOIN con plans) ---
export async function getMemberContracts(memberId: string) {
  const supabase = await createClient();
  
  const { data, error } = await supabase
    .schema('sales')
    .from('contracts')
    .select('*') // Traemos todo, incluyendo plan_snapshot
    .eq('member_id', memberId)
    .order('created_at', { ascending: false });

  if (error) {
    console.error("Error trayendo contratos:", error);
    return [];
  }
  
  return data;
}

// --- ACCIÓN: Traer Planes para Venta (Filtrados por tipo) ---
export async function getAvailableProducts(memberId: string, type: 'membership' | 'service') {
  const supabase = await createClient();
  const today = new Date();
  const RENEWAL_WINDOW_DAYS = 15;

  // 1. Contrato activo actual (solo membresía base)
  const { data: activeContract } = await supabase
    .schema('sales')
    .from('contracts')
    .select('*, plans!inner(price, service_type)')
    .eq('member_id', memberId)
    .eq('status', 'active')
    .in('plans.service_type', ['srv-mb', 'MB']) // Solo membresías
    .maybeSingle();

  let daysRemaining = Infinity;
  if (activeContract?.end_date) {
    const diff = new Date(activeContract.end_date).getTime() - today.getTime();
    daysRemaining = Math.ceil(diff / (1000 * 3600 * 24));
  }

  // 2. Traer todos los planes activos
  const { data: plans } = await supabase
    .schema('sales')
    .from('plans')
    .select('*')
    .eq('status', 'active');

  if (!plans) return [];

  // 3. Filtrar y etiquetar según el tipo solicitado
  return plans
    .filter(p => {
      const isMB = p.service_type === 'srv-mb' || p.service_type === 'MB';
      return type === 'membership' ? isMB : !isMB;
    })
    .map(plan => {
      // --- Lógica solo para Membresías ---
      if (type === 'membership') {
        if (activeContract) {
          // Renovación
          if (activeContract.plan_id === plan.id && daysRemaining <= RENEWAL_WINDOW_DAYS) {
            return { ...plan, action: 'renew', displayPrice: plan.price_renewal || plan.price };
          }
          // Upgrade
          if (plan.allow_upgrade && plan.price > activeContract.plans.price) {
            return { ...plan, action: 'upgrade', displayPrice: plan.price - activeContract.plans.price };
          }
          // Locked
          return { ...plan, action: 'locked', displayPrice: plan.price };
        }
        // Inicial
        return { ...plan, action: 'initial', displayPrice: plan.price };
      }

      // --- Lógica para Servicios ---
      return { ...plan, action: 'service', displayPrice: plan.price };
    });
}


// 2. Obtener Detalles y Logs
export async function getMemberContext(memberId: string) {
  const supabase = await createClient();

  // Datos del miembro
  const { data: member } = await supabase
    .schema('members')
    .from('members')
    .select('*')
    .eq('id', memberId)
    .single();

  // Logs
  const { data: logs } = await supabase
    .schema('members')
    .from('logs')
    .select('*')
    .eq('member_id', memberId)
    .order('created_at', { ascending: false });

  return { member, logs: logs || [] };
}

// 3. Actualizar Perfil
export async function updateMemberProfile(formData: FormData) {
  const supabase = await createClient();
  const id = formData.get('id') as string;

  // Objeto con TODOS los campos actualizables
  const updates = {
    first_name: formData.get('first_name'),
    last_name: formData.get('last_name'),
    document_type: formData.get('document_type'), // Nuevo
    // dni no se actualiza
    date_of_birth: formData.get('date_of_birth'), // Nuevo
    gender: formData.get('gender'), // Nuevo
    nationality: formData.get('nationality'), // Nuevo
    email: formData.get('email'),
    phone_1: formData.get('phone_1'),
    phone_2: formData.get('phone_2'), // Nuevo
    address: formData.get('address'),
    district: formData.get('district'),
    emergency_contact_name: formData.get('emergency_contact_name'),
    emergency_contact_phone: formData.get('emergency_contact_phone'),
    is_corporate: formData.get('is_corporate') === 'true', // Boolean
    company_name: formData.get('company_name'), // Nuevo
    ruc: formData.get('ruc'), // Nuevo
    updated_at: new Date().toISOString()
  };

  const { error } = await supabase
    .schema('members')
    .from('members')
    .update(updates)
    .eq('id', id);

  if (error) return { error: "Error al actualizar" };
  return { success: true };
}

// 4. Agregar Log
export async function addMemberLog(formData: FormData) {
  const supabase = await createClient();
  const context = await getUserContext();
  
  const { error } = await supabase
    .schema('members')
    .from('logs')
    .insert({
      member_id: formData.get('member_id'),
      created_by: context?.id,
      log_type: 'nota',
      content: formData.get('content')
    });

  if (error) return { error: "Error guardando log" };
  revalidatePath('/members');
  return { success: true };
}

// --- ACCIÓN: Congelar Membresía (Freezing) ---
export async function freezeMembership(formData: FormData) {
  const supabase = await createClient();
  const context = await getUserContext();
  
  const contractId = formData.get('contract_id') as string;
  const startDate = formData.get('start_date') as string;
  const endDate = formData.get('end_date') as string;
  const reason = formData.get('reason') as string;

  // 1. Insertar en tabla de detalles de congelamiento
  const { error: freezeError } = await supabase
    .schema('sales')
    .from('contract_freezes')
    .insert({
      contract_id: contractId,
      start_date: startDate,
      end_date: endDate,
      reason: reason,
      status: 'active'
    });

  if (freezeError) return { error: "Error al registrar congelamiento." };

  // 2. Actualizar estado del contrato
  const { error: contractError } = await supabase
    .schema('sales')
    .from('contracts')
    .update({ 
      is_frozen: true, 
      freeze_start_date: startDate, 
      freeze_end_date: endDate 
    })
    .eq('id', contractId);

  if (contractError) return { error: "Error al actualizar contrato." };

  // 3. Log
  const memberId = formData.get('member_id') as string;
  await supabase.schema('members').from('logs').insert({
    member_id: memberId,
    created_by: context?.id,
    log_type: 'freeze',
    content: `Congelamiento aplicado desde ${startDate} hasta ${endDate}.`
  });

  // 4. Actualizar Cache
  await supabase.schema('ops').rpc('refresh_checkin_cache', { p_member_id: memberId });

  revalidatePath('/members');
  return { success: true };
}