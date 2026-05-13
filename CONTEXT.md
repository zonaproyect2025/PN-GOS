¡Perfecto! Vamos a "prensar" el concreto para empezar a construir sobre una base sólida.

Aquí tienes el contenido para tu archivo `CONTEXT.md`. **Copia esto, crea un archivo llamado `CONTEXT.md` en la raíz de tu proyecto y pégalo ahí.** Este será nuestro "cerebro externo".

### 1. Contenido para `CONTEXT.md`

```markdown
# CONTEXTO DEL PROYECTO CRM MODULAR

## 1. ROL Y OBJETIVO
Actúas como un Arquitecto de Software y Desarrollador Full Stack Senior.
Objetivo: Desarrollar un CRM modular desacoplado usando arquitectura de microservicios lógicos.

## 2. STACK TECNOLÓGICO DEFINIDO
- **Editor:** VS Code.
- **Frontend & API Gateway:** Vercel (Next.js App Router + TypeScript).
- **Base de Datos:** Supabase (PostgreSQL).
- **Autenticación:** Supabase Auth.
- **Arquitectura:** Modular (Esquemas SQL separados para aislamiento lógico).

## 3. DECISIONES DE ARQUITECTURA (INQUEBRANTABLES)
1. **Aislamiento de Datos:** Cada módulo vive en su propio Schema de PostgreSQL (`core`, `iam`, `crm`, `members`, `sales`, `ops`).
2. **Sin FKs Físicas Cruzadas:** No se permiten `FOREIGN KEY` entre esquemas diferentes. La integridad referencial se valida en la capa de aplicación (API) o mediante triggers lógicos.
3. **Claves Foráneas Lógicas:** Los IDs (UUID) se guardan como campos simples, sin restricción de base de datos.
4. **Seguridad:** Se usará Row Level Security (RLS) de Supabase para protección de datos a nivel de fila.

## 4. MAPA DE MÓDULOS Y ESQUEMAS
- **`core`**: `locations`, `service_types`, `segments`.
- **`iam`**: `profiles`, `roles`, `permissions`, `role_permissions`, `user_phones`, `staff_assignments`.
- **`crm`**: `leads`, `crm_follow_ups`.
- **`members`**: `members`, `member_logs`.
- **`sales`**: `contracts`, `membership_plans`.
- **`ops`**: `attendance_log`, `guest_passes`, `training_sessions`.
- **`audit`**: `audit_logs`.

## 5. ESTADO ACTUAL DEL PROYECTO
- **Fase:** Inicialización del Proyecto.
- **Último completado:** Definición de arquitectura y stack tecnológico.
- **Siguiente paso:** Creación de la estructura de carpetas y scripts SQL de migración a esquemas.

## 6. NOTAS TÉCNICAS
- Usar `gen_random_uuid()` para IDs.
- Las tablas heredadas del sistema monolítico original deben adaptarse para eliminar constraints físicas cruzadas.
```

---

### 2. Paso de Acción Inmediato

Ahora que tienes ese archivo listo (guárdalo), vamos a generar el **Primer entregable técnico**: El Script SQL para preparar Supabase.

Este script hará lo siguiente:
1. Creará los Esquemas (carpetas lógicas) en la base de datos.
2. Moverá/Creará las tablas en sus esquemas correctos.
3. **Importante:** Eliminaremos las restricciones `FOREIGN KEY` que cruzan esquemas para cumplir con nuestra arquitectura modular.

**¿Estás listo para que te genere el primer Script SQL para ejecutarlo en el Editor SQL de Supabase?** Responde "Sí" y te paso el código.

¡Genial! Aquí tienes el **Script SQL de Inicialización**.

Este script está diseñado para ejecutarse en el **Editor SQL de Supabase**. Realiza la "cirugía" necesaria para transformar el esquema monolítico anterior en una estructura modular limpia, eliminando las dependencias físicas (Foreign Keys) que impiden la independencia de los módulos.

### Instrucciones:
1.  Abre tu proyecto en Supabase.
2.  Ve a la pestaña **SQL Editor**.
3.  Crea un nuevo query y pega el siguiente código.
4.  Ejecútalo.

```sql
-- =================================================================================
-- SCRIPT DE MIGRACIÓN: ARQUITECTURA MODULAR CRM
-- Objetivo: Crear esquemas separados y tablas independientes.
-- Nota: Se eliminan Foreign Keys cruzadas para permitir modularidad.
-- =================================================================================

-- 1. HABILITAR EXTENSIONES NECESARIAS
create extension if not exists "uuid-ossp";

-- 2. CREACIÓN DE ENUMS (Dominios de datos globales)
-- Los ubicamos en el schema public para que sean accesibles por todos.
create type public.alert_type as enum ('none', 'warning', 'critical');
create type public.contract_status as enum ('pending_activation', 'active', 'expired', 'cancelled', 'frozen');
create type public.lead_status as enum ('new', 'contacted', 'qualified', 'converted', 'lost');
create type public.session_status as enum ('scheduled', 'completed', 'cancelled', 'no_show');
create type public.gender_type as enum ('male', 'female', 'other', 'prefer_not_say');

-- 3. CREACIÓN DE SCHEMAS (MÓDULOS LÓGICOS)
create schema if not exists core;      -- Configuración base
create schema if not exists iam;       -- Usuarios y Roles
create schema if not exists crm;       -- Prospección
create schema if not exists members;   -- Socios
create schema if not exists sales;     -- Ventas y Planes
create schema if not exists ops;       -- Operaciones y Asistencia
create schema if not exists audit;     -- Auditoría

-- =================================================================================
-- MÓDULO: CORE (Datos Maestros)
-- =================================================================================
create table core.locations (
  id integer generated always as identity primary key,
  name text not null,
  address text,
  city text,
  is_active boolean default true,
  open_time time without time zone,
  close_time time without time zone,
  created_at timestamp with time zone default now()
);

create table core.service_types (
  id text primary key,
  name text not null,
  code text unique,
  requires_base_membership boolean default false
);

create table core.segments (
  id text primary key,
  name text not null,
  code text unique
);

-- =================================================================================
-- MÓDULO: IAM (Identidad y Acceso)
-- =================================================================================
create table iam.roles (
  id uuid primary key default gen_random_uuid(),
  name text unique not null,
  description text,
  is_system boolean default false,
  created_at timestamp with time zone default now()
);

create table iam.permissions (
  id uuid primary key default gen_random_uuid(),
  name text unique not null,
  module text not null,
  action text not null,
  description text
);

create table iam.profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid unique, -- Referencia lógica a auth.users de Supabase
  email text,
  full_name text,
  document_type text default 'DNI',
  document_number text unique,
  phone text,
  photo_url text,
  role_id uuid, -- Sin FK física por ahora, o se puede añadir FK a iam.roles (mismo esquema)
  is_active boolean default true,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

create table iam.role_permissions (
  id uuid primary key default gen_random_uuid(),
  role_id uuid not null,
  permission_id uuid not null,
  created_at timestamp with time zone default now()
  -- FKs internas permitidas (mismo esquema)
);

create table iam.staff_assignments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null, -- Ref lógica a iam.profiles
  local_id integer not null, -- Ref lógica a core.locations
  role_id uuid not null, -- Ref lógica a iam.roles
  is_active boolean default true,
  hired_at timestamp with time zone default now(),
  reports_to uuid -- Ref lógica a iam.profiles
);

-- =================================================================================
-- MÓDULO: CRM (Leads y Seguimiento)
-- =================================================================================
create table crm.leads (
  id uuid primary key default gen_random_uuid(),
  first_name text not null,
  last_name text not null,
  email text,
  phone text,
  source text,
  status public.lead_status default 'new',
  dni text,
  document_type text default 'DNI',
  notes text,
  assigned_fc_id uuid, -- Ref lógica iam.profiles
  registered_by uuid, -- Ref lógica iam.profiles
  lost_reason text,
  deleted_at timestamp with time zone,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

create table crm.follow_ups (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid not null, -- Ref lógica crm.leads
  assigned_to uuid, -- Ref lógica iam.profiles
  task_type text not null,
  due_date timestamp with time zone not null,
  status text default 'pending' check (status = any (array['pending', 'completed', 'skipped'])),
  notes text,
  completed_at timestamp with time zone
);

-- =================================================================================
-- MÓDULO: MEMBERS (Socios)
-- =================================================================================
create table members.members (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid, -- Ref lógica crm.leads
  local_id integer not null, -- Ref lógica core.locations
  member_code text unique not null default (nextval('member_seq'::regclass))::text,
  first_name text not null,
  last_name text not null,
  document_type text,
  dni text not null,
  date_of_birth date,
  gender public.gender_type,
  nationality text default 'PERUANA',
  email text,
  phone_1 text,
  phone_2 text,
  address text,
  district text,
  photo_url text,
  is_corporate boolean default false,
  company_name text,
  ruc text,
  emergency_contact_name text,
  emergency_contact_phone text,
  status text default 'active' check (status = any (array['active', 'inactive', 'suspended'])),
  tags text[] default array[]::text[],
  metadata jsonb default '{}'::jsonb,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now(),
  deleted_at timestamp with time zone
);

create table members.logs (
  id uuid primary key default gen_random_uuid(),
  member_id uuid not null, -- Ref lógica members.members
  created_by uuid not null, -- Ref lógica iam.profiles
  log_type text not null,
  content text not null,
  created_at timestamp with time zone default now()
);

-- =================================================================================
-- MÓDULO: SALES (Planes y Contratos)
-- =================================================================================
create table sales.plans (
  id uuid primary key default gen_random_uuid(),
  sku_code text unique not null,
  name text not null,
  price numeric not null check (price >= 0),
  service_type text not null, -- Ref lógica core.service_types
  segment text not null, -- Ref lógica core.segments
  duration_value integer not null,
  is_visit_based boolean default false,
  freezing_days integer default 0,
  allow_upgrade boolean default true,
  is_promotional boolean default false,
  valid_from date,
  valid_until date,
  default_bonus_days integer default 0,
  guest_pass_included integer default 0,
  status text default 'draft' check (status = any (array['draft', 'active', 'archived'])),
  approved_by uuid, -- Ref lógica iam.profiles
  plan_category text default 'standard',
  available_locations integer[] default array[]::integer[],
  metadata jsonb default '{}'::jsonb,
  created_at timestamp with time zone default now()
);

create table sales.contracts (
  id uuid primary key default gen_random_uuid(),
  member_id uuid not null, -- Ref lógica members.members
  local_id integer not null, -- Ref lógica core.locations
  plan_id uuid not null, -- Ref lógica sales.plans (Mismo esquema: FK permitida si se desea)
  plan_sku text not null,
  plan_snapshot jsonb not null,
  purchase_date timestamp with time zone default now(),
  start_date timestamp with time zone,
  end_date timestamp with time zone,
  auto_activation_date timestamp with time zone,
  cancellation_date timestamp with time zone,
  cancellation_reason text,
  status public.contract_status default 'pending_activation',
  paid_amount numeric not null default 0,
  payment_method text,
  bonus_days integer default 0,
  remaining_sessions integer,
  is_frozen boolean default false,
  freeze_start_date timestamp with time zone,
  freeze_end_date timestamp with time zone,
  total_frozen_days integer default 0,
  parent_contract_id uuid, -- Ref lógica sales.contracts
  has_upgraded boolean default false,
  selling_fc_id text,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

-- =================================================================================
-- MÓDULO: OPS (Operaciones y Asistencia)
-- =================================================================================
create table ops.attendance_log (
  id uuid primary key default gen_random_uuid(),
  member_id uuid not null, -- Ref lógica members.members
  contract_id uuid, -- Ref lógica sales.contracts
  local_id integer not null, -- Ref lógica core.locations
  check_in_time timestamp with time zone default now(),
  check_out_time timestamp with time zone,
  action_taken text not null,
  alert_at_moment public.alert_type not null default 'none',
  device_id text
);

create table ops.guest_passes (
  id uuid primary key default gen_random_uuid(),
  pass_code text not null unique,
  guest_name text not null,
  guest_dni text,
  guest_phone text,
  inviter_id uuid, -- Ref lógica members.members
  local_id integer not null, -- Ref lógica core.locations
  created_at timestamp with time zone default now(),
  valid_date date not null,
  used_at timestamp with time zone,
  status text default 'valid' check (status = any (array['valid', 'used', 'expired']))
);

create table ops.training_sessions (
  id uuid primary key default gen_random_uuid(),
  member_id uuid not null, -- Ref lógica members.members
  trainer_id uuid, -- Ref lógica iam.profiles
  local_id integer not null, -- Ref lógica core.locations
  session_type text not null,
  scheduled_at timestamp with time zone not null,
  status public.session_status default 'scheduled',
  notes text,
  created_at timestamp with time zone default now()
);

-- =================================================================================
-- MÓDULO: AUDIT (Trazabilidad)
-- =================================================================================
create table audit.logs (
  id uuid primary key default gen_random_uuid(),
  action_summary text not null,
  module_name text not null,
  actor_user_id uuid, -- Ref lógica iam.profiles
  affected_entity_id uuid,
  table_affected text,
  ip_address text,
  user_agent text,
  created_at timestamp with time zone default now()
);

-- =================================================================================
-- AGREGAR FOREIGN KEYS DENTRO DEL MISMO ESQUEMA (SEGURIDAD)
-- Nota: Solo se aplican donde la relación es interna del módulo.
-- =================================================================================

-- IAM: Permisos de Rol
alter table iam.role_permissions add constraint fk_role_perm_role foreign key (role_id) references iam.roles(id) on delete cascade;
alter table iam.role_permissions add constraint fk_role_perm_perm foreign key (permission_id) references iam.permissions(id) on delete cascade;

-- SALES: Plan de un contrato
alter table sales.contracts add constraint fk_contract_plan foreign key (plan_id) references sales.plans(id);

-- CRM: Lead de un seguimiento
alter table crm.follow_ups add constraint fk_followup_lead foreign key (lead_id) references crm.leads(id) on delete cascade;
```

