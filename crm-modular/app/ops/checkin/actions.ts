'use server';

import { createClient } from '@/utils/supabase/server';
import { cookies } from 'next/headers';


// --- ACCIÓN 1: Vista Previa (Lectura Rápida) ---
export async function previewCheckin(identifier: string) {
  const supabase = await createClient();
  const localId = (await cookies()).get('current_local_id')?.value;

  if (!identifier) return { error: "Ingrese código.", status: "error" };

  // 1. Intentar leer del Cache Rápido
  let cacheData = await supabase
    .schema('ops')
    .from('checkin_cache')
    .select('*')
    .or(`dni.eq.${identifier},member_code.eq.${identifier}`)
    .maybeSingle();

  // 2. Si no hay cache, usar Query Compleja (Fallback)
  if (!cacheData.data) {
    const { data: complexData, error } = await supabase
      .schema('members')
      .from('members')
      .select(`
        id, dni, member_code, first_name, last_name, photo_url, date_of_birth,
        contracts: sales.contracts (
          id, status, start_date, end_date, purchase_date, is_frozen, freeze_start_date, freeze_end_date, plan_snapshot,
          plan: sales.plans ( plan_category )
        )
      `)
      .or(`dni.eq.${identifier},member_code.eq.${identifier}`)
      .maybeSingle();
    
    if (error || !complexData) return { status: "not_found", error: "No encontrado." };
    
    // Transformar datos complejos a formato plano para la UI
    // (Lógica de transformación simple para este ejemplo)
    cacheData.data = {
        ...complexData,
        full_name: `${complexData.first_name} ${complexData.last_name}`,
        birth_date: complexData.date_of_birth,
        status: complexData.contracts?.[0]?.status,
        plan_name: complexData.contracts?.[0]?.plan_snapshot?.name,
        plan_category: complexData.contracts?.[0]?.plan?.plan_category,
        end_date: complexData.contracts?.[0]?.end_date,
        contract_id: complexData.contracts?.[0]?.id
    };
  }

  const member = cacheData.data;

  // Validaciones básicas
  if (member.status === 'inactive') return { status: "red", member, reason: "Miembro Inactivo." };

  // 3. Obtener Configuración (Días de gracia)
  const { data: settings } = await supabase
    .schema('core')
    .from('checkin_settings')
    .select('activation_grace_days, yellow_max_days, orange_max_days')
    .eq('local_id', Number(localId))
    .single();

  const graceDays = settings?.activation_grace_days || 15;

  // 4. Cálculos de Semáforo y Cumpleaños
  const today = new Date();
  const todayStr = today.toISOString().split('T')[0];
  
  let semaphore = 'green';
  let remainingDays = 0;
  
  // Si está activo, calcular vencimiento
  if (member.status === 'active' && member.end_date) {
    const endDate = new Date(member.end_date);
    remainingDays = Math.ceil((endDate.getTime() - today.getTime()) / (1000 * 3600 * 24));
    
    if (remainingDays < 0) semaphore = 'red';
    else if (remainingDays <= (settings?.yellow_max_days || 7)) semaphore = 'yellow';
    else if (remainingDays <= (settings?.orange_max_days || 15)) semaphore = 'orange';
  } else if (member.status === 'pending_activation') {
    // Si está pendiente, semáforo azul (especial para activación)
    semaphore = 'blue'; 
  } else if (member.status === 'frozen') {
    semaphore = 'purple'; // Especial para congelados
  }

  // Cumpleaños
  let isBirthday = false;
  if (member.birth_date) {
    const bday = new Date(member.birth_date);
    isBirthday = (bday.getMonth() === today.getMonth() && bday.getDate() === today.getDate());
  }

  // Retornar todo lo necesario para la UI
  return {
    status: semaphore,
    member: {
      id: member.id,
      full_name: member.full_name,
      dni: member.dni,
      member_code: member.member_code,
      photo_url: member.photo_url,
      isBirthday,
      birth_date: member.birth_date
    },
    contract: {
      id: member.contract_id,
      end_date: member.end_date,
      plan_name: member.plan_name,
      plan_category: member.plan_category,
      status: member.status // Importante para saber qué lógica aplicar
    },
    settings: { graceDays }, // Pasamos gracia a la UI si se necesita mostrar
    remainingDays
  };
}

