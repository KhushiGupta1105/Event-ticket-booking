CREATE DATABASE IF NOT EXISTS event_ticket_booking;
USE event_ticket_booking;

CREATE TABLE IF NOT EXISTS users (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(190) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('user','admin') NOT NULL DEFAULT 'user',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS events (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  event_code VARCHAR(40) NOT NULL UNIQUE,
  name VARCHAR(180) NOT NULL,
  venue VARCHAR(180) NOT NULL,
  category ENUM('concert','conference','sports','theatre','other') NOT NULL,
  event_date DATETIME NOT NULL,
  ticket_price DECIMAL(10,2) NOT NULL,
  seats_available INT NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CHECK (ticket_price >= 0),
  CHECK (seats_available >= 0)
);

CREATE TABLE IF NOT EXISTS bookings (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  user_id BIGINT NOT NULL,
  event_id BIGINT NOT NULL,
  tickets INT NOT NULL,
  total_price DECIMAL(10,2) NOT NULL,
  booked_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  status ENUM('confirmed','cancelled') NOT NULL DEFAULT 'confirmed',
  CONSTRAINT fk_booking_user FOREIGN KEY (user_id) REFERENCES users(id),
  CONSTRAINT fk_booking_event FOREIGN KEY (event_id) REFERENCES events(id),
  CHECK (tickets >= 1),
  CHECK (total_price >= 0)
);

CREATE INDEX idx_events_date ON events(event_date);
CREATE INDEX idx_bookings_user ON bookings(user_id);
