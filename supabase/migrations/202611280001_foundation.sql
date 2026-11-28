begin;
create schema if not exists app_private;
revoke all on schema app_private from public, anon, authenticated;
grant usage on schema app_private to authenticated;

create type public.workspace_role as enum ('owner','admin','member','viewer');
create type app_private.platform_role as enum ('super_admin','support','operations','content_editor');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text, locale text not null default 'en',
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.workspaces (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]([a-z0-9-]{0,46}[a-z0-9])?$'),
  name text not null check (length(trim(name)) between 1 and 100),
  status text not null default 'active' check (status in ('active','suspended')),
  timezone text not null default 'UTC',
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.memberships (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces on delete cascade,
  user_id uuid not null references auth.users on delete restrict,
  role public.workspace_role not null,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  unique (workspace_id, user_id)
);
create index memberships_user on public.memberships(user_id,workspace_id);

-- Registration performs no DNS or network I/O. Phase 2 must revalidate the
-- resolved destination on every connection before this record may be scanned.
create function app_private.public_origin(value text) returns boolean
language plpgsql immutable strict set search_path = '' as $$
declare host text; address inet;
begin
  if value !~ '^https?://([a-z0-9.-]+|\[[0-9a-f:]+\])$' then return false; end if;
  host := regexp_replace(value,'^https?://','');
  if host ~ '^[0-9.]+$' or left(host,1)='[' then
    begin address := trim(both '[]' from host)::inet;
    exception when invalid_text_representation then return false; end;
    if family(address)=4 then
      return host=host(address) and not (address <<= any(array[
        '0.0.0.0/8','10.0.0.0/8','100.64.0.0/10','127.0.0.0/8','169.254.0.0/16',
        '172.16.0.0/12','192.0.0.0/24','192.0.2.0/24','192.88.99.0/24','192.168.0.0/16',
        '198.18.0.0/15','198.51.100.0/24','203.0.113.0/24','224.0.0.0/4','240.0.0.0/4'
      ]::inet[]));
    end if;
    return host='['||host(address)||']' and address <<= '2000::/3'::inet and not
      (address <<= any(array['2001::/23','2001:db8::/32','2002::/16','3fff::/20']::inet[]));
  end if;
  return length(host)<=253 and host ~ '^([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]([a-z0-9-]{0,61}[a-z0-9])?$'
    and host !~ '\.(local|internal|localhost|invalid|test)$';
end $$;
revoke all on function app_private.public_origin(text) from public,anon,authenticated;
create table public.sites (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces on delete cascade,
  normalized_origin text not null check (length(normalized_origin) <= 300 and app_private.public_origin(normalized_origin)),
  name text not null check (length(trim(name)) between 1 and 100),
  authorization_by uuid not null references auth.users on delete restrict,
  authorization_at timestamptz not null default now(),
  verification_status text not null default 'unverified' check (verification_status in ('unverified','verified')),
  verified_at timestamptz, archived_at timestamptz,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  unique (workspace_id,id)
);
create unique index sites_active_origin on public.sites(workspace_id,normalized_origin) where archived_at is null;
-- Replace this Free-only constraint when the billing migration enables paid limits.
create unique index sites_free_capacity on public.sites(workspace_id) where archived_at is null;
create index sites_authorization_by on public.sites(authorization_by);

create table app_private.platform_roles (
  user_id uuid primary key references auth.users on delete restrict, role app_private.platform_role not null,
  created_at timestamptz not null default now()
);
create table app_private.audit_events (
  id uuid primary key default gen_random_uuid(), actor_id uuid, workspace_id uuid,
  action text not null, target_id uuid not null, reason text not null,
  request_id uuid not null default gen_random_uuid(), created_at timestamptz not null default now()
);
create index audit_events_time on app_private.audit_events(created_at desc,id);
alter table public.profiles enable row level security;
alter table public.workspaces enable row level security;
alter table public.memberships enable row level security;
alter table public.sites enable row level security;
alter table app_private.platform_roles enable row level security;
alter table app_private.audit_events enable row level security;
revoke all on public.profiles, public.workspaces, public.memberships, public.sites from public, anon, authenticated;
revoke all on all tables in schema app_private from public, anon, authenticated;
grant select on public.profiles, public.workspaces, public.memberships, public.sites to authenticated;

create function app_private.workspace_access(wid uuid) returns public.workspace_role
language sql stable security definer set search_path = '' as $$
  select m.role from public.memberships m join public.workspaces w on w.id=m.workspace_id
  where w.id=wid and w.status='active' and m.user_id=(select auth.uid())
