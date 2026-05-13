'use server';

import { createClient } from '@/utils/supabase/server';
import { cookies } from 'next/headers';
import { getUserContext } from '@/app/actions';
import { revalidatePath } from 'next/cache';


// --- ACCIÓN: Obtener Mis Leads Asignados ---
export async function getMyAssignedLeads() {
  const supabase = await createClient();
  const context = await getUserContext();

  // Validamos que tenga profileId (ID de iam.profiles)
  if (!context || !context.profileId) return [];

  const { data, error } = await supabase
    .schema('crm')
    .from('leads')
    .select('*')
    .eq('assigned_fc_id', context.profileId) // Filtramos por el perfil del FC
    .order('created_at', { ascending: false });

  if (error) {
    console.error("Error obteniendo leads:", error);
    return [];
  }
  return data;
}

// --- ACCIÓN: Buscar Leads (DNI o Nombre) ---
export async function searchLeads(query: string, type: 'dni' | 'name') {
  const supabase = await createClient();
  const context = await getUserContext();
  
  if (!context || !context.profileId) return [];

  let queryBuilder = supabase
    .schema('crm')
    .from('leads')
    .select('*')
    .eq('assigned_fc_id', context.profileId); // Respetamos que sean SUYOS

  if (type === 'dni') {
    queryBuilder = queryBuilder.ilike('dni', `%${query}%`);
  } else {
    // Buscar en nombre o apellido
    queryBuilder = queryBuilder.or(`first_name.ilike.%${query}%,last_name.ilike.%${query}%`);
  }

  const { data, error } = await queryBuilder;
  if (error) {
    console.error("Error buscando leads:", error);
    return [];
  }
  return data;
}

// --- ACCIÓN: Validar DNI (Estilo Counter para FC) ---
export async function validateDniForFC(dni: string) {
  const supabase = await createClient();

  // 1. Buscar en Miembros (members.members)
  const { data: member } = await supabase
    .schema('members')
    .from('members')
    .select('id, first_name, last_name, status')
    .eq('dni', dni)
    .maybeSingle();

  if (member) {
    return { status: 'is_member', data: member };
  }

  // 2. Buscar en Leads (crm.leads)
  const { data: lead } = await supabase
    .schema('crm')
    .from('leads')
    .select('*')
    .eq('dni', dni)
    .maybeSingle();

  if (lead) {
    return { status: 'is_lead', data: lead };
  }

  // 3. Disponible para crear
  return { status: 'new' };
}

// --- ACCIÓN: Crear Lead (Auto-asignado) ---
export async function createLeadByFC(formData: FormData) {
  const supabase = await createClient();
  const context = await getUserContext();

  // Necesitamos el profileId para asignar y el id (auth) para registered_by
  if (!context || !context.profileId) {
    return { error: "Usuario no válido o sin perfil de staff." };
  }

  const newLead = {
    first_name: formData.get('first_name') as string,
    last_name: formData.get('last_name') as string,
    document_type: formData.get('document_type') as string || 'DNI',
    dni: formData.get('dni') as string,
    phone: formData.get('phone') as string,
    email: formData.get('email') as string,
    source: 'fc_capture', // Origen específico
    notes: formData.get('notes') as string,
    assigned_fc_id: context.profileId, // AUTO-ASIGNADO (profile ID)
    registered_by: context.id,         // Quién registró (auth user ID)
    status: 'new'
  };

  const { error } = await supabase
    .schema('crm')
    .from('leads')
    .insert([newLead]);

  if (error) {
    console.error("Error creando lead:", error);
    return { error: error.message };
  }
  
  revalidatePath('/crm/leads');
  return { success: true };
}


// --- ACCIÓN: Actualizar Lead Info (CORREGIDO) ---
export async function updateLeadInfo(formData: FormData) {
  const supabase = await createClient();
  const id = formData.get('id') as string;

  // 1. Construimos el objeto base
  const updates: any = {
    first_name: formData.get('first_name'),
    last_name: formData.get('last_name'),
    phone: formData.get('phone'),
    email: formData.get('email'),
    source: formData.get('source'),
    notes: formData.get('notes'),
    updated_at: new Date().toISOString()
  };

  // 2. Lógica de Estado y Motivo de Pérdida
  const lostReason = formData.get('lost_reason') as string;
  
  if (lostReason && lostReason.trim() !== '') {
    // Si hay motivo de pérdida, actualizamos estado y guardamos motivo
    updates.status = 'lost';
    updates.lost_reason = lostReason;
  } else {
    // Si no hay motivo, limpiamos el campo (opcional) pero NO tocamos el status
    // a menos que quieras lógica para reactivarlo aquí.
    updates.lost_reason = null;
  }

  const { error } = await supabase
    .schema('crm')
    .from('leads')
    .update(updates)
    .eq('id', id);

  if (error) {
    console.error("Error actualizando lead:", error);
    return { error: "Error al actualizar: " + error.message };
  }
  
  revalidatePath('/crm/leads');
  return { success: true };
}

