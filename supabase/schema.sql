-- =============================================================================
-- Antorcha y Carbones - Esquema de Base de Datos, RLS y Storage en Supabase
-- Ejecuta este script en el SQL Editor de tu proyecto Supabase.
-- =============================================================================

-- 1. Tabla de Productos (public.productos)
create table if not exists public.productos (
  id text primary key,
  name text not null,
  descripcion text not null default '',
  category_id text not null,
  subcategoria text,
  price integer not null default 0,
  price_display text,
  image text not null default '/placeholder.svg',
  images jsonb not null default '[]'::jsonb,
  preparaciones jsonb not null default '[]'::jsonb,
  tag text,
  featured boolean not null default false,
  active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Tabla de Promociones y Banner Destacado (public.promociones)
create table if not exists public.promociones (
  id text primary key,
  is_banner boolean not null default false,
  title text not null,
  description text not null default '',
  discount text not null default '',
  original_price integer,
  promo_price integer,
  image text not null default '/placeholder.svg',
  valid_until text not null default '',
  badge text not null default '',
  badge_color text not null default 'primary',
  conditions text,
  banner_meta jsonb,
  active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3. Tabla de Configuración Global (public.configuracion, fila única id = 1)
create table if not exists public.configuracion (
  id integer primary key default 1 check (id = 1),
  whatsapp_phone text not null default '573207850354',
  floating_whatsapp_message text not null default '¡Hola, Antorcha y Carbones! 👋 Vengo desde su página web y me gustaría hacer un pedido o consultar sobre el menú de hoy.',
  address text not null default 'Parque Bolívar, Calle 21 Carrera 7-15',
  city_reference text not null default 'Pasto, Nariño, Colombia',
  schedule text not null default 'Lunes a Domingo: 12:00 PM - 4:00 PM',
  phone_1 text not null default '+57 (2) 723 4567',
  phone_2 text not null default '+57 315 123 4567',
  instagram_url text not null default 'https://www.instagram.com/antorchaycarbon2019/',
  facebook_url text not null default 'https://www.facebook.com/Antorchacarbon',
  tiktok_url text not null default 'https://www.tiktok.com/@antorcha_pasto',
  razon_social text not null default 'Antorcha y Carbones',
  nit text not null default '',
  correo_legal text not null default '',
  updated_at timestamptz not null default now()
);

-- Migración idempotente por si la tabla public.configuracion ya existía
alter table public.configuracion add column if not exists razon_social text not null default 'Antorcha y Carbones';
alter table public.configuracion add column if not exists nit text not null default '';
alter table public.configuracion add column if not exists correo_legal text not null default '';

-- Insertar configuración por defecto si no existe
insert into public.configuracion (id)
values (1)
on conflict (id) do nothing;

-- 4. Seguridad RLS (Lectura pública, escritura solo administrador autenticado)
alter table public.productos enable row level security;
alter table public.promociones enable row level security;
alter table public.configuracion enable row level security;

drop policy if exists "Lectura publica de productos" on public.productos;
create policy "Lectura publica de productos"
  on public.productos for select
  using (true);

drop policy if exists "Escritura admin de productos" on public.productos;
create policy "Escritura admin de productos"
  on public.productos for all
  to authenticated
  using (true)
  with check (true);

drop policy if exists "Lectura publica de promociones" on public.promociones;
create policy "Lectura publica de promociones"
  on public.promociones for select
  using (true);

drop policy if exists "Escritura admin de promociones" on public.promociones;
create policy "Escritura admin de promociones"
  on public.promociones for all
  to authenticated
  using (true)
  with check (true);

drop policy if exists "Lectura publica de configuracion" on public.configuracion;
create policy "Lectura publica de configuracion"
  on public.configuracion for select
  using (true);

drop policy if exists "Escritura admin de configuracion" on public.configuracion;
create policy "Escritura admin de configuracion"
  on public.configuracion for all
  to authenticated
  using (true)
  with check (true);

-- 5. Bucket público de Storage: imagenes-menu
insert into storage.buckets (id, name, public)
values ('imagenes-menu', 'imagenes-menu', true)
on conflict (id) do update set public = true;

drop policy if exists "Lectura publica de imagenes-menu" on storage.objects;
create policy "Lectura publica de imagenes-menu"
  on storage.objects for select
  using (bucket_id = 'imagenes-menu');

drop policy if exists "Subida admin a imagenes-menu" on storage.objects;
create policy "Subida admin a imagenes-menu"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'imagenes-menu');

drop policy if exists "Actualizacion admin en imagenes-menu" on storage.objects;
create policy "Actualizacion admin en imagenes-menu"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'imagenes-menu')
  with check (bucket_id = 'imagenes-menu');

drop policy if exists "Eliminacion admin en imagenes-menu" on storage.objects;
create policy "Eliminacion admin en imagenes-menu"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'imagenes-menu');

-- 6. Habilitar Realtime en las 3 tablas (opcional para sincronización instantánea)
do $$
begin
  alter publication supabase_realtime add table public.productos;
exception when duplicate_object then null;
end $$;

do $$
begin
  alter publication supabase_realtime add table public.promociones;
exception when duplicate_object then null;
end $$;

do $$
begin
  alter publication supabase_realtime add table public.configuracion;
exception when duplicate_object then null;
end $$;
