-- ╔══════════════════════════════════════════════════════════════╗
-- ║              VISHDEFENDER — SUPABASE SCHEMA                  ║
-- ║              Migration: 001_initial_schema.sql               ║
-- ╚══════════════════════════════════════════════════════════════╝

-- Extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "vector";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ─────────────────────────────────────────
-- USERS (extends auth.users)
-- ─────────────────────────────────────────
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  phone_hash TEXT,                    -- SHA256(phone + salt), for number reputation
  region_code TEXT,                   -- e.g. "MH-MUM" — district level
  language_preference TEXT DEFAULT 'en' CHECK (language_preference IN ('en','hi','ta','te','bn','mr')),
  sensitivity_level TEXT DEFAULT 'standard' CHECK (sensitivity_level IN ('conservative','standard','aggressive')),
  cti_opt_in BOOLEAN DEFAULT FALSE,   -- Community threat intelligence contribution
  family_guardian_opt_in BOOLEAN DEFAULT FALSE,
  plan_tier TEXT DEFAULT 'free' CHECK (plan_tier IN ('free','personal','family','business')),
  plan_expires_at TIMESTAMPTZ,
  onboarding_completed BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- RLS: Users can only read/write their own profile
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "profiles_own_access" ON public.profiles
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- ─────────────────────────────────────────
-- SESSIONS
-- ─────────────────────────────────────────
CREATE TABLE public.sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  ended_at TIMESTAMPTZ,
  duration_seconds INTEGER,
  peak_risk_score NUMERIC(4,3) CHECK (peak_risk_score BETWEEN 0 AND 1),
  final_risk_level TEXT CHECK (final_risk_level IN ('SAFE','CAUTION','SUSPICIOUS','HIGH_RISK','DANGEROUS')),
  attack_classification TEXT CHECK (attack_classification IN (
    'BANKING_KYC','LAW_ENFORCEMENT','TECH_SUPPORT','LOTTERY',
    'INVESTMENT','FAMILY_EMERGENCY','INSURANCE','OTHER','NONE'
  )),
  cam_states_visited TEXT[],          -- ordered array of CAM states
  categories_detected TEXT[],         -- array of threat categories detected
  intervention_triggered BOOLEAN DEFAULT FALSE,
  user_action TEXT CHECK (user_action IN ('DISMISSED','HUNG_UP','CALLED_BANK','REPORTED','IGNORED','null')),
  is_reported_to_cti BOOLEAN DEFAULT FALSE,
  session_mode TEXT DEFAULT 'simulation' CHECK (session_mode IN ('simulation','real_call')),
  language_detected TEXT DEFAULT 'en',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_sessions_user_id ON public.sessions(user_id);
CREATE INDEX idx_sessions_started_at ON public.sessions(started_at DESC);
CREATE INDEX idx_sessions_attack_classification ON public.sessions(attack_classification);
CREATE INDEX idx_sessions_risk_level ON public.sessions(final_risk_level);

-- RLS
ALTER TABLE public.sessions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "sessions_own_access" ON public.sessions
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- ─────────────────────────────────────────
-- THREAT SIGNALS (session detail)
-- ─────────────────────────────────────────
CREATE TABLE public.threat_signals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id UUID NOT NULL REFERENCES public.sessions(id) ON DELETE CASCADE,
  category TEXT NOT NULL CHECK (category IN (
    'URGENCY','AUTHORITY','SENSITIVE_REQUEST','FEAR_TRIGGER','ISOLATION_TACTIC','REWARD_LURE'
  )),
  detected_at_seconds NUMERIC(8,2),
  detection_layer TEXT CHECK (detection_layer IN ('L1','L2','L3','L4')),
  weight_applied NUMERIC(4,3),
  cam_state_at_detection TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.threat_signals ENABLE ROW LEVEL SECURITY;
CREATE POLICY "threat_signals_own_access" ON public.threat_signals
  USING (
    session_id IN (SELECT id FROM public.sessions WHERE user_id = auth.uid())
  );

