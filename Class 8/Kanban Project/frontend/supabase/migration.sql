-- Enhanced Kanban schema: multiple boards per user, shareable boards, enhanced card features.

create extension if not exists pgcrypto;

-- User profiles table
create table if not exists user_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null,
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Boards table (per-user with sharing support)
create table if not exists boards (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  description text default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Board members table (for sharing)
create table if not exists board_members (
  id uuid primary key default gen_random_uuid(),
  board_id uuid not null references boards(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null default 'editor' check (role in ('viewer', 'editor', 'admin')),
  joined_at timestamptz not null default now(),
  unique(board_id, user_id)
);

-- Columns table (per-board instead of global)
create table if not exists columns (
  id uuid primary key default gen_random_uuid(),
  board_id uuid not null references boards(id) on delete cascade,
  title text not null,
  position int not null,
  created_at timestamptz not null default now(),
  unique(board_id, position)
);

-- Labels table
create table if not exists labels (
  id uuid primary key default gen_random_uuid(),
  board_id uuid not null references boards(id) on delete cascade,
  name text not null,
  color text not null default '#209dd7',
  created_at timestamptz not null default now(),
  unique(board_id, name)
);

-- Cards table (enhanced with more fields)
create table if not exists cards (
  id uuid primary key default gen_random_uuid(),
  board_id uuid not null references boards(id) on delete cascade,
  column_id uuid not null references columns(id) on delete cascade,
  title text not null,
  details text not null default '',
  priority text default 'medium' check (priority in ('low', 'medium', 'high', 'urgent')),
  due_date date,
  assignee_id uuid references auth.users(id) on delete set null,
  position int not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Card labels junction table
create table if not exists card_labels (
  card_id uuid not null references cards(id) on delete cascade,
  label_id uuid not null references labels(id) on delete cascade,
  primary key (card_id, label_id)
);

-- Indexes
create index if not exists boards_owner_id_idx on boards(owner_id);
create index if not exists board_members_board_id_idx on board_members(board_id);
create index if not exists board_members_user_id_idx on board_members(user_id);
create index if not exists columns_board_id_idx on columns(board_id);
create index if not exists cards_board_id_idx on cards(board_id);
create index if not exists cards_column_id_idx on cards(column_id);
create index if not exists cards_assignee_id_idx on cards(assignee_id);

-- Row level security
alter table user_profiles enable row level security;
alter table boards enable row level security;
alter table board_members enable row level security;
alter table columns enable row level security;
alter table labels enable row level security;
alter table cards enable row level security;
alter table card_labels enable row level security;

-- User profiles policies
create policy "users_read_own_profile" on user_profiles
  for select to authenticated using (id = auth.uid());

create policy "users_update_own_profile" on user_profiles
  for update to authenticated using (id = auth.uid());

create policy "users_insert_own_profile" on user_profiles
  for insert to authenticated with check (id = auth.uid());

-- Boards policies: access if owner or member
create policy "boards_read_if_member" on boards
  for select to authenticated using (
    owner_id = auth.uid() or
    id in (select board_id from board_members where user_id = auth.uid())
  );

create policy "boards_insert_own" on boards
  for insert to authenticated with check (owner_id = auth.uid());

create policy "boards_update_if_admin" on boards
  for update to authenticated using (
    owner_id = auth.uid() or
    id in (select board_id from board_members where user_id = auth.uid() and role = 'admin')
  );

create policy "boards_delete_if_owner" on boards
  for delete to authenticated using (owner_id = auth.uid());

-- Board members policies
create policy "board_members_read_if_member" on board_members
  for select to authenticated using (
    board_id in (
      select id from boards where owner_id = auth.uid() or
      id in (select board_id from board_members where user_id = auth.uid())
    )
  );

create policy "board_members_insert_if_admin" on board_members
  for insert to authenticated with check (
    board_id in (
      select id from boards where owner_id = auth.uid() or
      id in (select board_id from board_members where user_id = auth.uid() and role = 'admin')
    )
  );

create policy "board_members_delete_if_admin" on board_members
  for delete to authenticated using (
    board_id in (
      select id from boards where owner_id = auth.uid() or
      id in (select board_id from board_members where user_id = auth.uid() and role = 'admin')
    )
  );

-- Columns policies
create policy "columns_read_if_board_member" on columns
  for select to authenticated using (
    board_id in (
      select id from boards where owner_id = auth.uid() or
      id in (select board_id from board_members where user_id = auth.uid())
    )
  );

create policy "columns_write_if_board_editor" on columns
  for insert to authenticated with check (
    board_id in (
      select id from boards where owner_id = auth.uid() or
      id in (select board_id from board_members where user_id = auth.uid() and role in ('editor', 'admin'))
    )
  );

create policy "columns_update_if_board_editor" on columns
  for update to authenticated using (
    board_id in (
      select id from boards where owner_id = auth.uid() or
      id in (select board_id from board_members where user_id = auth.uid() and role in ('editor', 'admin'))
    )
  );

create policy "columns_delete_if_board_editor" on columns
  for delete to authenticated using (
    board_id in (
      select id from boards where owner_id = auth.uid() or
      id in (select board_id from board_members where user_id = auth.uid() and role in ('editor', 'admin'))
    )
  );

-- Labels policies
create policy "labels_read_if_board_member" on labels
  for select to authenticated using (
    board_id in (
      select id from boards where owner_id = auth.uid() or
      id in (select board_id from board_members where user_id = auth.uid())
    )
  );

create policy "labels_write_if_board_editor" on labels
  for insert to authenticated with check (
    board_id in (
      select id from boards where owner_id = auth.uid() or
      id in (select board_id from board_members where user_id = auth.uid() and role in ('editor', 'admin'))
    )
  );

-- Cards policies
create policy "cards_read_if_board_member" on cards
  for select to authenticated using (
    board_id in (
      select id from boards where owner_id = auth.uid() or
      id in (select board_id from board_members where user_id = auth.uid())
    )
  );

create policy "cards_insert_if_board_editor" on cards
  for insert to authenticated with check (
    board_id in (
      select id from boards where owner_id = auth.uid() or
      id in (select board_id from board_members where user_id = auth.uid() and role in ('editor', 'admin'))
    )
  );

create policy "cards_update_if_board_editor" on cards
  for update to authenticated using (
    board_id in (
      select id from boards where owner_id = auth.uid() or
      id in (select board_id from board_members where user_id = auth.uid() and role in ('editor', 'admin'))
    )
  );

create policy "cards_delete_if_board_editor" on cards
  for delete to authenticated using (
    board_id in (
      select id from boards where owner_id = auth.uid() or
      id in (select board_id from board_members where user_id = auth.uid() and role in ('editor', 'admin'))
    )
  );

-- Card labels policies
create policy "card_labels_read_if_board_member" on card_labels
  for select to authenticated using (
    card_id in (
      select id from cards where board_id in (
        select id from boards where owner_id = auth.uid() or
        id in (select board_id from board_members where user_id = auth.uid())
      )
    )
  );

create policy "card_labels_write_if_board_editor" on card_labels
  for insert to authenticated with check (
    card_id in (
      select id from cards where board_id in (
        select id from boards where owner_id = auth.uid() or
        id in (select board_id from board_members where user_id = auth.uid() and role in ('editor', 'admin'))
      )
    )
  );

create policy "card_labels_delete_if_board_editor" on card_labels
  for delete to authenticated using (
    card_id in (
      select id from cards where board_id in (
        select id from boards where owner_id = auth.uid() or
        id in (select board_id from board_members where user_id = auth.uid() and role in ('editor', 'admin'))
      )
    )
  );

-- Function for batch updating card positions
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

-- Comments table for card discussions
create table if not exists comments (
  id uuid primary key default gen_random_uuid(),
  card_id uuid not null references cards(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  content text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Activity log for board changes
create table if not exists activity_logs (
  id uuid primary key default gen_random_uuid(),
  board_id uuid not null references boards(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  action text not null check (action in ('create_card', 'update_card', 'delete_card', 'move_card', 'comment', 'add_member', 'update_member', 'remove_member', 'create_board', 'update_board')),
  entity_type text not null check (entity_type in ('card', 'comment', 'board', 'member')),
  entity_id uuid not null,
  details jsonb,
  created_at timestamptz not null default now()
);

-- Indexes for comments and activity
create index if not exists comments_card_id_idx on comments(card_id);
create index if not exists comments_user_id_idx on comments(user_id);
create index if not exists activity_logs_board_id_idx on activity_logs(board_id);
create index if not exists activity_logs_user_id_idx on activity_logs(user_id);
create index if not exists activity_logs_created_at_idx on activity_logs(created_at desc);

-- Enable RLS for new tables
alter table comments enable row level security;
alter table activity_logs enable row level security;

-- Comments policies
create policy "comments_read_if_board_member" on comments
  for select to authenticated using (
    card_id in (
      select id from cards where board_id in (
        select id from boards where owner_id = auth.uid() or
        id in (select board_id from board_members where user_id = auth.uid())
      )
    )
  );

create policy "comments_insert_if_board_editor" on comments
  for insert to authenticated with check (
    user_id = auth.uid() and
    card_id in (
      select id from cards where board_id in (
        select id from boards where owner_id = auth.uid() or
        id in (select board_id from board_members where user_id = auth.uid() and role in ('editor', 'admin'))
      )
    )
  );

create policy "comments_delete_own_if_board_editor" on comments
  for delete to authenticated using (
    user_id = auth.uid() and
    card_id in (
      select id from cards where board_id in (
        select id from boards where owner_id = auth.uid() or
        id in (select board_id from board_members where user_id = auth.uid() and role in ('editor', 'admin'))
      )
    )
  );

-- Activity log policies (read-only for members)
create policy "activity_logs_read_if_board_member" on activity_logs
  for select to authenticated using (
    board_id in (
      select id from boards where owner_id = auth.uid() or
      id in (select board_id from board_members where user_id = auth.uid())
    )
  );

create policy "activity_logs_insert_if_board_editor" on activity_logs
  for insert to authenticated with check (
    user_id = auth.uid() and
    board_id in (
      select id from boards where owner_id = auth.uid() or
      id in (select board_id from board_members where user_id = auth.uid() and role in ('editor', 'admin'))
    )
  );

-- Seed initial board for existing users
-- Note: When users first sign up, a default board will be created via trigger or app logic