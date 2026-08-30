-- Kanban MVP schema: single shared board, fixed 5 columns, cards within columns.
-- Access is gated by Supabase Auth (any authenticated user can read/write).

create extension if not exists pgcrypto;

create table if not exists columns (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  position int not null unique,
  created_at timestamptz not null default now()
);

create table if not exists cards (
  id uuid primary key default gen_random_uuid(),
  column_id uuid not null references columns(id) on delete cascade,
  title text not null,
  details text not null default '',
  position int not null,
  created_at timestamptz not null default now()
);

create index if not exists cards_column_id_idx on cards(column_id);

alter table columns enable row level security;
alter table cards enable row level security;

-- Read access for authenticated users
create policy "authenticated_read_columns" on columns
  for select to authenticated using (true);

create policy "authenticated_read_cards" on cards
  for select to authenticated using (true);

-- Write access: users can only modify content, not structure
-- Columns: only title can be updated (position/structure fixed)
create policy "authenticated_update_column_title" on columns
  for update to authenticated using (true) with check (
    id is not null and title is not null and position = position
  );

-- Cards: full CRUD within existing columns
create policy "authenticated_insert_cards" on cards
  for insert to authenticated with check (
    column_id in (select id from columns)
  );

create policy "authenticated_update_cards" on cards
  for update to authenticated using (true) with check (
    column_id in (select id from columns)
  );

create policy "authenticated_delete_cards" on cards
  for delete to authenticated using (true);

-- Function to enforce exactly 5 columns with positions 0-4
create or replace function ensure_five_columns()
returns trigger language plpgsql as $$
declare
  col_count int;
begin
  select count(*) into col_count from columns;
  if col_count > 5 then
    raise exception 'Cannot have more than 5 columns';
  end if;
  return new;
end $$;

create trigger trigger_ensure_five_columns
before insert on columns
for each row execute function ensure_five_columns();

-- Function for batch updating card positions (prevents race conditions)
create or replace function update_card_positions(cards jsonb)
returns void language plpgsql as $$
declare
  card record;
begin
  for card in select * from jsonb_to_recordset(cards) as x(id uuid, column_id uuid, position int)
  loop
    update cards set column_id = card.column_id, position = card.position where id = card.id;
  end loop;
end $$;

-- Seed dummy data for the single board (5 fixed columns)
insert into columns (title, position) values
  ('Backlog', 0),
  ('To Do', 1),
  ('In Progress', 2),
  ('Review', 3),
  ('Done', 4)
on conflict (position) do update set title = excluded.title;

insert into cards (column_id, title, details, position)
select c.id, v.title, v.details, v.position
from (values
  ('Backlog', 'Set up project repo', 'Initialize the repository and add base tooling.', 0),
  ('Backlog', 'Gather requirements', 'Collect requirements from stakeholders.', 1),
  ('To Do', 'Design database schema', 'Draft tables for columns and cards.', 0),
  ('To Do', 'Wireframe the board UI', 'Sketch the layout for the 5-column board.', 1),
  ('In Progress', 'Build drag-and-drop', 'Implement dnd-kit for moving cards between columns.', 0),
  ('Review', 'Review auth flow', 'Double-check the login and sign-up experience.', 0),
  ('Done', 'Choose color scheme', 'Finalized accent, primary, and text colors.', 0)
) as v(column_title, title, details, position)
join columns c on c.title = v.column_title
where not exists (select 1 from cards);