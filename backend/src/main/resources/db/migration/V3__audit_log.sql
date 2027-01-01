CREATE TABLE audit_log (
    id           BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    created_at   TIMESTAMPTZ  NOT NULL DEFAULT now(),
    actor        VARCHAR(254) NOT NULL,
    action       VARCHAR(30)  NOT NULL,
    target_type  VARCHAR(30),
    target_id    BIGINT,
    detail       VARCHAR(200),
    ip_address   VARCHAR(45)
);

-- The application may read and add entries, but not change or remove them.
ALTER TABLE audit_log ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_log FORCE ROW LEVEL SECURITY;
CREATE POLICY audit_read ON audit_log FOR SELECT TO CURRENT_USER USING (true);
CREATE POLICY audit_add ON audit_log FOR INSERT TO CURRENT_USER WITH CHECK (true);
REVOKE ALL ON audit_log FROM PUBLIC;
REVOKE UPDATE, DELETE, TRUNCATE ON audit_log FROM CURRENT_USER;