// --- ACCIÓN: Obtener Historial (Logs) ---
export async function getLeadLogs(leadId: string) {
  const supabase = await createClient();
  
  const { data, error } = await supabase
    .schema('crm')
    .from('follow_ups')
    .select('*')
    .eq('lead_id', leadId)
    .order('due_date', { ascending: true }); // Orden cronológico (chat)

  if (error) {
    console.error("Error trayendo logs:", error);
    return [];
  }
  return data;
}

// --- ACCIÓN: Agregar Seguimiento (Log) y Actualizar Estado ---
export async function addFollowUp(formData: FormData) {
  const supabase = await createClient();
  const context = await getUserContext();

  const leadId = formData.get('lead_id') as string;
  const note = formData.get('note') as string;

  if (!note) return { error: "Nota vacía" };

  // 1. Insertar el comentario
  const { error } = await supabase
    .schema('crm')
    .from('follow_ups')
    .insert({
      lead_id: leadId,
      notes: note,
      task_type: 'comentario', 
      status: 'completed',
      assigned_to: context?.profileId,
      due_date: new Date().toISOString(),
      completed_at: new Date().toISOString()
    });

  if (error) return { error: "Error guardando nota" };
  
  // 2. Actualizar estado del Lead a 'contacted' si era 'new'
  await supabase
    .schema('crm')
    .from('leads')
    .update({ status: 'contacted' })
    .eq('id', leadId)
    .eq('status', 'new'); // Solo si era nuevo

  return { success: true };
}


// --- ACCIÓN: Generar Pase de Visita (Validado + Log) ---
export async function generateGuestPass(leadId: string) {
  const supabase = await createClient();
  const context = await getUserContext();
  
  // 1. Obtener datos del Lead
  const { data: lead, error: leadError } = await supabase
    .schema('crm')
    .from('leads')
    .select('*')
    .eq('id', leadId)
    .single();

  if (leadError || !lead) return { error: "Lead no encontrado." };

  // 2. Validaciones de Seguridad
  if (context?.roleName === 'fc' && lead.assigned_fc_id !== context.profileId) {
    return { error: "Este lead no está asignado a usted." };
  }
  if (lead.status === 'converted') {
    return { error: "El lead ya es miembro." };
  }

  // 3. VALIDACIÓN NUEVA: ¿Tiene pase activo?
  const { data: activePasses } = await supabase
    .schema('ops')
    .from('guest_passes')
    .select('id, pass_code')
    .eq('guest_dni', lead.dni)
    .eq('status', 'valid')
    .limit(1); // Solo ver si existe uno

  if (activePasses && activePasses.length > 0) {
    return { 
      error: `El lead ya tiene un pase activo: ${activePasses[0].pass_code}. No se puede generar otro.` 
    };
  }

  // 4. Generar Código Único
  const passCode = Math.random().toString(36).substring(2, 8).toUpperCase();
  const localId = (await cookies()).get('current_local_id')?.value;

  // 5. Insertar Pase en ops.guest_passes
  const { error: insertError } = await supabase
    .schema('ops')
    .from('guest_passes')
    .insert({
      pass_code: passCode,
      guest_name: `${lead.first_name} ${lead.last_name}`,
      guest_dni: lead.dni,
      inviter_id: context?.profileId,
      local_id: Number(localId),
      valid_date: new Date().toISOString().split('T')[0],
      status: 'valid',
    });

  if (insertError) {
    console.error("Error insertando pase:", insertError);
    return { error: "Error al generar el pase en BD." };
  }

  // 6. REGISTRO AUTOMÁTICO EN LOG (Follow Up)
  await supabase
    .schema('crm')
    .from('follow_ups')
    .insert({
      lead_id: leadId,
      notes: `Pase Nro ${passCode} generado activo.`,
      task_type: 'pase',
      status: 'completed',
      assigned_to: context?.profileId,
      due_date: new Date().toISOString(),
      completed_at: new Date().toISOString()
    });

  return { 
    success: true, 
    passCode, 
    guestName: `${lead.first_name} ${lead.last_name}`
  };
}