---

### 3. Actualiza tu `CONTEXT.md`

Ahora que hemos ejecutado el SQL, actualiza la sección **"Estado Actual"** en tu archivo `CONTEXT.md` para reflejar este progreso.

```markdown
## 5. ESTADO ACTUAL DEL PROYECTO
- **Fase:** Estructura de Base de Datos Creada.
- **Último completado:** Script SQL ejecutado en Supabase. Esquemas (`core`, `iam`, `crm`, `members`, `sales`, `ops`, `audit`) creados.
- **Siguiente paso:** Configurar el entorno de desarrollo en VS Code (Next.js + TypeScript) y conexión a Supabase.
```

**¿Tienes el script ejecutado y el archivo actualizado? Avísame cuando esté listo para pasar a configurar el proyecto en VS Code.**

Ese error ocurre porque en tu base de datos Supabase **ya existían los tipos de datos (ENUMs)** del esquema anterior, o intentaste ejecutar el script dos veces.

Como estamos migrando de un esquema monolítico a uno modular, necesitamos hacer una "limpieza" de la estructura vieja para evitar conflictos.

**Solución:**
Ejecuta este **Script de Limpieza** primero. Este script eliminará los tipos y tablas antiguas de forma segura para que podamos empezar de cero con la arquitectura modular.

Copia y pega esto en el **Editor SQL de Supabase** y ejecútalo:

```sql
-- =================================================================================
-- SCRIPT DE LIMPIEZA: PRE-MIGRACIÓN
-- Objetivo: Eliminar estructuras antiguas para evitar conflictos.
-- =================================================================================

-- 1. Eliminar TABLAS antiguas (si existen en public)
-- Usamos CASCADE para eliminar también dependencias (constraints, triggers)
DROP TABLE IF EXISTS public.attendance_log CASCADE;
DROP TABLE IF EXISTS public.audit_logs CASCADE;
DROP TABLE IF EXISTS public.contracts CASCADE;
DROP TABLE IF EXISTS public.crm_follow_ups CASCADE;
DROP TABLE IF EXISTS public.guest_passes CASCADE;
DROP TABLE IF EXISTS public.leads CASCADE;
DROP TABLE IF EXISTS public.locations CASCADE;
DROP TABLE IF EXISTS public.member_logs CASCADE;
DROP TABLE IF EXISTS public.members CASCADE;
DROP TABLE IF EXISTS public.membership_plans CASCADE;
DROP TABLE IF EXISTS public.permissions CASCADE;
DROP TABLE IF EXISTS public.profiles CASCADE;
DROP TABLE IF EXISTS public.role_permissions CASCADE;
DROP TABLE IF EXISTS public.roles CASCADE;
DROP TABLE IF EXISTS public.segments CASCADE;
DROP TABLE IF EXISTS public.service_types CASCADE;
DROP TABLE IF EXISTS public.staff_assignments CASCADE;
DROP TABLE IF EXISTS public.training_sessions CASCADE;
DROP TABLE IF EXISTS public.user_phones CASCADE;

-- 2. Eliminar TIPOS (ENUMS) antiguos
DROP TYPE IF EXISTS public.alert_type CASCADE;
DROP TYPE IF EXISTS public.contract_status CASCADE;
DROP TYPE IF EXISTS public.lead_status CASCADE;
DROP TYPE IF EXISTS public.session_status CASCADE;
DROP TYPE IF EXISTS public.gender CASCADE;

-- 3. Eliminar Secuencias antiguas si existen
DROP SEQUENCE IF EXISTS public.member_seq CASCADE;

-- Mensaje de éxito
SELECT 'Limpieza completada. Ejecuta ahora el script de creación de esquemas.' as status;
```

---

### Pasos a seguir ahora:

1.  **Ejecuta el script de Limpieza** (el de arriba).
2.  Verifica que diga "Limpieza completada".
3.  **Ejecuta de nuevo el Script de Inicialización** (el largo que te di en el mensaje anterior). Como la base está limpia, no debería dar errores.

**Nota importante:** Si Supabase te muestra un warning diciendo que las tablas `auth.users` o `storage.objects` dependen de algo, ignóralo. Este script solo borra las tablas que listamos, que son las de tu negocio, no las del sistema interno de Supabase.

¿Te funcionó la limpieza? Avísame si sale otro error.

¡Mis disculpas! Ese error ocurre porque en el script de creación hago referencia a una secuencia (`member_seq`) para generar el código de miembro, pero olvidé incluir la instrucción para crear dicha secuencia.

Aquí tienes el **Script de Inicialización Corregido y Completo**.

Cópialo y ejecútalo completo en el Editor SQL de Supabase. Este script incluye la creación de la secuencia faltante.

