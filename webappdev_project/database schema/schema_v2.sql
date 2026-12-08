-- Smart Children schema v2 (MySQL 8.0.16 or newer)
--
-- Load this into a NEW, EMPTY database. It has no DROP statements, so it stops
-- with an error instead of overwriting tables that already exist.
--
-- Conventions
--   *_enc   AES-256-GCM ciphertext written by the app (IV + auth tag + data).
--           The key lives in the server's environment, never in the database.
--   *_hash  HMAC-SHA256 of the normalized value, for exact-match lookups on
--           encrypted columns. The exception is users.password_hash (scrypt).
--   Names are not encrypted, so they can be searched by partial match.
--   People, children, payments and attendance are archived or kept, never
--   deleted. No foreign key cascades, so MySQL refuses to delete referenced rows.
--
-- Rules the app must enforce, inside a transaction
--   * A child's primary caretaker has an active caretaker account.
--   * A primary caretaker cannot be archived while they have active children.
--   * A child removal request comes from that child's primary caretaker.
--   * Drop-off and pick-up are only by the primary caretaker or a caretaker in
--     child_caretakers with removed_at IS NULL.
--   * A child is six months to five years old when admitted.

SET NAMES utf8mb4;

-- ---------------------------------------------------------------------------
-- Accounts and login
-- ---------------------------------------------------------------------------

