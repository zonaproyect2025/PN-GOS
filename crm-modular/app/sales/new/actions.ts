'use server'

import { createClient } from "@/utils/supabase/server"
import { revalidatePath } from "next/cache"

export async function createContract(formData: FormData) {
  const supabase = await createClient()

  const memberId = formData.get('member_id') as string
  const planId = formData.get('plan_id') as string
  const paymentMethod = formData.get('payment_method') as string
  const paidAmount = parseFloat(formData.get('paid_amount') as string)

  // 1. Obtener detalles del plan actual (Schema Sales)
  const { data: plan, error: planError } = await supabase
    .schema('sales')
    .from('plans')
    .select('*')
    .eq('id', planId)
    .single()

  if (planError || !plan) {
    return { error: "Plan no encontrado" }
  }

  // 2. Calcular fechas
  const startDate = new Date()
  const endDate = new Date()
  endDate.setMonth(endDate.getMonth() + plan.duration_value)

  // 3. Insertar Contrato (Schema Sales)
  const { error: insertError } = await supabase
    .schema('sales')
    .from('contracts')
    .insert({
      member_id: memberId,
      plan_id: plan.id,
      plan_sku: plan.sku_code,
      plan_snapshot: plan, // Guardamos todo el plan en JSON por si cambia en el futuro
      purchase_date: new Date().toISOString(),
      start_date: startDate.toISOString(),
      end_date: endDate.toISOString(),
      status: 'active',
      paid_amount: paidAmount,
      payment_method: paymentMethod,
      local_id: 1 // Sede por defecto
    })

  if (insertError) {
    console.error(insertError)
    return { error: insertError.message }
  }

  revalidatePath('/members')
  return { success: true }
}