```sql
-- =================================================================================
-- SCRIPT DE MIGRACIÓN: ARQUITECTURA MODULAR CRM (CORREGIDO)
-- =================================================================================

-- 1. HABILITAR EXTENSIONES NECESARIAS
create extension if not exists "uuid-ossp";

-- 2. CREACIÓN DE ENUMS (Dominios de datos globales)
create type public.alert_type as enum ('none', 'warning', 'critical');
create type public.contract_status as enum ('pending_activation', 'active', 'expired', 'cancelled', 'frozen');
create type public.lead_status as enum ('new', 'contacted', 'qualified', 'converted', 'lost');
create type public.session_status as enum ('scheduled', 'completed', 'cancelled', 'no_show');
create type public.gender_type as enum ('male', 'female', 'other', 'prefer_not_say');

-- 3. CREACIÓN DE SCHEMAS (MÓDULOS LÓGICOS)
create schema if not exists core;
create schema if not exists iam;
create schema if not exists crm;
create schema if not exists members;
create schema if not exists sales;
create schema if not exists ops;
create schema if not exists audit;

-- =================================================================================
-- MÓDULO: CORE (Datos Maestros)
-- =================================================================================
create table core.locations (
  id integer generated always as identity primary key,
  name text not null,
  address text,
  city text,
  is_active boolean default true,
  open_time time without time zone,
  close_time time without time zone,
  created_at timestamp with time zone default now()
);

create table core.service_types (
  id text primary key,
  name text not null,
  code text unique,
  requires_base_membership boolean default false
);

create table core.segments (
  id text primary key,
  name text not null,
  code text unique
);

-- =================================================================================
-- MÓDULO: IAM (Identidad y Acceso)
-- =================================================================================
create table iam.roles (
  id uuid primary key default gen_random_uuid(),
  name text unique not null,
  description text,
  is_system boolean default false,
  created_at timestamp with time zone default now()
);

create table iam.permissions (
  id uuid primary key default gen_random_uuid(),
  name text unique not null,
  module text not null,
  action text not null,
  description text
);

create table iam.profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid unique, 
  email text,
  full_name text,
  document_type text default 'DNI',
  document_number text unique,
  phone text,
  photo_url text,
  role_id uuid, 
  is_active boolean default true,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

create table iam.role_permissions (
  id uuid primary key default gen_random_uuid(),
  role_id uuid not null,
  permission_id uuid not null,
  created_at timestamp with time zone default now()
);

create table iam.staff_assignments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  local_id integer not null,
  role_id uuid not null,
  is_active boolean default true,
  hired_at timestamp with time zone default now(),
  reports_to uuid
);

-- =================================================================================
-- MÓDULO: CRM (Leads y Seguimiento)
-- =================================================================================
create table crm.leads (
  id uuid primary key default gen_random_uuid(),
  first_name text not null,
  last_name text not null,
  email text,
  phone text,
  source text,
  status public.lead_status default 'new',
  dni text,
  document_type text default 'DNI',
  notes text,
  assigned_fc_id uuid,
  registered_by uuid,
  lost_reason text,
  deleted_at timestamp with time zone,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

create table crm.follow_ups (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid not null,
  assigned_to uuid,
  task_type text not null,
  due_date timestamp with time zone not null,
  status text default 'pending' check (status = any (array['pending', 'completed', 'skipped'])),
  notes text,
  completed_at timestamp with time zone
);

-- =================================================================================
-- MÓDULO: MEMBERS (Socios)
-- =================================================================================

-- CREACIÓN DE LA SECUENCIA (Faltaba en el script anterior)
create sequence members.member_seq start 1000;

create table members.members (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid,
  local_id integer not null,
  member_code text unique not null default (nextval('members.member_seq'::regclass))::text,
  first_name text not null,
  last_name text not null,
  document_type text,
  dni text not null,
  date_of_birth date,
  gender public.gender_type,
  nationality text default 'PERUANA',
  email text,
  phone_1 text,
  phone_2 text,
  address text,
  district text,
  photo_url text,
  is_corporate boolean default false,
  company_name text,
  ruc text,
  emergency_contact_name text,
  emergency_contact_phone text,
  status text default 'active' check (status = any (array['active', 'inactive', 'suspended'])),
  tags text[] default array[]::text[],
  metadata jsonb default '{}'::jsonb,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now(),
  deleted_at timestamp with time zone
);

create table members.logs (
  id uuid primary key default gen_random_uuid(),
  member_id uuid not null,
  created_by uuid not null,
  log_type text not null,
  content text not null,
  created_at timestamp with time zone default now()
);

-- =================================================================================
-- MÓDULO: SALES (Planes y Contratos)
-- =================================================================================
create table sales.plans (
  id uuid primary key default gen_random_uuid(),
  sku_code text unique not null,
  name text not null,
  price numeric not null check (price >= 0),
  service_type text not null,
  segment text not null,
  duration_value integer not null,
  is_visit_based boolean default false,
  freezing_days integer default 0,
  allow_upgrade boolean default true,
  is_promotional boolean default false,
  valid_from date,
  valid_until date,
  default_bonus_days integer default 0,
  guest_pass_included integer default 0,
  status text default 'draft' check (status = any (array['draft', 'active', 'archived'])),
  approved_by uuid,
  plan_category text default 'standard',
  available_locations integer[] default array[]::integer[],
  metadata jsonb default '{}'::jsonb,
  created_at timestamp with time zone default now()
);

create table sales.contracts (
  id uuid primary key default gen_random_uuid(),
  member_id uuid not null,
  local_id integer not null,
  plan_id uuid not null,
  plan_sku text not null,
  plan_snapshot jsonb not null,
  purchase_date timestamp with time zone default now(),
  start_date timestamp with time zone,
  end_date timestamp with time zone,
  auto_activation_date timestamp with time zone,
  cancellation_date timestamp with time zone,
  cancellation_reason text,
  status public.contract_status default 'pending_activation',
  paid_amount numeric not null default 0,
  payment_method text,
  bonus_days integer default 0,
  remaining_sessions integer,
  is_frozen boolean default false,
  freeze_start_date timestamp with time zone,
  freeze_end_date timestamp with time zone,
  total_frozen_days integer default 0,
  parent_contract_id uuid,
  has_upgraded boolean default false,
  selling_fc_id text,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

-- =================================================================================
-- MÓDULO: OPS (Operaciones y Asistencia)
-- =================================================================================
create table ops.attendance_log (
  id uuid primary key default gen_random_uuid(),
  member_id uuid not null,
  contract_id uuid,
  local_id integer not null,
  check_in_time timestamp with time zone default now(),
  check_out_time timestamp with time zone,
  action_taken text not null,
  alert_at_moment public.alert_type not null default 'none',
  device_id text
);

create table ops.guest_passes (
  id uuid primary key default gen_random_uuid(),
  pass_code text not null unique,
  guest_name text not null,
  guest_dni text,
  guest_phone text,
  inviter_id uuid,
  local_id integer not null,
  created_at timestamp with time zone default now(),
  valid_date date not null,
  used_at timestamp with time zone,
  status text default 'valid' check (status = any (array['valid', 'used', 'expired']))
);

create table ops.training_sessions (
  id uuid primary key default gen_random_uuid(),
  member_id uuid not null,
  trainer_id uuid,
  local_id integer not null,
  session_type text not null,
  scheduled_at timestamp with time zone not null,
  status public.session_status default 'scheduled',
  notes text,
  created_at timestamp with time zone default now()
);

-- =================================================================================
-- MÓDULO: AUDIT (Trazabilidad)
-- =================================================================================
create table audit.logs (
  id uuid primary key default gen_random_uuid(),
  action_summary text not null,
  module_name text not null,
  actor_user_id uuid,
  affected_entity_id uuid,
  table_affected text,
  ip_address text,
  user_agent text,
  created_at timestamp with time zone default now()
);

-- =================================================================================
-- AGREGAR FOREIGN KEYS DENTRO DEL MISMO ESQUEMA
-- =================================================================================

alter table iam.role_permissions add constraint fk_role_perm_role foreign key (role_id) references iam.roles(id) on delete cascade;
alter table iam.role_permissions add constraint fk_role_perm_perm foreign key (permission_id) references iam.permissions(id) on delete cascade;
alter table sales.contracts add constraint fk_contract_plan foreign key (plan_id) references sales.plans(id);
alter table crm.follow_ups add constraint fk_followup_lead foreign key (lead_id) references crm.leads(id) on delete cascade;

SELECT 'Arquitectura Modular Creada Exitosamente' as status;
```

Una vez ejecutado esto, deberías ver el mensaje de éxito y podremos verificarlo en el paso siguiente. ¿Te funcionó?



¡Excelente trabajo! La base de datos ya está lista y modularizada. Ahora tienes los cimientos de tu arquitectura.

Antes de pasar a VS Code, actualicemos nuestro "cerebro" externo para que si abres un chat nuevo mañana, no perdamos el progreso.

### 1. Actualiza tu archivo `CONTEXT.md`

Reemplaza la sección "Estado Actual" en tu archivo por esto:

```markdown
## 5. ESTADO ACTUAL DEL PROYECTO
- **Fase:** Entorno de Desarrollo Local.
- **Último completado:** Base de datos modular creada en Supabase. Esquemas (`core`, `iam`, `crm`, `members`, `sales`, `ops`, `audit`) operativos.
- **Problemas resueltos:** Limpieza de esquema monolítico anterior, creación de secuencias para códigos de miembro.
- **Siguiente paso:** Inicializar proyecto Next.js en VS Code y conectar a Supabase.
```

---

### 2. Configurando el Proyecto en VS Code

Ahora vamos a crear la estructura del proyecto. Abre tu terminal en VS Code (o tu terminal de comandos) y navega a la carpeta donde quieras guardar el proyecto.

**Paso A: Crear la aplicación Next.js**
Ejecuta este comando. Usaremos TypeScript y el nuevo App Router (estándar moderno):

```bash
npx create-next-app@latest crm-modular
```

Te hará varias preguntas. Responde así:
*   Would you like to use TypeScript? **Yes**
*   Would you like to use ESLint? **Yes**
*   Would you like to use Tailwind CSS? **Yes** (Muy recomendado para UI)
*   Would you like to use `src/` directory? **Yes**
*   Would you like to use App Router? **Yes** (Recomendado)
*   Would you like to customize the default import alias? **No**

**Paso B: Instalar el cliente de Supabase**
Una vez creado, entra a la carpeta e instala las librerías necesarias para conectar con Supabase:

```bash
cd crm-modular
npm install @supabase/supabase-js @supabase/ssr
```

*(Nota: `@supabase/ssr` es el estándar actual para manejar autenticación en Next.js App Router).*

---

### 3. Conectar el Proyecto con Supabase

Ahora necesitamos las "llaves" de tu proyecto Supabase.

1.  Ve a tu panel de **Supabase**.
2.  Haz clic en el icono de **Settings** (Engranaje) al final de la barra izquierda.
3.  Ve a la sección **API**.
4.  Busca dos valores:
    *   **Project URL** (ej: `https://xyz...supabase.co`)
    *   **anon public** (una cadena larga de caracteres).

**Paso C: Crear archivo de entorno**
En VS Code, dentro de la raíz de tu proyecto (`crm-modular`), busca el archivo `.env.local` (si no existe, créalo). Agrega esto:

```env
NEXT_PUBLIC_SUPABASE_URL=TU_URL_AQUI
NEXT_PUBLIC_SUPABASE_ANON_KEY=TU_ANON_KEY_AQUI
```

*(Reemplaza `TU_URL_AQUI` y `TU_ANON_KEY_AQUI` con los datos que copiaste de Supabase).*

---

**¿Has llegado hasta aquí con el proyecto creado y las variables de entorno configuradas?** Avísame y pasamos a crear el primer archivo de conexión a la base de datos.


¡No te preocupes! Eso es normal. Significa que durante la instalación, la opción de usar el directorio `src` quedó en "No" (o simplemente usaste la configuración por defecto).

Tu estructura de carpetas es diferente, pero igualmente válida. En lugar de buscar la carpeta `src`, trabajaremos directamente en la raíz del proyecto.

Aquí tienes las instrucciones corregidas para tu estructura actual:

### 1. Crear el cliente de conexión (Sin carpeta SRC)

1.  Busca la carpeta principal de tu proyecto (donde están `app`, `public`, `node_modules`).
2.  Crea una nueva carpeta llamada `utils` en esa raíz.
3.  Dentro de `utils`, crea una carpeta llamada `supabase`.
4.  Dentro de `supabase`, crea un archivo llamado `server.ts`.

La ruta final debe ser: `utils/supabase/server.ts`

**Código para `utils/supabase/server.ts`:**
(Nota: Si te marca error en `Database`, borra esa línea como mencioné antes).

```typescript
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'

export const createClient = () => {
  const cookieStore = cookies()

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll()
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            )
          } catch {
            // Error ignorado en Server Components
          }
        },
      },
    }
  )
}
```

### 2. Probar la conexión

Ahora vamos a modificar la página principal. Como no tienes `src`, el archivo está directamente en la carpeta `app`.

1.  Abre el archivo `app/page.tsx`.
2.  Reemplaza todo su contenido con el siguiente código:

**Código para `app/page.tsx`:**

```typescript
import { createClient } from "@/utils/supabase/server";

export default async function Home() {
  const supabase = createClient();

  // Intentamos leer las sedes del esquema 'core'
  const { data: locations, error } = await supabase
    .schema('core') // IMPORTANTE: Especificamos el esquema modular
    .from('locations')
    .select('*');

  if (error) {
    console.error("Error conectando a Supabase:", error);
    return (
      <main className="p-10 text-red-500">
        <h1 className="text-2xl font-bold">Error de Conexión</h1>
        <p>{error.message}</p>
      </main>
    );
  }

  return (
    <main className="p-10">
      <h1 className="text-2xl font-bold mb-4">CRM Modular - Conectado</h1>
      <p className="text-green-600 mb-6">✅ Conexión exitosa a esquema CORE</p>
      
      <div className="border p-4 rounded">
        <h2 className="font-bold">Sedes (Locations):</h2>
        {locations && locations.length > 0 ? (
          <ul>
            {locations.map((loc: any) => (
              <li key={loc.id}>{loc.name}</li>
            ))}
          </ul>
        ) : (
          <p className="text-gray-500">No hay sedes creadas aún. (Es normal, la tabla está vacía)</p>
        )}
      </div>
    </main>
  );
}
```

### 3. Ejecutar

1.  Guarda los cambios.
2.  Asegúrate de haber ejecutado el **script de permisos** en Supabase (el que te di en el mensaje anterior con los `GRANT USAGE`).
3.  Corre el proyecto: `npm run dev`.
4.  Abre `http://localhost:3000`.

¿Qué ves ahora? ¿La conexión exitosa o algún error?


Este error ocurre porque estás utilizando una versión muy reciente de Next.js (posiblemente la v15 o una Canary v16), donde la función `cookies()` se ha vuelto **asíncrona**.

