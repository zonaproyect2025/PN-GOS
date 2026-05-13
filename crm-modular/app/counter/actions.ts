'use server';

import { createClient } from '@/utils/supabase/server';
import { ValidationResult } from '@/app/types';
import { cookies } from 'next/headers'; // Importación faltante corregida
import { getUserContext } from '@/app/actions'; // <--- Agrega esta línea

// --- Interfaces para TypeScript ---
interface MemberRow {
  id: string;
  first_name: string;
  last_name: string;
  status: string;
  local_id: number;
}

interface LeadRow {
  id: string;
  first_name: string;
  last_name: string;
  assigned_fc_id: string | null;
}

interface ProfileRow {
  first_name: string;
  last_name: string;
}

interface RoleRow {
  id: string;
}

interface StaffAssignmentRow {
  user_id: string;
  profiles: ProfileRow | null; // Puede ser nulo si el join falla
}
// -----------------------------------------------

export async function validatePersonByDocument(formData: FormData): Promise<ValidationResult> {
  const supabase = await createClient();
  const documentNumber = formData.get('document') as string;

  if (!documentNumber) {
    throw new Error("El número de documento es requerido.");
  }

  // 1. BUSCAR EN MIEMBROS
  const { data: member, error: memberError } = await supabase
    .schema('members')
    .from('members')
    .select('id, first_name, last_name, status, local_id')
    .eq('dni', documentNumber)
    .maybeSingle();

  if (memberError) throw memberError;

  if (member) {
    const memberData = member as MemberRow;
    const localName = `Sede ID: ${memberData.local_id}`;
    const fullName = `${memberData.first_name} ${memberData.last_name}`;

    if (memberData.status === 'active') {
      return {
        status: 'active_member',
        data: {
          id: memberData.id,
          full_name: fullName,
          local_name: localName,
          member_status: memberData.status,
          message: `Hola ${fullName}. Eres miembro ACTIVO en ${localName}.`
        }
      };
    }

    return {
      status: 'inactive_member',
      data: {
        id: memberData.id,
        full_name: fullName,
        local_name: localName,
        message: `${fullName} es EX-MIEMBRO de ${localName}.`
      }
    };
  }

  // 2. BUSCAR EN LEADS
  const { data: lead, error: leadError } = await supabase
    .schema('crm')
    .from('leads')
    .select('id, first_name, last_name, assigned_fc_id')
    .eq('dni', documentNumber)
    .neq('status', 'converted')
    .maybeSingle();

  if (leadError) throw leadError;

  if (lead) {
    const leadData = lead as LeadRow;
    let fcName = 'Sin asignar';

    if (leadData.assigned_fc_id) {
      const { data: fcProfile } = await supabase
        .schema('iam')
        .from('profiles')
        .select('first_name, last_name')
        .eq('id', leadData.assigned_fc_id)
        .single();
      
      if (fcProfile) {
        const profile = fcProfile as ProfileRow;
        fcName = `${profile.first_name} ${profile.last_name}`;
      }
    }

    return {
      status: 'existing_lead',
      data: {
        id: leadData.id,
        full_name: `${leadData.first_name} ${leadData.last_name}`,
        current_fc_name: fcName,
        current_fc_id: leadData.assigned_fc_id || '',
        message: `${leadData.first_name} ya es prospecto.`
      }
    };
  }

  // 3. NUEVO PROSPECTO
  return {
    status: 'new_prospect',
    data: {
      document: documentNumber,
      message: `Documento nuevo.`
    }
  };
}

// --- FUNCIÓN REGISTRO ---
export async function registerNewLead(formData: FormData) {
  const supabase = await createClient();
  
  // 1. Obtener usuario autenticado (Counter)
  const { data: { user } } = await supabase.auth.getUser();
  
  // 2. Capturar datos
  const newLead = {
    first_name: formData.get('first_name') as string,
    last_name: formData.get('last_name') as string,
    dni: formData.get('dni') as string,
    document_type: formData.get('document_type') as string || 'DNI',
    phone: formData.get('phone') as string,
    email: formData.get('email') as string,
    source: formData.get('source') as string,
    notes: formData.get('notes') as string,
    assigned_fc_id: formData.get('assigned_fc_id') as string || null,
    registered_by: user?.id,
    status: 'new'
  };

  if (!newLead.first_name || !newLead.dni) {
    return { error: "Nombre y Documento son obligatorios." };
  }

  // 3. Insertar
  const { error } = await supabase
    .schema('crm')
    .from('leads')
    .insert([newLead]);

  if (error) {
    console.error("Error guardando Lead:", error);
    return { error: `Error de BD: ${error.message}` };
  }

  return { success: true, message: "¡Prospecto registrado correctamente!" };
}

// --- FUNCIÓN OBTENER FCs POR LOCAL ---

export async function getAvailableFCs() {
  const supabase = await createClient();
  const cookieStore = await cookies();
  const localId = cookieStore.get('current_local_id')?.value;

  if (!localId) return [];

  // PASO 1: Obtener el ID del rol 'fc'
  const { data: fcRole } = await supabase
    .schema('iam')
    .from('roles')
    .select('id')
    .eq('name', 'fc')
    .single();

  if (!fcRole) {
    console.error("No existe el rol 'fc'");
    return [];
  }

  // PASO 2: Buscar asignaciones (staff_assignments)
  // Obtenemos los profile_id de quienes son FC en este local
  const { data: assignments, error: errorAssign } = await supabase
    .schema('iam')
    .from('staff_assignments')
    .select('profile_id') // Tu columna se llama profile_id según tu query
    .eq('local_id', Number(localId))
    .eq('role_id', fcRole.id)
    .eq('is_active', true);

  if (errorAssign || !assignments) {
    console.error("Error buscando asignaciones FC:", errorAssign);
    return [];
  }

  // Extraer los IDs de perfil: ['id1', 'id2', ...]
  const profileIds = assignments.map((a: any) => a.profile_id).filter(Boolean);

  if (profileIds.length === 0) return [];

  // PASO 3: Buscar los nombres en profiles (manual join)
  const { data: profiles, error: errorProfiles } = await supabase
    .schema('iam')
    .from('profiles')
    .select('id, full_name')
    .in('id', profileIds); // Buscamos donde ID esté en la lista

  if (errorProfiles || !profiles) {
    console.error("Error buscando perfiles FC:", errorProfiles);
    return [];
  }

  // PASO 4: Formatear resultado
  return profiles.map((p: any) => ({
    id: p.id,
    name: p.full_name || 'Sin Nombre'
  }));
}


