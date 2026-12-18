CREATE DATABASE IF NOT EXISTS laxmi_footwear
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE laxmi_footwear;

CREATE TABLE IF NOT EXISTS products (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  name VARCHAR(100) NOT NULL,
  category VARCHAR(20) NOT NULL,
  price DECIMAL(10,2) NOT NULL,
  size VARCHAR(50) NOT NULL DEFAULT '',
  stock INT UNSIGNED NOT NULL DEFAULT 0,
  description VARCHAR(1000) NOT NULL DEFAULT '',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  INDEX idx_products_category (category),
  CONSTRAINT chk_products_price CHECK (price > 0),
  CONSTRAINT chk_products_category CHECK (category IN ('men','women','kids','sports','sandals','formal','slippers','shoes'))
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS contact_messages (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  name VARCHAR(100) NOT NULL,
  phone VARCHAR(20) NOT NULL,
  message VARCHAR(2000) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id)
) ENGINE=InnoDB;

-- Starter catalogue; INSERT IGNORE avoids duplicating these records on repeated imports.
INSERT IGNORE INTO products (id, name, category, price, size, stock, description) VALUES
(1,'Classic Leather Derby','men',1899,'UK 6-11',12,'A versatile everyday formal shoe.'),
(2,'Everyday Loafer','men',1499,'UK 6-11',10,'Comfortable slip-on loafer.'),
(3,'Embroidered Juttis','women',1199,'UK 4-8',8,'Traditional embroidered footwear.'),
(4,'Block Heel Sandal','women',1399,'UK 4-8',9,'A smart block heel sandal.'),
(5,'School Shoe Black','kids',899,'UK 10C-5',15,'Durable black school shoe.'),
(6,'Velcro Play Sneaker','kids',799,'UK 10C-5',11,'Easy fasten sneaker for children.'),
(7,'Cushion Run Shoe','sports',2199,'UK 6-12',7,'Cushioned running shoe.'),
(8,'Trail Grip Trainer','sports',2499,'UK 6-12',6,'Trainer with a grippy outsole.'),
(9,'Kolhapuri Chappal','sandals',999,'UK 5-11',13,'Classic Kolhapuri-inspired chappal.'),
(10,'Comfort Slide','sandals',599,'UK 5-11',20,'Lightweight everyday slide.'),
(11,'Oxford Brogue','formal',2299,'UK 6-11',5,'Brogue detailing for formal occasions.'),
(12,'Slip-on Office Shoe','formal',1799,'UK 6-11',8,'Clean office-ready slip-on shoe.');
