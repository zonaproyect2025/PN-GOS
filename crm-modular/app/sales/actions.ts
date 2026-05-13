'use server';

import { createClient } from '@/utils/supabase/server';
import { cookies } from 'next/headers';
import { getUserContext } from '@/app/actions';
import { revalidatePath } from 'next/cache';

// --- FUNCIÓN 1: Traer Historial de Compras (Contratos) ---
export async function getMemberContracts(memberId: string) {
  const supabase = await createClient();
  
  // Traemos TODOS los contratos del miembro
  const { data, error } = await supabase
    .schema('sales')
    .from('contracts')
    .select('*') // Obtenemos todo, incluyendo plan_snapshot
    .eq('member_id', memberId)
    .order('created_at', { ascending: false });

  if (error) {
    console.error("Error trayendo contratos:", error);
    return [];
  }
  
  return data;
}

// --- FUNCIÓN 2: Traer Planes Disponibles para Venta ---
export async function getAvailableProducts(memberId: string, type: 'membership' | 'service') {
  const supabase = await createClient();
  
  // 1. Traer TODOS los planes activos
  const { data: plans, error } = await supabase
    .schema('sales')
    .from('plans')
    .select('*')
    .eq('status', 'active');

  if (error) {
    console.error("Error trayendo planes:", error);
    return [];
  }

  // 2. Filtrar por tipo (Membresía vs Servicio) en JavaScript
  // Usamos el campo service_type
  const filteredPlans = plans.filter(plan => {
    const isMembership = plan.service_type === 'srv-mb' || plan.service_type === 'MB';
    return type === 'membership' ? isMembership : !isMembership;
  });

  // 3. Calcular Precio y Acción (Simplificado)
  // Nota: Aquí podrías agregar la lógica de Renovación/Upgrade si lo deseas, pero primero validemos que carguen.
  return filteredPlans.map(plan => {
    return { 
      ...plan, 
      action: type === 'membership' ? 'initial' : 'service', 
      displayPrice: plan.price 
    };
  });
}


// --- ACCIÓN: Obtener Planes Disponibles para un Miembro ---