export async function reassignLead(formData: FormData) {
  const supabase = await createClient();
  const cookieStore = await cookies();

  // 1. Obtener datos
  const leadId = formData.get('lead_id') as string;
  const newFcId = formData.get('new_fc_id') as string;
  const currentLocalId = cookieStore.get('current_local_id')?.value;

  if (!leadId || !newFcId) {
    return { error: "Faltan datos para reasignar." };
  }

  // 2. Actualizar el Lead
  const { error } = await supabase
    .schema('crm')
    .from('leads')
    .update({ 
      assigned_fc_id: newFcId,
      // Opcional: Actualizar notas o metadata para indicar el cambio de sede
    })
    .eq('id', leadId);

  if (error) {
    console.error("Error reasignando lead:", error);
    return { error: "No se pudo reasignar el prospecto." };
  }

  // 3. (Opcional) Registrar en logs del lead si tuvieras una tabla de historial
  // Por ahora retornamos éxito
  return { success: true, message: "Prospecto reasignado correctamente a esta sede." };
}


// --- ACCIÓN: Validar y usar Pase de Visita (Check-in Lead) ---
export async function validateGuestPass(formData: FormData) {
  const supabase = await createClient();
  const passCode = formData.get('pass_code') as string;

  if (!passCode) return { error: "Ingrese un código de pase." };

  // 1. Buscar el pase
  const { data: pass, error } = await supabase
    .schema('ops')
    .from('guest_passes')
    .select('*')
    .eq('pass_code', passCode.toUpperCase()) // Aseguramos mayúsculas
    .maybeSingle();

  if (error || !pass) {
    return { error: "Pase no encontrado. Verifique el código." };
  }

  // 2. Validar estado
  if (pass.status === 'used') {
    return { error: "Este pase ya fue utilizado anteriormente.", pass };
  }

  // 3. Validar fecha (Válido solo hoy)
  const today = new Date().toISOString().split('T')[0];
  if (pass.valid_date !== today) {
     return { error: `El pase venció el ${pass.valid_date}. No es válido para hoy.`, pass };
  }

  // 4. Marcar como usado (Check-in)
  const { error: updateError } = await supabase
    .schema('ops')
    .from('guest_passes')
    .update({ 
        status: 'used', 
        used_at: new Date().toISOString() 
    })
    .eq('id', pass.id);

  if (updateError) {
    return { error: "Error al registrar el ingreso." };
  }

  // 5. Éxito
  return { 
    success: true, 
    message: `Ingreso autorizado para ${pass.guest_name}`,
    pass 
  };
}

// --- ACCIÓN 1: Consultar detalle del Pase (Sin marcar usado) ---
export async function previewGuestPass(passCode: string) {
  const supabase = await createClient();

  if (!passCode) return { error: "Ingrese un código." };

  // Buscamos el pase
  const { data: pass, error } = await supabase
    .schema('ops')
    .from('guest_passes')
    .select('*')
    .eq('pass_code', passCode.toUpperCase())
    .maybeSingle();

  if (error || !pass) {
    return { error: "Pase no encontrado." };
  }

  // Verificamos estado para advertir antes de confirmar
  if (pass.status === 'used') {
    return { error: "Este pase ya fue utilizado.", pass };
  }
  
  // Obtenemos datos extra del lead para mostrar al Counter
  let leadInfo = null;
  if (pass.guest_dni) {
     const { data: lead } = await supabase
        .schema('crm')
        .from('leads')
        .select('id, first_name, last_name, notes, phone')
        .eq('dni', pass.guest_dni)
        .maybeSingle();
     leadInfo = lead;
  }

  return { 
    success: true, 
    pass, 
    leadInfo 
  };
}

// --- ACCIÓN 2: Confirmar Ingreso (Marcar usado + Log) ---
export async function confirmLeadCheckIn(passId: string, leadId: string) {
  const supabase = await createClient();
  const context = await getUserContext();

  // 1. Actualizar el pase a 'used'
  const { error: updateError } = await supabase
    .schema('ops')
    .from('guest_passes')
    .update({ 
        status: 'used', 
        used_at: new Date().toISOString() 
    })
    .eq('id', passId);

  if (updateError) {
    return { error: "Error al registrar ingreso." };
  }

  // 2. Obtener código del pase para el log
  const { data: passData } = await supabase
    .schema('ops')
    .from('guest_passes')
    .select('pass_code')
    .eq('id', passId)
    .single();

  const passCode = passData?.pass_code || passId;

  // 3. REGISTRO AUTOMÁTICO EN LOG DEL LEAD
  await supabase
    .schema('crm')
    .from('follow_ups')
    .insert({
      lead_id: leadId,
      notes: `Ingreso a gimnasio con Pase Nro ${passCode}.`,
      task_type: 'checkin',
      status: 'completed',
      assigned_to: context?.profileId, // Counter que valida
      due_date: new Date().toISOString(),
      completed_at: new Date().toISOString()
    });

  return { success: true };
}