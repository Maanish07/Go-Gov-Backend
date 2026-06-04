-- ============================================
-- GovExam Platform - Complete PostgreSQL Schema
-- ============================================

-- Enable extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";  -- For full-text search

-- ============================================
-- ENUM TYPES
-- ============================================

CREATE TYPE user_role AS ENUM ('student', 'admin', 'super_admin');
CREATE TYPE auth_provider AS ENUM ('email', 'mobile', 'whatsapp', 'google');
CREATE TYPE otp_type AS ENUM ('login', 'register', 'reset_password', 'verify_email', 'verify_mobile');
CREATE TYPE gender_type AS ENUM ('male', 'female', 'other');
CREATE TYPE test_type AS ENUM ('full_mock', 'sectional', 'subject', 'previous_year', 'practice');
CREATE TYPE test_status AS ENUM ('draft', 'published', 'scheduled', 'expired');
CREATE TYPE attempt_status AS ENUM ('in_progress', 'paused', 'submitted', 'timed_out', 'abandoned');
CREATE TYPE question_status AS ENUM ('not_visited', 'visited', 'answered', 'marked', 'answered_marked');
CREATE TYPE difficulty_level AS ENUM ('easy', 'medium', 'hard');
CREATE TYPE subscription_plan AS ENUM ('free', 'premium', 'premium_plus');
CREATE TYPE payment_status AS ENUM ('pending', 'completed', 'failed', 'refunded');
CREATE TYPE payment_provider AS ENUM ('razorpay', 'stripe');
CREATE TYPE notification_type AS ENUM ('email', 'sms', 'whatsapp', 'in_app', 'push');
CREATE TYPE notification_status AS ENUM ('pending', 'sent', 'failed', 'read');
CREATE TYPE language_type AS ENUM ('english', 'hindi', 'bilingual');
CREATE TYPE coupon_type AS ENUM ('percentage', 'fixed');

-- ============================================
-- USERS & AUTH
-- ============================================

CREATE TABLE users (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email           VARCHAR(255) UNIQUE,
    mobile          VARCHAR(15) UNIQUE,
    password_hash   VARCHAR(255),
    role            user_role NOT NULL DEFAULT 'student',
    is_active       BOOLEAN NOT NULL DEFAULT true,
    is_email_verified BOOLEAN NOT NULL DEFAULT false,
    is_mobile_verified BOOLEAN NOT NULL DEFAULT false,
    last_login_at   TIMESTAMPTZ,
    login_count     INTEGER NOT NULL DEFAULT 0,
    failed_login_attempts INTEGER NOT NULL DEFAULT 0,
    locked_until    TIMESTAMPTZ,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted_at      TIMESTAMPTZ,

    CONSTRAINT check_contact CHECK (email IS NOT NULL OR mobile IS NOT NULL)
);

