-- Reserva el inventario al crear el pedido, para no vender dos veces la misma unidad.
-- Ejecutar una sola vez en Supabase > SQL Editor, después de schema.sql.
begin;

alter table orders add column reservado boolean not null default false; -- sus unidades ya salieron del inventario
alter table orders add column revisar boolean not null default false;   -- se pagó, pero no alcanzaba el inventario

-- Uso interno: anula un pedido pendiente y devuelve sus unidades.
create function liberar_pedido(pid uuid) returns boolean language plpgsql security definer set search_path = public as $$
declare o orders;
begin
  select * into o from orders where id = pid for update;
  if not found or o.estado <> 'pendiente' then return false; end if;
  if o.reservado then
    update items i set stock = i.stock + oi.cantidad from order_items oi
    where oi.order_id = pid and oi.item_id = i.id and i.stock is not null;
  end if;
  update orders set estado = 'anulado', reservado = false where id = pid;
  return true;
end $$;
revoke execute on function liberar_pedido(uuid) from public, anon, authenticated;

create function anular_pedido(pid uuid) returns void language plpgsql security definer set search_path = public as $$
begin
  if not exists(select 1 from orders where id = pid and (user_id = auth.uid() or is_admin())) then
    raise exception 'Pedido no encontrado'; end if;
  if not liberar_pedido(pid) then raise exception 'Solo se pueden anular pedidos pendientes'; end if;
end $$;
revoke execute on function anular_pedido(uuid) from public, anon;
grant execute on function anular_pedido(uuid) to authenticated;

create or replace function crear_pedido(carrito jsonb) returns uuid language plpgsql security definer set search_path = public as $$
declare pid uuid; l record; it items; v uuid;
begin
  if auth.uid() is null then raise exception 'Inicia sesión'; end if;
  -- Un pedido sin pagar aparta sus unidades durante 2 horas.
  for v in select id from orders where estado = 'pendiente' and reservado and creado < now() - interval '2 hours' order by id for update skip locked loop
    perform liberar_pedido(v);
  end loop;
  insert into orders(user_id, reservado) values (auth.uid(), true) returning id into pid;
  for l in select (e->>'id')::bigint id, sum((e->>'cantidad')::int)::int c from jsonb_array_elements(carrito) e group by 1 order by 1 loop
    if l.c is null or l.c < 1 or l.c > 100 then raise exception 'Cantidad no válida'; end if;
    -- Comprobar y descontar en un solo paso evita que dos compras tomen la misma unidad.
    update items set stock = stock - l.c
      where id = l.id and activo and tipo in ('producto','servicio') and (stock is null or stock >= l.c)
      returning * into it;
    if not found then raise exception 'Producto no disponible o sin inventario'; end if;
    insert into order_items values (pid, it.id, l.c, it.precio);
  end loop;
  update orders set total = (select sum(precio*cantidad) from order_items where order_id = pid) where id = pid;
  return pid;
exception when not_null_violation then raise exception 'Carrito vacío';
end $$;

create or replace function marcar_pagado(pid uuid) returns void language plpgsql security definer set search_path = public as $$
declare o orders; falta boolean := false;
begin
  select * into o from orders where id = pid for update;
  if not found or o.estado in ('pagado','entregado') then return; end if;
  -- Pedido antiguo sin reserva, o anulado cuyo pago llegó tarde: se descuenta ahora.
  if not o.reservado then
    perform 1 from items i join order_items oi on oi.item_id = i.id where oi.order_id = pid order by i.id for update of i;
    select coalesce(bool_or(i.stock < oi.cantidad), false) into falta
      from order_items oi join items i on i.id = oi.item_id where oi.order_id = pid;
    update items i set stock = greatest(i.stock - oi.cantidad, 0) from order_items oi
    where oi.order_id = pid and oi.item_id = i.id and i.stock is not null;
  end if;
  update orders set estado = 'pagado', reservado = true, revisar = falta where id = pid;
end $$;

commit;
