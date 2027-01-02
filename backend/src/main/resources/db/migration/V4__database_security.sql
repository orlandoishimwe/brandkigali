-- Two roles: brandkigali owns the tables and runs migrations;
-- brandkigali_app is what the running backend uses, and cannot change the structure.
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'brandkigali_app') THEN
    RAISE EXCEPTION 'Create the role brandkigali_app in pgAdmin first';
  END IF;
  EXECUTE format('REVOKE ALL ON DATABASE %I FROM PUBLIC', current_database());
  EXECUTE format('GRANT CONNECT ON DATABASE %I TO brandkigali_app', current_database());
END $$;

REVOKE ALL ON SCHEMA public FROM PUBLIC;
GRANT USAGE ON SCHEMA public TO brandkigali_app;

-- Row level security on every table. A table without a matching policy returns nothing.
DO $$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['project','service','client','enquiry','admin_user'] LOOP
    EXECUTE format('ALTER TABLE %I ENABLE ROW LEVEL SECURITY', t);
    EXECUTE format('ALTER TABLE %I FORCE ROW LEVEL SECURITY', t);
    EXECUTE format('REVOKE ALL ON TABLE %I FROM PUBLIC', t);
    EXECUTE format('DROP POLICY IF EXISTS app_access ON %I', t);
    EXECUTE format('CREATE POLICY owner_access ON %I TO CURRENT_USER USING (true) WITH CHECK (true)', t);
  END LOOP;
END $$;

-- Content and enquiries: read and change rows
DO $$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['project','service','client','enquiry'] LOOP
    EXECUTE format('GRANT SELECT, INSERT, UPDATE, DELETE ON %I TO brandkigali_app', t);
    EXECUTE format('CREATE POLICY app_access ON %I TO brandkigali_app USING (true) WITH CHECK (true)', t);
  END LOOP;
END $$;

-- Admin accounts and the audit log: read and add only
DO $$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['admin_user','audit_log'] LOOP
    EXECUTE format('GRANT SELECT, INSERT ON %I TO brandkigali_app', t);
    EXECUTE format('CREATE POLICY app_read ON %I FOR SELECT TO brandkigali_app USING (true)', t);
    EXECUTE format('CREATE POLICY app_add ON %I FOR INSERT TO brandkigali_app WITH CHECK (true)', t);
  END LOOP;
END $$;
