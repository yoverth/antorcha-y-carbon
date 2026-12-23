-- =============================================================================
-- Antorcha y Carbones - Esquema de Base de Datos, RLS y Storage en Supabase
-- Ejecuta este script en el SQL Editor de tu proyecto Supabase.
-- =============================================================================

-- 1. Tabla de Categorías (public.categorias)
create table if not exists public.categorias (
  id uuid primary key default gen_random_uuid(),
  nombre text not null,
  slug text unique,
  icono text not null default 'utensils',
  sort_order integer not null default 0,
  activa boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.categorias add column if not exists slug text;

-- Categorías iniciales por defecto (solo si la tabla está vacía)
insert into public.categorias (nombre, slug, icono, sort_order, activa)
select seed.nombre, seed.slug, seed.icono, seed.sort_order, seed.activa
from (
  values
    ('Especialidades', 'especialidades', 'star', 1, true),
    ('Pescados', 'pescados', 'fish', 2, true),
    ('Camarones al Gusto', 'camarones-al-gusto', 'shell', 3, true),
    ('Arroces', 'arroces', 'flame', 4, true),
    ('Carnes', 'carnes', 'beef', 5, true),
    ('Chuletas', 'chuletas', 'utensils', 6, true),
    ('Picadas', 'picadas', 'layers', 7, true),
    ('Almuerzos', 'almuerzos', 'sun', 8, true),
    ('Adicionales y Salsas', 'adicionales-y-salsas', 'plus-circle', 9, true),
    ('Bebidas', 'bebidas', 'cup-soda', 10, true)
) as seed(nombre, slug, icono, sort_order, activa)
where not exists (select 1 from public.categorias);

-- 2. Tabla de Productos (public.productos)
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

-- 3. Tabla de Promociones (legado opcional para compatibilidad)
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

-- Promoción destacada activa por defecto (desactiva promociones heredadas si aún no existe promo-soda-gratis)
do $$
begin
  if not exists (select 1 from public.promociones where id = 'promo-soda-gratis') then
    update public.promociones set active = false, updated_at = now();
    insert into public.promociones (
      id, is_banner, title, description, discount, image, valid_until, badge, badge_color, conditions, active, sort_order
    )
    values (
      'promo-soda-gratis',
      false,
      '¡Compra, Disfruta y Ahorra!',
      'Por compras de más de $100.000, llévate una SODA ¡GRATIS!',
      'GRATIS',
      '',
      'Compras mayores a $100.000',
      'Obsequio Especial',
      'primary',
      'Válido por compras superiores a $100.000 COP. Aplica una soda gratis por pedido.',
      true,
      -2
    );
  end if;
end $$;

-- 4. Tabla de Configuración Global (public.configuracion, fila única id = 1)
create table if not exists public.configuracion (
  id integer primary key default 1 check (id = 1),
  whatsapp_phone text not null default '573207850354',
  floating_whatsapp_message text not null default '¡Hola, Antorcha y Carbones! 👋 Vengo desde su página web y me gustaría hacer un pedido a domicilio o consultar sobre el menú de hoy.',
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

-- 5. Seguridad RLS (Lectura pública, escritura solo administrador autenticado)
alter table public.categorias enable row level security;
alter table public.productos enable row level security;
alter table public.promociones enable row level security;
alter table public.configuracion enable row level security;

drop policy if exists "Lectura publica de categorias" on public.categorias;
create policy "Lectura publica de categorias"
  on public.categorias for select
  using (true);

drop policy if exists "Escritura admin de categorias" on public.categorias;
create policy "Escritura admin de categorias"
  on public.categorias for all
  to authenticated
  using (true)
  with check (true);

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

-- 6. Bucket público de Storage: imagenes-menu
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

-- 7. Habilitar Realtime en las tablas
do $$
begin
  alter publication supabase_realtime add table public.categorias;
exception when duplicate_object then null;
end $$;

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