// --- ACCIÓN: Convertir Lead a Miembro ---
export async function convertLeadToMember(leadId: string) {
  const supabase = await createClient();
  
  // 1. Obtener datos del Lead
  const { data: lead, error: leadError } = await supabase
    .schema('crm')
    .from('leads')
    .select('*')
    .eq('id', leadId)
    .single();

  if (leadError || !lead) return { error: "Lead no encontrado" };

  // 2. Crear Miembro
  const localId = (await cookies()).get('current_local_id')?.value;
  
  const { data: newMember, error: memberError } = await supabase
    .schema('members')
    .from('members')
    .insert({
      first_name: lead.first_name,
      last_name: lead.last_name,
      dni: lead.dni,
      email: lead.email,
      phone_1: lead.phone,
      lead_id: lead.id,
      status: 'active', 
      local_id: Number(localId || 1)
    })
    .select('id')
    .single();

  if (memberError) return { error: "Error creando miembro: " + memberError.message };

  // 3. Actualizar Lead a 'converted'
  await supabase
    .schema('crm')
    .from('leads')
    .update({ status: 'converted' })
    .eq('id', leadId);

  revalidatePath('/crm/leads');
  revalidatePath('/members');
  
  return { success: true, memberId: newMember.id };
}

// --- ACCIÓN: Cerrar Venta (Con Rollback Seguro) ---
export async function closeSale(formData: FormData) {
  const supabase = await createClient();
  const context = await getUserContext();
  const cookieStore = await cookies();

  const leadId = formData.get('lead_id') as string;
  const planId = formData.get('plan_id') as string;
  const startDateString = formData.get('start_date') as string;
  const localId = cookieStore.get('current_local_id')?.value;

  // Variables para control de rollback
  let newMemberId: string | null = null;
  let newContractId: string | null = null;

  try {
    // 1. Obtener Lead y Plan
    const { data: lead } = await supabase.schema('crm').from('leads').select('*').eq('id', leadId).single();
    if (!lead) throw new Error("Lead no encontrado");

    const { data: plan } = await supabase.schema('sales').from('plans').select('*').eq('id', planId).single();
    if (!plan) throw new Error("Plan no encontrado");

    // 2. Cálculos
    const purchaseDate = new Date();
    const startDate = startDateString ? new Date(startDateString + "T00:00:00") : new Date();
    if (isNaN(startDate.getTime())) throw new Error("Fecha de inicio inválida.");

    const duration = plan.duration_value || 0;
    const bonus = plan.default_bonus_days || 0;
    const totalDays = duration + bonus;
    const endDate = new Date(startDate);
    endDate.setDate(endDate.getDate() + totalDays);

    const isVisitBased = plan.is_visit_based || false;
    const remainingSessions = isVisitBased ? (plan.guest_pass_included || 0) : null;

    // 3. Crear Miembro
    const { data: newMember, error: memberError } = await supabase
      .schema('members')
      .from('members')
      .insert({
        first_name: lead.first_name, 
        last_name: lead.last_name,
        document_type: lead.document_type || 'DNI', 
        dni: lead.dni,
        email: lead.email, phone_1: lead.phone, lead_id: lead.id,
        local_id: Number(localId || 1), status: 'active', nationality: 'PERUANA', user_id: null,
      })
      .select('id')
      .single();

    if (memberError) throw new Error("Error creando miembro: " + memberError.message);
    newMemberId = newMember.id; // Guardamos ID para rollback

    // 4. Crear Contrato
    const { data: newContract, error: contractError } = await supabase
      .schema('sales')
      .from('contracts')
      .insert({
        member_id: newMemberId, local_id: Number(localId), plan_id: plan.id,
        plan_sku: plan.sku_code, plan_snapshot: plan,
        purchase_date: purchaseDate.toISOString(),
        start_date: startDate.toISOString(), end_date: endDate.toISOString(),
        status: 'pending_payment', paid_amount: 0, bonus_days: bonus,
        remaining_sessions: remainingSessions, allowed_freeze_days: plan.freezing_days || 0,
        selling_fc_id: context?.profileId,
      })
      .select('id')
      .single();

    if (contractError) throw new Error("Error creando contrato: " + contractError.message);
    newContractId = newContract.id; // Guardamos ID para rollback

    // 5. Generar Código de Orden
    const { data: serialConfig, error: serialError } = await supabase
      .schema('finance')
      .from('order_serials')
      .select('*')
      .eq('local_id', Number(localId))
      .eq('is_active', true)
      .single();

    if (serialError || !serialConfig) {
        console.error("Error config serial:", serialError);
        throw new Error(`No hay serie de orden configurada para la sede ${localId}. Contacte a soporte.`);
    }

    const series = serialConfig.series;
    const nextNum = serialConfig.next_number;
    const formattedNum = String(nextNum).padStart(5, '0');
    const fullOrderCode = `${series}-${formattedNum}`;

    // 6. Insertar Orden de Pago
    const { error: paymentError } = await supabase
      .schema('finance')
      .from('payment_transactions')
      .insert({
        member_id: newMemberId,
        contract_id: newContractId,
        amount: plan.price,
        currency: 'PEN',
        status: 'pending',
        description: `Plan: ${plan.name} (${plan.sku_code})`,
        created_by: context?.id,
        order_code: fullOrderCode
      });

    if (paymentError) {
        console.error("Error insertando pago:", paymentError);
        throw new Error("Error al generar orden de pago: " + paymentError.message);
    }

    // 7. Actualizar Correlativo
    await supabase
      .schema('finance')
      .from('order_serials')
      .update({ next_number: nextNum + 1 })
      .eq('id', serialConfig.id);

    // 8. Actualizar Lead y Logs (Commit final)
    await supabase.schema('crm').from('leads').update({ status: 'converted' }).eq('id', leadId);

    await supabase.schema('crm').from('follow_ups').insert({
      lead_id: leadId, notes: `VENTA REGISTRADA. Orden #${fullOrderCode}. \nACCIONES: Enviar a Caja.`,
      task_type: 'venta', status: 'completed', assigned_to: context?.profileId,
      due_date: new Date().toISOString(), completed_at: new Date().toISOString()
    });

    await supabase.schema('members').from('logs').insert({
      member_id: newMemberId, created_by: context?.id, log_type: 'sales_order',
      content: `Contrato creado: ${plan.name}. Orden #${fullOrderCode}.`
    });

    revalidatePath('/crm/leads');
    revalidatePath('/members');
    return { success: true, memberId: newMemberId };

  } catch (error: any) {
    console.error("ERROR EN VENTA, INICIANDO ROLLBACK:", error);
    
    // ROLLBACK: Borrar lo creado para no dejar basura
    if (newContractId) await supabase.schema('sales').from('contracts').delete().eq('id', newContractId);
    if (newMemberId) await supabase.schema('members').from('members').delete().eq('id', newMemberId);
    
    return { error: error.message || "Error desconocido en el proceso." };
  }
}

