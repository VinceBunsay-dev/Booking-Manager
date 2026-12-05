CREATE DATABASE IF NOT EXISTS booking_manager;
USE booking_manager;

CREATE TABLE IF NOT EXISTS bookings (
  id INT AUTO_INCREMENT PRIMARY KEY,
  client_name VARCHAR(100) NOT NULL,
  client_email VARCHAR(150) NOT NULL,
  service_type VARCHAR(100) NOT NULL,
  booking_date DATE NOT NULL,
  time_slot VARCHAR(20) NOT NULL,
  notes TEXT NULL,
  status ENUM('pending', 'confirmed', 'declined', 'completed') NOT NULL DEFAULT 'pending',
  operator_notes TEXT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_booking_date (booking_date),
  INDEX idx_status (status)
);