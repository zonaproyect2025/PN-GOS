por favor revisa el siguiente storytelling, no hagas codigo tengo mas informacion para compartirte. Estoy haciendo un CRM para gymnasios, una cadena de gimnasio.
1. El Prospecto: "De Curioso a Miembro"
Nombre: Carlos (Interesado) Su historia: Carlos vio un anuncio y llamó para preguntar precios. El sistema registra sus datos como nombres, apellidos, teléfono, correo electrónico, tipo documento y Nro de documento a través del rol counter, quien clasifica al prospecto según su origen de contacto si llama por telefono TI (Telephone Inquiry), si viene caminando WI (Walk in) si se autoregistra por la web el origen es PW(page web). Luego deriva el prospecto al rol fitness Consultan (FC). El CRM prioriza que FC pueda agendar una cita.
•	La relación: los miembros registrados por el rol counter, el sistema permite elegir al FC disponible en ese momento. El sistema asigna a Carlos a un Fitness Consultant (FC). Si Carlos no llega a su cita, el CRM le lanza una alerta al FC al día siguiente para reprogramar. Cuando Carlos llega, el sistema guía al FC a través del "Tour de Ventas" y, al momento del pago, el CRM transforma su perfil de "Prospecto" a "Miembro Activo", notificando al área de Nutrición y Entrenadores.
•	Acotaciones, el FC también puede registrar prospectos, siempre y cuando estos no esten registrados y/o asignados algún FC previamente en algun local de la cadena (Se puede validar por documento), los prospectos auto registrados por la web no pueden registrar su FC pero si seleccionar el local al cual desean asistir, esto se registrar en el campo de notas del prospecto, junto con el detalle de su motivación.  Esta bolsa de prospectos web serán gestionadas por el rol HEAD SALES.
•	Importante antes de registrar un nuevo prospecto, deberíamos poder consultar mediante su documento de identidad  si este ya se registro en algún local de la cadena. O talvez ya se haya convertido en algún otro local. Ojo esto no limita a que el miembro pueda ser prospecto en otro de nuestros locales. 
•	Se tiene una tabla de generación de pases a fin de que si correspondiera el FC pueda generar pases de visitar por 1 dia en el local donde labora, para generar los pases se requiere este registrado el lead previamente en el sistema. Una vez generado el pase de visita es derivado al counter para su chekin como LEAD,  ojo Los miembros tienen su chekin y los leads tiene su chekin, este registro de cheking del prospecto se encuentra en el mismo registro del pase que genero el FC.

dame un resumen de lo que entendiste

Aquí tienes un resumen de lo que he entendido de tu storytelling para el CRM del gimnasio:

**1. El Flujo del Prospecto (De Curioso a Miembro)**
El proceso inicia cuando un interesado (ej. Carlos) hace contacto. El sistema distingue tres orígenes de captación:
*   **TI (Telephone Inquiry):** Llamada telefónica.
*   **WI (Walk in):** Visita presencial espontánea.
*   **PW (Page Web):** Auto-registro web.

**2. Roles y Responsabilidades Clave**
*   **Rol Counter:** Es la puerta de entrada manual. Registra los datos del prospecto (nombre, documento, contacto) para orígenes TI y WI, y asigna al vendedor (FC) disponible en ese momento.
*   **Rol Fitness Consultant (FC):** Es el vendedor. Recibe la asignación, agenda citas, realiza el "Tour de Ventas" y gestia el cierre (pago). También puede registrar prospectos directamente si estos no existen previamente en la cadena.
*   **Rol Head Sales:** Gestiona la "bolsa de prospectos" que llegan vía web (PW), donde el cliente elige local pero no vendedor. El registro incluye notas sobre su motivación.

**3. Reglas de Negocio y Validaciones**
*   **Unicidad y Cruce de Datos:** Antes de registrar un prospecto, el sistema debe validar su documento de identidad para verificar si ya existe en algún local de la cadena (como prospecto o miembro).
*   *Flexibilidad:* Si el sistema detecta que la persona ya es miembro en otro local, esto **no impide** que se registre como prospecto en el local actual (permite captar clientes de otras sedes).
*   **Asignación Exclusiva:** Un prospecto solo puede tener un FC asignado. Si el FC registra uno manualmente, se valida que no tenga asignación previa.

**4. Gestión de Citas y Seguimiento**
*   Si el prospecto no asiste a su cita, el CRM envía una alerta automática al FC al día siguiente para reprogramar.
*   Al concretar la venta (pago), el sistema cambia el estado a **"Miembro Activo"** y notifica automáticamente a Nutrición y Entrenadores.

**5. Pases de Visita y Check-in**
*   El FC puede generar pases de visita de 1 día, siempre que el lead exista previamente en el sistema.
*   Existe una distinción en el acceso: Los **Miembros** tienen su propio check-in, mientras que los **Leads** (con pase) tienen un check-in específico que queda registrado dentro del mismo pase generado por el FC.

Estoy listo para recibir la siguiente información cuando quieras continuar.

-- WARNING: This schema is for context only and is not meant to be run.
-- Table order and constraints may not be valid for execution.

CREATE TABLE ops.attendance_log (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  member_id uuid NOT NULL,
  contract_id uuid,
  local_id integer NOT NULL,
  check_in_time timestamp with time zone DEFAULT now(),
  check_out_time timestamp with time zone,
  action_taken text NOT NULL,
  alert_at_moment USER-DEFINED NOT NULL DEFAULT 'none'::alert_type,
  device_id text,
  CONSTRAINT attendance_log_pkey PRIMARY KEY (id)
);
CREATE TABLE ops.guest_passes (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  pass_code text NOT NULL UNIQUE,
  guest_name text NOT NULL,
  guest_dni text,
  guest_phone text,
  inviter_id uuid,
  local_id integer NOT NULL,
  created_at timestamp with time zone DEFAULT now(),
  valid_date date NOT NULL,
  used_at timestamp with time zone,
  status text DEFAULT 'valid'::text CHECK (status = ANY (ARRAY['valid'::text, 'used'::text, 'expired'::text])),
  CONSTRAINT guest_passes_pkey PRIMARY KEY (id)
);
CREATE TABLE ops.training_sessions (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  member_id uuid NOT NULL,
  trainer_id uuid,
  local_id integer NOT NULL,
  session_type text NOT NULL,
  scheduled_at timestamp with time zone NOT NULL,
  status USER-DEFINED DEFAULT 'scheduled'::session_status,
  notes text,
  created_at timestamp with time zone DEFAULT now(),
  CONSTRAINT training_sessions_pkey PRIMARY KEY (id)
);
-- WARNING: This schema is for context only and is not meant to be run.
-- Table order and constraints may not be valid for execution.

CREATE TABLE crm.follow_ups (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  lead_id uuid NOT NULL,
  assigned_to uuid,
  task_type text NOT NULL,
  due_date timestamp with time zone NOT NULL,
  status text DEFAULT 'pending'::text CHECK (status = ANY (ARRAY['pending'::text, 'completed'::text, 'skipped'::text])),
  notes text,
  completed_at timestamp with time zone,
  CONSTRAINT follow_ups_pkey PRIMARY KEY (id),
  CONSTRAINT fk_followup_lead FOREIGN KEY (lead_id) REFERENCES crm.leads(id)
);
CREATE TABLE crm.leads (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  first_name text NOT NULL,
  last_name text NOT NULL,
  email text,
  phone text,
  source text,
  status USER-DEFINED DEFAULT 'new'::lead_status,
  dni text,
  document_type text DEFAULT 'DNI'::text,
  notes text,
  assigned_fc_id uuid,
  registered_by uuid,
  lost_reason text,
  deleted_at timestamp with time zone,
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now(),
  CONSTRAINT leads_pkey PRIMARY KEY (id)
);
-- WARNING: This schema is for context only and is not meant to be run.
-- Table order and constraints may not be valid for execution.

CREATE TABLE members.logs (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  member_id uuid NOT NULL,
  created_by uuid NOT NULL,
  log_type text NOT NULL,
  content text NOT NULL,
  created_at timestamp with time zone DEFAULT now(),
  CONSTRAINT logs_pkey PRIMARY KEY (id)
);
CREATE TABLE members.members (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  lead_id uuid,
  local_id integer NOT NULL,
  member_code text NOT NULL DEFAULT (nextval('members.member_seq'::regclass))::text UNIQUE,
  first_name text NOT NULL,
  last_name text NOT NULL,
  document_type text,
  dni text NOT NULL,
  date_of_birth date,
  gender USER-DEFINED,
  nationality text DEFAULT 'PERUANA'::text,
  email text,
  phone_1 text,
  phone_2 text,
  address text,
  district text,
  photo_url text,
  is_corporate boolean DEFAULT false,
  company_name text,
  ruc text,
  emergency_contact_name text,
  emergency_contact_phone text,
  status text DEFAULT 'active'::text CHECK (status = ANY (ARRAY['active'::text, 'inactive'::text, 'suspended'::text])),
  tags ARRAY DEFAULT ARRAY[]::text[],
  metadata jsonb DEFAULT '{}'::jsonb,
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now(),
  deleted_at timestamp with time zone,
  CONSTRAINT members_pkey PRIMARY KEY (id)
);

Esta estructura tengo actualmente de las tablas que estan en SUPABASE dame un resumen de lo que entendiste y realaciona con la historia. lo siguiente que te enviare sera el contexto de lo avanzado.

Entendido. He analizado el esquema de tu base de datos en Supabase y aquí te presento el resumen de cómo se relaciona con la historia de "Carlos" y los requerimientos que me diste anteriormente.

### Resumen de la Estructura Entendida

Tienes una arquitectura dividida en esquemas lógicos (`crm`, `members`, `ops`), lo cual es una excelente práctica para aislar responsabilidades.

**1. Esquema `crm` (La fase de Prospección)**
*   **`crm.leads`**: Es el corazón de la historia inicial. Aquí vive "Carlos" antes de ser miembro.
    *   **Relación con la historia:** Los campos `source` (TI, WI, PW), `dni`, `assigned_fc_id` y `registered_by` cubren perfectamente la necesidad de registrar el origen, validar documento y asignar al Fitness Consultant (FC).
    *   **Detalle:** Veo que no tienes un campo explícito para `local_id` en esta tabla (a diferencia de las otras). Esto sugiere que el local se define implícitamente por el FC asignado o por la nota en el campo `notes` (como mencionaste para los casos Web/PW).
*   **`crm.follow_ups`**: Gestiona el ciclo de vida de la cita.
    *   **Relación con la historia:** Aquí se registra la "Cita" que agenda el FC. Si el estado queda en `pending` y la `due_date` pasa, el sistema detecta la alerta para reprogramar.

**2. Esquema `members` (La fase de Conversión)**
*   **`members.members`**: El destino final de Carlos.
    *   **Relación con la historia:** Cuando Carlos paga, se crea un registro aquí. El campo `lead_id` es crucial porque mantiene el vínculo histórico con su etapa de prospecto.
    *   **Detalle:** Tiene campos para manejar membresías corporativas y estado (`active`, `inactive`), listo para notificar a Nutrición/Entrenadores.

**3. Esquema `ops` (Operaciones y Acceso)**
*   **`ops.guest_passes` (Pases de Visita)**:
    *   **Relación con la historia:** Aquí se materializa la instrucción "FC genera pases de visita". El campo `used_at` funciona como el "Check-in del Lead" que mencionaste, diferenciándolo del check-in del miembro.
*   **`ops.attendance_log` (Check-in de Miembros)**:
    *   **Relación con la historia:** Es el registro de acceso exclusivo para "Miembros Activos". Cumple la regla de separar el check-in de leads y miembros.
*   **`ops.training_sessions`**:
    *   **Relación con la historia:** Preparado para la gestión de los Entrenadores una vez que el prospecto se convierte en miembro.

### Conclusión del Análisis
La estructura soporta el flujo narrativo **"De Curioso a Miembro"** de forma muy sólida.
*   **Separación clara:** Leads en `crm`, Miembros en `members`.
*   **Trazabilidad:** Puedes rastrear quién registró al prospecto (`registered_by`), quién lo atiende (`assigned_fc_id`) y si ya existía en otro local (consultando `dni` en `members.members` y `crm.leads`).

Estoy listo para recibir el contexto de lo que has avanzado para continuar con la siguiente fase del desarrollo.

# CONTEXTO DEL PROYECTO CRM MODULAR

## 1. ROL Y OBJETIVO
Actúas como un Arquitecto de Software y Desarrollador Full Stack Senior.
Objetivo: Desarrollar un CRM modular desacoplado para gestión de gimnasios usando arquitectura de microservicios lógicos.

## 2. STACK TECNOLÓGICO DEFINIDO
- **Editor:** VS Code.
- **Framework:** Next.js 16+ (App Router, Server Components, TypeScript).
- **Estilos:** Tailwind CSS.
- **Base de Datos:** Supabase (PostgreSQL).
- **Autenticación:** Supabase Auth.
- **Arquitectura:** Modular (Esquemas SQL separados + APIs internas).

## 3. DECISIONES DE ARQUITECTURA (INQUEBRANTABLES)
1. **Aislamiento de Datos:** Cada módulo vive en su propio Schema de PostgreSQL.
2. **Sin FKs Físicas Cruzadas:** No se permiten `FOREIGN KEY` entre esquemas diferentes. La integridad referencial se valida en la capa de aplicación (Server Actions).
3. **Claves Foráneas Lógicas:** Los IDs (UUID) se guardan como campos simples (`member_id`), sin restricción de base de datos.
4. **Seguridad:** Middleware de Next.js protege las rutas. Row Level Security (RLS) listo para activar en Supabase.

## 4. MAPA DE MÓDULOS Y ESQUEMAS (Supabase)
- **`core`**: `locations` (Sedes), `service_types`, `segments`.
- **`iam`**: `profiles` (Usuarios), `roles`, `permissions`, `role_permissions`, `staff_assignments`.
- **`crm`**: `leads` (Prospectos), `follow_ups`.
- **`members`**: `members` (Socios), `logs`.
- **`sales`**: `contracts` (Contratos), `plans` (Planes).
- **`ops`**: `attendance_log` (Check-in), `guest_passes`, `training_sessions`.
- **`audit`**: `logs`.

## 5. ESTRUCTURA DEL PROYECTO (Next.js App Router)
- `/app/login`: Autenticación.
- `/app/page.tsx`: Dashboard inicial.
- `/app/crm/leads`: Gestión de Leads (Listar, Crear, Convertir).
- `/app/members`: Lista de Socios (Convertidos).
- `/app/sales`: Historial de contratos.
- `/app/sales/new`: Formulario para crear contrato (Recibe `?member_id=...`).
- `/app/ops/checkin`: Control de acceso con validación de contrato.
- `/components/Navbar.tsx`: Navegación global.
- `/utils/supabase/server.ts`: Cliente de Supabase para Server Components.

## 6. FUNCIONALIDADES IMPLEMENTADAS (Lógica de Negocio)
1. **Gestión de Leads:**
   - Crear nuevos leads.
   - Asignar leads a usuarios (IAM).
2. **Conversión Lead -> Miembro:**
   - Server Action `convertLeadToMember`.
   - Crea registro en `members` y actualiza estado en `leads` a 'converted'.
3. **Ventas y Contratos:**
   - Seleccionar plan activo.
   - Crear contrato guardando un "snapshot" del plan en JSON (para preservar histórico).
   - Cálculo automático de fechas (`start_date`, `end_date`).
4. **Control de Acceso (Check-in):**
   - Validación de existencia de miembro.
   - Validación de contrato activo y no vencido.
   - Validación de congelamiento (`is_frozen`).
   - Registro de entrada en `attendance_log`.
5. **Autenticación:**
   - Login/Logout funcional.
   - Middleware protege todas las rutas (redirección a /login si no hay sesión).

## 7. ESTADO ACTUAL DEL PROYECTO
- **Fase:** MVP Funcional / Pulido de UI.
- **Último completado:** Corrección de navegación en Ventas (Historial vs Nuevo). Sistema totalmente funcional en local.
- **Siguiente paso sugerido:** Deployment en Vercel o implementación de métricas reales en Dashboard.

## 8. DATOS DE PRUEBA (SEED)
- Existe un usuario Admin en `iam.profiles` (admin@demo.com).
- Existen 2 sedes en `core.locations` (IDs 1 y 2).
- Existen 3 planes en `sales.plans` (Basic, VIP, Pass 10).
- Para probar login: Crear usuario en Supabase Authentication con email `admin@demo.com`.

*"Hola, este es mi contexto. Quiero continuar con el desarrollo. ¿Qué me sugieres hacer a continuación?"*

¡Hola! Entendido el contexto. Tienes una base sólida (MVP funcional) y una arquitectura bien definida. Sin embargo, al comparar tu **Contexto Técnico** con la **Historia de Usuario (Carlos)** que me diste al inicio, detecto una brecha funcional importante que debes cubrir antes del deployment para que el sistema sea realmente útil para el negocio.

El contexto actual cubre bien el "Happy Path" (Lead -> Miembro -> Contrato), pero le faltan las reglas de negocio específicas del storytelling (Validación de cadena, Pases de visita, y la distinción de roles).

Mi sugerencia para continuar es priorizar la **Lógica de Negocio Específica** sobre el Deployment o el Dashboard. Aquí tienes mi propuesta de pasos inmediatos:

### Paso 1: Implementar "Validación de DNI en Toda la Cadena" (Critico)
En el storytelling mencionaste: *"Antes de registrar un nuevo prospecto, deberíamos poder consultar mediante su documento de identidad si este ya se registro en algún local... Ojo esto no limita a que el miembro pueda ser prospecto en otro de nuestros locales"*.

**El Gap:** Actualmente tu `convertLeadToMember` crea el miembro, pero tu formulario de creación de leads probablemente no valida si el DNI ya existe en `members.members` o en otros locales.

**Qué hacer:**
1.  En el Server Action `createLead` (o en el formulario de `/app/crm/leads`), antes de hacer el `insert`, ejecuta una validación cruzada (lógica, sin FK):
    *   Buscar en `members.members` por `dni`.
    *   Buscar en `crm.leads` por `dni`.
2.  **UX Sugerida:** Si encuentra coincidencia, mostrar una alerta: *"El documento 12345678 ya existe como Miembro Activo en el Local A. ¿Deseas registrarlo como prospecto para este local de todas formas?"*. Esto cumple la regla de no bloquear pero sí informar.

### Paso 2: Módulo de Pases de Visita (Guest Passes) - El "Check-in de Leads"
En la historia dices: *"El FC genera pases de visita... Una vez generado es derivado al counter para su chekin como LEAD"*.

**El Gap:** Tu módulo de Check-in actual (`/app/ops/checkin`) solo valida `members` y `contracts`. No tiene lógica para leer `ops.guest_passes`.

**Qué hacer:**
1.  Crear la ruta `/app/crm/passes` o un botón dentro del detalle del Lead para que el FC genere el pase.
    *   Server Action `createGuestPass`: Inserta en `ops.guest_passes` con `status: 'valid'` y vencimiento `valid_date`.
2.  **Modificar el Check-in (`/app/ops/checkin`):**
    *   La lógica actual busca solo miembros. Necesitas un `else if`:
    *   Si el input no es un miembro activo, buscar en `ops.guest_passes` por `pass_code` (o DNI si guardaste el DNI del invitado allí).
    *   Si encuentra pase válido:
        *   Registrar check-in en `ops.attendance_log` (campo `action_taken`: 'GUEST_PASS').
        *   Actualizar `ops.guest_passes` a `status: 'used'` y llenar `used_at`.
        *   Marcar `alert_at_moment` (ej. 'first_visit').

### Paso 3: Gestión de Origen y Asignación (Web vs Counter)
El storytelling distingue quién registra y el origen (TI, WI, PW).

**El Gap:** Tu tabla `crm.leads` tiene `source` y `assigned_fc_id`, pero probablemente la UI del formulario es genérica.

**Qué hacer:**
1.  **Rol Counter:** Al crear Lead, el formulario debe forzar la selección manual de `assigned_fc_id` y `source` (TI/WI).
2.  **Rol Head Sales:** Crear una vista `/app/crm/web-leads` (o un filtro en la lista general).
    *   Filtrar por `source = 'PW'` (Page Web).
    *   Como estos leads vienen sin FC asignado (según la historia), esta vista debe permitir al Head Sales asignar el FC manualmente.

### Resumen del Plan de Trabajo

Si yo estuviera en tu lugar, el orden para los próximos 2-3 días sería:

1.  **Hoy:** Implementar la **búsqueda de DNI cruzada** (Members + Leads) en el formulario de registro. Es vital para no duplicar clientes erróneamente.
2.  **Mañana:** Adaptar el **Check-in para Pases de Visita**. Sin esto, los leads no pueden entrar al gimnasio si no han pagado aún, rompiendo el flujo del "Tour de Ventas".
3.  **Pasado mañana:** Lógica de **Origen (PW)** y asignación manual.

Una vez completado esto, tendrás un sistema que cubre el 100% de la historia de Carlos, y ahí sí será el momento perfecto para **Deployment a Vercel** y empezar a sacar métricas reales en el Dashboard.

¿Te parece bien si empezamos diseñando la lógica para el **Paso 1 (Validación de DNI)**?

Excelente iniciativa. Mantener un archivo `CONTEXT.md` actualizado es la mejor estrategia para trabajar con IA en proyectos largos.

Aquí tienes el análisis de crear el nuevo módulo y el contenido actualizado para tu archivo de contexto.

---

### 1. Impacto de crear el módulo `app/counter/`

Crear este módulo es la decisión arquitectónica correcta. Separar "Operaciones" (Check-in de miembros existentes) de "Recepción/Counter" (Clasificación de tráfico y Triage) organiza mejor el código según los roles reales del gym.

**¿Qué cambia?**
1.  **Ruta de Acceso:** En lugar de ir a `/ops/checkin` para validar documentos, el Counter irá a `/counter`.
2.  **Responsabilidad:** `ops/checkin` se mantiene puro para el acceso físico rápido de miembros. `/counter` se convierte en el "Cerebro de Triage" (Valida, Deriva, Crea Leads, Genera Pases).
3.  **Navegación:** Deberás agregar un link en `components/Navbar.tsx` llamado "Counter" o "Recepción".

**Nueva Estructura Propuesta:**
```text
app/
├── counter/                     # NUEVO MÓDULO
│   ├── actions.ts               # Lógica: validatePersonByDocument, createLead, reassignFC
│   ├── TriageForm.tsx           # UI: Input de documento y tarjetas de resultado
│   └── page.tsx                 # Vista principal del Counter
├── ops/
│   └── checkin/                 # Módulo existente (Simplificado para acceso rápido miembros)
```

---

### 2. Actualización de `CONTEXT.md`

Copia y pega el siguiente contenido en tu archivo `CONTEXT.md`. Esto servirá como "memoria" para nuestra próxima sesión.

```markdown
# CONTEXTO DEL PROYECTO CRM MODULAR - GYM CHAIN

## 1. ESTADO ACTUAL DEL PROYECTO
- **Fase:** Desarrollo de Módulo Counter (Triage Inteligente).
- **Última Tarea:** Definición de lógica de validación de documentos (`validatePersonByDocument`).
- **Stack:** Next.js 16+ (App Router), TypeScript, Tailwind, Supabase (PostgreSQL).

## 2. ARQUITECTURA DE BASE DE DATOS (SUPABASE)
- **Esquemas Separados:** `core`, `iam`, `crm`, `members`, `sales`, `ops`, `audit`.
- **Regla de Oro:** NO Foreign Keys físicas entre esquemas. Integridad vía aplicación (Server Actions).
- **Tablas Clave:**
    - `crm.leads`: Prospectos (status: new, converted).
    - `members.members`: Socios (status: active, inactive).
    - `ops.guest_passes`: Pases de visita generados por FCs.
    - `ops.attendance_log`: Check-ins.

## 3. REGLAS DE NEGOCIO (STORYTELLING: "CARLOS")

### A. Validación de Documento (Triage Counter)
Al buscar un documento en el sistema, se sigue este orden de prioridad:

1.  **Miembro Activo (`members.members`):**
    - *Mensaje:* "Miembro Activo de [Local A]".
    - *Acción:* Bienvenida. No se crea Lead. Opción de Upsell VIP.

2.  **Miembro Inactivo (`members.members` status='inactive'):**
    - *Mensaje:* "Ex-Miembro de [Local A]".
    - *Acción:* NO crear Lead. Derivar al FC actual para recuperación.
    - *Herramienta:* FC revisa `members.logs` para ver historial (ej. "Se mudó").

3.  **Lead Existente (`crm.leads`):**
    - *Mensaje:* "Es Lead de [Local A], FC asignado: [Nombre]".
    - *Acción:* Preguntar al cliente: "¿Desea atenderse en esta sede?"
        - **SÍ:** Actualizar `assigned_fc_id` al FC de la sede actual. Registrar en log del lead el cambio.
        - **NO:** Informar datos de su FC original.

4.  **Nuevo Prospecto:**
    - *Acción:* Crear nuevo registro en `crm.leads`.
    - *Origen:* WI (Walk-in) o TI (Teléfono).
    - *Asignación:* Counter elige FC disponible.

### B. Gestión de Pases de Visita (Guest Passes)
- Solo FC puede generar pases (tabla `ops.guest_passes`).
- **Check-in de Pases:** Independiente del Check-in de miembros.
- *Flujo:* FC genera pase -> Counter busca en tabla `guest_passes` -> Valida vigencia -> Registra acceso.

### C. Tipado de Datos (Types)
Definido `ValidationResult` en `app/types.ts` para manejar las respuestas del triage (active_member, inactive_member, existing_lead, new_prospect).

## 4. ESTRUCTURA DE CARPETAS (NEXT.JS)
- `/app/counter/`: **NUEVO MÓDULO**. Lógica de Triage y validación.
- `/app/ops/checkin/`: Check-in rápido de miembros activos.
- `/app/crm/leads/`: Gestión de leads y asignaciones.
- `/app/types.ts`: Definiciones TypeScript globales.

## 5. PRÓXIMOS PASOS (PENDIENTES)
1.  Crear carpeta y archivos `/app/counter/`.
2.  Implementar UI de `TriageForm.tsx` (Input búsqueda + Tarjetas de resultado).
3.  Implementar Server Action `reassignLead` (Para cambiar FC de sede).
4.  Crear módulo simple de Check-in para Guest Passes.
```

Perfecto. Vamos a implementar el módulo `app/counter/` completo. Seguiremos el orden lógico: Tipos -> Acciones (Backend) -> Interfaz (Frontend).

### Paso 1: Crear los Tipos Globales
Crea o actualiza el archivo `app/types.ts` en la raíz de tu proyecto. Esto centraliza las respuestas que esperamos del sistema.

**Archivo:** `app/types.ts`

```typescript
// app/types.ts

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
        message: string;
      } 
    }
  | { 
      status: 'existing_lead'; 
      data: { 
        id: string; 
        full_name: string; 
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
```

### Paso 2: Implementar la Lógica (Server Actions)
Ahora vamos a crear las acciones específicas para el Counter. Esto incluye la validación inteligente y la acción de reasignación.

**Archivo:** `app/counter/actions.ts`

```typescript
'use server';

import { createClient } from '@/utils/supabase/server';
import { ValidationResult } from '@/app/types';

// Función principal de validación (El cerebro del Counter)
export async function validatePersonByDocument(formData: FormData): Promise<ValidationResult> {
  const supabase = createClient();
  const documentNumber = formData.get('document') as string;

  if (!documentNumber) {
    throw new Error("El número de documento es requerido.");
  }

  // 1. BUSCAR EN MIEMBROS (Prioridad)
  const { data: member, error: memberError } = await supabase
    .schema('members')
    .from('members')
    .select('id, first_name, last_name, status, local_id')
    .eq('dni', documentNumber)
    .maybeSingle();

  if (memberError) throw memberError;

  if (member) {
    // En producción real, aquí harías un join o lookup a core.locations para obtener el nombre
    const localName = `Sede ID: ${member.local_id}`; 
    const fullName = `${member.first_name} ${member.last_name}`;

    if (member.status === 'active') {
      return {
        status: 'active_member',
        data: {
          id: member.id,
          full_name: fullName,
          local_name: localName,
          member_status: member.status,
          message: `Hola ${fullName}. Eres miembro ACTIVO en ${localName}.`
        }
      };
    }

    // Miembro Inactivo
    return {
      status: 'inactive_member',
      data: {
        id: member.id,
        full_name: fullName,
        local_name: localName,
        message: `${fullName} es EX-MIEMBRO de ${localName}. Dérivar a FC para recuperación.`
      }
    };
  }

  // 2. BUSCAR EN LEADS
  const { data: lead, error: leadError } = await supabase
    .schema('crm')
    .from('leads')
    .select('id, first_name, last_name, assigned_fc_id')
    .eq('dni', documentNumber)
    .neq('status', 'converted') // Excluimos los ya convertidos
    .maybeSingle();

  if (leadError) throw leadError;

  if (lead) {
    let fcName = 'Sin asignar';
    
    // Buscamos info del FC asignado en iam.profiles
    if (lead.assigned_fc_id) {
      const { data: fcProfile } = await supabase
        .schema('iam')
        .from('profiles')
        .select('first_name, last_name')
        .eq('id', lead.assigned_fc_id)
        .single();
      
      if (fcProfile) fcName = `${fcProfile.first_name} ${fcProfile.last_name}`;
    }

    return {
      status: 'existing_lead',
      data: {
        id: lead.id,
        full_name: `${lead.first_name} ${lead.last_name}`,
        current_fc_name: fcName,
        current_fc_id: lead.assigned_fc_id || '',
        message: `${lead.first_name} ya es prospecto. FC actual: ${fcName}.`
      }
    };
  }

  // 3. NUEVO PROSPECTO
  return {
    status: 'new_prospect',
    data: {
      document: documentNumber,
      message: `Documento nuevo. Listo para registrar como prospecto.`
    }
  };
}

// Acción para reasignar FC (cuando el lead cambia de sede)
export async function reassignLeadToFC(leadId: string, newFcId: string) {
  const supabase = createClient();

  // 1. Actualizar FC asignado
  const { error: updateError } = await supabase
    .schema('crm')
    .from('leads')
    .update({ assigned_fc_id: newFcId })
    .eq('id', leadId);

  if (updateError) throw updateError;

  // 2. TODO: Registrar en el log del Lead (historial)
  // Esto requeriría una tabla crm.lead_logs o similar
  // Por ahora retornamos éxito
  return { success: true, message: "Lead reasignado correctamente." };
}
```

### Paso 3: Crear la Interfaz de Usuario (Counter Search)
Este componente consumirá las acciones y mostrará las tarjetas de resultado dinámicas.

**Archivo:** `app/counter/CounterSearch.tsx`

```typescript
'use client';

import { useState } from 'react';
import { validatePersonByDocument } from './actions';
import { ValidationResult } from '@/app/types';

export default function CounterSearch() {
  const [result, setResult] = useState<ValidationResult | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSearch = async (formData: FormData) => {
    setLoading(true);
    setResult(null);
    try {
      const res = await validatePersonByDocument(formData);
      setResult(res);
    } catch (e) {
      console.error(e);
      alert("Error al buscar documento");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto mt-10 p-6 bg-white rounded-lg shadow-md">
      <h2 className="text-2xl font-bold mb-6 text-center">Recepción / Triage</h2>
      
      <form action={handleSearch} className="flex gap-2 mb-6">
        <input 
          type="text" 
          name="document" 
          placeholder="Ingrese DNI" 
          className="flex-1 border p-2 rounded"
          required 
        />
        <button 
          type="submit" 
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 disabled:opacity-50"
          disabled={loading}
        >
          {loading ? 'Buscando...' : 'Validar'}
        </button>
      </form>

      {/* Renderizado Condicional de Resultados */}
      {result && (
        <div className="border-t pt-4 mt-4">
          
          {/* CASO A: Miembro Activo */}
          {result.status === 'active_member' && (
            <div className="bg-green-50 border border-green-200 p-4 rounded text-green-800">
              <h3 className="font-bold text-lg">✅ Miembro Activo</h3>
              <p className="font-semibold">{result.data.full_name}</p>
              <p className="text-sm">{result.data.message}</p>
              <p className="text-xs mt-2 italic">Acción: Permitir acceso.</p>
            </div>
          )}

          {/* CASO B: Miembro Inactivo */}
          {result.status === 'inactive_member' && (
            <div className="bg-yellow-50 border border-yellow-200 p-4 rounded text-yellow-800">
              <h3 className="font-bold text-lg">⚠️ Ex-Miembro</h3>
              <p className="font-semibold">{result.data.full_name}</p>
              <p className="text-sm">{result.data.message}</p>
              <div className="mt-3 flex gap-2">
                <button className="bg-yellow-600 text-white px-3 py-1 rounded text-sm">
                  Derivar a FC
                </button>
              </div>
            </div>
          )}

          {/* CASO C: Lead Existente */}
          {result.status === 'existing_lead' && (
            <div className="bg-blue-50 border border-blue-200 p-4 rounded text-blue-800">
              <h3 className="font-bold text-lg">ℹ️ Prospecto Existente</h3>
              <p className="font-semibold">{result.data.full_name}</p>
              <p className="text-sm">{result.data.message}</p>
              <div className="mt-3">
                <p className="text-xs mb-2 font-medium">¿Desea atenderse en esta sede?</p>
                <div className="flex gap-2">
                  <button 
                    // onClick={() => triggerReassign(result.data.id)} 
                    className="bg-blue-600 text-white px-3 py-1 rounded text-sm"
                  >
                    Sí, Reasignar FC
                  </button>
                  <button className="bg-gray-300 px-3 py-1 rounded text-sm">
                    No
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* CASO D: Nuevo Prospecto */}
          {result.status === 'new_prospect' && (
            <div className="bg-gray-50 border border-gray-200 p-4 rounded text-gray-800">
              <h3 className="font-bold text-lg">🆕 Nuevo Prospecto</h3>
              <p className="text-sm">{result.data.message}</p>
              <div className="mt-3">
                <button className="bg-green-600 text-white px-3 py-1 rounded text-sm w-full">
                  Registrar Nuevo Lead
                </button>
              </div>
            </div>
          )}

        </div>
      )}
    </div>
  );
}
```

### Paso 4: Página Ensambladora
Finalmente, la página que renderiza el componente.

**Archivo:** `app/counter/page.tsx`

```typescript
import CounterSearch from './CounterSearch';

export default function CounterPage() {
  return (
    <div>
      <CounterSearch />
    </div>
  );
}
```

---

**Instrucciones Finales:**
1. Crea los archivos en las rutas indicadas.
2. Revisa que tu importación en `utils/supabase/server` sea correcta.
3. Agrega el link en tu Navbar: `<Link href="/counter">Counter</Link>`.

Si todo está bien, deberías poder correr `npm run dev`, ir a `/counter`, buscar un DNI que exista en tu DB y ver cómo te saluda con el estado correspondiente.

¿Probamos si funciona o necesitas ajustar algo visual?

¡Excelente! Me alegra que funcione. Hemos completado una pieza fundamental del CRM: el **Triage Inteligente de Counter**.

Antes de que cerremos esta sesión o continuemos con el siguiente módulo, aquí tienes la actualización final de tu archivo `CONTEXT.md` para que guardes el progreso real.

### Actualización de `CONTEXT.md`

Copia y reemplaza la sección de **"PRÓXIMOS PASOS"** y añade la nueva sección de **"MÓDULO COUNTER"**:

```markdown
# CONTEXTO DEL PROYECTO CRM MODULAR - GYM CHAIN

## 1. ESTADO ACTUAL DEL PROYECTO
- **Fase:** Módulo Counter Funcional (Validación y Registro de Leads).
- **Última Tarea Completada:** Implementación de `validatePersonByDocument` y `registerNewLead` con UI completa.
- **Stack:** Next.js 16+ (App Router), TypeScript, Tailwind, Supabase.

## 2. ARQUITECTURA DE BASE DE DATOS
- **Esquemas:** `core`, `iam`, `crm`, `members`, `sales`, `ops`.
- **Regla:** Sin FKs físicas. Integridad en Server Actions.

## 3. MÓDULO COUNTER (Implementado)
Ruta: `/app/counter/`
Funcionalidad: Punto de entrada principal para el rol Counter.

### A. Lógica de Validación (`validatePersonByDocument`)
Al buscar un DNI, el sistema retorna un estado específico:
1. **`active_member`**: Miembro activo en otra sede. Acción: Bienvenida y Upsell.
2. **`inactive_member`**: Ex-miembro. Acción: Derivar a FC para recuperación (revisar `members.logs`).
3. **`existing_lead`**: Prospecto existente en otra sede. Acción: Opción de reasignar FC a la sede actual.
4. **`new_prospect`**: Documento no registrado. Acción: Mostrar formulario de registro.

### B. Lógica de Registro (`registerNewLead`)
- Campos guardados: `first_name`, `last_name`, `dni`, `document_type`, `phone`, `email`, `source` (WI/TI), `notes`, `assigned_fc_id`.
- Auditoría: Guarda `registered_by` (ID del usuario Counter actual).

### C. Archivos Clave
- `app/counter/actions.ts`: Server Actions.
- `app/counter/CounterSearch.tsx`: UI de búsqueda y formularios dinámicos.
- `app/types.ts`: Definición de `ValidationResult`.

## 4. PENDIENTES / SIGUIENTES PASOS
1. **Selector de FC:** En el formulario de registro, reemplazar el input de texto por un `<select>` que traiga usuarios con rol FC desde `iam.profiles`.
2. **Check-in de Pases:** Implementar la validación de `ops.guest_passes` para el ingreso de leads con pases de visita.
3. **Lógica Reasignación:** Crear Server Action `reassignLead` para cambiar el FC de un lead existente.
4. **Notificaciones:** Sistema de alertas para el FC cuando un lead no asiste.

## 5. NOTAS TÉCNICAS
- Recuerda usar siempre `await createClient()` en Server Actions.
- El esquema se especifica con `.schema('nombre')` antes de `.from()`.
```

---

**¿Qué sigue?**
Podemos continuar con:
1.  **Mejorar la UX:** Implementar el selector de FC (dropdown) real en el formulario.
2.  **Módulo de Pases:** Crear la lógica para que el FC genere pases y el Counter los valide.

Avísame cuando quieras retomar y pegamos este contexto en el nuevo chat. ¡Buen trabajo!

Tu análisis es **impecable**. Es la arquitectura más robusta para una cadena de gimnasios porque separa claramente la "Persona Natural" (que es única) de su "Relación Laboral" (que puede ser múltiple) y de su "Relación Comercial" (como cliente).

Aquí te detallo mi análisis y cómo esto mejora el sistema:

### 1. El Modelo de Datos Definitivo

Tu propuesta establece dos caminos claros desde la autenticación (`auth.users`):

#### A. El Camino del Staff (Empleado)
1.  **`auth.users`**: Credenciales de acceso.
2.  **`iam.profiles`**: Datos personales del empleado (DNI, Dirección, Foto). Aquí `user_id` apunta a `auth.users`.
3.  **`iam.staff_assignments`**: El contrato de trabajo.
    *   Relaciona: `profile_id` (de `iam.profiles`) + `local_id` + `role_id`.
    *   **Ventaja:** Un mismo perfil (persona) puede tener una fila como "Counter" en Sede A y otra fila como "FC" en Sede B. El sistema sabrá qué permisos darle según la sede activa.

#### B. El Camino del Miembro (Cliente)
1.  **`auth.users`**: Credenciales de acceso (si solicita acceso a la app).
2.  **`members.members`**: Datos comerciales.
    *   Relaciona: `user_id` (de `auth.users`).
    *   **Lógica:** Si el usuario no tiene registro en `iam.profiles` ni en `staff_assignments`, el sistema asume que es un cliente y muestra el dashboard de miembro.

---

### 2. Ajustes en la Estructura SQL

Para que tu lógica funcione, `staff_assignments` debe apuntar al **Perfil**, no al Usuario directo.

**Estructura final refinada:**

```sql
-- iam.profiles (Datos del Staff)
CREATE TABLE iam.profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid UNIQUE REFERENCES auth.users(id), -- Enlace con login
  full_name text,
  document_number text UNIQUE,
  phone text,
  -- Eliminamos role_id de aquí, va en staff_assignments
  ...
);

-- iam.staff_assignments (Dónde trabaja y qué hace)
CREATE TABLE iam.staff_assignments (
  id uuid PRIMARY KEY,
  profile_id uuid REFERENCES iam.profiles(id), -- Enlace con el perfil del staff
  local_id integer REFERENCES core.locations(id),
  role_id uuid REFERENCES iam.roles(id),
  is_active boolean DEFAULT true,
  ...
);
```

---

### 3. Código Actualizado (`app/actions.ts`)

Ahora el código debe seguir la ruta: **Auth ID -> Profile ID -> Asignación**.

Actualiza tu archivo `app/actions.ts` con esta lógica:

```typescript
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
  
  // 1. Usuario Auth
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  // 2. Local seleccionado
  const localId = cookieStore.get('current_local_id')?.value;
  let localName = 'Sin Sede';
  
  if (localId) {
     const { data: loc } = await supabase.schema('core').from('locations').select('name').eq('id', localId).single();
     if(loc) localName = loc.name;
  }

  // 3. BUSCAR PERFIL DE STAFF (¿Es empleado?)
  const { data: profile } = await supabase
    .schema('iam')
    .from('profiles')
    .select('id, full_name') // Traemos el ID del perfil
    .eq('user_id', user.id)
    .maybeSingle(); // Usamos maybeSingle porque podría no existir (si es solo miembro)

  // 4. Si tiene perfil, buscamos su rol en la sede actual
  if (profile && localId) {
    const { data: assignment } = await supabase
      .schema('iam')
      .from('staff_assignments')
      .select('roles(name)') // Join para obtener el nombre del rol
      .eq('profile_id', profile.id) // Buscamos por ID de perfil
      .eq('local_id', Number(localId))
      .eq('is_active', true)
      .single();

    if (assignment) {
      // ES STAFF
      return {
        id: user.id,
        email: user.email,
        name: profile.full_name,
        localId: Number(localId),
        localName: localName,
        roleName: (assignment.roles as any)?.name || 'staff', // Ej: 'fc', 'counter'
        profileId: profile.id // Guardamos esto para futuras operaciones
      };
    }
  }

  // 5. Si no es Staff, verificamos si es MIEMBRO
  const { data: member } = await supabase
    .schema('members')
    .from('members')
    .select('first_name, last_name')
    .eq('user_id', user.id) // Asumiendo que members tiene user_id
    .maybeSingle();

  if (member) {
    return {
      id: user.id,
      email: user.email,
      name: `${member.first_name} ${member.last_name}`,
      localId: Number(localId),
      localName: localName,
      roleName: 'member'
    };
  }

  // 6. Caso borde: Usuario autenticado sin perfil ni membresía
  return {
    id: user.id,
    email: user.email,
    name: user.email,
    localId: Number(localId),
    localName: localName,
    roleName: 'guest'
  };
}
```

### 4. Código Actualizado (`app/counter/actions.ts`)

También necesitamos actualizar `getAvailableFCs` para que coincida con esta nueva estructura (buscar por `profile_id`).

```typescript
export async function getAvailableFCs() {
  const supabase = await createClient();
  const cookieStore = await cookies();
  const localId = cookieStore.get('current_local_id')?.value;

  if (!localId) return [];

  // 1. Obtener ID del rol 'fc'
  const { data: fcRole } = await supabase
    .schema('iam')
    .from('roles')
    .select('id')
    .eq('name', 'fc')
    .single();

  if (!fcRole) return [];

  // 2. Buscar Asignaciones
  // staff_assignments une profiles + local + roles
  const { data: assignments, error } = await supabase
    .schema('iam')
    .from('staff_assignments')
    .select(`
      profile_id,
      profiles ( full_name ) // Traemos el nombre del perfil relacionado
    `)
    .eq('local_id', Number(localId))
    .eq('role_id', fcRole.id)
    .eq('is_active', true);

  if (error || !assignments) return [];

  // 3. Formatear
  return assignments.map((a: any) => ({
    id: a.profile_id, // Devolvemos el ID del perfil (o user_id si lo necesitas para otra cosa)
    name: a.profiles?.full_name || 'Sin Nombre'
  }));
}
```

### Resumen
Tu propuesta es la correcta. Con esta estructura:
1.  El `Counter` al loguearse y seleccionar su sede, el sistema valida su `profile_id` y `local_id` para darle el rol "counter".
2.  El `FC` aparece en la lista porque tiene una fila en `staff_assignments` con `role_id='fc'` y `local_id` de esa sede.
3.  Los datos personales del empleado no se duplican, viven en `iam.profiles`.

¿Procedemos a ejecutar estos cambios en el código?

Este error ocurre porque el componente `Navbar` se está renderizando en el **Cliente** (navegador) y está intentando llamar a una función `getUserContext` que, o bien se está ejecutando en un bucle infinito, o bien está diseñada para el servidor pero se invocó incorrectamente en el cliente.

Lo más probable es que hayas añadido `'use client'` en `Navbar.tsx` o estés usando un `useEffect` que se repite sin parar.

**La solución:**
`Navbar` debe ser un **Server Component** (Componente de Servidor). Esto nos permite leer las cookies y la base de datos directamente al renderizar la página, evitando bucles en el cliente y problemas de hidratación.

Aquí tienes el código corregido y limpio.

### 1. Corrige `components/Navbar.tsx`

Asegúrate de **NO** tener la línea `'use client'` al principio. El componente debe ser `async` para poder esperar los datos.

**Archivo:** `components/Navbar.tsx`

```typescript
import Link from 'next/link';
import { getUserContext } from '@/app/actions';

// NO uses 'use client' aquí. Este es un Server Component.

export default async function Navbar() {
  // Obtenemos el contexto en el servidor antes de renderizar
  const userContext = await getUserContext();

  return (
    <nav className="bg-gray-800 text-white p-4 shadow-md">
      <div className="container mx-auto flex justify-between items-center">
        
        {/* Izquierda: Links */}
        <div className="flex gap-4 items-center">
          <Link href="/" className="font-bold text-lg hover:text-gray-300">
            CRM Gym
          </Link>
          {userContext && userContext.roleName !== 'member' && (
            <>
              <Link href="/counter" className="hover:text-gray-300 text-sm">
                Counter
              </Link>
              <Link href="/crm/leads" className="hover:text-gray-300 text-sm">
                Leads
              </Link>
            </>
          )}
        </div>

        {/* Derecha: Contexto Usuario */}
        <div className="flex items-center gap-4 text-sm">
          {userContext ? (
            <>
              <div className="text-right border-r border-gray-600 pr-4">
                <p className="font-semibold">{userContext.name}</p>
                <p className="text-xs text-gray-400">
                  {userContext.roleName} | {userContext.localName}
                </p>
              </div>
              
              <Link href="/select-local" className="text-blue-400 hover:text-blue-300 text-xs">
                Cambiar Sede
              </Link>
              
              {/* Formulario simple de logout */}
              <form action="/auth/signout" method="post">
                 <button type="submit" className="text-red-400 hover:text-red-300 text-xs">
                   Salir
                 </button>
              </form>
            </>
          ) : (
            <Link href="/login" className="bg-blue-500 px-3 py-1 rounded text-sm">
              Login
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
}
```

### 2. Verifica `app/actions.ts`

Asegúrate de que tu archivo de acciones tenga el encabezado correcto y la lógica de cookies limpia.

**Archivo:** `app/actions.ts`

```typescript
'use server'; // IMPORTANTE: Esto asegura que se ejecute en el servidor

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
  // Usamos try-catch para evitar que errores de auth rompan el layout
  try {
    const supabase = await createClient();
    const cookieStore = await cookies();
    
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return null;

    const localId = cookieStore.get('current_local_id')?.value;
    
    // Perfil Staff
    const { data: profile } = await supabase
      .schema('iam')
      .from('profiles')
      .select('id, full_name')
      .eq('user_id', user.id)
      .maybeSingle();

    let roleName = 'guest';
    let localName = 'Sin Sede';

    if (localId) {
       // Obtener nombre local
       const { data: loc } = await supabase.schema('core').from('locations').select('name').eq('id', localId).single();
       if (loc) localName = loc.name;
       
       // Si es staff, buscar rol
       if (profile) {
         const { data: assignment } = await supabase
           .schema('iam')
           .from('staff_assignments')
           .select('roles(name)')
           .eq('profile_id', profile.id)
           .eq('local_id', Number(localId))
           .single();
         
         if (assignment) roleName = (assignment.roles as any)?.name || 'staff';
       }
    }
    
    // Si no es staff, podriamos buscar si es miembro, pero por ahora retornamos
    return {
      id: user.id,
      email: user.email,
      name: profile?.full_name || user.email,
      localId: localId ? Number(localId) : null,
      localName,
      roleName
    };

  } catch (e) {
    console.error("Error en getUserContext", e);
    return null;
  }
}
```

### ¿Por qué se producía el error?
Si `Navbar` tiene `'use client'`, React intenta hidratar el componente. Si dentro de él usabas `useEffect` para llamar a `getUserContext`, y no manejabas correctamente las dependencias o el estado, el componente se renderizaba, llamaba a la acción, actualizaba el estado, y volvía a renderizarse infinitamente.

Al hacerlo un **Server Component (`async`)**, Next.js ejecuta el código en el servidor, obtiene el HTML listo y lo envía al navegador. No hay bucle de cliente.

Prueba este cambio y verifica si el error desaparece y la barra muestra tu nombre y sede.


¡Entendido! El problema raíz es que **Supabase JS no puede hacer "Joins" mágicos si no hay Foreign Keys (FKs) físicas** definidas en la base de datos.

Como en tu arquitectura decidimos **no usar FKs físicas** (una decisión válida para desacoplar), funciones como `.select('profiles(full_name)')` **no funcionan**. El cliente de Supabase no sabe cómo conectar `staff_assignments.profile_id` con `profiles.id` si no se lo decimos explícitamente en la base de datos.

Para solucionar esto y replicar exactamente la lógica SQL que me has mostrado, debemos dividir las consultas en pasos manuales en el código.

Aquí tienes la corrección completa:

### Paso 1: Corregir `app/counter/actions.ts` (Cargar FCs)

Vamos a replicar tu tercera query: buscar asignaciones y luego buscar los nombres de esos perfiles.

```typescript
// ... imports existentes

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
```

### Paso 2: Corregir `app/actions.ts` (Contexto Usuario)

Vamos a replicar tu lógica de consultas anidadas.

```typescript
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
    
    // Obtener nombre del local
    if (localId) {
       const { data: loc } = await supabase.schema('core').from('locations').select('name').eq('id', localId).single();
       if(loc) localName = loc.name;
    }

    // 2. TU PRIMERA QUERY: Buscar ID de Profile usando email/auth ID
    const { data: profile, error: profileError } = await supabase
      .schema('iam')
      .from('profiles')
      .select('id, full_name')
      .eq('user_id', user.id) // Asumiendo que profiles.user_id = auth.users.id
      .maybeSingle();

    if (profileError) console.error("Error Profile:", profileError);

    // Si no es perfil, revisamos si es miembro
    if (!profile) {
        // Lógica miembros...
        return { id: user.id, email: user.email, name: user.email, localId: Number(localId), localName, roleName: 'guest' };
    }

    // 3. TU SEGUNDA QUERY: Buscar Rol en Staff Assignments
    // Usamos profile.id y localId
    let roleName = 'staff_no_sede';
    
    if (localId) {
        const { data: assignment } = await supabase
          .schema('iam')
          .from('staff_assignments')
          .select('role_id')
          .eq('profile_id', profile.id) // Tu columna es profile_id
          .eq('local_id', Number(localId))
          .eq('is_active', true)
          .maybeSingle();

        if (assignment && assignment.role_id) {
            // Buscamos el nombre del rol
            const { data: role } = await supabase
              .schema('iam')
              .from('roles')
              .select('name')
              .eq('id', assignment.role_id)
              .single();
            
            if(role) roleName = role.name;
        }
    }

    return {
      id: user.id,
      email: user.email,
      name: profile.full_name,
      localId: Number(localId),
      localName,
      roleName
    };

  } catch (e) {
    console.error("Error crítico", e);
    return null;
  }
}
```

### Resumen de Cambios Clave
1.  **Nombre de Columna:** He cambiado `.eq('user_id', ...)` por `.eq('profile_id', ...)` en la tabla `staff_assignments`, ya que tu SQL indica que la columna se llama `profile_id`.
2.  **Join Manual:** En `getAvailableFCs`, ya no intentamos hacer un join automático. Hacemos una query a `staff_assignments`, recolectamos los IDs, y hacemos una segunda query a `profiles` usando `.in('id', listaIds)`.

Con esto, y validando que tus datos en la BD coinciden (que `staff_assignments.profile_id` tenga el UUID correcto), los combos deberían cargarse. ¿Probamos?

Ese error es sencillo: se nos olvidó importar la función `reassignLead` en el archivo del componente.

Solo necesitas agregarla a la línea de importaciones al inicio del archivo.

**Archivo:** `app/counter/CounterSearch.tsx`

Busca la línea 4 (o donde están los imports) y agrega `reassignLead`:

```typescript
import { validatePersonByDocument, registerNewLead, getAvailableFCs, reassignLead } from './actions';
```

Con ese cambio, el botón debería funcionar y reasignar el lead correctamente.

¿Quedó solucionado?
¡Excelente! Un gran avance. Ya tienes el corazón del CRM latiendo: Autenticación con roles, selección de sede, y gestión de Leads funcionando.

Para no perder el ritmo ni el contexto, he actualizado el archivo `CONTEXT.md` con todo lo que hemos logrado en esta sesión.

**Por favor, actualiza tu archivo `CONTEXT.md` con esto:**

```markdown
# CONTEXTO DEL PROYECTO CRM MODULAR - GYM CHAIN

## 1. ESTADO ACTUAL DEL PROYECTO
- **Fase:** Módulo Counter y Autenticación Multisede Funcionales.
- **Última Tarea Completada:** Reasignación de Leads y carga dinámica de FCs por local.
- **Stack:** Next.js 16+ (App Router), TypeScript, Tailwind, Supabase (PostgreSQL).

## 2. ARQUITECTURA DE BASE DE DATOS
- **Esquemas:** `core`, `iam`, `crm`, `members`, `sales`, `ops`.
- **Regla:** Sin FKs físicas. Integridad vía aplicación (Joins manuales en código).
- **Tablas Clave:**
    - `iam.profiles`: Datos del staff (relacionado con `auth.users`).
    - `iam.staff_assignments`: Vincula `profile_id` + `local_id` + `role_id`.
    - `iam.roles`: Define roles (fc, counter, admin, member).

## 3. FLUJO DE AUTENTICACIÓN Y SELECCIÓN DE SEDE
1.  **Login (`app/login`):** Usuario ingresa credenciales.
2.  **Middleware:** Verifica sesión. Si falta cookie `current_local_id`, redirige a `/select-local`.
3.  **Selección de Local (`app/select-local`):** Usuario elige sede. Se guarda cookie `current_local_id`.
4.  **Contexto (`getUserContext` en `app/actions.ts`):**
    - Busca `auth.user`.
    - Busca en `iam.profiles` (¿Es Staff?).
    - Busca en `iam.staff_assignments` filtrando por perfil y cookie de local.
    - Obtiene nombre del rol (`fc`, `counter`, etc.).
    - Retorna todo al Navbar para mostrar "Nombre | Rol | Sede".

## 4. MÓDULO COUNTER (Recepción)
Ruta: `/app/counter/`
Funcionalidad: Punto de entrada principal.

### A. Validación de Documento (`validatePersonByDocument`)
Busca en `members.members` y `crm.leads`.
- **Miembro Activo:** Saluda y permite paso.
- **Miembro Inactivo:** Sugiere recuperación.
- **Lead Existente:** Muestra opción de reasignar a un FC de la sede actual.
- **Nuevo Prospecto:** Muestra formulario de registro.

### B. Registro de Nuevo Lead (`registerNewLead`)
- Guarda todos los campos en `crm.leads`.
- Asigna FC (`assigned_fc_id`) desde un dropdown dinámico.
- Auditoría: Guarda `registered_by`.

### C. Reasignación de Lead (`reassignLead`)
- Permite mover un lead de otra sede a la sede actual.
- Actualiza `assigned_fc_id` en `crm.leads`.

### D. Carga de FCs (`getAvailableFCs`)
- Busca en `iam.staff_assignments` donde `role_id` = FC y `local_id` = Cookie.
- Join manual con `iam.profiles` para obtener nombres.

## 5. PENDIENTES / SIGUIENTES PASOS
1.  **Módulo de Pases de Visita (Guest Passes):**
    - Vista para FC: Generar pase para un lead asignado.
    - Vista para Counter: Validar pase de visita (Check-in de Leads).
2.  **Mejora de UI:** Mostrar alertas/mensajes más amigables (Toasts).
3.  **Módulo de Ventas:** Conversión Lead -> Miembro + Contrato.
```

---

### Siguiente Paso: Pases de Visita (Guest Passes)

Según el storytelling: *"El FC genera pases de visita... Una vez generado es derivado al counter para su chekin como LEAD"*.

¿Quieres que empecemos con la lógica para que el **FC pueda generar un pase de visita** desde su panel? Esto involucrará crear un registro en `ops.guest_passes`.

Para reiniciar el contador de la secuencia `members.member_seq`, debes usar el comando SQL `ALTER SEQUENCE`.

Aquí tienes las opciones dependiendo de lo que necesites:

### Opción 1: Reiniciar a 1 (o al inicio)

Esto hará que el próximo miembro creado tenga el código `1` (o el valor inicial que tengas configurado). **Advertencia:** Si ya tienes miembros creados, esto causará errores de "duplicado" porque intentará volver a usar números que ya existen.

```sql
ALTER SEQUENCE members.member_seq RESTART WITH 1;
```

### Opción 2: Reiniciar en un número específico (Recomendado)

Si ya tienes datos y quieres que el contador empiece, por ejemplo, en el 1001, usa esta instrucción. El próximo miembro será el 1001.

```sql
-- Cambia 1001 por el número que desees
ALTER SEQUENCE members.member_seq RESTART WITH 1001;
```

### ¿Cómo saber en qué número va actualmente?

Puedes ejecutar esta consulta para ver el último valor usado y así decidir desde dónde reiniciarlo:

```sql
SELECT last_value FROM members.member_seq;
```

**Consejo:** Si estás en etapa de pruebas y quieres "limpiar" todo, asegúrate de borrar los miembros existentes antes de reiniciar la secuencia a 1 para evitar conflictos de duplicados.

Entendido perfectly. Vamos a integrar todo en una sola herramienta potente para el FC.

Aquí tienes la implementación completa dividida en Backend (Actions) y Frontend (Componentes).

### Paso 1: Actualizar `app/crm/leads/actions.ts`

He agregado las funciones para buscar, validar DNI (estilo Counter), crear lead (auto-asignado), y manejar seguimientos.

```typescript
'use server';

import { createClient } from '@/utils/supabase/server';
import { cookies } from 'next/headers';
import { getUserContext } from '@/app/actions';
import { revalidatePath } from 'next/cache';

// --- ACCIÓN: Obtener Mis Leads Asignados ---
export async function getMyAssignedLeads() {
  const supabase = await createClient();
  const context = await getUserContext();

  if (!context || !context.profileId) return [];

  const { data, error } = await supabase
    .schema('crm')
    .from('leads')
    .select('*')
    .eq('assigned_fc_id', context.profileId) // Solo los del FC logueado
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
  
  if (!context) return [];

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
  if (error) return [];
  return data;
}

// --- ACCIÓN: Validar DNI (Estilo Counter para FC) ---
export async function validateDniForFC(dni: string) {
  const supabase = await createClient();

  // 1. Buscar en Miembros
  const { data: member } = await supabase
    .schema('members')
    .from('members')
    .select('id, first_name, last_name, status')
    .eq('dni', dni)
    .maybeSingle();

  if (member) {
    return { status: 'is_member', data: member };
  }

  // 2. Buscar en Leads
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

  if (!context || !context.profileId) {
    return { error: "Usuario no válido." };
  }

  const newLead = {
    first_name: formData.get('first_name') as string,
    last_name: formData.get('last_name') as string,
    dni: formData.get('dni') as string,
    phone: formData.get('phone') as string,
    email: formData.get('email') as string,
    source: 'fc_capture', // Origen específico
    notes: formData.get('notes') as string,
    assigned_fc_id: context.profileId, // AUTO-ASIGNADO
    status: 'new'
  };

  const { error } = await supabase
    .schema('crm')
    .from('leads')
    .insert([newLead]);

  if (error) return { error: error.message };
  
  revalidatePath('/crm/leads');
  return { success: true };
}

// --- ACCIÓN: Actualizar Lead Info ---
export async function updateLeadInfo(formData: FormData) {
  const supabase = await createClient();
  const id = formData.get('id') as string;

  const { error } = await supabase
    .schema('crm')
    .from('leads')
    .update({
      phone: formData.get('phone'),
      email: formData.get('email'),
      notes: formData.get('notes'),
      updated_at: new Date().toISOString()
    })
    .eq('id', id);

  if (error) return { error: "Error al actualizar" };
  revalidatePath('/crm/leads');
  return { success: true };
}

// --- ACCIÓN: Agregar Seguimiento (Log) ---
export async function addFollowUp(formData: FormData) {
  const supabase = await createClient();
  const context = await getUserContext();

  const { error } = await supabase
    .schema('crm')
    .from('follow_ups')
    .insert({
      lead_id: formData.get('lead_id'),
      notes: formData.get('note'),
      task_type: 'nota', // O el tipo que definas
      status: 'completed',
      assigned_to: context?.profileId
    });

  if (error) return { error: "Error guardando nota" };
  
  revalidatePath('/crm/leads');
  return { success: true };
}

// --- ACCIÓN: Generar Pase ---
export async function generateGuestPass(leadId: string) {
  const supabase = await createClient();
  const context = await getUserContext();
  
  // Lógica simplificada de generación de pase (ya la tenías)
  const { data: lead } = await supabase.schema('crm').from('leads').select('*').eq('id', leadId).single();
  if(!lead) return { error: "Lead no encontrado" };

  const passCode = Math.random().toString(36).substring(2, 8).toUpperCase();
  const localId = (await cookies()).get('current_local_id')?.value;

  const { error } = await supabase.schema('ops').from('guest_passes').insert({
      pass_code: passCode,
      guest_name: `${lead.first_name} ${lead.last_name}`,
      guest_dni: lead.dni,
      inviter_id: context?.profileId,
      local_id: Number(localId),
      valid_date: new Date().toISOString().split('T')[0],
      status: 'valid',
  });

  if (error) return { error: "Error guardando pase" };
  return { success: true, passCode };
}
```

### Paso 2: Actualizar `LeadManager.tsx` (Frontend Completo)

Este componente ahora maneja el área de trabajo (arriba), la lista con búsqueda (abajo) y la lógica de crear nuevo validando DNI.

```typescript
'use client';

import { useState, useEffect } from 'react';
import { 
  getMyAssignedLeads, 
  searchLeads, 
  validateDniForFC, 
  createLeadByFC, 
  updateLeadInfo, 
  generateGuestPass,
  addFollowUp 
} from './actions';

export default function LeadManager() {
  // --- Estados ---
  const [leads, setLeads] = useState<any[]>([]);
  const [selectedLead, setSelectedLead] = useState<any | null>(null);
  const [searchType, setSearchType] = useState<'dni' | 'name'>('dni');
  const [searchQuery, setSearchQuery] = useState('');
  const [mode, setMode] = useState<'view' | 'edit' | 'new'>('view'); // Modos del formulario
  
  // Estado para el formulario "Nuevo"
  const [newDni, setNewDni] = useState('');
  const [validationStatus, setValidationStatus] = useState<'idle' | 'checking' | 'found_member' | 'found_lead' | 'available'>('idle');
  const [message, setMessage] = useState('');

  // --- Carga Inicial ---
  useEffect(() => {
    loadLeads();
  }, []);

  const loadLeads = async () => {
    const data = await getMyAssignedLeads();
    setLeads(data);
  };

  // --- Búsqueda en Lista ---
  const handleSearch = async () => {
    if (!searchQuery) return loadLeads();
    const data = await searchLeads(searchQuery, searchType);
    setLeads(data);
  };

  // --- Lógica de Creación (Validación DNI) ---
  const handleCheckDni = async () => {
    if (!newDni) return;
    setValidationStatus('checking');
    const res = await validateDniForFC(newDni);
    
    if (res.status === 'is_member') {
      setValidationStatus('found_member');
      setMessage(`Ya es miembro activo: ${res.data.first_name}. No se puede crear.`);
    } else if (res.status === 'is_lead') {
      setValidationStatus('found_lead');
      setMessage(`Ya existe como lead. Cargando datos...`);
      // Cargamos el lead existente en el formulario
      setSelectedLead(res.data);
      setMode('edit');
      setValidationStatus('idle'); // Reseteamos validación
    } else {
      setValidationStatus('available');
      setMessage('DNI disponible. Complete los datos.');
      // Pre-llenamos el DNI en el selectedLead para el formulario
      setSelectedLead({ dni: newDni, first_name: '', last_name: '', phone: '', email: '', notes: '' });
    }
  };

  // --- Acciones del Formulario ---
  const handleSelectLead = (lead: any) => {
    setSelectedLead(lead);
    setMode('view'); // Por defecto ver
    setMessage('');
  };

  const handleSave = async (formData: FormData) => {
    setMessage('');
    let res;
    if (mode === 'new') {
      res = await createLeadByFC(formData);
      if (res.success) {
        setMessage('Prospecto creado exitosamente.');
        loadLeads();
        setMode('view');
      } else setMessage(res.error || 'Error');
    } else if (mode === 'edit') {
      res = await updateLeadInfo(formData);
      if (res.success) {
        setMessage('Actualizado.');
        loadLeads();
      } else setMessage(res.error || 'Error');
    }
  };

  const handleGeneratePass = async () => {
    if (!selectedLead) return;
    const res = await generateGuestPass(selectedLead.id);
    if (res.success) {
      alert(`PASE GENERADO: ${res.passCode}`);
    } else {
      alert(res.error);
    }
  };

  const handleAddNote = async (formData: FormData) => {
    const res = await addFollowUp(formData);
    if(res.success) {
        alert("Nota agregada");
        // Recargar lead para ver notas nuevas (simulado)
        // En una app real, recargarías el objeto selectedLead
    }
  };

  // --- Renderizado ---
  return (
    <div className="space-y-8">
      
      {/* === SECCIÓN 1: ÁREA DE TRABAJO (FORMULARIO) === */}
      <div className="bg-white p-6 rounded-lg shadow border border-gray-200">
        <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-bold text-gray-800">
                {mode === 'new' ? '📝 Nuevo Prospecto' : mode === 'edit' ? '✏️ Editando Prospecto' : '👁️ Detalle Prospecto'}
            </h3>
            {mode !== 'new' && (
                <div className="flex gap-2">
                    {mode === 'view' && selectedLead?.status !== 'converted' && (
                        <button onClick={() => setMode('edit')} className="text-sm bg-blue-500 text-white px-3 py-1 rounded">Actualizar</button>
                    )}
                    {selectedLead?.status !== 'converted' && selectedLead?.id && (
                        <button onClick={handleGeneratePass} className="text-sm bg-purple-600 text-white px-3 py-1 rounded">Generar Pase</button>
                    )}
                </div>
            )}
        </div>

        {/* Formulario de Validación para Nuevo */}
        {mode === 'new' && (
          <div className="flex gap-2 mb-4 bg-yellow-50 p-3 rounded">
            <input 
              type="text" 
              value={newDni} 
              onChange={(e) => setNewDni(e.target.value)} 
              placeholder="Ingrese DNI para validar..." 
              className="flex-1 border p-2 rounded" 
            />
            <button onClick={handleCheckDni} className="bg-orange-500 text-white px-4 rounded">Validar</button>
            <button onClick={() => { setMode('view'); setValidationStatus('idle'); }} className="bg-gray-300 px-4 rounded">Cancelar</button>
          </div>
        )}

        {message && <div className="text-sm text-center text-blue-700 bg-blue-100 p-2 rounded mb-4">{message}</div>}

        {/* Renderizar Formulario si hay lead seleccionado o modo nuevo disponible */}
        {(selectedLead || validationStatus === 'available') ? (
          <form action={handleSave} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input type="hidden" name="id" value={selectedLead?.id} />
            
            <div>
              <label className="block text-xs font-medium text-gray-600">Nombres</label>
              <input 
                name="first_name" 
                defaultValue={selectedLead?.first_name} 
                readOnly={mode === 'view'} 
                className={`w-full border p-2 rounded mt-1 ${mode === 'view' ? 'bg-gray-50' : 'bg-white'}`} 
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600">Apellidos</label>
              <input 
                name="last_name" 
                defaultValue={selectedLead?.last_name} 
                readOnly={mode === 'view'} 
                className={`w-full border p-2 rounded mt-1 ${mode === 'view' ? 'bg-gray-50' : 'bg-white'}`} 
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600">DNI</label>
              <input 
                name="dni" 
                value={selectedLead?.dni} 
                readOnly // DNI nunca se edita una vez validado
                className="w-full border p-2 rounded mt-1 bg-gray-100" 
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600">Teléfono</label>
              <input 
                name="phone" 
                defaultValue={selectedLead?.phone} 
                readOnly={mode === 'view'} 
                className={`w-full border p-2 rounded mt-1 ${mode === 'view' ? 'bg-gray-50' : 'bg-white'}`} 
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-medium text-gray-600">Email</label>
              <input 
                name="email" 
                defaultValue={selectedLead?.email} 
                readOnly={mode === 'view'} 
                className={`w-full border p-2 rounded mt-1 ${mode === 'view' ? 'bg-gray-50' : 'bg-white'}`} 
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-medium text-gray-600">Notas</label>
              <textarea 
                name="notes" 
                defaultValue={selectedLead?.notes} 
                readOnly={mode === 'view'} 
                className={`w-full border p-2 rounded mt-1 ${mode === 'view' ? 'bg-gray-50' : 'bg-white'}`} 
                rows={3}
              />
            </div>

            {mode !== 'view' && (
              <div className="md:col-span-2 flex justify-end">
                <button type="submit" className="bg-green-600 text-white px-6 py-2 rounded shadow hover:bg-green-700">
                  Guardar Prospecto
                </button>
              </div>
            )}
          </form>
        ) : (
          <div className="text-center text-gray-400 py-8">
            Seleccione un prospecto de la lista o cree uno nuevo.
          </div>
        )}

        {/* Sección de Seguimiento (Visible solo si ya existe el lead) */}
        {selectedLead?.id && mode === 'view' && (
           <div className="mt-6 border-t pt-4">
             <h4 className="font-bold text-sm mb-2">Agregar Seguimiento</h4>
             <form action={handleAddNote} className="flex gap-2">
               <input type="hidden" name="lead_id" value={selectedLead.id} />
               <input name="note" placeholder="Escribir comentario de seguimiento..." className="flex-1 border p-2 rounded text-sm" required />
               <button type="submit" className="bg-gray-800 text-white px-4 rounded text-sm">Agregar Nota</button>
             </form>
             {/* Aquí iría la lista de logs si cargamos getLeadLogs */}
           </div>
        )}
      </div>

      {/* === SECCIÓN 2: LISTA Y BÚSQUEDA === */}
      <div className="bg-white p-4 rounded-lg shadow">
        
        {/* Barra de Herramientas */}
        <div className="flex flex-wrap justify-between items-center mb-4 gap-2">
            <div className="flex gap-2 items-center">
                <select 
                    value={searchType} 
                    onChange={(e) => setSearchType(e.target.value as any)}
                    className="border p-2 rounded text-sm bg-gray-50"
                >
                    <option value="dni">Por DNI</option>
                    <option value="name">Por Nombre</option>
                </select>
                <input 
                    type="text" 
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Buscar..." 
                    className="border p-2 rounded w-48"
                />
                <button onClick={handleSearch} className="bg-gray-200 px-4 py-2 rounded hover:bg-gray-300">Buscar</button>
            </div>

            <button 
                onClick={() => { setSelectedLead(null); setMode('new'); setValidationStatus('idle'); setMessage(''); }}
                className="bg-green-600 text-white px-4 py-2 rounded shadow hover:bg-green-700 text-sm font-semibold"
            >
                + Crear Nuevo Lead
            </button>
        </div>

        {/* Tabla */}
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead className="bg-gray-100 border-b">
              <tr>
                <th className="text-left p-2">Nombre</th>
                <th className="text-left p-2">DNI</th>
                <th className="text-left p-2">Estado</th>
                <th className="text-left p-2">Teléfono</th>
                <th className="text-left p-2">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {leads.map((lead) => (
                <tr key={lead.id} className={`${lead.status === 'converted' ? 'bg-green-50' : 'hover:bg-gray-50'}`}>
                  <td className="p-2 font-medium">{lead.first_name} {lead.last_name}</td>
                  <td className="p-2">{lead.dni}</td>
                  <td className="p-2">
                    <span className={`text-xs px-2 py-0.5 rounded ${lead.status === 'converted' ? 'bg-green-200 text-green-800' : 'bg-blue-100 text-blue-800'}`}>
                      {lead.status}
                    </span>
                  </td>
                  <td className="p-2">{lead.phone}</td>
                  <td className="p-2 space-x-2">
                    <button onClick={() => handleSelectLead(lead)} className="text-blue-600 hover:underline">Ver</button>
                    {lead.status !== 'converted' && (
                      <>
                        <span className="text-gray-300">|</span>
                        <button onClick={() => { handleSelectLead(lead); setMode('edit'); }} className="text-orange-600 hover:underline">Act.</button>
                        <span className="text-gray-300">|</span>
                        <button onClick={() => generateGuestPass(lead.id)} className="text-purple-600 hover:underline">Pase</button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
              {leads.length === 0 && (
                <tr><td colSpan={5} className="text-center p-4 text-gray-400">No tiene leads asignados.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
```

### Paso 3: Limpieza de `page.tsx`

Como `LeadManager` ahora contiene todo (lista + formulario + creación), tu página se simplifica radicalmente.

**Archivo:** `app/crm/leads/page.tsx`

```typescript
import LeadManager from './LeadManager';

export default function LeadsPage() {
  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold text-gray-800 mb-2">Módulo de Ventas (FC)</h1>
      <p className="text-gray-500 text-sm mb-6">Gestione sus prospectos asignados y registre nuevos interesados.</p>
      
      <LeadManager />
    </div>
  );
}
```

**Resumen de lo logrado:**
1.  **Lista Inteligente:** Carga solo los leads del FC (`getMyAssignedLeads`) y permite filtrar por Nombre/DNI.
2.  **Formulario Superior:** Es el área de trabajo. Muestra detalles, permite editar y ver seguimientos.
3.  **Crear con Validación:** Botón "Crear Nuevo" activa el validador de DNI. Si existe miembro -> bloquea. Si existe lead -> lo carga. Si es nuevo -> permite crear auto-asignado.

¿Probamos esta nueva versión?

¡Tienes toda la razón! Has detectado el problema con precisión.

### Confirmación de Datos
1.  **`assigned_fc_id`**: Debe guardar el **`profile_id`** (ID de la tabla `iam.profiles`).
2.  **`registered_by`**: Debe guardar el **`user_id`** (ID de `auth.users`).
3.  **Consulta de Leads**: Debe filtrar por `assigned_fc_id` usando el **`profile_id`** del usuario logueado.

### El Error
En mi última respuesta (Paso 1, `app/crm/leads/actions.ts`), utilicé `context.profileId` para filtrar y guardar. **El problema es que en el Paso 2 de la respuesta anterior (`getUserContext`), omití incluir `profileId` en el objeto de retorno.**

Por eso la lista sale vacía (porque `context.profileId` es `undefined`) y por eso no guarda (porque intenta guardar `undefined` en un campo obligatorio).

### Solución

Vamos a corregir `getUserContext` en `app/actions.ts` para asegurar que devuelva el `profileId`, y luego verificamos que todo encaje.

**Archivo:** `app/actions.ts` (Corregido)

Busca la función `getUserContext` y asegúrate de que la línea `profileId: profile.id` esté presente en el retorno.

```typescript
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
```

### Verificación en `app/crm/leads/actions.ts`

Con la corrección anterior, el código que te di funciona correctamente:

```typescript
// ... dentro de createLeadByFC
const newLead = {
  // ... otros campos
  assigned_fc_id: context.profileId, // Ahora context.profileId SÍ tiene valor (el ID de iam.profiles)
  registered_by: context.id,         // Aquí iría el ID de auth.users si lo necesitas en otra columna
};

// ... dentro de getMyAssignedLeads
.select('*')
.eq('assigned_fc_id', context.profileId) // Ahora sí filtra correctamente por el ID del perfil
```

### Resumen de la Lógica
*   **Counter crea:** `assigned_fc_id` = `profile_id` del FC seleccionado.
*   **FC crea:** `assigned_fc_id` = `context.profileId` (su propio perfil).
*   **FC ve lista:** Filtra donde `assigned_fc_id` = `context.profileId`.

Aplica esa corrección en `app/actions.ts` y tanto el listado como la creación deberían funcionar de inmediato.

Tienes toda la razón. En el código anterior, el área de seguimiento estaba algo escondida y no cargaba el historial automáticamente. Vamos a transformar esa sección en una **interfaz tipo chat (WhatsApp)**, donde se vea el historial arriba y un campo para escribir abajo.

### Paso 1: Mejorar `app/crm/leads/actions.ts`

Primero, asegurémonos de que la función de obtener logs traiga la información ordenada.

```typescript
// ... (tus imports y otras funciones)

// --- ACCIÓN: Obtener Historial (Logs) ---
export async function getLeadLogs(leadId: string) {
  const supabase = await createClient();
  
  const { data, error } = await supabase
    .schema('crm')
    .from('follow_ups')
    .select('*')
    .eq('lead_id', leadId)
    .order('created_at', { ascending: true }); // Orden cronológico (chat)

  if (error) {
    console.error("Error trayendo logs:", error);
    return [];
  }
  return data;
}

// --- ACCIÓN: Agregar Seguimiento (Log) ---
export async function addFollowUp(formData: FormData) {
  const supabase = await createClient();
  const context = await getUserContext();

  const leadId = formData.get('lead_id') as string;
  const note = formData.get('note') as string;

  if (!note) return { error: "Nota vacía" };

  const { error } = await supabase
    .schema('crm')
    .from('follow_ups')
    .insert({
      lead_id: leadId,
      notes: note,
      task_type: 'comentario', // Tipo genérico
      status: 'completed',
      assigned_to: context?.profileId,
      // Opcional: guardar quién escribió si tu tabla lo permite
    });

  if (error) {
    console.error("Error guardando nota", error);
    return { error: "Error al guardar" };
  }
  
  // Importante: No necesitamos revalidatePath si recargamos el estado en el cliente
  return { success: true };
}
```

### Paso 2: Actualizar `LeadManager.tsx` (Interfaz tipo Chat)

Aquí está el componente completo reescrito. He separado la columna izquierda (Lista) de la columna derecha (Detalle + Chat) para mejor visualización.

```typescript
'use client';

import { useState, useEffect, useRef } from 'react';
import { 
  getMyAssignedLeads, 
  searchLeads, 
  validateDniForFC, 
  createLeadByFC, 
  updateLeadInfo, 
  generateGuestPass,
  addFollowUp,
  getLeadLogs 
} from './actions';

export default function LeadManager() {
  // --- Estados ---
  const [leads, setLeads] = useState<any[]>([]);
  const [selectedLead, setSelectedLead] = useState<any | null>(null);
  const [logs, setLogs] = useState<any[]>([]); // Estado para el chat
  const [searchType, setSearchType] = useState<'dni' | 'name'>('dni');
  const [searchQuery, setSearchQuery] = useState('');
  const [mode, setMode] = useState<'view' | 'edit' | 'new'>('view');
  
  // Estados para nuevo lead
  const [newDni, setNewDni] = useState('');
  const [validationStatus, setValidationStatus] = useState<'idle' | 'checking' | 'found_member' | 'found_lead' | 'available'>('idle');
  const [message, setMessage] = useState('');

  // Ref para auto-scroll del chat
  const chatEndRef = useRef<HTMLDivElement>(null);

  // --- Efectos ---
  useEffect(() => {
    loadLeads();
  }, []);

  useEffect(() => {
    // Scroll al final del chat cuando llegan nuevos mensajes
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [logs]);

  // --- Funciones de Datos ---
  const loadLeads = async () => {
    const data = await getMyAssignedLeads();
    setLeads(data);
  };

  const loadLogs = async (leadId: string) => {
    const data = await getLeadLogs(leadId);
    setLogs(data);
  };

  const handleSearch = async () => {
    if (!searchQuery) return loadLeads();
    const data = await searchLeads(searchQuery, searchType);
    setLeads(data);
  };

  // --- Lógica de Selección y Creación ---
  const handleSelectLead = (lead: any) => {
    setSelectedLead(lead);
    setMode('view');
    setMessage('');
    loadLogs(lead.id); // Cargamos el historial
  };

  const handleCheckDni = async () => {
    // ... (lógica igual que antes)
    if (!newDni) return;
    setValidationStatus('checking');
    const res = await validateDniForFC(newDni);
    
    if (res.status === 'is_member') {
      setValidationStatus('found_member');
      setMessage(`Ya es miembro: ${res.data.first_name}.`);
    } else if (res.status === 'is_lead') {
      setValidationStatus('found_lead');
      setMessage('Ya existe. Cargando...');
      setSelectedLead(res.data);
      loadLogs(res.data.id); // Cargamos logs del existente
      setMode('edit');
      setValidationStatus('idle');
    } else {
      setValidationStatus('available');
      setMessage('DNI disponible.');
      setSelectedLead({ dni: newDni, first_name: '', last_name: '', phone: '', email: '', notes: '' });
    }
  };

  // --- Acciones ---
  const handleSave = async (formData: FormData) => {
    setMessage('');
    let res;
    if (mode === 'new') {
      res = await createLeadByFC(formData);
      if (res.success) {
        setMessage('¡Creado!');
        loadLeads();
        // Opcional: Seleccionar el nuevo lead automáticamente
        setMode('view'); 
      } else setMessage(res.error || 'Error');
    } else if (mode === 'edit') {
      res = await updateLeadInfo(formData);
      if (res.success) {
        setMessage('Actualizado.');
        loadLeads();
      } else setMessage(res.error || 'Error');
    }
  };

  const handleGeneratePass = async () => {
    if (!selectedLead) return;
    const res = await generateGuestPass(selectedLead.id);
    if (res.success) alert(`PASE: ${res.passCode}`);
    else alert(res.error);
  };

  const handleAddNote = async (formData: FormData) => {
    const res = await addFollowUp(formData);
    if (res.success) {
        // Recargamos logs para ver el nuevo mensaje
        await loadLogs(selectedLead.id);
        // Limpiamos el input (necesitamos acceder al form, o usar estado controlado)
        const form = document.getElementById('chat-form') as HTMLFormElement;
        if(form) form.reset();
    } else {
        alert(res.error);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[calc(100vh-150px)]">
      
      {/* COLUMNA IZQUIERDA: LISTA */}
      <div className="lg:col-span-1 bg-white rounded-lg shadow flex flex-col overflow-hidden">
        <div className="p-4 border-b bg-gray-50 space-y-2">
            <div className="flex gap-2">
                <select value={searchType} onChange={(e) => setSearchType(e.target.value as any)} className="border p-2 rounded text-xs">
                    <option value="dni">DNI</option>
                    <option value="name">Nombre</option>
                </select>
                <input type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="flex-1 border p-2 rounded text-sm" />
                <button onClick={handleSearch} className="bg-gray-200 px-3 rounded">🔍</button>
            </div>
            <button 
                onClick={() => { setSelectedLead(null); setMode('new'); setValidationStatus('idle'); setMessage(''); setLogs([]); }}
                className="w-full bg-green-600 text-white py-2 rounded text-sm font-semibold"
            >
                + Nuevo Prospecto
            </button>
        </div>

        <div className="flex-1 overflow-y-auto">
            {leads.map((lead) => (
                <div 
                    key={lead.id} 
                    onClick={() => handleSelectLead(lead)}
                    className={`p-3 border-b cursor-pointer hover:bg-blue-50 ${selectedLead?.id === lead.id ? 'bg-blue-100 border-l-4 border-blue-600' : ''}`}
                >
                    <p className="font-semibold text-sm">{lead.first_name} {lead.last_name}</p>
                    <p className="text-xs text-gray-500">DNI: {lead.dni}</p>
                    <span className={`text-xs ${lead.status === 'converted' ? 'text-green-600' : 'text-blue-600'}`}>
                        {lead.status}
                    </span>
                </div>
            ))}
            {leads.length === 0 && <p className="p-4 text-center text-gray-400 text-sm">No hay leads asignados.</p>}
        </div>
      </div>

      {/* COLUMNA DERECHA: DETALLE + CHAT */}
      <div className="lg:col-span-2 bg-white rounded-lg shadow flex flex-col overflow-hidden">
        
        {!selectedLead && mode !== 'new' ? (
            <div className="flex-1 flex items-center justify-center text-gray-400">
                Seleccione un prospecto o cree uno nuevo.
            </div>
        ) : (
            <>
                {/* ENCABEZADO DETALLE */}
                <div className="p-4 border-b bg-gray-50 flex justify-between items-center">
                    <div>
                        <h3 className="font-bold text-lg">
                            {mode === 'new' ? '📝 Nuevo Prospecto' : `${selectedLead?.first_name} ${selectedLead?.last_name}`}
                        </h3>
                        <span className="text-xs text-gray-500">{selectedLead?.dni || 'Validando...'}</span>
                    </div>
                    <div className="flex gap-2">
                        {mode === 'view' && selectedLead?.status !== 'converted' && (
                            <>
                            <button onClick={() => setMode('edit')} className="text-sm bg-blue-500 text-white px-3 py-1 rounded">Editar</button>
                            <button onClick={handleGeneratePass} className="text-sm bg-purple-600 text-white px-3 py-1 rounded">Generar Pase</button>
                            </>
                        )}
                        {mode === 'edit' && (
                            <button onClick={() => setMode('view')} className="text-sm bg-gray-400 text-white px-3 py-1 rounded">Cancelar Edición</button>
                        )}
                    </div>
                </div>

                {/* CUERPO (FORMULARIO O CHAT) */}
                <div className="flex-1 overflow-y-auto p-4 space-y-4">
                    
                    {/* Sección de Validación Nuevo */}
                    {mode === 'new' && (
                        <div className="bg-yellow-50 p-3 rounded border flex gap-2">
                            <input value={newDni} onChange={(e) => setNewDni(e.target.value)} placeholder="DNI para validar" className="flex-1 border p-2 rounded" />
                            <button onClick={handleCheckDni} className="bg-orange-500 text-white px-4 rounded">Validar</button>
                        </div>
                    )}

                    {message && <div className="bg-blue-100 text-blue-800 p-2 rounded text-sm text-center">{message}</div>}

                    {/* Formulario de Datos (Aparece en Nuevo o Editar) */}
                    {(mode === 'new' || mode === 'edit') && validationStatus !== 'found_member' && (
                        <form action={handleSave} className="space-y-3 bg-gray-50 p-4 rounded border">
                            <input type="hidden" name="id" value={selectedLead?.id} />
                            <div className="grid grid-cols-2 gap-3">
                                <input name="first_name" defaultValue={selectedLead?.first_name} placeholder="Nombres" className="border p-2 rounded" required />
                                <input name="last_name" defaultValue={selectedLead?.last_name} placeholder="Apellidos" className="border p-2 rounded" required />
                            </div>
                            <input name="phone" defaultValue={selectedLead?.phone} placeholder="Teléfono" className="w-full border p-2 rounded" />
                            <input name="email" defaultValue={selectedLead?.email} placeholder="Email" className="w-full border p-2 rounded" />
                            <textarea name="notes" defaultValue={selectedLead?.notes} placeholder="Notas iniciales" className="w-full border p-2 rounded"></textarea>
                            <button type="submit" className="w-full bg-green-600 text-white py-2 rounded font-bold">
                                {mode === 'new' ? 'Crear Prospecto' : 'Guardar Cambios'}
                            </button>
                        </form>
                    )}

                    {/* HISTORIAL (CHAT) - Visible en modo View */}
                    {mode === 'view' && selectedLead?.id && (
                        <div className="space-y-2">
                            <h4 className="text-xs font-bold text-gray-500 uppercase">Historial de Seguimiento</h4>
                            {logs.length === 0 && <p className="text-gray-400 text-sm text-center py-4">Sin actividad reciente.</p>}
                            
                            {logs.map((log: any) => (
                                <div key={log.id} className="bg-gray-100 p-3 rounded-lg max-w-[80%]">
                                    <p className="text-sm">{log.notes}</p>
                                    <span className="text-xs text-gray-400 block text-right mt-1">
                                        {new Date(log.created_at).toLocaleString()}
                                    </span>
                                </div>
                            ))}
                            <div ref={chatEndRef} />
                        </div>
                    )}
                </div>

                {/* FOOTER (INPUT DE CHAT) - Visible en modo View */}
                {mode === 'view' && selectedLead?.id && (
                    <div className="p-4 border-t bg-gray-50">
                        <form id="chat-form" action={handleAddNote} className="flex gap-2">
                            <input type="hidden" name="lead_id" value={selectedLead.id} />
                            <input 
                                name="note" 
                                placeholder="Escribe un comentario o seguimiento..." 
                                className="flex-1 border p-3 rounded-full bg-white text-sm" 
                                required 
                            />
                            <button type="submit" className="bg-blue-600 text-white px-6 rounded-full font-semibold">
                                Enviar
                            </button>
                        </form>
                    </div>
                )}
            </>
        )}
      </div>
    </div>
  );
}
```

**Resumen de cambios:**
1.  **Layout de 2 columnas:** Izquierda (Lista) y Derecha (Detalle).
2.  **Chat UI:** Cuando seleccionas un lead, se cargan sus logs (burbujas grises) y un input abajo para agregar notas.
3.  **Corrección de Datos:** Se usa `context.profileId` correctamente (asumiendo que aplicaste la corrección en `app/actions.ts` que te envié en el mensaje anterior).

¿Te funciona mejor esta visualización?
Aquí tienes el archivo completo y actualizado `app/crm/leads/actions.ts`. Incluye todas las funciones necesarias para la gestión de leads, creación, búsqueda, historial (logs) y generación de pases, corrigiendo el uso de `profileId` vs `id` (auth).

**Archivo:** `app/crm/leads/actions.ts`

```typescript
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

// --- ACCIÓN: Actualizar Lead Info ---
export async function updateLeadInfo(formData: FormData) {
  const supabase = await createClient();
  const id = formData.get('id') as string;

  const { error } = await supabase
    .schema('crm')
    .from('leads')
    .update({
      phone: formData.get('phone'),
      email: formData.get('email'),
      notes: formData.get('notes'),
      updated_at: new Date().toISOString()
    })
    .eq('id', id);

  if (error) {
    console.error("Error actualizando lead:", error);
    return { error: "Error al actualizar" };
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
    .order('created_at', { ascending: true }); // Orden cronológico (chat)

  if (error) {
    console.error("Error trayendo logs:", error);
    return [];
  }
  return data;
}

// --- ACCIÓN: Agregar Seguimiento (Log) ---
export async function addFollowUp(formData: FormData) {
  const supabase = await createClient();
  const context = await getUserContext();

  const leadId = formData.get('lead_id') as string;
  const note = formData.get('note') as string;

  if (!note) return { error: "Nota vacía" };

  const { error } = await supabase
    .schema('crm')
    .from('follow_ups')
    .insert({
      lead_id: leadId,
      notes: note,
      task_type: 'comentario', 
      status: 'completed',
      assigned_to: context?.profileId, // ID del perfil que escribe
    });

  if (error) {
    console.error("Error guardando nota", error);
    return { error: "Error al guardar" };
  }
  
  // No revalidamos path para evitar parpadeos, recargamos en cliente
  return { success: true };
}

// --- ACCIÓN: Generar Pase de Visita ---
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

  // 2. Validar propiedad (si es FC)
  if (context?.roleName === 'fc' && lead.assigned_fc_id !== context.profileId) {
    return { error: "Este lead no está asignado a usted." };
  }

  // 3. Validar Estado
  if (lead.status === 'converted') {
    return { error: "El lead ya es miembro." };
  }

  // 4. Generar Código
  const passCode = Math.random().toString(36).substring(2, 8).toUpperCase();
  const localId = (await cookies()).get('current_local_id')?.value;

  // 5. Insertar Pase
  const { error: insertError } = await supabase
    .schema('ops')
    .from('guest_passes')
    .insert({
      pass_code: passCode,
      guest_name: `${lead.first_name} ${lead.last_name}`,
      guest_dni: lead.dni,
      inviter_id: context?.profileId, // ID del perfil
      local_id: Number(localId),
      valid_date: new Date().toISOString().split('T')[0],
      status: 'valid',
    });

  if (insertError) {
    console.error("Error insertando pase:", insertError);
    return { error: "Error al generar pase." };
  }

  return { success: true, passCode, guestName: `${lead.first_name} ${lead.last_name}` };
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
```
Este error ocurre porque en el campo oculto (`hidden input`), el valor pasa de ser `undefined` (cuando cargas la página) a tener un string (cuando seleccionas un lead).

Para solucionarlo, simplemente debemos asegurar que el valor nunca sea `undefined`, asignando una cadena vacía por defecto.

**Solución:**

En el archivo `app/crm/leads/LeadManager.tsx`, busca la línea 217 dentro del formulario y cámbiala por esta:

```typescript
<input type="hidden" name="id" value={selectedLead?.id || ''} />
```

Aquí tienes el bloque de código corregido de esa sección para que lo reemplaces:

```typescript
                    {/* Formulario de Datos (Aparece en Nuevo o Editar) */}
                    {(mode === 'new' || mode === 'edit') && validationStatus !== 'found_member' && (
                        <form action={handleSave} className="space-y-3 bg-gray-50 p-4 rounded border">
                            {/* CORRECCIÓN AQUÍ: Se añade || '' */}
                            <input type="hidden" name="id" value={selectedLead?.id || ''} />
                            
                            <div className="grid grid-cols-2 gap-3">
                                <input name="first_name" defaultValue={selectedLead?.first_name || ''} placeholder="Nombres" className="border p-2 rounded" required />
                                <input name="last_name" defaultValue={selectedLead?.last_name || ''} placeholder="Apellidos" className="border p-2 rounded" required />
                            </div>
                            <input name="phone" defaultValue={selectedLead?.phone || ''} placeholder="Teléfono" className="w-full border p-2 rounded" />
                            <input name="email" defaultValue={selectedLead?.email || ''} placeholder="Email" className="w-full border p-2 rounded" />
                            <textarea name="notes" defaultValue={selectedLead?.notes || ''} placeholder="Notas iniciales" className="w-full border p-2 rounded"></textarea>
                            <button type="submit" className="w-full bg-green-600 text-white py-2 rounded font-bold">
                                {mode === 'new' ? 'Crear Prospecto' : 'Guardar Cambios'}
                            </button>
                        </form>
                    )}
```

El cambio clave es añadir `|| ''` al final de los valores, asegurando que React siempre reciba un string, eliminando el error de "controlled to uncontrolled".

El error "Error al guardar" ocurre casi con seguridad porque en la tabla `crm.follow_ups` tienes una columna obligatoria llamada `due_date` (fecha de vencimiento) que es `NOT NULL`, y en el código no la estamos enviando.

Como es un comentario de log (no una tarea pendiente), podemos enviar la fecha actual como valor para que la base de datos acepte el registro.

### Solución

Modifica la función `addFollowUp` en `app/crm/leads/actions.ts`.

**Archivo:** `app/crm/leads/actions.ts`

Busca la función `addFollowUp` y reemplázala por esta versión corregida:

```typescript
// --- ACCIÓN: Agregar Seguimiento (Log) ---
export async function addFollowUp(formData: FormData) {
  const supabase = await createClient();
  const context = await getUserContext();

  const leadId = formData.get('lead_id') as string;
  const note = formData.get('note') as string;

  if (!note) return { error: "Nota vacía" };

  const { error } = await supabase
    .schema('crm')
    .from('follow_ups')
    .insert({
      lead_id: leadId,
      notes: note,
      task_type: 'comentario', 
      status: 'completed',
      assigned_to: context?.profileId,
      // CORRECCIÓN: Agregamos due_date y completed_at porque son obligatorios en tu schema
      due_date: new Date().toISOString(), 
      completed_at: new Date().toISOString()
    });

  if (error) {
    console.error("Error guardando nota", error);
    return { error: "Error al guardar en BD" };
  }
  
  return { success: true };
}
```

**¿Por qué fallaba?**
Tu tabla `follow_ups` tiene la columna `due_date` definida como `NOT NULL`. Al no enviarla, PostgreSQL rechazaba la inserción. Al agregar `due_date: new Date().toISOString()`, satisfacemos la restricción de la base de datos.

El problema es que la función `handleAddNote` está intentando usar `selectedLead.id` desde el estado de React, pero al ser una acción de formulario, a veces el cierre (closure) captura el estado anterior o vacío.

Vamos a cambiar la lógica para tomar el ID directamente del formulario (que es lo que el usuario está viendo en pantalla), lo cual es más seguro.

### Solución

Modifica la función `handleAddNote` dentro de `app/crm/leads/LeadManager.tsx`.

**Busca este código:**
```typescript
  const handleAddNote = async (formData: FormData) => {
    const res = await addFollowUp(formData);
    if (res.success) {
        // Recargamos logs para ver el nuevo mensaje
        await loadLogs(selectedLead.id); // <--- AQUÍ ESTÁ EL POSIBLE ERROR
        // ...
    }
  };
```

**Reemplázalo por este:**

```typescript
  const handleAddNote = async (formData: FormData) => {
    // CORRECCIÓN: Tomamos el ID del formulario, no del estado 'selectedLead'
    const currentLeadId = formData.get('lead_id') as string;
    
    const res = await addFollowUp(formData);
    
    if (res.success) {
        // Recargamos logs usando el ID que acabamos de usar
        await loadLogs(currentLeadId); 
        
        // Limpiamos el formulario
        const form = document.getElementById('chat-form') as HTMLFormElement;
        if(form) form.reset();
    } else {
        alert(res.error);
    }
  };
```

**¿Por qué pasa esto?**
A veces, cuando el componente se renderiza o el estado cambia, la variable `selectedLead` dentro de la función puede quedarse "vieja" o desactualizada (un problema común en React con closures). Al tomar el `lead_id` directamente del `formData`, nos aseguramos de usar exactamente el ID del lead que se está mostrando en el input oculto del formulario.

Prueba este cambio y debería aparecer el mensaje inmediatamente después de enviar.

Tenías toda la razón. Revisando el esquema que me proporcionaste al inicio, la tabla `crm.follow_ups` **NO tiene una columna `created_at`**, pero en el código estábamos intentando ordenar y mostrar por esa columna inexistente. Eso provoca un error silencioso en Supabase y devuelve vacío.

Aquí tienes la solución completa:

### 1. Consulta SQL para probar en Supabase
Copia y pega esto en el **SQL Editor** de Supabase para verificar que los datos existen y ver qué columnas usar. Reemplaza el ID por el de un lead que tengas en tu tabla `follow_ups`.

```sql
SELECT 
  id, 
  notes, 
  due_date, 
  completed_at, 
  status, 
  lead_id 
FROM crm.follow_ups 
WHERE lead_id = 'PON_AQUI_UN_ID_DE_LEAD_REAL';
```

### 2. Corrección en `app/crm/leads/actions.ts`

Vamos a cambiar el orden para usar `due_date` (que sí existe y llenamos con la fecha actual) en lugar de `created_at`.

```typescript
// --- ACCIÓN: Obtener Historial (Logs) ---
export async function getLeadLogs(leadId: string) {
  const supabase = await createClient();
  
  const { data, error } = await supabase
    .schema('crm')
    .from('follow_ups')
    .select('*')
    .eq('lead_id', leadId)
    .order('due_date', { ascending: true }); // Cambiamos a due_date que existe

  if (error) {
    console.error("Error trayendo logs:", error);
    return [];
  }
  return data;
}
```

### 3. Corrección en `app/crm/leads/LeadManager.tsx`

Ahora actualizamos el componente para que cargue los logs correctamente al seleccionar un lead y muestre la fecha correcta.

**Actualiza la función `handleSelectLead` y la sección de renderizado del chat:**

```typescript
  // --- Función de Selección (Asegurar carga de logs) ---
  const handleSelectLead = async (lead: any) => {
    setSelectedLead(lead);
    setMode('view');
    setMessage('');
    setLogs([]); // Limpiamos logs anteriores
    
    // Cargar logs del lead seleccionado
    if (lead && lead.id) {
        const history = await getLeadLogs(lead.id);
        setLogs(history);
    }
  };

  // ... (dentro del return, en la sección del Chat) ...

                {/* HISTORIAL (CHAT) - Visible en modo View */}
                {mode === 'view' && selectedLead?.id && (
                    <div className="space-y-2 py-2">
                        <h4 className="text-xs font-bold text-gray-500 uppercase px-1">Historial de Seguimiento</h4>
                        
                        {logs.length === 0 && (
                            <p className="text-gray-400 text-sm text-center py-4 bg-gray-50 rounded">Sin actividad reciente.</p>
                        )}
                        
                        {logs.map((log: any) => (
                            <div key={log.id} className="bg-gray-100 p-3 rounded-lg max-w-[85%] relative shadow-sm">
                                <p className="text-sm text-gray-800 pr-10">{log.notes}</p>
                                
                                {/* Usamos completed_at o due_date ya que created_at no existe */}
                                <span className="text-xs text-gray-400 block text-right mt-1">
                                    {new Date(log.completed_at || log.due_date).toLocaleString()}
                                </span>
                                
                                {/* Badge de estado pequeño */}
                                {log.status === 'completed' && (
                                    <span className="absolute top-2 right-2 text-[10px] bg-green-100 text-green-700 px-1 rounded">Hecho</span>
                                )}
                            </div>
                        ))}
                        <div ref={chatEndRef} />
                    </div>
                )}
```

**Resumen del fallo:**
El sistema intentaba ordenar por `created_at` (que no existe en tu tabla) y luego intentar mostrar `log.created_at`. Al cambiar a `due_date` (que usamos para guardar el momento del log), todo debería funcionar.

¡Perfecto! Vamos a agregar la funcionalidad de **Check-in de Leads (Invitados)** en el módulo del Counter.

Como decidimos que el check-in de leads es independiente y usa la tabla `ops.guest_passes`, crearemos un componente simple para validar el código del pase.

### Paso 1: Crear la Acción de Check-in

Agrega esta función al archivo `app/counter/actions.ts`.

**Archivo:** `app/counter/actions.ts`

```typescript
// ... (tus imports y otras funciones existentes)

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
```

### Paso 2: Componente de Check-in

Crea un archivo nuevo para manejar esta interfaz.

**Archivo:** `app/counter/GuestPassCheck.tsx`

```typescript
'use client';

import { useState } from 'react';
import { validateGuestPass } from './actions';

export default function GuestPassCheck() {
  const [result, setResult] = useState<any>(null);

  const handleSubmit = async (formData: FormData) => {
    setResult(null);
    const res = await validateGuestPass(formData);
    setResult(res);
  };

  return (
    <div className="bg-purple-50 p-6 rounded-lg border border-purple-200 mt-6">
      <h3 className="font-bold text-purple-900 mb-3 text-lg">Check-in Invitados (Pases)</h3>
      
      <form action={handleSubmit} className="flex gap-2">
        <input 
          name="pass_code" 
          placeholder="Ingrese Código de Pase (Ej: A1B2C3)" 
          className="flex-1 border p-2 rounded uppercase font-mono tracking-wider" 
          required 
        />
        <button className="bg-purple-600 text-white px-6 py-2 rounded font-semibold hover:bg-purple-700">
          Validar
        </button>
      </form>

      {/* Resultado de la validación */}
      {result && (
        <div className={`mt-4 p-3 rounded text-sm flex flex-col gap-1 ${
            result.success ? 'bg-green-100 text-green-800 border border-green-200' : 'bg-red-100 text-red-800 border border-red-200'
        }`}>
          <p className="font-bold text-base">{result.success ? '✅ ACCESO PERMITIDO' : '🚫 ACCESO DENEGADO'}</p>
          <p>{result.message || result.error}</p>
          
          {result.pass && (
            <div className="mt-2 pt-2 border-t border-opacity-30 text-xs opacity-80">
                <p>Invitado: {result.pass.guest_name}</p>
                <p>DNI: {result.pass.guest_dni}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
```

### Paso 3: Integrar en el Counter

Ahora, vamos a poner este componente en el panel del Counter. Abriremos `CounterSearch.tsx` y lo agregaremos al final.

**Archivo:** `app/counter/CounterSearch.tsx`

Importa el componente al inicio:

```typescript
import GuestPassCheck from './GuestPassCheck';
```

Y agrégalo al final del `return`, justo antes del cierre del `div` principal:

```typescript
// ... (todo tu código anterior del return) ...

      {message && (<div className="bg-green-100 text-green-800 p-3 rounded mb-4 text-center">{message}</div>)}

      {result && (
        <div className="border-t pt-4 mt-4">
           {/* ... (casos new_prospect, active_member, etc.) ... */}
        </div>
      )}

      {/* SECCIÓN NUEVA: CHECK-IN DE INVITADOS */}
      <GuestPassCheck />

    </div> // Cierre del div principal
  );
}
```

**Resumen del Flujo:**
1.  El FC genera un pase en `/crm/leads` (ej. código `A1B2C3`).
2.  El Lead va al gimnasio.
3.  El Counter va a `/counter`.
4.  En la parte inferior verá "Check-in Invitados".
5.  Ingresa `A1B2C3` y pulsa Validar.
6.  El sistema marca el pase como usado y confirma el ingreso.

¿Te parece bien esta ubicación o prefieres que el Check-in de invitados esté en una pestaña separada dentro de `/counter`?

Entendido perfectamente. Estás describiendo un flujo más robusto y controlado para evitar errores operativos.

Aquí te confirmo lo que he entendido antes de escribir código:

### 1. Generación de Pases (Rol FC)
*   **Validación:** Antes de generar un nuevo pase, el sistema verificará si el lead ya tiene un pase con estado `valid` (activo). Si existe uno activo, **no permitirá** generar otro hasta que ese se use o venza.
*   **Registro Automático:** Al generar el pase exitosamente, el sistema insertará automáticamente un comentario en `crm.follow_ups` (Log): *"Pase Nro [XXXX] generado activo"*.
*   **Notificación:** Esto permite al FC ver en el historial que se generó el pase.

### 2. Check-in de Leads (Rol Counter) - Proceso en 2 Tiempos
*   **Tiempo 1 (Consulta):** El Counter ingresa el código.
    *   El sistema busca el pase y muestra los datos del Lead (Nombre, DNI, estado del pase).
    *   **NO marca el ingreso aún.** Solo es una vista previa.
    *   Habilita un botón de "Confirmar Ingreso".
*   **Tiempo 2 (Confirmación):** El Counter presiona "Confirmar".
    *   El sistema actualiza el estado del pase a `used`.
    *   **Registro Automático:** Inserta un comentario en `crm.follow_ups` (Log): *"Ingreso a gimnasio con Pase Nro [XXXX]"*.
    *   El FC ve esto en su historial y sabe que el lead ya visitó la sede.

### 3. Restricciones
*   Un lead puede tener muchos pases a lo largo del tiempo, pero **solo uno activo (`valid`) a la vez**.
*   Si el lead se convierte en miembro, la lógica de pases deja de aplicar.

¿Es correcta esta interpretación? Si es un **SÍ**, procedo a actualizar el código.

Perfecto. Vamos a implementar el código para cumplir con esta operatividad. Dividiremos el trabajo en tres partes: Generación Inteligente, Validación en 2 tiempos y Registro de Logs.

### Paso 1: Actualizar Generación de Pases (`app/crm/leads/actions.ts`)

Modificaremos la función `generateGuestPass` para validar si existe un pase activo y registrar el log automático.

**Archivo:** `app/crm/leads/actions.ts`

Busca la función `generateGuestPass` y reemplázala por esta versión completa:

```typescript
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
```

---

### Paso 2: Acciones para Check-in en 2 Tiempos (`app/counter/actions.ts`)

Ahora vamos a crear dos acciones separadas: una para ver el detalle (preview) y otra para confirmar el ingreso (update + log).

**Archivo:** `app/counter/actions.ts` (Agrega estas dos funciones)

```typescript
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
```

---

### Paso 3: Interfaz de Usuario en 2 Tiempos (`app/counter/GuestPassCheck.tsx`)

Reemplaza el componente anterior por este nuevo que maneja la lógica de Previsualizar -> Confirmar.

**Archivo:** `app/counter/GuestPassCheck.tsx`

```typescript
'use client';

import { useState } from 'react';
import { previewGuestPass, confirmLeadCheckIn } from './actions';

export default function GuestPassCheck() {
  const [step, setStep] = useState<'search' | 'preview' | 'done'>('search');
  const [previewData, setPreviewData] = useState<any>(null);
  const [message, setMessage] = useState<{type: 'error' | 'success', text: string} | null>(null);

  // Fase 1: Consultar
  const handleSearch = async (formData: FormData) => {
    setMessage(null);
    const code = formData.get('pass_code') as string;
    const res = await previewGuestPass(code);

    if (res.error) {
      setMessage({ type: 'error', text: res.error });
      setStep('search');
      // Si ya fue usado, mostramos datos igual quizás
      if(res.pass) setPreviewData(res.pass);
    } else {
      setPreviewData(res);
      setStep('preview');
    }
  };

  // Fase 2: Confirmar
  const handleConfirm = async () => {
    if (!previewData?.pass || !previewData?.leadInfo) return;
    
    setMessage(null);
    const res = await confirmLeadCheckIn(previewData.pass.id, previewData.leadInfo.id);

    if (res.success) {
      setMessage({ type: 'success', text: '¡Ingreso registrado exitosamente!' });
      setStep('done');
      // Resetear después de 3 seg
      setTimeout(() => {
        setStep('search');
        setPreviewData(null);
        setMessage(null);
      }, 3000);
    } else {
      setMessage({ type: 'error', text: res.error || 'Error al confirmar' });
    }
  };

  const handleCancel = () => {
    setStep('search');
    setPreviewData(null);
    setMessage(null);
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow border border-gray-200 mt-6">
      <h3 className="font-bold text-gray-800 mb-4 text-lg border-b pb-2">Check-in Invitados (Pases)</h3>
      
      {/* Estado Inicial: Buscador */}
      {step === 'search' && (
        <form action={handleSearch} className="space-y-3">
          <div className="flex gap-2">
            <input 
              name="pass_code" 
              placeholder="Ingrese Código Pase" 
              className="flex-1 border p-2 rounded uppercase font-mono tracking-wider focus:ring-2 focus:ring-purple-500 outline-none" 
              required 
            />
            <button className="bg-purple-600 text-white px-6 py-2 rounded font-semibold hover:bg-purple-700">
              Buscar
            </button>
          </div>
          {message && (
            <p className={`text-sm p-2 rounded ${message.type === 'error' ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
              {message.text}
            </p>
          )}
        </form>
      )}

      {/* Estado Preview: Datos y Confirmación */}
      {step === 'preview' && previewData && (
        <div className="space-y-4">
          <div className="bg-blue-50 border border-blue-200 p-4 rounded">
            <h4 className="font-bold text-blue-800 mb-2">Datos del Invitado</h4>
            <div className="grid grid-cols-2 gap-2 text-sm">
              <div><span className="font-semibold">Nombre:</span> {previewData.pass.guest_name}</div>
              <div><span className="font-semibold">DNI:</span> {previewData.pass.guest_dni}</div>
              <div><span className="font-semibold">Pase:</span> {previewData.pass.pass_code}</div>
              <div><span className="font-semibold">Estado:</span> 
                 <span className="bg-green-200 text-green-800 px-2 py-0.5 rounded text-xs ml-1">Válido</span>
              </div>
            </div>
            
            {previewData.leadInfo && (
              <div className="mt-3 pt-3 border-t border-blue-200">
                <p className="text-xs text-blue-600"><strong>Teléfono:</strong> {previewData.leadInfo.phone || 'N/A'}</p>
                <p className="text-xs text-blue-600"><strong>Notas FC:</strong> {previewData.leadInfo.notes || 'Sin notas'}</p>
              </div>
            )}
          </div>

          <div className="flex gap-3">
            <button 
              onClick={handleConfirm}
              className="flex-1 bg-green-600 text-white py-2 rounded font-bold hover:bg-green-700"
            >
              ✅ Confirmar Ingreso
            </button>
            <button 
              onClick={handleCancel}
              className="flex-1 bg-gray-300 text-gray-700 py-2 rounded font-bold hover:bg-gray-400"
            >
              Cancelar
            </button>
          </div>
        </div>
      )}

      {/* Estado Final: Éxito */}
      {step === 'done' && (
        <div className="text-center p-6 bg-green-100 rounded border border-green-200">
          <h4 className="text-xl font-bold text-green-700 mb-2">Acceso Autorizado</h4>
          <p className="text-green-600">{previewData?.pass?.guest_name} ingresó correctamente.</p>
          <p className="text-sm text-gray-500 mt-2">Notificación enviada al FC.</p>
        </div>
      )}
    </div>
  );
}
```

Con esto:
1.  El FC no podrá generar pases duplicados.
2.  El Counter verá los detalles antes de confirmar.
3.  El historial del Lead reflejará automáticamente la generación del pase y su uso posterior.

El error ocurre porque olvidamos importar la función `getUserContext` en el archivo de acciones del Counter.

Añade esta línea al principio del archivo:

**Archivo:** `app/counter/actions.ts`

```typescript
import { getUserContext } from '@/app/actions'; // <--- Agrega esta línea
```

Asegúrate de que tus importaciones al inicio del archivo queden así:

```typescript
'use server';

import { createClient } from '@/utils/supabase/server';
import { cookies } from 'next/headers';
import { ValidationResult } from '@/app/types';
import { getUserContext } from '@/app/actions'; // Importación añadida

// ... resto de las funciones
```

¡Excelente trabajo! Ya tenemos el ciclo de vida del "Prospecto" muy avanzado. Hemos cubierto la captura, la asignación, la gestión diaria (logs) y la primera visita (pases).

Para cerrar el ciclo completo del storytelling de "Carlos", el siguiente paso lógico es la **Conversión a Miembro (Cierre de Venta)**.

Actualmente, el FC tiene el lead, lo llama, lo visita, pero le falta el botón para "Cerrar la venta" y convertirlo en miembro activo.

### Propuesta: Módulo de Ventas (Cierre Rápido)

Vamos a añadir la funcionalidad en `LeadManager.tsx` para que el FC pueda:
1.  Ver un botón "Cerrar Venta" (solo si el lead no está convertido).
2.  Seleccionar un Plan (de la tabla `sales.plans`).
3.  Registrar el contrato y cambiar el estado del Lead a "Convertido".

Aquí tienes el plan de acción:

---

### Paso 1: Acciones de Ventas (`app/crm/leads/actions.ts`)

Agrega estas dos funciones: una para traer los planes disponibles y otra para ejecutar la venta.

```typescript
// --- ACCIÓN: Obtener Planes de Membresía ---
export async function getAvailablePlans() {
  const supabase = await createClient();
  
  const { data, error } = await supabase
    .schema('sales')
    .from('plans')
    .select('*')
    .eq('is_active', true)
    .order('price', { ascending: true });

  if (error) {
    console.error("Error trayendo planes:", error);
    return [];
  }
  return data;
}

// --- ACCIÓN: Cerrar Venta (Convertir Lead + Crear Contrato) ---
export async function closeSale(formData: FormData) {
  const supabase = await createClient();
  const context = await getUserContext();

  const leadId = formData.get('lead_id') as string;
  const planId = formData.get('plan_id') as string;
  const startDateString = formData.get('start_date') as string;

  if (!leadId || !planId) {
    return { error: "Faltan datos para la venta." };
  }

  // 1. Obtener datos del Lead
  const { data: lead, error: leadError } = await supabase
    .schema('crm')
    .from('leads')
    .select('*')
    .eq('id', leadId)
    .single();

  if (leadError || !lead) return { error: "Lead no encontrado" };

  // 2. Obtener detalles del Plan
  const { data: plan, error: planError } = await supabase
    .schema('sales')
    .from('plans')
    .select('*')
    .eq('id', planId)
    .single();

  if (planError || !plan) return { error: "Plan no encontrado" };

  // 3. Calcular fechas
  const startDate = new Date(startDateString || new Date());
  const endDate = new Date(startDate);
  endDate.setDate(endDate.getDate() + plan.duration_days);

  // 4. Crear Miembro en members.members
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
      status: 'active', // Activo inmediatamente
      local_id: Number(localId || 1)
    })
    .select('id')
    .single();

  if (memberError) return { error: "Error creando miembro: " + memberError.message };

  // 5. Crear Contrato en sales.contracts
  const { error: contractError } = await supabase
    .schema('sales')
    .from('contracts')
    .insert({
      member_id: newMember.id,
      plan_id: plan.id,
      local_id: Number(localId),
      start_date: startDate.toISOString().split('T')[0],
      end_date: endDate.toISOString().split('T')[0],
      status: 'active',
      total_amount: plan.price, // Precio actual del plan
      created_by: context?.id, // ID auth
      // Opcional: snapshot del plan en json si es necesario
    });

  if (contractError) {
    // Rollback simple: marcamos miembro inactivo si el contrato falla
    await supabase.schema('members').from('members').update({ status: 'inactive' }).eq('id', newMember.id);
    return { error: "Error creando contrato: " + contractError.message };
  }

  // 6. Actualizar Lead a 'converted'
  await supabase
    .schema('crm')
    .from('leads')
    .update({ status: 'converted' })
    .eq('id', leadId);

  // 7. Log de conversión
  await supabase
    .schema('crm')
    .from('follow_ups')
    .insert({
      lead_id: leadId,
      notes: `¡VENTA REALIZADA! Plan: ${plan.name}. Miembro ID: ${newMember.id}`,
      task_type: 'venta',
      status: 'completed',
      assigned_to: context?.profileId,
      due_date: new Date().toISOString(),
      completed_at: new Date().toISOString()
    });

  revalidatePath('/crm/leads');
  revalidatePath('/members');
  
  return { success: true, memberName: `${lead.first_name} ${lead.last_name}` };
}
```

---

### Paso 2: Interfaz de Venta en `LeadManager.tsx`

Vamos a añadir un botón "Cerrar Venta" en la parte superior que abrirá un pequeño formulario para seleccionar el plan.

Primero, asegúrate de importar las nuevas acciones y usar `useEffect` para cargar los planes.

```typescript
// Agregar imports
import { getAvailablePlans, closeSale } from './actions';

// Dentro del componente LeadManager
const [plans, setPlans] = useState<any[]>([]);
const [showSaleModal, setShowSaleModal] = useState(false);

// Cargar planes al inicio
useEffect(() => {
    async function fetchPlans() {
        const data = await getAvailablePlans();
        setPlans(data);
    }
    fetchPlans();
}, []);
```

Luego, añade el botón en el encabezado (junto a "Editar" y "Generar Pase"):

```typescript
{/* Dentro del div de acciones del encabezado */}
{mode === 'view' && selectedLead?.status !== 'converted' && (
    <>
        <button onClick={() => setMode('edit')} className="text-sm bg-blue-500 text-white px-3 py-1 rounded">Editar</button>
        <button onClick={handleGeneratePass} className="text-sm bg-purple-600 text-white px-3 py-1 rounded">Generar Pase</button>
        
        {/* BOTÓN NUEVO */}
        <button 
            onClick={() => setShowSaleModal(true)} 
            className="text-sm bg-green-600 text-white px-3 py-1 rounded font-bold hover:bg-green-700"
        >
            💰 Cerrar Venta
        </button>
    </>
)}
```

Finalmente, añade el Modal/Dialog de venta al final del componente (antes del cierre del return principal):

```typescript
      {/* MODAL DE VENTA */}
      {showSaleModal && selectedLead && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-md">
            <h3 className="text-lg font-bold mb-4">Registrar Venta - {selectedLead.first_name}</h3>
            
            <form action={closeSale} onSubmit={() => setShowSaleModal(false)} className="space-y-4">
              <input type="hidden" name="lead_id" value={selectedLead.id} />
              
              <div>
                <label className="block text-sm font-medium text-gray-700">Plan a Contratar</label>
                <select name="plan_id" className="mt-1 block w-full border p-2 rounded" required>
                  <option value="">Seleccione...</option>
                  {plans.map(p => (
                    <option key={p.id} value={p.id}>
                      {p.name} - S/. {p.price}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">Fecha Inicio</label>
                <input 
                    type="date" 
                    name="start_date" 
                    defaultValue={new Date().toISOString().split('T')[0]}
                    className="mt-1 block w-full border p-2 rounded" 
                  />
              </div>

              <div className="bg-gray-50 p-3 rounded text-sm text-gray-600">
                <p>Al guardar, se creará el Miembro y el Contrato activo.</p>
              </div>

              <div className="flex gap-2">
                <button 
                  type="button" 
                  onClick={() => setShowSaleModal(false)}
                  className="flex-1 py-2 border rounded hover:bg-gray-50"
                >
                  Cancelar
                </button>
                <button 
                  type="submit"
                  className="flex-1 py-2 bg-green-600 text-white rounded hover:bg-green-700 font-semibold"
                >
                  Confirmar Venta
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
```

**Resumen de lo logrado:**
1.  Cerramos el ciclo comercial: Prospección -> Seguimiento -> Visita -> **Venta**.
2.  El FC ahora tiene herramientas completas en una sola pantalla.
3.  El sistema actualiza automáticamente el estado a "Convertido", por lo que ya no dejará generar pases ni editarlo, solo verlo.

¿Te parece bien este enfoque para la venta?

Entendido. Vamos a mejorar el proceso de conversión para que respete la estructura completa de `members.members` y prepararemos la lógica para la gestión del Miembro (logs y edición de datos adicionales).

Como los leads generalmente no tienen todos los datos (dirección, emergencia, etc.), lo ideal es:
1.  **Conversión:** Migrar los datos básicos del Lead al Miembro.
2.  **Post-Venta:** Redirigir al FC a la ficha del Miembro para completar los datos faltantes (Ubigeo, Emergencia, etc.) y ver el historial de logs.

### Paso 1: Actualizar Acciones (`app/crm/leads/actions.ts`)

Vamos a mejorar `closeSale` para insertar en `members.members` correctamente y crear las acciones para gestionar al miembro (Logs y Actualización).

```typescript
// ... imports existentes

// --- ACCIÓN: Cerrar Venta (Versión Mejorada) ---
export async function closeSale(formData: FormData) {
  const supabase = await createClient();
  const context = await getUserContext();

  const leadId = formData.get('lead_id') as string;
  const planId = formData.get('plan_id') as string;
  const startDateString = formData.get('start_date') as string;

  // 1. Obtener Lead
  const { data: lead } = await supabase.schema('crm').from('leads').select('*').eq('id', leadId).single();
  if (!lead) return { error: "Lead no encontrado" };

  // 2. Obtener Plan
  const { data: plan } = await supabase.schema('sales').from('plans').select('*').eq('id', planId).single();
  if (!plan) return { error: "Plan no encontrado" };

  // 3. Fechas
  const startDate = new Date(startDateString || new Date());
  const endDate = new Date(startDate);
  endDate.setDate(endDate.getDate() + plan.duration_days);
  const localId = (await cookies()).get('current_local_id')?.value;

  // 4. Crear Miembro (Mapeando campos de Lead a Member)
  const { data: newMember, error: memberError } = await supabase
    .schema('members')
    .from('members')
    .insert({
      // Campos basicos del Lead
      first_name: lead.first_name,
      last_name: lead.last_name,
      dni: lead.dni,
      email: lead.email,
      phone_1: lead.phone,
      lead_id: lead.id,
      local_id: Number(localId || 1),
      status: 'active',
      // Campos adicionales (valores iniciales)
      nationality: 'PERUANA', // Default
      gender: 'male', // Default o pedir en formulario
      user_id: null, // explícitamente null hasta que se invite
      // photo_url, address, district, emergency... quedan null por defecto
    })
    .select('id')
    .single();

  if (memberError) return { error: "Error creando miembro: " + memberError.message };

  // 5. Crear Contrato
  const { error: contractError } = await supabase
    .schema('sales')
    .from('contracts')
    .insert({
      member_id: newMember.id,
      plan_id: plan.id,
      local_id: Number(localId),
      start_date: startDate.toISOString().split('T')[0],
      end_date: endDate.toISOString().split('T')[0],
      status: 'active',
      total_amount: plan.price,
      created_by: context?.id,
    });

  if (contractError) {
    // Rollback
    await supabase.schema('members').from('members').delete().eq('id', newMember.id);
    return { error: "Error creando contrato: " + contractError.message };
  }

  // 6. Actualizar Lead
  await supabase.schema('crm').from('leads').update({ status: 'converted' }).eq('id', leadId);

  // 7. Log en Lead (Despedida)
  await supabase.schema('crm').from('follow_ups').insert({
    lead_id: leadId, notes: `Convertido a Miembro. Plan: ${plan.name}.`, task_type: 'venta', status: 'completed',
    assigned_to: context?.profileId, due_date: new Date().toISOString(), completed_at: new Date().toISOString()
  });

  // 8. Log en Member (Bienvenida)
  await supabase.schema('members').from('logs').insert({
    member_id: newMember.id,
    created_by: context?.id, // auth user id
    log_type: 'register',
    content: `Registro inicial. Venta de plan ${plan.name}.`
  });

  revalidatePath('/crm/leads');
  revalidatePath('/members');
  
  // Retornamos ID del miembro para redireccionar
  return { success: true, memberId: newMember.id };
}

// --- ACCIONES NUEVAS PARA GESTIÓN DE MIEMBROS ---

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
```

### Paso 2: Interfaz de Gestión de Miembro (`app/components/MemberProfile.tsx`)

Este componente servirá tanto para el FC (post-venta) como para el Counter, para ver y editar los datos completos del miembro.

```typescript
'use client';

import { useState, useEffect } from 'react';
import { getMemberDetails, updateMemberProfile, getMemberLogs, addMemberLog } from '@/app/crm/leads/actions';

export default function MemberProfile({ memberId }: { memberId: string }) {
  const [member, setMember] = useState<any>(null);
  const [logs, setLogs] = useState<any[]>([]);
  const [mode, setMode] = useState<'view' | 'edit'>('view');

  useEffect(() => {
    loadData();
  }, [memberId]);

  const loadData = async () => {
    const data = await getMemberDetails(memberId);
    setMember(data);
    const history = await getMemberLogs(memberId);
    setLogs(history);
  };

  const handleSave = async (formData: FormData) => {
    const res = await updateMemberProfile(formData);
    if (res.success) {
      alert("Datos actualizados");
      setMode('view');
      loadData();
    } else {
      alert(res.error);
    }
  };

  const handleAddLog = async (formData: FormData) => {
    const res = await addMemberLog(formData);
    if(res.success) {
        loadData();
        const form = document.getElementById('log-form') as HTMLFormElement;
        if(form) form.reset();
    }
  };

  if (!member) return <div className="p-4 text-gray-500">Cargando miembro...</div>;

  return (
    <div className="space-y-6">
      {/* Encabezado */}
      <div className="flex justify-between items-center border-b pb-4">
        <div>
          <h2 className="text-xl font-bold text-gray-800">{member.first_name} {member.last_name}</h2>
          <p className="text-sm text-gray-500">DNI: {member.dni} | Código: {member.member_code}</p>
        </div>
        <button 
          onClick={() => setMode(mode === 'view' ? 'edit' : 'view')}
          className={`px-4 py-1 rounded text-sm font-medium ${mode === 'view' ? 'bg-blue-600 text-white' : 'bg-gray-300 text-gray-800'}`}
        >
          {mode === 'view' ? 'Editar Perfil' : 'Cancelar Edición'}
        </button>
      </div>

      {/* Formulario de Datos */}
      <form action={handleSave} className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-gray-50 p-4 rounded-lg">
        <input type="hidden" name="id" value={member.id} />
        
        {/* Columna 1: Datos Básicos */}
        <div className="space-y-3">
            <h3 className="font-semibold text-gray-700 text-sm">Personales</h3>
            <div>
                <label className="text-xs text-gray-500">Teléfono 1</label>
                <input name="phone_1" defaultValue={member.phone_1} readOnly={mode === 'view'} className="input-style" />
            </div>
            <div>
                <label className="text-xs text-gray-500">Teléfono 2</label>
                <input name="phone_2" defaultValue={member.phone_2} readOnly={mode === 'view'} className="input-style" />
            </div>
            <div>
                <label className="text-xs text-gray-500">Email</label>
                <input name="email" defaultValue={member.email} readOnly={mode === 'view'} className="input-style" />
            </div>
            <div>
                <label className="text-xs text-gray-500">Fec. Nacimiento</label>
                <input name="date_of_birth" type="date" defaultValue={member.date_of_birth} readOnly={mode === 'view'} className="input-style" />
            </div>
        </div>

        {/* Columna 2: Ubigeo */}
        <div className="space-y-3">
            <h3 className="font-semibold text-gray-700 text-sm">Ubicación</h3>
            <div>
                <label className="text-xs text-gray-500">Dirección</label>
                <input name="address" defaultValue={member.address} readOnly={mode === 'view'} className="input-style" />
            </div>
            <div>
                <label className="text-xs text-gray-500">Distrito</label>
                <input name="district" defaultValue={member.district} readOnly={mode === 'view'} className="input-style" />
            </div>
             {/* Agregar Provincia/Dep si están en la tabla o usar metadata */}
        </div>

        {/* Columna 3: Emergencia */}
        <div className="space-y-3">
            <h3 className="font-semibold text-gray-700 text-sm">Emergencia</h3>
            <div>
                <label className="text-xs text-gray-500">Contacto</label>
                <input name="emergency_contact_name" defaultValue={member.emergency_contact_name} readOnly={mode === 'view'} className="input-style" />
            </div>
            <div>
                <label className="text-xs text-gray-500">Teléfono Emergencia</label>
                <input name="emergency_contact_phone" defaultValue={member.emergency_contact_phone} readOnly={mode === 'view'} className="input-style" />
            </div>
        </div>

        {mode === 'edit' && (
            <div className="md:col-span-3 text-right">
                <button type="submit" className="bg-green-600 text-white px-6 py-2 rounded shadow hover:bg-green-700">
                    Guardar Cambios
                </button>
            </div>
        )}
      </form>
      
      {/* Estilos rápidos para inputs (puedes moverlo a Tailwind global) */}
      <style jsx>{`
        .input-style { width: 100%; border: 1px solid #e5e7eb; padding: 0.5rem; border-radius: 0.375rem; background: white; }
        .input-style:read-only { background-color: #f9fafb; color: #6b7280; }
      `}</style>

      {/* Sección de Logs */}
      <div className="bg-white border rounded-lg p-4">
        <h3 className="font-bold mb-3 text-gray-700">Historial del Miembro</h3>
        
        <div className="space-y-2 mb-4 max-h-48 overflow-y-auto">
            {logs.map(log => (
                <div key={log.id} className="border-l-2 border-green-400 pl-3 py-1 bg-gray-50 rounded-r text-sm">
                    <p>{log.content}</p>
                    <span className="text-xs text-gray-400">{new Date(log.created_at).toLocaleString()} - {log.log_type}</span>
                </div>
            ))}
        </div>

        <form id="log-form" action={handleAddLog} className="flex gap-2">
            <input type="hidden" name="member_id" value={member.id} />
            <input name="content" placeholder="Agregar nota sobre el miembro..." className="flex-1 border p-2 rounded text-sm" required />
            <button className="bg-gray-800 text-white px-4 rounded text-sm">Guardar</button>
        </form>
      </div>
    </div>
  );
}
```

### Paso 3: Integración en `LeadManager.tsx`

Modificaremos la respuesta del `closeSale` para que, tras el éxito, cargue el componente `MemberProfile` en lugar de quedarse en el formulario del Lead.

Dentro de `LeadManager.tsx`:

1.  Importa `MemberProfile`.
2.  Crea un estado `viewingMemberId`.
3.  Modifica `closeSale` (onSubmit) para que si la respuesta es `success`, setee `viewingMemberId(res.memberId)`.

**En el return de `LeadManager.tsx`:**

```typescript
// ... dentro de LeadManager
const [viewingMemberId, setViewingMemberId] = useState<string | null>(null);

// ... dentro del handleSave (closeSale)
const handleSaleSubmit = async (formData: FormData) => {
    const res = await closeSale(formData);
    if (res.success && res.memberId) {
        alert("¡Venta realizada!");
        setShowSaleModal(false);
        setViewingMemberId(res.memberId); // Cambiamos a vista de miembro
        // Opcional: Recargar leads para que desaparezca de la lista de pendientes
        loadLeads(); 
    } else {
        alert(res.error);
    }
};

// ... En el render del cuerpo principal
{ viewingMemberId ? (
    <div className="col-span-2">
        <button onClick={() => setViewingMemberId(null)} className="mb-4 text-blue-600 hover:underline text-sm">
            ← Volver a la lista de Leads
        </button>
        <MemberProfile memberId={viewingMemberId} />
    </div>
) : (
    // ... Aquí va el formulario y chat del Lead (código actual)
)}
```

¿Te parece bien esta transición automática a la ficha de Miembro después de la venta?

Aquí tienes el archivo `app/crm/leads/LeadManager.tsx` completo. He integrado la lógica para que al realizar una venta exitosa, el sistema cambie automáticamente a la vista de **Miembro**, donde podrás completar sus datos y ver su historial.

Asegúrate de haber creado el componente `app/components/MemberProfile.tsx` (te lo proporcioné en el mensaje anterior) para que la importación funcione correctamente.

**Archivo:** `app/crm/leads/LeadManager.tsx`

```typescript
'use client';

import { useState, useEffect, useRef } from 'react';
import { 
  getMyAssignedLeads, 
  searchLeads, 
  validateDniForFC, 
  createLeadByFC, 
  updateLeadInfo, 
  generateGuestPass,
  addFollowUp,
  getLeadLogs,
  getAvailablePlans,
  closeSale
} from './actions';
import MemberProfile from '@/app/components/MemberProfile'; // Asegúrate de crear este archivo

export default function LeadManager() {
  // --- Estados Principales ---
  const [leads, setLeads] = useState<any[]>([]);
  const [selectedLead, setSelectedLead] = useState<any | null>(null);
  const [logs, setLogs] = useState<any[]>([]);
  const [searchType, setSearchType] = useState<'dni' | 'name'>('dni');
  const [searchQuery, setSearchQuery] = useState('');
  const [mode, setMode] = useState<'view' | 'edit' | 'new'>('view');
  
  // Estados para Venta y Miembro
  const [plans, setPlans] = useState<any[]>([]);
  const [showSaleModal, setShowSaleModal] = useState(false);
  const [viewingMemberId, setViewingMemberId] = useState<string | null>(null);

  // Estados para nuevo lead
  const [newDni, setNewDni] = useState('');
  const [validationStatus, setValidationStatus] = useState<'idle' | 'checking' | 'found_member' | 'found_lead' | 'available'>('idle');
  const [message, setMessage] = useState('');

  // Ref para auto-scroll del chat
  const chatEndRef = useRef<HTMLDivElement>(null);

  // --- Efectos ---
  useEffect(() => {
    loadLeads();
    loadPlans(); // Cargar planes para el modal de venta
  }, []);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [logs]);

  // --- Funciones de Datos ---
  const loadLeads = async () => {
    const data = await getMyAssignedLeads();
    setLeads(data);
  };

  const loadPlans = async () => {
    const data = await getAvailablePlans();
    setPlans(data);
  };

  const loadLogs = async (leadId: string) => {
    const data = await getLeadLogs(leadId);
    setLogs(data);
  };

  const handleSearch = async () => {
    if (!searchQuery) return loadLeads();
    const data = await searchLeads(searchQuery, searchType);
    setLeads(data);
  };

  // --- Lógica de Selección y Creación ---
  const handleSelectLead = async (lead: any) => {
    setSelectedLead(lead);
    setMode('view');
    setMessage('');
    setLogs([]);
    if (lead && lead.id) {
        const history = await getLeadLogs(lead.id);
        setLogs(history);
    }
  };

  const handleCheckDni = async () => {
    if (!newDni) return;
    setValidationStatus('checking');
    const res = await validateDniForFC(newDni);
    
    if (res.status === 'is_member') {
      setValidationStatus('found_member');
      setMessage(`Ya es miembro: ${res.data.first_name}. No se puede crear.`);
    } else if (res.status === 'is_lead') {
      setValidationStatus('found_lead');
      setMessage('Ya existe. Cargando datos...');
      setSelectedLead(res.data);
      if(res.data.id) await loadLogs(res.data.id);
      setMode('edit');
      setValidationStatus('idle');
    } else {
      setValidationStatus('available');
      setMessage('DNI disponible. Complete los datos.');
      setSelectedLead({ dni: newDni, first_name: '', last_name: '', phone: '', email: '', notes: '' });
    }
  };

  // --- Acciones ---
  const handleSave = async (formData: FormData) => {
    setMessage('');
    let res;
    if (mode === 'new') {
      res = await createLeadByFC(formData);
      if (res.success) {
        setMessage('Prospecto creado.');
        loadLeads();
        setMode('view');
      } else setMessage(res.error || 'Error');
    } else if (mode === 'edit') {
      res = await updateLeadInfo(formData);
      if (res.success) {
        setMessage('Actualizado.');
        loadLeads();
      } else setMessage(res.error || 'Error');
    }
  };

  const handleGeneratePass = async () => {
    if (!selectedLead) return;
    const res = await generateGuestPass(selectedLead.id);
    if (res.success) {
      alert(`PASE GENERADO: ${res.passCode}`);
      // Recargamos logs para ver el registro automático
      await loadLogs(selectedLead.id);
    } else {
      alert(res.error);
    }
  };

  const handleAddNote = async (formData: FormData) => {
    const currentLeadId = formData.get('lead_id') as string;
    const res = await addFollowUp(formData);
    if (res.success) {
        await loadLogs(currentLeadId);
        const form = document.getElementById('chat-form') as HTMLFormElement;
        if(form) form.reset();
    } else {
        alert(res.error);
    }
  };

  const handleSaleSubmit = async (formData: FormData) => {
    const res = await closeSale(formData);
    if (res.success && res.memberId) {
        alert("¡Venta realizada con éxito!");
        setShowSaleModal(false);
        setViewingMemberId(res.memberId); // Cambiamos a vista de Miembro
        loadLeads(); // Actualizar lista de leads
    } else {
        alert(res.error || "Error al procesar la venta.");
    }
  };

  // Si estamos viendo un miembro, renderizamos su perfil exclusivamente
  if (viewingMemberId) {
    return (
      <div className="bg-white rounded-lg shadow p-4">
         <button 
            onClick={() => setViewingMemberId(null)} 
            className="mb-4 text-blue-600 hover:underline text-sm font-medium"
         >
            ← Volver a Prospectos
         </button>
         <MemberProfile memberId={viewingMemberId} />
      </div>
    );
  }

  // Renderizado Principal (Lista + Detalle Lead)
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[calc(100vh-150px)]">
      
      {/* COLUMNA IZQUIERDA: LISTA */}
      <div className="lg:col-span-1 bg-white rounded-lg shadow flex flex-col overflow-hidden">
        <div className="p-4 border-b bg-gray-50 space-y-2">
            <div className="flex gap-2">
                <select value={searchType} onChange={(e) => setSearchType(e.target.value as any)} className="border p-2 rounded text-xs bg-white">
                    <option value="dni">DNI</option>
                    <option value="name">Nombre</option>
                </select>
                <input type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="flex-1 border p-2 rounded text-sm" />
                <button onClick={handleSearch} className="bg-gray-200 px-3 rounded">🔍</button>
            </div>
            <button 
                onClick={() => { setSelectedLead(null); setMode('new'); setValidationStatus('idle'); setMessage(''); setLogs([]); }}
                className="w-full bg-green-600 text-white py-2 rounded text-sm font-semibold"
            >
                + Nuevo Prospecto
            </button>
        </div>

        <div className="flex-1 overflow-y-auto">
            {leads.map((lead) => (
                <div 
                    key={lead.id} 
                    onClick={() => handleSelectLead(lead)}
                    className={`p-3 border-b cursor-pointer hover:bg-blue-50 ${selectedLead?.id === lead.id ? 'bg-blue-100 border-l-4 border-blue-600' : ''}`}
                >
                    <p className="font-semibold text-sm">{lead.first_name} {lead.last_name}</p>
                    <p className="text-xs text-gray-500">DNI: {lead.dni}</p>
                    <span className={`text-xs ${lead.status === 'converted' ? 'text-green-600' : 'text-blue-600'}`}>
                        {lead.status}
                    </span>
                </div>
            ))}
            {leads.length === 0 && <p className="p-4 text-center text-gray-400 text-sm">No hay leads asignados.</p>}
        </div>
      </div>

      {/* COLUMNA DERECHA: DETALLE + CHAT */}
      <div className="lg:col-span-2 bg-white rounded-lg shadow flex flex-col overflow-hidden">
        
        {!selectedLead && mode !== 'new' ? (
            <div className="flex-1 flex items-center justify-center text-gray-400">
                Seleccione un prospecto o cree uno nuevo.
            </div>
        ) : (
            <>
                {/* ENCABEZADO DETALLE */}
                <div className="p-4 border-b bg-gray-50 flex justify-between items-center">
                    <div>
                        <h3 className="font-bold text-lg">
                            {mode === 'new' ? '📝 Nuevo Prospecto' : `${selectedLead?.first_name} ${selectedLead?.last_name}`}
                        </h3>
                        <span className="text-xs text-gray-500">{selectedLead?.dni || 'Validando...'}</span>
                    </div>
                    <div className="flex gap-2">
                        {mode === 'view' && selectedLead?.status !== 'converted' && (
                            <>
                            <button onClick={() => setMode('edit')} className="text-sm bg-blue-500 text-white px-3 py-1 rounded">Editar</button>
                            <button onClick={handleGeneratePass} className="text-sm bg-purple-600 text-white px-3 py-1 rounded">Generar Pase</button>
                            <button onClick={() => setShowSaleModal(true)} className="text-sm bg-green-600 text-white px-3 py-1 rounded font-bold">💰 Venta</button>
                            </>
                        )}
                        {mode === 'edit' && (
                            <button onClick={() => setMode('view')} className="text-sm bg-gray-400 text-white px-3 py-1 rounded">Cancelar</button>
                        )}
                    </div>
                </div>

                {/* CUERPO (FORMULARIO O CHAT) */}
                <div className="flex-1 overflow-y-auto p-4 space-y-4">
                    
                    {/* Sección de Validación Nuevo */}
                    {mode === 'new' && (
                        <div className="bg-yellow-50 p-3 rounded border flex gap-2">
                            <input value={newDni} onChange={(e) => setNewDni(e.target.value)} placeholder="DNI para validar" className="flex-1 border p-2 rounded" />
                            <button onClick={handleCheckDni} className="bg-orange-500 text-white px-4 rounded">Validar</button>
                        </div>
                    )}

                    {message && <div className="bg-blue-100 text-blue-800 p-2 rounded text-sm text-center">{message}</div>}

                    {/* Formulario de Datos (Aparece en Nuevo o Editar) */}
                    {(mode === 'new' || mode === 'edit') && validationStatus !== 'found_member' && (
                        <form action={handleSave} className="space-y-3 bg-gray-50 p-4 rounded border">
                            <input type="hidden" name="id" value={selectedLead?.id || ''} />
                            <div className="grid grid-cols-2 gap-3">
                                <input name="first_name" defaultValue={selectedLead?.first_name || ''} placeholder="Nombres" className="border p-2 rounded" required />
                                <input name="last_name" defaultValue={selectedLead?.last_name || ''} placeholder="Apellidos" className="border p-2 rounded" required />
                            </div>
                            <input name="phone" defaultValue={selectedLead?.phone || ''} placeholder="Teléfono" className="w-full border p-2 rounded" />
                            <input name="email" defaultValue={selectedLead?.email || ''} placeholder="Email" className="w-full border p-2 rounded" />
                            <textarea name="notes" defaultValue={selectedLead?.notes || ''} placeholder="Notas iniciales" className="w-full border p-2 rounded"></textarea>
                            <button type="submit" className="w-full bg-green-600 text-white py-2 rounded font-bold">
                                {mode === 'new' ? 'Crear Prospecto' : 'Guardar Cambios'}
                            </button>
                        </form>
                    )}

                    {/* HISTORIAL (CHAT) - Visible en modo View */}
                    {mode === 'view' && selectedLead?.id && (
                        <div className="space-y-2">
                            <h4 className="text-xs font-bold text-gray-500 uppercase">Historial de Seguimiento</h4>
                            {logs.length === 0 && <p className="text-gray-400 text-sm text-center py-4">Sin actividad reciente.</p>}
                            
                            {logs.map((log: any) => (
                                <div key={log.id} className="bg-gray-100 p-3 rounded-lg max-w-[80%]">
                                    <p className="text-sm">{log.notes}</p>
                                    <span className="text-xs text-gray-400 block text-right mt-1">
                                        {new Date(log.completed_at || log.due_date).toLocaleString()}
                                    </span>
                                </div>
                            ))}
                            <div ref={chatEndRef} />
                        </div>
                    )}
                </div>

                {/* FOOTER (INPUT DE CHAT) - Visible en modo View */}
                {mode === 'view' && selectedLead?.id && (
                    <div className="p-4 border-t bg-gray-50">
                        <form id="chat-form" action={handleAddNote} className="flex gap-2">
                            <input type="hidden" name="lead_id" value={selectedLead.id} />
                            <input name="note" placeholder="Escribe un comentario..." className="flex-1 border p-3 rounded-full bg-white text-sm" required />
                            <button type="submit" className="bg-blue-600 text-white px-6 rounded-full font-semibold">Enviar</button>
                        </form>
                    </div>
                )}
            </>
        )}
      </div>

      {/* MODAL DE VENTA */}
      {showSaleModal && selectedLead && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-md">
            <h3 className="text-lg font-bold mb-4">Registrar Venta - {selectedLead.first_name}</h3>
            
            <form action={handleSaleSubmit} className="space-y-4">
              <input type="hidden" name="lead_id" value={selectedLead.id} />
              
              <div>
                <label className="block text-sm font-medium text-gray-700">Plan a Contratar</label>
                <select name="plan_id" className="mt-1 block w-full border p-2 rounded" required>
                  <option value="">Seleccione...</option>
                  {plans.map(p => (
                    <option key={p.id} value={p.id}>
                      {p.name} - S/. {p.price}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">Fecha Inicio</label>
                <input 
                    type="date" 
                    name="start_date" 
                    defaultValue={new Date().toISOString().split('T')[0]}
                    className="mt-1 block w-full border p-2 rounded" 
                  />
              </div>

              <div className="bg-gray-50 p-3 rounded text-sm text-gray-600">
                <p>Al guardar, se creará el Miembro y el Contrato.</p>
              </div>

              <div className="flex gap-2">
                <button type="button" onClick={() => setShowSaleModal(false)} className="flex-1 py-2 border rounded hover:bg-gray-50">Cancelar</button>
                <button type="submit" className="flex-1 py-2 bg-green-600 text-white rounded hover:bg-green-700 font-semibold">Confirmar</button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
```
Claro, aquí tienes la consulta SQL exacta que está intentando ejecutar el código, y una consulta para verificar la estructura de tu tabla.

### 1. Query que usa el código

El código en `getAvailablePlans` está intentando ejecutar esto:

```sql
SELECT * 
FROM sales.plans 
WHERE is_active = true 
ORDER BY price ASC;
```

### 2. Pasos para diagnosticar en Supabase

Ejecuta estas consultas en el **SQL Editor** de Supabase para ver qué está pasando:

**A. Verificar si existen datos:**
```sql
SELECT * FROM sales.plans;
```
*Si esto devuelve vacío, necesitas insertar los planes primero.*

**B. Verificar si existe la columna `is_active`:**
```sql
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_schema = 'sales' AND table_name = 'plans';
```

### 3. Causa probable y Solución

Lo más probable es que tu tabla `plans` **no tenga la columna `is_active`**. Si esa columna no existe, Supabase devuelve un error (que capturamos como vacío en la consola) y la lista no carga.

**Solución Rápida:**

Si en el paso 2B viste que no tienes la columna `is_active`, o si simplemente quieres mostrar todos los planes sin filtrar, modifica la función `getAvailablePlans` en `app/crm/leads/actions.ts` para quitar ese filtro:

**Archivo:** `app/crm/leads/actions.ts`

```typescript
export async function getAvailablePlans() {
  const supabase = await createClient();
  
  // Quitamos .eq('is_active', true) si la columna no existe
  const { data, error } = await supabase
    .schema('sales')
    .from('plans')
    .select('*')
    .order('price', { ascending: true });

  if (error) {
    console.error("Error trayendo planes:", error);
    return [];
  }
  return data;
}
```

**Para insertar datos de prueba si no tienes ninguno:**

```sql
INSERT INTO sales.plans (name, price, duration_days, description) VALUES
('Plan Básico Mensual', 99.00, 30, 'Acceso a sala de musculación'),
('Plan VIP Mensual', 149.00, 30, 'Acceso a todas las sedes y clases'),
('Paquete 10 Sesiones', 150.00, 90, 'Válido por 90 días');
```

Prueba con el `SELECT * FROM sales.plans` primero y dime qué te devuelve.

Entendido. Gracias por verificar la estructura real de la base de datos. Ajustemos el código para que coincida con tu esquema real (`status = 'active'`).

Aquí tienes la corrección inmediata para `app/crm/leads/actions.ts`.

### Corrección en `app/crm/leads/actions.ts`

Busca la función `getAvailablePlans` y reemplázala por esta:

```typescript
// --- ACCIÓN: Obtener Planes de Membresía ---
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
```

### Notas sobre lo que mencionas (Segmentos, SKUs y Locales)

Estás adelantándote a una lógica muy importante que necesitaremos pronto:

1.  **SKU Code:** Al generar el contrato, podrías tomar el `sku_code` del plan seleccionado para registrar internamente qué producto se vendió, o generar un código de barras para el carnet.
2.  **Planes por Local:** Para la versión actual, traeremos todos los planes activos. En una siguiente iteración, añadiremos una tabla intermedia `sales.plan_locals` (o similar) para filtrar qué planes se venden en la sede actual (`local_id` de la cookie). Esto es vital para diferenciar, por ejemplo, un "Plan Verano" solo disponible en la sede playa.

Con este cambio, el dropdown en el modal de venta debería poblarse correctamente con tus planes activos. ¿Funciona ahora?

Tenemos dos problemas puntuales que resolver:

1.  **Error en `closeSale` (Venta):** El código intenta guardar un campo `user_id` que no existe en tu tabla `members.members` (según el esquema que me pasaste recién). Simplemente debemos eliminarlo.
2.  **Error en Creación de Lead:** El formulario no tiene un campo "DNI" visible para enviar ese dato al servidor, por lo que se guarda vacío.

Aquí están las correcciones:

### 1. Corrección en `app/crm/leads/actions.ts`

Busca la función `closeSale` y elimina la línea `user_id: null`.

**Código corregido:**

```typescript
// ... dentro de closeSale

  // 4. Crear Miembro (Mapeando campos de Lead a Member)
  const { data: newMember, error: memberError } = await supabase
    .schema('members')
    .from('members')
    .insert({
      // Campos basicos del Lead
      first_name: lead.first_name,
      last_name: lead.last_name,
      dni: lead.dni,
      email: lead.email,
      phone_1: lead.phone,
      lead_id: lead.id,
      local_id: Number(localId || 1),
      status: 'active',
      // Campos adicionales
      nationality: 'PERUANA', 
      gender: 'male', // O calcularlo
      // user_id: null,  <--- ELIMINAR ESTA LÍNEA (No existe en tu tabla)
    })
    .select('id')
    .single();

// ... resto del código
```

### 2. Corrección en `app/crm/leads/LeadManager.tsx`

El formulario de "Nuevo Prospecto" no estaba enviando el DNI porque no tenía el input. Vamos a agregarlo.

Busca la sección del formulario donde están los inputs de nombre y apellido, y agrega el input del DNI. Como ya validaste el DNI antes, este campo puede ser de solo lectura (o editable si prefieres, pero lo lógico es que sea el que validaste).

**Busca este bloque en `LeadManager.tsx`:**

```typescript
                    {/* Formulario de Datos (Aparece en Nuevo o Editar) */}
                    {(mode === 'new' || mode === 'edit') && validationStatus !== 'found_member' && (
                        <form action={handleSave} className="space-y-3 bg-gray-50 p-4 rounded border">
                            <input type="hidden" name="id" value={selectedLead?.id || ''} />
                            <div className="grid grid-cols-2 gap-3">
                                <input name="first_name" defaultValue={selectedLead?.first_name || ''} placeholder="Nombres" className="border p-2 rounded" required />
                                <input name="last_name" defaultValue={selectedLead?.last_name || ''} placeholder="Apellidos" className="border p-2 rounded" required />
                            </div>
                            {/* ... resto de campos ... */}
```

**Reemplázalo por este (agregando el campo DNI):**

```typescript
                    {/* Formulario de Datos (Aparece en Nuevo o Editar) */}
                    {(mode === 'new' || mode === 'edit') && validationStatus !== 'found_member' && (
                        <form action={handleSave} className="space-y-3 bg-gray-50 p-4 rounded border">
                            <input type="hidden" name="id" value={selectedLead?.id || ''} />
                            
                            {/* AGREGAMOS EL CAMPO DNI AQUÍ */}
                            <div>
                                <label className="block text-xs font-medium text-gray-600 mb-1">Documento de Identidad</label>
                                <input 
                                    name="dni" 
                                    defaultValue={selectedLead?.dni || ''} 
                                    className="w-full border p-2 rounded bg-gray-100" 
                                    required 
                                    readOnly // Opcional: si quieres que no se pueda cambiar el validado
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <input name="first_name" defaultValue={selectedLead?.first_name || ''} placeholder="Nombres" className="border p-2 rounded" required />
                                <input name="last_name" defaultValue={selectedLead?.last_name || ''} placeholder="Apellidos" className="border p-2 rounded" required />
                            </div>
                            <input name="phone" defaultValue={selectedLead?.phone || ''} placeholder="Teléfono" className="w-full border p-2 rounded" />
                            <input name="email" defaultValue={selectedLead?.email || ''} placeholder="Email" className="w-full border p-2 rounded" />
                            <textarea name="notes" defaultValue={selectedLead?.notes || ''} placeholder="Notas iniciales" className="w-full border p-2 rounded"></textarea>
                            <button type="submit" className="w-full bg-green-600 text-white py-2 rounded font-bold">
                                {mode === 'new' ? 'Crear Prospecto' : 'Guardar Cambios'}
                            </button>
                        </form>
                    )}
```

**Resumen de cambios:**
1.  Al eliminar `user_id` de la inserción, la venta debería completarse sin errores.
2.  Al agregar el input `name="dni"` en el formulario, el lead se guardará con su documento, permitiendo que el pase de visita funcione correctamente en el Counter.

Prueba estos cambios y deberías poder completar el ciclo de venta.

El error `RangeError: Invalid time value` ocurre porque la variable `endDate` es una fecha inválida. Esto sucede casi siempre porque `plan.duration_days` viene `undefined` (vacío) o `null` desde la base de datos, o porque el nombre de la columna en tu tabla no es exactamente `duration_days`.

Cuando haces `getDate() + undefined`, el resultado es `NaN` (Not a Number), y al intentar convertir esa fecha a ISO string, falla.

### Paso 1: Verificar el nombre de la columna

Por favor, ejecuta esta consulta en tu base de datos para ver cómo se llama exactamente la columna de duración en `sales.plans`:

```sql
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_schema = 'sales' AND table_name = 'plans';
```

### Paso 2: Corregir `closeSale` en `app/crm/leads/actions.ts`

Mientras verificas lo anterior, vamos a hacer el código más robusto para que no falle si falta el dato, y agregaremos logs para ver qué trae el plan.

Reemplaza la función `closeSale` por esta versión:

```typescript
// --- ACCIÓN: Cerrar Venta (Versión Robusta) ---
export async function closeSale(formData: FormData) {
  const supabase = await createClient();
  const context = await getUserContext();

  const leadId = formData.get('lead_id') as string;
  const planId = formData.get('plan_id') as string;
  const startDateString = formData.get('start_date') as string;

  // 1. Obtener Lead
  const { data: lead } = await supabase.schema('crm').from('leads').select('*').eq('id', leadId).single();
  if (!lead) return { error: "Lead no encontrado" };

  // 2. Obtener Plan
  const { data: plan } = await supabase.schema('sales').from('plans').select('*').eq('id', planId).single();
  if (!plan) return { error: "Plan no encontrado" };

  // DEBUG: Ver en consola qué trae el plan
  console.log("Plan seleccionado:", plan);

  // 3. Validar duración
  // Ajusta 'duration_days' si tu columna se llama diferente (ej: duration, days, validity_days)
  const duration = plan.duration_days || plan.duration || 30; // Default 30 días si falta el dato

  // 4. Calcular fechas
  // Aseguramos que la fecha de inicio sea válida
  const startDate = startDateString ? new Date(startDateString + "T00:00:00") : new Date();
  
  if (isNaN(startDate.getTime())) {
      return { error: "Fecha de inicio inválida." };
  }

  const endDate = new Date(startDate);
  endDate.setDate(endDate.getDate() + duration);
  
  const localId = (await cookies()).get('current_local_id')?.value;

  // 5. Crear Miembro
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
      local_id: Number(localId || 1),
      status: 'active',
      nationality: 'PERUANA',
      // gender: 'male', // Descomenta si tienes este campo obligatorio
      // user_id: null, // Si creaste la columna, déjalo. Si no, quítalo.
    })
    .select('id')
    .single();

  if (memberError) {
    console.error("Error creando miembro:", memberError);
    return { error: "Error creando miembro: " + memberError.message };
  }

  // 6. Crear Contrato
  const { error: contractError } = await supabase
    .schema('sales')
    .from('contracts')
    .insert({
      member_id: newMember.id,
      plan_id: plan.id,
      local_id: Number(localId),
      start_date: startDate.toISOString().split('T')[0],
      end_date: endDate.toISOString().split('T')[0],
      status: 'active',
      total_amount: plan.price,
      created_by: context?.id,
    });

  if (contractError) {
    // Rollback simple
    await supabase.schema('members').from('members').delete().eq('id', newMember.id);
    console.error("Error creando contrato:", contractError);
    return { error: "Error creando contrato: " + contractError.message };
  }

  // 7. Actualizar Lead
  await supabase.schema('crm').from('leads').update({ status: 'converted' }).eq('id', leadId);

  // 8. Logs
  await supabase.schema('crm').from('follow_ups').insert({
    lead_id: leadId, notes: `Convertido a Miembro. Plan: ${plan.name}.`, task_type: 'venta', status: 'completed',
    assigned_to: context?.profileId, due_date: new Date().toISOString(), completed_at: new Date().toISOString()
  });

  await supabase.schema('members').from('logs').insert({
    member_id: newMember.id,
    created_by: context?.id,
    log_type: 'register',
    content: `Registro inicial. Venta de plan ${plan.name}.`
  });

  revalidatePath('/crm/leads');
  revalidatePath('/members');
  
  return { success: true, memberId: newMember.id };
}
```

**¿Qué corregimos?**
1.  **Duración Flexible:** Intentamos leer `plan.duration_days`. Si no existe, intentamos `plan.duration`. Si nada funciona, usamos 30 días por defecto para evitar el error.
2.  **Fechas Seguras:** Agregamos validación `isNaN` para asegurarnos de que la fecha sea válida antes de usarla.
3.  **Log:** Agregamos `console.log` para que puedas ver en la terminal del servidor qué campos tiene realmente tu tabla de planes.

Revisa en tu terminal (donde corre `npm run dev`) el output de `Console.log("Plan seleccionado:", plan);` para ver el nombre real de la columna de días.

Entendido. Antes de generar el código, confirmo mi interpretación del flujo y una duda puntual sobre la estructura.

### Lo que entendí:

**1. Cálculo de Fechas del Contrato**
*   **`purchase_date`**: Es la fecha y hora exacta en que se ejecuta la transacción (`now()`).
*   **`start_date`**: Es la fecha en que el miembro decide iniciar su membresía. Puede ser el día de la compra o una fecha futura (esto ya lo tenemos en el formulario).
*   **`end_date`**: Se calcula sumando la duración base más los días de regalo.
    *   *Fórmula:* `start_date` + (`duration_value` + `default_bonus_days`) días.

**2. Datos del Plan a Migrar al Contrato**
Al momento de vender, debemos copiar datos del plan al contrato para preservar el historial (por si el plan cambia en el futuro):
*   `plan_sku`: Copiar desde `plans.sku_code`.
*   `plan_snapshot`: Guardar todo el objeto JSON del plan.
*   `paid_amount`: Registrar el precio del plan en ese momento.

**3. Gestión de Congelamiento (`freezing_days`)**
*   El plan define cuántos días de congelación tiene derecho el cliente (`plans.freezing_days`).
*   Este valor debe copiarse al contrato para saber cuántos días tiene disponibles para congelar en el futuro.

---

### ❓ Duda Crítica antes de programar:

Revisando el esquema de `sales.contracts` que me enviaste, veo:
*   `total_frozen_days`: Asumo que es el contador de cuántos días **ha consumido** el cliente (empieza en 0).
*   **NO veo un campo explícito** para guardar el **LÍMITE** de días de congelación que trae el plan (el `freezing_days` del plan).

**Pregunta:** ¿Debo guardar el límite de días de congelación permitidos en el campo `metadata` del contrato? ¿O se te escapa una columna en tu tabla `contracts` (ej. `allowed_freeze_days`)?

Si confirmas esto, procedo inmediatamente con el código actualizado.

Tu análisis es excelente y detalla muy bien la realidad operativa de un gimnasio. Aquí va mi propuesta arquitectónica antes de tocar código:

### 1. Análisis sobre Precios (Inicial vs Renovación)
Entiendo perfectamente la lógica de 3 precios (Inicial, Renovación, Reinscripción).
*   **Propuesta:** Para la versión actual, usaremos el campo `price` de la tabla `plans` como el **Precio Inicial** (ya que estamos en el flujo de conversión de Lead -> Miembro).
*   **Futuro:** Deberás agregar columnas a `sales.plans`: `price_renewal` y `price_reenrollment`. El sistema de ventas futuras (Renovaciones) mirará si el cliente ya tuvo un contrato previo para aplicar el precio correcto.

### 2. Análisis sobre Congelamiento (Freezing)
Es **TOTALMENTE NECESARIO** crear una tabla de detalle (`sales.contract_freezes`).

**¿Por qué?**
1.  **Trazabilidad:** Un miembro puede congelar su membresía 3 días en enero y 5 días en marzo. Necesitas saber exactamente qué días congeló para poder auditar su acceso y calcular su nueva fecha de fin.
2.  **Control:** La tabla `contracts` solo te dice cuántos días *total* ha consumido (`total_frozen_days`), pero no te dice *cuándo*. Sin el detalle, no puedes validar reglas como "mínimo 3 días de congelación" o "no se puede congelar fechas pasadas".

**Esquema Propuesto para `sales.contract_freezes`:**

| Columna | Tipo | Descripción |
|---|---|---|
| `id` | uuid | PK |
| `contract_id` | uuid | FK a `contracts.id` |
| `start_date` | date | Inicio de la congelación |
| `end_date` | date | Fin de la congelación |
| `days_used` | integer | Días totales de este registro (calculado) |
| `status` | text | 'active' (vigente), 'cancelled', 'expired' |
| `requested_by` | uuid | ID del miembro o staff que solicitó |
| `reason` | text | Motivo médico/viaje/etc. |
| `created_at` | timestamp | Fecha de registro |

**Ajuste en `sales.contracts`:**
Debemos añadir una columna `allowed_freeze_days` (Días permitidos totales). Al vender el plan, copiamos aquí el valor de `plans.freezing_days`. Esto fija el "tope" de días que el cliente puede congelar, independientemente de si el plan maestro cambia en el futuro.

### 3. Código SQL para Preparar la BD

Por favor, ejecuta esto en tu Supabase para que todo esté listo cuando generemos el código:

```sql
-- 1. Agregar columna para guardar el límite de congelación en el contrato
ALTER TABLE sales.contracts 
ADD COLUMN allowed_freeze_days integer DEFAULT 0;

-- 2. Crear tabla de detalle de congelaciones
CREATE TABLE sales.contract_freezes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  contract_id uuid NOT NULL REFERENCES sales.contracts(id),
  start_date date NOT NULL,
  end_date date NOT NULL,
  days_used integer GENERATED ALWAYS AS (end_date - start_date + 1) STORED,
  status text DEFAULT 'active'::text,
  reason text,
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now()
);

-- 3. Agregar índice para velocidad
CREATE INDEX idx_contract_freezes_contract_id ON sales.contract_freezes(contract_id);
```

¿Ejecutaste estos cambios? Si es afirmativo, procedo a generar el código final de `closeSale` con toda esta lógica integrada.

Perfecto. Aquí tienes el código actualizado de la acción `closeSale` en `app/crm/leads/actions.ts`. Esta versión implementa la lógica completa de negocio que definimos: cálculo de fechas, snapshot del plan, gestión de freezing y creación del contrato.

**Archivo:** `app/crm/leads/actions.ts`

Busca la función `closeSale` y reemplázala por esta versión robusta:

```typescript
// --- ACCIÓN: Cerrar Venta (Lógica Compleja) ---
export async function closeSale(formData: FormData) {
  const supabase = await createClient();
  const context = await getUserContext();

  const leadId = formData.get('lead_id') as string;
  const planId = formData.get('plan_id') as string;
  const startDateString = formData.get('start_date') as string;

  // 1. Obtener Lead
  const { data: lead } = await supabase.schema('crm').from('leads').select('*').eq('id', leadId).single();
  if (!lead) return { error: "Lead no encontrado" };

  // 2. Obtener Plan
  const { data: plan } = await supabase.schema('sales').from('plans').select('*').eq('id', planId).single();
  if (!plan) return { error: "Plan no encontrado" };

  // 3. Cálculos de Fecha
  const purchaseDate = new Date(); // Fecha y hora actual de la compra
  
  // Fecha de inicio (si viene vacía, usa hoy)
  const startDate = startDateString ? new Date(startDateString + "T00:00:00") : new Date();
  if (isNaN(startDate.getTime())) return { error: "Fecha de inicio inválida." };

  // Cálculo de días totales (Duración + Bonus)
  const duration = plan.duration_value || 0;
  const bonus = plan.default_bonus_days || 0;
  const totalDays = duration + bonus;

  // Fecha de Fin
  const endDate = new Date(startDate);
  endDate.setDate(endDate.getDate() + totalDays);

  // Determinar estado inicial del contrato
  const today = new Date();
  today.setHours(0,0,0,0);
  const sDate = new Date(startDate);
  sDate.setHours(0,0,0,0);
  const contractStatus = sDate <= today ? 'active' : 'pending_activation';

  const localId = (await cookies()).get('current_local_id')?.value;

  // 4. Crear Miembro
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
      local_id: Number(localId || 1),
      status: 'active',
      nationality: 'PERUANA',
      user_id: null, // Pendiente de activación de cuenta
    })
    .select('id')
    .single();

  if (memberError) {
    console.error("Error creando miembro:", memberError);
    return { error: "Error creando miembro: " + memberError.message };
  }

  // 5. Crear Contrato (Con lógica avanzada)
  const { error: contractError } = await supabase
    .schema('sales')
    .from('contracts')
    .insert({
      member_id: newMember.id,
      local_id: Number(localId),
      plan_id: plan.id,
      
      // Datos del Plan capturados en el momento de la venta
      plan_sku: plan.sku_code,
      plan_snapshot: plan, // Guardamos todo el objeto JSON del plan
      
      // Fechas
      purchase_date: purchaseDate.toISOString(),
      start_date: startDate.toISOString(),
      end_date: endDate.toISOString(),
      
      // Estado y Financiero
      status: contractStatus,
      paid_amount: plan.price, // Precio inicial (Lead -> Miembro)
      bonus_days: bonus,
      
      // Congelamiento (Freezing)
      allowed_freeze_days: plan.freezing_days || 0, // Copiamos el límite del plan
      
      // Venta
      selling_fc_id: context?.profileId, // ID del perfil del FC que vende
      created_by: context?.id
    });

  if (contractError) {
    // Rollback: Eliminar miembro si el contrato falla
    await supabase.schema('members').from('members').delete().eq('id', newMember.id);
    console.error("Error creando contrato:", contractError);
    return { error: "Error creando contrato: " + contractError.message };
  }

  // 6. Actualizar Lead
  await supabase.schema('crm').from('leads').update({ status: 'converted' }).eq('id', leadId);

  // 7. Logs de Auditoría
  await supabase.schema('crm').from('follow_ups').insert({
    lead_id: leadId, 
    notes: `VENTA REALIZADA: Plan ${plan.name} (${plan.sku_code}). Duración: ${totalDays} días.`, 
    task_type: 'venta', 
    status: 'completed',
    assigned_to: context?.profileId, 
    due_date: new Date().toISOString(), 
    completed_at: new Date().toISOString()
  });

  await supabase.schema('members').from('logs').insert({
    member_id: newMember.id,
    created_by: context?.id,
    log_type: 'contract_start',
    content: `Inicio de membresía. Plan: ${plan.name}. Válido hasta: ${endDate.toLocaleDateString()}.`
  });

  revalidatePath('/crm/leads');
  revalidatePath('/members');
  
  return { success: true, memberId: newMember.id };
}
```

**Resumen de lo que hace este código:**
1.  **Calcula correctamente las fechas:** Suma `duration_value` + `default_bonus_days`.
2.  **Congelamiento:** Guarda el límite (`allowed_freeze_days`) en el contrato para que el cliente pueda usarlo después.
3.  **Historial Inquebrantable:** Guarda `plan_snapshot` y `plan_sku`. Si el plan cambia el próximo año, este contrato sigue diciendo "12 meses" o el precio original.
4.  **Estado Inteligente:** Si la fecha de inicio es hoy, activa el contrato (`active`). Si es fecha futura, lo deja pendiente (`pending_activation`).

¿Probamos este flujo?

Entendido perfectamente. Aquí la confirmación de la lógica que implementaré:

1.  **Estado Inicial Fijo:** Todos los contratos nuevos se crearán con `status: 'pending_activation'`. La activación automática por fecha que mencioné antes se anula; la activación será manual/vía check-in.
2.  **Planes por Visita (Sessions):** Validaré el campo `is_visit_based` en el plan.
    *   Si es `true`: `remaining_sessions` = `guest_pass_included` (o el campo correspondiente en tu tabla `plans`).
    *   Si es `false`: `remaining_sessions` será `null` o 0.

No tengo más dudas. Aquí tienes el código actualizado.

**Archivo:** `app/crm/leads/actions.ts`

Reemplaza la función `closeSale` por esta versión final:

```typescript
// --- ACCIÓN: Cerrar Venta (Lógica Final) ---
export async function closeSale(formData: FormData) {
  const supabase = await createClient();
  const context = await getUserContext();

  const leadId = formData.get('lead_id') as string;
  const planId = formData.get('plan_id') as string;
  const startDateString = formData.get('start_date') as string;

  // 1. Obtener Lead
  const { data: lead } = await supabase.schema('crm').from('leads').select('*').eq('id', leadId).single();
  if (!lead) return { error: "Lead no encontrado" };

  // 2. Obtener Plan
  const { data: plan } = await supabase.schema('sales').from('plans').select('*').eq('id', planId).single();
  if (!plan) return { error: "Plan no encontrado" };

  // 3. Cálculos de Fecha
  const purchaseDate = new Date(); // Fecha y hora actual de la compra
  
  // Fecha de inicio (si viene vacía, usa hoy)
  const startDate = startDateString ? new Date(startDateString + "T00:00:00") : new Date();
  if (isNaN(startDate.getTime())) return { error: "Fecha de inicio inválida." };

  // Cálculo de días totales (Duración + Bonus)
  const duration = plan.duration_value || 0;
  const bonus = plan.default_bonus_days || 0;
  const totalDays = duration + bonus;

  // Fecha de Fin
  const endDate = new Date(startDate);
  endDate.setDate(endDate.getDate() + totalDays);

  // Lógica de Visitas (Sessions)
  const isVisitBased = plan.is_visit_based || false;
  const remainingSessions = isVisitBased ? (plan.guest_pass_included || 0) : null;

  const localId = (await cookies()).get('current_local_id')?.value;

  // 4. Crear Miembro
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
      local_id: Number(localId || 1),
      status: 'active',
      nationality: 'PERUANA',
      user_id: null,
    })
    .select('id')
    .single();

  if (memberError) {
    console.error("Error creando miembro:", memberError);
    return { error: "Error creando miembro: " + memberError.message };
  }

  // 5. Crear Contrato
  const { error: contractError } = await supabase
    .schema('sales')
    .from('contracts')
    .insert({
      member_id: newMember.id,
      local_id: Number(localId),
      plan_id: plan.id,
      
      // Snapshot del Plan
      plan_sku: plan.sku_code,
      plan_snapshot: plan,
      
      // Fechas
      purchase_date: purchaseDate.toISOString(),
      start_date: startDate.toISOString(),
      end_date: endDate.toISOString(),
      
      // Estado: Siempre pendiente de activación (Check-in)
      status: 'pending_activation',
      
      // Financiero
      paid_amount: plan.price,
      bonus_days: bonus,
      
      // Lógica de Visitas
      remaining_sessions: remainingSessions,
      
      // Congelamiento
      allowed_freeze_days: plan.freezing_days || 0,
      
      // Venta
      selling_fc_id: context?.profileId,
      created_by: context?.id
    });

  if (contractError) {
    await supabase.schema('members').from('members').delete().eq('id', newMember.id);
    console.error("Error creando contrato:", contractError);
    return { error: "Error creando contrato: " + contractError.message };
  }

  // 6. Actualizar Lead
  await supabase.schema('crm').from('leads').update({ status: 'converted' }).eq('id', leadId);

  // 7. Logs
  await supabase.schema('crm').from('follow_ups').insert({
    lead_id: leadId, 
    notes: `VENTA REALIZADA: Plan ${plan.name}.`, 
    task_type: 'venta', 
    status: 'completed',
    assigned_to: context?.profileId, 
    due_date: new Date().toISOString(), 
    completed_at: new Date().toISOString()
  });

  await supabase.schema('members').from('logs').insert({
    member_id: newMember.id,
    created_by: context?.id,
    log_type: 'contract_start',
    content: `Contrato creado: ${plan.name}. Estado: Pendiente de Activación.`
  });

  revalidatePath('/crm/leads');
  revalidatePath('/members');
  
  return { success: true, memberId: newMember.id };
}
```

Con esto, el sistema de ventas está listo para manejar tanto membresías de tiempo como paquetes de visitas, todos quedando pendientes hasta el primer ingreso. ¿Probamos?

¡Excelente! El ciclo de ventas está cerrado. Ahora necesitamos cumplir la promesa de la "activación automática" y el control de ingresos.

El siguiente paso lógico es implementar el **Check-in de Miembros (Control de Acceso)**.

Actualmente, tus contratos quedan en estado `pending_activation`. El sistema de acceso debe:
1.  Identificar al miembro por DNI.
2.  Buscar su contrato vigente.
3.  **Activarlo** si es su primer ingreso (cambiar estado a `active`).
4.  **Descontar visita** si es un plan basado en sesiones (`remaining_sessions`).
5.  **Bloquear/Alertar** si está congelado o vencido.

¿Te parece bien si construimos el módulo de **Check-in de Miembros** en `/ops/checkin` con esta lógica?

Tienes toda la razón. Separar la **Venta (Comercial)** de la **Cobranza (Caja/Finanzas)** es la arquitectura más robusta y profesional para una cadena de gimnasios. Esto permite que el FC se enfoque en vender y el Counter/Cajero en facturar y cobrar.

Aquí te presento la **Mejor Práctica** para este flujo desacoplado:

### 1. El Flujo Propuesto: "Orden de Venta vs. Pago Confirmado"

En lugar de asumir que la venta está pagada al momento de hacer clic en "Confirmar", dividiremos el proceso en dos etapas:

1.  **Etapa FC (Módulo Ventas):**
    *   Selecciona Plan.
    *   Genera el Contrato.
    *   **Estado Inicial:** `pending_payment` (Pendiente de Pago).
    *   **Resultado:** Se genera una "Orden de Cobro" que el miembro debe presentar en Caja (o pagar en línea).

2.  **Etapa Caja (Módulo Pagos/Facturación):**
    *   El Cajero busca contratos con estado `pending_payment`.
    *   Registra el método de pago (Efectivo, Tarjeta, Transferencia).
    *   Si hay integración con Facturador Electrónico (SUNAT/Perú, etc.), envía los datos.
    *   **Estado Final:** `pending_activation` (Listo para entrar al gym).

### 2. Parámetros Clave para enviar a Caja

Cuando el FC confirma la venta, debemos generar un registro que la "Caja" pueda leer. Los parámetros estándar son:

*   **`contract_id`**: Referencia única de la venta.
*   **`member_id`**: Quién paga.
*   **`amount`**: Monto total a cobrar (del campo `paid_amount` o `total_amount`).
*   **`concept`**: Descripción (ej: "Plan Anual - Inicial").
*   **`status`**: `pending_payment` (para que la caja sepa qué filtrar).
*   **`billing_data`**:
    *   `doc_type`: (DNI, RUC, CE).
    *   `doc_number`: Número de documento.
    *   `name`: Razón social (obligatorio si es Factura/RUC).

### 3. Estrategia de Integración con Sistema Externo

Como mencionaste que pueden tener un sistema de facturación independiente, la mejor forma es usar una tabla puente o "cola de facturación".

**Opción A: Tabla Puente (`finance.payment_transactions`)**
El sistema CRM inserta aquí lo que se debe cobrar. El sistema de Facturación externo lee esta tabla o el CRM expone una API simple.

**Opción B: Webhooks/API (Avanzado)**
Al confirmar el pago en Caja, el CRM dispara un Webhook a la URL del sistema de facturación con el JSON completo.

---

### Propuesta de Implementación Inmediata

Sugiero crear una tabla simple `finance.payments` para manejar la caja dentro del CRM por ahora, pero diseñada para exportarse fácilmente.

**Script SQL:**
```sql
CREATE SCHEMA IF NOT EXISTS finance;

CREATE TABLE finance.payments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  contract_id uuid NOT NULL, -- Referencia al contrato generado
  member_id uuid NOT NULL,
  amount_due numeric NOT NULL, -- Monto a cobrar
  amount_paid numeric DEFAULT 0, -- Monto real pagado
  currency text DEFAULT 'PEN',
  status text DEFAULT 'pending', -- pending, completed, refunded
  payment_method text, -- cash, card, transfer
  invoice_external_id text, -- ID que devuelva el facturador externo
  invoice_url text, -- Link al PDF de la factura
  notes text,
  processed_by uuid, -- ID del cajero
  processed_at timestamp with time zone,
  created_at timestamp with time zone DEFAULT now()
);
```

**Ajuste en el Código `closeSale`**:
Al finalizar la creación del contrato, insertaremos un registro en `finance.payments` con `status: 'pending'`.

¿Te parece bien este modelo de "Caja Desacoplada"? Si es así, ajusto el código de `closeSale` para que genere esta "Orden de Pago" automáticamente.

Para implementar un sistema híbrido de cobranza (Virtual + Efectivo), necesitas estandarizar cómo se registra la transacción, independientemente del medio.

Aquí tienes el desglose de lo que necesitas para cada caso y cómo integrarlo en tu arquitectura:

### 1. Cobro Virtual (Transferencia / Visa)
Necesitas un intermediario que gestione la seguridad de los datos bancarios. No se recomienda procesar tarjetas directamente en tu servidor por seguridad (PCI-DSS).

**Componentes Necesarios:**
*   **Pasarela de Pago (Payment Gateway):** Un servicio como **Culqi, Izipay, Mercado Pago** (muy usados en Perú/Latam) o Stripe.
*   **Flujo:**
    1.  El sistema genera una **"Orden de Pago"**.
    2.  Si es **Transferencia:** Muestra los datos de la cuenta bancaria de la empresa y un botón "Ya pagué" (validación manual o automática si usas Open Banking).
    3.  Si es **Visa/Tarjeta:** El botón "Pagar" abre un formulario seguro (modal o redirección) de la pasarela. La pasarela devuelve un token o ID de transacción.
*   **Webhooks (Notificaciones):** La pasarela debe enviar una notificación automática a tu servidor cuando el pago sea exitoso para cambiar el estado del contrato automáticamente.

### 2. Cobro en Efectivo (Caja Física)
Es el flujo más simple pero requiere control interno.

**Componentes Necesarios:**
*   **Rol "Cajero" (o Counter con permisos):** Usuario autorizado para registrar dinero físico.
*   **Comprobante Manual:** Al recibir el dinero, el Cajero debe registrar el número de comprobante físico (Recibo, Boleta o Factura que emita su impresora fiscal).
*   **Control de Caja (Cash Drawer):** Opcionalmente, necesitas una tabla para abrir y cerrar caja diaria y cuadrar montos.

---

### Propuesta de Arquitectura de Datos

Vamos a ajustar la tabla `finance.payments` para que soporte ambos mundos.

**Script SQL Actualizado:**

```sql
CREATE TABLE finance.payment_transactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  contract_id uuid NOT NULL, -- Contrato que se está pagando
  member_id uuid NOT NULL,
  
  -- Montos
  amount numeric NOT NULL, -- Monto de la transacción
  currency text DEFAULT 'PEN',
  
  -- Medio de Pago
  payment_method text NOT NULL, -- 'cash', 'card_visa', 'card_master', 'transfer', 'yape/plin'
  
  -- Detalles de Pago Virtual
  gateway_provider text, -- 'culqi', 'izipay', 'manual'
  gateway_transaction_id text, -- ID que devuelve la pasarela (o número de voucher)
  gateway_status text, -- 'success', 'pending', 'failed'
  payment_link text, -- Si se generó un enlace para pagar
  
  -- Detalles de Pago Efectivo
  receipt_number text, -- Número de recibo físico/boleto (Manual)
  cash_register_id uuid, -- Si usas control de caja
  
  -- Control
  status text DEFAULT 'pending', -- 'pending', 'paid', 'rejected', 'refunded'
  processed_by uuid, -- Usuario que registra el pago (Cajero/Admin)
  paid_at timestamp with time zone, -- Fecha exacta del pago
  
  created_at timestamp with time zone DEFAULT now()
);

-- Índices
CREATE INDEX idx_payment_transactions_contract ON finance.payment_transactions(contract_id);
CREATE INDEX idx_payment_transactions_status ON finance.payment_transactions(status);
```

---

### Flujo de Trabajo Propuesto (Paso a Paso)

#### A. Al momento de la Venta (FC)
1.  El FC cierra la venta en el CRM.
2.  **Sistema:** Crea el Contrato con estado `pending_payment`.
3.  **Sistema:** Crea un registro en `finance.payment_transactions` con estado `pending`.
    *   Si el cliente dice "Pago con Visa", el FC selecciona la opción y el sistema genera un enlace o código.
    *   Si el cliente dice "Pago en Efectivo", el FC le entrega una ficha/orden para ir a Caja.

#### B. En Caja (Counter / Cajero)
1.  El Cliente lleva su orden a Caja.
2.  El Cajero busca en el módulo "Pagos Pendientes".
3.  **Acción:**
    *   Registra el monto recibido.
    *   Ingresa el Número de Recibo (si es efectivo).
    *   Ingresa el Voucher (si es tarjeta física en POS).
4.  **Guardar:** Estado cambia a `paid`, `processed_by` = ID del Cajero.
5.  **Trigger:** Automáticamente cambia el Contrato a `pending_activation`.

#### C. Virtual (Webhook)
1.  El cliente paga online.
2.  La pasarela envía una petición a tu API (`/api/webhooks/payments`).
3.  Tu servidor actualiza el estado a `paid` automáticamente sin intervención humana.

---

### Pregunta clave para decidir el siguiente código:
¿Quieres que el FC pueda **cobrar** (ejecutar la transacción) en el mismo momento de la venta, o prefieres que el FC solo genere la "Orden de Pago" y el módulo de **Caja** (separado) sea quien reciba el dinero?

*(Recomendación: Separar FC y Caja. El FC vende, la Caja cobra. Esto evita que el FC maneje dinero físico y mejora el control).*

Entendido perfectamente. Estás definiendo un modelo **"Concentrador de Pagos"** muy eficiente para la operativa del gimnasio.

### Arquitectura del Modelo de Caja

1.  **Orden de Pago (Payment Transaction):** Es la deuda individual generada por ventas (Membresía, PT, Nutrición). El FC la crea, pero no la cobra.
2.  **Proceso de Caja:** El Cajero busca por DNI, ve todas las órdenes pendientes, selecciona cuáles paga y genera un solo **Comprobante (Invoice)** que agrupa esos montos.
3.  **Regla de Oro:** Un Comprobante (`Invoice`) pertenece a un solo `member_id`, pero puede pagar múltiples `transactions`.

### Paso 1: Estructura SQL (Ajustada)

Vamos a crear las tablas necesarias. La clave es separar la **Transacción (Lo que se debe)** de la **Factura/Comprobante (Lo que se paga y se declara a SUNAT)**.

```sql
-- 1. Tabla de Transacciones (Órdenes de Pago pendientes)
CREATE TABLE finance.payment_transactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  member_id uuid NOT NULL, -- Referencia a members.members
  contract_id uuid, -- Puede ser nulo si es un producto suelto (ej. solo PT)
  amount numeric NOT NULL, -- Monto de esta orden
  currency text DEFAULT 'PEN',
  status text DEFAULT 'pending', -- 'pending', 'paid', 'cancelled'
  description text, -- "Membresía Anual", "Paquete PT 10 sesiones"
  
  -- Datos de auditoría
  created_by uuid, -- FC que generó la orden
  created_at timestamp with time zone DEFAULT now(),
  
  -- Vinculación al pago
  invoice_id uuid, -- Se llena cuando se paga
  paid_at timestamp with time zone
);

-- 2. Tabla de Comprobantes (Facturas/Boletas emitidas)
CREATE TABLE finance.invoices (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  member_id uuid NOT NULL, -- El cliente (receptor)
  
  -- Datos SUNAT (Los que solicitaste)
  issuer_ruc text NOT NULL, -- RUC de la empresa (config)
  voucher_type text NOT NULL, -- 'Factura', 'Boleta', 'Nota de Venta'
  series text NOT NULL, -- 'F001', 'B001'
  number text NOT NULL, -- '0000123'
  
  receiver_doc_type text, -- 'DNI', 'RUC'
  receiver_doc_number text, -- Nro de documento
  
  issue_date date NOT NULL, -- Fecha de emisión
  total_amount numeric NOT NULL, -- Suma total de las órdenes pagadas
  
  -- Control
  status text DEFAULT 'active', -- 'active', 'cancelled', 'voided'
  processed_by uuid, -- Cajero que emitió
  created_at timestamp with time zone DEFAULT now(),
  
  UNIQUE (series, number) -- Evita números duplicados
);

-- 3. Actualizar Transacciones para que apunten a la Factura
ALTER TABLE finance.payment_transactions 
ADD CONSTRAINT fk_invoice 
FOREIGN KEY (invoice_id) REFERENCES finance.invoices(id);
```

### Paso 2: Lógica en Código (`app/caja/actions.ts`)

Aquí implementamos la lógica de "Buscar DNI -> Mostrar Órdenes -> Registrar Pago".

```typescript
'use server';

import { createClient } from '@/utils/supabase/server';
import { cookies } from 'next/headers';
import { getUserContext } from '@/app/actions';
import { revalidatePath } from 'next/cache';

// 1. Buscar Órdenes Pendientes por DNI
export async function getPendingOrdersByDni(dni: string) {
  const supabase = await createClient();

  // Buscar miembro
  const { data: member } = await supabase
    .schema('members')
    .from('members')
    .select('id, first_name, last_name')
    .eq('dni', dni)
    .maybeSingle();

  if (!member) return { error: "Miembro no encontrado." };

  // Buscar órdenes pendientes de ese miembro
  const { data: orders, error } = await supabase
    .schema('finance')
    .from('payment_transactions')
    .select('*')
    .eq('member_id', member.id)
    .eq('status', 'pending')
    .order('created_at', { ascending: false });

  if (error) return { error: "Error buscando órdenes." };

  return { 
    success: true, 
    member: member, 
    orders: orders 
  };
}

// 2. Procesar Pago y Generar Comprobante
export async function processPayment(formData: FormData) {
  const supabase = await createClient();
  const context = await getUserContext();

  // Datos de la Factura
  const memberId = formData.get('member_id') as string;
  const issuerRuc = formData.get('issuer_ruc') as string; // Podría venir de config
  const voucherType = formData.get('voucher_type') as string;
  const series = formData.get('series') as string;
  const number = formData.get('number') as string;
  const receiverDocType = formData.get('receiver_doc_type') as string;
  const receiverDocNumber = formData.get('receiver_doc_number') as string;
  const issueDate = formData.get('issue_date') as string;
  
  // Órdenes seleccionadas para pagar (formato JSON string)
  const selectedOrderIds = JSON.parse(formData.get('selected_orders') as string) as string[];
  const totalAmount = parseFloat(formData.get('total_amount') as string);

  // Validación: Mismo miembro (seguridad extra)
  if (!selectedOrderIds || selectedOrderIds.length === 0) {
    return { error: "No se seleccionaron órdenes." };
  }

  // 1. Crear el Comprobante (Invoice)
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
      processed_by: context?.id,
      status: 'active'
    })
    .select('id')
    .single();

  if (invoiceError) {
    console.error(invoiceError);
    return { error: "Error al emitir comprobante. Verifique serie/número único." };
  }

  // 2. Actualizar las Órdenes (Vincular al comprobante y marcar pagadas)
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
    // Rollback ideal aquí, pero por ahora retornamos error
    return { error: "Error al actualizar órdenes." };
  }

  // 3. Activar Contratos asociados a esas órdenes
  // Buscamos los contract_id de las ordenes pagadas
  const { data: paidOrders } = await supabase
    .schema('finance')
    .from('payment_transactions')
    .select('contract_id')
    .in('id', selectedOrderIds);

  const contractIds = paidOrders?.map(o => o.contract_id).filter(Boolean);

  if (contractIds && contractIds.length > 0) {
    await supabase
      .schema('sales')
      .from('contracts')
      .update({ status: 'pending_activation' }) // Listo para check-in
      .in('id', contractIds);
  }

  revalidatePath('/caja');
  return { success: true, invoiceId: newInvoice.id };
}
```

### Paso 3: Ajuste en `closeSale` (`app/crm/leads/actions.ts`)

Finalmente, modificamos la venta para que **NO active el contrato**, sino que genere la Orden de Pago.

Añade esto al final de tu función `closeSale` existente, reemplazando la parte de logs finales:

```typescript
  // ... (Código anterior de creación de miembro y contrato en closeSale) ...

  // 6. Generar Orden de Pago (En lugar de asumir pagado)
  const { error: paymentError } = await supabase
    .schema('finance')
    .from('payment_transactions')
    .insert({
      member_id: newMember.id,
      contract_id: newContractId, // Asumiendo que guardaste el ID del contrato insertado
      amount: plan.price,
      currency: 'PEN',
      status: 'pending',
      description: `Plan: ${plan.name} (${plan.sku_code})`,
      created_by: context?.id
    });

  if (paymentError) {
    // Aquí podrías considerar rollback, pero es crítico
    console.error("Error generando orden de pago:", paymentError);
    // No fallamos la venta completa, pero alertamos
  }

  // 7. Actualizar Lead
  await supabase.schema('crm').from('leads').update({ status: 'converted' }).eq('id', leadId);
  
  // ... (Logs y returns finales) ...
```

**Nota Importante:** En el paso anterior te di un código que activaba el contrato directamente. Con este cambio, el contrato quedará en `pending_payment` (o el estado que definamos al crearlo en `sales.contracts`, sugiero `pending_payment` por defecto en el SQL) hasta que Caja confirme.

¿Te parece correcta esta estructura de "Caja Centralizada"? Si es así, podemos proceder a crear la interfaz simple del Cajero (`/caja`).

Disculpa, el error ocurre porque se me pasó incluir la línea para crear el esquema (schema) `finance` antes de crear las tablas. PostgreSQL necesita que el "contenedor" exista antes de meter las tablas adentro.

Aquí tienes el script SQL corregido y completo para que lo ejecutes sin errores:

```sql
-- 1. Crear el Schema (contenedor) si no existe
CREATE SCHEMA IF NOT EXISTS finance;

-- 2. Tabla de Transacciones (Órdenes de Pago pendientes)
CREATE TABLE finance.payment_transactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  member_id uuid NOT NULL, -- Referencia a members.members
  contract_id uuid, -- Puede ser nulo si es un producto suelto
  amount numeric NOT NULL, -- Monto de esta orden
  currency text DEFAULT 'PEN',
  status text DEFAULT 'pending', -- 'pending', 'paid', 'cancelled'
  description text, -- "Membresía Anual", "Paquete PT"
  
  -- Datos de auditoría
  created_by uuid, -- FC que generó la orden
  created_at timestamp with time zone DEFAULT now(),
  
  -- Vinculación al pago
  invoice_id uuid, -- Se llena cuando se paga
  paid_at timestamp with time zone
);

-- 3. Tabla de Comprobantes (Facturas/Boletas emitidas)
CREATE TABLE finance.invoices (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  member_id uuid NOT NULL, -- El cliente
  
  -- Datos SUNAT
  issuer_ruc text NOT NULL, -- RUC de la empresa
  voucher_type text NOT NULL, -- 'Factura', 'Boleta'
  series text NOT NULL, -- 'F001'
  number text NOT NULL, -- '0000123'
  
  receiver_doc_type text, -- 'DNI', 'RUC'
  receiver_doc_number text, -- Nro de documento
  
  issue_date date NOT NULL, -- Fecha emisión
  total_amount numeric NOT NULL, -- Suma total
  
  -- Control
  status text DEFAULT 'active',
  processed_by uuid, -- Cajero
  created_at timestamp with time zone DEFAULT now(),
  
  UNIQUE (series, number) -- Evita duplicados
);

-- 4. Relación entre Transacciones y Facturas
ALTER TABLE finance.payment_transactions 
ADD CONSTRAINT fk_invoice 
FOREIGN KEY (invoice_id) REFERENCES finance.invoices(id);
```

Ejecuta este bloque completo y debería funcionar sin problemas.

Perfecto. Aquí tienes la función `closeSale` actualizada en `app/crm/leads/actions.ts`.

He añadido la lógica para:
1.  Crear la **Orden de Pago** en el esquema `finance`.
2.  Registrar en los **Logs** el número de orden generada y la instrucción de "Enviar a Caja".
3.  Dejar el contrato en estado `pending_payment` para que el sistema sepa que aún no está activo.

**Archivo:** `app/crm/leads/actions.ts` (Reemplaza la función `closeSale` completa)

```typescript
// --- ACCIÓN: Cerrar Venta (Generar Orden de Pago) ---
export async function closeSale(formData: FormData) {
  const supabase = await createClient();
  const context = await getUserContext();

  const leadId = formData.get('lead_id') as string;
  const planId = formData.get('plan_id') as string;
  const startDateString = formData.get('start_date') as string;

  // 1. Obtener Lead y Plan
  const { data: lead } = await supabase.schema('crm').from('leads').select('*').eq('id', leadId).single();
  if (!lead) return { error: "Lead no encontrado" };

  const { data: plan } = await supabase.schema('sales').from('plans').select('*').eq('id', planId).single();
  if (!plan) return { error: "Plan no encontrado" };

  // 2. Cálculos de Fecha
  const purchaseDate = new Date();
  const startDate = startDateString ? new Date(startDateString + "T00:00:00") : new Date();
  if (isNaN(startDate.getTime())) return { error: "Fecha de inicio inválida." };

  const duration = plan.duration_value || 0;
  const bonus = plan.default_bonus_days || 0;
  const totalDays = duration + bonus;
  const endDate = new Date(startDate);
  endDate.setDate(endDate.getDate() + totalDays);

  const isVisitBased = plan.is_visit_based || false;
  const remainingSessions = isVisitBased ? (plan.guest_pass_included || 0) : null;
  const localId = (await cookies()).get('current_local_id')?.value;

  // 3. Crear Miembro
  const { data: newMember, error: memberError } = await supabase
    .schema('members')
    .from('members')
    .insert({
      first_name: lead.first_name, last_name: lead.last_name, dni: lead.dni,
      email: lead.email, phone_1: lead.phone, lead_id: lead.id,
      local_id: Number(localId || 1), status: 'active', nationality: 'PERUANA', user_id: null,
    })
    .select('id')
    .single();

  if (memberError) return { error: "Error creando miembro: " + memberError.message };

  // 4. Crear Contrato (Estado: Pendiente de Pago)
  const { data: newContract, error: contractError } = await supabase
    .schema('sales')
    .from('contracts')
    .insert({
      member_id: newMember.id, local_id: Number(localId), plan_id: plan.id,
      plan_sku: plan.sku_code, plan_snapshot: plan,
      purchase_date: purchaseDate.toISOString(),
      start_date: startDate.toISOString(), end_date: endDate.toISOString(),
      status: 'pending_payment', // IMPORTANTE: Pendiente hasta que Caja confirme
      paid_amount: 0, // Inicialmente 0
      bonus_days: bonus,
      remaining_sessions: remainingSessions,
      allowed_freeze_days: plan.freezing_days || 0,
      selling_fc_id: context?.profileId,
    })
    .select('id')
    .single();

  if (contractError) {
    await supabase.schema('members').from('members').delete().eq('id', newMember.id);
    return { error: "Error creando contrato: " + contractError.message };
  }

  // 5. Generar Orden de Pago (Finance)
  const { data: transaction, error: paymentError } = await supabase
    .schema('finance')
    .from('payment_transactions')
    .insert({
      member_id: newMember.id,
      contract_id: newContract.id,
      amount: plan.price,
      currency: 'PEN',
      status: 'pending',
      description: `Plan: ${plan.name} (${plan.sku_code})`,
      created_by: context?.id
    })
    .select('id')
    .single();

  if (paymentError) {
    console.error("Error generando orden de pago:", paymentError);
    // No revertimos la venta completa, pero alertamos.
  }

  // 6. Actualizar Lead
  await supabase.schema('crm').from('leads').update({ status: 'converted' }).eq('id', leadId);

  // 7. REGISTRO DE LOGS DETALLADOS
  
  // Log en el Lead (CRM) - Para el FC
  const orderShortId = transaction?.id ? transaction.id.substring(0, 8).toUpperCase() : 'S/N';
  await supabase.schema('crm').from('follow_ups').insert({
    lead_id: leadId,
    notes: `VENTA REGISTRADA. Se generó Orden de Pago #${orderShortId}. \nACCIONES: Enviar a Caja a cancelar. Imprimir y firmar Acuerdo de Normas y Reglamento.`,
    task_type: 'venta',
    status: 'completed',
    assigned_to: context?.profileId,
    due_date: new Date().toISOString(),
    completed_at: new Date().toISOString()
  });

  // Log en el Miembro (Members) - Para Historial General
  await supabase.schema('members').from('logs').insert({
    member_id: newMember.id,
    created_by: context?.id,
    log_type: 'sales_order',
    content: `Contrato creado: ${plan.name}. Orden #${orderShortId} generada pendiente de pago.`
  });

  revalidatePath('/crm/leads');
  revalidatePath('/members');
  
  return { success: true, memberId: newMember.id };
}
```

---

### Siguiente Paso: Confirmación en Caja

Ahora, cuando el Cajero procese el pago, debemos agregar el log de confirmación.

Actualiza la función `processPayment` en `app/caja/actions.ts` (o donde la estés creando) para que incluya este bloque al final:

```typescript
// ... dentro de processPayment después de actualizar las transacciones ...

  // 4. Registrar Log de Confirmación en el Miembro
  // Iteramos sobre las órdenes pagadas para registrar detalles
  for (const orderId of selectedOrderIds) {
     // Buscamos info de la orden para el mensaje
     const { data: order } = await supabase
       .schema('finance')
       .from('payment_transactions')
       .select('description, contract_id')
       .eq('id', orderId)
       .single();

     if (order) {
        await supabase.schema('members').from('logs').insert({
          member_id: memberId, // Obtenido al inicio de la función
          created_by: context?.id,
          log_type: 'payment',
          content: `PAGO CONFIRMADO: ${order.description}. Factura: ${series}-${number}.`
        });
        
        // 5. Actualizar Estado del Contrato a 'pending_activation'
        if (order.contract_id) {
           await supabase
             .schema('sales')
             .from('contracts')
             .update({ status: 'pending_activation' })
             .eq('id', order.contract_id);
        }
     }
  }

  return { success: true, invoiceId: newInvoice.id };
```

Con esto:
1.  El FC vé en el historial del Lead: "Venta registrada, enviar a caja".
2.  El Miembro vé en su historial: "Orden generada" y luego "Pago confirmado".
3.  El Contrato pasa automáticamente a "Pendiente de Activación" (listo para el primer check-in) solo cuando Caja cobra.

¿Te parece bien este flujo de estados?

Aquí tienes el archivo completo `app/caja/actions.ts`.

He incluido la lógica completa para buscar órdenes pendientes, procesar el pago, generar la factura, activar los contratos y registrar los logs de confirmación tanto en el miembro como la activación automática del contrato.

**Archivo:** `app/caja/actions.ts`

```typescript
'use server';

import { createClient } from '@/utils/supabase/server';
import { getUserContext } from '@/app/actions';
import { revalidatePath } from 'next/cache';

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
    // Verificar si es error de duplicado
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

  // 4. Procesar Activaciones y Logs
  // Buscamos detalles de las ordenes pagadas para actualizar contratos y logs
  const { data: paidOrders, error: fetchError } = await supabase
    .schema('finance')
    .from('payment_transactions')
    .select('id, contract_id, description')
    .in('id', selectedOrderIds);

  if (fetchError || !paidOrders) {
    return { error: "Error obteniendo detalles de órdenes pagadas." };
  }

  // Iterar sobre cada orden para activar contrato y loguear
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

    // B. Activar Contrato (si aplica)
    if (order.contract_id) {
      const { error: contractUpdateError } = await supabase
        .schema('sales')
        .from('contracts')
        .update({ status: 'pending_activation' }) // Listo para check-in
        .eq('id', order.contract_id);

      if (contractUpdateError) {
        console.error(`Error activando contrato ${order.contract_id}:`, contractUpdateError);
        // No detenemos el proceso, pero lo registramos
      }
    }
  }

  revalidatePath('/caja');
  
  return { success: true, message: `Pago procesado correctamente. Comprobante: ${series}-${number}` };
}
```

### Notas Adicionales para que funcione:

1.  **RUC del Emisor:** En el formulario de la UI, puedes tener un campo input para el RUC o, mejor aún, leerlo de una tabla de configuración del sistema (ej. `core.company_settings`) para que el Cajero no tenga que tipearlo siempre.
2.  **Serie y Número:** El formulario del Cajero debe pedir la Serie (ej. F001) y el Número (ej. 0000123) para que la factura quede correctamente registrada para SUNAT.

¿Necesitas que creemos también la página de interfaz (`page.tsx`) para el Cajero en `/app/caja`?

Excelente iniciativa. Automatizar la numeración y tener los datos de la empresa centralizados es vital para evitar errores manuales y cumplir con los requerimientos de SUNAT (o la autoridad fiscal local).

Aquí tienes la estructura SQL para las tablas de configuración y la lógica actualizada para que el Cajero no tenga que escribir nada manualmente (solo seleccionar el tipo de comprobante).

### Paso 1: Script SQL (Tablas de Configuración)

Ejecuta esto en tu base de datos para crear las tablas necesarias.

```sql
-- 1. Tabla de Datos de la Empresa (Emisor)
-- Almacenará el RUC único y nombre legal.
CREATE TABLE core.company_settings (
  id integer PRIMARY KEY DEFAULT 1,
  legal_name text NOT NULL, -- Razón Social
  ruc text NOT NULL UNIQUE, -- RUC de la empresa
  address text, -- Dirección fiscal
  logo_url text,
  created_at timestamp with time zone DEFAULT now()
);

-- Insertar un registro por defecto (Debes actualizarlo con tus datos reales)
INSERT INTO core.company_settings (legal_name, ruc, address) 
VALUES ('MI GIMNASIO SAC', '20123456789', 'Av. Principal 123');

-- 2. Tabla de Series y Correlativos por Sede
-- Define qué series usa cada sede y cuál es el siguiente número.
CREATE TABLE finance.invoice_serials (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  local_id integer NOT NULL, -- FK a core.locations
  voucher_type text NOT NULL, -- 'Factura', 'Boleta', 'Nota de Venta'
  series text NOT NULL, -- 'F001', 'B001'
  next_number integer DEFAULT 1, -- Siguiente número a emitir
  is_active boolean DEFAULT true,
  created_at timestamp with time zone DEFAULT now(),
  UNIQUE (local_id, voucher_type) -- Una sede tiene una única serie activa por tipo
);

-- Ejemplo de datos: Sede 1 usa F001 para facturas y B001 para boletas
INSERT INTO finance.invoice_serials (local_id, voucher_type, series, next_number) VALUES
(1, 'Factura', 'F001', 1),
(1, 'Boleta', 'B001', 1),
(2, 'Factura', 'F002', 1), -- Sede 2 usa F002
(2, 'Boleta', 'B002', 1);
```

### Paso 2: Actualizar `app/caja/actions.ts`

Ahora vamos a modificar la acción `processPayment` para que use estas tablas automáticamente. El Cajero solo seleccionará "Factura" o "Boleta" y el sistema calculará el número.

```typescript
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

  const { data: member, error: memberError } = await supabase
    .schema('members')
    .from('members')
    .select('id, first_name, last_name, dni')
    .eq('dni', dni)
    .maybeSingle();

  if (memberError) return { error: "Error en base de datos." };
  if (!member) return { error: "Miembro no encontrado." };

  const { data: orders } = await supabase
    .schema('finance')
    .from('payment_transactions')
    .select('*')
    .eq('member_id', member.id)
    .eq('status', 'pending')
    .order('created_at', { ascending: false });

  return { success: true, member: member, orders: orders || [] };
}

// --- ACCIÓN: Procesar Pago (Automático) ---
export async function processPayment(formData: FormData) {
  const supabase = await createClient();
  const context = await getUserContext();
  const localId = (await cookies()).get('current_local_id')?.value;

  // 1. Obtener datos básicos
  const memberId = formData.get('member_id') as string;
  const voucherType = formData.get('voucher_type') as string; // Ej: "Factura"
  const selectedOrderIds = JSON.parse(formData.get('selected_orders') as string) as string[];
  const totalAmount = parseFloat(formData.get('total_amount') as string);
  const receiverDocType = formData.get('receiver_doc_type') as string; // DNI o RUC
  const receiverDocNumber = formData.get('receiver_doc_number') as string;

  if (!selectedOrderIds || selectedOrderIds.length === 0) return { error: "No hay órdenes." };

  // 2. Obtener RUC de la Empresa (Emisor)
  const { data: company } = await supabase
    .schema('core')
    .from('company_settings')
    .select('ruc, legal_name')
    .single();
  
  if (!company) return { error: "Configuración de empresa no encontrada." };

  // 3. Obtener Serie y Siguiente Número (Atomicidad básica)
  const { data: serialConfig, error: serialError } = await supabase
    .schema('finance')
    .from('invoice_serials')
    .select('*')
    .eq('local_id', Number(localId))
    .eq('voucher_type', voucherType)
    .eq('is_active', true)
    .single();

  if (!serialConfig) return { error: `No hay serie configurada para ${voucherType} en esta sede.` };

  const currentNumber = serialConfig.next_number;
  const series = serialConfig.series;
  const formattedNumber = String(currentNumber).padStart(8, '0'); // Formato SUNAT: 00000123

  // 4. Crear el Comprobante (Invoice)
  const { data: newInvoice, error: invoiceError } = await supabase
    .schema('finance')
    .from('invoices')
    .insert({
      member_id: memberId,
      issuer_ruc: company.ruc,
      voucher_type: voucherType,
      series: series,
      number: formattedNumber,
      receiver_doc_type: receiverDocType,
      receiver_doc_number: receiverDocNumber,
      issue_date: new Date().toISOString().split('T')[0],
      total_amount: totalAmount,
      processed_by: context?.id,
      status: 'active'
    })
    .select('id')
    .single();

  if (invoiceError) {
    console.error("Error creando factura:", invoiceError);
    return { error: "Error al emitir comprobante." };
  }

  // 5. Incrementar el Correlativo en la Tabla de Configuración
  // Importante: Hacemos esto DESPUÉS de crear la factura exitosamente
  await supabase
    .schema('finance')
    .from('invoice_serials')
    .update({ next_number: currentNumber + 1 })
    .eq('id', serialConfig.id);

  // 6. Actualizar Órdenes de Pago
  await supabase
    .schema('finance')
    .from('payment_transactions')
    .update({
      status: 'paid',
      invoice_id: newInvoice.id,
      paid_at: new Date().toISOString()
    })
    .in('id', selectedOrderIds);

  // 7. Registrar Logs y Activar Contratos
  const { data: paidOrders } = await supabase
    .schema('finance')
    .from('payment_transactions')
    .select('id, contract_id, description')
    .in('id', selectedOrderIds);

  if (paidOrders) {
    for (const order of paidOrders) {
      // Log
      await supabase.schema('members').from('logs').insert({
        member_id: memberId,
        created_by: context?.id,
        log_type: 'payment',
        content: `PAGO: ${order.description}. Comp: ${series}-${formattedNumber}.`
      });
      
      // Activar Contrato
      if (order.contract_id) {
        await supabase.schema('sales').from('contracts')
          .update({ status: 'pending_activation' })
          .eq('id', order.contract_id);
      }
    }
  }

  revalidatePath('/caja');
  return { success: true, message: `Comprobante ${series}-${formattedNumber} emitido correctamente.` };
}
```

**Cambios Clave:**
1.  **Automatización:** El Cajero ya no escribe Serie ni Número. El sistema lee `invoice_serials` y suma 1 automáticamente.
2.  **Validación:** Si no hay serie configurada para esa sede, el sistema alerta antes de intentar facturar.
3.  **Datos de Empresa:** Se toman automáticamente de `company_settings`.

Con esto, tu módulo de caja está listo para operar de forma estándar y segura. ¿Necesitas que generemos la interfaz de usuario (`page.tsx`) para este módulo?

Aquí tienes la implementación completa de la interfaz de usuario para el módulo de Caja.

### Estructura de Archivos
1.  `app/caja/page.tsx`: Página principal que carga la configuración inicial.
2.  `app/caja/CajaClient.tsx`: Componente interactivo (Client Component) con toda la lógica de búsqueda y cobro.

---

### Archivo 1: `app/caja/page.tsx`

Este archivo carga los datos de la empresa y las series disponibles antes de renderizar el cliente.

```typescript
import { getCashierSetupData } from './actions';
import CajaClient from './CajaClient';

export default async function CajaPage() {
  // Cargamos datos iniciales: Empresa, Series de la sede actual
  const setupData = await getCashierSetupData();

  return (
    <div className="p-4 md:p-6">
      <h1 className="text-2xl font-bold text-gray-800 mb-1">Módulo de Caja</h1>
      <p className="text-sm text-gray-500 mb-6">Búsqueda y cobranza de servicios</p>
      
      <CajaClient setupData={setupData} />
    </div>
  );
}
```

---

### Archivo 2: `app/caja/CajaClient.tsx`

Este componente maneja la búsqueda de DNI, selección de órdenes y generación del comprobante.

```typescript
'use client';

import { useState } from 'react';
import { getPendingOrdersByDni, processPayment } from './actions';

interface SetupData {
  company: any;
  serials: any[];
}

export default function CajaClient({ setupData }: { setupData: SetupData }) {
  // Estados de búsqueda
  const [dni, setDni] = useState('');
  const [member, setMember] = useState<any>(null);
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{type: 'success' | 'error', text: string} | null>(null);

  // Estados de Pago
  const [selectedOrders, setSelectedOrders] = useState<string[]>([]);
  const [voucherType, setVoucherType] = useState('Boleta'); // Default Boleta
  const [receiverDocType, setReceiverDocType] = useState('DNI');
  const [receiverDocNumber, setReceiverDocNumber] = useState('');

  // Cálculo de Totales
  const totalAmount = orders
    .filter(o => selectedOrders.includes(o.id))
    .reduce((sum, o) => sum + parseFloat(o.amount), 0);

  // Determinar Serie y Número automático según tipo
  const currentSerial = setupData.serials.find(s => s.voucher_type === voucherType);
  const displaySerial = currentSerial ? `${currentSerial.series}-${String(currentSerial.next_number).padStart(8, '0')}` : 'SIN SERIE';

  // Handlers
  const handleSearch = async () => {
    setMessage(null);
    setLoading(true);
    setMember(null);
    setOrders([]);
    setSelectedOrders([]);
    
    const res = await getPendingOrdersByDni(dni);
    setLoading(false);

    if (res.error) {
      setMessage({ type: 'error', text: res.error });
    } else {
      setMember(res.member);
      setOrders(res.orders);
      // Auto-llenar datos para Boleta
      if (res.member) {
        setReceiverDocNumber(res.member.dni);
      }
    }
  };

  const toggleOrder = (orderId: string) => {
    setSelectedOrders(prev => 
      prev.includes(orderId) ? prev.filter(id => id !== orderId) : [...prev, orderId]
    );
  };

  const handlePayment = async (formData: FormData) => {
    if (selectedOrders.length === 0) {
      setMessage({ type: 'error', text: "Seleccione al menos una orden." });
      return;
    }
    
    setLoading(true);
    setMessage(null);
    
    // Añadimos datos extra al formData
    formData.set('selected_orders', JSON.stringify(selectedOrders));
    formData.set('total_amount', totalAmount.toString());
    formData.set('voucher_type', voucherType);
    formData.set('receiver_doc_type', receiverDocType);
    formData.set('receiver_doc_number', receiverDocNumber);

    const res = await processPayment(formData);
    
    setLoading(false);

    if (res.success) {
      setMessage({ type: 'success', text: res.message || "Pago procesado." });
      // Resetear búsqueda
      setMember(null);
      setOrders([]);
      setSelectedOrders([]);
      setDni('');
    } else {
      setMessage({ type: 'error', text: res.error || "Error desconocido." });
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      
      {/* Panel Izquierdo: Búsqueda y Órdenes */}
      <div className="lg:col-span-2 space-y-4">
        
        {/* Buscador */}
        <div className="bg-white p-4 rounded-lg shadow-sm border flex gap-2">
          <input 
            type="text" 
            value={dni}
            onChange={(e) => setDni(e.target.value)}
            placeholder="Ingrese DNI del miembro" 
            className="flex-1 border p-2 rounded focus:ring-2 focus:ring-blue-500 outline-none"
          />
          <button 
            onClick={handleSearch} 
            disabled={loading}
            className="bg-blue-600 text-white px-6 py-2 rounded font-medium hover:bg-blue-700 disabled:opacity-50"
          >
            {loading ? 'Buscando...' : 'Buscar'}
          </button>
        </div>

        {/* Mensajes */}
        {message && (
          <div className={`p-3 rounded text-sm ${message.type === 'success' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
            {message.text}
          </div>
        )}

        {/* Resultados (Órdenes) */}
        {member && (
          <div className="bg-white rounded-lg shadow-sm border overflow-hidden">
            <div className="bg-gray-50 p-3 border-b">
              <h3 className="font-bold text-gray-800">{member.first_name} {member.last_name}</h3>
              <p className="text-xs text-gray-500">DNI: {member.dni}</p>
            </div>
            
            {orders.length === 0 ? (
              <p className="p-6 text-center text-gray-400">Sin órdenes pendientes.</p>
            ) : (
              <form action={handlePayment}>
                <input type="hidden" name="member_id" value={member.id} />
                
                <ul className="divide-y">
                  {orders.map((order) => (
                    <li key={order.id} className="p-3 flex items-center justify-between hover:bg-gray-50">
                      <label className="flex items-center gap-3 cursor-pointer flex-1">
                        <input 
                          type="checkbox" 
                          checked={selectedOrders.includes(order.id)}
                          onChange={() => toggleOrder(order.id)}
                          className="w-5 h-5 text-blue-600 rounded border-gray-300 focus:ring-blue-500"
                        />
                        <div>
                          <p className="font-medium text-sm text-gray-800">{order.description}</p>
                          <p className="text-xs text-gray-400">{new Date(order.created_at).toLocaleDateString()}</p>
                        </div>
                      </label>
                      <span className="font-bold text-gray-800">S/. {order.amount}</span>
                    </li>
                  ))}
                </ul>

                {/* Sección de Pago (Abajo) */}
                <div className="bg-gray-50 p-4 border-t mt-2">
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                      {/* Tipo Comprobante */}
                      <div>
                        <label className="block text-xs font-medium text-gray-600 mb-1">Tipo Comprobante</label>
                        <select 
                          value={voucherType} 
                          onChange={(e) => setVoucherType(e.target.value)}
                          name="voucher_type" // Se enviará en form, pero lo manejamos por state para calcular serie
                          className="w-full border p-2 rounded bg-white text-sm"
                        >
                          <option value="Boleta">Boleta</option>
                          <option value="Factura">Factura</option>
                        </select>
                      </div>

                      {/* Datos Cliente */}
                      <div>
                        <label className="block text-xs font-medium text-gray-600 mb-1">Doc. Receptor</label>
                        <div className="flex gap-2">
                          <select 
                            value={receiverDocType} 
                            onChange={(e) => setReceiverDocType(e.target.value)}
                            className="w-1/3 border p-2 rounded bg-white text-sm"
                          >
                            <option value="DNI">DNI</option>
                            <option value="RUC">RUC</option>
                          </select>
                          <input 
                            type="text" 
                            value={receiverDocNumber}
                            onChange={(e) => setReceiverDocNumber(e.target.value)}
                            name="receiver_doc_number"
                            className="flex-1 border p-2 rounded text-sm"
                            required
                          />
                        </div>
                      </div>
                   </div>

                   {/* Resumen Pago */}
                   <div className="flex items-end justify-between border-t pt-4">
                      <div className="text-xs text-gray-500">
                        <p>Emisor: <span className="font-medium">{setupData.company?.ruc}</span></p>
                        <p>Comprobante: <span className="font-bold text-blue-700">{displaySerial}</span></p>
                      </div>
                      <div className="text-right">
                        <p className="text-xs text-gray-500 uppercase">Total a Pagar</p>
                        <p className="text-3xl font-bold text-gray-900">S/. {totalAmount.toFixed(2)}</p>
                      </div>
                   </div>

                   <button 
                      type="submit" 
                      disabled={loading || selectedOrders.length === 0}
                      className="mt-4 w-full bg-green-600 text-white py-3 rounded font-bold text-lg hover:bg-green-700 disabled:opacity-50 transition-colors"
                    >
                      {loading ? 'Procesando...' : 'Confirmar y Cobrar'}
                   </button>
                </div>
              </form>
            )}
          </div>
        )}
      </div>

      {/* Panel Derecho: Info Rápida (Opcional) */}
      <div className="space-y-4">
         <div className="bg-white p-4 rounded-lg shadow-sm border">
            <h4 className="font-semibold text-sm mb-2 text-gray-700">Instrucciones</h4>
            <ul className="text-xs text-gray-500 space-y-1">
              <li>1. Buscar por DNI.</li>
              <li>2. Seleccionar órdenes a cobrar.</li>
              <li>3. Verificar tipo de comprobante.</li>
              <li>4. Confirmar pago.</li>
            </ul>
         </div>
      </div>
    </div>
  );
}
```

### Resumen de Funcionalidad
1.  **Automatización:** Al seleccionar "Boleta" o "Factura", el sistema muestra automáticamente qué serie y número tocará (ej: `B001-0000124`), asustando al usuario si la serie no existe.
2.  **Datos de Empresa:** El RUC se muestra automáticamente basado en la configuración (`core.company_settings`).
3.  **Multi-Órdenes:** El Cajero puede seleccionar varias deudas (Membresía + PT + Nutrición) y pagarlas en un solo comprobante.

¿Probamos este módulo?

El mensaje "S/N" significa que la **inserción en la tabla de órdenes de pago falló**. Como en el código anterior pusimos que si falla, solo registre el error en consola pero no detenga la venta, el flujo siguió y te mostró "S/N" (Sin Número).

La causa más probable es que tengas **RLS (Row Level Security) activado** en la tabla `finance.payment_transactions` y no hayas creado una política que permita insertar a los usuarios (incluso siendo admins).

### Solución Rápida

Verifica en tu terminal de VS Code (donde corre `npm run dev`) el mensaje de error exacto. Mientras tanto, para solucionarlo de inmediato, ve al **SQL Editor** de Supabase y ejecuta esto para permitir el acceso a las tablas de finanzas:

```sql
-- Desactivar RLS temporalmente para desarrollo en tablas de finanzas
ALTER TABLE finance.payment_transactions DISABLE ROW LEVEL SECURITY;
ALTER TABLE finance.invoices DISABLE ROW LEVEL SECURITY;
ALTER TABLE finance.invoice_serials DISABLE ROW LEVEL SECURITY;

-- Si prefieres dejar RLS activado, necesitarías políticas como esta:
-- CREATE POLICY "Allow insert for authenticated users" ON finance.payment_transactions FOR INSERT TO authenticated WITH CHECK (true);
```

### Corrección Adicional en Código

Además, vamos a mejorar el código para que si falla el pago, te alerte claramente en la pantalla y no diga "S/N".

Modifica la sección **5. Generar Orden de Pago** en tu archivo `app/crm/leads/actions.ts` para que se vea así:

```typescript
  // 5. Generar Orden de Pago (Finance)
  const { data: transaction, error: paymentError } = await supabase
    .schema('finance')
    .from('payment_transactions')
    .insert({
      member_id: newMember.id,
      contract_id: newContract.id,
      amount: plan.price,
      currency: 'PEN',
      status: 'pending',
      description: `Plan: ${plan.name} (${plan.sku_code})`,
      created_by: context?.id
    })
    .select('id')
    .single();

  if (paymentError) {
    console.error("Error CRÍTICO generando orden de pago:", paymentError);
    // Retornamos error para que el FC sepa que algo falló
    return { error: "Venta registrada pero ERROR al generar orden de pago. Revise consola." };
  }
```

Al ejecutar el SQL para desactivar RLS, la orden debería generarse con un ID (UUID largo) y el log mostrará algo como `Orden #A1B2C3D4` en lugar de `S/N`.

¡Claro que sí! Tener un correlativo legible (ej. ORD-0001, ORD-0002) es mucho mejor para la operación que un UUID largo. Además, facilita la búsqueda rápida en caja.

### Paso 1: Crear Secuencia y Actualizar Tabla

Vamos a crear una secuencia automática en Postgres para generar estos números sin preocuparnos por concurrencia o errores manuales.

Ejecuta esto en tu **SQL Editor** de Supabase:

```sql
-- 1. Crear la secuencia (empezará en 1, pero puedes cambiarlo)
CREATE SEQUENCE IF NOT EXISTS finance.order_number_seq START 1;

-- 2. Agregar la columna 'order_number' a la tabla de transacciones
ALTER TABLE finance.payment_transactions 
ADD COLUMN order_number integer UNIQUE;

-- 3. Configurar el valor por defecto para que sea automático
ALTER TABLE finance.payment_transactions 
ALTER COLUMN order_number SET DEFAULT nextval('finance.order_number_seq');

-- 4. (Opcional) Si usas RLS, asegúrate de dar permisos sobre la secuencia
GRANT USAGE, SELECT ON SEQUENCE finance.order_number_seq TO authenticated;
GRANT USAGE, SELECT ON SEQUENCE finance.order_number_seq TO anon;
GRANT USAGE, SELECT ON SEQUENCE finance.order_number_seq TO service_role;
```

### Paso 2: Actualizar el Código de Venta (`app/crm/leads/actions.ts`)

Ahora modificamos la función `closeSale` para que capture este número generado automáticamente y lo muestre en los logs.

**Busca la sección "5. Generar Orden de Pago" y reemplázala por esta:**

```typescript
  // 5. Generar Orden de Pago (Finance) con Número Automático
  const { data: transaction, error: paymentError } = await supabase
    .schema('finance')
    .from('payment_transactions')
    .insert({
      member_id: newMember.id,
      contract_id: newContract.id,
      amount: plan.price,
      currency: 'PEN',
      status: 'pending',
      description: `Plan: ${plan.name} (${plan.sku_code})`,
      created_by: context?.id
      // Nota: No enviamos 'order_number', la BD lo genera solo
    })
    .select('id, order_number') // Pedimos que nos devuelva el número generado
    .single();

  if (paymentError) {
    console.error("Error CRÍTICO generando orden de pago:", paymentError);
    // Podrías hacer rollback aquí si es crítico
    return { error: "Error al generar orden de pago. Revise consola." };
  }
  
  // Formatear el número para mostrar (ej. ORD-0005)
  const displayOrderNumber = transaction?.order_number 
    ? `ORD-${String(transaction.order_number).padStart(5, '0')}` 
    : 'S/N';
```

**Luego, actualiza la sección de Logs (Paso 7) para usar `displayOrderNumber`:**

```typescript
  // 7. REGISTRO DE LOGS DETALLADOS
  
  // Log en el Lead (CRM) - Para el FC
  await supabase.schema('crm').from('follow_ups').insert({
    lead_id: leadId,
    notes: `VENTA REGISTRADA. Se generó Orden de Pago #${displayOrderNumber}. \nACCIONES: Enviar a Caja a cancelar. Imprimir Acuerdo de Normas.`,
    task_type: 'venta',
    status: 'completed',
    assigned_to: context?.profileId,
    due_date: new Date().toISOString(),
    completed_at: new Date().toISOString()
  });

  // Log en el Miembro (Members)
  await supabase.schema('members').from('logs').insert({
    member_id: newMember.id,
    created_by: context?.id,
    log_type: 'sales_order',
    content: `Contrato creado: ${plan.name}. Orden #${displayOrderNumber} generada pendiente de pago.`
  });
```

**Ventajas de este enfoque:**
1.  **Automático:** No necesitas calcular nada en el código, Postgres asigna el siguiente número solo.
2.  **Seguro:** Evita duplicados aunque dos personas vendan al mismo tiempo.
3.  **Legible:** El FC verá "Orden #ORD-0001", "Orden #ORD-0002", etc.

¿Te parece bien esta implementación?

Entendido. Mantendremos la misma arquitectura robusta que usamos para las facturas: una tabla de configuración de series por sede. Esto asegura que no haya conflictos si dos sedes generan órdenes al mismo tiempo.

### Paso 1: Script SQL (Tablas de Configuración de Órdenes)

Ejecuta esto en tu base de datos para crear la tabla de series de órdenes y agregar la columna correspondiente.

```sql
-- 1. Crear tabla de Series de Órdenes por Sede
CREATE TABLE finance.order_serials (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  local_id integer NOT NULL, -- Relación con la sede
  series text NOT NULL, -- Prefijo de la serie (ej: 'OR001')
  next_number integer DEFAULT 1, -- Siguiente correlativo
  is_active boolean DEFAULT true,
  created_at timestamp with time zone DEFAULT now(),
  UNIQUE (local_id) -- Una sede generalmente maneja una única serie de órdenes internas
);

-- 2. Agregar columna para guardar el código completo (ej: 'OR001-00001')
ALTER TABLE finance.payment_transactions 
ADD COLUMN order_code text UNIQUE;

-- 3. Insertar datos de ejemplo (Sede 1 empieza con OR001)
-- Ajusta el local_id según tus sedes existentes
INSERT INTO finance.order_serials (local_id, series, next_number) VALUES
(1, 'OR001', 1);
```

### Paso 2: Actualizar `app/crm/leads/actions.ts`

Ahora modificamos la función `closeSale` para generar el código `Serie-Correlativo` automáticamente.

Busca la sección **"5. Generar Orden de Pago (Finance)"** en tu función `closeSale` y reemplázala por esta lógica:

```typescript
  // ... (código anterior: creación de miembro y contrato) ...

  // 5. Generar Orden de Pago con Formato Serie-Correlativo
  
  // A. Obtener la configuración de series para esta sede
  const { data: serialConfig, error: serialError } = await supabase
    .schema('finance')
    .from('order_serials')
    .select('*')
    .eq('local_id', Number(localId))
    .eq('is_active', true)
    .single();

  if (!serialConfig || serialError) {
    // Si no hay config, no podemos generar la orden correctamente
    return { error: `No hay serie de orden configurada para la sede ${localId}` };
  }

  const currentNumber = serialConfig.next_number;
  const series = serialConfig.series;
  const formattedNumber = String(currentNumber).padStart(5, '0'); // Formato: 00001
  const fullOrderCode = `${series}-${formattedNumber}`; // Resultado: OR001-00001

  // B. Insertar la Orden con el código generado
  const { data: transaction, error: paymentError } = await supabase
    .schema('finance')
    .from('payment_transactions')
    .insert({
      member_id: newMember.id,
      contract_id: newContract.id,
      amount: plan.price,
      currency: 'PEN',
      status: 'pending',
      description: `Plan: ${plan.name} (${plan.sku_code})`,
      created_by: context?.id,
      order_code: fullOrderCode // Guardamos el código completo
    })
    .select('id, order_code')
    .single();

  if (paymentError) {
    console.error("Error generando orden:", paymentError);
    return { error: "Error al generar la orden de pago." };
  }

  // C. Actualizar el correlativo en la tabla de configuración
  // Incrementamos el contador para la próxima venta
  await supabase
    .schema('finance')
    .from('order_serials')
    .update({ next_number: currentNumber + 1 })
    .eq('id', serialConfig.id);

  // 6. Actualizar Lead
  await supabase.schema('crm').from('leads').update({ status: 'converted' }).eq('id', leadId);

  // 7. Logs (Usamos el fullOrderCode)
  await supabase.schema('crm').from('follow_ups').insert({
    lead_id: leadId,
    notes: `VENTA REGISTRADA. Orden #${fullOrderCode}. \nACCIONES: Enviar a Caja a cancelar.`,
    task_type: 'venta',
    status: 'completed',
    assigned_to: context?.profileId,
    due_date: new Date().toISOString(),
    completed_at: new Date().toISOString()
  });

  await supabase.schema('members').from('logs').insert({
    member_id: newMember.id,
    created_by: context?.id,
    log_type: 'sales_order',
    content: `Contrato creado: ${plan.name}. Orden #${fullOrderCode} generada.`
  });

  // ... (return final) ...
```

**Resultado:**
Ahora, cuando el FC venda, el sistema generará automáticamente códigos como:
*   Sede 1: `OR001-00001`, `OR001-00002`...
*   Sede 2 (si la configuras): `OR002-00001`...

Esto aparece impreso en el log y el FC puede decirle al cliente: *"Por favor, cancele la orden **OR001-00005** en caja"*.

¿Te parece correcta esta implementación?

Aquí tienes las actualizaciones solicitadas.

### 1. Actualizar `app/crm/leads/actions.ts`

He actualizado la función `closeSale` para que busque la serie configurada, genere el código completo (ej. `OR001-00001`) y actualice el correlativo automáticamente.

```typescript
'use server';

import { createClient } from '@/utils/supabase/server';
import { cookies } from 'next/headers';
import { getUserContext } from '@/app/actions';
import { revalidatePath } from 'next/cache';

// ... (Mantén tus otras funciones como getMyAssignedLeads, searchLeads, etc.)

// --- ACCIÓN: Cerrar Venta (Generar Orden de Pago con Código) ---
export async function closeSale(formData: FormData) {
  const supabase = await createClient();
  const context = await getUserContext();
  const cookieStore = await cookies();

  const leadId = formData.get('lead_id') as string;
  const planId = formData.get('plan_id') as string;
  const startDateString = formData.get('start_date') as string;
  const localId = cookieStore.get('current_local_id')?.value;

  // 1. Obtener Lead y Plan
  const { data: lead } = await supabase.schema('crm').from('leads').select('*').eq('id', leadId).single();
  if (!lead) return { error: "Lead no encontrado" };

  const { data: plan } = await supabase.schema('sales').from('plans').select('*').eq('id', planId).single();
  if (!plan) return { error: "Plan no encontrado" };

  // 2. Cálculos de Fecha
  const purchaseDate = new Date();
  const startDate = startDateString ? new Date(startDateString + "T00:00:00") : new Date();
  if (isNaN(startDate.getTime())) return { error: "Fecha de inicio inválida." };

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
      first_name: lead.first_name, last_name: lead.last_name, dni: lead.dni,
      email: lead.email, phone_1: lead.phone, lead_id: lead.id,
      local_id: Number(localId || 1), status: 'active', nationality: 'PERUANA', user_id: null,
    })
    .select('id')
    .single();

  if (memberError) return { error: "Error creando miembro: " + memberError.message };

  // 4. Crear Contrato (Estado: Pendiente de Pago)
  const { data: newContract, error: contractError } = await supabase
    .schema('sales')
    .from('contracts')
    .insert({
      member_id: newMember.id, local_id: Number(localId), plan_id: plan.id,
      plan_sku: plan.sku_code, plan_snapshot: plan,
      purchase_date: purchaseDate.toISOString(),
      start_date: startDate.toISOString(), end_date: endDate.toISOString(),
      status: 'pending_payment', 
      paid_amount: 0,
      bonus_days: bonus,
      remaining_sessions: remainingSessions,
      allowed_freeze_days: plan.freezing_days || 0,
      selling_fc_id: context?.profileId,
    })
    .select('id')
    .single();

  if (contractError) {
    await supabase.schema('members').from('members').delete().eq('id', newMember.id);
    return { error: "Error creando contrato: " + contractError.message };
  }

  // 5. GENERAR CÓDIGO DE ORDEN (Serie + Correlativo)
  // Buscar configuración de la serie para la sede actual
  const { data: serialConfig, error: serialError } = await supabase
    .schema('finance')
    .from('order_serials')
    .select('*')
    .eq('local_id', Number(localId))
    .eq('is_active', true)
    .single();

  if (!serialConfig || serialError) {
    // Si no hay serie, usamos fallback para no detener la venta, pero avisamos
    console.error("ALERTA: No hay serie de orden configurada para sede " + localId);
  }

  let fullOrderCode = "S/N";
  let currentSerialId = null;
  let nextNum = 1;

  if (serialConfig) {
    const series = serialConfig.series;
    nextNum = serialConfig.next_number;
    const formattedNum = String(nextNum).padStart(5, '0');
    fullOrderCode = `${series}-${formattedNum}`;
    currentSerialId = serialConfig.id;
  }

  // 6. Insertar Orden de Pago
  const { data: transaction, error: paymentError } = await supabase
    .schema('finance')
    .from('payment_transactions')
    .insert({
      member_id: newMember.id,
      contract_id: newContract.id,
      amount: plan.price,
      currency: 'PEN',
      status: 'pending',
      description: `Plan: ${plan.name} (${plan.sku_code})`,
      created_by: context?.id,
      order_code: fullOrderCode
    })
    .select('id, order_code')
    .single();

  if (paymentError) {
    console.error("Error CRÍTICO generando orden de pago:", paymentError);
    return { error: "Error al generar orden de pago." };
  }

  // 7. Actualizar Correlativo en la tabla de configuración
  if (currentSerialId) {
    await supabase
      .schema('finance')
      .from('order_serials')
      .update({ next_number: nextNum + 1 })
      .eq('id', currentSerialId);
  }

  // 8. Actualizar Lead
  await supabase.schema('crm').from('leads').update({ status: 'converted' }).eq('id', leadId);

  // 9. Logs
  await supabase.schema('crm').from('follow_ups').insert({
    lead_id: leadId,
    notes: `VENTA REGISTRADA. Orden #${fullOrderCode}. \nACCIONES: Enviar a Caja a cancelar.`,
    task_type: 'venta',
    status: 'completed',
    assigned_to: context?.profileId,
    due_date: new Date().toISOString(),
    completed_at: new Date().toISOString()
  });

  await supabase.schema('members').from('logs').insert({
    member_id: newMember.id,
    created_by: context?.id,
    log_type: 'sales_order',
    content: `Contrato creado: ${plan.name}. Orden #${fullOrderCode} generada.`
  });

  revalidatePath('/crm/leads');
  revalidatePath('/members');
  
  return { success: true, memberId: newMember.id };
}

// ... (Mantén el resto de tus funciones: getAvailablePlans, etc.)
```

---

### 2. Actualizar Navegación (`components/Navbar.tsx`)

Para acceder a Caja y a los Miembros, necesitamos agregar esos enlaces en la barra de navegación.

```typescript
import Link from 'next/link';
import { getUserContext } from '@/app/actions';

export default async function Navbar() {
  const userContext = await getUserContext();

  return (
    <nav className="bg-gray-800 text-white p-4 shadow-md">
      <div className="container mx-auto flex justify-between items-center">
        
        {/* Izquierda: Links */}
        <div className="flex gap-4 items-center">
          <Link href="/" className="font-bold text-lg hover:text-gray-300">
            CRM Gym
          </Link>
          
          {userContext && userContext.roleName !== 'member' && (
            <>
              {/* FC Links */}
              {['fc', 'head_sales', 'admin'].includes(userContext.roleName) && (
                <Link href="/crm/leads" className="hover:text-gray-300 text-sm">
                  Prospectos
                </Link>
              )}

              {/* Counter/Caja Links */}
              {['counter', 'admin'].includes(userContext.roleName) && (
                <>
                  <Link href="/counter" className="hover:text-gray-300 text-sm">
                    Counter
                  </Link>
                  <Link href="/caja" className="hover:text-gray-300 text-sm">
                    Caja
                  </Link>
                </>
              )}

              {/* Miembros (Todos los roles staff) */}
              <Link href="/members" className="hover:text-gray-300 text-sm">
                Miembros
              </Link>
            </>
          )}
        </div>

        {/* Derecha: Contexto Usuario */}
        <div className="flex items-center gap-4 text-sm">
          {userContext ? (
            <>
              <div className="text-right border-r border-gray-600 pr-4">
                <p className="font-semibold">{userContext.name}</p>
                <p className="text-xs text-gray-400">
                  {userContext.roleName} | {userContext.localName}
                </p>
              </div>
              
              <Link href="/select-local" className="text-blue-400 hover:text-blue-300 text-xs">
                Cambiar Sede
              </Link>
              
              <form action="/auth/signout" method="post">
                 <button type="submit" className="text-red-400 hover:text-red-300 text-xs">
                   Salir
                 </button>
              </form>
            </>
          ) : (
            <Link href="/login" className="bg-blue-500 px-3 py-1 rounded text-sm">
              Login
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
}
```

---

### 3. Crear Vista de Miembros (`app/members/page.tsx`)

Finalmente, una página simple para buscar y ver los datos del miembro.

```typescript
import { createClient } from '@/utils/supabase/server';
import MemberProfile from '@/app/components/MemberProfile';

export default async function MembersPage({ searchParams }: { searchParams: { dni?: string } }) {
  const supabase = await createClient();
  let memberData = null;
  let error = null;

  // Si hay DNI en la URL, buscamos
  const queryDni = searchParams.dni;
  if (queryDni) {
    const { data, error: err } = await supabase
      .schema('members')
      .from('members')
      .select('id')
      .eq('dni', queryDni)
      .maybeSingle();
    
    if (err) error = err.message;
    if (!data) error = "Miembro no encontrado";
    memberData = data;
  }

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Directorio de Miembros</h1>
      
      {/* Formulario de búsqueda simple */}
      <form className="flex gap-2 mb-6">
        <input 
          type="text" 
          name="dni" 
          placeholder="Buscar por DNI..." 
          defaultValue={queryDni || ''}
          className="border p-2 rounded w-64"
        />
        <button type="submit" className="bg-gray-800 text-white px-4 rounded">Buscar</button>
      </form>

      {error && <p className="text-red-500">{error}</p>}
      
      {/* Si encontramos un miembro, mostramos su perfil */}
      {memberData && (
        <div className="bg-white p-6 rounded-lg shadow border">
            <MemberProfile memberId={memberData.id} />
        </div>
      )}
      
      {!memberData && !error && (
        <div className="text-center text-gray-400 py-10 border rounded bg-gray-50">
            Ingrese un DNI para ver la información del miembro.
        </div>
      )}
    </div>
  );
}
```

Con esto:
1.  Las ventas generarán códigos legibles (`OR001-00001`).
2.  El Cajero y el Counter tendrán sus propios enlaces en el menú.
3.  Podrás buscar y ver los datos completos de cualquier miembro.

Entendido. Vamos a corregir estos puntos uno a uno para dejar el sistema consistente.

### 1. Correcciones en la Base de Datos (SQL)

Primero, vamos a limpiar el ENUM de estados para que coincida con tu nuevo flujo y asegurar que la tabla `finance.invoice_serials` tenga datos por defecto para evitar errores en Caja.

Ejecuta esto en Supabase SQL Editor:

```sql
-- 1. Actualizar estados existentes que sean 'qualifid' o 'lost' a 'new' o 'contacted' para limpiar
UPDATE crm.leads SET status = 'new' WHERE status IN ('qualifid', 'lost');

-- 2. Si puedes modificar el ENUM, ejecuta esto (puede fallar si hay dependencias, si falla no te preocupes, la lógica en código lo manejará)
-- ALTER TYPE crm.lead_status RENAME TO old_lead_status;
-- CREATE TYPE crm.lead_status AS ENUM ('new', 'contacted', 'converted');
-- (Recomiendo manejarlo por código por ahora para no romper vistas existentes)

-- 3. Insertar configuración por defecto para Caja (si no existe)
-- Esto evita el error de "Serie no configurada"
INSERT INTO finance.invoice_serials (local_id, voucher_type, series, next_number)
SELECT id, 'Boleta', 'B00' || id, 1 
FROM core.locations
WHERE NOT EXISTS (SELECT 1 FROM finance.invoice_serials WHERE local_id = core.locations.id);
```

### 2. Corregir Estado "Contacted" en `app/crm/leads/actions.ts`

Actualizaremos la función `addFollowUp` para que cambie el estado del lead automáticamente a `contacted` si es que estaba en `new`.

Busca la función `addFollowUp` y reemplázala:

```typescript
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
```

### 3. Corregir Creación de Lead por FC (`app/crm/leads/LeadManager.tsx`)

Agregaremos el campo `document_type` al formulario para que se guarde correctamente.

**Actualiza la sección del formulario (busca el bloque donde están los inputs):**

```typescript
                    {/* Formulario de Datos (Aparece en Nuevo o Editar) */}
                    {(mode === 'new' || mode === 'edit') && validationStatus !== 'found_member' && (
                        <form action={handleSave} className="space-y-3 bg-gray-50 p-4 rounded border">
                            <input type="hidden" name="id" value={selectedLead?.id || ''} />
                            
                            {/* Fila DNI y Tipo Doc */}
                            <div className="flex gap-3">
                                <div className="w-1/3">
                                    <label className="block text-xs font-medium text-gray-600 mb-1">Tipo Doc.</label>
                                    <select 
                                        name="document_type" 
                                        defaultValue={selectedLead?.document_type || 'DNI'}
                                        className="w-full border p-2 rounded bg-white"
                                    >
                                        <option value="DNI">DNI</option>
                                        <option value="CE">CE</option>
                                        <option value="PASS">Pasaporte</option>
                                    </select>
                                </div>
                                <div className="flex-1">
                                    <label className="block text-xs font-medium text-gray-600 mb-1">Nro. Documento</label>
                                    <input 
                                        name="dni" 
                                        defaultValue={selectedLead?.dni || ''} 
                                        className="w-full border p-2 rounded bg-gray-100" 
                                        required 
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <input name="first_name" defaultValue={selectedLead?.first_name || ''} placeholder="Nombres" className="border p-2 rounded" required />
                                <input name="last_name" defaultValue={selectedLead?.last_name || ''} placeholder="Apellidos" className="border p-2 rounded" required />
                            </div>
                            <input name="phone" defaultValue={selectedLead?.phone || ''} placeholder="Teléfono" className="w-full border p-2 rounded" />
                            <input name="email" defaultValue={selectedLead?.email || ''} placeholder="Email" className="w-full border p-2 rounded" />
                            <textarea name="notes" defaultValue={selectedLead?.notes || ''} placeholder="Notas iniciales" className="w-full border p-2 rounded"></textarea>
                            
                            <button type="submit" className="w-full bg-green-600 text-white py-2 rounded font-bold hover:bg-green-700">
                                {mode === 'new' ? 'Crear Prospecto' : 'Guardar Cambios'}
                            </button>
                        </form>
                    )}
```

*Nota: Asegúrate de que tu función `createLeadByFC` en actions.ts reciba `document_type` del formData.*

### 4. Solucionar Error en Caja (`app/caja/CajaClient.tsx`)

El error "por que no tengo ninguna orden" sucede porque el sistema intenta acceder a propiedades de `setupData` que pueden estar vacías si no hay configuración inicial. Vamos a hacer el componente más robusto.

Reemplaza el inicio del componente `CajaClient` (la parte del renderizado) por este código seguro:

```typescript
'use client';

import { useState } from 'react';
import { getPendingOrdersByDni, processPayment } from './actions';

interface SetupData {
  company: any;
  serials: any[];
}

export default function CajaClient({ setupData }: { setupData: SetupData }) {
  // ... (Estados y Handlers se mantienen igual) ...
  
  // Validación inicial de datos
  if (!setupData) {
    return <div className="text-red-500 p-4">Error: No se pudo cargar la configuración de la empresa.</div>;
  }
  
  const company = setupData.company || { ruc: 'SIN RUC' };
  const serials = setupData.serials || [];

  // Dentro del return, al mostrar la serie:
  const currentSerial = serials.find(s => s.voucher_type === voucherType);
  const displaySerial = currentSerial ? `${currentSerial.series}-${String(currentSerial.next_number).padStart(8, '0')}` : 'CONFIGURAR SERIE';

  return (
    // ... (Resto del JSX que te di anteriormente) ...
    // Asegúrate de usar {company.ruc} y {displaySerial} dentro del JSX
  );
}
```

Con estos cambios:
1.  El estado del Lead pasará a "Contactado" automáticamente al hacer el primer seguimiento.
2.  El FC podrá seleccionar el tipo de documento al crear un lead.
3.  La Caja no mostrará errores crudos si faltan datos, sino mensajes claros.

Este error es genérico y puede deberse a dos causas principales que hemos tocado antes. Por favor, revisa lo siguiente para solucionarlo:

### 1. Revisar la Consola del Servidor
En tu terminal de VS Code (donde corre `npm run dev`), debe aparecer el mensaje **"Error CRÍTICO generando orden de pago:"** seguido del detalle técnico.
*   Si dice `column "order_code" of relation "payment_transactions" does not exist`, te falta ejecutar el SQL del paso anterior.
*   Si dice `new row violates row-level security policy`, es un problema de permisos.

### 2. Ejecutar SQL Faltante (Solución Probable)

Es muy probable que te falte la columna `order_code` en la tabla o los permisos necesarios. Ejecuta esto en tu **SQL Editor** de Supabase para asegurar que la tabla esté lista:

```sql
-- 1. Agregar la columna order_code si no existe
ALTER TABLE finance.payment_transactions 
ADD COLUMN IF NOT EXISTS order_code text UNIQUE;

-- 2. Agregar la columna created_by si no existe (por seguridad)
ALTER TABLE finance.payment_transactions 
ADD COLUMN IF NOT EXISTS created_by uuid;

-- 3. Desactivar RLS para desarrollo (Soluciona errores de permisos)
ALTER TABLE finance.payment_transactions DISABLE ROW LEVEL SECURITY;
ALTER TABLE finance.invoices DISABLE ROW LEVEL SECURITY;
ALTER TABLE finance.invoice_serials DISABLE ROW LEVEL SECURITY;
ALTER TABLE finance.order_serials DISABLE ROW LEVEL SECURITY;

-- 4. Verificar que existe la secuencia de orden
CREATE SEQUENCE IF NOT EXISTS finance.order_number_seq START 1;
```

Después de ejecutar esto, intenta realizar la venta nuevamente. Si el error persiste, por favor copia y pega aquí el mensaje exacto que sale en tu terminal (consola del servidor).


El error ocurre porque la tabla de configuración `finance.order_serials` está vacía o no existe para tu sede, y el sistema intenta usar un código por defecto ("S/N"). Como "S/N" ya se usó en tu primera prueba, la base de datos rechaza el duplicado por la restricción `UNIQUE`.

Ejecuta este SQL en Supabase para solucionar la configuración inmediatamente:

```sql
-- 1. Crear la tabla si no existe
CREATE TABLE IF NOT EXISTS finance.order_serials (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  local_id integer NOT NULL,
  series text NOT NULL,
  next_number integer DEFAULT 1,
  is_active boolean DEFAULT true
);

-- 2. Insertar la configuración para tu Sede (ID 1)
-- Si tu sede tiene otro ID, cambia el '1' por el número correcto
INSERT INTO finance.order_serials (local_id, series, next_number)
VALUES (1, 'OR001', 1)
ON CONFLICT DO NOTHING;

-- 3. (Opcional) Si salesió el error de duplicado, puedes limpiar "S/N"
-- DELETE FROM finance.payment_transactions WHERE order_code = 'S/N';
```

**¿Cómo confirmar el error exacto?**
En tu terminal de VS Code (donde corre `npm run dev`), verás un mensaje como este:
`Error CRÍTICO generando orden de pago: { ... message: 'duplicate key value violates unique constraint ...' }`

Si después de ejecutar el SQL sigue fallando, por favor copia y pega aquí ese mensaje de la terminal para ver el error exacto de PostgreSQL.

¡Ese es el error exacto! El problema no es la consulta, sino que **Supabase no tiene expuesto el esquema `finance`** en su capa de API (PostgREST). Por seguridad, Supabase solo permite acceder por defecto a ciertos esquemas (`public`, `auth`, etc.), y `finance` no está en esa lista.

Para solucionarlo, debes exponer el esquema en la configuración de tu proyecto.

### Solución Paso a Paso:

1.  Ve a tu panel de **Supabase** en el navegador.
2.  En el menú lateral, haz clic en **Settings** (Configuración) -> **API**.
3.  Baja hasta la sección **"Exposed schemas"** (Esquemas expuestos).
4.  Verás una lista. Busca el esquema **`finance`** y actívalo (muévelo a la derecha o márcalo).
5.  Haz clic en **Save** (Guardar).

**Imagen de referencia conceptual:**
Deberías ver algo como:
*   `public` (Activo)
*   `graphql_public`
*   `sales`
*   `members`
*   `crm`
*   `iam`
*   `core`
*   `audit`
*   `ops`
*   **`finance`** <--- *Este debe estar activado/tildado.*

### ¿Por qué pasa esto?
Tu código `supabase.schema('finance')...` intenta usar la API de Supabase para llegar a la tabla. Si el esquema no está "expuesto" en la configuración API, el servidor rechaza la conexión con el error `Invalid schema: finance`.

Una vez que lo actives y guardes, intenta la venta de nuevo. Debería funcionar inmediatamente.

Tienes dos problemas críticos aquí:

1.  **Error de Permisos:** Aunque expusiste el esquema en la API, el rol de base de datos que usa tu código (`authenticated`) no tiene permisos explícitos para "entrar" al esquema `finance` y tocar sus tablas.
2.  **Integridad de Datos:** Como bien detectaste, si el proceso falla a mitad de camino, quedan miembros y contratos "basura" creados. Necesitamos implementar un mecanismo de **Rollback (Deshacer)**.

Aquí tienes la solución completa para ambos problemas.

### Paso 1: Solucionar Permisos de Base de Datos (SQL)

Ejecuta esto en el **SQL Editor** de Supabase para dar permisos al rol `authenticated` sobre el nuevo esquema:

```sql
-- 1. Dar permiso para usar el esquema finance
GRANT USAGE ON SCHEMA finance TO authenticated;

-- 2. Dar permisos sobre las tablas y secuencias dentro de finance
GRANT ALL ON ALL TABLES IN SCHEMA finance TO authenticated;
GRANT ALL ON ALL SEQUENCES IN SCHEMA finance TO authenticated;

-- 3. Asegurar que las tablas tengan RLS activado o desactivado según prefieras
-- Para desarrollo simple, lo desactivamos (como sugerí antes)
ALTER TABLE finance.payment_transactions DISABLE ROW LEVEL SECURITY;
ALTER TABLE finance.invoice_serials DISABLE ROW LEVEL SECURITY;
ALTER TABLE finance.order_serials DISABLE ROW LEVEL SECURITY;
```

### Paso 2: Implementar Rollback en `closeSale` (`app/crm/leads/actions.ts`)

Vamos a reescribir la función `closeSale` usando una estructura `try...catch` y un bloque de "limpieza". Si algo falla, el sistema borrará automáticamente el miembro y el contrato que acaba de crear para no dejar basura.

Reemplaza tu función `closeSale` completa por esta versión robusta:

```typescript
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
        first_name: lead.first_name, last_name: lead.last_name, dni: lead.dni,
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
```

**Resumen de cambios:**
1.  **Permisos SQL:** Solucionan el error `permission denied`.
2.  **Bloque Try-Catch:** Si algo falla, captura el error.
3.  **Rollback Automático:** Si falla, el sistema borra el contrato y el miembro que había creado, dejando la base de datos limpia como si nada hubiera pasado.

Prueba ejecutando el SQL primero y luego usando la nueva función.

Para reiniciar el contador de la secuencia `members.member_seq`, debes usar el comando SQL `ALTER SEQUENCE`.

Aquí tienes las opciones dependiendo de lo que necesites:

### Opción 1: Reiniciar a 1 (o al inicio)

Esto hará que el próximo miembro creado tenga el código `1` (o el valor inicial que tengas configurado). **Advertencia:** Si ya tienes miembros creados, esto causará errores de "duplicado" porque intentará volver a usar números que ya existen.

```sql
ALTER SEQUENCE members.member_seq RESTART WITH 1;
```

### Opción 2: Reiniciar en un número específico (Recomendado)

Si ya tienes datos y quieres que el contador empiece, por ejemplo, en el 1001, usa esta instrucción. El próximo miembro será el 1001.

```sql
-- Cambia 1001 por el número que desees
ALTER SEQUENCE members.member_seq RESTART WITH 1001;
```

### ¿Cómo saber en qué número va actualmente?

Puedes ejecutar esta consulta para ver el último valor usado y así decidir desde dónde reiniciarlo:

```sql
SELECT last_value FROM members.member_seq;
```

**Consejo:** Si estás en etapa de pruebas y quieres "limpiar" todo, asegúrate de borrar los miembros existentes antes de reiniciar la secuencia a 1 para evitar conflictos de duplicados.

Tenemos tres situaciones aquí:

1.  **El "Rollback" (Borrado Automático):** Como implementamos la seguridad de "deshacer cambios si falla", es muy probable que cuando te salió el error de permisos (`permission denied`), el sistema detectara el fallo y **borrara automáticamente el miembro y el contrato** que acababa de crear. Por eso el buscador no encuentra nada: el miembro fue eliminado para mantener la base de datos limpia.
2.  **Falta de `document_type`:** Tienes razón, en el código de `closeSale` olvidé pasar el tipo de documento del lead al miembro.
3.  **Visualización:** Al arreglar el código y volver a vender, debería aparecer el perfil automáticamente.

Aquí tienes la corrección para guardar el tipo de documento y asegurar la creación correcta.

### Solución: Actualizar `closeSale` en `app/crm/leads/actions.ts`

Busca la sección **"3. Crear Miembro"** dentro de la función `closeSale` y asegúrate de que el objeto de inserción se vea así (agregando `document_type`):

```typescript
    // 3. Crear Miembro
    const { data: newMember, error: memberError } = await supabase
      .schema('members')
      .from('members')
      .insert({
        first_name: lead.first_name, 
        last_name: lead.last_name, 
        dni: lead.dni,
        document_type: lead.document_type || 'DNI', // <--- CORRECCIÓN AÑADIDA
        email: lead.email, 
        phone_1: lead.phone, 
        lead_id: lead.id,
        local_id: Number(localId || 1), 
        status: 'active', 
        nationality: 'PERUANA', 
        user_id: null,
      })
      .select('id')
      .single();
```

### Pasos para Probar

1.  **Verifica Permios:** Asegúrate de haber ejecutado el `GRANT USAGE ON SCHEMA finance TO authenticated;` que te di en el mensaje anterior y que reiniciaste el servidor si fue necesario.
2.  **Ejecuta la Venta de Nuevo:** Como el intento anterior falló y se borró (rollback), el miembro "fantasma" ya no existe.
    *   Ve a un lead.
    *   Pulsa "Cerrar Venta".
    *   Selecciona el plan.
    *   Confirma.

**Esta vez debería funcionar porque:**
1.  Ya diste permisos a `finance` (el error de permisos desaparece).
2.  El código ya tiene `document_type` (los datos estarán completos).
3.  Al terminar, el sistema cambiará automáticamente a la vista de **Miembro** para que completes sus datos (Dirección, Contactos, etc.).

El problema más probable es que tengas **RLS (Row Level Security) activado** en la tabla `members.members`, pero sin políticas que permitan leer los datos. Por seguridad, Supabase bloquea la lectura si no hay políticas definidas, devolviendo un resultado vacío (por eso sale "Miembro no encontrado").

### Solución Inmediata (SQL)

Ejecuta esto en tu editor SQL para permitir la lectura y escritura en la tabla de miembros:

```sql
-- Desactivar RLS en tablas de miembros para desarrollo interno
ALTER TABLE members.members DISABLE ROW LEVEL SECURITY;
ALTER TABLE members.logs DISABLE ROW LEVEL SECURITY;

-- Si prefieres mantener RLS activado, necesitarías una política como esta:
-- CREATE POLICY "Allow all for authenticated users" ON members.members FOR ALL TO authenticated USING (true);
```

### Verificación Adicional

Si después de ejecutar el SQL anterior sigue sin funcionar, es posible que el formulario no esté enviando correctamente los datos. Verifica que la URL de tu navegador cambie al buscar.

Ejemplo:
*   Inicial: `http://localhost:3000/members`
*   Al buscar: `http://localhost:3000/members?dni=12345678`

Si la URL no cambia, hay un error en el HTML del formulario. Aquí tienes el código corregido y mejorado de `app/members/page.tsx` para asegurar que funcione:

**Archivo:** `app/members/page.tsx`

```typescript
import { createClient } from '@/utils/supabase/server';
import MemberProfile from '@/app/components/MemberProfile';

export default async function MembersPage({ searchParams }: { searchParams: { dni?: string } }) {
  const supabase = await createClient();
  let memberData = null;
  let errorMessage = null;

  // Obtenemos el DNI de los parámetros de la URL
  const queryDni = searchParams.dni;

  if (queryDni) {
    const { data, error } = await supabase
      .schema('members')
      .from('members')
      .select('id, first_name, last_name') // Pedimos algunos datos para confirmar
      .eq('dni', queryDni)
      .maybeSingle();
    
    if (error) {
      console.error("Error BD:", error);
      errorMessage = "Error de base de datos: " + error.message;
    }
    if (!data) {
      errorMessage = `No se encontró miembro con DNI: ${queryDni}`;
    } else {
      memberData = data;
    }
  }

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Directorio de Miembros</h1>
      
      {/* Formulario con método GET explícito */}
      <form method="GET" className="flex gap-2 mb-6">
        <input 
          type="text" 
          name="dni" 
          placeholder="Ingrese DNI del miembro..." 
          defaultValue={queryDni || ''}
          className="border p-2 rounded w-64 focus:ring-2 focus:ring-blue-500 outline-none"
        />
        <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">
          Buscar
        </button>
      </form>

      {/* Mensajes de Error */}
      {errorMessage && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
          {errorMessage}
        </div>
      )}
      
      {/* Perfil del Miembro */}
      {memberData && (
        <div className="bg-white p-6 rounded-lg shadow border mt-4">
            {/* Pasamos el ID al componente de perfil */}
            <MemberProfile memberId={memberData.id} />
        </div>
      )}
      
      {/* Estado Inicial */}
      {!memberData && !errorMessage && (
        <div className="text-center text-gray-400 py-10 border rounded bg-gray-50">
            Ingrese un DNI para ver la información del miembro.
        </div>
      )}
    </div>
  );
}
```

Prueba ejecutando primero el SQL para desactivar RLS y luego intenta buscar nuevamente. ¿Te aparecen los datos ahora?

Claro, aquí tienes la consulta SQL exacta que está ejecutando el código. Puedes probarla directamente en el **SQL Editor** de Supabase para ver si te devuelve datos.

Reemplaza `'12345678'` por un DNI real que tengas en tu tabla `members.members`.

```sql
SELECT id, first_name, last_name
FROM members.members
WHERE dni = '12345678';
```

### Consulta de Verificación (¿Existe el miembro?)

Si la consulta anterior no devuelve nada, prueba esta otra para ver si el miembro realmente existe en la base de datos (sin filtrar por DNI):

```sql
-- Ver los últimos 5 miembros creados
SELECT id, first_name, last_name, dni, created_at
FROM members.members
ORDER BY created_at DESC
LIMIT 5;
```

**Posibles causas si la primera query falla:**

1.  **RLS (Row Level Security):** Si está activado y no tienes políticas, la query devolverá vacía aunque el dato exista.
    *   *Solución:* `ALTER TABLE members.members DISABLE ROW LEVEL SECURITY;`
2.  **Schema incorrecto:** Asegúrate que la tabla esté dentro del schema `members` y no en `public`.
    *   *En el código usamos:* `.schema('members')`
3.  **DNI con espacios:** A veces los DNIs se guardan con espacios en blanco.
    *   *Prueba:* `WHERE dni LIKE '%12345678%'`

    Tienes toda la razón. El problema de que "no muestra datos" es por **Row Level Security (RLS)**. La query en el editor SQL funciona porque eres admin, pero la web usa permisos limitados.

Aquí tienes las soluciones completas para tus 3 puntos:

### 1. Solución Buscador Miembros (SQL)
Ejecuta esto para permitir la lectura:

```sql
-- Desactivar seguridad que bloquea la búsqueda
ALTER TABLE members.members DISABLE ROW LEVEL SECURITY;
ALTER TABLE members.logs DISABLE ROW LEVEL SECURITY;
```

### 2. Solución Falta Tipo de Documento (`app/crm/leads/actions.ts`)
En la función `closeSale`, busca el `insert` en `members.members` y agrega el campo:

```typescript
    const { data: newMember, error: memberError } = await supabase
      .schema('members')
      .from('members')
      .insert({
        first_name: lead.first_name, 
        last_name: lead.last_name, 
        dni: lead.dni,
        document_type: lead.document_type || 'DNI', // <--- AGREGAR ESTA LÍNEA
        email: lead.email, 
        phone_1: lead.phone, 
        lead_id: lead.id,
        local_id: Number(localId || 1), 
        status: 'active', 
        nationality: 'PERUANA', 
        user_id: null,
      })
      .select('id')
      .single();
```

### 3. Reiniciar Contador de Código Miembro (SQL)
```sql
-- Cambia 1001 por el número donde quieras que empiece
ALTER SEQUENCE members.member_seq RESTART WITH 1001;
```

---

### Siguiente Paso: Mejora de UI
Una vez que ejecutes el SQL del paso 1, la búsqueda funcionará y se cargará el componente `MemberProfile`. Si quieres que se vea como el de Leads (con pestañas y chat), necesitaremos actualizar el componente `MemberProfile` que creamos antes, pero primero confirma si **ya puedes ver los miembros** con estos cambios.

¿Funcionó la búsqueda después de ejecutar el `ALTER TABLE... DISABLE ROW LEVEL SECURITY`?

Entendido. Tienes toda la razón. El problema principal es que la interfaz de Miembros era una página estática simple, mientras que la de Leads es una aplicación dinámica completa (Client Component) que gestiona estado y layouts.

Vamos a reconstruir el módulo de Miembros para que sea idéntico al de Leads: **Lista izquierda + Detalle derecha con pestañas/formulario**.

### Paso 1: Crear Acciones de Miembros (`app/members/actions.ts`)

Primero, necesitamos las funciones de servidor específicas para buscar y actualizar miembros.

```typescript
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

  const updates = {
    phone_1: formData.get('phone_1'),
    phone_2: formData.get('phone_2'),
    email: formData.get('email'),
    address: formData.get('address'),
    district: formData.get('district'),
    emergency_contact_name: formData.get('emergency_contact_name'),
    emergency_contact_phone: formData.get('emergency_contact_phone'),
    date_of_birth: formData.get('date_of_birth'),
    updated_at: new Date().toISOString()
  };

  const { error } = await supabase
    .schema('members')
    .from('members')
    .update(updates)
    .eq('id', id);

  if (error) return { error: "Error al actualizar" };
  revalidatePath('/members');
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
```

### Paso 2: Crear Interfaz Estilo Leads (`app/members/MemberManager.tsx`)

Este componente imita la estructura de `LeadManager`: Lista izquierda, formulario y chat derecha.

```typescript
'use client';

import { useState, useEffect, useRef } from 'react';
import { searchMembers, getMemberContext, updateMemberProfile, addMemberLog } from './actions';

export default function MemberManager() {
  // --- Estados ---
  const [members, setMembers] = useState<any[]>([]);
  const [selectedMember, setSelectedMember] = useState<any | null>(null);
  const [logs, setLogs] = useState<any[]>([]);
  const [searchType, setSearchType] = useState<'dni' | 'name'>('dni');
  const [searchQuery, setSearchQuery] = useState('');
  const [mode, setMode] = useState<'view' | 'edit'>('view');
  
  const chatEndRef = useRef<HTMLDivElement>(null);

  // --- Efectos ---
  useEffect(() => {
    loadInitialMembers();
  }, []);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [logs]);

  // --- Funciones ---
  const loadInitialMembers = async () => {
    const data = await searchMembers('', 'dni'); // Cargar últimos
    setMembers(data);
  };

  const handleSearch = async () => {
    const data = await searchMembers(searchQuery, searchType);
    setMembers(data);
  };

  const handleSelectMember = async (member: any) => {
    setSelectedMember(member); // Carga optimista
    setMode('view');
    const data = await getMemberContext(member.id);
    setSelectedMember(data.member);
    setLogs(data.logs);
  };

  const handleSave = async (formData: FormData) => {
    const res = await updateMemberProfile(formData);
    if (res.success) {
      alert("Datos actualizados");
      setMode('view');
      // Refrescar datos
      if(selectedMember) handleSelectMember(selectedMember);
    } else {
      alert(res.error);
    }
  };

  const handleAddNote = async (formData: FormData) => {
    const res = await addMemberLog(formData);
    if (res.success) {
      // Recargar logs
      if (selectedMember) {
         const data = await getMemberContext(selectedMember.id);
         setLogs(data.logs);
      }
      const form = document.getElementById('log-form') as HTMLFormElement;
      if(form) form.reset();
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[calc(100vh-150px)]">
      
      {/* COLUMNA IZQUIERDA: LISTA */}
      <div className="lg:col-span-1 bg-white rounded-lg shadow flex flex-col overflow-hidden">
        <div className="p-4 border-b bg-gray-50 space-y-2">
            <div className="flex gap-2">
                <select value={searchType} onChange={(e) => setSearchType(e.target.value as any)} className="border p-2 rounded text-xs bg-white">
                    <option value="dni">DNI</option>
                    <option value="name">Nombre</option>
                </select>
                <input type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="flex-1 border p-2 rounded text-sm" />
                <button onClick={handleSearch} className="bg-gray-200 px-3 rounded">🔍</button>
            </div>
        </div>

        <div className="flex-1 overflow-y-auto">
            {members.map((m) => (
                <div 
                    key={m.id} 
                    onClick={() => handleSelectMember(m)}
                    className={`p-3 border-b cursor-pointer hover:bg-blue-50 ${selectedMember?.id === m.id ? 'bg-blue-100 border-l-4 border-blue-600' : ''}`}
                >
                    <p className="font-semibold text-sm">{m.first_name} {m.last_name}</p>
                    <p className="text-xs text-gray-500">DNI: {m.dni} | Cod: {m.member_code}</p>
                    <span className={`text-xs ${m.status === 'active' ? 'text-green-600' : 'text-red-600'}`}>
                        {m.status}
                    </span>
                </div>
            ))}
            {members.length === 0 && <p className="p-4 text-center text-gray-400 text-sm">No se encontraron miembros.</p>}
        </div>
      </div>

      {/* COLUMNA DERECHA: DETALLE */}
      <div className="lg:col-span-2 bg-white rounded-lg shadow flex flex-col overflow-hidden">
        
        {!selectedMember ? (
            <div className="flex-1 flex items-center justify-center text-gray-400">
                Seleccione un miembro de la lista.
            </div>
        ) : (
            <>
                {/* ENCABEZADO */}
                <div className="p-4 border-b bg-gray-50 flex justify-between items-center">
                    <div>
                        <h3 className="font-bold text-lg">{selectedMember.first_name} {selectedMember.last_name}</h3>
                        <p className="text-xs text-gray-500">DNI: {selectedMember.dni} | {selectedMember.document_type}</p>
                    </div>
                    <div className="flex gap-2">
                        {mode === 'view' && (
                            <button onClick={() => setMode('edit')} className="text-sm bg-blue-500 text-white px-3 py-1 rounded">Editar</button>
                        )}
                        {mode === 'edit' && (
                            <button onClick={() => setMode('view')} className="text-sm bg-gray-400 text-white px-3 py-1 rounded">Cancelar</button>
                        )}
                    </div>
                </div>

                {/* CUERPO (FORMULARIO) */}
                <div className="flex-1 overflow-y-auto p-4 space-y-4">
                    
                    {mode === 'edit' && (
                      <div className="bg-yellow-50 p-2 text-xs text-yellow-800 border rounded">
                        Modo Edición: Modifique los campos y guarde cambios.
                      </div>
                    )}

                    <form action={handleSave} className="space-y-4">
                      <input type="hidden" name="id" value={selectedMember.id} />
                      
                      {/* Sección: Datos Personales */}
                      <div className="border p-3 rounded bg-gray-50">
                        <h4 className="font-bold text-sm mb-2 text-gray-700">Personales</h4>
                        <div className="grid grid-cols-2 gap-3">
                            <div>
                                <label className="text-xs text-gray-500">Teléfono 1</label>
                                <input name="phone_1" defaultValue={selectedMember.phone_1} readOnly={mode === 'view'} className="input-style" />
                            </div>
                            <div>
                                <label className="text-xs text-gray-500">Teléfono 2</label>
                                <input name="phone_2" defaultValue={selectedMember.phone_2} readOnly={mode === 'view'} className="input-style" />
                            </div>
                            <div className="col-span-2">
                                <label className="text-xs text-gray-500">Email</label>
                                <input name="email" defaultValue={selectedMember.email} readOnly={mode === 'view'} className="input-style" />
                            </div>
                            <div>
                                <label className="text-xs text-gray-500">Fec. Nacimiento</label>
                                <input name="date_of_birth" type="date" defaultValue={selectedMember.date_of_birth} readOnly={mode === 'view'} className="input-style" />
                            </div>
                        </div>
                      </div>

                      {/* Sección: Ubicación */}
                      <div className="border p-3 rounded bg-gray-50">
                        <h4 className="font-bold text-sm mb-2 text-gray-700">Ubicación</h4>
                        <div className="space-y-3">
                            <div>
                                <label className="text-xs text-gray-500">Dirección</label>
                                <input name="address" defaultValue={selectedMember.address} readOnly={mode === 'view'} className="input-style" />
                            </div>
                            <div>
                                <label className="text-xs text-gray-500">Distrito</label>
                                <input name="district" defaultValue={selectedMember.district} readOnly={mode === 'view'} className="input-style" />
                            </div>
                        </div>
                      </div>

                      {/* Sección: Emergencia */}
                      <div className="border p-3 rounded bg-gray-50">
                        <h4 className="font-bold text-sm mb-2 text-gray-700">Contacto Emergencia</h4>
                        <div className="grid grid-cols-2 gap-3">
                            <div>
                                <label className="text-xs text-gray-500">Nombre</label>
                                <input name="emergency_contact_name" defaultValue={selectedMember.emergency_contact_name} readOnly={mode === 'view'} className="input-style" />
                            </div>
                            <div>
                                <label className="text-xs text-gray-500">Teléfono</label>
                                <input name="emergency_contact_phone" defaultValue={selectedMember.emergency_contact_phone} readOnly={mode === 'view'} className="input-style" />
                            </div>
                        </div>
                      </div>

                      {mode === 'edit' && (
                        <button type="submit" className="w-full bg-green-600 text-white py-2 rounded font-bold">
                            Guardar Cambios
                        </button>
                      )}
                    </form>

                    {/* HISTORIAL (LOGS) */}
                    {mode === 'view' && (
                        <div className="border-t pt-4 mt-4">
                            <h4 className="text-xs font-bold text-gray-500 uppercase mb-2">Historial / Bitácora</h4>
                            {logs.length === 0 && <p className="text-gray-400 text-sm text-center py-4">Sin actividad.</p>}
                            
                            <div className="space-y-2 max-h-40 overflow-y-auto">
                                {logs.map((log) => (
                                    <div key={log.id} className="bg-gray-100 p-2 rounded text-sm">
                                        <p>{log.content}</p>
                                        <span className="text-xs text-gray-400 block text-right">
                                            {new Date(log.created_at).toLocaleString()}
                                        </span>
                                    </div>
                                ))}
                                <div ref={chatEndRef} />
                            </div>
                        </div>
                    )}
                </div>

                {/* FOOTER (AGREGAR NOTA) */}
                {mode === 'view' && (
                    <div className="p-4 border-t bg-gray-50">
                        <form id="log-form" action={handleAddNote} className="flex gap-2">
                            <input type="hidden" name="member_id" value={selectedMember.id} />
                            <input name="content" placeholder="Agregar nota..." className="flex-1 border p-2 rounded text-sm" required />
                            <button type="submit" className="bg-gray-800 text-white px-4 rounded text-sm">Agregar</button>
                        </form>
                    </div>
                )}
            </>
        )}
      </div>
      
      <style jsx>{`
        .input-style { width: 100%; border: 1px solid #e5e7eb; padding: 0.5rem; border-radius: 0.375rem; background: white; font-size: 0.875rem; }
        .input-style:read-only { background-color: #f9fafb; color: #6b7280; border-color: #f3f4f6; }
      `}</style>
    </div>
  );
}
```

### Paso 3: Actualizar Página (`app/members/page.tsx`)

Simplificamos la página para que solo llame al componente.

```typescript
import MemberManager from './MemberManager';

export default function MembersPage() {
  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold text-gray-800 mb-1">Directorio de Miembros</h1>
      <p className="text-sm text-gray-500 mb-4">Búsqueda y gestión de fichas</p>
      
      <MemberManager />
    </div>
  );
}
```

**Resumen:**
1.  Ahora la interfaz es idéntica a Leads (Lista + Detalle).
2.  La búsqueda es dinámica y filtra en tiempo real.
3.  El formulario está dividido en secciones claras (Personales, Ubicación, Emergencia).
4.  El historial aparece abajo.

Con esto deberías poder ver tus miembros y editarlos correctamente. ¿Funciona mejor así?

Tienes razón. En la estructura anterior, la sección de logs quedó un poco escondida dentro de la lógica de visualización y puede que no se esté renderizando correctamente si el modo cambia. Vamos a reorganizar el componente para que sea más visual, incluyamos la **Foto de Perfil** y aseguremos que la **Bitácora (Logs)** sea prominente.

### Archivo Actualizado: `app/members/MemberManager.tsx`

He reorganizado la columna derecha para tener:
1.  **Cabecera con Foto:** Un círculo grande con la foto (o iniciales si no hay foto).
2.  **Cuerpo:** El formulario de datos.
3.  **Pie:** La sección de logs/nNotas siempre visible.

```typescript
'use client';

import { useState, useEffect, useRef } from 'react';
import { searchMembers, getMemberContext, updateMemberProfile, addMemberLog } from './actions';

export default function MemberManager() {
  // --- Estados ---
  const [members, setMembers] = useState<any[]>([]);
  const [selectedMember, setSelectedMember] = useState<any | null>(null);
  const [logs, setLogs] = useState<any[]>([]);
  const [searchType, setSearchType] = useState<'dni' | 'name'>('dni');
  const [searchQuery, setSearchQuery] = useState('');
  const [mode, setMode] = useState<'view' | 'edit'>('view');
  
  const chatEndRef = useRef<HTMLDivElement>(null);

  // --- Efectos ---
  useEffect(() => {
    loadInitialMembers();
  }, []);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [logs]);

  // --- Funciones ---
  const loadInitialMembers = async () => {
    const data = await searchMembers('', 'dni');
    setMembers(data);
  };

  const handleSearch = async () => {
    const data = await searchMembers(searchQuery, searchType);
    setMembers(data);
  };

  const handleSelectMember = async (m: any) => {
    setSelectedMember(m); // Carga rápida inicial
    setMode('view');
    
    // Carga datos completos y logs
    const data = await getMemberContext(m.id);
    if (data.member) setSelectedMember(data.member);
    setLogs(data.logs);
  };

  const handleSave = async (formData: FormData) => {
    const res = await updateMemberProfile(formData);
    if (res.success) {
      alert("Datos actualizados");
      setMode('view');
      // Refrescar datos
      if(selectedMember) handleSelectMember(selectedMember);
    } else {
      alert(res.error);
    }
  };

  const handleAddNote = async (formData: FormData) => {
    const res = await addMemberLog(formData);
    if (res.success) {
      if(selectedMember) handleSelectMember(selectedMember); // Recargar todo
      const form = document.getElementById('log-form') as HTMLFormElement;
      if(form) form.reset();
    } else {
      alert(res.error);
    }
  };

  // Helpers para foto
  const getInitials = (name: string, last: string) => {
    return (name?.[0] || '') + (last?.[0] || '');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[calc(100vh-150px)]">
      
      {/* COLUMNA IZQUIERDA: LISTA */}
      <div className="lg:col-span-1 bg-white rounded-lg shadow flex flex-col overflow-hidden">
        <div className="p-4 border-b bg-gray-50 space-y-2">
            <div className="flex gap-2">
                <select value={searchType} onChange={(e) => setSearchType(e.target.value as any)} className="border p-2 rounded text-xs bg-white">
                    <option value="dni">DNI</option>
                    <option value="name">Nombre</option>
                </select>
                <input type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="flex-1 border p-2 rounded text-sm" />
                <button onClick={handleSearch} className="bg-gray-200 px-3 rounded">🔍</button>
            </div>
        </div>

        <div className="flex-1 overflow-y-auto">
            {members.map((m) => (
                <div 
                    key={m.id} 
                    onClick={() => handleSelectMember(m)}
                    className={`p-3 border-b cursor-pointer hover:bg-blue-50 ${selectedMember?.id === m.id ? 'bg-blue-100 border-l-4 border-blue-600' : ''}`}
                >
                    <p className="font-semibold text-sm">{m.first_name} {m.last_name}</p>
                    <p className="text-xs text-gray-500">DNI: {m.dni}</p>
                </div>
            ))}
            {members.length === 0 && <p className="p-4 text-center text-gray-400 text-sm">No se encontraron miembros.</p>}
        </div>
      </div>

      {/* COLUMNA DERECHA: DETALLE */}
      <div className="lg:col-span-2 bg-white rounded-lg shadow flex flex-col overflow-hidden">
        
        {!selectedMember ? (
            <div className="flex-1 flex items-center justify-center text-gray-400">
                Seleccione un miembro para ver detalles.
            </div>
        ) : (
            <>
                {/* ENCABEZADO CON FOTO */}
                <div className="p-4 border-b bg-gray-50 flex items-center gap-4">
                    {/* FOTO DE PERFIL */}
                    <div className="relative w-20 h-20 rounded-full bg-blue-200 flex items-center justify-center text-blue-800 font-bold text-2xl overflow-hidden border-2 border-white shadow">
                        {selectedMember.photo_url ? (
                            <img src={selectedMember.photo_url} alt="Foto" className="w-full h-full object-cover" />
                        ) : (
                            <span>{getInitials(selectedMember.first_name, selectedMember.last_name)}</span>
                        )}
                    </div>
                    
                    <div className="flex-1">
                        <h3 className="font-bold text-lg text-gray-800">
                            {selectedMember.first_name} {selectedMember.last_name}
                        </h3>
                        <p className="text-sm text-gray-500">
                            {selectedMember.document_type}: {selectedMember.dni} | Cod: {selectedMember.member_code}
                        </p>
                        <p className="text-xs text-gray-400">
                            Nacionalidad: {selectedMember.nationality || 'N/A'}
                        </p>
                    </div>

                    <div className="flex gap-2">
                        {mode === 'view' && (
                            <button onClick={() => setMode('edit')} className="text-sm bg-blue-500 text-white px-3 py-1 rounded">Editar Datos</button>
                        )}
                        {mode === 'edit' && (
                            <button onClick={() => setMode('view')} className="text-sm bg-gray-400 text-white px-3 py-1 rounded">Cancelar</button>
                        )}
                    </div>
                </div>

                {/* CUERPO: FORMULARIO DATOS */}
                <div className="flex-1 overflow-y-auto p-4 space-y-4">
                    
                    {mode === 'edit' && (
                      <div className="bg-yellow-50 p-2 text-xs text-yellow-800 border rounded text-center">
                        Modo Edición: Modifique los campos y guarde cambios.
                      </div>
                    )}

                    <form action={handleSave} className="space-y-4">
                      <input type="hidden" name="id" value={selectedMember.id} />
                      
                      {/* Sección: Datos Personales */}
                      <div className="border p-3 rounded bg-gray-50">
                        <h4 className="font-bold text-sm mb-2 text-gray-700 border-b pb-1">Datos Personales</h4>
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                            <div>
                                <label className="text-xs text-gray-500">Fec. Nacimiento</label>
                                <input name="date_of_birth" type="date" defaultValue={selectedMember.date_of_birth} readOnly={mode === 'view'} className="input-style" />
                            </div>
                            <div>
                                <label className="text-xs text-gray-500">Teléfono 1</label>
                                <input name="phone_1" defaultValue={selectedMember.phone_1} readOnly={mode === 'view'} className="input-style" />
                            </div>
                            <div>
                                <label className="text-xs text-gray-500">Teléfono 2</label>
                                <input name="phone_2" defaultValue={selectedMember.phone_2} readOnly={mode === 'view'} className="input-style" />
                            </div>
                            <div className="col-span-2">
                                <label className="text-xs text-gray-500">Email</label>
                                <input name="email" defaultValue={selectedMember.email} readOnly={mode === 'view'} className="input-style" />
                            </div>
                        </div>
                      </div>

                      {/* Sección: Ubicación */}
                      <div className="border p-3 rounded bg-gray-50">
                        <h4 className="font-bold text-sm mb-2 text-gray-700 border-b pb-1">Ubicación</h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            <div>
                                <label className="text-xs text-gray-500">Dirección</label>
                                <input name="address" defaultValue={selectedMember.address} readOnly={mode === 'view'} className="input-style" />
                            </div>
                            <div>
                                <label className="text-xs text-gray-500">Distrito</label>
                                <input name="district" defaultValue={selectedMember.district} readOnly={mode === 'view'} className="input-style" />
                            </div>
                        </div>
                      </div>

                      {/* Sección: Emergencia */}
                      <div className="border p-3 rounded bg-gray-50">
                        <h4 className="font-bold text-sm mb-2 text-gray-700 border-b pb-1">Contacto Emergencia</h4>
                        <div className="grid grid-cols-2 gap-3">
                            <div>
                                <label className="text-xs text-gray-500">Nombre</label>
                                <input name="emergency_contact_name" defaultValue={selectedMember.emergency_contact_name} readOnly={mode === 'view'} className="input-style" />
                            </div>
                            <div>
                                <label className="text-xs text-gray-500">Teléfono</label>
                                <input name="emergency_contact_phone" defaultValue={selectedMember.emergency_contact_phone} readOnly={mode === 'view'} className="input-style" />
                            </div>
                        </div>
                      </div>

                      {mode === 'edit' && (
                        <button type="submit" className="w-full bg-green-600 text-white py-2 rounded font-bold hover:bg-green-700">
                            Guardar Cambios
                        </button>
                      )}
                    </form>
                </div>

                {/* FOOTER: HISTORIAL / LOGS */}
                <div className="border-t bg-gray-50 p-4">
                    <h4 className="text-xs font-bold text-gray-500 uppercase mb-2">Bitácora de Miembro</h4>
                    
                    {/* Lista de Logs */}
                    <div className="space-y-2 mb-3 max-h-32 overflow-y-auto">
                        {logs.length === 0 && <p className="text-gray-400 text-xs text-center">Sin actividad.</p>}
                        {logs.map((log) => (
                            <div key={log.id} className="bg-gray-100 p-2 rounded text-xs border-l-2 border-blue-400">
                                <p>{log.content}</p>
                                <span className="text-gray-400 block text-right">
                                    {new Date(log.created_at).toLocaleString()}
                                </span>
                            </div>
                        ))}
                        <div ref={chatEndRef} />
                    </div>

                    {/* Input para agregar log */}
                    <form id="log-form" action={handleAddNote} className="flex gap-2">
                        <input type="hidden" name="member_id" value={selectedMember.id} />
                        <input name="content" placeholder="Agregar nota a la bitácora..." className="flex-1 border p-2 rounded text-sm" required />
                        <button type="submit" className="bg-gray-800 text-white px-4 rounded text-sm">Registrar</button>
                    </form>
                </div>
            </>
        )}
      </div>
      
      <style jsx>{`
        .input-style { width: 100%; border: 1px solid #e5e7eb; padding: 0.5rem; border-radius: 0.375rem; background: white; font-size: 0.875rem; }
        .input-style:read-only { background-color: #f9fafb; color: #6b7280; border-color: #f3f4f6; }
      `}</style>
    </div>
  );
}
```

### Cambios Clave:
1.  **Foto de Perfil:** He añadido un `div` circular en el encabezado. Si el miembro tiene `photo_url`, la muestra. Si no, muestra las iniciales (ej. "JP" para Juan Perez).
2.  **Bitácora (Logs):** He movido esta sección al **Footer** (parte inferior derecha), siempre visible y separada del formulario de edición. Esto facilita ver el historial sin hacer scroll infinito.
3.  **Estilo:** He usado bordes y fondos suaves para separar visualmente "Personales", "Ubicación" y "Emergencia".

¡Excelente trabajo! Hemos cubierto una gran parte del core del negocio. Sin embargo, para cerrar el ciclo operativo, nos falta la pieza final fundamental: **El Check-in de Miembros (Acceso al Gimnasio)**.

Actualmente, tus miembros están en estado `pending_activation` (pendiente de activación) después de pagar en caja. Necesitamos que el **Counter** pueda validar su ingreso, activarlos si es la primera vez y controlar sus visitas.

### Propuesta: Módulo de Check-in Inteligente (`/ops/checkin`)

Vamos a crear una interfaz rápida para el Counter que haga lo siguiente al buscar un DNI:
1.  **Validar Estado:** ¿Está activo? ¿Está congelado? ¿Está pendiente de activación?
2.  **Activación Automática:** Si es `pending_activation`, al darle "Check-in", el sistema lo pasa a `active` y actualiza la fecha real de inicio.
3.  **Control de Sesiones:** Si es un plan por visitas, restar 1 sesión. Si llega a 0, bloquear.
4.  **Bienvenida:** Mostrar un mensaje claro (ej. "¡Bienvenido Carlos! Disfruta tu entrenamiento").

¿Te parece bien si desarrollamos este módulo de Control de Acceso?

Genial. Aquí tienes el código completo y actualizado de los archivos para el módulo de Check-in.

### Archivo 1: `app/ops/checkin/actions.ts`

He incluido la lógica completa de validación, activación automática y registro de asistencia.

```typescript
'use server';

import { createClient } from '@/utils/supabase/server';
import { cookies } from 'next/headers';

// --- ACCIÓN: Validar Acceso Miembro ---
export async function validateMemberAccess(identifier: string) {
  const supabase = await createClient();
  const localId = (await cookies()).get('current_local_id')?.value;

  if (!identifier) return { error: "Ingrese un documento.", status: "error" };

  // 1. Buscar Miembro por DNI
  const { data: member, error: memberError } = await supabase
    .schema('members')
    .from('members')
    .select('id, first_name, last_name, status, photo_url')
    .eq('dni', identifier)
    .maybeSingle();

  if (memberError) return { error: "Error de base de datos.", status: "error" };
  if (!member) return { error: "Miembro no registrado.", status: "not_found" };

  // 2. Validar Estado General del Miembro
  if (member.status !== 'active') {
    return { 
      status: "denied", 
      reason: `El miembro está ${member.status}.`,
      member 
    };
  }

  // 3. Buscar Contratos Vigentes (Fecha actual entre inicio y fin)
  const today = new Date().toISOString().split('T')[0];
  
  const { data: contracts, error: contractError } = await supabase
    .schema('sales')
    .from('contracts')
    .select('*')
    .eq('member_id', member.id)
    .lte('start_date', today) // Ya empezó
    .gte('end_date', today) // No ha terminado
    .order('created_at', { ascending: false });

  if (contractError) return { error: "Error validando contratos.", status: "error" };

  // 4. Validar si tiene contratos vigentes
  if (!contracts || contracts.length === 0) {
    // Buscar si tiene contratos futuros (para informar)
    const { data: futureContracts } = await supabase
      .schema('sales')
      .from('contracts')
      .select('start_date')
      .eq('member_id', member.id)
      .gt('start_date', today)
      .order('start_date', { ascending: true })
      .limit(1);
    
    if (futureContracts && futureContracts.length > 0) {
       return { 
         status: "denied", 
         reason: `Su membresía inicia el ${futureContracts[0].start_date}.`,
         member 
       };
    }
    
    return { 
      status: "denied", 
      reason: "No tiene membresía activa.",
      member 
    };
  }

  // Tomamos el contrato más reciente vigente
  const activeContract = contracts[0];

  // 5. Validaciones Específicas del Contrato
  
  // Pendiente de Pago
  if (activeContract.status === 'pending_payment') {
     return { 
       status: "denied", 
       reason: "Pendiente de pago. Acércate a caja.",
       member 
     };
  }

  // Congelado
  if (activeContract.is_frozen) {
    return { 
      status: "denied", 
      reason: "Membresía congelada. No puede ingresar.",
      member 
    };
  }

  // Plan por Sesiones Agotado
  if (activeContract.remaining_sessions !== null && activeContract.remaining_sessions <= 0) {
     return { 
       status: "denied", 
       reason: "Se agotaron las sesiones de su plan.",
       member 
     };
  }

  // 6. LÓGICA DE INGRESO (CHECK-IN)

  let message = `¡Bienvenido ${member.first_name}!`;
  let actionTaken = 'check_in';

  // CASO A: Activación Automática (Primer ingreso)
  if (activeContract.status === 'pending_activation') {
    // Actualizar contrato a 'active'
    await supabase
      .schema('sales')
      .from('contracts')
      .update({ status: 'active' })
      .eq('id', activeContract.id);
      
    // Log de activación
    await supabase
      .schema('members')
      .from('logs')
      .insert({
        member_id: member.id,
        log_type: 'activation',
        content: 'Membresía activada automáticamente por primer check-in.'
      });
      
      message = `¡Bienvenido ${member.first_name}! Membresía ACTIVADA.`;
      actionTaken = 'activation';
  }

  // CASO B: Plan por Visitas (Descontar sesión)
  if (activeContract.remaining_sessions !== null && activeContract.remaining_sessions > 0) {
    const newSessions = activeContract.remaining_sessions - 1;
    
    await supabase
      .schema('sales')
      .from('contracts')
      .update({ remaining_sessions: newSessions })
      .eq('id', activeContract.id);
      
    // Log de sesión usada
    await supabase
      .schema('members')
      .from('logs')
      .insert({
        member_id: member.id,
        log_type: 'session_use',
        content: `Ingreso registrado. Sesiones restantes: ${newSessions}.`
      });
      
      message = `¡Bienvenido! Te quedan ${newSessions} sesiones.`;
  }

  // REGISTRAR ASISTENCIA (Attendance Log)
  await supabase
    .schema('ops')
    .from('attendance_log')
    .insert({
      member_id: member.id,
      contract_id: activeContract.id,
      local_id: Number(localId),
      action_taken: actionTaken,
      check_in_time: new Date().toISOString()
    });

  // ÉXITO
  return { 
    status: "allowed", 
    member,
    contract: activeContract,
    message: message
  };
}
```

### Archivo 2: `app/ops/checkin/page.tsx`

```typescript
import CheckinForm from './CheckinForm';

export default function CheckinPage() {
  return (
    <div className="min-h-screen bg-gray-100 flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-lg bg-white rounded-xl shadow-xl overflow-hidden">
        <div className="bg-blue-600 p-4 text-white text-center">
            <h1 className="text-xl font-bold">Control de Acceso</h1>
            <p className="text-sm opacity-80">Escanea o ingresa el documento</p>
        </div>
        
        <div className="p-6">
            <CheckinForm />
        </div>
      </div>
    </div>
  );
}
```

### Archivo 3: `app/ops/checkin/CheckinForm.tsx`

```typescript
'use client';

import { useState } from 'react';
import { validateMemberAccess } from './actions';

export default function CheckinForm() {
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const handleSearch = async (formData: FormData) => {
    setLoading(true);
    setResult(null);
    const dni = formData.get('dni') as string;
    
    const res = await validateMemberAccess(dni);
    
    setLoading(false);
    setResult(res);
  };

  return (
    <div className="space-y-6">
      <form action={handleSearch} className="flex gap-2">
        <input 
          type="text" 
          name="dni" 
          placeholder="DNI o Código..." 
          className="flex-1 border border-gray-300 p-4 rounded-lg text-xl focus:ring-2 focus:ring-blue-500 outline-none uppercase tracking-wider"
          required 
          autoFocus
        />
        <button 
          type="submit" 
          disabled={loading}
          className="bg-blue-600 text-white px-8 rounded-lg font-semibold text-xl hover:bg-blue-700 disabled:opacity-50 transition-colors"
        >
          {loading ? '...' : 'OK'}
        </button>
      </form>

      {/* RESULTADO */}
      {result && (
        <div className={`p-6 rounded-lg border-2 ${result.status === 'allowed' ? 'bg-green-50 border-green-500' : 'bg-red-50 border-red-500'}`}>
          
          {/* Datos del Miembro */}
          {result.member && (
            <div className="mb-4 text-center">
                <div className="text-4xl font-bold text-gray-800 mb-1">
                    {result.member.first_name} {result.member.last_name}
                </div>
                <div className="text-sm text-gray-500 uppercase tracking-wide">
                    {result.status === 'allowed' ? 'Acceso Concedido' : 'Acceso Denegado'}
                </div>
            </div>
          )}

          {/* Mensaje de Estado */}
          {result.status === 'allowed' ? (
            <div className="text-center">
              <div className="text-green-600 text-2xl font-bold mb-2">✓</div>
              <p className="text-green-800 font-medium">{result.message}</p>
            </div>
          ) : (
            <div className="text-center">
              <div className="text-red-600 text-2xl font-bold mb-2">✕</div>
              <p className="text-red-800 font-bold">{result.error || result.reason}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
```

### Enlace en Navbar (Recordatorio)
Asegúrate de que en `components/Navbar.tsx` tengas el link apuntando a `/ops/checkin` (o la ruta que uses). En el código anterior te sugerí ponerlo como "Counter" o "Check-in".

Con esto, el ciclo está cerrado: **Venta -> Caja -> Activación/Ingreso**.
¿Probamos el flujo completo?

¡Perfecto! Tu explicación ha sido clarísima. He captado todos los matices de la lógica de negocio. Aquí te confirmo mi interpretación final antes de generar el código:

### 1. Lógica de Activación (Regla de los 15 días de gracia)
*   **Concepto:** El miembro tiene un "banco de días" iguales a los días de gracia (ej. 15) para activar su membresía.
*   **Cálculo:**
    *   Variable: `dias_transcurridos` = `Hoy` - `purchase_date`.
    *   **Si `dias_transcurridos` <= `grace_period` (15):**
        *   `start_date` = `Hoy`.
        *   `end_date` = `Hoy` + (`duration` + `bonus`).
    *   **Si `dias_transcurridos` > `grace_period` (15):**
        *   `start_date` = `purchase_date` + `grace_period`. (Se "quema" el tiempo excedido).
        *   `end_date` = `start_date` + (`duration` + `bonus`).
    *   **Registro:** Se actualiza `auto_activation_date` con la fecha de hoy.

### 2. Lógica de Descongelamiento (Romper el Freeze)
*   **Condición:** El miembro está congelado (`is_frozen = true`) y el rango de congelación incluye el día de hoy.
*   **Acción (Confirmación del Counter):** "Romper el freeze".
*   **Cálculo:**
    *   Fecha de corte = `Ayer` (Hoy - 1 día).
    *   Días a compensar = `Ayer` - `freeze_start_date` + 1. (Días que estuvo efectivamente congelado).
    *   `end_date` += `Días a compensar`.
    *   `is_frozen` = `false`.
    *   `total_frozen_days` se actualiza.

### 3. Estructura de Datos Propuesta

**A. Actualizar `core.checkin_settings`:**
Agregaremos el campo `activation_grace_days` (entero, default 15).

**B. Crear Tabla Resumen `ops.checkin_cache`:**
Esta tabla actuará como una "vista materializada" para que el lector de QR sea instantáneo. Se pobla al vender y se actualiza al hacer check-in.
*   Campos: `member_id`, `contract_id`, `dni`, `member_code`, `full_name`, `photo_url`, `status` (del contrato), `end_date`, `plan_name`, `plan_category`, `next_birthday`.

---

**¿Procedo a generar el código SQL para las tablas y el código TypeScript para las acciones (`previewCheckin` y `confirmCheckin`) con esta lógica?**

Aquí tienes el código completo para implementar la lógica de Check-in definida.

### Paso 1: Script SQL (Tablas y Configuración)

Ejecuta esto en Supabase para preparar la estructura de cache y configuración.

```sql
-- 1. Actualizar tabla de configuración añadiendo los días de gracia
ALTER TABLE core.checkin_settings 
ADD COLUMN IF NOT EXISTS activation_grace_days integer DEFAULT 15;

-- Actualizar valor por defecto si es necesario
UPDATE core.checkin_settings SET activation_grace_days = 15 WHERE local_id = 1;

-- 2. Crear tabla de Cache para Check-in (Optimización de lectura)
CREATE TABLE IF NOT EXISTS ops.checkin_cache (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  member_id uuid NOT NULL UNIQUE, -- Un registro por miembro
  contract_id uuid NOT NULL,
  dni text NOT NULL,
  member_code text,
  full_name text NOT NULL,
  photo_url text,
  birth_date date,
  status text NOT NULL, -- 'active', 'pending_activation', 'frozen'
  plan_name text,
  plan_category text,
  start_date date,
  end_date date,
  local_id integer,
  updated_at timestamp with time zone DEFAULT now()
);

-- Índices para velocidad
CREATE INDEX IF NOT EXISTS idx_checkin_cache_dni ON ops.checkin_cache(dni);
CREATE INDEX IF NOT EXISTS idx_checkin_cache_code ON ops.checkin_cache(member_code);

-- Permisos
GRANT ALL ON ops.checkin_cache TO authenticated;
ALTER TABLE ops.checkin_cache ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Allow all for authenticated" ON ops.checkin_cache FOR ALL TO authenticated USING (true);

-- 3. Función para poblar el cache (Se llamará desde closeSale o manualmente)
CREATE OR REPLACE FUNCTION ops.refresh_checkin_cache(p_member_id uuid)
RETURNS void AS $$
DECLARE
  v_member RECORD;
  v_contract RECORD;
  v_plan RECORD;
BEGIN
  -- Obtener datos del miembro
  SELECT * INTO v_member FROM members.members WHERE id = p_member_id;
  
  -- Obtener contrato vigente más reciente
  SELECT * INTO v_contract 
  FROM sales.contracts 
  WHERE member_id = p_member_id 
    AND status IN ('active', 'pending_activation', 'frozen')
  ORDER BY created_at DESC LIMIT 1;

  IF v_contract IS NOT NULL THEN
     -- Obtener datos del plan (snapshot puede ser nulo)
     SELECT * INTO v_plan FROM sales.plans WHERE id = v_contract.plan_id;

     -- Upsert en cache
     INSERT INTO ops.checkin_cache (
       member_id, contract_id, dni, member_code, full_name, photo_url, birth_date,
       status, plan_name, plan_category, start_date, end_date, local_id
     ) VALUES (
       v_member.id, 
       v_contract.id,
       v_member.dni, 
       v_member.member_code, 
       v_member.first_name || ' ' || v_member.last_name, 
       v_member.photo_url,
       v_member.date_of_birth,
       v_contract.status, -- Ojo: aquí podríamos usar 'frozen' si is_frozen es true
       v_contract.plan_snapshot->>'name',
       COALESCE(v_contract.plan_snapshot->>'plan_category', v_plan.plan_category),
       v_contract.start_date,
       v_contract.end_date,
       v_contract.local_id
     )
     ON CONFLICT (member_id) DO UPDATE SET
       dni = EXCLUDED.dni,
       full_name = EXCLUDED.full_name,
       status = EXCLUDED.status,
       plan_name = EXCLUDED.plan_name,
       end_date = EXCLUDED.end_date,
       updated_at = now();
  END IF;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
```

### Paso 2: Actualizar `closeSale` para llenar el Cache

Añade esta línea al final de tu función `closeSale` en `app/crm/leads/actions.ts`, justo después de los logs y antes del return:

```typescript
  // ... (en closeSale, al final)

  // 9. Poblar Cache de Check-in
  await supabase.rpc('ops.refresh_checkin_cache', { p_member_id: newMember.id });

  revalidatePath('/crm/leads');
  return { success: true, memberId: newMember.id };
```

### Paso 3: Código de Acciones (`app/ops/checkin/actions.ts`)

Aquí implementamos la lógica de activación (días de gracia) y descongelamiento.

```typescript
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
```

### Paso 4: Ajuste en UI (`CheckinForm.tsx`)

Solo asegúrate de pasar el `current_status` en el formulario oculto para que el backend sepa qué lógica usar.

```typescript
{/* Dentro del form en el estado preview */}
<input type="hidden" name="current_status" value={data.contract?.status} />
```

Este sistema ahora:
1.  Es **instantáneo** gracias a `checkin_cache`.
2.  Aplica la **regla de gracia/castigo** automáticamente.
3.  Gestiona el **romper hielo** (freeze) sumando días al final.
4.  Registra todo en los logs.

Aquí tienes el archivo `CONTEXT.md` actualizado con toda la lógica de negocio, arquitectura de check-in y flujos financieros que hemos desarrollado. También incluyo la estructura de archivos actualizada del proyecto.

### 1. Archivo `CONTEXT.md`

```markdown
# CONTEXTO DEL PROYECTO CRM MODULAR - GYM CHAIN

## 1. ESTADO ACTUAL DEL PROYECTO
- **Fase:** Operaciones y Check-in Inteligente Implementado.
- **Última Tarea Completada:** Implementación de Caja (Confirmación de Pago) y Poblado de Cache de Check-in.
- **Stack:** Next.js 16+ (App Router), TypeScript, Tailwind, Supabase (PostgreSQL).

## 2. ARQUITECTURA DE BASE DE DATOS
- **Esquemas:** `core`, `iam`, `crm`, `members`, `sales`, `ops`, `finance`, `audit`.
- **Regla de Oro:** Sin FKs físicas. Integridad vía aplicación. Joins manuales.
- **Esquema `finance`:** Expuesto en API para acceso desde frontend.
- **Tablas Clave Nuevas:**
    - `finance.payment_transactions`: Órdenes de pago (pendientes/pagadas).
    - `finance.invoices`: Comprobantes de pago (Boletas/Facturas).
    - `finance.order_serials`: Configuración de series y correlativos por sede (ej. OR001-00001).
    - `ops.checkin_cache`: Tabla optimizada para lectura rápida en acceso.
    - `core.checkin_settings`: Configuración de umbrales de semáforo y días de gracia.

## 3. FLUJOS DE NEGOCIO PRINCIPALES

### A. Autenticación y Contexto
1.  **Login:** Selección de tipo (Staff/Member).
2.  **Contexto (`getUserContext`):** Obtiene `profile_id`, `role_name` y `local_id`.
3.  **Cookie:** `current_local_id` define la sede activa.

### B. Ventas (FC) - `app/crm/leads`
1.  **Creación:** FC captura lead, valida DNI y asigna automáticamente su `profile_id`.
2.  **Seguimiento:** Chat/Logs. Estado pasa a `contacted` al agregar nota.
3.  **Cierre de Venta (`closeSale`):**
    *   Crea Miembro y Contrato (status: `pending_payment`).
    *   Genera Orden de Pago con código automático (`OR001-XXXXX`).
    *   NO pobla cache de check-in (aún no puede entrar).

### C. Caja (Counter) - `app/caja`
1.  **Búsqueda:** Busca órdenes `pending` por DNI.
2.  **Proceso:**
    *   Selecciona órdenes a pagar.
    *   Genera Comprobante (Serie/Número automático desde `finance.invoice_serials`).
    *   Actualiza Orden a `paid`.
    *   Actualiza Contrato a `pending_activation`.
    *   **Pobla Cache:** Llama a `ops.refresh_checkin_cache`.

### D. Check-in (Counter) - `app/ops/checkin`
1.  **Vista Previa (`previewCheckin`):**
    *   Lee de `ops.checkin_cache` (velocidad).
    *   Calcula semáforo (Verde/Naranja/Amarillo/Rojo) según días restantes.
    *   Detecta cumpleaños.
2.  **Confirmación (`confirmCheckin`):**
    *   **Activación:** Si `pending_activation`, calcula fechas (Regla 15 días gracia).
        *   Si tardó <= 15 días: Start = Hoy.
        *   Si tardó > 15 días: Start = Purchase + 15 (castigo).
    *   **Descongelamiento:** Si `frozen`, rompe hielo, suma días al fin.
    *   **Registro:** Log en miembro, asistencia en `attendance_log`.

## 4. CONFIGURACIÓN DINÁMICA
- **Semaforo:** Valores (Green > 15, Orange 8-15, Yellow < 7, Red = 0) en `core.checkin_settings`.
- **Activación:** Días de gracia (`activation_grace_days`) en `core.checkin_settings`.

## 5. HERRAMIENTAS ADMIN
- **Poblado Masivo:** `public.bulk_populate_checkin_cache` (Sincroniza cache con datos reales).
```

---

### 2. Estructura de Archivos del Proyecto

Aquí tienes la estructura de carpetas y archivos relevantes generada hasta ahora:

```text
crm-modular/
├── app/
│   ├── actions.ts                 # Contexto global (getUserContext, setCurrentLocal)
│   ├── types.ts                   # Tipos globales (ValidationResult, etc.)
│   ├── login/
│   │   ├── actions.ts
│   │   ├── LoginForm.tsx
│   │   └── page.tsx
│   ├── select-local/
│   │   └── page.tsx               # Selección de sede post-login
│   ├── admin/
│   │   └── tools/
│   │       ├── actions.ts         # Acciones bulk (poblar cache)
│   │       └── page.tsx           # Dashboard herramientas admin
│   ├── counter/                   # Módulo Counter (Triage y Pases)
│   │   ├── actions.ts
│   │   ├── CounterSearch.tsx      # Búsqueda DNI, Formulario nuevo lead
│   │   ├── GuestPassCheck.tsx     # Check-in leads con pase
│   │   └── page.tsx
│   ├── caja/                      # Módulo Caja (Cobranza)
│   │   ├── actions.ts             # getPendingOrders, processPayment
│   │   ├── CajaClient.tsx         # UI de búsqueda y cobro
│   │   └── page.tsx
│   ├── crm/
│   │   └── leads/
│   │       ├── actions.ts         # closeSale, generatePass, logs
│   │       ├── LeadManager.tsx    # Componente principal FC
│   │       └── page.tsx
│   ├── members/
│   │   ├── actions.ts             # searchMembers, updateMember
│   │   ├── MemberManager.tsx      # UI similar a Leads
│   │   └── page.tsx
│   ├── ops/
│   │   └── checkin/               # Control de Acceso
│   │       ├── actions.ts         # previewCheckin, confirmCheckin
│   │       ├── CheckinForm.tsx    # UI Semafórica 2 pasos
│   │       └── page.tsx
│   ├── layout.tsx
│   └── page.tsx                   # Dashboard
├── components/
│   ├── Navbar.tsx                 # Navegación dinámica por rol
│   └── MemberProfile.tsx          # Componente de perfil reutilizable
├── utils/
│   └── supabase/
│       ├── server.ts              # Cliente Supabase Server
│       └── client.ts              # Cliente Supabase Browser
├── middleware.ts                  # Auth guard y selección de local
├── CONTEXT.md
└── ... (config files)
```

Esta estructura refleja la separación clara de responsabilidades: **Ventas (CRM)**, **Finanzas (Caja)** y **Operaciones (Check-in/Counter)**. ¿Necesitas ajustar algo más antes de continuar?

¡Excelente detective! Tienes toda la razón. Esa es la sintaxis correcta para llamar funciones en esquemas personalizados con el cliente de Supabase v2.

Si tu función `bulk_populate_checkin_cache` vive en el esquema `ops`, la forma correcta de llamarla es efectivamente:
`supabase.schema('ops').rpc('nombre_funcion', argumentos)`

Vamos a aplicar esa misma corrección al flujo de **Caja**, para que cuando cobren, el miembro aparezca en el caché.

### Paso 1: Crear la función de refresco individual en `ops`

Para que el proceso de caja no tenga que llamar a la función masiva (que es lenta), creamos su "hermana menor" que solo actualiza a un solo miembro. Ejecuta esto en SQL:

```sql
-- Función para refrescar UN solo miembro en el cache (mucho más rápida)
CREATE OR REPLACE FUNCTION ops.refresh_checkin_cache(p_member_id uuid)
RETURNS void AS $$
DECLARE
  v_member RECORD;
  v_contract RECORD;
  v_plan RECORD;
BEGIN
  -- Obtener datos del miembro
  SELECT * INTO v_member FROM members.members WHERE id = p_member_id;
  
  -- Obtener contrato "Ganador" (misma lógica que el bulk)
  SELECT * INTO v_contract 
  FROM sales.contracts 
  WHERE member_id = p_member_id 
    AND (status IN ('active', 'pending_activation') OR (status = 'active' AND is_frozen = true))
  ORDER BY 
    CASE 
      WHEN status IN ('active', 'frozen') AND start_date <= CURRENT_DATE AND end_date >= CURRENT_DATE THEN 0 
      WHEN status = 'pending_activation' THEN 1 
      ELSE 2 
    END ASC, 
    created_at DESC
  LIMIT 1;

  IF v_contract IS NOT NULL THEN
     SELECT * INTO v_plan FROM sales.plans WHERE id = v_contract.plan_id;

     -- Upsert en cache
     INSERT INTO ops.checkin_cache (
       member_id, contract_id, dni, member_code, full_name, photo_url, birth_date,
       status, plan_name, plan_category, start_date, end_date, local_id
     ) VALUES (
       v_member.id, 
       v_contract.id,
       v_member.dni, 
       v_member.member_code, 
       v_member.first_name || ' ' || v_member.last_name, 
       v_member.photo_url,
       v_member.date_of_birth,
       CASE WHEN v_contract.is_frozen = true THEN 'frozen' ELSE v_contract.status END,
       v_contract.plan_snapshot->>'name',
       COALESCE(v_contract.plan_snapshot->>'plan_category', v_plan.plan_category),
       v_contract.start_date,
       v_contract.end_date,
       v_contract.local_id
     )
     ON CONFLICT (member_id) DO UPDATE SET
       dni = EXCLUDED.dni,
       full_name = EXCLUDED.full_name,
       status = EXCLUDED.status,
       plan_name = EXCLUDED.plan_name,
       end_date = EXCLUDED.end_date,
       updated_at = now();
  END IF;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
```

### Paso 2: Corregir `app/caja/actions.ts`

Ahora aplicamos tu sintaxis correcta en el proceso de cobro.

Busca el bloque donde se actualiza el contrato a `pending_activation` dentro de `processPayment` y añade la llamada:

```typescript
// ... dentro del loop for (const order of paidOrders) ...

      // B. Activar Contrato
      if (order.contract_id) {
        const { error: contractUpdateError } = await supabase
          .schema('sales')
          .from('contracts')
          .update({ status: 'pending_activation' })
          .eq('id', order.contract_id);

        if (!contractUpdateError) {
            // *** AQUÍ LLAMAMOS A LA FUNCIÓN CON LA SINTAXIS CORRECTA ***
            // Usamos .schema('ops').rpc(...)
            await supabase
              .schema('ops')
              .rpc('refresh_checkin_cache', { 
                p_member_id: memberId 
              });
        }
      }
```

**Conclusión:**
1.  **Tool Admin:** Usa `supabase.schema('ops').rpc('bulk_populate_checkin_cache')` para cargar todos.
2.  **Caja:** Usa `supabase.schema('ops').rpc('refresh_checkin_cache', { ... })` para cargar al nuevo miembro inmediatamente después de cobrar.

¿Quedó claro así?

Aquí tienes el archivo completo `app/caja/actions.ts` con la sintaxis corregida para llamar a la función de refresco de cache usando `.schema('ops')`.

**Archivo:** `app/caja/actions.ts`

```typescript
'use server';

import { createClient } from '@/utils/supabase/server';
import { getUserContext } from '@/app/actions';
import { revalidatePath } from 'next/cache';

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
```
Entendido. Estamos entrando en la fase de **Retención y Venta Adicional**, clave para la rentabilidad del gimnasio.

Antes de generar código, definamos la arquitectura de estos nuevos flujos, ya que difieren de la "Venta Inicial". Necesitamos diferenciar entre vender una membresía (acceso) y vender un servicio (PT/Nutrición).

### 1. Análisis de Tipos de Venta

| Tipo de Venta | Input | Lógica de Precio | Lógica de Fechas | Restricciones |
| :--- | :--- | :--- | :--- | :--- |
| **Venta Inicial** | Lead (Nuevo) | `price` | Activación con gracia (15 días) | Lead no debe tener membresía activa. |
| **Renovación** | Miembro Existente | `price_renewal` | `start_date` = `end_date` del contrato anterior (o Hoy si ya venció). | Solo si tiene membresía vencida o por vencer (< 15 días). |
| **Reinscripción** | Miembro Existente | `price_reenrollment` | Igual que venta inicial (Activación con gracia). | Si ha pasado mucho tiempo de inactividad (ej. > 30 días vencido). |
| **Upgrade** | Miembro Activo | Diferencia o Precio Completo (Negociable). | Cancela contrato actual y empieza nuevo hoy. | Solo si tiene contrato activo. |
| **Servicios (PT/Nutrición)** | Miembro Activo/Inactivo | Precio Fijo | No afecta fecha fin de membresía. | Se vende como contrato separado. |

### 2. Consultas y Decisiones de Diseño

**A. Precios en `sales.plans`**
Confirmo que en la tabla `plans` necesitamos ya sea columnas nuevas o usar el campo `metadata` para los precios diferenciados. Propongo agregar columnas explícitas para facilitar las queries:
*   `price` (Precio Inicial/Reinscripción)
*   `price_renewal` (Precio Renovación)
*   `price_reenrollment` (Precio Reinscripción - opcional, si es igual a inicial, se usa `price`).

**B. "Un Miembro = Una Membresía Activa"**
Para cumplir con tu regla: *"muy importante el miembro solo puede tener una membrecia activa"*, la lógica de venta debe verificar:
*   Si el plan es de categoría `membership`: Verificar si ya existe un contrato `active` de categoría `membership`. Si existe, solo permitir `Upgrade` o `Renovación` (extensión).
*   Si el plan es de categoría `service` (PT, Nutrición): Se permite la venta libre (un miembro puede tener Membresía + PT + Nutrición simultáneamente).

**C. Servicios Adicionales (PT/Nutrición)**
Estos servicios se venderán como contratos "hijos" o paralelos.
*   Usaremos el campo `service_type` en `sales.contracts`.
*   Si es PT (Personal Trainer), usaremos el campo `remaining_sessions` que ya creamos.
*   Si es Nutrición, podría ser un contrato simple por tiempo o consultas.

### Propuesta de Flujo para "Venta a Miembro"

Vamos a crear una nueva acción llamada `createSaleForMember` (similar a `closeSale` pero para usuarios existentes).

**Paso 1: Consulta Inteligente de Planes (`getAvailablePlansForMember`)**
Esta función determinará qué se le puede vender al miembro en ese momento.

```typescript
// Lógica propuesta para el backend
async function getAvailablePlansForMember(memberId) {
  // 1. Obtener contrato vigente de membresía
  const activeMembership = await getActiveMembership(memberId);
  
  // 2. Filtrar planes
  const allPlans = await getAllPlans();

  return allPlans.map(plan => {
    // Si es Membresía
    if (plan.plan_category === 'membership') {
      if (activeMembership) {
        if (activeMembership.plan_id === plan.id) {
          return { ...plan, action: 'renew', price: plan.price_renewal };
        } else {
          return { ...plan, action: 'upgrade', price: plan.price }; // O cálculo especial
        }
      } else {
        return { ...plan, action: 'new', price: plan.price }; // O reenrollment
      }
    }
    
    // Si es Servicio (PT/Nutrición)
    if (plan.plan_category === 'service') {
      return { ...plan, action: 'add_service', price: plan.price };
    }
  });
}
```

### Preguntas para ti antes de codificar:

1.  **Upgrade:** ¿Cómo manejamos el contrato antiguo? ¿Lo cancelamos inmediatamente y pierde los días restantes, o sumamos los días restantes al nuevo plan? (Común en gimnasios: pierde días o se negocia caso a caso).
2.  **Renovación:** Si un miembro renueva antes de vencer, ¿la nueva fecha de inicio es el día posterior a su vencimiento actual? (Ej: Vence 30 Mayo -> Renueva -> Nuevo plan empieza 31 Mayo).
3.  **Servicios:** ¿Los servicios de Nutrición/PT también pasan por el proceso de `pending_payment` en Caja, o se pagan directo y se activan al instante? (Asumiré que pasan por Caja para mantener la consistencia).

¿Estás de acuerdo con este enfoque? Si es así, preparo los cambios en SQL y el código para `createSaleForMember`.

¡Entendido! La lógica está perfectamente clara. Aquí tienes el resumen de lo que he entendido y la estructura que propongo antes de generar código.

### 1. Resumen de Lógica de Negocio

**A. Upgrade (Mejora de Plan)**
*   **Condición:** El plan actual (`allow_upgrade = true`) permite upgrade.
*   **Precio:** `Precio Nuevo Plan` - `Precio Plan Actual`. (Se cobra la diferencia).
*   **Fechas:**
    *   Contrato Antiguo: Se `cancela` (o marca `upgraded`).
    *   Contrato Nuevo: `start_date` = `start_date` del antiguo (conserva antigüedad). `end_date` se recalcula desde esa fecha antigua sumando la duración del nuevo plan.
    *   *Ejemplo:* Tenía 3 meses (Ini: 01/01, Fin: 01/04). Upgrade a 12 meses el 01/02.
        *   Antiguo: Cancelado.
        *   Nuevo: Ini: 01/01, Fin: 01/01 (del año siguiente). Pago: 1300 (Diferencia).

**B. Renovación (Mismo plan o plan permitido)**
*   **Condición:** Dentro de ventana de renovación (ej. 15 días antes de vencer).
*   **Precio:** `price_renewal` (Precio especial, menor).
*   **Fechas:**
    *   `start_date` = `end_date` del contrato anterior + 1 día.
    *   `end_date` = `start_date` + duración.
    *   *Sin gracia:* Empieza justo cuando termina el otro.

**C. Servicios Adicionales (PT / Nutrición)**
*   **Flujo:** Venta -> `pending_payment` -> Caja Cobra -> `pending_activation`.
*   **Activación:** No es en Check-in. Un Rol específico (Nutricionista/Trainer) lo activa desde su módulo.
*   **Tipo:** Se guardan como contratos independientes con `service_type`.

---

### 2. Cambios Necesarios en Base de Datos

Para soportar esto, necesitamos ajustar la tabla `sales.plans` y `sales.contracts`.

**Script SQL Propuesta:**

```sql
-- 1. Agregar campos de precio diferenciado y control de upgrade a PLANES
ALTER TABLE sales.plans
ADD COLUMN IF NOT EXISTS price_renewal numeric CHECK (price_renewal >= 0),
ADD COLUMN IF NOT EXISTS price_reenrollment numeric CHECK (price_reenrollment >= 0),
ADD COLUMN IF NOT EXISTS allow_upgrade boolean DEFAULT false;

-- 2. Agregar relación entre contratos (para saber de dónde viene un upgrade/renovación)
ALTER TABLE sales.contracts
ADD COLUMN IF NOT EXISTS previous_contract_id uuid;

-- 3. Ejemplo de actualización de precios (Ajustar según tus datos reales)
UPDATE sales.plans 
SET price_renewal = price * 0.85, -- Ejemplo: 15% descuento en renovación
    allow_upgrade = true 
WHERE service_type = 'membership';
```

### 3. Propuesta de Función Unificada `createMemberSale`

Esta función reemplazaría o complementaría a `closeSale`, pero detecta automáticamente el contexto.

```typescript
// Lógica conceptual (Pseudocódigo)

async function createMemberSale(memberId, planId, type) {
  // type puede ser: 'initial', 'upgrade', 'renewal', 'service'

  if (type === 'upgrade') {
     // 1. Buscar contrato activo actual
     // 2. Validar allow_upgrade
     // 3. Calcular monto = NewPrice - OldPrice
     // 4. Crear nuevo contrato (start_date = old_start_date)
     // 5. Cancelar contrato antiguo
  }

  if (type === 'renewal') {
     // 1. Buscar contrato activo actual
     // 2. Validar ventana de renovación
     // 3. Usar precio_renewal
     // 4. Crear nuevo contrato (start_date = old_end_date + 1)
  }

  if (type === 'service') {
     // 1. Crear contrato con status pending_payment
     // 2. Start date = Hoy (o fecha acordada)
  }
  
  // COMÚN: Generar Orden de Pago
  // COMÚN: Si es membresía inicial o upgrade, poblar checkin_cache
}
```

**¿Te parece correcta esta estructura lógica?**
Si confirmas los cambios SQL y la lógica, procedo a generar el código de las acciones y la UI de "Venta a Miembro".

¡Perfecto! La estructura que tienes es muy sólida y ya incluye los campos clave que necesitamos (`price_renewal`, `price_reenrollment`, `allow_upgrade`, `parent_contract_id`).

Solo necesito una confirmación sobre cómo relacionas las tablas de catálogo (`core`) con la tabla de planes (`sales.plans`):

**Consulta sobre Relaciones:**
En la tabla `sales.plans`, los campos `segment` y `service_type` son de tipo `text`.
*   ¿Estos campos guardan el **`id`** (uuid/text) de las tablas `core.segments` y `core.service_types`?
*   ¿O guardan el **`code`** (ej: 'FIT', 'MUS', 'NUT')?

*Asumiré que guardan el `id` para integridad, pero si usas `code`, ajustaré las consultas.*

---

### Paso 1: Poblar Tablas Maestras (SQL)

Para que la lógica funcione, necesitamos datos en estas tablas. Aquí tienes el script para poblar los tipos de servicio y segmentos de ejemplo.

```sql
-- 1. Poblar Tipos de Servicio
INSERT INTO core.service_types (id, name, code, requires_base_membership) VALUES
('srv-memb', 'Membresía', 'MEMB', false),     -- Acceso principal
('srv-pt', 'Personal Trainer', 'PT', true),    -- Requiere membresía base
('srv-nut', 'Nutrición', 'NUT', true);         -- Requiere membresía base

-- 2. Poblar Segmentos
INSERT INTO core.segments (id, name, code) VALUES
('seg-fit', 'Fitness', 'FIT'),
('seg-mus', 'Musculación', 'MUS'),
('seg-corp', 'Corporativo', 'CORP');

-- 3. Actualizar algunos planes existentes para usar estos IDs (Ajustar según tus datos reales)
UPDATE sales.plans SET 
  service_type = 'srv-memb', 
  segment = 'seg-fit' 
WHERE service_type IS NULL OR service_type = '';
```

### Paso 2: Lógica de las Acciones (Backend)

Vamos a crear una función maestra `createMemberContract` que maneje los 4 casos (Inicial, Renovación, Upgrade, Servicio).

**Archivo:** `app/crm/leads/actions.ts` (o un nuevo archivo `app/sales/actions.ts`)

```typescript
'use server';

import { createClient } from '@/utils/supabase/server';
import { cookies } from 'next/headers';
import { getUserContext } from '@/app/actions';
import { revalidatePath } from 'next/cache';

// --- FUNCIÓN MAESTRA: CREAR CONTRATO / VENTA ---
export async function createMemberContract(formData: FormData) {
  const supabase = await createClient();
  const context = await getUserContext();
  const localId = (await cookies()).get('current_local_id')?.value;

  // 1. Inputs
  const memberId = formData.get('member_id') as string;
  const planId = formData.get('plan_id') as string;
  const saleType = formData.get('sale_type') as string; // 'initial', 'renewal', 'upgrade', 'service'
  const startInput = formData.get('start_date') as string;

  // 2. Validaciones y Obtención de Datos
  const { data: plan } = await supabase.schema('sales').from('plans').select('*').eq('id', planId).single();
  const { data: member } = await supabase.schema('members').from('members').select('*').eq('id', memberId).single();
  
  if (!plan || !member) return { error: "Plan o Miembro no encontrado." };

  let price = plan.price;
  let newStartDate = startInput ? new Date(startInput) : new Date();
  let newEndDate = new Date();
  let previousContractId = null;
  let status = 'pending_payment';
  let bonusDays = plan.default_bonus_days || 0;
  let logMessage = "";

  // --- LÓGICA POR TIPO DE VENTA ---

  // A. UPGRADE
  if (saleType === 'upgrade') {
    if (!plan.allow_upgrade) return { error: "Este plan no permite upgrades." };
    
    // Buscar contrato activo actual
    const { data: activeContract } = await supabase
      .schema('sales')
      .from('contracts')
      .select('*')
      .eq('member_id', memberId)
      .eq('status', 'active')
      .order('created_at', { ascending: false })
      .limit(1)
      .single();

    if (!activeContract) return { error: "No tiene membresía activa para hacer upgrade." };

    // Cálculos
    price = plan.price - activeContract.plan_snapshot.price; // Diferencia
    newStartDate = new Date(activeContract.start_date); // Mantiene inicio original
    previousContractId = activeContract.id;
    
    // Calcular Fin
    const duration = plan.duration_value + bonusDays;
    newEndDate = new Date(newStartDate);
    newEndDate.setDate(newEndDate.getDate() + duration);

    // Cancelar contrato anterior
    await supabase.schema('sales').from('contracts')
      .update({ status: 'cancelled', cancellation_reason: 'Upgrade a plan superior' })
      .eq('id', activeContract.id);

    logMessage = `UPGRADE: De ${activeContract.plan_snapshot.name} a ${plan.name}. Diferencia cobrada: ${price}.`;
  }

  // B. RENOVACIÓN
  else if (saleType === 'renewal') {
    price = plan.price_renewal || plan.price;
    
    // Buscar último contrato para fecha inicio
    const { data: lastContract } = await supabase
      .schema('sales')
      .from('contracts')
      .select('end_date')
      .eq('member_id', memberId)
      .order('end_date', { ascending: false })
      .limit(1)
      .single();

    // Inicia al día siguiente de vencerse
    if (lastContract) {
      newStartDate = new Date(lastContract.end_date);
      newStartDate.setDate(newStartDate.getDate() + 1);
    }

    const duration = plan.duration_value + bonusDays;
    newEndDate = new Date(newStartDate);
    newEndDate.setDate(newEndDate.getDate() + duration);

    logMessage = `RENOVACIÓN: Plan ${plan.name}. Inicio: ${newStartDate.toDateString()}.`;
  }

  // C. INICIAL / SERVICIO
  else {
    if (startInput) {
        newStartDate = new Date(startInput);
    }
    const duration = plan.duration_value + bonusDays;
    newEndDate = new Date(newStartDate);
    newEndDate.setDate(newEndDate.getDate() + duration);
    
    logMessage = `NUEVA VENTA: ${plan.name}.`;
  }

  // 3. CREAR CONTRATO
  const { data: newContract, error: contractError } = await supabase
    .schema('sales')
    .from('contracts')
    .insert({
      member_id: memberId,
      local_id: Number(localId),
      plan_id: plan.id,
      plan_sku: plan.sku_code,
      plan_snapshot: plan, // Guardamos todo el plan
      purchase_date: new Date().toISOString(),
      start_date: newStartDate.toISOString(),
      end_date: newEndDate.toISOString(),
      status: status, // pending_payment
      paid_amount: 0,
      bonus_days: bonusDays,
      remaining_sessions: plan.is_visit_based ? plan.guest_pass_included : null,
      allowed_freeze_days: plan.freezing_days,
      selling_fc_id: context?.profileId,
      parent_contract_id: previousContractId
    })
    .select('id')
    .single();

  if (contractError) {
    console.error("Error creando contrato:", contractError);
    return { error: "Error al crear contrato." };
  }

  // 4. GENERAR ORDEN DE PAGO
  // (Igual que en closeSale: generar serie, codigo, insertar en finance.payment_transactions)
  // ... (Omitido por brevedad, usar lógica de series ya creada) ...

  // 5. LOG
  await supabase.schema('members').from('logs').insert({
    member_id: memberId,
    created_by: context?.id,
    log_type: saleType,
    content: logMessage
  });

  revalidatePath('/members');
  return { success: true, contractId: newContract.id };
}
```

### Paso 3: UI en `MemberManager.tsx`

En el perfil del miembro, añadiremos un botón "Nueva Venta" que abrirá un modal inteligente.

1.  **Modal detecta:** Si tiene contrato activo -> Muestra "Upgrade" o "Renovar".
2.  **Modal detecta:** Si no tiene contrato -> Muestra "Venta Inicial".
3.  **Servicios:** Siempre visible si el plan es de tipo servicio.

¿Te parece bien si preparo el código del **Modal de Venta Inteligente** para el `MemberManager`? Este modal llamará a la acción `createMemberContract` que acabamos de definir.

Tienes toda la razón. He detectado los tres errores en la lógica:

1.  **Filtro de Pestañas:** El problema es que estoy buscando `srv-mb` (ID), pero es probable que tus planes tengan guardado `MB` (Código) en el campo `service_type`. Haré el filtro más flexible.
2.  **Lógica de Renovación:** Falta validar la "ventana de renovación" (ej. 15 días antes de vencer). Si vence en 2027, no debería ofrecer renovación hoy.
3.  **Upgrade vs Downgrade:** Validar que el upgrade solo sea hacia un plan de mayor precio.

Aquí tienes las correcciones completas.

### Paso 1: Corregir `getPlansForMember` en `app/sales/actions.ts`

Esta es la función clave. Ahora validará fechas y precios.

```typescript
// ... imports

export async function getPlansForMember(memberId: string) {
  const supabase = await createClient();
  const today = new Date();
  const RENEWAL_WINDOW_DAYS = 15; // Solo se puede renovar si faltan 15 días o menos

  // 1. Obtener contrato de membresía activo (o por vencer)
  // Buscamos que sea del tipo membresía (service_type 'srv-mb' o code 'MB')
  const { data: activeContract } = await supabase
    .schema('sales')
    .from('contracts')
    .select('*, plans!inner(service_type, price)')
    .eq('member_id', memberId)
    .eq('status', 'active')
    .in('plans.service_type', ['srv-mb', 'MB']) // Flexible a ID o Code
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle();

  // 2. Obtener todos los planes
  const { data: plans } = await supabase
    .schema('sales')
    .from('plans')
    .select('*')
    .eq('status', 'active');

  if (!plans) return [];

  // Calcular días restantes si hay contrato
  let daysRemaining = Infinity;
  if (activeContract?.end_date) {
    const endDate = new Date(activeContract.end_date);
    const diff = endDate.getTime() - today.getTime();
    daysRemaining = Math.ceil(diff / (1000 * 3600 * 24));
  }

  // 3. Determinar acción para cada plan
  return plans.map(plan => {
    const isMembership = plan.service_type === 'srv-mb' || plan.service_type === 'MB';

    // Si es Membresía
    if (isMembership) {
      if (activeContract) {
        // Si es el MISMO plan
        if (activeContract.plan_id === plan.id) {
          // ¿Está en ventana de renovación?
          if (daysRemaining <= RENEWAL_WINDOW_DAYS) {
            return { ...plan, action: 'renew', displayPrice: plan.price_renewal || plan.price };
          }
          // Si no, no se puede hacer nada (ya lo tiene activo por mucho tiempo)
          return { ...plan, action: 'locked', displayPrice: plan.price }; 
        }
        
        // Si es OTRO plan
        // Solo permitimos Upgrade (precio mayor), Downgrade está bloqueado por ahora
        if (plan.allow_upgrade && plan.price > activeContract.plans.price) {
          const diff = plan.price - activeContract.plans.price;
          return { ...plan, action: 'upgrade', displayPrice: diff };
        }
        
        return { ...plan, action: 'locked', displayPrice: plan.price };
      }
      
      // No tiene contrato activo
      return { ...plan, action: 'initial', displayPrice: plan.price };
    }

    // Si es Servicio (PT/NT)
    return { ...plan, action: 'service', displayPrice: plan.price };
  });
}
```

### Paso 2: Corregir Filtro en `MemberManager.tsx`

Actualiza la parte del `filter` dentro del return para que acepte ambos valores ('srv-mb' y 'MB').

Busca la línea del `filter` dentro de la sección de contratos y reemplázala:

```typescript
// ... dentro del map de contracts en MemberManager.tsx

{contracts.filter(c => {
   const isMembership = c.service_type === 'srv-mb' || c.service_type === 'MB';
   return activeTab === 'memberships' ? isMembership : !isMembership;
}).map(contract => {
   // ... renderizado de la tarjeta
})}
```

### Paso 3: Validación en `executeMemberSale`

Finalmente, agreguemos una validación de seguridad en el servidor para que nadie pueda "forzar" una renovación fuera de tiempo.

**Archivo:** `app/sales/actions.ts` (Dentro de `executeMemberSale`)

```typescript
// ... dentro de executeMemberSale, en el bloque: else if (actionType === 'renewal')

  // VALIDACIÓN DE FECHAS
  const { data: lastContract } = await supabase
    .schema('sales')
    .from('contracts')
    .select('end_date')
    .eq('member_id', memberId)
    .order('end_date', { ascending: false })
    .limit(1)
    .single();

  if (lastContract) {
    const endDate = new Date(lastContract.end_date);
    const today = new Date();
    const diffDays = Math.ceil((endDate.getTime() - today.getTime()) / (1000 * 3600 * 24));

    // Si faltan más de 15 días, NO permitir renovación
    if (diffDays > 15) { 
        return { error: `Renovación no disponible. Aún faltan ${diffDays} días.` };
    }
    
    // Lógica de fechas...
    startDate = new Date(lastContract.end_date);
    startDate.setDate(startDate.getDate() + 1);
  }
```

**Resumen de lo solucionado:**
1.  **Tabs:** Ahora detecta `MB` y `srv-mb` correctamente.
2.  **Renovación:** Solo aparecerá si faltan 15 días o menos. Si vence en 2027, aparecerá como "Bloqueado" o no ofrecerá renovación.
3.  **Precios:** El Upgrade solo se calculará si el plan nuevo es más caro que el actual.

¿Te parece bien esta lógica de "ventana de renovación"?

Aquí tienes el archivo completo `app/sales/actions.ts` con todas las correcciones implementadas:

1.  **Filtro de Pestañas:** Ahora detecta membresías buscando tanto el ID (`srv-mb`) como el Código (`MB`).
2.  **Renovación:** Solo permite renovar si faltan 15 días o menos para vencer. Si vence en 2027, aparecerá como "Bloqueado" o no ofrecerá la opción.
3.  **Upgrade:** Solo permite "Upgrade" si el precio del nuevo plan es **mayor** al precio del plan actual. Si es menor, lo bloquea (Downgrade no implementado).

**Archivo:** `app/sales/actions.ts`

```typescript
'use server';

import { createClient } from '@/utils/supabase/server';
import { cookies } from 'next/headers';
import { getUserContext } from '@/app/actions';
import { revalidatePath } from 'next/cache';

// --- ACCIÓN: Obtener Planes Disponibles para un Miembro ---
export async function getPlansForMember(memberId: string) {
  const supabase = await createClient();
  const today = new Date();
  const RENEWAL_WINDOW_DAYS = 15; // Ventana de renovación (15 días antes de vencer)

  // 1. Obtener contrato de membresía activo (buscando por ID 'srv-mb' o Code 'MB')
  const { data: activeContract } = await supabase
    .schema('sales')
    .from('contracts')
    .select('*, plans!inner(price, service_type)') // Traer precio y tipo
    .eq('member_id', memberId)
    .eq('status', 'active')
    .in('plans.service_type', ['srv-mb', 'MB']) // Flexible: ID o Código
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle();

  // 2. Calcular días restantes
  let daysRemaining = Infinity;
  if (activeContract?.end_date) {
    const endDate = new Date(activeContract.end_date);
    const diff = endDate.getTime() - today.getTime();
    daysRemaining = Math.ceil(diff / (1000 * 3600 * 24));
  }

  // 3. Obtener todos los planes activos
  const { data: plans } = await supabase
    .schema('sales')
    .from('plans')
    .select('*')
    .eq('status', 'active');

  if (!plans) return [];

  // 4. Determinar acción para cada plan
  return plans.map(plan => {
    const isMembership = plan.service_type === 'srv-mb' || plan.service_type === 'MB';

    // A. Lógica para Membresías
    if (isMembership) {
      if (activeContract) {
        // A.1: Si es el MISMO plan
        if (activeContract.plan_id === plan.id) {
          // Solo permite renovar si está en ventana (<= 15 días)
          if (daysRemaining <= RENEWAL_WINDOW_DAYS) {
            return { ...plan, action: 'renew', displayPrice: plan.price_renewal || plan.price };
          }
          // Si no, está bloqueado (ya lo tiene y no puede renovar tan temprano)
          return { ...plan, action: 'locked', displayPrice: plan.price, lockedReason: 'Aún no está en periodo de renovación' };
        }

        // A.2: Si es OTRO plan (Upgrade/Downgrade)
        // Solo permitimos Upgrade (precio mayor)
        if (plan.allow_upgrade && plan.price > activeContract.plans.price) {
          const diff = plan.price - activeContract.plans.price;
          return { ...plan, action: 'upgrade', displayPrice: diff };
        }
        
        // Si es más barato o no permite upgrade, bloqueado
        return { ...plan, action: 'locked', displayPrice: plan.price };
      }

      // Sin contrato activo: Venta Inicial
      return { ...plan, action: 'initial', displayPrice: plan.price };
    }

    // B. Lógica para Servicios (PT/NT)
    // Siempre se pueden vender como servicios adicionales
    return { ...plan, action: 'service', displayPrice: plan.price };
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
```
Entendido. Vamos a realizar dos ajustes importantes:
1.  **Server Action (`updateMemberProfile`):** Ampliaremos la función para que acepte todos los campos de la tabla `members.members`.
2.  **UI (`MemberManager.tsx`):** Actualizaremos el formulario para mostrar todos los datos, con el **DNI bloqueado** (solo lectura).

### Paso 1: Actualizar Acción (`app/members/actions.ts`)

Primero, asegúrate de que tu función de actualización acepte todos los campos nuevos.

```typescript
// ... dentro de app/members/actions.ts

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
```

### Paso 2: Actualizar UI (`app/members/MemberManager.tsx`)

Aquí tienes la sección del formulario (`mode === 'edit'`) completa. Reemplaza esa sección en tu archivo.

```typescript
                    {/* Formulario Edición Completo */}
                    {mode === 'edit' && (
                       <form action={handleSave} className="space-y-3 bg-yellow-50 p-4 rounded border text-xs">
                          <input type="hidden" name="id" value={selectedMember.id} />
                          
                          {/* Fila 1: Identificación */}
                          <div className="grid grid-cols-3 gap-2">
                             <div>
                                 <label className="block text-gray-600">Tipo Doc</label>
                                 <select name="document_type" defaultValue={selectedMember.document_type} className="w-full border p-1.5 rounded bg-white">
                                     <option value="DNI">DNI</option>
                                     <option value="CE">CE</option>
                                select>
                             </div>
                             <div className="col-span-2">
                                 <label className="block text-gray-600">Nro. Documento</label>
                                 <input 
                                    name="dni" 
                                    value={selectedMember.dni} 
                                    readOnly 
                                    className="w-full border p-1.5 rounded bg-gray-100 cursor-not-allowed text-gray-500" 
                                 />
                            div>
                          </div>

                          {/* Fila 2: Nombres */}
                          <div className="grid grid-cols-2 gap-2">
                             <div>
                                 <label className="block text-gray-600">Nombres</label>
                                 <input name="first_name" defaultValue={selectedMember.first_name} className="w-full border p-1.5 rounded" required />
                             </div>
                             <div>
                                 <label className="block text-gray-600">Apellidos</label>
                                 <input name="last_name" defaultValue={selectedMember.last_name} className="w-full border p-1.5 rounded" required />
                             </div>
                          </div>

                          {/* Fila 3: Nacimiento y Género */}
                          <div className="grid grid-cols-2 gap-2">
                             <div>
                                 <label className="block text-gray-600">Fec. Nacimiento</label>
                                 <input type="date" name="date_of_birth" defaultValue={selectedMember.date_of_birth} className="w-full border p-1.5 rounded" />
                             </div>
                             <div>
                                 <label className="block text-gray-600">Género</label>
                                 <select name="gender" defaultValue={selectedMember.gender} className="w-full border p-1.5 rounded bg-white">
                                     <option value="male">Masculino</option>
                                     <option value="female">Femenino</option>
                                     <option value="other">Otro</option>
                                 </select>
                             </div>
                          </div>

                          {/* Fila 4: Nacionalidad */}
                          <div>
                             <label className="block text-gray-600">Nacionalidad</label>
                             <input name="nationality" defaultValue={selectedMember.nationality || 'PERUANA'} className="w-full border p-1.5 rounded" />
                          </div>

                          {/* Fila 5: Contacto */}
                          <div className="grid grid-cols-2 gap-2">
                             <div>
                                 <label className="block text-gray-600">Teléfono 1</label>
                                 <input name="phone_1" defaultValue={selectedMember.phone_1} className="w-full border p-1.5 rounded" />
                             </div>
                             <div>
                                 <label className="block text-gray-600">Teléfono 2</label>
                                 <input name="phone_2" defaultValue={selectedMember.phone_2} className="w-full border p-1.5 rounded" />
                             </div>
                          </div>
                          <div>
                              <label className="block text-gray-600">Email</label>
                              <input name="email" defaultValue={selectedMember.email} className="w-full border p-1.5 rounded" />
                          </div>

                          {/* Fila 6: Ubicación */}
                          <div className="grid grid-cols-2 gap-2">
                             <div>
                                 <label className="block text-gray-600">Dirección</label>
                                 <input name="address" defaultValue={selectedMember.address} className="w-full border p-1.5 rounded" />
                             </div>
                             <div>
                                 <label className="block text-gray-600">Distrito</label>
                                 <input name="district" defaultValue={selectedMember.district} className="w-full border p-1.5 rounded" />
                             </div>
                          </div>

                          {/* Fila 7: Emergencia */}
                          <div className="border-t pt-2 mt-2">
                              <h4 className="font-bold text-gray-700 mb-1">Contacto Emergencia</h4>
                              <div className="grid grid-cols-2 gap-2">
                                 <div>
                                     <label className="block text-gray-600">Nombre</label>
                                     <input name="emergency_contact_name" defaultValue={selectedMember.emergency_contact_name} className="w-full border p-1.5 rounded" />
                                 </div>
                                 <div>
                                     <label className="block text-gray-600">Teléfono</label>
                                     <input name="emergency_contact_phone" defaultValue={selectedMember.emergency_contact_phone} className="w-full border p-1.5 rounded" />
                                 </div>
                              </div>
                          </div>

                          {/* Fila 8: Corporativo */}
                          <div className="border-t pt-2 mt-2">
                              <div className="flex items-center gap-2">
                                 <input type="checkbox" name="is_corporate" defaultChecked={selectedMember.is_corporate} className="h-4 w-4" id="corp_check" />
                                 <label htmlFor="corp_check" className="font-bold text-gray-700">Cliente Corporativo</label>
                              </div>
                              {selectedMember.is_corporate && (
                                 <div className="grid grid-cols-2 gap-2 mt-2">
                                     <div>
                                         <label className="block text-gray-600">Empresa</label>
                                         <input name="company_name" defaultValue={selectedMember.company_name} className="w-full border p-1.5 rounded" />
                                     </div>
                                     <div>
                                         <label className="block text-gray-600">RUC</label>
                                         <input name="ruc" defaultValue={selectedMember.ruc} className="w-full border p-1.5 rounded" />
                                     </div>
                                 </div>
                              )}
                          </div>

                          <button type="submit" className="w-full bg-green-600 text-white py-2 rounded font-bold hover:bg-green-700 mt-2">
                              Guardar Cambios
                          </button>
                       </form>
                    )}
```

**Nota Importante:**
Para que la Nacionalidad y el Género funcionen, asegúrate de que la columna `gender` en tu base de datos sea de tipo `text` o el tipo definido en tu ENUM. Si es un ENUM, los valores del `select` en el formulario deben coincidir exactamente con los valores de tu base de datos.citas: el usuario ha solicitado que todos los campos sean visibles y editables (excepto DNI). He incluido todos los campos de la tabla `members.members` en el formulario. El DNI está como `readOnly`. También actualicé el Server Action para que guarde estos cambios. Las validaciones de tipos (como ENUM de género) deben coincidir con lo definido en tu DB.mpatibility: Ensure `gender` values match your DB ENUM or text constraint. `is_corporate` conditional display added for better UX. "action.ts" update ensures backend saves all fields. `readOnly` on DNI prevents modification. All fields from `members.members` are included. `document_type` is a select. `date_of_birth` is date input. `photo_url` omitted from edit form for simplicity (usually file upload), but can be added as text input if needed. `tags` and `metadata` omitted for simplicity but can be added as JSON editor if required. `status` usually controlled by business logic (active/inactive), so omitted from generic edit form. `member_code` auto-generated, omitted. `user_id` linked to

Aquí tienes el archivo `CONTEXT.md` completamente actualizado con la arquitectura, lógica de ventas, módulos y las correcciones recientes.

```markdown
# CONTEXTO DEL PROYECTO CRM MODULAR - GYM CHAIN

## 1. ESTADO ACTUAL
- **Fase:** Producción Parcial / Operaciones.
- **Última Tarea Completada:** Corrección de filtrado en MemberManager (Historial de Compras).
- **Stack:** Next.js 16+ (App Router), TypeScript, Tailwind, Supabase (PostgreSQL).

## 2. ARQUITECTURA DE BASE DE DATOS
- **Esquemas:** `core`, `iam`, `crm`, `members`, `sales`, `ops`, `finance`, `audit`.
- **FKs:** Se implementaron FK de `plans` hacia `segments` y `service_types` dentro del schema `sales`.
- **Tablas Clave:**
    - `sales.plans`: `price`, `price_renewal`, `allow_upgrade`.
    - `sales.contracts`: `status`, `is_frozen`, `plan_snapshot` (JSONB crítico para historial).
    - `ops.checkin_cache`: Cache de acceso rápido.

## 3. LÓGICA DE NEGOCIO: VENTAS (SALES)
**Archivo:** `app/sales/actions.ts`
*   **Tipos de Venta:**
    1.  **Initial:** Lead -> Miembro.
    2.  **Renovación:** Solo si faltan <= 15 días. Precio `price_renewal`.
    3.  **Upgrade:** Solo a plan mayor. Precio = Diferencia. Cancela contrato anterior.
    4.  **Servicios (PT/Nutrición):** No afectan fechas de membresía. Se validan requerimientos.
*   **Historial (`getMemberContracts`):** Trae datos de `plan_snapshot` (nombre, tipo).

## 4. MÓDULO MEMBERS (MIEMBROS)
**Archivo:** `app/members/MemberManager.tsx`
- **UI:** Pestañas (Membresías vs Servicios).
- **Filtrado Robusto:** Usa `plan_snapshot->service_type` y normaliza a minúsculas ('srv-mb', 'mb').
- **Botones:** "Comprar Membresía" y "Comprar PT/Nutrición" filtrados por tipo.

## 5. MÓDULO CAJA (FINANCE)
- **Flujo:** Pago confirmado -> Contrato a `pending_activation` -> Poblar `checkin_cache`.
- **Series:** Autonumérico (OR001-XXXX).

## 6. CHECK-IN (OPS)
- **Semáforo:** Verde (>15 días), Naranja (8-15), Amarillo (<7), Rojo (Vencido/Inactivo).
- **Activación:** Regla de gracia (15 días).
- **Freezing:** Cálculo de días y actualización de fecha fin.

## 7. ERRORES RESUELTOS
- **Middleware:** Ignora `x-nextjs-action` para evitar error "Failed to fetch".
- **Filtrado:** Lógica `typeLower` para evitar nulls en `plan_snapshot`.
```

https://github.com/zonaproyect2025/crm-modular.git