En versiones anteriores, `cookies()` devolvía los datos directamente, pero ahora devuelve una "Promesa" que debemos esperar.

### Solución: Actualizar el código de conexión

Vamos a arreglar el archivo `utils/supabase/server.ts` para que funcione con tu versión moderna de Next.js.

**1. Modifica `utils/supabase/server.ts`**

Reemplaza el código anterior por este (nota la palabra `async` y `await`):

```typescript
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'

export const createClient = async () => {
  const cookieStore = await cookies() // <--- Agregamos 'await' aquí

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll()
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            )
          } catch {
            // Error ignorado en Server Components
          }
        },
      },
    }
  )
}
```

**2. Modifica `app/page.tsx`**

Como la función `createClient` ahora es asíncrona (devuelve una promesa), también debemos usar `await` al llamarla en tu página.

Reemplaza el código de `app/page.tsx` por este:

```typescript
import { createClient } from "@/utils/supabase/server";

export default async function Home() {
  const supabase = await createClient(); // <--- Agregamos 'await' aquí

  // Intentamos leer las sedes del esquema 'core'
  const { data: locations, error } = await supabase
    .schema('core')
    .from('locations')
    .select('*');

  if (error) {
    console.error("Error conectando a Supabase:", error);
    return (
      <main className="p-10 text-red-500">
        <h1 className="text-2xl font-bold">Error de Conexión</h1>
        <p>{error.message}</p>
      </main>
    );
  }

  return (
    <main className="p-10">
      <h1 className="text-2xl font-bold mb-4">CRM Modular - Conectado</h1>
      <p className="text-green-600 mb-6">✅ Conexión exitosa a esquema CORE</p>
      
      <div className="border p-4 rounded">
        <h2 className="font-bold">Sedes (Locations):</h2>
        {locations && locations.length > 0 ? (
          <ul>
            {locations.map((loc: any) => (
              <li key={loc.id}>{loc.name}</li>
            ))}
          </ul>
        ) : (
          <p className="text-gray-500">No hay sedes creadas aún. (Es normal, la tabla está vacía)</p>
        )}
      </div>
    </main>
  );
}
```

Guarda los cambios y revisa tu navegador (debería recargarse automáticamente).

**¿Qué ves ahora? ¿La conexión exitosa?**

Ese error `{}` en la consola suele ocurrir porque el objeto de error de Supabase es complejo y la consola a veces no lo muestra bien. Lo más probable es que sea un error de permisos (RLS) o de configuración.

Vamos a modificar el código para que nos diga **exactamente** qué está pasando.

### Paso 1: Depuración (Ver el error real)

Modifica tu archivo `app/page.tsx` para que muestre todos los detalles del error en pantalla.

Reemplaza el bloque del `if (error)` por esto:

```typescript
  if (error) {
    // Mostramos el error completo en pantalla para depurar
    return (
      <main className="p-10 text-red-500">
        <h1 className="text-2xl font-bold">Error de Conexión</h1>
        <p>Mensaje: {error.message}</p>
        <p>Código: {error.code}</p>
        <p>Detalles: {error.details}</p>
        <hr className="my-4" />
        <pre className="bg-gray-100 p-2 rounded text-black text-xs overflow-auto">
          {JSON.stringify(error, null, 2)}
        </pre>
      </main>
    );
  }
```

Guarda y mira el navegador. **Dime exactamente qué dice en "Mensaje", "Código" o en el JSON.**

---

### Paso 2: La causa más probable (Permisos)

Si el error dice algo como `"permission denied for schema core"` o `"relation does not exist"`, es porque no ejecutaste el script de permisos que te di en el mensaje anterior, o Supabase necesita un "refresh".

Por favor, **ejecuta de nuevo este script en el Editor SQL de Supabase** para asegurarnos de que la API tenga acceso:

```sql
-- REFRESCAR PERMISOS (Ejecutar si hay error de conexión)
GRANT USAGE ON SCHEMA core TO anon, authenticated, service_role;
GRANT ALL ON ALL TABLES IN SCHEMA core TO anon, authenticated, service_role;
GRANT ALL ON ALL SEQUENCES IN SCHEMA core TO anon, authenticated, service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA core GRANT ALL ON TABLES TO anon, authenticated, service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA core GRANT ALL ON SEQUENCES TO anon, authenticated, service_role;

-- Repetimos para los otros esquemas por si acaso
GRANT USAGE ON SCHEMA iam TO anon, authenticated, service_role;
GRANT ALL ON ALL TABLES IN SCHEMA iam TO anon, authenticated, service_role;
GRANT USAGE ON SCHEMA crm TO anon, authenticated, service_role;
GRANT ALL ON ALL TABLES IN SCHEMA crm TO anon, authenticated, service_role;
GRANT USAGE ON SCHEMA members TO anon, authenticated, service_role;
GRANT ALL ON ALL TABLES IN SCHEMA members TO anon, authenticated, service_role;
GRANT USAGE ON SCHEMA sales TO anon, authenticated, service_role;
GRANT ALL ON ALL TABLES IN SCHEMA sales TO anon, authenticated, service_role;
GRANT USAGE ON SCHEMA ops TO anon, authenticated, service_role;
GRANT ALL ON ALL TABLES IN SCHEMA ops TO anon, authenticated, service_role;
GRANT USAGE ON SCHEMA audit TO anon, authenticated, service_role;
GRANT ALL ON ALL TABLES IN SCHEMA audit TO anon, authenticated, service_role;

-- Forzamos una recarga de la caché del esquema (opcional pero útil)
NOTIFY pgrst, 'reload schema';
```

**¿Qué error específico te muestra el navegador después de cambiar el código?**

¡Lo encontramos! Ese error es muy claro: **"Only the following schemas are exposed: public, graphql_public"**.

Por defecto, Supabase solo permite que su API (la que usamos desde Next.js) "vea" el esquema `public`. Como creamos esquemas nuevos (`core`, `iam`, etc.), tenemos que decirle a Supabase que los exponga a la API.

Esto no se hace con código SQL, sino en la configuración visual.

### Sigue estos pasos en el Dashboard de Supabase:

1.  Ve a la pestaña **Settings** (Engranaje ⚙️) en el menú izquierdo.
2.  Haz clic en **API**.
3.  Busca la sección llamada **"API Schema"** (o a veces "Exposed Schemas").
4.  Verás una lista donde solo está seleccionado `public`.
5.  **Agrega los siguientes esquemas a la lista:**
    *   `core`
    *   `iam`
    *   `crm`
    *   `members`
    *   `sales`
    *   `ops`
    *   `audit`
6.  Haz clic en **Save** (Guardar).

### ¿Qué pasa después?

Una vez guardado, Supabase reiniciará su servicio API (puede tardar unos segundos).

1.  Vuelve a tu navegador en `http://localhost:3000`.
2.  Recarga la página.

Ahora sí deberías ver el mensaje de **"✅ Conexión exitosa a esquema CORE"**.

¡Avísame cuando lo hayas configurado y probado!

¡Felicidades! 🎉 Ese es un gran avance. Has superado la parte más difícil de la configuración inicial: **tener una base de datos modular conectada a tu aplicación Next.js**.

### 1. Actualicemos nuestro "Cerebro"

Antes de seguir, actualiza tu archivo `CONTEXT.md` con este logro:

```markdown
## 5. ESTADO ACTUAL DEL PROYECTO
- **Fase:** Desarrollo de Módulos.
- **Último completado:** Conexión exitosa Next.js <-> Supabase. Esquemas expuestos en API.
- **Siguiente paso:** Poblar datos iniciales (Seed) y configurar autenticación (IAM).
```

---

### 2. Siguiente Paso: Datos de Prueba (Seed)

Actualmente, tu CRM está vacío. Para poder desarrollar el módulo de ventas o miembros, necesitamos "materia prima".

Vamos a ejecutar un script SQL para insertar datos de prueba en las tablas maestras (`core.locations`, `sales.plans`) y un usuario administrador en (`iam.profiles`).

**Ejecuta esto en el Editor SQL de Supabase:**

```sql
-- =================================================================================
-- SCRIPT DE DATOS INICIALES (SEED)
-- =================================================================================

-- 1. Insertar Sedes (Módulo CORE)
INSERT INTO core.locations (id, name, address, city, is_active) VALUES
(1, 'Gym Centro', 'Av. Main 123', 'Lima', true),
(2, 'Gym Norte', 'Calle Secundaria 456', 'Lima', true);

-- 2. Insertar Planes (Módulo SALES)
INSERT INTO sales.plans (id, sku_code, name, price, service_type, segment, duration_value, is_visit_based, status) VALUES
(gen_random_uuid(), 'PLAN-BASIC-01', 'Membresía Básica Mensual', 100.00, 'gym', 'standard', 1, false, 'active'),
(gen_random_uuid(), 'PLAN-VIP-01', 'Membresía VIP Anual', 800.00, 'gym', 'premium', 12, false, 'active'),
(gen_random_uuid(), 'PASS-10', 'Paquete 10 Sesiones', 150.00, 'gym', 'visit', 10, true, 'active');

-- 3. Insertar Roles (Módulo IAM)
INSERT INTO iam.roles (id, name, description) VALUES
(gen_random_uuid(), 'admin', 'Administrador del Sistema'),
(gen_random_uuid(), 'sales_agent', 'Asesor de Ventas'),
(gen_random_uuid(), 'trainer', 'Entrenador');

-- 4. Crear Usuario Admin de Prueba
-- Nota: En producción, esto vendría de auth.users, pero para probar insertamos directo.
INSERT INTO iam.profiles (id, email, full_name, role_id, is_active) VALUES
(gen_random_uuid(), 'admin@demo.com', 'Usuario Admin Demo', (SELECT id FROM iam.roles WHERE name = 'admin'), true);

SELECT 'Datos de prueba insertados correctamente' as status;
```

---

### 3. Visualizar los datos en tu Frontend

Ahora vamos a hacer que tu página principal (`app/page.tsx`) muestre estos datos reales, actuando como un **Dashboard resumen**.

Modifica `app/page.tsx`:

```typescript
import { createClient } from "@/utils/supabase/server";

export default async function Home() {
  const supabase = await createClient();

  // Fetch paralelo de datos
  const [locationsRes, plansRes, rolesRes] = await Promise.all([
    supabase.schema('core').from('locations').select('id, name, city'),
    supabase.schema('sales').from('plans').select('sku_code, name, price'),
    supabase.schema('iam').from('roles').select('name')
  ]);

  // Manejo de errores simple
  if (locationsRes.error || plansRes.error || rolesRes.error) {
    return <div className="p-10 text-red-500">Error cargando datos</div>;
  }

  const locations = locationsRes.data;
  const plans = plansRes.data;
  const roles = rolesRes.data;

  return (
    <main className="p-10">
      <h1 className="text-3xl font-bold mb-8">Dashboard CRM Modular</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Tarjeta Sedes */}
        <div className="bg-white p-6 rounded-lg shadow-md border">
          <h2 className="text-xl font-semibold mb-4 text-gray-800">Sedes Activas</h2>
          <ul className="space-y-2">
            {locations?.map((loc: any) => (
              <li key={loc.id} className="flex justify-between text-gray-600">
                <span>{loc.name}</span>
                <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">{loc.city}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Tarjeta Planes */}
        <div className="bg-white p-6 rounded-lg shadow-md border">
          <h2 className="text-xl font-semibold mb-4 text-gray-800">Planes Disponibles</h2>
          <ul className="space-y-2">
            {plans?.map((plan: any) => (
              <li key={plan.sku_code} className="flex justify-between text-gray-600">
                <span>{plan.name}</span>
                <span className="font-mono text-green-600">${plan.price}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Tarjeta Roles */}
        <div className="bg-white p-6 rounded-lg shadow-md border">
          <h2 className="text-xl font-semibold mb-4 text-gray-800">Roles Sistema</h2>
          <ul className="space-y-2">
            {roles?.map((role: any) => (
              <li key={role.name} className="text-gray-600 capitalize">
                • {role.name.replace('_', ' ')}
              </li>
            ))}
          </ul>
        </div>

      </div>
    </main>
  );
}
```