-- Everyone who can log in. Administrators have no other profile information.
CREATE TABLE users (
  id                   INT UNSIGNED NOT NULL AUTO_INCREMENT,
  username             VARCHAR(60)  NOT NULL,
  password_hash        VARCHAR(255) NOT NULL,
  role                 ENUM('admin', 'staff', 'caretaker') NOT NULL,
  email_enc            VARBINARY(512) NOT NULL,
  email_hash           BINARY(32)   NOT NULL,
  must_change_password BOOLEAN      NOT NULL DEFAULT TRUE,
  archived_at          DATETIME     NULL,
  created_at           DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_users_username (username),
  KEY ix_users_email (email_hash)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Emailed four-digit security codes.
CREATE TABLE login_codes (
  id         BIGINT UNSIGNED  NOT NULL AUTO_INCREMENT,
  user_id    INT UNSIGNED     NOT NULL,
  code_hash  BINARY(32)       NOT NULL,
  attempts   TINYINT UNSIGNED NOT NULL DEFAULT 0,
  expires_at DATETIME         NOT NULL,
  used_at    DATETIME         NULL,
  created_at DATETIME         NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY ix_login_codes_user (user_id, created_at),
  CONSTRAINT fk_login_codes_user FOREIGN KEY (user_id) REFERENCES users (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- The cookie holds a random token; only its SHA-256 is stored here.
CREATE TABLE sessions (
  token_hash BINARY(32)   NOT NULL,
  user_id    INT UNSIGNED NOT NULL,
  expires_at DATETIME     NOT NULL,
  created_at DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (token_hash),
  KEY ix_sessions_user (user_id),
  KEY ix_sessions_expires (expires_at),
  CONSTRAINT fk_sessions_user FOREIGN KEY (user_id) REFERENCES users (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ---------------------------------------------------------------------------
-- People
-- ---------------------------------------------------------------------------

CREATE TABLE staff (
  user_id    INT UNSIGNED   NOT NULL,
  first_name VARCHAR(50)    NOT NULL,
  last_name  VARCHAR(50)    NOT NULL,
  phone_enc  VARBINARY(128) NOT NULL,
  phone_hash BINARY(32)     NOT NULL,
  PRIMARY KEY (user_id),
  KEY ix_staff_name (last_name, first_name),
  KEY ix_staff_phone (phone_hash),
  CONSTRAINT fk_staff_user FOREIGN KEY (user_id) REFERENCES users (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Primary and secondary caretakers. user_id is NULL for someone who is only
-- authorized for drop-off and pick-up and has no login. The email is stored in
-- users when there is an account and here when there is not, never in both.
CREATE TABLE caretakers (
  id          INT UNSIGNED    NOT NULL AUTO_INCREMENT,
  user_id     INT UNSIGNED    NULL,
  first_name  VARCHAR(50)     NOT NULL,
  last_name   VARCHAR(50)     NOT NULL,
  email_enc   VARBINARY(512)  NULL,
  email_hash  BINARY(32)      NULL,
  phone_enc   VARBINARY(128)  NOT NULL,
  phone_hash  BINARY(32)      NOT NULL,
  address_enc VARBINARY(1200) NOT NULL,
  archived_at DATETIME        NULL,
  created_at  DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_caretakers_user (user_id),
  KEY ix_caretakers_name (last_name, first_name),
  KEY ix_caretakers_email (email_hash),
  KEY ix_caretakers_phone (phone_hash),
  CONSTRAINT fk_caretakers_user FOREIGN KEY (user_id) REFERENCES users (id),
  CONSTRAINT ck_caretakers_email CHECK (
    (user_id IS NOT NULL AND email_enc IS NULL AND email_hash IS NULL) OR
    (user_id IS NULL AND email_enc IS NOT NULL AND email_hash IS NOT NULL)
  )
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE children (
  id                   INT UNSIGNED   NOT NULL AUTO_INCREMENT,
  first_name           VARCHAR(50)    NOT NULL,
  last_name            VARCHAR(50)    NOT NULL,
  dob_enc              VARBINARY(128) NOT NULL,
  dob_hash             BINARY(32)     NOT NULL,
  primary_caretaker_id INT UNSIGNED   NOT NULL,
  archived_at          DATETIME       NULL,
  created_at           DATETIME       NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY ix_children_name (last_name, first_name),
  KEY ix_children_dob (dob_hash),
  KEY ix_children_primary (primary_caretaker_id, archived_at),
  CONSTRAINT fk_children_primary FOREIGN KEY (primary_caretaker_id) REFERENCES caretakers (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Caretakers other than the primary one. added_by decides who may view the
-- caretaker's profile. Removing sets removed_at; adding again clears it.
CREATE TABLE child_caretakers (
  child_id     INT UNSIGNED NOT NULL,
  caretaker_id INT UNSIGNED NOT NULL,
  relationship VARCHAR(50)  NULL,
  added_by     INT UNSIGNED NOT NULL,
  added_at     DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  removed_at   DATETIME     NULL,
  PRIMARY KEY (child_id, caretaker_id),
  KEY ix_child_caretakers_caretaker (caretaker_id),
  KEY ix_child_caretakers_added_by (added_by),
  CONSTRAINT fk_child_caretakers_child FOREIGN KEY (child_id) REFERENCES children (id),
  CONSTRAINT fk_child_caretakers_caretaker FOREIGN KEY (caretaker_id) REFERENCES caretakers (id),
  CONSTRAINT fk_child_caretakers_added_by FOREIGN KEY (added_by) REFERENCES caretakers (id),
  CONSTRAINT ck_child_caretakers_not_self CHECK (caretaker_id <> added_by)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ---------------------------------------------------------------------------
-- Daily operations
-- ---------------------------------------------------------------------------

-- recorded_by is NULL for imported records.
CREATE TABLE attendance (
  id           BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  child_id     INT UNSIGNED    NOT NULL,
  caretaker_id INT UNSIGNED    NOT NULL,
  event_type   ENUM('Drop-off', 'Pick-up') NOT NULL,
  occurred_at  DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP,
  recorded_by  INT UNSIGNED    NULL,
  PRIMARY KEY (id),
  KEY ix_attendance_child (child_id, occurred_at),
  KEY ix_attendance_day (occurred_at),
  KEY ix_attendance_caretaker (caretaker_id),
  KEY ix_attendance_recorded_by (recorded_by),
  CONSTRAINT fk_attendance_child FOREIGN KEY (child_id) REFERENCES children (id),
  CONSTRAINT fk_attendance_caretaker FOREIGN KEY (caretaker_id) REFERENCES caretakers (id),
  CONSTRAINT fk_attendance_recorded_by FOREIGN KEY (recorded_by) REFERENCES staff (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- One row per bill. paid_on is the latest payment date. amount_paid may be more
-- than amount_due, because underpayments and overpayments carry over to the
-- child's next bill; read balances from the payment_balances view below.
-- primary_caretaker_id is the primary caretaker at the time of billing.
-- created_by is NULL for imported records.
CREATE TABLE payments (
  id                   INT UNSIGNED  NOT NULL AUTO_INCREMENT,
  child_id             INT UNSIGNED  NOT NULL,
  primary_caretaker_id INT UNSIGNED  NOT NULL,
  due_on               DATE          NOT NULL,
  amount_due           DECIMAL(10,2) NOT NULL,
  paid_on              DATE          NULL,
  amount_paid          DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  created_by           INT UNSIGNED  NULL,
  created_at           DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at           DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY ix_payments_child (child_id, due_on),
  KEY ix_payments_primary (primary_caretaker_id),
  KEY ix_payments_created_by (created_by),
  CONSTRAINT fk_payments_child FOREIGN KEY (child_id) REFERENCES children (id),
  CONSTRAINT fk_payments_primary FOREIGN KEY (primary_caretaker_id) REFERENCES caretakers (id),
  CONSTRAINT fk_payments_created_by FOREIGN KEY (created_by) REFERENCES staff (user_id),
  CONSTRAINT ck_payments_amounts CHECK (amount_due > 0 AND amount_paid >= 0),
  CONSTRAINT ck_payments_paid_on CHECK (amount_paid = 0 OR paid_on IS NOT NULL)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Running balance per child after each bill. Negative means the child has credit.
CREATE VIEW payment_balances AS
SELECT
  id AS payment_id,
  child_id,
  SUM(amount_due - amount_paid) OVER (
    PARTITION BY child_id ORDER BY due_on, id
    ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW
  ) AS balance
FROM payments;

-- Every card attempt, so partial payments and declines are kept for auditing.
-- Update payments in the same transaction when one is approved.
-- Never store the full card number, expiration date or security code.
CREATE TABLE payment_transactions (
  id             BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  payment_id     INT UNSIGNED    NOT NULL,
  paid_by        INT UNSIGNED    NOT NULL,
  amount         DECIMAL(10,2)   NOT NULL,
  card_last4     CHAR(4)         NOT NULL,
  status         ENUM('Approved', 'Declined') NOT NULL,
  processor_ref  VARCHAR(64)     NOT NULL,
  created_at     DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_payment_transactions_ref (processor_ref),
  KEY ix_payment_transactions_payment (payment_id),
  KEY ix_payment_transactions_paid_by (paid_by),
  CONSTRAINT fk_payment_transactions_payment FOREIGN KEY (payment_id) REFERENCES payments (id),
  CONSTRAINT fk_payment_transactions_paid_by FOREIGN KEY (paid_by) REFERENCES caretakers (id),
  CONSTRAINT ck_payment_transactions_amount CHECK (amount > 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ---------------------------------------------------------------------------
-- Request queues. Reviewed rows stay as the request history.
-- ---------------------------------------------------------------------------

-- Reviewed by administrators. The address is required for caretakers only.
CREATE TABLE account_requests (
  id              INT UNSIGNED    NOT NULL AUTO_INCREMENT,
  role            ENUM('staff', 'caretaker') NOT NULL,
  first_name      VARCHAR(50)     NOT NULL,
  last_name       VARCHAR(50)     NOT NULL,
  email_enc       VARBINARY(512)  NOT NULL,
  email_hash      BINARY(32)      NOT NULL,
  phone_enc       VARBINARY(128)  NOT NULL,
  address_enc     VARBINARY(1200) NULL,
  status          ENUM('Pending', 'Approved', 'Rejected') NOT NULL DEFAULT 'Pending',
  submitted_at    DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP,
  reviewed_by     INT UNSIGNED    NULL,
  reviewed_at     DATETIME        NULL,
  created_user_id INT UNSIGNED    NULL,
  PRIMARY KEY (id),
  KEY ix_account_requests_status (status, submitted_at),
  KEY ix_account_requests_email (email_hash),
  CONSTRAINT fk_account_requests_reviewer FOREIGN KEY (reviewed_by) REFERENCES users (id),
  CONSTRAINT fk_account_requests_created FOREIGN KEY (created_user_id) REFERENCES users (id),
  CONSTRAINT ck_account_requests_address CHECK (role = 'staff' OR address_enc IS NOT NULL),
  CONSTRAINT ck_account_requests_review CHECK (
    (status = 'Pending') = (reviewed_by IS NULL) AND (reviewed_by IS NULL) = (reviewed_at IS NULL)
  )
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Reviewed by administrators. pending_user_id is only set while the request is
-- pending, so the unique key allows one open request per user.
CREATE TABLE account_removal_requests (
  id              INT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id         INT UNSIGNED NOT NULL,
  reason          VARCHAR(500) NULL,
  status          ENUM('Pending', 'Approved', 'Rejected') NOT NULL DEFAULT 'Pending',
  submitted_at    DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  reviewed_by     INT UNSIGNED NULL,
  reviewed_at     DATETIME     NULL,
  pending_user_id INT UNSIGNED GENERATED ALWAYS AS (IF(status = 'Pending', user_id, NULL)) VIRTUAL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_account_removal_pending (pending_user_id),
  KEY ix_account_removal_status (status, submitted_at),
  CONSTRAINT fk_account_removal_user FOREIGN KEY (user_id) REFERENCES users (id),
  CONSTRAINT fk_account_removal_reviewer FOREIGN KEY (reviewed_by) REFERENCES users (id),
  CONSTRAINT ck_account_removal_review CHECK (
    (status = 'Pending') = (reviewed_by IS NULL) AND (reviewed_by IS NULL) = (reviewed_at IS NULL)
  )
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Reviewed by staff. The requesting caretaker becomes the primary caretaker.
CREATE TABLE child_requests (
  id               INT UNSIGNED   NOT NULL AUTO_INCREMENT,
  requested_by     INT UNSIGNED   NOT NULL,
  first_name       VARCHAR(50)    NOT NULL,
  last_name        VARCHAR(50)    NOT NULL,
  dob_enc          VARBINARY(128) NOT NULL,
  notes            VARCHAR(1000)  NULL,
  status           ENUM('Pending', 'Approved', 'Rejected') NOT NULL DEFAULT 'Pending',
  submitted_at     DATETIME       NOT NULL DEFAULT CURRENT_TIMESTAMP,
  reviewed_by      INT UNSIGNED   NULL,
  reviewed_at      DATETIME       NULL,
  created_child_id INT UNSIGNED   NULL,
  PRIMARY KEY (id),
  KEY ix_child_requests_status (status, submitted_at),
  KEY ix_child_requests_requester (requested_by),
  CONSTRAINT fk_child_requests_requester FOREIGN KEY (requested_by) REFERENCES caretakers (id),
  CONSTRAINT fk_child_requests_reviewer FOREIGN KEY (reviewed_by) REFERENCES staff (user_id),
  CONSTRAINT fk_child_requests_created FOREIGN KEY (created_child_id) REFERENCES children (id),
  CONSTRAINT ck_child_requests_review CHECK (
    (status = 'Pending') = (reviewed_by IS NULL) AND (reviewed_by IS NULL) = (reviewed_at IS NULL)
  )
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Other caretakers listed on an admission request (may be none).
CREATE TABLE child_request_caretakers (
  id           INT UNSIGNED    NOT NULL AUTO_INCREMENT,
  request_id   INT UNSIGNED    NOT NULL,
  first_name   VARCHAR(50)     NOT NULL,
  last_name    VARCHAR(50)     NOT NULL,
  relationship VARCHAR(50)     NULL,
  email_enc    VARBINARY(512)  NOT NULL,
  phone_enc    VARBINARY(128)  NOT NULL,
  address_enc  VARBINARY(1200) NOT NULL,
  PRIMARY KEY (id),
  KEY ix_child_request_caretakers_request (request_id),
  CONSTRAINT fk_child_request_caretakers_request FOREIGN KEY (request_id) REFERENCES child_requests (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Reviewed by staff. One open request per child, as for account removals.
CREATE TABLE child_removal_requests (
  id               INT UNSIGNED NOT NULL AUTO_INCREMENT,
  child_id         INT UNSIGNED NOT NULL,
  requested_by     INT UNSIGNED NOT NULL,
  reason           VARCHAR(500) NULL,
  status           ENUM('Pending', 'Approved', 'Rejected') NOT NULL DEFAULT 'Pending',
  submitted_at     DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  reviewed_by      INT UNSIGNED NULL,
  reviewed_at      DATETIME     NULL,
  pending_child_id INT UNSIGNED GENERATED ALWAYS AS (IF(status = 'Pending', child_id, NULL)) VIRTUAL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_child_removal_pending (pending_child_id),
  KEY ix_child_removal_status (status, submitted_at),
  CONSTRAINT fk_child_removal_child FOREIGN KEY (child_id) REFERENCES children (id),
  CONSTRAINT fk_child_removal_requester FOREIGN KEY (requested_by) REFERENCES caretakers (id),
  CONSTRAINT fk_child_removal_reviewer FOREIGN KEY (reviewed_by) REFERENCES staff (user_id),
  CONSTRAINT ck_child_removal_review CHECK (
    (status = 'Pending') = (reviewed_by IS NULL) AND (reviewed_by IS NULL) = (reviewed_at IS NULL)
  )
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