// --- ACCIÓN 2: Confirmar Ingreso (Escritura) ---
export async function confirmCheckin(formData: FormData) {
  const supabase = await createClient();
  const localId = (await cookies()).get('current_local_id')?.value;

  const memberId = formData.get('member_id') as string;
  const contractId = formData.get('contract_id') as string;
  const currentStatus = formData.get('current_status') as string;
  const isBirthday = formData.get('is_birthday') === 'true';

  // 1. Obtener datos necesarios del contrato y configuración
  const [{ data: contract }, { data: settings }] = await Promise.all([
    supabase.schema('sales').from('contracts').select('*').eq('id', contractId).single(),
    supabase.schema('core').from('checkin_settings').select('activation_grace_days').eq('local_id', Number(localId)).single()
  ]);

  if (!contract) return { error: "Contrato no encontrado." };

  const today = new Date();
  const graceDays = settings?.activation_grace_days || 15;
  let newStartDate = contract.start_date;
  let newEndDate = contract.end_date;
  let newStatus = contract.status;
  let logMessage = "Ingreso registrado.";

  // --- LÓGICA A: ACTIVACIÓN (PENDING_ACTIVATION) ---
  if (currentStatus === 'pending_activation') {
    const purchaseDate = new Date(contract.purchase_date);
    const daysElapsed = Math.floor((today.getTime() - purchaseDate.getTime()) / (1000 * 3600 * 24));
    
    const duration = (contract.plan_snapshot as any)?.duration_value || 30;
    const bonus = contract.bonus_days || 0;
    const totalDuration = duration + bonus;

    if (daysElapsed <= graceDays) {
      // Caso Normal: Dentro de gracia
      newStartDate = today.toISOString().split('T')[0];
      newEndDate = new Date(today.getTime() + (totalDuration * 24 * 60 * 60 * 1000)).toISOString().split('T')[0];
      logMessage = `Activación exitosa. Plan inicia hoy. Vence: ${newEndDate}`;
    } else {
      // Caso Castigo: Fuera de gracia
      const startDateCalc = new Date(purchaseDate);
      startDateCalc.setDate(startDateCalc.getDate() + graceDays);
      newStartDate = startDateCalc.toISOString().split('T')[0];
      
      const endDateCalc = new Date(startDateCalc);
      endDateCalc.setDate(endDateCalc.getDate() + totalDuration);
      newEndDate = endDateCalc.toISOString().split('T')[0];
      
      logMessage = `Activación tardía (${daysElapsed} días). Inicio ajustado a ${newStartDate}.`;
    }
    
    newStatus = 'active';
    
    // Actualizar Contrato
    await supabase.schema('sales').from('contracts').update({
      start_date: newStartDate,
      end_date: newEndDate,
      status: newStatus,
      auto_activation_date: today.toISOString()
    }).eq('id', contractId);
  }

  // --- LÓGICA B: DESCONGELAMIENTO (FROZEN) ---
  if (currentStatus === 'frozen' || contract.is_frozen) {
    // Asumimos que el counter confirmó "Romper Freeze"
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    
    // Calcular días a agregar
    const freezeStart = new Date(contract.freeze_start_date);
    const daysToAdd = Math.ceil((yesterday.getTime() - freezeStart.getTime()) / (1000 * 3600 * 24)) + 1;
    
    if (daysToAdd > 0) {
      const currentEnd = new Date(contract.end_date);
      currentEnd.setDate(currentEnd.getDate() + daysToAdd);
      newEndDate = currentEnd.toISOString().split('T')[0];
      
      logMessage = `Congelamiento roto. Se agregaron ${daysToAdd} días. Nueva fecha fin: ${newEndDate}`;
      
      // Actualizar Contrato
      await supabase.schema('sales').from('contracts').update({
        end_date: newEndDate,
        is_frozen: false,
        status: 'active',
        total_frozen_days: (contract.total_frozen_days || 0) + daysToAdd
      }).eq('id', contractId);
    }
  }

  // --- REGISTROS COMUNES ---
  
  // 1. Log de Miembro
  if (isBirthday) {
    logMessage += " 🎂 ¡Visitó en su cumpleaños!";
  }
  
  await supabase.schema('members').from('logs').insert({
    member_id: memberId,
    log_type: 'check_in',
    content: logMessage
  });

  // 2. Asistencia
  await supabase.schema('ops').from('attendance_log').insert({
    member_id: memberId,
    contract_id: contractId,
    local_id: Number(localId),
    action_taken: 'check_in'
  });

  // 3. Actualizar Cache
  await supabase.rpc('ops.refresh_checkin_cache', { p_member_id: memberId });

  return { success: true, message: logMessage };
}