export async function getPlansForMember(memberId: string) {
  const supabase = await createClient();
  const today = new Date();
  const RENEWAL_WINDOW_DAYS = 15;

  // 1. Obtener contrato activo (Solo membresías base)
  const { data: activeContract } = await supabase
    .schema('sales')
    .from('contracts')
    .select('*, plans!inner(price, service_type)')
    .eq('member_id', memberId)
    .eq('status', 'active')
    .in('plans.service_type', ['srv-mb', 'MB'])
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle();

  let daysRemaining = Infinity;
  if (activeContract?.end_date) {
    const endDate = new Date(activeContract.end_date);
    const diff = endDate.getTime() - today.getTime();
    daysRemaining = Math.ceil(diff / (1000 * 3600 * 24));
  }

  // 2. Obtener todos los planes con su tipo de servicio (Join)
  const { data: plans, error } = await supabase
    .schema('sales')
    .from('plans')
    .select(`
      *,
      service_type_details:service_types ( requires_base_membership )
    `) // Traer detalles del tipo de servicio
    .eq('status', 'active');

  if (error) {
    console.error("Error fetching plans:", error);
    return [];
  }
  if (!plans) return [];

  // 3. Determinar acción
  return plans.map(plan => {
    // Determinar si es membresía base (Code 'MB' o ID 'srv-mb')
    const isMembership = plan.service_type === 'srv-mb' || plan.service_type === 'MB';

    // Extraer flag de requerimiento
    const requiresBase = (plan.service_type_details as any)?.requires_base_membership || false;

    // A. Lógica Membresías
    if (isMembership) {
      if (activeContract) {
        if (activeContract.plan_id === plan.id) {
          if (daysRemaining <= RENEWAL_WINDOW_DAYS) {
            return { ...plan, action: 'renew', displayPrice: plan.price_renewal || plan.price, requires_base_membership: false };
          }
          return { ...plan, action: 'locked', displayPrice: plan.price, lockedReason: 'Aún no está en periodo de renovación', requires_base_membership: false };
        }

        if (plan.allow_upgrade && plan.price > activeContract.plans.price) {
          const diff = plan.price - activeContract.plans.price;
          return { ...plan, action: 'upgrade', displayPrice: diff, requires_base_membership: false };
        }
        
        return { ...plan, action: 'locked', displayPrice: plan.price, requires_base_membership: false };
      }
      return { ...plan, action: 'initial', displayPrice: plan.price, requires_base_membership: false };
    }

    // B. Lógica Servicios (PT/NT)
    return { 
      ...plan, 
      action: 'service', 
      displayPrice: plan.price,
      requires_base_membership: requiresBase // Importante para la UI
    };
  });
}
// --- ACCIÓN: Ejecutar Venta ---
export async function executeMemberSale(formData: FormData) {
  const supabase = await createClient();
  const context = await getUserContext();
  const localId = (await cookies()).get('current_local_id')?.value;

  const memberId = formData.get('member_id') as string;
  const planId = formData.get('plan_id') as string;
  const actionType = formData.get('action_type') as string;
  const startDateInput = formData.get('start_date') as string;

  // 1. Obtener Plan
  const { data: plan } = await supabase.schema('sales').from('plans').select('*').eq('id', planId).single();
  if (!plan) return { error: "Plan no encontrado." };

  // 2. Obtener Contrato Activo (si existe)
  const { data: activeContract } = await supabase
    .schema('sales')
    .from('contracts')
    .select('*')
    .eq('member_id', memberId)
    .eq('status', 'active')
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle();

  // 3. Variables de Cálculo
  let finalPrice = 0;
  let startDate = startDateInput ? new Date(startDateInput) : new Date();
  let endDate = new Date();
  let previousContractId = null;
  let logMsg = "";

  const duration = plan.duration_value + (plan.default_bonus_days || 0);

  // --- LÓGICA DE NEGOCIO SEGÚN TIPO ---

  // A. UPGRADE
  if (actionType === 'upgrade') {
    if (!activeContract || !activeContract.plan_snapshot) return { error: "No hay contrato activo para actualizar." };
    
    // Validación de Seguridad: Precio nuevo debe ser mayor
    if (plan.price <= activeContract.plan_snapshot.price) {
       return { error: "El plan nuevo debe ser de mayor precio para ser un Upgrade." };
    }

    finalPrice = plan.price - activeContract.plan_snapshot.price;
    
    // Fechas: Mantiene inicio original, recalcula fin
    startDate = new Date(activeContract.start_date);
    endDate = new Date(startDate);
    endDate.setDate(endDate.getDate() + duration);
    
    // Cancelar anterior
    await supabase.schema('sales').from('contracts')
      .update({ status: 'cancelled', cancellation_reason: `Upgrade a ${plan.name}` })
      .eq('id', activeContract.id);
    
    previousContractId = activeContract.id;
    logMsg = `UPGRADE: De ${activeContract.plan_snapshot.name} a ${plan.name}. Diferencia: ${finalPrice}`;
  } 
  
  // B. RENOVACIÓN
  else if (actionType === 'renewal') {
    if (!activeContract) return { error: "No hay contrato activo para renovar." };

    // Validación de Seguridad: Ventana de 15 días
    const today = new Date();
    const endDateObj = new Date(activeContract.end_date);
    const diffDays = Math.ceil((endDateObj.getTime() - today.getTime()) / (1000 * 3600 * 24));

    if (diffDays > 15) {
       return { error: `Renovación no permitida. Aún faltan ${diffDays} días.` };
    }

    finalPrice = plan.price_renewal || plan.price;

    // Fechas: Empieza al día siguiente de vencer
    startDate = new Date(activeContract.end_date);
    startDate.setDate(startDate.getDate() + 1);
    
    endDate = new Date(startDate);
    endDate.setDate(endDate.getDate() + duration);
    
    logMsg = `RENOVACIÓN: Plan ${plan.name}. Inicio: ${startDate.toLocaleDateString()}`;
  } 
  
  // C. SERVICIO ADICIONAL
  else if (actionType === 'service') {
    finalPrice = plan.price;
    startDate = startDateInput ? new Date(startDateInput) : new Date();
    endDate = new Date(startDate);
    endDate.setDate(endDate.getDate() + duration);
    logMsg = `SERVICIO ADICIONAL: Contratado ${plan.name}.`;
  } 
  
  // D. INICIAL
  else {
    finalPrice = plan.price;
    startDate = startDateInput ? new Date(startDateInput) : new Date();
    endDate = new Date(startDate);
    endDate.setDate(endDate.getDate() + duration);
    logMsg = `VENTA INICIAL: ${plan.name}.`;
  }

  // 4. CREAR CONTRATO
  const { data: newContract, error: contractError } = await supabase
    .schema('sales')
    .from('contracts')
    .insert({
      member_id: memberId,
      local_id: Number(localId),
      plan_id: plan.id,
      plan_sku: plan.sku_code,
      plan_snapshot: plan,
      purchase_date: new Date().toISOString(),
      start_date: startDate.toISOString(),
      end_date: endDate.toISOString(),
      status: 'pending_payment',
      paid_amount: 0,
      bonus_days: plan.default_bonus_days,
      remaining_sessions: plan.is_visit_based ? plan.guest_pass_included : null,
      allowed_freeze_days: plan.freezing_days,
      selling_fc_id: context?.profileId,
      parent_contract_id: previousContractId
    })
    .select('id')
    .single();

  if (contractError) {
    console.error(contractError);
    return { error: "Error al crear contrato." };
  }

  // 5. GENERAR ORDEN DE PAGO (Simplificado, usa tu lógica de series real)
  const orderCode = `ORD-${Date.now()}`; 
  
  await supabase.schema('finance').from('payment_transactions').insert({
    member_id: memberId,
    contract_id: newContract.id,
    amount: finalPrice,
    currency: 'PEN',
    status: 'pending',
    description: logMsg,
    created_by: context?.id,
    order_code: orderCode
  });

  // 6. LOG MIEMBRO
  await supabase.schema('members').from('logs').insert({
    member_id: memberId,
    created_by: context?.id,
    log_type: actionType,
    content: logMsg
  });

  revalidatePath('/members');
  return { success: true, message: `Orden generada. Precio: S/. ${finalPrice.toFixed(2)}` };
}