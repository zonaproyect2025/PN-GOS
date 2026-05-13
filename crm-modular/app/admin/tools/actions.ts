'use server';

import { createClient } from '@/utils/supabase/server';

export async function populateCheckinCache() {
  const supabase = await createClient();
  
  const { data, error } = await supabase.schema('ops').rpc('bulk_populate_checkin_cache');

  if (error) {
    console.error("Error poblando cache:", error);
    return { error: "Error al ejecutar el proceso: " + error.message };
  }

  console.log("✅ Cache poblado exitosamente:", data);
  return { success: true, stats: data };
}