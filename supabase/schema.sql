create table profiles (
  id uuid primary key references auth.users on delete cascade,
  nombre text, role text not null default 'cliente' check (role in ('cliente','admin'))
);
create table items (
  id bigint generated always as identity primary key,
  tipo text not null check (tipo in ('producto','servicio','reparacion','web')),
  nombre text not null, descripcion text default '',
  precio integer not null check (precio >= 0), -- pesos COP (reparacion/web: "desde")
  stock integer check (stock >= 0),            -- null = sin control de inventario
  imagen_url text, activo boolean not null default true
);
create table orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles, total integer not null default 0,
  estado text not null default 'pendiente' check (estado in ('pendiente','pagado','entregado','anulado')),
  creado timestamptz default now()
);
create table order_items (
  order_id uuid references orders on delete cascade,
  item_id bigint references items, cantidad int not null check (cantidad > 0),
  precio integer not null, primary key (order_id, item_id)
);
create table quotes (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references profiles,
  tipo text not null check (tipo in ('reparacion','web')),
  detalle text not null check (length(detalle) between 10 and 2000),
  contacto text not null,
  precio integer, estado text not null default 'pendiente' check (estado in ('pendiente','cotizada','cerrada')),
  creado timestamptz default now()
);

create function handle_new_user() returns trigger language plpgsql security definer set search_path = public as $$
begin insert into profiles(id, nombre) values (new.id, new.email); return new; end $$;
create trigger on_signup after insert on auth.users for each row execute function handle_new_user();

create function is_admin() returns boolean language sql stable security definer set search_path = public as
$$ select exists(select 1 from profiles where id = auth.uid() and role = 'admin') $$;

alter table profiles enable row level security;
alter table items enable row level security;
alter table orders enable row level security;
alter table order_items enable row level security;
alter table quotes enable row level security;

create policy p_ver on profiles for select using (id = auth.uid() or is_admin());
create policy i_ver on items for select using (activo or is_admin());
create policy i_admin on items for all using (is_admin()) with check (is_admin());
create policy o_ver on orders for select using (user_id = auth.uid() or is_admin());
create policy o_admin on orders for update using (is_admin());
create policy oi_ver on order_items for select using (exists(select 1 from orders o where o.id = order_id and (o.user_id = auth.uid() or is_admin())));
create policy q_ver on quotes for select using (user_id = auth.uid() or is_admin());
create policy q_crear on quotes for insert with check (user_id = auth.uid() and precio is null and estado = 'pendiente');
create policy q_admin on quotes for update using (is_admin());

grant select on items to anon, authenticated;
grant insert, update, delete on items to authenticated;
grant select on profiles, order_items to authenticated;
grant select, update on orders to authenticated;
grant select, insert, update on quotes to authenticated;
grant all on profiles, items, orders, order_items, quotes to service_role;

-- El total se calcula en el servidor: el navegador solo manda id y cantidad
create function crear_pedido(carrito jsonb) returns uuid language plpgsql security definer set search_path = public as $$
declare pid uuid; l record; it items;
begin
  if auth.uid() is null then raise exception 'Inicia sesión'; end if;
  insert into orders(user_id) values (auth.uid()) returning id into pid;
  for l in select (e->>'id')::bigint id, sum((e->>'cantidad')::int)::int c from jsonb_array_elements(carrito) e group by 1 loop
    select * into it from items where id = l.id and activo and tipo in ('producto','servicio');
    if not found or l.c < 1 or l.c > 100 or coalesce(it.stock < l.c, false) then
      raise exception 'Producto no disponible o sin inventario'; end if;
    insert into order_items values (pid, it.id, l.c, it.precio);
  end loop;
  update orders set total = (select sum(precio*cantidad) from order_items where order_id = pid) where id = pid;
  if (select total from orders where id = pid) is null then raise exception 'Carrito vacío'; end if;
  return pid;
end $$;

create function marcar_pagado(pid uuid) returns void language plpgsql security definer set search_path = public as $$
begin
  update orders set estado = 'pagado' where id = pid and estado = 'pendiente';
  if found then
    update items i set stock = greatest(i.stock - oi.cantidad, 0) from order_items oi
    where oi.order_id = pid and oi.item_id = i.id and i.stock is not null;
  end if;
end $$;
revoke execute on function marcar_pagado(uuid) from public, anon, authenticated;
grant execute on function marcar_pagado(uuid) to service_role;
