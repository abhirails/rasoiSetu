-- ============================================================
-- RasoiSetu – Create admin superuser
-- Email: admin@rasoi  |  Password: RasoiSetu1992
-- Run in Supabase Dashboard → SQL Editor (or: npm run create-admin)
-- ============================================================

create extension if not exists pgcrypto;

do $$
declare
  admin_id uuid;
  admin_email text := 'admin@rasoi';
begin
  select id into admin_id from auth.users where email = admin_email;

  if admin_id is null then
    admin_id := gen_random_uuid();

    insert into auth.users (
      instance_id,
      id,
      aud,
      role,
      email,
      encrypted_password,
      email_confirmed_at,
      recovery_sent_at,
      last_sign_in_at,
      raw_app_meta_data,
      raw_user_meta_data,
      created_at,
      updated_at,
      confirmation_token,
      email_change,
      email_change_token_new,
      recovery_token
    ) values (
      '00000000-0000-0000-0000-000000000000',
      admin_id,
      'authenticated',
      'authenticated',
      admin_email,
      crypt('RasoiSetu1992', gen_salt('bf')),
      now(),
      now(),
      now(),
      '{"provider":"email","providers":["email"]}',
      '{"full_name":"Admin"}',
      now(),
      now(),
      '', '', '', ''
    );

    insert into auth.identities (
      id,
      user_id,
      identity_data,
      provider,
      provider_id,
      last_sign_in_at,
      created_at,
      updated_at
    ) values (
      gen_random_uuid(),
      admin_id,
      format('{"sub":"%s","email":"%s","email_verified":true}', admin_id, admin_email)::jsonb,
      'email',
      admin_id::text,
      now(),
      now(),
      now()
    );
  else
    update auth.users
    set
      encrypted_password = crypt('RasoiSetu1992', gen_salt('bf')),
      email_confirmed_at = coalesce(email_confirmed_at, now()),
      updated_at = now()
    where id = admin_id;
  end if;

  insert into profiles (id, email, full_name, is_admin)
  values (admin_id, admin_email, 'Admin', true)
  on conflict (id) do update
    set is_admin = true, full_name = 'Admin', email = admin_email;
end $$;