$$;
create policy own_profile on public.profiles for select to authenticated using (id=(select auth.uid()));
create policy workspace_read on public.workspaces for select to authenticated using (app_private.workspace_access(id) is not null);
create policy membership_read on public.memberships for select to authenticated using (app_private.workspace_access(workspace_id) is not null);
create policy site_read on public.sites for select to authenticated using (app_private.workspace_access(workspace_id) is not null);

create function public.create_workspace(workspace_name text, workspace_slug text) returns uuid
language plpgsql security definer set search_path = '' as $$
declare actor uuid := auth.uid(); wid uuid;
begin
  if actor is null or not exists (select 1 from auth.users where id=actor and email_confirmed_at is not null) then
    raise insufficient_privilege using message='Verified account required';
  end if;
  insert into public.profiles(id) values(actor) on conflict do nothing;
  insert into public.workspaces(name,slug) values(trim(workspace_name),workspace_slug) returning id into wid;
  insert into public.memberships(workspace_id,user_id,role) values(wid,actor,'owner');
  insert into app_private.audit_events(actor_id,workspace_id,action,target_id,reason) values(actor,wid,'workspace.create',wid,'Account onboarding');
  return wid;
end $$;

-- All workspaces are Free until a verified billing event can assign a plan.
-- Lock before counting. Extend this transaction to read the effective entitlement in the billing migration.
create function public.register_site(wid uuid, origin text, site_name text, confirmed boolean) returns uuid
language plpgsql security definer set search_path = '' as $$
declare sid uuid;
begin
  if app_private.workspace_access(wid) in ('owner','admin') then
    perform 1 from public.workspaces where id=wid and status='active' for update;
    if not found or not coalesce(app_private.workspace_access(wid) in ('owner','admin'),false) then raise insufficient_privilege; end if;
  else raise insufficient_privilege;
  end if;
  if confirmed is not true then raise check_violation using message='Authorization required'; end if;
  if exists(select 1 from public.sites where workspace_id=wid and archived_at is null) then
    raise exception using errcode='P0429',message='Free website limit reached';
  end if;
  insert into public.sites(workspace_id,normalized_origin,name,authorization_by)
    values(wid,origin,trim(site_name),auth.uid()) returning id into sid;
  insert into app_private.audit_events(actor_id,workspace_id,action,target_id,reason) values(auth.uid(),wid,'site.register',sid,'Authorization confirmed');
  return sid;
end $$;

create function public.platform_access() returns text
language sql stable security definer set search_path = '' as $$
  select role::text from app_private.platform_roles where user_id=auth.uid() and auth.jwt()->>'aal'='aal2'
$$;
create function public.platform_overview() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare access_role text := public.platform_access();
begin
  if access_role is null then raise insufficient_privilege; end if;
  if access_role='content_editor' then return jsonb_build_object('asOf',now()); end if;
  return jsonb_build_object('asOf',now(),'registeredUsers',(select count(*) from auth.users),
    'workspaces',(select count(*) from public.workspaces),'websites',(select count(*) from public.sites where archived_at is null));
end $$;

-- Cursor uses immutable UUID ordering. Each permission has its own projection.
create function public.platform_directory(section text, after_id uuid default null) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare access_role text := public.platform_access(); result jsonb;
begin
  if access_role is null then raise insufficient_privilege; end if;
  if section='workspaces' and access_role in ('super_admin','support','operations') then
    select jsonb_agg(to_jsonb(item) order by id) into result from
      (select id,name,slug,status from public.workspaces where after_id is null or id>after_id order by id limit 26) item;
  elsif section='users' and access_role in ('super_admin','support') then
    select jsonb_agg(to_jsonb(item) order by id) into result from
      (select id,created_at from auth.users where after_id is null or id>after_id order by id limit 26) item;
  elsif section='audit' and access_role='super_admin' then
    select jsonb_agg(to_jsonb(item) order by id) into result from
      (select id,action,actor_id,target_id,request_id,created_at from app_private.audit_events where after_id is null or id>after_id order by id limit 26) item;
  else raise insufficient_privilege; end if;
  return coalesce(result,'[]'::jsonb);
end $$;

revoke all on function app_private.workspace_access(uuid), public.create_workspace(text,text),
  public.register_site(uuid,text,text,boolean), public.platform_access(), public.platform_overview(),
  public.platform_directory(text,uuid) from public,anon,authenticated;
grant execute on function app_private.workspace_access(uuid), public.create_workspace(text,text),
  public.register_site(uuid,text,text,boolean), public.platform_access(), public.platform_overview(),
  public.platform_directory(text,uuid) to authenticated;
commit;
