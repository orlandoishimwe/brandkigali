CREATE TABLE project (
    id          BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    slug        VARCHAR(80)  NOT NULL UNIQUE,
    title       VARCHAR(120) NOT NULL,
    summary     VARCHAR(500) NOT NULL,
    image_url   VARCHAR(500),
    video_url   VARCHAR(500),
    sort_order  INTEGER      NOT NULL DEFAULT 0,
    published   BOOLEAN      NOT NULL DEFAULT TRUE
);

CREATE TABLE service (
    id          BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name        VARCHAR(120) NOT NULL UNIQUE,
    category    VARCHAR(20)  NOT NULL CHECK (category IN ('Strategy', 'Design', 'Growth')),
    sort_order  INTEGER      NOT NULL DEFAULT 0,
    published   BOOLEAN      NOT NULL DEFAULT TRUE
);

CREATE TABLE client (
    id          BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name        VARCHAR(160) NOT NULL UNIQUE,
    logo_url    VARCHAR(500),
    sort_order  INTEGER      NOT NULL DEFAULT 0,
    published   BOOLEAN      NOT NULL DEFAULT TRUE
);

CREATE TABLE enquiry (
    id             BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name           VARCHAR(120)  NOT NULL,
    email          VARCHAR(254)  NOT NULL,
    message        VARCHAR(4000) NOT NULL,
    status         VARCHAR(20)   NOT NULL DEFAULT 'NEW' CHECK (status IN ('NEW', 'READ', 'ANSWERED')),
    created_at     TIMESTAMPTZ   NOT NULL DEFAULT now(),
    email_sent_at  TIMESTAMPTZ
);
CREATE INDEX enquiry_created_at_idx ON enquiry (created_at DESC);

CREATE TABLE admin_user (
    id             BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    email          VARCHAR(254) NOT NULL UNIQUE,
    password_hash  VARCHAR(100) NOT NULL,
    created_at     TIMESTAMPTZ  NOT NULL DEFAULT now()
);