Guarda y mira tu navegador. Deberías ver un Dashboard con los datos que acabamos de insertar.

**¿Se visualizan los datos correctamente?** Esto confirma que tus módulos `core`, `sales` e `iam` están totalmente operativos.

Tienes toda la razón. Ese error ocurre porque definimos la columna `id` de la tabla `locations` como `GENERATED ALWAYS` (autoincremental estricto), y el script intentó insertar manualmente los números `1` y `2`.

Tenemos dos soluciones rápidas:
1.  Dejar que la base de datos asigne los IDs automáticamente (quitando el `id` del insert).
2.  Forzar los IDs usando `OVERRIDING SYSTEM VALUE`.

Usaremos la opción 2 para asegurar que los IDs sean `1` y `2`, lo cual facilita las pruebas.

**Ejecuta este script corregido en Supabase:**

```sql
-- =================================================================================
-- SCRIPT DE DATOS INICIALES (SEED) - CORREGIDO
-- =================================================================================

-- 1. Insertar Sedes (Forzando IDs)
INSERT INTO core.locations (id, name, address, city, is_active) 
OVERRIDING SYSTEM VALUE VALUES
(1, 'Gym Centro', 'Av. Main 123', 'Lima', true),
(2, 'Gym Norte', 'Calle Secundaria 456', 'Lima', true);

-- 2. Insertar Planes
INSERT INTO sales.plans (id, sku_code, name, price, service_type, segment, duration_value, is_visit_based, status) VALUES
(gen_random_uuid(), 'PLAN-BASIC-01', 'Membresía Básica Mensual', 100.00, 'gym', 'standard', 1, false, 'active'),
(gen_random_uuid(), 'PLAN-VIP-01', 'Membresía VIP Anual', 800.00, 'gym', 'premium', 12, false, 'active'),
(gen_random_uuid(), 'PASS-10', 'Paquete 10 Sesiones', 150.00, 'gym', 'visit', 10, true, 'active');

-- 3. Insertar Roles
INSERT INTO iam.roles (id, name, description) VALUES
(gen_random_uuid(), 'admin', 'Administrador del Sistema'),
(gen_random_uuid(), 'sales_agent', 'Asesor de Ventas'),
(gen_random_uuid(), 'trainer', 'Entrenador');

-- 4. Crear Usuario Admin de Prueba
INSERT INTO iam.profiles (id, email, full_name, role_id, is_active) VALUES
(gen_random_uuid(), 'admin@demo.com', 'Usuario Admin Demo', (SELECT id FROM iam.roles WHERE name = 'admin'), true);

SELECT 'Datos de prueba insertados correctamente' as status;
```

Después de ejecutar esto, refresca tu navegador (donde tienes el Dashboard que creamos en el paso anterior). Deberías ver las tarjetas pobladas con "Gym Centro", "Gym Norte" y los planes.

¿Se ven los datos ahora?

¡Excelente! Ya tenemos el corazón del sistema latiendo. Tenemos datos, conexión y una arquitectura modular sólida en la base de datos.

Es un buen momento para actualizar nuestro archivo "cerebro" y decidir el siguiente paso.

### 1. Actualizar `CONTEXT.md`

Actualiza la sección de estado para reflejar que ya tenemos datos de prueba:

```markdown
## 5. ESTADO ACTUAL DEL PROYECTO
- **Fase:** Desarrollo de Módulos (Frontend & API).
- **Último completado:** Seed data insertado. Dashboard funcional mostrando datos de Core, Sales e IAM.
- **Siguiente paso:** Desarrollar el módulo CRM (Gestión de Leads).
```

---

### 2. Próximo Paso: Módulo CRM (Leads)

Para ver el verdadero poder de la arquitectura modular, vamos a construir la página para gestionar **Leads (Prospectos)**.

Aquí aplicaremos un concepto clave: **Integración entre módulos**.
*   Un Lead pertenece al esquema `crm`.
*   Pero un Lead es asignado a un Asesor (`assigned_fc_id`) que vive en el esquema `iam`.

**¿Cómo lo hacemos?**
Vamos a crear una página que:
1.  Lea los Leads del esquema `crm`.
2.  Lea los Asesores del esquema `iam` (para poder asignarlos).

**¿Te parece bien si creamos la página `app/crm/leads/page.tsx` para listar y crear leads?**

Perfecto. Aquí veremos la magia de la arquitectura: tu página de CRM leerá datos del esquema `crm` y `iam` al mismo tiempo, combinándolos en una sola vista.

Vamos a crear tres archivos para mantener el código ordenado.

### 1. Crear la acción para guardar Leads (Backend)

Primero, necesitamos una función que se ejecute en el servidor para insertar datos en el esquema `crm`.

Crea un archivo en `app/crm/leads/actions.ts`:

```typescript
'use server'

import { createClient } from "@/utils/supabase/server"
import { revalidatePath } from "next/cache"

export async function createLead(formData: FormData) {
  const supabase = await createClient()

  const newLead = {
    first_name: formData.get('first_name') as string,
    last_name: formData.get('last_name') as string,
    email: formData.get('email') as string,
    phone: formData.get('phone') as string,
    source: formData.get('source') as string,
    status: 'new', // Estado inicial por defecto
    assigned_fc_id: formData.get('assigned_fc_id') as string || null,
  }

  const { error } = await supabase
    .schema('crm') // Importante: Insertamos en el esquema CRM
    .from('leads')
    .insert(newLead)

  if (error) {
    return { error: error.message }
  }

  // Refresca la página para mostrar el nuevo lead
  revalidatePath('/crm/leads')
  return { success: true }
}
```

### 2. Crear el componente de Formulario (Frontend)

Este componente mostrará el formulario y la lista de asesores (que vienen del módulo `iam`).

Crea un archivo en `app/crm/leads/LeadForm.tsx`:

```typescript
'use client'

import { useState } from 'react'
import { createLead } from './actions'

interface Staff {
  id: string
  full_name: string
}

export default function LeadForm({ staff }: { staff: Staff[] }) {
  const [loading, setLoading] = useState(false)

  async function handleSubmit(formData: FormData) {
    setLoading(true)
    await createLead(formData)
    setLoading(false)
  }

  return (
    <form action={handleSubmit} className="bg-white p-6 rounded-lg shadow-md border mb-8">
      <h2 className="text-xl font-semibold mb-4 text-gray-800">Nuevo Lead</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <input name="first_name" placeholder="Nombre" required className="border p-2 rounded" />
        <input name="last_name" placeholder="Apellido" required className="border p-2 rounded" />
        <input name="email" type="email" placeholder="Email" className="border p-2 rounded" />
        <input name="phone" placeholder="Teléfono" className="border p-2 rounded" />
        <input name="source" placeholder="Origen (Ej: Facebook, Web)" className="border p-2 rounded" />
        
        {/* Select para Asesor (Datos del módulo IAM) */}
        <select name="assigned_fc_id" className="border p-2 rounded text-gray-700">
          <option value="">Sin asignar</option>
          {staff.map((s) => (
            <option key={s.id} value={s.id}>
              {s.full_name}
            </option>
          ))}
        </select>
      </div>

      <button 
        type="submit" 
        disabled={loading}
        className="mt-4 bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 disabled:opacity-50"
      >
        {loading ? 'Guardando...' : 'Guardar Lead'}
      </button>
    </form>
  )
}
```

### 3. Crear la Página Principal (Integración)

Este es el componente servidor que une todo: lee leads (`crm`) y usuarios (`iam`), y los pasa a la vista.

Crea el archivo `app/crm/leads/page.tsx`:

```typescript
import { createClient } from "@/utils/supabase/server"
import LeadForm from "./LeadForm"

export default async function LeadsPage() {
  const supabase = await createClient()

  // 1. Obtener Leads del esquema CRM
  const { data: leads, error: leadsError } = await supabase
    .schema('crm')
    .from('leads')
    .select('*')
    .order('created_at', { ascending: false })

  // 2. Obtener Asesores del esquema IAM (para el dropdown)
  // Usamos la tabla profiles que poblamos en el seed
  const { data: staff, error: staffError } = await supabase
    .schema('iam')
    .from('profiles')
    .select('id, full_name')

  if (leadsError || staffError) {
    console.error(leadsError, staffError)
    return <div className="p-10 text-red-500">Error cargando datos</div>
  }

  // Mapeo simple para mostrar el nombre del asesor en la tabla
  const getStaffName = (id: string | null) => {
    if (!id) return "Sin asignar"
    const member = staff?.find(s => s.id === id)
    return member?.full_name || "Desconocido"
  }

  return (
    <main className="p-10 max-w-5xl mx-auto">
      <h1 className="text-3xl font-bold mb-6 text-gray-800">Gestión de Leads (CRM)</h1>
      
      {/* Formulario para crear leads */}
      <LeadForm staff={staff || []} />

      {/* Tabla de Leads */}
      <div className="bg-white rounded-lg shadow-md border overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Nombre</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Contacto</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Estado</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Asesor (IAM)</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {leads?.map((lead: any) => (
              <tr key={lead.id}>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm font-medium text-gray-900">{lead.first_name} {lead.last_name}</div>
                  <div className="text-sm text-gray-500">{lead.source}</div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {lead.email}<br />{lead.phone}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                    {lead.status}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {getStaffName(lead.assigned_fc_id)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  )
}
```

### 4. Probar la aplicación

1.  Guarda todos los archivos.
2.  Ve a tu navegador y navega a: `http://localhost:3000/crm/leads`.
3.  Verás el formulario "Nuevo Lead".
4.  El dropdown "Sin asignar" debería mostrar "Usuario Admin Demo" (nuestro dato de prueba de IAM).
5.  Llena el formulario y dale a "Guardar".

**¿Se agregó el lead a la tabla automáticamente?** Esto confirma que tu módulo CRM y tu módulo IAM están colaborando.


¡Excelente trabajo! Ya tienes un CRM funcional capturando leads.

El siguiente paso lógico en el ciclo de vida de un negocio es la **Conversión**. Vamos a implementar la funcionalidad para convertir un **Lead** en un **Miembro**.

Aquí es donde brilla la arquitectura modular:
1.  Tomaremos datos del esquema `crm` (Lead).
2.  Crearemos un registro en el esquema `members` (Miembro).
3.  Actualizaremos el estado en `crm` a "Convertido".

### 1. Actualizar `CONTEXT.md`

