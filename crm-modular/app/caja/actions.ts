'use server';

import { createClient } from '@/utils/supabase/server';
import { getUserContext } from '@/app/actions';
import { revalidatePath } from 'next/cache';
import { cookies } from 'next/headers';

// --- ACCIÓN: Obtener Datos para el Formulario de Caja ---
export async function getCashierSetupData() {
    const supabase = await createClient();
    const localId = (await cookies()).get('current_local_id')?.value;
    
    // 1. Obtener datos de la empresa
    const { data: company } = await supabase
        .schema('core')
        .from('company_settings')
        .select('*')
        .single();
    
    // 2. Obtener series disponibles para esta sede
    const { data: serials } = await supabase
        .schema('finance')
        .from('invoice_serials')
        .select('*')
        .eq('local_id', Number(localId))
        .eq('is_active', true);

    return { company, serials };
}

// --- ACCIÓN: Buscar Órdenes Pendientes por DNI ---
export async function getPendingOrdersByDni(dni: string) {
  const supabase = await createClient();

  // 1. Buscar miembro por DNI
  const { data: member, error: memberError } = await supabase
    .schema('members')
    .from('members')
    .select('id, first_name, last_name, dni')
    .eq('dni', dni)
    .maybeSingle();

  if (memberError) {
    console.error("Error buscando miembro:", memberError);
    return { error: "Error en la base de datos." };
  }
  
  if (!member) {
    return { error: "Miembro no encontrado con ese DNI." };
  }

  // 2. Buscar órdenes de pago pendientes para este miembro
  const { data: orders, error: ordersError } = await supabase
    .schema('finance')
    .from('payment_transactions')
    .select('*')
    .eq('member_id', member.id)
    .eq('status', 'pending')
    .order('created_at', { ascending: false });

  if (ordersError) {
    console.error("Error buscando órdenes:", ordersError);
    return { error: "Error buscando órdenes de pago." };
  }

  return { 
    success: true, 
    member: member, 
    orders: orders || [] 
  };
}

// --- ACCIÓN: Procesar Pago y Generar Comprobante ---
export async function processPayment(formData: FormData) {
  const supabase = await createClient();
  const context = await getUserContext();

  // 1. Obtener datos del formulario
  const memberId = formData.get('member_id') as string;
  const issuerRuc = formData.get('issuer_ruc') as string;
  const voucherType = formData.get('voucher_type') as string;
  const series = formData.get('series') as string;
  const number = formData.get('number') as string;
  const receiverDocType = formData.get('receiver_doc_type') as string;
  const receiverDocNumber = formData.get('receiver_doc_number') as string;
  const issueDate = formData.get('issue_date') as string;
  
  // IDs de órdenes seleccionadas (formato JSON string)
  const selectedOrderIds = JSON.parse(formData.get('selected_orders') as string) as string[];
  const totalAmount = parseFloat(formData.get('total_amount') as string);

  // Validaciones básicas
  if (!selectedOrderIds || selectedOrderIds.length === 0) {
    return { error: "No se seleccionaron órdenes para pagar." };
  }
  if (!series || !number) {
    return { error: "Serie y número de comprobante son obligatorios." };
  }

  // 2. Crear el Comprobante (Invoice)
  const { data: newInvoice, error: invoiceError } = await supabase
    .schema('finance')
    .from('invoices')
    .insert({
      member_id: memberId,
      issuer_ruc: issuerRuc,
      voucher_type: voucherType,
      series: series,
      number: number,
      receiver_doc_type: receiverDocType,
      receiver_doc_number: receiverDocNumber,
      issue_date: issueDate,
      total_amount: totalAmount,
      processed_by: context?.id, // Cajero
      status: 'active'
    })
    .select('id')
    .single();

  if (invoiceError) {
    console.error("Error creando factura:", invoiceError);
    if (invoiceError.message.includes('unique')) {
       return { error: `El comprobante ${series}-${number} ya existe.` };
    }
    return { error: "Error al emitir comprobante." };
  }

  // 3. Actualizar las Órdenes (Vincular al comprobante y marcar pagadas)
  const { error: updateError } = await supabase
    .schema('finance')
    .from('payment_transactions')
    .update({
      status: 'paid',
      invoice_id: newInvoice.id,
      paid_at: new Date().toISOString()
    })
    .in('id', selectedOrderIds);

  if (updateError) {
    console.error("Error actualizando órdenes:", updateError);
    return { error: "Error al actualizar órdenes de pago." };
  }

  // 4. Procesar Activaciones, Logs y Cache
  const { data: paidOrders, error: fetchError } = await supabase
    .schema('finance')
    .from('payment_transactions')
    .select('id, contract_id, description')
    .in('id', selectedOrderIds);

  if (fetchError || !paidOrders) {
    return { error: "Error obteniendo detalles de órdenes pagadas." };
  }

  // Iterar sobre cada orden
  for (const order of paidOrders) {
    
    // A. Log en Miembro
    await supabase
      .schema('members')
      .from('logs')
      .insert({
        member_id: memberId,
        created_by: context?.id,
        log_type: 'payment',
        content: `PAGO CONFIRMADO: ${order.description}. Comprobante: ${series}-${number}.`
      });

    // B. Activar Contrato y Poblar Cache
    if (order.contract_id) {
      const { error: contractUpdateError } = await supabase
        .schema('sales')
        .from('contracts')
        .update({ status: 'pending_activation' })
        .eq('id', order.contract_id);

      if (contractUpdateError) {
        console.error(`Error activando contrato ${order.contract_id}:`, contractUpdateError);
      } else {
        // *** CORRECCIÓN APLICADA: Sintaxis correcta para llamar a función en schema 'ops' ***
        const { error: rpcError } = await supabase
          .schema('ops')
          .rpc('refresh_checkin_cache', { 
            p_member_id: memberId 
          });
          
        if (rpcError) {
          console.error("Error poblando cache de check-in:", rpcError);
          // No frenamos el proceso, el cache se puede reparar con la tool bulk.
        }
      }
    }
  }

  revalidatePath('/caja');
  
  return { success: true, message: `Pago procesado correctamente. Comprobante: ${series}-${number}` };
}