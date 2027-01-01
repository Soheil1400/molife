-- This marker is checked before the native E2E runner applies any migration.
CREATE SCHEMA molife_test_guard;
CREATE TABLE molife_test_guard.identity (token text NOT NULL);
INSERT INTO molife_test_guard.identity VALUES ('molife-disposable-test-v1');