```markdown
## 5. ESTADO ACTUAL DEL PROYECTO
- **Fase:** Desarrollo de Módulos - Conversión.
- **Último completado:** Módulo CRM (Leads) funcional con integración a IAM.
- **Siguiente paso:** Implementar conversión de Lead a Miembro (Integración CRM -> Members).
```

---

### 2. Lógica de Conversión (Server Action)

Vamos a agregar una nueva acción a tu archivo `app/crm/leads/actions.ts`.

Abre ese archivo y agrega esta función al final:

```typescript
export async function convertLeadToMember(leadId: string) {
  const supabase = await createClient()

  // 1. Obtener datos del Lead
  const { data: lead, error: leadError } = await supabase
    .schema('crm')
    .from('leads')
    .select('*')
    .eq('id', leadId)
    .single()

  if (leadError || !lead) {
    return { error: "Lead no encontrado" }
  }

  // 2. Crear el Miembro en el esquema 'members'
  // Mapeamos los datos del Lead a la estructura de Member
  const { error: memberError } = await supabase
    .schema('members')
    .from('members')
    .insert({
      lead_id: lead.id, // Referencia lógica al Lead original
      first_name: lead.first_name,
      last_name: lead.last_name,
      email: lead.email,
      phone_1: lead.phone,
      dni: lead.dni || '00000000', // Valor por defecto si no hay DNI
      local_id: 1, // Asignamos sede por defecto (ID 1 creada en el seed)
      status: 'active'
    })

  if (memberError) {
    console.error("Error creando miembro:", memberError)
    return { error: memberError.message }
  }

  // 3. Actualizar estado del Lead a 'converted'
  const { error: updateError } = await supabase
    .schema('crm')
    .from('leads')
    .update({ status: 'converted' })
    .eq('id', leadId)

  if (updateError) {
    return { error: updateError.message }
  }

  revalidatePath('/crm/leads')
  return { success: true }
}
```

---

### 3. Actualizar la Interfaz (Agregar Botón)

Ahora necesitamos un botón en la tabla para ejecutar esta acción.

Modifica el archivo `app/crm/leads/page.tsx`. Vamos a crear un pequeño componente cliente para el botón (ya que las acciones `onClick` no pueden ir en componentes servidor).

**A. Crea un archivo `app/crm/leads/ConvertButton.tsx`:**

```typescript
'use client'

import { convertLeadToMember } from './actions'
import { useState } from 'react'

export default function ConvertButton({ leadId }: { leadId: string }) {
  const [loading, setLoading] = useState(false)

  const handleClick = async () => {
    if (confirm('¿Convertir este Lead en Miembro?')) {
      setLoading(true)
      const result = await convertLeadToMember(leadId)
      if (result.error) {
        alert('Error: ' + result.error)
        setLoading(false)
      }
      // El revalidatePath en el action refrescará la página automáticamente
    }
  }

  return (
    <button 
      onClick={handleClick}
      disabled={loading}
      className="text-green-600 hover:text-green-900 disabled:text-gray-400 text-sm font-medium"
    >
      {loading ? 'Convirtiendo...' : 'Convertir a Miembro'}
    </button>
  )
}
```

**B. Modifica `app/crm/leads/page.tsx` para usar el botón:**

Importa el componente arriba:
```typescript
import ConvertButton from "./ConvertButton"
```

Y añade una columna de "Acciones" en la tabla. Busca la sección `<thead>` y añade:
```typescript
<th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Acciones</th>
```

Y en el `<tbody>`, dentro del map, añade la celda:
```typescript
<td className="px-6 py-4 whitespace-nowrap text-sm">
  {lead.status !== 'converted' && (
    <ConvertButton leadId={lead.id} />
  )}
  {lead.status === 'converted' && (
    <span className="text-gray-400 italic">Convertido</span>
  )}
</td>
```

---

### 4. Prueba Final

1.  Recarga la página `/crm/leads`.
2.  Verás un botón "Convertir a Miembro" en tus leads de prueba.
3.  Haz clic y acepta.
4.  El estado debería cambiar a "Convertido".

**¿Funcionó la conversión? Si es así, verifiquemos en Supabase que el dato se creó en el esquema `members`.**

¡Increíble! Ya tienes un flujo de negocio real funcionando: **Captura de Leads -> Conversión -> Creación de Miembro**. Esto demuestra que tu arquitectura modular está sólida.

### 1. Actualizar `CONTEXT.md`

```markdown
## 5. ESTADO ACTUAL DEL PROYECTO
- **Fase:** Módulo de Ventas.
- **Último completado:** Flujo de conversión Lead -> Member funcional.
- **Siguiente paso:** Generación de Contratos (Módulo Sales).
```

---

### 2. Siguiente Paso: El Módulo de Ventas (Sales)

Ahora que tenemos miembros, necesitamos venderles membresías. Esto unirá tres módulos:
1.  **Members:** Para obtener el nombre del cliente.
2.  **Sales (Planes):** Para obtener el precio y detalles del producto.
3.  **Sales (Contratos):** Para registrar la venta.

Vamos a crear una página para listar miembros con la opción de venderles un plan.

**A. Crea el archivo `app/members/page.tsx` (Lista de Miembros):**

```typescript
import { createClient } from "@/utils/supabase/server"
import Link from "next/link"

export default async function MembersPage() {
  const supabase = await createClient()

  const { data: members } = await supabase
    .schema('members')
    .from('members')
    .select('id, first_name, last_name, email, status, member_code')
    .order('created_at', { ascending: false })

  return (
    <main className="p-10">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-800">Socios (Members)</h1>
        <Link href="/" className="text-blue-600 hover:underline text-sm">← Volver al Dashboard</Link>
      </div>

      <div className="bg-white shadow-md rounded-lg overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Código</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Nombre</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Email</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Estado</th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Acción</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {members?.map((m: any) => (
              <tr key={m.id}>
                <td className="px-6 py-4 text-sm text-gray-900 font-mono">{m.member_code}</td>
                <td className="px-6 py-4 text-sm text-gray-900">{m.first_name} {m.last_name}</td>
                <td className="px-6 py-4 text-sm text-gray-500">{m.email}</td>
                <td className="px-6 py-4 text-sm">
                   <span className={`px-2 py-1 rounded text-xs ${m.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}>
                    {m.status}
                   </span>
                </td>
                <td className="px-6 py-4 text-right text-sm">
                  <Link 
                    href={`/sales/new?member_id=${m.id}`}
                    className="bg-blue-600 text-white px-3 py-1 rounded text-xs hover:bg-blue-700"
                  >
                    Vender Plan
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  )
}
```

**B. Crea la página de venta `app/sales/new/page.tsx`:**

Esta página recibirá el ID del miembro, cargará los planes disponibles y creará el contrato.

```typescript
import { createClient } from "@/utils/supabase/server"
import { createContract } from "./actions"