-- ─────────────────────────────────────────
-- CTI REPORTS (anonymised, no PII)
-- ─────────────────────────────────────────
CREATE TABLE public.cti_reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  cluster_id TEXT NOT NULL,
  cam_pattern_hash TEXT NOT NULL,
  attack_classification TEXT,
  region_code TEXT,
  call_duration_bucket TEXT CHECK (call_duration_bucket IN ('0-5min','5-10min','10-20min','20min+')),
  language TEXT DEFAULT 'en',
  user_id_hash TEXT NOT NULL,
  reported_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE UNIQUE INDEX unique_user_report_per_hour 
  ON public.cti_reports(user_id_hash, cam_pattern_hash, region_code, date_trunc('hour', reported_at AT TIME ZONE 'UTC'));

ALTER TABLE public.cti_reports ENABLE ROW LEVEL SECURITY;
CREATE POLICY "cti_reports_insert_authenticated" ON public.cti_reports
  FOR INSERT WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "cti_reports_no_select" ON public.cti_reports
  FOR SELECT USING (FALSE);

-- ─────────────────────────────────────────
-- ACTIVE THREAT CAMPAIGNS (derived from CTI reports)
-- ─────────────────────────────────────────
CREATE TABLE public.threat_campaigns (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  cluster_id TEXT NOT NULL,
  attack_classification TEXT NOT NULL,
  region_code TEXT NOT NULL,
  report_count INTEGER DEFAULT 1,
  severity TEXT CHECK (severity IN ('LOW','MEDIUM','HIGH','CRITICAL')),
  user_facing_message TEXT NOT NULL,
  started_at TIMESTAMPTZ DEFAULT NOW(),
  last_updated_at TIMESTAMPTZ DEFAULT NOW(),
  resolved_at TIMESTAMPTZ,
  is_active BOOLEAN DEFAULT TRUE
);

CREATE UNIQUE INDEX threat_campaigns_unique_idx 
  ON public.threat_campaigns(cluster_id, region_code, date_trunc('day', started_at AT TIME ZONE 'UTC'));

ALTER TABLE public.threat_campaigns ENABLE ROW LEVEL SECURITY;
CREATE POLICY "campaigns_read_authenticated" ON public.threat_campaigns
  FOR SELECT USING (auth.role() = 'authenticated' AND is_active = TRUE);