CREATE TABLE user_profiles (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id         UUID NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
    full_name       VARCHAR(100) NOT NULL,
    avatar_url      VARCHAR(500),
    date_of_birth   DATE,
    gender          gender_type,
    state           VARCHAR(100),
    city            VARCHAR(100),
    pincode         VARCHAR(10),
    education_level VARCHAR(100),
    occupation      VARCHAR(100),
    target_exams    TEXT[] NOT NULL DEFAULT '{}',
    bio             TEXT,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE user_auth_providers (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id         UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    provider        auth_provider NOT NULL,
    provider_id     VARCHAR(255),
    access_token    TEXT,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(user_id, provider)
);

CREATE TABLE otps (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    identifier      VARCHAR(255) NOT NULL,  -- email or mobile
    otp_hash        VARCHAR(255) NOT NULL,
    type            otp_type NOT NULL,
    channel         VARCHAR(20) NOT NULL,   -- email/sms/whatsapp
    attempts        INTEGER NOT NULL DEFAULT 0,
    is_used         BOOLEAN NOT NULL DEFAULT false,
    expires_at      TIMESTAMPTZ NOT NULL,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE refresh_tokens (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id         UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    token_hash      VARCHAR(255) NOT NULL UNIQUE,
    device_info     JSONB,
    ip_address      INET,
    is_revoked      BOOLEAN NOT NULL DEFAULT false,
    expires_at      TIMESTAMPTZ NOT NULL,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================
-- CATEGORIES & SUBJECTS
-- ============================================

CREATE TABLE categories (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name            VARCHAR(100) NOT NULL,
    slug            VARCHAR(100) NOT NULL UNIQUE,
    description     TEXT,
    icon_url        VARCHAR(500),
    color           VARCHAR(20),
    parent_id       UUID REFERENCES categories(id) ON DELETE SET NULL,
    sort_order      INTEGER NOT NULL DEFAULT 0,
    is_active       BOOLEAN NOT NULL DEFAULT true,
    meta_title      VARCHAR(200),
    meta_description VARCHAR(500),
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE subjects (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name            VARCHAR(100) NOT NULL,
    slug            VARCHAR(100) NOT NULL,
    category_id     UUID NOT NULL REFERENCES categories(id) ON DELETE CASCADE,
    icon_url        VARCHAR(500),
    color           VARCHAR(20),
    description     TEXT,
    is_active       BOOLEAN NOT NULL DEFAULT true,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(slug, category_id)
);

-- ============================================
-- QUESTIONS
-- ============================================

CREATE TABLE questions (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    question_text   TEXT NOT NULL,
    question_image  VARCHAR(500),
    language        language_type NOT NULL DEFAULT 'english',
    subject_id      UUID NOT NULL REFERENCES subjects(id),
    category_id     UUID NOT NULL REFERENCES categories(id),
    difficulty      difficulty_level NOT NULL DEFAULT 'medium',
    marks           NUMERIC(5,2) NOT NULL DEFAULT 1,
    negative_marks  NUMERIC(5,2) NOT NULL DEFAULT 0.25,
    explanation     TEXT,
    explanation_image VARCHAR(500),
    tags            TEXT[] DEFAULT '{}',
    is_active       BOOLEAN NOT NULL DEFAULT true,
    created_by      UUID REFERENCES users(id),
    approved_by     UUID REFERENCES users(id),
    approved_at     TIMESTAMPTZ,
    usage_count     INTEGER NOT NULL DEFAULT 0,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted_at      TIMESTAMPTZ
);

CREATE TABLE question_options (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    question_id     UUID NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
    label           CHAR(1) NOT NULL CHECK (label IN ('A','B','C','D')),
    option_text     TEXT NOT NULL,
    option_image    VARCHAR(500),
    is_correct      BOOLEAN NOT NULL DEFAULT false,
    UNIQUE(question_id, label)
);

-- ============================================
-- TESTS
-- ============================================

CREATE TABLE tests (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title           VARCHAR(200) NOT NULL,
    slug            VARCHAR(200) NOT NULL UNIQUE,
    description     TEXT,
    instructions    TEXT,
    thumbnail_url   VARCHAR(500),
    type            test_type NOT NULL DEFAULT 'full_mock',
    status          test_status NOT NULL DEFAULT 'draft',
    category_id     UUID NOT NULL REFERENCES categories(id),
    total_questions INTEGER NOT NULL DEFAULT 0,
    total_marks     NUMERIC(8,2) NOT NULL DEFAULT 0,
    duration        INTEGER NOT NULL,  -- in minutes
    passing_marks   NUMERIC(8,2),
    negative_marking BOOLEAN NOT NULL DEFAULT true,
    negative_mark_value NUMERIC(5,2) NOT NULL DEFAULT 0.25,
    max_attempts    INTEGER,           -- NULL = unlimited
    pause_allowed   BOOLEAN NOT NULL DEFAULT true,
    max_pauses      INTEGER NOT NULL DEFAULT 3,
    max_pause_duration INTEGER NOT NULL DEFAULT 30, -- minutes
    is_free         BOOLEAN NOT NULL DEFAULT false,
    is_featured     BOOLEAN NOT NULL DEFAULT false,
    available_from  TIMESTAMPTZ,
    available_to    TIMESTAMPTZ,
    shuffle_questions BOOLEAN NOT NULL DEFAULT false,
    shuffle_options BOOLEAN NOT NULL DEFAULT false,
    show_result_immediately BOOLEAN NOT NULL DEFAULT true,
    attempt_count   INTEGER NOT NULL DEFAULT 0,
    avg_score       NUMERIC(5,2),
    created_by      UUID REFERENCES users(id),
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted_at      TIMESTAMPTZ
);

CREATE TABLE test_sections (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    test_id         UUID NOT NULL REFERENCES tests(id) ON DELETE CASCADE,
    name            VARCHAR(100) NOT NULL,
    subject_id      UUID REFERENCES subjects(id),
    question_count  INTEGER NOT NULL DEFAULT 0,
    marks           NUMERIC(8,2) NOT NULL DEFAULT 0,
    duration        INTEGER,  -- optional per-section timer in minutes
    sort_order      INTEGER NOT NULL DEFAULT 0,
    instructions    TEXT
);

CREATE TABLE test_questions (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    test_id         UUID NOT NULL REFERENCES tests(id) ON DELETE CASCADE,
    section_id      UUID NOT NULL REFERENCES test_sections(id) ON DELETE CASCADE,
    question_id     UUID NOT NULL REFERENCES questions(id),
    order_index     INTEGER NOT NULL DEFAULT 0,
    marks           NUMERIC(5,2),  -- Override question marks
    negative_marks  NUMERIC(5,2),  -- Override question negative marks
    UNIQUE(test_id, question_id)
);

-- ============================================
-- ATTEMPTS
-- ============================================

CREATE TABLE attempts (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id         UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    test_id         UUID NOT NULL REFERENCES tests(id),
    status          attempt_status NOT NULL DEFAULT 'in_progress',
    started_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    paused_at       TIMESTAMPTZ,
    resumed_at      TIMESTAMPTZ,
    submitted_at    TIMESTAMPTZ,
    time_spent      INTEGER NOT NULL DEFAULT 0,  -- seconds
    time_remaining  INTEGER NOT NULL,             -- seconds (server authoritative)
    total_pauses    INTEGER NOT NULL DEFAULT 0,
    current_section_id UUID REFERENCES test_sections(id),
    browser_info    JSONB,
    ip_address      INET,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE attempt_answers (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    attempt_id      UUID NOT NULL REFERENCES attempts(id) ON DELETE CASCADE,
    question_id     UUID NOT NULL REFERENCES questions(id),
    selected_option_id UUID REFERENCES question_options(id),
    status          question_status NOT NULL DEFAULT 'not_visited',
    is_correct      BOOLEAN,
    marks_awarded   NUMERIC(5,2),
    time_spent      INTEGER NOT NULL DEFAULT 0,  -- seconds on this question
    flagged         BOOLEAN NOT NULL DEFAULT false,
    answered_at     TIMESTAMPTZ,
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(attempt_id, question_id)
);

-- ============================================
-- RESULTS
-- ============================================

CREATE TABLE results (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    attempt_id      UUID NOT NULL UNIQUE REFERENCES attempts(id),
    user_id         UUID NOT NULL REFERENCES users(id),
    test_id         UUID NOT NULL REFERENCES tests(id),
    score           NUMERIC(8,2) NOT NULL DEFAULT 0,
    total_marks     NUMERIC(8,2) NOT NULL,
    percentage      NUMERIC(5,2) NOT NULL DEFAULT 0,
    accuracy        NUMERIC(5,2) NOT NULL DEFAULT 0,
    correct_count   INTEGER NOT NULL DEFAULT 0,
    wrong_count     INTEGER NOT NULL DEFAULT 0,
    unattempted_count INTEGER NOT NULL DEFAULT 0,
    time_taken      INTEGER NOT NULL DEFAULT 0,  -- seconds
    rank            INTEGER,
    percentile      NUMERIC(5,2),
    subject_wise    JSONB NOT NULL DEFAULT '[]',
    difficulty_wise JSONB NOT NULL DEFAULT '[]',
    time_analysis   JSONB NOT NULL DEFAULT '{}',
    is_published    BOOLEAN NOT NULL DEFAULT false,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================
-- LEADERBOARDS
-- ============================================

CREATE TABLE leaderboard_entries (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id         UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    test_id         UUID REFERENCES tests(id) ON DELETE CASCADE,
    period          VARCHAR(20),  -- 'daily', 'weekly', 'monthly', 'overall'
    period_date     DATE,         -- for daily/weekly/monthly
    score           NUMERIC(8,2) NOT NULL,
    accuracy        NUMERIC(5,2) NOT NULL,
    time_taken      INTEGER,
    rank            INTEGER,
    state           VARCHAR(100),
    exam_category   VARCHAR(100),
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(user_id, test_id, period, period_date)
);

-- ============================================
-- SUBSCRIPTIONS & PLANS
-- ============================================

CREATE TABLE subscription_plans (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name            VARCHAR(100) NOT NULL,
    plan            subscription_plan NOT NULL UNIQUE,
    price           NUMERIC(10,2) NOT NULL,
    currency        VARCHAR(3) NOT NULL DEFAULT 'INR',
    duration_days   INTEGER NOT NULL,
    features        JSONB NOT NULL DEFAULT '[]',
    test_limit      INTEGER,  -- NULL = unlimited
    is_active       BOOLEAN NOT NULL DEFAULT true,
    is_popular      BOOLEAN NOT NULL DEFAULT false,
    sort_order      INTEGER NOT NULL DEFAULT 0,
    razorpay_plan_id VARCHAR(100),
    stripe_price_id VARCHAR(100),
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE user_subscriptions (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id         UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    plan_id         UUID NOT NULL REFERENCES subscription_plans(id),
    status          VARCHAR(20) NOT NULL DEFAULT 'active',
    start_date      TIMESTAMPTZ NOT NULL,
    end_date        TIMESTAMPTZ NOT NULL,
    auto_renew      BOOLEAN NOT NULL DEFAULT false,
    payment_id      UUID,
    cancelled_at    TIMESTAMPTZ,
    cancellation_reason TEXT,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================
-- PAYMENTS
-- ============================================

CREATE TABLE payments (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id         UUID NOT NULL REFERENCES users(id),
    subscription_id UUID REFERENCES user_subscriptions(id),
    provider        payment_provider NOT NULL,
    provider_order_id VARCHAR(255),
    provider_payment_id VARCHAR(255) UNIQUE,
    provider_signature VARCHAR(500),
    amount          NUMERIC(10,2) NOT NULL,
    currency        VARCHAR(3) NOT NULL DEFAULT 'INR',
    status          payment_status NOT NULL DEFAULT 'pending',
    coupon_id       UUID,
    discount_amount NUMERIC(10,2) NOT NULL DEFAULT 0,
    metadata        JSONB,
    invoice_url     VARCHAR(500),
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE coupons (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    code            VARCHAR(50) NOT NULL UNIQUE,
    type            coupon_type NOT NULL DEFAULT 'percentage',
    value           NUMERIC(10,2) NOT NULL,
    min_purchase    NUMERIC(10,2) NOT NULL DEFAULT 0,
    max_discount    NUMERIC(10,2),
    max_uses        INTEGER,
    used_count      INTEGER NOT NULL DEFAULT 0,
    valid_from      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    valid_to        TIMESTAMPTZ,
    is_active       BOOLEAN NOT NULL DEFAULT true,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================
-- NOTIFICATIONS
-- ============================================

CREATE TABLE notifications (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id         UUID REFERENCES users(id) ON DELETE CASCADE,  -- NULL = broadcast
    title           VARCHAR(200) NOT NULL,
    message         TEXT NOT NULL,
    type            notification_type NOT NULL,
    status          notification_status NOT NULL DEFAULT 'pending',
    action_url      VARCHAR(500),
    metadata        JSONB,
    is_read         BOOLEAN NOT NULL DEFAULT false,
    read_at         TIMESTAMPTZ,
    sent_at         TIMESTAMPTZ,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================
-- AUDIT LOGS
-- ============================================

CREATE TABLE audit_logs (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id         UUID REFERENCES users(id),
    action          VARCHAR(100) NOT NULL,
    entity_type     VARCHAR(100),
    entity_id       UUID,
    old_values      JSONB,
    new_values      JSONB,
    ip_address      INET,
    user_agent      TEXT,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================
-- INDEXES
-- ============================================

-- Users
CREATE INDEX idx_users_email ON users(email) WHERE email IS NOT NULL;
CREATE INDEX idx_users_mobile ON users(mobile) WHERE mobile IS NOT NULL;
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_users_created_at ON users(created_at DESC);

-- OTPs
CREATE INDEX idx_otps_identifier_type ON otps(identifier, type);
CREATE INDEX idx_otps_expires_at ON otps(expires_at);

-- Refresh tokens
CREATE INDEX idx_refresh_tokens_user ON refresh_tokens(user_id);
CREATE INDEX idx_refresh_tokens_hash ON refresh_tokens(token_hash);

-- Categories
CREATE INDEX idx_categories_slug ON categories(slug);
CREATE INDEX idx_categories_parent ON categories(parent_id);

-- Questions
CREATE INDEX idx_questions_subject ON questions(subject_id);
CREATE INDEX idx_questions_category ON questions(category_id);
CREATE INDEX idx_questions_difficulty ON questions(difficulty);
CREATE INDEX idx_questions_active ON questions(is_active) WHERE is_active = true;
CREATE INDEX idx_questions_text_search ON questions USING GIN(to_tsvector('english', question_text));

-- Tests
CREATE INDEX idx_tests_category ON tests(category_id);
CREATE INDEX idx_tests_status ON tests(status);
CREATE INDEX idx_tests_type ON tests(type);
CREATE INDEX idx_tests_available ON tests(available_from, available_to) WHERE status = 'published';
CREATE INDEX idx_tests_slug ON tests(slug);

-- Attempts
CREATE INDEX idx_attempts_user ON attempts(user_id);
CREATE INDEX idx_attempts_test ON attempts(test_id);
CREATE INDEX idx_attempts_status ON attempts(status);
CREATE INDEX idx_attempts_user_test ON attempts(user_id, test_id);

-- Attempt Answers
CREATE INDEX idx_attempt_answers_attempt ON attempt_answers(attempt_id);
CREATE INDEX idx_attempt_answers_question ON attempt_answers(question_id);

-- Results
CREATE INDEX idx_results_user ON results(user_id);
CREATE INDEX idx_results_test ON results(test_id);
CREATE INDEX idx_results_score ON results(score DESC);
CREATE INDEX idx_results_percentile ON results(percentile DESC);

-- Leaderboard
CREATE INDEX idx_leaderboard_test ON leaderboard_entries(test_id, rank);
CREATE INDEX idx_leaderboard_period ON leaderboard_entries(period, period_date, rank);
CREATE INDEX idx_leaderboard_user ON leaderboard_entries(user_id);

-- Notifications
CREATE INDEX idx_notifications_user ON notifications(user_id, is_read);
CREATE INDEX idx_notifications_created ON notifications(created_at DESC);

-- Audit Logs
CREATE INDEX idx_audit_user ON audit_logs(user_id);
CREATE INDEX idx_audit_entity ON audit_logs(entity_type, entity_id);
CREATE INDEX idx_audit_action ON audit_logs(action);

-- ============================================
-- FUNCTIONS & TRIGGERS
-- ============================================

-- Auto update updated_at
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_users_updated_at
    BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER trg_questions_updated_at
    BEFORE UPDATE ON questions
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER trg_tests_updated_at
    BEFORE UPDATE ON tests
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- Increment test attempt count
CREATE OR REPLACE FUNCTION increment_test_attempt_count()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.status = 'submitted' AND OLD.status = 'in_progress' THEN
        UPDATE tests SET attempt_count = attempt_count + 1 WHERE id = NEW.test_id;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_attempt_count
    AFTER UPDATE ON attempts
    FOR EACH ROW EXECUTE FUNCTION increment_test_attempt_count();

-- ============================================
-- VIEWS
-- ============================================

CREATE OR REPLACE VIEW v_test_stats AS
SELECT
    t.id AS test_id,
    t.title,
    t.type,
    COUNT(DISTINCT a.id) AS total_attempts,
    COUNT(DISTINCT CASE WHEN a.status = 'submitted' THEN a.id END) AS completed_attempts,
    AVG(r.score) AS avg_score,
    AVG(r.percentage) AS avg_percentage,
    MAX(r.score) AS highest_score
FROM tests t
LEFT JOIN attempts a ON a.test_id = t.id
LEFT JOIN results r ON r.test_id = t.id
GROUP BY t.id, t.title, t.type;

CREATE OR REPLACE VIEW v_user_stats AS
SELECT
    u.id AS user_id,
    up.full_name,
    COUNT(DISTINCT a.id) AS total_attempts,
    COUNT(DISTINCT CASE WHEN a.status = 'submitted' THEN a.id END) AS completed_tests,
    AVG(r.score) AS avg_score,
    AVG(r.accuracy) AS avg_accuracy,
    MAX(r.percentile) AS best_percentile
FROM users u
LEFT JOIN user_profiles up ON up.user_id = u.id
LEFT JOIN attempts a ON a.user_id = u.id
LEFT JOIN results r ON r.user_id = u.id
GROUP BY u.id, up.full_name;