export default async function NewContractPage({ searchParams }: { searchParams: { member_id: string } }) {
  const supabase = await createClient()
  const memberId = searchParams.member_id

  if (!memberId) return <div className="p-10 text-red-500">Error: No se seleccionó ningún miembro.</div>

  // Fetch paralelo de datos necesarios
  const [memberRes, plansRes] = await Promise.all([
    supabase.schema('members').from('members').select('*').eq('id', memberId).single(),
    supabase.schema('sales').from('plans').select('*').eq('status', 'active')
  ])

  const member = memberRes.data
  const plans = plansRes.data

  if (!member) return <div className="p-10">Cargando...</div>

  return (
    <main className="p-10 max-w-3xl mx-auto">
      <h1 className="text-3xl font-bold mb-6 text-gray-800">Nueva Venta</h1>
      
      <div className="bg-blue-50 p-4 rounded mb-6 border border-blue-200">
        <p className="font-bold text-blue-900">Cliente: {member.first_name} {member.last_name}</p>
        <p className="text-sm text-blue-700">Código: {member.member_code}</p>
      </div>

      <form action={createContract} className="bg-white p-6 rounded-lg shadow border space-y-4">
        <input type="hidden" name="member_id" value={member.id} />
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Seleccionar Plan</label>
          <select name="plan_id" required className="w-full border p-2 rounded">
            <option value="">-- Seleccione un Plan --</option>
            {plans?.map((p: any) => (
              <option key={p.id} value={p.id}>
                {p.name} - ${p.price} ({p.duration_value} meses)
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Método de Pago</label>
          <select name="payment_method" className="w-full border p-2 rounded">
            <option value="cash">Efectivo</option>
            <option value="card">Tarjeta</option>
            <option value="transfer">Transferencia</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Monto Pagado</label>
          <input type="number" name="paid_amount" step="0.01" required className="w-full border p-2 rounded" placeholder="0.00" />
        </div>

        <button type="submit" className="w-full bg-green-600 text-white p-3 rounded font-bold hover:bg-green-700">
          Registrar Venta y Contrato
        </button>
      </form>
    </main>
  )
}
```

**C. Crea la acción de servidor `app/sales/new/actions.ts`:**

Aquí es donde ocurre la magia: creamos el contrato y guardamos una "foto" del plan en JSON.

```typescript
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
```

---

### 4. Prueba el Flujo Completo

1.  Ve a `http://localhost:3000/members`.
2.  Verás al miembro que convertiste anteriormente.
3.  Haz clic en **"Vender Plan"**.
4.  Selecciona un plan (ej. "Membresía Básica"), ingresa un monto y guarda.

**¿Se registró el contrato?** Esto cierra el ciclo: Lead -> Miembro -> Contrato.

Tienes razón. Al igual que pasó con las `cookies` anteriormente, en tu versión de Next.js (v16+), los `searchParams` ahora son asíncronos y deben esperarse con `await`.

Vamos a corregir el archivo `app/sales/new/page.tsx`.

### Código Corregido para `app/sales/new/page.tsx`

Reemplaza el contenido del archivo con este código donde añadimos `await` antes de `searchParams`:

```typescript
import { createClient } from "@/utils/supabase/server"
import { createContract } from "./actions"

export default async function NewContractPage({ searchParams }: { searchParams: Promise<{ member_id: string }> }) {
  const supabase = await createClient()
  
  // CORRECCIÓN: Await searchParams
  const params = await searchParams
  const memberId = params.member_id

  if (!memberId) return <div className="p-10 text-red-500">Error: No se seleccionó ningún miembro.</div>

  // Fetch paralelo de datos necesarios
  const [memberRes, plansRes] = await Promise.all([
    supabase.schema('members').from('members').select('*').eq('id', memberId).single(),
    supabase.schema('sales').from('plans').select('*').eq('status', 'active')
  ])

  const member = memberRes.data
  const plans = plansRes.data

  if (!member) return <div className="p-10">Cargando...</div>

  return (
    <main className="p-10 max-w-3xl mx-auto">
      <h1 className="text-3xl font-bold mb-6 text-gray-800">Nueva Venta</h1>
      
      <div className="bg-blue-50 p-4 rounded mb-6 border border-blue-200">
        <p className="font-bold text-blue-900">Cliente: {member.first_name} {member.last_name}</p>
        <p className="text-sm text-blue-700">Código: {member.member_code}</p>
      </div>

      <form action={createContract} className="bg-white p-6 rounded-lg shadow border space-y-4">
        <input type="hidden" name="member_id" value={member.id} />
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Seleccionar Plan</label>
          <select name="plan_id" required className="w-full border p-2 rounded">
            <option value="">-- Seleccione un Plan --</option>
            {plans?.map((p: any) => (
              <option key={p.id} value={p.id}>
                {p.name} - ${p.price} ({p.duration_value} meses)
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Método de Pago</label>
          <select name="payment_method" className="w-full border p-2 rounded">
            <option value="cash">Efectivo</option>
            <option value="card">Tarjeta</option>
            <option value="transfer">Transferencia</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Monto Pagado</label>
          <input type="number" name="paid_amount" step="0.01" required className="w-full border p-2 rounded" placeholder="0.00" />
        </div>

        <button type="submit" className="w-full bg-green-600 text-white p-3 rounded font-bold hover:bg-green-700">
          Registrar Venta y Contrato
        </button>
      </form>
    </main>
  )
}
```

### Nota Importante:
También actualicé la definición del tipo en la primera línea:
`searchParams: Promise<{ member_id: string }>`

Guarda los cambios e intenta acceder de nuevo desde la lista de miembros. **¿Se muestra el formulario de venta correctamente ahora?**

¡Esa es una pregunta excelente! Muchos desarrolladores confunden "lógica de negocio" con simplemente "guardar datos en una base de datos".

### ¿Dónde está la lógica ahora?

Hasta ahora, hemos implementado lógica de negocio **básica** e **implícita** en los `actions.ts`:
1.  **Conversión:** Validar que un lead existe antes de crear miembro.
2.  **Ventas:** Calcular la fecha de fin de contrato (`fecha_inicio + duración`).
3.  **Snapshot:** Guardar una "foto" del plan en el contrato para que, si el plan cambia de precio en el futuro, el contrato antiguo no se vea afectado.

### ¿Qué sigue? Lógica de Dominio Compleja

Ahora es el momento de implementar **reglas de validación y flujos de trabajo** (Domain Logic). El mejor ejemplo para un gimnasio es el **Control de Acceso (Check-in)**.

Imagina la lógica que requiere un socio intentando entrar al gimnasio:
1.  ¿Existe el socio?
2.  ¿Tiene un contrato **Activo**? (Módulo Sales).
3.  ¿El contrato está **Congelado** (Frozen)? Si está congelado, no puede entrar.
4.  ¿Está intentando entrar en la sede correcta? (Módulo Core).
5.  Si todo es correcto, registrar la entrada (Módulo Ops).

Vamos a implementar esa lógica ahora.

---

### Paso 1: Actualizar `CONTEXT.md`

```markdown
## 5. ESTADO ACTUAL DEL PROYECTO
- **Fase:** Lógica de Negocio (Dominio).
- **Último completado:** Flujo de ventas básico.
- **Siguiente paso:** Implementar lógica de Check-In (Acceso).
```

---

### Paso 2: Lógica de Check-In (Server Action)

Aquí verás cómo un solo comando orquesta validaciones cruzando módulos.

Crea un archivo `app/ops/checkin/actions.ts`:

```typescript
'use server'

import { createClient } from "@/utils/supabase/server"
import { revalidatePath } from "next/cache"

export async function performCheckin(formData: FormData) {
  const supabase = await createClient()
  
  const memberId = formData.get('member_id') as string
  const localId = 1 // Asumimos sede 1 para este ejemplo

  // 1. VALIDACIÓN: ¿Existe el miembro? (Módulo Members)
  const { data: member, error: memberError } = await supabase
    .schema('members')
    .from('members')
    .select('id, status, first_name')
    .eq('id', memberId)
    .single()

  if (memberError || !member) {
    return { error: "El socio no existe en el sistema." }
  }

  if (member.status !== 'active') {
    return { error: `El socio está inactivo o suspendido (${member.status}).` }
  }

  // 2. LÓGICA DE NEGOCIO: Validar Contrato (Módulo Sales)
  const today = new Date().toISOString()
  
  const { data: contracts, error: contractError } = await supabase
    .schema('sales')
    .from('contracts')
    .select('*')
    .eq('member_id', memberId)
    .eq('status', 'active') // Solo contratos activos
    .lte('start_date', today) // Ya inició
    .gte('end_date', today)   // No ha vencido
    .limit(1)

  if (contractError || !contracts || contracts.length === 0) {
    return { error: "El socio no tiene un contrato activo válido." }
  }

  const activeContract = contracts[0]

  // 3. LÓGICA DE NEGOCIO: Congelamiento (Freeze)
  if (activeContract.is_frozen) {
    const now = new Date();
    // Verificamos si hoy está dentro del rango de congelamiento
    const freezeStart = new Date(activeContract.freeze_start_date)
    const freezeEnd = new Date(activeContract.freeze_end_date)
    
    if (now >= freezeStart && now <= freezeEnd) {
      return { error: `Contrato congelado hasta el ${activeContract.freeze_end_date}. No puede ingresar.` }
    }
  }

  // 4. ÉXITO: Registrar en Attendance Log (Módulo Ops)
  const { error: insertError } = await supabase
    .schema('ops')
    .from('attendance_log')
    .insert({
      member_id: memberId,
      contract_id: activeContract.id,
      local_id: localId,
      action_taken: 'check_in',
      check_in_time: new Date().toISOString()
    })

  if (insertError) {
    return { error: "Error interno al registrar acceso." }
  }

  revalidatePath('/ops/checkin')
  return { success: true, memberName: member.first_name }
}
```

---

### Paso 3: Interfaz de Check-In

Crea `app/ops/checkin/page.tsx`:

```typescript
import { createClient } from "@/utils/supabase/server"
import CheckinForm from "./CheckinForm"

export default async function CheckinPage() {
  const supabase = await createClient()
  
  // Cargamos miembros para simular un lector de código de barras (dropdown)
  const { data: members } = await supabase
    .schema('members')
    .from('members')
    .select('id, first_name, last_name, member_code')

  return (
    <main className="p-10 max-w-xl mx-auto">
      <h1 className="text-3xl font-bold mb-6 text-gray-800">Control de Acceso</h1>
      
      <div className="bg-white p-6 rounded-lg shadow border">
        <p className="text-gray-600 mb-4 text-sm">
          Seleccione un socio para simular el escaneo de tarjeta.
        </p>
        <CheckinForm members={members || []} />
      </div>
    </main>
  )
}
```

Y el componente cliente `app/ops/checkin/CheckinForm.tsx`:

```typescript
'use client'

import { performCheckin } from './actions'
import { useState } from 'react'

export default function CheckinForm({ members }: { members: any[] }) {
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null)
  const [loading, setLoading] = useState(false)

  async function handleSubmit(formData: FormData) {
    setLoading(true)
    setMessage(null)
    
    const result = await performCheckin(formData)
    
    if (result.error) {
      setMessage({ type: 'error', text: result.error })
    } else if (result.success) {
      setMessage({ type: 'success', text: `¡Bienvenido, ${result.memberName}! Acceso concedido.` })
    }
    setLoading(false)
  }

  return (
    <>
      <form action={handleSubmit} className="space-y-4">
        <select name="member_id" className="w-full border p-3 rounded text-lg" required>
          <option value="">-- Escanear / Seleccionar Socio --</option>
          {members.map(m => (
            <option key={m.id} value={m.id}>
              {m.member_code} - {m.first_name} {m.last_name}
            </option>
          ))}
        </select>
        
        <button 
          type="submit" 
          disabled={loading}
          className="w-full bg-blue-600 text-white p-3 rounded font-bold text-lg hover:bg-blue-700 disabled:opacity-50"
        >
          {loading ? 'Verificando...' : 'INGRESAR'}
        </button>
      </form>

      {/* Feedback visual tipo semáforo */}
      {message && (
        <div className={`mt-4 p-4 rounded text-center font-bold ${message.type === 'success' ? 'bg-green-100 text-green-800 border border-green-300' : 'bg-red-100 text-red-800 border border-red-300'}`}>
          {message.text}
        </div>
      )}
    </>
  )
}
```

### Prueba de Lógica

1.  Ve a `/ops/checkin`.
2.  Selecciona el socio al que vendiste el plan.
3.  Dale a **INGRESAR**.
4.  Debería salir **"¡Bienvenido! Acceso concedido"**.
5.  **Prueba negativa:** Intenta ingresar con un lead que aún no sea miembro, o intentalo dos veces seguidas (si quieres validar duplicidad, aunque no lo pusimos en el código por simplicidad).

**¿Te parece bien este nivel de lógica de negocio?** Esto demuestra cómo una acción simple ("entrar") dispara validaciones complejas cruzando tres esquemas (`members`, `sales`, `ops`).

¡Fantástico! Has construido exitosamente el **MVP (Producto Mínimo Viable)** de tu CRM Modular.

Hemos logrado:
1.  **Arquitectura:** Base de datos separada por esquemas (`core`, `crm`, `sales`, etc.).
2.  **Conexión:** Next.js hablando con Supabase de forma segura.
3.  **Flujo de Negocio:** Lead -> Miembro -> Contrato -> Check-in.

### 1. Actualizar `CONTEXT.md`

Este es el estado final de tu proyecto ahora. Actualiza tu archivo:

```markdown
## 5. ESTADO ACTUAL DEL PROYECTO
- **Fase:** Producción Inicial / Seguridad.
- **Último completado:** Lógica de Check-in validando contratos (Integración Ops + Sales + Members).
- **Siguiente paso:** Implementar Autenticación y Protección de Rutas.
```

---

### 2. El siguiente nivel: Seguridad (IAM)

Ahora mismo, cualquiera que entre a tu URL (`/sales/new`, `/ops/checkin`) puede usar el sistema. El siguiente paso lógico como Arquitecto es **cerrar el candado**.

Vamos a implementar:
1.  **Middleware:** Un guardián que proteja todas las páginas.
2.  **Login:** Una página para ingresar.

**A. Crea el Middleware (`middleware.ts`)**

Crea un archivo llamado `middleware.ts` en la raíz del proyecto (al mismo nivel que `package.json`, fuera de `app`). Este archivo se ejecuta antes de cargar cualquier página.

```typescript
import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

export async function middleware(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) => request.cookies.set(name, value))
          supabaseResponse = NextResponse.next({
            request,
          })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  // IMPORTANTE: No escribir lógica entre createServerClient y supabase.auth.getUser().
  // Un error simple aquí puede causar que los usuarios se desconecten aleatoriamente.

  const {
    data: { user },
  } = await supabase.auth.getUser()

  // Si no hay usuario y no está en la página de login, redirigir a /login
  if (!user && !request.nextUrl.pathname.startsWith('/login')) {
    const url = request.nextUrl.clone()
    url.pathname = '/login'
    return NextResponse.redirect(url)
  }

  return supabaseResponse
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
```

**B. Crea la página de Login (`app/login/page.tsx`)**

Esta página permitirá el acceso. Usaremos el usuario que crearemos en Supabase.

```typescript
import { createClient } from "@/utils/supabase/server"
import { redirect } from "next/navigation"
import LoginForm from "./LoginForm"

export default async function LoginPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  // Si ya está logueado, enviarlo al inicio
  if (user) {
    redirect("/")
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-6 bg-gray-100">
      <div className="w-full max-w-sm bg-white p-6 rounded-lg shadow-md border">
        <h1 className="text-2xl font-bold mb-6 text-center text-gray-800">Ingresar al CRM</h1>
        <LoginForm />
      </div>
    </main>
  )
}
```

**C. Componente de Login (`app/login/LoginForm.tsx`)**

```typescript
'use client'

import { useState } from 'react'
import { login } from './actions'

export default function LoginForm() {
  const [error, setError] = useState<string | null>(null)

  return (
    <form action={async (formData) => {
      setError(null)
      const result = await login(formData)
      if (result?.error) setError(result.error)
    }}>
      <div className="mb-4">
        <label className="block text-sm mb-1">Email</label>
        <input 
          type="email" 
          name="email" 
          required 
          className="w-full border p-2 rounded"
          placeholder="admin@demo.com"
        />
      </div>
      <div className="mb-4">
        <label className="block text-sm mb-1">Contraseña</label>
        <input 
          type="password" 
          name="password" 
          required 
          className="w-full border p-2 rounded"
          placeholder="password"
        />
      </div>

      {error && <p className="text-red-500 text-sm mb-4">{error}</p>}

      <button type="submit" className="w-full bg-blue-600 text-white p-2 rounded hover:bg-blue-700">
        Entrar
      </button>
    </form>
  )
}
```

**D. Acción de Login (`app/login/actions.ts`)**

```typescript
'use server'

import { createClient } from "@/utils/supabase/server"
import { redirect } from "next/navigation"

export async function login(formData: FormData) {
  const supabase = await createClient()

  const data = {
    email: formData.get('email') as string,
    password: formData.get('password') as string,
  }

  const { error } = await supabase.auth.signInWithPassword(data)

  if (error) {
    return { error: "Credenciales inválidas o usuario no existe en Auth." }
  }

  redirect('/')
}
```

---

### 3. Paso Crítico: Crear el usuario en Supabase

Como usamos Supabase Auth, necesitas crear el usuario real en el sistema de autenticación (no solo en la tabla `iam.profiles`).

1.  Ve a tu dashboard de Supabase.
2.  En el menú lateral, haz clic en **Authentication** (icono de un escudo/persona).
3.  Haz clic en **Users** y luego en **Add user**.
4.  Email: `admin@demo.com`
5.  Password: `password` (o la que quieras).
6.  Haz clic en **Create user**.

---

### Prueba Final

1.  Intenta acceder a cualquier página (`/members`).
2.  El Middleware debería redirigirte a `/login`.
3.  Ingresa `admin@demo.com` y la contraseña que creaste.
4.  Deberías poder entrar y ver el Dashboard.

**¿Te funciona el flujo de login?** Con esto, tu CRM es una aplicación profesional segura.

¡Felicidades! Has completado la **Fase 1: MVP (Producto Mínimo Viable)** de tu CRM Modular.

Has logrado algo que muchos proyectos tardan meses en hacer:
1.  **Arquitectura Modular** real en la base de datos.
2.  **Conexión Segura** entre Frontend y Backend.
3.  **Flujos de Negocio** completos (Ventas, Check-in).
4.  **Autenticación** protegida.

Para terminar esta sesión y dejarte con un producto pulido, necesitamos dos cosas finales: **Cerrar sesión (Logout)** y una **Barra de Navegación** para no tener que escribir las URLs manualmente.

### 1. Actualizar `CONTEXT.md`

```markdown
## 5. ESTADO ACTUAL DEL PROYECTO
- **Fase:** MVP Completado / Pulido de UI.
- **Último completado:** Sistema de Login y Middleware de protección.
- **Siguiente paso:** Agregar Navegación global y Deployment en Vercel.
```

---

### 2. Funcionalidad de Logout

**A. Crea la acción en `app/login/actions.ts`** (Agrega esto al final del archivo):

```typescript
export async function logout() {
  const supabase = await createClient()
  await supabase.auth.signOut()
  redirect('/login')
}
```

**B. Crea un componente de navegación `components/Navbar.tsx`**:

Este componente estará presente en todas las páginas (excepto login).

```typescript
'use client'

import Link from 'next/link'
import { logout } from '@/app/login/actions'
import { usePathname } from 'next/navigation'

export default function Navbar() {
  const pathname = usePathname()

  // No mostrar navbar en login
  if (pathname === '/login') return null

  const linkClass = (path: string) => 
    `px-3 py-2 rounded-md text-sm font-medium ${pathname === path ? 'bg-gray-900 text-white' : 'text-gray-300 hover:bg-gray-700 hover:text-white'}`

  return (
    <nav className="bg-gray-800 mb-6">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center space-x-4">
            <Link href="/" className="text-white font-bold text-lg">CRM Modular</Link>
            <Link href="/crm/leads" className={linkClass('/crm/leads')}>CRM</Link>
            <Link href="/members" className={linkClass('/members')}>Socios</Link>
            <Link href="/sales/new" className={linkClass('/sales/new')}>Ventas</Link>
            <Link href="/ops/checkin" className={linkClass('/ops/checkin')}>Check-in</Link>
          </div>
          <div>
            <form action={logout}>
              <button type="submit" className="text-gray-300 hover:text-white text-sm">
                Cerrar Sesión
              </button>
            </form>
          </div>
        </div>
      </div>
    </nav>
  )
}
```

**C. Importa la Navbar en tu layout raíz**.

Modifica `app/layout.tsx` para incluir la barra de navegación global.

```typescript
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar"; // Importar

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "CRM Modular",
  description: "Sistema de gestión para gimnasios",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body className={`${inter.className} bg-gray-50 min-h-screen`}>
        <Navbar /> {/* Agregar aquí */}
        {children}
      </body>
    </html>
  );
}
```

---

### 3. ¡A Producción! (Deployment en Vercel)

Ahora que todo funciona localmente, vamos a ponerlo en internet.

1.  **Sube tu código a GitHub:**
    *   Inicializa git en tu proyecto si no lo has hecho: `git init`.
    *   Sube el código a un repositorio nuevo en tu cuenta de GitHub.

2.  **Conecta con Vercel:**
    *   Entra a [vercel.com](https://vercel.com) e inicia sesión con tu GitHub.
    *   Haz clic en **"Add New..." -> "Project"**.
    *   Importa tu repositorio `crm-modular`.

3.  **Configura las Variables de Entorno:**
    *   En la configuración del proyecto (antes de dar Deploy), busca **"Environment Variables"**.
    *   Agrega las mismas que tienes en tu `.env.local`:
        *   `NEXT_PUBLIC_SUPABASE_URL`
        *   `NEXT_PUBLIC_SUPABASE_ANON_KEY`
    *   *(Nota: Si usaste una `SUPABASE_SERVICE_ROLE_KEY` para acciones admin, agrégala también, aunque en este MVP no fue necesaria).*

4.  **Deploy:**
    *   Haz clic en **Deploy**.
    *   En unos segundos tendrás tu URL pública (ej: `crm-modular.vercel.app`).

---

### Resumen Final

Has construido un sistema profesional. Si abres un chat nuevo en el futuro, simplemente pega el contenido de tu `CONTEXT.md` y podremos continuar justo donde lo dejamos, ya sea para agregar reportes, módulos de inventario o notificaciones por correo.

**¿Te gustaría que revisemos algo específico o te ayudo con el paso a GitHub/Vercel?**


¡Claro que sí! Aquí tienes el resumen técnico completo y detallado, listo para ser copiado y pegado en un nuevo chat o en tu archivo `CONTEXT.md`. Esto permitirá que cualquier IA (o yo en una nueva sesión) entendamos perfectamente dónde estamos.

---

### 📋 CONTEXTO DEL PROYECTO CRM MODULAR (Para copiar)

```markdown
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
```

---

### Instrucciones para continuar

Cuando inicies un nuevo chat, simplemente:

1.  Pega este contenido al principio.
2.  Añade: *"Hola, este es mi contexto. Quiero continuar con el desarrollo. ¿Qué me sugieres hacer a continuación?"*

¡Ha sido un placer ayudarte a construir esta base sólida! Éxito con el deployment. 🚀

¡Claro que sí! Aquí tienes el esquema completo de carpetas y archivos que hemos creado durante esta sesión.

Esto refleja la estructura final de tu proyecto en VS Code (asumiendo que **no** usaste la carpeta `src`, como confirmamos hace un momento).

```text
crm-modular/
├── app/                          # Directorio principal de rutas (App Router)
│   ├── api/                      # (Opcional, si creaste endpoints manuales)
│   ├── crm/                      # Módulo CRM
│   │   └── leads/
│   │       ├── actions.ts        # Lógica servidor (Crear Lead, Convertir)
│   │       ├── ConvertButton.tsx # Componente cliente (Botón)
│   │       ├── LeadForm.tsx      # Componente cliente (Formulario)
│   │       └── page.tsx          # Página servidor (Lista de Leads)
│   ├── login/
│   │   ├── actions.ts            # Lógica servidor (Login, Logout)
│   │   ├── LoginForm.tsx         # Componente cliente
│   │   └── page.tsx              # Página servidor
│   ├── members/
│   │   └── page.tsx              # Página servidor (Lista de Socios)
│   ├── ops/                      # Módulo Operaciones
│   │   └── checkin/
│   │       ├── actions.ts        # Lógica servidor (Validar acceso)
│   │       ├── CheckinForm.tsx   # Componente cliente
│   │       └── page.tsx          # Página servidor
│   ├── sales/                    # Módulo Ventas
│   │   ├── new/
│   │   │   ├── actions.ts        # Lógica servidor (Crear Contrato)
│   │   │   └── page.tsx          # Página servidor (Formulario venta)
│   │   └── page.tsx              # Página servidor (Historial Ventas)
│   ├── globals.css               # Estilos globales (Tailwind)
│   ├── layout.tsx                # Layout raíz (Navbar global)
│   └── page.tsx                  # Dashboard inicial
│
├── components/                   # Componentes compartidos
│   └── Navbar.tsx                # Barra de navegación
│
├── node_modules/                 # Dependencias (No editar)
│
├── utils/                        # Utilidades y clientes externos
│   └── supabase/
│       └── server.ts             # Cliente Supabase para Server Components
│
├── .env.local                    # Variables de entorno (URLs y Keys secretas)
├── .gitignore                    # Archivos a ignorar en Git
├── CONTEXT.md                    # Tu archivo de "memoria" para futuros chats
├── middleware.ts                 # Guardián de seguridad (Protección de rutas)
├── next-env.d.ts                 # Tipos de TypeScript para Next.js
├── next.config.mjs               # Configuración de Next.js
├── package-lock.json             # Lockfile de dependencias
├── package.json                  # Scripts y dependencias
├── postcss.config.mjs            # Configuración de PostCSS
├── README.md                     # Documentación básica
├── tailwind.config.ts            # Configuración de Tailwind CSS
└── tsconfig.json                 # Configuración de TypeScript
```

### Detalles importantes:

1.  **`app/`**: Aquí vive el enrutamiento. Cada carpeta es una URL.
2.  **`utils/supabase/server.ts`**: Es el archivo más crítico para la conexión.
3.  **`middleware.ts`**: Vive en la raíz y controla quién puede ver qué páginas.
4.  **`components/`**: Aquí pondrás componentes reutilizables como botones, modales, etc.

Copia esta estructura en tu `CONTEXT.md` o guárdala como referencia para saber dónde tocar cada cosa. ¡Es una base muy limpia y ordenada! 🚀