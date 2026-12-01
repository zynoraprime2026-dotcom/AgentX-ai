-- Baseline: everything the app already created for itself at cold start.
-- Written with IF NOT EXISTS throughout, so applying it to a database that already has these
-- tables is a no-op. Its job is to put a line in agx_migrations so future changes can be
-- ordered and audited rather than re-invented on every boot.
CREATE TABLE IF NOT EXISTS agx_agents (
  id text PRIMARY KEY, name text NOT NULL, emoji text DEFAULT '🤖',
  description text DEFAULT '', system_prompt text DEFAULT '', model text DEFAULT 'openai/gpt-oss-120b',
  platforms jsonb DEFAULT '{}', status text DEFAULT 'draft', created_at text,
  messages_handled int DEFAULT 0, owner_id text, wa_phone_id text
);
CREATE TABLE IF NOT EXISTS agx_agent_secrets (agent_id text PRIMARY KEY, wa_token text NOT NULL);
ALTER TABLE agx_agents ADD COLUMN IF NOT EXISTS persona jsonb DEFAULT '{}';
ALTER TABLE agx_agents ADD COLUMN IF NOT EXISTS languages jsonb DEFAULT '[]';
ALTER TABLE agx_agents ADD COLUMN IF NOT EXISTS auto_language boolean DEFAULT true;
ALTER TABLE agx_agents ADD COLUMN IF NOT EXISTS group_reply text DEFAULT 'mention';
ALTER TABLE agx_agents ADD COLUMN IF NOT EXISTS sort_order int DEFAULT 0;
ALTER TABLE agx_agents ADD COLUMN IF NOT EXISTS knowledge_enabled boolean DEFAULT true;
ALTER TABLE agx_agents ADD COLUMN IF NOT EXISTS toolsets jsonb DEFAULT '[]';
ALTER TABLE agx_agents ADD COLUMN IF NOT EXISTS source text DEFAULT 'user';
ALTER TABLE agx_agents ADD COLUMN IF NOT EXISTS is_main boolean DEFAULT false;

CREATE TABLE IF NOT EXISTS agx_users (
  id text PRIMARY KEY, email text UNIQUE NOT NULL, name text, founder boolean DEFAULT false,
  pass text NOT NULL, created_at text
);
CREATE TABLE IF NOT EXISTS agx_sessions (token text PRIMARY KEY, user_data jsonb NOT NULL, expires text NOT NULL);
CREATE TABLE IF NOT EXISTS agx_settings (id int PRIMARY KEY DEFAULT 1, groq_api_key text DEFAULT '', webhook_base text DEFAULT '');
ALTER TABLE agx_settings ADD COLUMN IF NOT EXISTS ilm_api_key text DEFAULT '';
INSERT INTO agx_settings (id) VALUES (1) ON CONFLICT (id) DO NOTHING;

CREATE TABLE IF NOT EXISTS agx_subscribers (chat_id text PRIMARY KEY, city text, platform text, since text);
CREATE TABLE IF NOT EXISTS agx_subs_sent (chat_id text PRIMARY KEY, day text);

CREATE TABLE IF NOT EXISTS agx_hist (id bigserial PRIMARY KEY, channel text, chat_id text, role text, content text);
CREATE INDEX IF NOT EXISTS agx_hist_chat ON agx_hist (channel, chat_id, id);
ALTER TABLE agx_hist ADD COLUMN IF NOT EXISTS created_at text;
ALTER TABLE agx_hist ADD COLUMN IF NOT EXISTS seen boolean DEFAULT false;

CREATE TABLE IF NOT EXISTS agx_workflows (
  id text PRIMARY KEY, name text NOT NULL, enabled boolean DEFAULT true,
  trigger jsonb DEFAULT '{}', steps jsonb DEFAULT '[]', approval boolean DEFAULT false,
  created_at text, updated_at text, created_by text
);
CREATE TABLE IF NOT EXISTS agx_runs (
  id bigserial PRIMARY KEY, workflow_id text, status text, trigger text,
  steps jsonb DEFAULT '[]', output text, error text,
  started_at text, finished_at text, approved_at text
);
CREATE INDEX IF NOT EXISTS agx_runs_wf ON agx_runs (workflow_id, id);

CREATE TABLE IF NOT EXISTS agx_profiles (
  channel text NOT NULL, chat_id text NOT NULL, profile jsonb DEFAULT '{}', updated_at text,
  PRIMARY KEY (channel, chat_id)
);
