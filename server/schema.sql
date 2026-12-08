CREATE DATABASE IF NOT EXISTS task_tracker;
USE task_tracker;

CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL
);

CREATE TABLE tasks (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  title VARCHAR(255) NOT NULL,
  status ENUM('todo','done') DEFAULT 'todo',
  due_date DATE NULL,
  FOREIGN KEY (user_id) REFERENCES users(id)
);

INSERT INTO users (name) VALUES ('James'), ('Alex');

INSERT INTO tasks (user_id, title, due_date) VALUES
  (1, 'Review SQL joins', '2026-12-10'),
  (1, 'Practice REST', NULL),
  (2, 'Write README', '2026-12-12');