-- ─────────────────────────────────────────
-- PHONE NUMBER REPUTATION
-- ─────────────────────────────────────────
CREATE TABLE public.number_reputation (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  number_hash TEXT NOT NULL UNIQUE,
  report_count INTEGER DEFAULT 1,
  last_reported_at TIMESTAMPTZ DEFAULT NOW(),
  risk_score NUMERIC(4,3) DEFAULT 0.5 CHECK (risk_score BETWEEN 0 AND 1),
  attack_types TEXT[],
  region_codes TEXT[],
  is_confirmed_scam BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.number_reputation ENABLE ROW LEVEL SECURITY;
CREATE POLICY "number_rep_read" ON public.number_reputation
  FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "number_rep_insert_edge" ON public.number_reputation
  FOR INSERT WITH CHECK (auth.role() = 'service_role');

-- ─────────────────────────────────────────
-- FAMILY RELATIONSHIPS
-- ─────────────────────────────────────────
CREATE TABLE public.family_relationships (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  guardian_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  protected_user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  relationship_label TEXT DEFAULT 'Family Member',
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending','active','revoked')),
  protected_user_consent BOOLEAN DEFAULT FALSE,
  share_session_summaries BOOLEAN DEFAULT FALSE,
  share_risk_level_only BOOLEAN DEFAULT TRUE,
  notify_on_risk_level TEXT DEFAULT 'HIGH_RISK' CHECK (notify_on_risk_level IN ('SUSPICIOUS','HIGH_RISK','DANGEROUS')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(guardian_id, protected_user_id)
);

ALTER TABLE public.family_relationships ENABLE ROW LEVEL SECURITY;
CREATE POLICY "family_own_access" ON public.family_relationships
  USING (guardian_id = auth.uid() OR protected_user_id = auth.uid());
CREATE POLICY "family_guardian_write" ON public.family_relationships
  FOR INSERT WITH CHECK (guardian_id = auth.uid());
CREATE POLICY "family_protected_consent" ON public.family_relationships
  FOR UPDATE USING (protected_user_id = auth.uid());

-- ─────────────────────────────────────────
-- THREAT EMBEDDINGS (for CTI pgvector search)
-- ─────────────────────────────────────────
CREATE TABLE public.threat_embeddings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  cluster_id TEXT NOT NULL,
  attack_type TEXT NOT NULL,
  language TEXT NOT NULL DEFAULT 'en',
  embedding vector(384),
  exemplar_text_hash TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX ON public.threat_embeddings
  USING ivfflat (embedding vector_cosine_ops)
  WITH (lists = 100);

ALTER TABLE public.threat_embeddings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "embeddings_service_only" ON public.threat_embeddings
  USING (auth.role() = 'service_role');

-- ─────────────────────────────────────────
-- MODEL VERSIONS
-- ─────────────────────────────────────────
CREATE TABLE public.model_versions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  model_type TEXT NOT NULL CHECK (model_type IN ('l1_dictionary','l2_embedding_index','whisper_model')),
  version TEXT NOT NULL,
  storage_path TEXT NOT NULL,
  checksum TEXT NOT NULL,
  size_bytes BIGINT,
  min_app_version TEXT,
  is_active BOOLEAN DEFAULT TRUE,
  release_notes TEXT,
  released_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.model_versions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "model_versions_read_all" ON public.model_versions
  FOR SELECT USING (auth.role() = 'authenticated' AND is_active = TRUE);

-- ─────────────────────────────────────────
-- LIBRARY CONTENT
-- ─────────────────────────────────────────
CREATE TABLE public.library_content (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  attack_type TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  short_description TEXT NOT NULL,
  how_it_works JSONB NOT NULL,
  red_flags JSONB NOT NULL,
  what_to_do JSONB NOT NULL,
  real_examples JSONB,
  quiz_questions JSONB,
  supported_languages TEXT[] DEFAULT '{en}',
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.library_content ENABLE ROW LEVEL SECURITY;
CREATE POLICY "library_read_all" ON public.library_content
  FOR SELECT USING (TRUE);

-- ─────────────────────────────────────────
-- USER LIBRARY PROGRESS
-- ─────────────────────────────────────────
CREATE TABLE public.user_library_progress (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  attack_type TEXT NOT NULL,
  is_read BOOLEAN DEFAULT FALSE,
  quiz_completed BOOLEAN DEFAULT FALSE,
  quiz_score INTEGER,
  last_accessed_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, attack_type)
);

ALTER TABLE public.user_library_progress ENABLE ROW LEVEL SECURITY;
CREATE POLICY "library_progress_own" ON public.user_library_progress
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- ─────────────────────────────────────────
-- BUSINESS TEAMS
-- ─────────────────────────────────────────
CREATE TABLE public.teams (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  owner_id UUID NOT NULL REFERENCES public.profiles(id),
  plan_tier TEXT DEFAULT 'business',
  member_limit INTEGER DEFAULT 20,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE public.team_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  team_id UUID NOT NULL REFERENCES public.teams(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  role TEXT DEFAULT 'member' CHECK (role IN ('owner','admin','member')),
  joined_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(team_id, user_id)
);

ALTER TABLE public.teams ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.team_members ENABLE ROW LEVEL SECURITY;

CREATE POLICY "teams_member_access" ON public.teams
  USING (
    id IN (SELECT team_id FROM public.team_members WHERE user_id = auth.uid())
  );

CREATE POLICY "team_members_access" ON public.team_members
  USING (
    team_id IN (SELECT team_id FROM public.team_members WHERE user_id = auth.uid())
  );

-- ─────────────────────────────────────────
-- AUDIT LOG
-- ─────────────────────────────────────────
CREATE TABLE public.audit_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  action TEXT NOT NULL,
  metadata JSONB DEFAULT '{}',
  ip_hash TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.audit_log ENABLE ROW LEVEL SECURITY;
CREATE POLICY "audit_service_only" ON public.audit_log
  USING (auth.role() = 'service_role');
