-- Callypso Engage — initial schema.
--
-- Mirrors the shape already used by lib/demo/data.ts and lib/store.tsx
-- (Campaign, Subscriber, AudienceList, Segment, Automation, EngageForm,
-- EmailTemplate, SmsTemplate, WhatsappTemplate, FormSubmission) so the
-- client-side store can be swapped for real queries with minimal
-- reshaping once a project is connected.
--
-- Design:
--   * One workspace per brand/tenant. Every other table is scoped by
--     workspace_id and gated by RLS so one workspace can never read or
--     write another's rows.
--   * Public, unauthenticated surfaces (the /f/[id] form page, the
--     /u/[email] unsubscribe page) never touch a workspace-scoped table
--     directly. They go through the public_forms view (read) and the
--     submit_form_response / unsubscribe_email RPCs (write) below, both
--     SECURITY DEFINER, so an anonymous visitor can submit a form or
--     unsubscribe without ever gaining SELECT/UPDATE on subscribers,
--     other forms, or another workspace's data.
--   * Run with the Supabase CLI: `supabase db push` (or paste into the
--     SQL editor). Requires NEXT_PUBLIC_SUPABASE_URL,
--     NEXT_PUBLIC_SUPABASE_ANON_KEY and SUPABASE_SERVICE_ROLE_KEY — see
--     .env.example. Nothing in the app calls this schema yet; wiring the
--     store to it is a separate, testable pass once a project exists.

create extension if not exists "pgcrypto";

