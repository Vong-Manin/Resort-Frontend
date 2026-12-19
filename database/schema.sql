-- ============================================================================
-- Sea Breeze Resort — Relational MySQL Database Schema
-- Compatible with MySQL 8.0+ / MariaDB / Laravel Migrations
-- ============================================================================

CREATE DATABASE IF NOT EXISTS sea_breeze_resort
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE sea_breeze_resort;

-- 1. Users (Guests, Front Desk Staff, Managing Owner)
CREATE TABLE users (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(160) NOT NULL UNIQUE,
  phone VARCHAR(40) NULL,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('guest', 'admin', 'owner') NOT NULL DEFAULT 'guest',
  two_factor_enabled TINYINT(1) NOT NULL DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- 2. Rooms & Villas
CREATE TABLE rooms (
  id VARCHAR(20) PRIMARY KEY,
  room_number VARCHAR(20) NOT NULL UNIQUE,
  name VARCHAR(150) NOT NULL,
  tier ENUM('vip', 'suite', 'best') NOT NULL,
  badge VARCHAR(60) NOT NULL,
  category ENUM('Villa', 'Suite', 'Deluxe') NOT NULL,
  beds TINYINT UNSIGNED NOT NULL DEFAULT 1,
  bed_label VARCHAR(80) NOT NULL,
  capacity TINYINT UNSIGNED NOT NULL DEFAULT 2,
  size_sqm SMALLINT UNSIGNED NOT NULL,
  base_price DECIMAL(10, 2) NOT NULL,
  current_price DECIMAL(10, 2) NOT NULL,
  rating DECIMAL(3, 2) DEFAULT 4.90,
  view_label VARCHAR(120) NOT NULL,
  status ENUM('Clean', 'Occupied', 'Dirty', 'Maintenance') NOT NULL DEFAULT 'Clean',
  description TEXT NOT NULL,
  amenities JSON NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- 3. Room Gallery Images
CREATE TABLE room_galleries (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  room_id VARCHAR(20) NOT NULL,
  image_url VARCHAR(500) NOT NULL,
  label VARCHAR(100) NOT NULL,
  sort_order TINYINT UNSIGNED NOT NULL DEFAULT 0,
  CONSTRAINT fk_gallery_room FOREIGN KEY (room_id) REFERENCES rooms(id) ON DELETE CASCADE
);

-- 4. Resort Services & Experiences (Dining, Spa, Excursions)
CREATE TABLE services (
  id VARCHAR(20) PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  category ENUM('Dining', 'Spa', 'Excursions') NOT NULL,
  price DECIMAL(10, 2) NOT NULL,
  duration VARCHAR(40) NOT NULL,
  description TEXT NOT NULL,
  image_url VARCHAR(500) NOT NULL,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 5. Reservations (Guest Bookings)
CREATE TABLE reservations (
  id VARCHAR(30) PRIMARY KEY,
  user_id BIGINT UNSIGNED NULL,
  room_id VARCHAR(20) NOT NULL,
  guest_name VARCHAR(120) NOT NULL,
  guest_email VARCHAR(160) NOT NULL,
  guest_phone VARCHAR(40) NULL,
  check_in DATE NOT NULL,
  check_out DATE NOT NULL,
  nights SMALLINT UNSIGNED NOT NULL,
  guests TINYINT UNSIGNED NOT NULL,
  subtotal DECIMAL(10, 2) NOT NULL,
  vat_amount DECIMAL(10, 2) NOT NULL,
  total_amount DECIMAL(10, 2) NOT NULL,
  status ENUM('Confirmed', 'Checked-In', 'Checked-Out', 'Cancelled') NOT NULL DEFAULT 'Confirmed',
  payment_status ENUM('Pending', 'Paid', 'Refunded') NOT NULL DEFAULT 'Pending',
  payment_method VARCHAR(60) NOT NULL DEFAULT 'Pay at Resort',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_res_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
  CONSTRAINT fk_res_room FOREIGN KEY (room_id) REFERENCES rooms(id) ON DELETE RESTRICT,
  INDEX idx_res_dates (check_in, check_out),
  INDEX idx_res_status (status, payment_status)
);

-- 6. Reservation Add-On Services (Pivot Table)
CREATE TABLE reservation_services (
  reservation_id VARCHAR(30) NOT NULL,
  service_id VARCHAR(20) NOT NULL,
  unit_price DECIMAL(10, 2) NOT NULL,
  PRIMARY KEY (reservation_id, service_id),
  CONSTRAINT fk_rs_res FOREIGN KEY (reservation_id) REFERENCES reservations(id) ON DELETE CASCADE,
  CONSTRAINT fk_rs_srv FOREIGN KEY (service_id) REFERENCES services(id) ON DELETE RESTRICT
);

-- 7. Daily Service Bookings Schedule
CREATE TABLE service_bookings (
  id VARCHAR(30) PRIMARY KEY,
  reservation_id VARCHAR(30) NULL,
  service_id VARCHAR(20) NOT NULL,
  guest_name VARCHAR(120) NOT NULL,
  room_number VARCHAR(20) NOT NULL,
  scheduled_time TIME NOT NULL,
  assigned_staff VARCHAR(100) NULL,
  payment_type VARCHAR(50) NOT NULL DEFAULT 'Charge to Room',
  status ENUM('Scheduled', 'In Progress', 'Completed', 'Cancelled') NOT NULL DEFAULT 'Scheduled',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_sb_srv FOREIGN KEY (service_id) REFERENCES services(id) ON DELETE RESTRICT
);

-- 8. Live Guest Requests
CREATE TABLE guest_requests (
  id VARCHAR(30) PRIMARY KEY,
  room_number VARCHAR(20) NOT NULL,
  guest_name VARCHAR(120) NOT NULL,
  department ENUM('Housekeeping', 'Front Desk', 'F&B', 'Maintenance') NOT NULL,
  priority ENUM('Normal', 'High', 'Urgent') NOT NULL DEFAULT 'Normal',
  note TEXT NOT NULL,
  assigned_to VARCHAR(100) NULL,
  status ENUM('Open', 'In Progress', 'Resolved') NOT NULL DEFAULT 'Open',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 9. Verified Guest Reviews
CREATE TABLE reviews (
  id VARCHAR(30) PRIMARY KEY,
  reservation_id VARCHAR(30) NULL,
  author_name VARCHAR(120) NOT NULL,
  country VARCHAR(100) NOT NULL,
  suite_name VARCHAR(150) NOT NULL,
  rating TINYINT UNSIGNED NOT NULL DEFAULT 5,
  quote TEXT NOT NULL,
  categories JSON NULL,
  is_verified TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 10. Staff Roster
CREATE TABLE staff (
  id VARCHAR(20) PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  role_title VARCHAR(100) NOT NULL,
  department VARCHAR(80) NOT NULL,
  shift_name VARCHAR(40) NOT NULL,
  shift_hours VARCHAR(40) NOT NULL,
  status ENUM('On Duty', 'On Break', 'Upcoming', 'Off Duty') NOT NULL DEFAULT 'On Duty',
  phone VARCHAR(40) NULL
);

-- 11. Supply & Inventory
CREATE TABLE inventory_items (
  id VARCHAR(20) PRIMARY KEY,
  code VARCHAR(30) NOT NULL UNIQUE,
  name VARCHAR(150) NOT NULL,
  category VARCHAR(80) NOT NULL,
  unit VARCHAR(30) NOT NULL,
  quantity INT NOT NULL DEFAULT 0,
  low_stock_threshold INT NOT NULL DEFAULT 10,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- 12. Operational Expenses
CREATE TABLE expenses (
  id VARCHAR(30) PRIMARY KEY,
  expense_date DATE NOT NULL,
  title VARCHAR(180) NOT NULL,
  category VARCHAR(80) NOT NULL,
  vendor VARCHAR(120) NOT NULL,
  amount DECIMAL(10, 2) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 13. Security & Audit Activity Logs
CREATE TABLE activity_logs (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  actor_name VARCHAR(120) NOT NULL,
  actor_role VARCHAR(40) NOT NULL,
  action TEXT NOT NULL,
  device_info VARCHAR(160) NULL,
  log_type ENUM('security', 'ops', 'system') NOT NULL DEFAULT 'ops',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 14. Role Permissions (Owner Controls Front Desk Access)
CREATE TABLE role_permissions (
  role_key VARCHAR(40) PRIMARY KEY,
  can_view_schedules TINYINT(1) NOT NULL DEFAULT 1,
  can_manage_inventory TINYINT(1) NOT NULL DEFAULT 1,
  can_record_payments TINYINT(1) NOT NULL DEFAULT 1,
  can_issue_refunds TINYINT(1) NOT NULL DEFAULT 0,
  can_cancel_bookings TINYINT(1) NOT NULL DEFAULT 1,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

INSERT INTO role_permissions (role_key, can_view_schedules, can_manage_inventory, can_record_payments, can_issue_refunds, can_cancel_bookings)
VALUES ('front_desk', 1, 1, 1, 0, 1);
