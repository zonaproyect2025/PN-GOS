// Definiciones de tipos globales para la aplicación
export type ValidationResult = 
  | { 
      status: 'active_member'; 
      data: { 
        id: string; 
        full_name: string; 
        local_name: string; 
        member_status: string;
        message: string;
      } 
    }
  | { 
      status: 'inactive_member'; 
      data: { 
        id: string; 
        full_name: string; 
        local_name: string; 
        last_contract_end: string | null;
        message: string;
      } 
    }
  | { 
      status: 'existing_lead'; 
      data: { 
        id: string; 
        full_name: string; 
        current_local_name: string; 
        current_fc_name: string;
        current_fc_id: string;
        message: string;
      } 
    }
  | { 
      status: 'new_prospect'; 
      data: { 
        document: string;
        message: string;
      } 
    };