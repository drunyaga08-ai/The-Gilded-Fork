USE gilded_fork;

-- Add allergy + occasion to reservations
ALTER TABLE reservations
  ADD COLUMN allergies VARCHAR(255) NULL AFTER notes,
  ADD COLUMN special_occasion VARCHAR(255) NULL AFTER allergies;

-- Add allergy + source to orders
ALTER TABLE orders
  ADD COLUMN allergies VARCHAR(255) NULL AFTER customer_email,
  ADD COLUMN special_occasion VARCHAR(255) NULL AFTER allergies,
  ADD COLUMN source ENUM('customer','waiter') DEFAULT 'customer' AFTER status,
  ADD COLUMN table_number INT NULL AFTER source;

-- Staff table for login
CREATE TABLE IF NOT EXISTS staff (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(50) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('waiter','kitchen','manager') NOT NULL,
  display_name VARCHAR(100) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Seed staff (passwords are 'waiter123' and 'kitchen123' — plaintext for demo only)
INSERT IGNORE INTO staff (username, password_hash, role, display_name) VALUES
  ('waiter',  'waiter123',  'waiter',  'Sarah (Waiter)'),
  ('kitchen', 'kitchen123', 'kitchen', 'Chef Marco');