// --- ACCIONES NUEVAS PARA GESTIÓN DE MIEMBROS ---
export async function getAvailablePlans() {
  const supabase = await createClient();
  
  const { data, error } = await supabase
    .schema('sales')
    .from('plans')
    .select('*')
    .eq('status', 'active') // Corregido: usamos 'status' en lugar de 'is_active'
    .order('price', { ascending: true });

  if (error) {
    console.error("Error trayendo planes:", error);
    return [];
  }
  return data;
}
// Obtener detalles de un miembro
export async function getMemberDetails(memberId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .schema('members')
    .from('members')
    .select('*')
    .eq('id', memberId)
    .single();
  
  if (error) return null;
  return data;
}

// Actualizar datos del miembro
export async function updateMemberProfile(formData: FormData) {
  const supabase = await createClient();
  const id = formData.get('id') as string;

  const updates = {
    phone_1: formData.get('phone_1'),
    phone_2: formData.get('phone_2'),
    email: formData.get('email'),
    address: formData.get('address'),
    district: formData.get('district'),
    emergency_contact_name: formData.get('emergency_contact_name'),
    emergency_contact_phone: formData.get('emergency_contact_phone'),
    date_of_birth: formData.get('date_of_birth'),
    gender: formData.get('gender'),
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

// Agregar Log a Miembro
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
  return { success: true };
}

// Obtener Logs de Miembro
export async function getMemberLogs(memberId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .schema('members')
    .from('logs')
    .select('*')
    .eq('member_id', memberId)
    .order('created_at', { ascending: false });
  
  if (error) return [];
  return data;
}
