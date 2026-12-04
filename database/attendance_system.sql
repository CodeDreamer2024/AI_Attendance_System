CREATE DATABASE attendance_system;
USE attendance_system;

CREATE TABLE admins(
    admin_id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    password VARCHAR(50) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE students(
    student_id INT AUTO_INCREMENT PRIMARY KEY,
    roll_no VARCHAR(10) NOT NULL UNIQUE,
    name VARCHAR(50) NOT NULL,
    department VARCHAR(50),
    semester VARCHAR(10),
    email VARCHAR(50),
    phone VARCHAR(15),
    image_folder VARCHAR(225),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE attendance (
    attendance_id INT AUTO_INCREMENT PRIMARY KEY,
    student_id INT NOT NULL,
    attendance_date DATE NOT NULL,
    attendance_time TIME NOT NULL,
    status ENUM('Present','Absent') DEFAULT 'Present',

    FOREIGN KEY(student_id)
        REFERENCES students(student_id)
        ON DELETE CASCADE
);

CREATE TABLE password_reset_tokens (
    token_id INT AUTO_INCREMENT PRIMARY KEY,
    admin_id INT NOT NULL,
    reset_token VARCHAR(255) NOT NULL,
    expires_at DATETIME NOT NULL,
    used BOOLEAN DEFAULT FALSE,
    FOREIGN KEY(admin_id)
        REFERENCES admins(admin_id)
        ON DELETE CASCADE
);

INSERT INTO admins(username, password)
VALUES ('admin', 'admin123');

ALTER TABLE admins
MODIFY COLUMN password VARCHAR(255) NOT NULL;

UPDATE admins
SET password = 'scrypt:32768:8:1$c7NkbSQFLRZ8zGNP$db44641c569aaff44bec6e922e592f6adef8e093c9c6ba3238b918e19141d4d0cdb8dbdaa592d68cf03173c0b63e44129bf5710089b4ea1c16234627688cbb92'
WHERE username = 'admin';


ALTER TABLE attendance
ADD CONSTRAINT unique_student_date
UNIQUE (student_id, attendance_date);
