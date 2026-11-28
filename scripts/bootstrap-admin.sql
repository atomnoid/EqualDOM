-- Run with psql from a trusted deployment operator session.
\set ON_ERROR_STOP on
begin;
select pg_advisory_xact_lock(285011);
select set_config('equaldom.operator_target', :'user_id', true);
select set_config('equaldom.operator_reason', :'reason', true);
do $$
declare target uuid := current_setting('equaldom.operator_target')::uuid;
  reason_text text := trim(current_setting('equaldom.operator_reason'));
begin
  if exists(select 1 from app_private.platform_roles) then raise exception 'Bootstrap already completed'; end if;
  if length(reason_text) not between 8 and 250 then raise exception 'Supply a brief operational reason'; end if;
  if not exists(select 1 from auth.mfa_factors where user_id=target and status='verified' and factor_type='totp') then
    raise exception 'Enroll and verify an authenticator first';
  end if;
  insert into app_private.platform_roles(user_id,role) values(target,'super_admin');
  insert into app_private.audit_events(action,target_id,reason)
    values('platform.bootstrap',target,session_user || ' / ' || reason_text);
end $$;
commit;