-- ── Workspaces ────────────────────────────────────────────────────────────
create table workspaces (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  owner_id uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

create table workspace_members (
  workspace_id uuid not null references workspaces (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  role text not null default 'member' check (role in ('owner', 'member')),
  created_at timestamptz not null default now(),
  primary key (workspace_id, user_id)
);

create or replace function is_workspace_member(target uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from workspace_members
    where workspace_id = target and user_id = auth.uid()
  );
$$;

alter table workspaces enable row level security;
alter table workspace_members enable row level security;

create policy "members can read their workspace" on workspaces
  for select using (is_workspace_member(id));
create policy "owner can update their workspace" on workspaces
  for update using (owner_id = auth.uid());
create policy "authenticated users can create a workspace" on workspaces
  for insert with check (owner_id = auth.uid());

create policy "members can read their membership rows" on workspace_members
  for select using (is_workspace_member(workspace_id));

-- ── Audience: lists, segments, subscribers ──────────────────────────────────
create table lists (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references workspaces (id) on delete cascade,
  name_tr text not null,
  name_en text not null,
  color text,
  created_at timestamptz not null default now()
);

create table segments (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references workspaces (id) on delete cascade,
  name_tr text not null,
  name_en text not null,
  rule_tr text not null,
  rule_en text not null,
  created_at timestamptz not null default now()
);

create table subscribers (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references workspaces (id) on delete cascade,
  name text not null,
  email text not null,
  phone text,
  list_id uuid references lists (id) on delete set null,
  status text not null default 'active' check (status in ('active', 'unsubscribed', 'bounced')),
  joined_at date not null default current_date,
  opens int not null default 0,
  ltv numeric not null default 0,
  aov numeric not null default 0,
  orders int not null default 0,
  last_purchase date,
  email_consent boolean not null default false,
  sms_consent boolean not null default false,
  whatsapp_consent boolean not null default false,
  last_sms_at timestamptz,
  sms_engagement int not null default 0,
  last_whatsapp_at timestamptz,
  whatsapp_engagement int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (workspace_id, email)
);
create index subscribers_workspace_idx on subscribers (workspace_id);

-- Append-only consent trail — "kanal/kaynak/zaman" proof, kept even if the
-- subscriber's current flag later changes. Never deleted, only inserted to.
create table consent_events (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references workspaces (id) on delete cascade,
  subscriber_id uuid references subscribers (id) on delete set null,
  email text not null,
  channel text not null check (channel in ('email', 'sms', 'whatsapp')),
  granted boolean not null,
  source text not null, -- e.g. "form:f3", "unsubscribe_link", "manual"
  at timestamptz not null default now()
);
create index consent_events_workspace_idx on consent_events (workspace_id);

alter table lists enable row level security;
alter table segments enable row level security;
alter table subscribers enable row level security;
alter table consent_events enable row level security;

create policy "members can manage their lists" on lists for all
  using (is_workspace_member(workspace_id)) with check (is_workspace_member(workspace_id));
create policy "members can manage their segments" on segments for all
  using (is_workspace_member(workspace_id)) with check (is_workspace_member(workspace_id));
create policy "members can manage their subscribers" on subscribers for all
  using (is_workspace_member(workspace_id)) with check (is_workspace_member(workspace_id));
create policy "members can read their consent events" on consent_events
  for select using (is_workspace_member(workspace_id));
-- consent_events is otherwise written only via the SECURITY DEFINER RPCs below.

-- ── Campaigns ────────────────────────────────────────────────────────────
create table campaigns (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references workspaces (id) on delete cascade,
  name text not null,
  channel text not null check (channel in ('email', 'sms', 'whatsapp')),
  type text not null check (type in ('campaign', 'automation')),
  status text not null check (status in ('draft', 'scheduled', 'sending', 'sent')),
  subject text not null default '',
  message text not null default '',
  sender_id text,
  audience_label_tr text,
  audience_label_en text,
  template_id uuid,
  template_category text,
  media_url text,
  sent int not null default 0,
  delivered int not null default 0,
  opened int not null default 0,
  clicked int not null default 0,
  open_rate numeric not null default 0,
  click_rate numeric not null default 0,
  revenue numeric not null default 0,
  consent_eligible int,
  scheduled_at timestamptz,
  sent_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index campaigns_workspace_idx on campaigns (workspace_id);

create table campaign_links (
  id uuid primary key default gen_random_uuid(),
  campaign_id uuid not null references campaigns (id) on delete cascade,
  label text not null,
  clicks int not null default 0
);

alter table campaigns enable row level security;
alter table campaign_links enable row level security;

create policy "members can manage their campaigns" on campaigns for all
  using (is_workspace_member(workspace_id)) with check (is_workspace_member(workspace_id));
create policy "members can manage their campaign links" on campaign_links for all
  using (is_workspace_member((select workspace_id from campaigns where id = campaign_id)))
  with check (is_workspace_member((select workspace_id from campaigns where id = campaign_id)));

-- ── Automations ──────────────────────────────────────────────────────────
create table automations (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references workspaces (id) on delete cascade,
  name_tr text not null,
  name_en text not null,
  trigger_tr text not null,
  trigger_en text not null,
  active boolean not null default true,
  in_flow int not null default 0,
  conversion numeric not null default 0,
  revenue numeric not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table automation_steps (
  id uuid primary key default gen_random_uuid(),
  automation_id uuid not null references automations (id) on delete cascade,
  position int not null,
  kind text not null check (kind in ('trigger', 'email', 'sms', 'whatsapp', 'wait', 'condition', 'purchase_check', 'consent_check')),
  label_tr text not null,
  label_en text not null,
  rate numeric
);

alter table automations enable row level security;
alter table automation_steps enable row level security;

create policy "members can manage their automations" on automations for all
  using (is_workspace_member(workspace_id)) with check (is_workspace_member(workspace_id));
create policy "members can manage their automation steps" on automation_steps for all
  using (is_workspace_member((select workspace_id from automations where id = automation_id)))
  with check (is_workspace_member((select workspace_id from automations where id = automation_id)));

-- ── Template libraries ───────────────────────────────────────────────────
create table email_templates (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references workspaces (id) on delete cascade,
  name text not null,
  category text not null,
  subject text not null,
  preview_text text not null default '',
  blocks jsonb not null default '[]',
  usable_in_automation boolean not null default false,
  archived boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table sms_templates (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references workspaces (id) on delete cascade,
  name text not null,
  category text not null,
  body text not null,
  usable_in_automation boolean not null default false,
  archived boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- status here should be synced from the WhatsApp Business Platform once
-- connected — never set to 'approved' from application code alone.
create table whatsapp_templates (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references workspaces (id) on delete cascade,
  name text not null,
  category text not null check (category in ('marketing', 'utility', 'authentication')),
  status text not null default 'pending' check (status in ('approved', 'pending', 'rejected')),
  body text not null,
  provider_synced_at timestamptz,
  created_at timestamptz not null default now()
);

alter table email_templates enable row level security;
alter table sms_templates enable row level security;
alter table whatsapp_templates enable row level security;

create policy "members can manage their email templates" on email_templates for all
  using (is_workspace_member(workspace_id)) with check (is_workspace_member(workspace_id));
create policy "members can manage their sms templates" on sms_templates for all
  using (is_workspace_member(workspace_id)) with check (is_workspace_member(workspace_id));
create policy "members can manage their whatsapp templates" on whatsapp_templates for all
  using (is_workspace_member(workspace_id)) with check (is_workspace_member(workspace_id));

-- ── Forms + submissions ──────────────────────────────────────────────────
create table forms (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references workspaces (id) on delete cascade,
  name text not null,
  type text not null check (type in ('popup', 'embedded', 'landing')),
  status text not null default 'draft' check (status in ('active', 'draft', 'paused')),
  title text not null,
  description text not null default '',
  cta_text text not null,
  success_message text not null,
  collect_email boolean not null default true,
  collect_phone boolean not null default false,
  collect_message boolean not null default false,
  requires_privacy_ack boolean not null default true,
  show_marketing_consent boolean not null default true,
  target_list_id uuid references lists (id) on delete set null,
  views int not null default 0,
  submissions int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table form_submissions (
  id uuid primary key default gen_random_uuid(),
  form_id uuid not null references forms (id) on delete cascade,
  workspace_id uuid not null references workspaces (id) on delete cascade,
  email text not null default '',
  phone text not null default '',
  message text not null default '',
  marketing_consent boolean not null default false,
  consent_source text not null,
  consent_channel text not null check (consent_channel in ('email', 'sms', 'none')),
  created_at timestamptz not null default now()
);
create index form_submissions_form_idx on form_submissions (form_id);
-- One submission per (form, email) — mirrors the client-side dedup check
-- and stops a double-click or retry from creating a duplicate row.
create unique index form_submissions_form_email_uidx on form_submissions (form_id, lower(email)) where email <> '';

alter table forms enable row level security;
alter table form_submissions enable row level security;

create policy "members can manage their forms" on forms for all
  using (is_workspace_member(workspace_id)) with check (is_workspace_member(workspace_id));
create policy "members can read their form submissions" on form_submissions
  for select using (is_workspace_member(workspace_id));
-- No anon policy on forms or form_submissions — the public page never
-- queries these tables directly. It uses the view + RPCs below instead.

-- Safe, public-readable shape of a published form only — no workspace_id,
-- no view/submission counts, no draft/paused rows.
create view public_forms as
  select id, name, title, description, cta_text, success_message,
         collect_email, collect_phone, collect_message,
         requires_privacy_ack, show_marketing_consent
  from forms
  where status = 'active';

grant select on public_forms to anon, authenticated;

-- Records a page view for a published form. Anon-callable; touches only
-- the view counter, nothing else.
create or replace function record_form_view(p_form_id uuid)
returns void language sql security definer set search_path = public as $$
  update forms set views = views + 1 where id = p_form_id and status = 'active';
$$;
grant execute on function record_form_view(uuid) to anon, authenticated;

-- Validates, dedupes and records a public form submission, then — only if
-- the visitor actually checked the optional marketing box — upserts a
-- subscriber with consent scoped to exactly the channel(s) submitted.
-- A contact-type form (show_marketing_consent = false) can never grant
-- marketing consent, by construction: p_marketing_consent is ignored
-- unless the form itself offers the checkbox.
create or replace function submit_form_response(
  p_form_id uuid,
  p_email text,
  p_phone text,
  p_message text,
  p_marketing_consent boolean
) returns jsonb language plpgsql security definer set search_path = public as $$
declare
  f forms%rowtype;
  ws uuid;
  granted boolean;
  chan text;
  sub_id uuid;
begin
  select * into f from forms where id = p_form_id and status = 'active';
  if not found then
    return jsonb_build_object('ok', false, 'error', 'not_found');
  end if;

  if f.collect_email and (p_email is null or p_email !~* '^[^\s@]+@[^\s@]+\.[^\s@]+$') then
    return jsonb_build_object('ok', false, 'error', 'invalid_email');
  end if;
  if f.collect_phone and (p_phone is null or length(p_phone) < 7) then
    return jsonb_build_object('ok', false, 'error', 'invalid_phone');
  end if;
  if f.collect_message and (p_message is null or length(trim(p_message)) = 0) then
    return jsonb_build_object('ok', false, 'error', 'missing_message');
  end if;

  if exists (
    select 1 from form_submissions
    where form_id = p_form_id and p_email <> '' and lower(email) = lower(p_email)
  ) then
    return jsonb_build_object('ok', false, 'error', 'duplicate');
  end if;

  ws := f.workspace_id;
  granted := f.show_marketing_consent and coalesce(p_marketing_consent, false);
  chan := case when granted then (case when p_email <> '' then 'email' when p_phone <> '' then 'sms' else 'none' end) else 'none' end;

  insert into form_submissions (form_id, workspace_id, email, phone, message, marketing_consent, consent_source, consent_channel)
  values (p_form_id, ws, coalesce(p_email, ''), coalesce(p_phone, ''), coalesce(p_message, ''), granted, 'form:' || p_form_id, chan);

  update forms set submissions = submissions + 1 where id = p_form_id;

  if p_email <> '' or p_phone <> '' then
    select id into sub_id from subscribers where workspace_id = ws and email = lower(p_email);
    if sub_id is not null then
      update subscribers set
        email_consent = email_consent or (granted and p_email <> ''),
        sms_consent = sms_consent or (granted and p_phone <> ''),
        phone = coalesce(nullif(phone, ''), p_phone),
        updated_at = now()
      where id = sub_id;
    else
      insert into subscribers (workspace_id, name, email, phone, list_id, email_consent, sms_consent)
      values (ws, coalesce(nullif(split_part(p_email, '@', 1), ''), p_phone, 'Yeni kayıt'), lower(p_email), p_phone, f.target_list_id, granted and p_email <> '', granted and p_phone <> '')
      returning id into sub_id;
    end if;

    if granted then
      insert into consent_events (workspace_id, subscriber_id, email, channel, granted, source)
      values (ws, sub_id, lower(p_email), chan, true, 'form:' || p_form_id);
    end if;
  end if;

  return jsonb_build_object('ok', true);
end;
$$;
grant execute on function submit_form_response(uuid, text, text, text, boolean) to anon, authenticated;

-- Idempotent public unsubscribe — flips consent + status and logs the
-- event, without ever granting SELECT on subscribers to anon.
create or replace function unsubscribe_email(p_email text)
returns jsonb language plpgsql security definer set search_path = public as $$
begin
  update subscribers
  set email_consent = false, status = 'unsubscribed', updated_at = now()
  where lower(email) = lower(p_email);

  insert into consent_events (workspace_id, subscriber_id, email, channel, granted, source)
  select workspace_id, id, lower(p_email), 'email', false, 'unsubscribe_link'
  from subscribers where lower(email) = lower(p_email);

  return jsonb_build_object('ok', true);
end;
$$;
grant execute on function unsubscribe_email(text) to anon, authenticated;
