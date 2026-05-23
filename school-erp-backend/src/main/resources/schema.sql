-- =============================================================================
-- School ERP System - Database Schema
-- Database: school_erp_db
-- Engine: InnoDB | Charset: utf8mb4 | Collation: utf8mb4_unicode_ci
-- =============================================================================

CREATE DATABASE IF NOT EXISTS school_erp_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE school_erp_db;

SET FOREIGN_KEY_CHECKS = 0;

-- =============================================================================
-- TABLE 1: users
-- =============================================================================
CREATE TABLE IF NOT EXISTS users (
  id            BIGINT AUTO_INCREMENT PRIMARY KEY,
  username      VARCHAR(50) UNIQUE NOT NULL,
  email         VARCHAR(100) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role          ENUM('SUPER_ADMIN','ADMIN','TEACHER','STUDENT','PARENT','ACCOUNTANT','LIBRARIAN','TRANSPORT_MANAGER','HR_MANAGER') NOT NULL,
  is_active     TINYINT(1) DEFAULT 1,
  last_login    TIMESTAMP NULL,
  profile_photo VARCHAR(255),
  created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  created_by    BIGINT,
  updated_by    BIGINT,
  is_deleted    TINYINT(1) DEFAULT 0,
  deleted_at    TIMESTAMP NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================================================
-- TABLE 2: academic_years
-- =============================================================================
CREATE TABLE IF NOT EXISTS academic_years (
  id         BIGINT AUTO_INCREMENT PRIMARY KEY,
  name       VARCHAR(20) NOT NULL,
  start_date DATE NOT NULL,
  end_date   DATE NOT NULL,
  is_current TINYINT(1) DEFAULT 0,
  status     ENUM('ACTIVE','INACTIVE','COMPLETED') DEFAULT 'ACTIVE',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  created_by BIGINT,
  updated_by BIGINT,
  is_deleted TINYINT(1) DEFAULT 0,
  deleted_at TIMESTAMP NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================================================
-- TABLE 3: classes
-- =============================================================================
CREATE TABLE IF NOT EXISTS classes (
  id            BIGINT AUTO_INCREMENT PRIMARY KEY,
  name          VARCHAR(50) NOT NULL,
  numeric_value INT,
  description   TEXT,
  created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  created_by    BIGINT,
  updated_by    BIGINT,
  is_deleted    TINYINT(1) DEFAULT 0,
  deleted_at    TIMESTAMP NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================================================
-- TABLE 4: sections
-- =============================================================================
CREATE TABLE IF NOT EXISTS sections (
  id               BIGINT AUTO_INCREMENT PRIMARY KEY,
  class_id         BIGINT NOT NULL,
  name             VARCHAR(10) NOT NULL,
  academic_year_id BIGINT NOT NULL,
  capacity         INT DEFAULT 40,
  class_teacher_id BIGINT,
  created_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  created_by       BIGINT,
  updated_by       BIGINT,
  is_deleted       TINYINT(1) DEFAULT 0,
  deleted_at       TIMESTAMP NULL,
  FOREIGN KEY (class_id) REFERENCES classes(id),
  FOREIGN KEY (academic_year_id) REFERENCES academic_years(id),
  FOREIGN KEY (class_teacher_id) REFERENCES staff(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================================================
-- TABLE 5: subjects
-- =============================================================================
CREATE TABLE IF NOT EXISTS subjects (
  id           BIGINT AUTO_INCREMENT PRIMARY KEY,
  name         VARCHAR(100) NOT NULL,
  code         VARCHAR(20) UNIQUE NOT NULL,
  subject_type ENUM('THEORY','PRACTICAL','BOTH') DEFAULT 'THEORY',
  class_id     BIGINT,
  pass_marks   DECIMAL(5,2),
  max_marks    DECIMAL(5,2),
  is_optional  TINYINT(1) DEFAULT 0,
  created_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  created_by   BIGINT,
  updated_by   BIGINT,
  is_deleted   TINYINT(1) DEFAULT 0,
  deleted_at   TIMESTAMP NULL,
  FOREIGN KEY (class_id) REFERENCES classes(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================================================
-- TABLE 6: staff
-- =============================================================================
CREATE TABLE IF NOT EXISTS staff (
  id               BIGINT AUTO_INCREMENT PRIMARY KEY,
  user_id          BIGINT UNIQUE,
  employee_code    VARCHAR(20) UNIQUE NOT NULL,
  first_name       VARCHAR(50) NOT NULL,
  last_name        VARCHAR(50) NOT NULL,
  gender           ENUM('MALE','FEMALE','OTHER'),
  date_of_birth    DATE,
  date_of_joining  DATE,
  designation      VARCHAR(100),
  department       VARCHAR(100),
  staff_type       ENUM('TEACHING','NON_TEACHING','ADMIN') DEFAULT 'TEACHING',
  qualification    VARCHAR(255),
  experience_years INT DEFAULT 0,
  phone            VARCHAR(15),
  email            VARCHAR(100),
  address          TEXT,
  salary_basic     DECIMAL(10,2),
  blood_group      VARCHAR(5),
  profile_photo    VARCHAR(255),
  aadhar_number    VARCHAR(20),
  pan_number       VARCHAR(20),
  bank_account     VARCHAR(20),
  bank_name        VARCHAR(100),
  ifsc_code        VARCHAR(20),
  is_active        TINYINT(1) DEFAULT 1,
  created_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  created_by       BIGINT,
  updated_by       BIGINT,
  is_deleted       TINYINT(1) DEFAULT 0,
  deleted_at       TIMESTAMP NULL,
  FOREIGN KEY (user_id) REFERENCES users(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================================================
-- TABLE 7: students
-- =============================================================================
CREATE TABLE IF NOT EXISTS students (
  id                BIGINT AUTO_INCREMENT PRIMARY KEY,
  user_id           BIGINT UNIQUE,
  admission_number  VARCHAR(20) UNIQUE NOT NULL,
  roll_number       VARCHAR(20),
  first_name        VARCHAR(50) NOT NULL,
  last_name         VARCHAR(50) NOT NULL,
  gender            ENUM('MALE','FEMALE','OTHER'),
  date_of_birth     DATE,
  blood_group       VARCHAR(5),
  religion          VARCHAR(50),
  caste             VARCHAR(50),
  nationality       VARCHAR(50) DEFAULT 'Indian',
  aadhar_number     VARCHAR(20),
  phone             VARCHAR(15),
  email             VARCHAR(100),
  address           TEXT,
  city              VARCHAR(100),
  state             VARCHAR(100),
  pincode           VARCHAR(10),
  profile_photo     VARCHAR(255),
  father_name       VARCHAR(100),
  father_phone      VARCHAR(15),
  father_email      VARCHAR(100),
  father_occupation VARCHAR(100),
  mother_name       VARCHAR(100),
  mother_phone      VARCHAR(15),
  mother_email      VARCHAR(100),
  mother_occupation VARCHAR(100),
  guardian_name     VARCHAR(100),
  guardian_phone    VARCHAR(15),
  guardian_relation VARCHAR(50),
  admission_date    DATE,
  status            ENUM('ACTIVE','INACTIVE','TRANSFERRED','PASSED_OUT','DROPPED') DEFAULT 'ACTIVE',
  previous_school   VARCHAR(255),
  created_at        TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at        TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  created_by        BIGINT,
  updated_by        BIGINT,
  is_deleted        TINYINT(1) DEFAULT 0,
  deleted_at        TIMESTAMP NULL,
  FOREIGN KEY (user_id) REFERENCES users(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================================================
-- TABLE 8: enrollments
-- =============================================================================
CREATE TABLE IF NOT EXISTS enrollments (
  id               BIGINT AUTO_INCREMENT PRIMARY KEY,
  student_id       BIGINT NOT NULL,
  academic_year_id BIGINT NOT NULL,
  class_id         BIGINT NOT NULL,
  section_id       BIGINT NOT NULL,
  roll_number      VARCHAR(20),
  enrollment_date  DATE,
  status           ENUM('ACTIVE','INACTIVE','TRANSFERRED','COMPLETED') DEFAULT 'ACTIVE',
  created_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  created_by       BIGINT,
  updated_by       BIGINT,
  is_deleted       TINYINT(1) DEFAULT 0,
  deleted_at       TIMESTAMP NULL,
  UNIQUE KEY uq_enrollment (student_id, academic_year_id),
  FOREIGN KEY (student_id) REFERENCES students(id),
  FOREIGN KEY (academic_year_id) REFERENCES academic_years(id),
  FOREIGN KEY (class_id) REFERENCES classes(id),
  FOREIGN KEY (section_id) REFERENCES sections(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================================================
-- TABLE 9: attendance
-- =============================================================================
CREATE TABLE IF NOT EXISTS attendance (
  id               BIGINT AUTO_INCREMENT PRIMARY KEY,
  student_id       BIGINT NOT NULL,
  section_id       BIGINT NOT NULL,
  academic_year_id BIGINT NOT NULL,
  attendance_date  DATE NOT NULL,
  status           ENUM('PRESENT','ABSENT','LATE','HALF_DAY','HOLIDAY','LEAVE') NOT NULL,
  period_number    INT,
  subject_id       BIGINT,
  remarks          VARCHAR(255),
  marked_by        BIGINT,
  created_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  created_by       BIGINT,
  updated_by       BIGINT,
  is_deleted       TINYINT(1) DEFAULT 0,
  deleted_at       TIMESTAMP NULL,
  UNIQUE KEY uq_attendance (student_id, attendance_date, period_number),
  FOREIGN KEY (student_id) REFERENCES students(id),
  FOREIGN KEY (section_id) REFERENCES sections(id),
  FOREIGN KEY (academic_year_id) REFERENCES academic_years(id),
  FOREIGN KEY (subject_id) REFERENCES subjects(id),
  FOREIGN KEY (marked_by) REFERENCES staff(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================================================
-- TABLE 10: exams
-- =============================================================================
CREATE TABLE IF NOT EXISTS exams (
  id               BIGINT AUTO_INCREMENT PRIMARY KEY,
  name             VARCHAR(100) NOT NULL,
  exam_type        ENUM('UNIT_TEST','MID_TERM','HALF_YEARLY','ANNUAL','MOCK','PRACTICAL') NOT NULL,
  academic_year_id BIGINT NOT NULL,
  class_id         BIGINT NOT NULL,
  start_date       DATE,
  end_date         DATE,
  status           ENUM('SCHEDULED','ONGOING','COMPLETED','CANCELLED') DEFAULT 'SCHEDULED',
  description      TEXT,
  created_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  created_by       BIGINT,
  updated_by       BIGINT,
  is_deleted       TINYINT(1) DEFAULT 0,
  deleted_at       TIMESTAMP NULL,
  FOREIGN KEY (academic_year_id) REFERENCES academic_years(id),
  FOREIGN KEY (class_id) REFERENCES classes(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================================================
-- TABLE 11: exam_schedules
-- =============================================================================
CREATE TABLE IF NOT EXISTS exam_schedules (
  id         BIGINT AUTO_INCREMENT PRIMARY KEY,
  exam_id    BIGINT NOT NULL,
  subject_id BIGINT NOT NULL,
  section_id BIGINT NOT NULL,
  exam_date  DATE NOT NULL,
  start_time TIME,
  end_time   TIME,
  max_marks  DECIMAL(5,2) NOT NULL,
  pass_marks DECIMAL(5,2) NOT NULL,
  venue      VARCHAR(100),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  created_by BIGINT,
  updated_by BIGINT,
  is_deleted TINYINT(1) DEFAULT 0,
  deleted_at TIMESTAMP NULL,
  FOREIGN KEY (exam_id) REFERENCES exams(id),
  FOREIGN KEY (subject_id) REFERENCES subjects(id),
  FOREIGN KEY (section_id) REFERENCES sections(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================================================
-- TABLE 12: marks
-- =============================================================================
CREATE TABLE IF NOT EXISTS marks (
  id               BIGINT AUTO_INCREMENT PRIMARY KEY,
  exam_schedule_id BIGINT NOT NULL,
  student_id       BIGINT NOT NULL,
  marks_obtained   DECIMAL(5,2),
  practical_marks  DECIMAL(5,2) DEFAULT 0,
  grade            VARCHAR(5),
  remarks          VARCHAR(255),
  is_absent        TINYINT(1) DEFAULT 0,
  is_exempted      TINYINT(1) DEFAULT 0,
  entered_by       BIGINT,
  created_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  created_by       BIGINT,
  updated_by       BIGINT,
  is_deleted       TINYINT(1) DEFAULT 0,
  deleted_at       TIMESTAMP NULL,
  UNIQUE KEY uq_marks (exam_schedule_id, student_id),
  FOREIGN KEY (exam_schedule_id) REFERENCES exam_schedules(id),
  FOREIGN KEY (student_id) REFERENCES students(id),
  FOREIGN KEY (entered_by) REFERENCES staff(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================================================
-- TABLE 13: fee_structures
-- =============================================================================
CREATE TABLE IF NOT EXISTS fee_structures (
  id               BIGINT AUTO_INCREMENT PRIMARY KEY,
  name             VARCHAR(100) NOT NULL,
  class_id         BIGINT,
  academic_year_id BIGINT NOT NULL,
  fee_type         ENUM('TUITION','TRANSPORT','HOSTEL','LIBRARY','EXAM','SPORTS','MISC','ADMISSION') NOT NULL,
  amount           DECIMAL(10,2) NOT NULL,
  due_date         DATE,
  frequency        ENUM('ONE_TIME','MONTHLY','QUARTERLY','HALF_YEARLY','ANNUALLY') DEFAULT 'MONTHLY',
  late_fee_per_day DECIMAL(8,2) DEFAULT 0,
  description      TEXT,
  created_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  created_by       BIGINT,
  updated_by       BIGINT,
  is_deleted       TINYINT(1) DEFAULT 0,
  deleted_at       TIMESTAMP NULL,
  FOREIGN KEY (class_id) REFERENCES classes(id),
  FOREIGN KEY (academic_year_id) REFERENCES academic_years(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================================================
-- TABLE 14: fee_payments
-- =============================================================================
CREATE TABLE IF NOT EXISTS fee_payments (
  id               BIGINT AUTO_INCREMENT PRIMARY KEY,
  student_id       BIGINT NOT NULL,
  fee_structure_id BIGINT NOT NULL,
  academic_year_id BIGINT NOT NULL,
  amount_paid      DECIMAL(10,2) NOT NULL,
  late_fee_paid    DECIMAL(10,2) DEFAULT 0,
  discount_amount  DECIMAL(10,2) DEFAULT 0,
  payment_date     DATE NOT NULL,
  payment_method   ENUM('CASH','CHEQUE','DD','ONLINE','UPI','NEFT','RTGS') NOT NULL,
  transaction_id   VARCHAR(100),
  receipt_number   VARCHAR(50) UNIQUE,
  month_year       VARCHAR(10),
  remarks          VARCHAR(255),
  collected_by     BIGINT,
  created_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  created_by       BIGINT,
  updated_by       BIGINT,
  is_deleted       TINYINT(1) DEFAULT 0,
  deleted_at       TIMESTAMP NULL,
  FOREIGN KEY (student_id) REFERENCES students(id),
  FOREIGN KEY (fee_structure_id) REFERENCES fee_structures(id),
  FOREIGN KEY (academic_year_id) REFERENCES academic_years(id),
  FOREIGN KEY (collected_by) REFERENCES staff(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================================================
-- TABLE 15: timetable_slots
-- =============================================================================
CREATE TABLE IF NOT EXISTS timetable_slots (
  id          BIGINT AUTO_INCREMENT PRIMARY KEY,
  slot_number INT NOT NULL,
  slot_name   VARCHAR(20),
  start_time  TIME NOT NULL,
  end_time    TIME NOT NULL,
  slot_type   ENUM('PERIOD','BREAK','LUNCH','ASSEMBLY') DEFAULT 'PERIOD',
  day_of_week ENUM('MONDAY','TUESDAY','WEDNESDAY','THURSDAY','FRIDAY','SATURDAY') NOT NULL,
  created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  created_by  BIGINT,
  updated_by  BIGINT,
  is_deleted  TINYINT(1) DEFAULT 0,
  deleted_at  TIMESTAMP NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================================================
-- TABLE 16: timetable_entries
-- =============================================================================
CREATE TABLE IF NOT EXISTS timetable_entries (
  id               BIGINT AUTO_INCREMENT PRIMARY KEY,
  slot_id          BIGINT NOT NULL,
  section_id       BIGINT NOT NULL,
  subject_id       BIGINT NOT NULL,
  staff_id         BIGINT NOT NULL,
  academic_year_id BIGINT NOT NULL,
  room_number      VARCHAR(20),
  created_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  created_by       BIGINT,
  updated_by       BIGINT,
  is_deleted       TINYINT(1) DEFAULT 0,
  deleted_at       TIMESTAMP NULL,
  UNIQUE KEY uq_timetable (slot_id, section_id, academic_year_id),
  FOREIGN KEY (slot_id) REFERENCES timetable_slots(id),
  FOREIGN KEY (section_id) REFERENCES sections(id),
  FOREIGN KEY (subject_id) REFERENCES subjects(id),
  FOREIGN KEY (staff_id) REFERENCES staff(id),
  FOREIGN KEY (academic_year_id) REFERENCES academic_years(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================================================
-- TABLE 17: library_books
-- =============================================================================
CREATE TABLE IF NOT EXISTS library_books (
  id               BIGINT AUTO_INCREMENT PRIMARY KEY,
  isbn             VARCHAR(20) UNIQUE,
  title            VARCHAR(255) NOT NULL,
  author           VARCHAR(255),
  publisher        VARCHAR(255),
  edition          VARCHAR(50),
  category         VARCHAR(100),
  subject          VARCHAR(100),
  total_copies     INT DEFAULT 1,
  available_copies INT DEFAULT 1,
  location         VARCHAR(100),
  price            DECIMAL(8,2),
  purchase_date    DATE,
  created_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  created_by       BIGINT,
  updated_by       BIGINT,
  is_deleted       TINYINT(1) DEFAULT 0,
  deleted_at       TIMESTAMP NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================================================
-- TABLE 18: book_issues
-- =============================================================================
CREATE TABLE IF NOT EXISTS book_issues (
  id            BIGINT AUTO_INCREMENT PRIMARY KEY,
  book_id       BIGINT NOT NULL,
  borrower_type ENUM('STUDENT','STAFF') NOT NULL,
  borrower_id   BIGINT NOT NULL,
  issue_date    DATE NOT NULL,
  due_date      DATE NOT NULL,
  return_date   DATE,
  fine_amount   DECIMAL(8,2) DEFAULT 0,
  fine_paid     TINYINT(1) DEFAULT 0,
  status        ENUM('ISSUED','RETURNED','OVERDUE','LOST') DEFAULT 'ISSUED',
  remarks       VARCHAR(255),
  issued_by     BIGINT,
  created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  created_by    BIGINT,
  updated_by    BIGINT,
  is_deleted    TINYINT(1) DEFAULT 0,
  deleted_at    TIMESTAMP NULL,
  FOREIGN KEY (book_id) REFERENCES library_books(id),
  FOREIGN KEY (issued_by) REFERENCES staff(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================================================
-- TABLE 19: transport_routes
-- =============================================================================
CREATE TABLE IF NOT EXISTS transport_routes (
  id          BIGINT AUTO_INCREMENT PRIMARY KEY,
  route_name  VARCHAR(100) NOT NULL,
  route_code  VARCHAR(20) UNIQUE,
  start_point VARCHAR(255),
  end_point   VARCHAR(255),
  distance_km DECIMAL(8,2),
  stops       JSON,
  monthly_fee DECIMAL(8,2),
  created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  created_by  BIGINT,
  updated_by  BIGINT,
  is_deleted  TINYINT(1) DEFAULT 0,
  deleted_at  TIMESTAMP NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================================================
-- TABLE 20: transport_vehicles
-- =============================================================================
CREATE TABLE IF NOT EXISTS transport_vehicles (
  id               BIGINT AUTO_INCREMENT PRIMARY KEY,
  vehicle_number   VARCHAR(20) UNIQUE NOT NULL,
  vehicle_type     ENUM('BUS','VAN','AUTO') DEFAULT 'BUS',
  capacity         INT,
  route_id         BIGINT,
  driver_name      VARCHAR(100),
  driver_phone     VARCHAR(15),
  driver_license   VARCHAR(50),
  conductor_name   VARCHAR(100),
  conductor_phone  VARCHAR(15),
  insurance_expiry DATE,
  fitness_expiry   DATE,
  created_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  created_by       BIGINT,
  updated_by       BIGINT,
  is_deleted       TINYINT(1) DEFAULT 0,
  deleted_at       TIMESTAMP NULL,
  FOREIGN KEY (route_id) REFERENCES transport_routes(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================================================
-- TABLE 21: student_transport
-- =============================================================================
CREATE TABLE IF NOT EXISTS student_transport (
  id               BIGINT AUTO_INCREMENT PRIMARY KEY,
  student_id       BIGINT NOT NULL,
  route_id         BIGINT NOT NULL,
  vehicle_id       BIGINT,
  pickup_point     VARCHAR(255),
  academic_year_id BIGINT NOT NULL,
  start_date       DATE,
  end_date         DATE,
  status           ENUM('ACTIVE','INACTIVE') DEFAULT 'ACTIVE',
  created_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  created_by       BIGINT,
  updated_by       BIGINT,
  is_deleted       TINYINT(1) DEFAULT 0,
  deleted_at       TIMESTAMP NULL,
  FOREIGN KEY (student_id) REFERENCES students(id),
  FOREIGN KEY (route_id) REFERENCES transport_routes(id),
  FOREIGN KEY (vehicle_id) REFERENCES transport_vehicles(id),
  FOREIGN KEY (academic_year_id) REFERENCES academic_years(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================================================
-- TABLE 22: hostel_rooms
-- =============================================================================
CREATE TABLE IF NOT EXISTS hostel_rooms (
  id          BIGINT AUTO_INCREMENT PRIMARY KEY,
  room_number VARCHAR(20) UNIQUE NOT NULL,
  room_type   ENUM('SINGLE','DOUBLE','TRIPLE','DORMITORY') DEFAULT 'DOUBLE',
  floor       INT,
  block       VARCHAR(50),
  capacity    INT,
  occupied    INT DEFAULT 0,
  monthly_fee DECIMAL(8,2),
  amenities   JSON,
  status      ENUM('AVAILABLE','FULL','MAINTENANCE') DEFAULT 'AVAILABLE',
  created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  created_by  BIGINT,
  updated_by  BIGINT,
  is_deleted  TINYINT(1) DEFAULT 0,
  deleted_at  TIMESTAMP NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================================================
-- TABLE 23: hostel_allotments
-- =============================================================================
CREATE TABLE IF NOT EXISTS hostel_allotments (
  id               BIGINT AUTO_INCREMENT PRIMARY KEY,
  student_id       BIGINT NOT NULL,
  room_id          BIGINT NOT NULL,
  academic_year_id BIGINT NOT NULL,
  allotment_date   DATE,
  vacate_date      DATE,
  status           ENUM('ACTIVE','VACATED') DEFAULT 'ACTIVE',
  remarks          VARCHAR(255),
  created_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  created_by       BIGINT,
  updated_by       BIGINT,
  is_deleted       TINYINT(1) DEFAULT 0,
  deleted_at       TIMESTAMP NULL,
  FOREIGN KEY (student_id) REFERENCES students(id),
  FOREIGN KEY (room_id) REFERENCES hostel_rooms(id),
  FOREIGN KEY (academic_year_id) REFERENCES academic_years(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================================================
-- TABLE 24: admission_enquiries
-- =============================================================================
CREATE TABLE IF NOT EXISTS admission_enquiries (
  id                  BIGINT AUTO_INCREMENT PRIMARY KEY,
  enquiry_number      VARCHAR(20) UNIQUE,
  applicant_name      VARCHAR(100) NOT NULL,
  date_of_birth       DATE,
  gender              ENUM('MALE','FEMALE','OTHER'),
  applying_for_class  BIGINT,
  academic_year_id    BIGINT,
  father_name         VARCHAR(100),
  mother_name         VARCHAR(100),
  phone               VARCHAR(15) NOT NULL,
  email               VARCHAR(100),
  previous_school     VARCHAR(255),
  enquiry_date        DATE DEFAULT NULL,
  status              ENUM('NEW','CONTACTED','FORM_ISSUED','FORM_SUBMITTED','TEST_SCHEDULED','ADMITTED','REJECTED','WAITLISTED') DEFAULT 'NEW',
  source              ENUM('WALK_IN','PHONE','WEBSITE','REFERRAL','SOCIAL_MEDIA') DEFAULT 'WALK_IN',
  assigned_to         BIGINT,
  follow_up_date      DATE,
  remarks             TEXT,
  created_at          TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at          TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  created_by          BIGINT,
  updated_by          BIGINT,
  is_deleted          TINYINT(1) DEFAULT 0,
  deleted_at          TIMESTAMP NULL,
  FOREIGN KEY (applying_for_class) REFERENCES classes(id),
  FOREIGN KEY (academic_year_id) REFERENCES academic_years(id),
  FOREIGN KEY (assigned_to) REFERENCES staff(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================================================
-- TABLE 25: staff_attendance
-- =============================================================================
CREATE TABLE IF NOT EXISTS staff_attendance (
  id              BIGINT AUTO_INCREMENT PRIMARY KEY,
  staff_id        BIGINT NOT NULL,
  attendance_date DATE NOT NULL,
  status          ENUM('PRESENT','ABSENT','HALF_DAY','LATE','ON_LEAVE','HOLIDAY','WORK_FROM_HOME') NOT NULL,
  check_in_time   TIME,
  check_out_time  TIME,
  remarks         VARCHAR(255),
  marked_by       BIGINT,
  created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  created_by      BIGINT,
  updated_by      BIGINT,
  is_deleted      TINYINT(1) DEFAULT 0,
  deleted_at      TIMESTAMP NULL,
  UNIQUE KEY uq_staff_attendance (staff_id, attendance_date),
  FOREIGN KEY (staff_id) REFERENCES staff(id),
  FOREIGN KEY (marked_by) REFERENCES staff(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================================================
-- TABLE 26: leave_applications
-- =============================================================================
CREATE TABLE IF NOT EXISTS leave_applications (
  id            BIGINT AUTO_INCREMENT PRIMARY KEY,
  staff_id      BIGINT NOT NULL,
  leave_type    ENUM('CASUAL','SICK','EARNED','MATERNITY','PATERNITY','UNPAID','COMPENSATORY') NOT NULL,
  from_date     DATE NOT NULL,
  to_date       DATE NOT NULL,
  total_days    INT,
  reason        TEXT,
  status        ENUM('PENDING','APPROVED','REJECTED','CANCELLED') DEFAULT 'PENDING',
  approved_by   BIGINT,
  approved_date DATE,
  remarks       VARCHAR(255),
  created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  created_by    BIGINT,
  updated_by    BIGINT,
  is_deleted    TINYINT(1) DEFAULT 0,
  deleted_at    TIMESTAMP NULL,
  FOREIGN KEY (staff_id) REFERENCES staff(id),
  FOREIGN KEY (approved_by) REFERENCES staff(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================================================
-- TABLE 27: salary_structures
-- =============================================================================
CREATE TABLE IF NOT EXISTS salary_structures (
  id              BIGINT AUTO_INCREMENT PRIMARY KEY,
  staff_id        BIGINT NOT NULL,
  month_year      VARCHAR(10) NOT NULL,
  basic           DECIMAL(10,2),
  hra             DECIMAL(10,2) DEFAULT 0,
  da              DECIMAL(10,2) DEFAULT 0,
  ta              DECIMAL(10,2) DEFAULT 0,
  other_allowance DECIMAL(10,2) DEFAULT 0,
  pf_deduction    DECIMAL(10,2) DEFAULT 0,
  esi_deduction   DECIMAL(10,2) DEFAULT 0,
  tds_deduction   DECIMAL(10,2) DEFAULT 0,
  other_deduction DECIMAL(10,2) DEFAULT 0,
  gross_salary    DECIMAL(10,2),
  net_salary      DECIMAL(10,2),
  payment_date    DATE,
  payment_method  ENUM('BANK_TRANSFER','CASH','CHEQUE') DEFAULT 'BANK_TRANSFER',
  transaction_id  VARCHAR(100),
  status          ENUM('PENDING','PAID','HOLD') DEFAULT 'PENDING',
  created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  created_by      BIGINT,
  updated_by      BIGINT,
  is_deleted      TINYINT(1) DEFAULT 0,
  deleted_at      TIMESTAMP NULL,
  UNIQUE KEY uq_salary (staff_id, month_year),
  FOREIGN KEY (staff_id) REFERENCES staff(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================================================
-- TABLE 28: notices
-- =============================================================================
CREATE TABLE IF NOT EXISTS notices (
  id               BIGINT AUTO_INCREMENT PRIMARY KEY,
  title            VARCHAR(255) NOT NULL,
  content          TEXT NOT NULL,
  notice_type      ENUM('GENERAL','EXAM','FEE','HOLIDAY','EVENT','CIRCULAR','URGENT') DEFAULT 'GENERAL',
  target_audience  ENUM('ALL','STUDENTS','PARENTS','STAFF','CLASS_SPECIFIC') DEFAULT 'ALL',
  class_id         BIGINT,
  publish_date     DATE,
  expiry_date      DATE,
  is_published     TINYINT(1) DEFAULT 0,
  attachment       VARCHAR(255),
  created_by_staff BIGINT,
  created_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  created_by       BIGINT,
  updated_by       BIGINT,
  is_deleted       TINYINT(1) DEFAULT 0,
  deleted_at       TIMESTAMP NULL,
  FOREIGN KEY (class_id) REFERENCES classes(id),
  FOREIGN KEY (created_by_staff) REFERENCES staff(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================================================
-- TABLE 29: notifications
-- =============================================================================
CREATE TABLE IF NOT EXISTS notifications (
  id         BIGINT AUTO_INCREMENT PRIMARY KEY,
  user_id    BIGINT NOT NULL,
  title      VARCHAR(255) NOT NULL,
  message    TEXT,
  type       ENUM('INFO','WARNING','SUCCESS','ERROR','FEE_REMINDER','ATTENDANCE','EXAM','NOTICE') DEFAULT 'INFO',
  is_read    TINYINT(1) DEFAULT 0,
  read_at    TIMESTAMP NULL,
  action_url VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  created_by BIGINT,
  updated_by BIGINT,
  is_deleted TINYINT(1) DEFAULT 0,
  deleted_at TIMESTAMP NULL,
  FOREIGN KEY (user_id) REFERENCES users(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================================================
-- TABLE 30: documents
-- =============================================================================
CREATE TABLE IF NOT EXISTS documents (
  id            BIGINT AUTO_INCREMENT PRIMARY KEY,
  entity_type   ENUM('STUDENT','STAFF','ADMISSION') NOT NULL,
  entity_id     BIGINT NOT NULL,
  document_type ENUM('AADHAR','BIRTH_CERTIFICATE','MARKSHEET','TC','PHOTO','ADDRESS_PROOF','MEDICAL','OTHER') NOT NULL,
  file_name     VARCHAR(255) NOT NULL,
  file_path     VARCHAR(500) NOT NULL,
  file_size     BIGINT,
  mime_type     VARCHAR(100),
  is_verified   TINYINT(1) DEFAULT 0,
  remarks       VARCHAR(255),
  created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  created_by    BIGINT,
  updated_by    BIGINT,
  is_deleted    TINYINT(1) DEFAULT 0,
  deleted_at    TIMESTAMP NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================================================
-- TABLE 31: holidays
-- =============================================================================
CREATE TABLE IF NOT EXISTS holidays (
  id               BIGINT AUTO_INCREMENT PRIMARY KEY,
  name             VARCHAR(100) NOT NULL,
  holiday_date     DATE NOT NULL,
  holiday_type     ENUM('NATIONAL','REGIONAL','SCHOOL','EXAM','OTHER') DEFAULT 'SCHOOL',
  academic_year_id BIGINT,
  description      VARCHAR(255),
  created_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  created_by       BIGINT,
  updated_by       BIGINT,
  is_deleted       TINYINT(1) DEFAULT 0,
  deleted_at       TIMESTAMP NULL,
  FOREIGN KEY (academic_year_id) REFERENCES academic_years(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================================================
-- TABLE 32: audit_logs
-- =============================================================================
CREATE TABLE IF NOT EXISTS audit_logs (
  id          BIGINT AUTO_INCREMENT PRIMARY KEY,
  user_id     BIGINT,
  action      VARCHAR(50) NOT NULL,
  entity_type VARCHAR(100),
  entity_id   BIGINT,
  old_value   JSON,
  new_value   JSON,
  ip_address  VARCHAR(45),
  user_agent  VARCHAR(500),
  created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================================================
-- INDEXES for performance
-- =============================================================================
CREATE INDEX idx_students_status        ON students(status, is_deleted);
CREATE INDEX idx_students_admission_no  ON students(admission_number);
CREATE INDEX idx_enrollments_year_class ON enrollments(academic_year_id, class_id, section_id);
CREATE INDEX idx_attendance_date        ON attendance(attendance_date, section_id);
CREATE INDEX idx_attendance_student     ON attendance(student_id, attendance_date);
CREATE INDEX idx_marks_student          ON marks(student_id);
CREATE INDEX idx_marks_exam_schedule    ON marks(exam_schedule_id);
CREATE INDEX idx_fee_payments_student   ON fee_payments(student_id, academic_year_id);
CREATE INDEX idx_fee_payments_date      ON fee_payments(payment_date);
CREATE INDEX idx_staff_employee_code    ON staff(employee_code);
CREATE INDEX idx_staff_attendance_date  ON staff_attendance(attendance_date, staff_id);
CREATE INDEX idx_notifications_user     ON notifications(user_id, is_read);
CREATE INDEX idx_audit_logs_entity      ON audit_logs(entity_type, entity_id);
CREATE INDEX idx_audit_logs_user        ON audit_logs(user_id, created_at);
CREATE INDEX idx_book_issues_status     ON book_issues(status, due_date);

SET FOREIGN_KEY_CHECKS = 1;
-- Note: default superadmin user is created by DataInitializer on first startup
-- username: superadmin | password: Admin@123
