CREATE DATABASE  IF NOT EXISTS `sea_breeze_db` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci */ /*!80016 DEFAULT ENCRYPTION='N' */;
USE `sea_breeze_db`;
-- MySQL dump 10.13  Distrib 8.0.44, for macos15 (arm64)
--
-- Host: 127.0.0.1    Database: sea_breeze_db
-- ------------------------------------------------------
-- Server version	8.0.44

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `audit_logs`
--

DROP TABLE IF EXISTS `audit_logs`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `audit_logs` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `user_email` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `action` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `details` text COLLATE utf8mb4_unicode_ci,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `audit_logs`
--

LOCK TABLES `audit_logs` WRITE;
/*!40000 ALTER TABLE `audit_logs` DISABLE KEYS */;
INSERT INTO `audit_logs` VALUES (1,'owner@seabreeze.com','Signed in via 2-step security verification','Sovannarith Chan (Owner) · Mac · Chrome · Phnom Penh · Today — Dec 17, 2026 09:05 AM','2026-12-20 05:08:09','2026-12-20 05:08:09'),(2,'rathana@seabreeze.com','Updated Suite V-101 status to Clean & Ready','Rathana Keo (Front Desk) · Windows · Edge · Kep Front Desk · Today — Dec 17, 2026 08:40 AM','2026-12-20 05:08:09','2026-12-20 05:08:09'),(3,'system@seabreeze.com','Automated daily encrypted backup completed','System Guard (System) · Cloud Server · SG-1 · Today — Dec 17, 2026 08:15 AM','2026-12-20 05:08:09','2026-12-20 05:08:09'),(4,'owner@seabreeze.com','Updated Front-Desk Payment Recording permission','Sovannarith Chan (Owner) · Mac · Chrome · Phnom Penh · Yesterday — Dec 16, 2026 06:20 PM','2026-12-20 05:08:09','2026-12-20 05:08:09');
/*!40000 ALTER TABLE `audit_logs` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `cache`
--

DROP TABLE IF EXISTS `cache`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `cache` (
  `key` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `value` mediumtext COLLATE utf8mb4_unicode_ci NOT NULL,
  `expiration` bigint NOT NULL,
  PRIMARY KEY (`key`),
  KEY `cache_expiration_index` (`expiration`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `cache`
--

LOCK TABLES `cache` WRITE;
/*!40000 ALTER TABLE `cache` DISABLE KEYS */;
/*!40000 ALTER TABLE `cache` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `cache_locks`
--

DROP TABLE IF EXISTS `cache_locks`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `cache_locks` (
  `key` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `owner` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `expiration` bigint NOT NULL,
  PRIMARY KEY (`key`),
  KEY `cache_locks_expiration_index` (`expiration`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `cache_locks`
--

LOCK TABLES `cache_locks` WRITE;
/*!40000 ALTER TABLE `cache_locks` DISABLE KEYS */;
/*!40000 ALTER TABLE `cache_locks` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `expenses`
--

DROP TABLE IF EXISTS `expenses`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `expenses` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `expense_date` date NOT NULL,
  `title` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `category` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `vendor` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `amount` decimal(10,2) NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `expenses`
--

LOCK TABLES `expenses` WRITE;
/*!40000 ALTER TABLE `expenses` DISABLE KEYS */;
INSERT INTO `expenses` VALUES (1,'2026-12-15','Fresh Kep Crab & Seafood Supply','Dining Supplies','Kep Bay Fisheries',860.00,'2026-12-19 21:32:28','2026-12-19 21:32:28'),(2,'2026-12-12','Pool Filtration & Salt Service','Maintenance','Coastal AquaTech',640.00,'2026-12-19 21:32:28','2026-12-19 21:32:28'),(3,'2026-12-10','Electricity & Solar Grid','Utilities','EDC Kep',940.00,'2026-12-19 21:32:28','2026-12-19 21:32:28');
/*!40000 ALTER TABLE `expenses` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `failed_jobs`
--

DROP TABLE IF EXISTS `failed_jobs`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `failed_jobs` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `uuid` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `connection` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `queue` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `payload` longtext COLLATE utf8mb4_unicode_ci NOT NULL,
  `exception` longtext COLLATE utf8mb4_unicode_ci NOT NULL,
  `failed_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `failed_jobs_uuid_unique` (`uuid`),
  KEY `failed_jobs_connection_queue_failed_at_index` (`connection`,`queue`,`failed_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `failed_jobs`
--

LOCK TABLES `failed_jobs` WRITE;
/*!40000 ALTER TABLE `failed_jobs` DISABLE KEYS */;
/*!40000 ALTER TABLE `failed_jobs` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `guest_requests`
--

DROP TABLE IF EXISTS `guest_requests`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `guest_requests` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `request_code` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `room_code` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `guest_name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `department` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `priority` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'Normal',
  `message` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `assigned_to` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `status` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'Open',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `guest_requests_request_code_unique` (`request_code`)
) ENGINE=InnoDB AUTO_INCREMENT=11 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `guest_requests`
--

LOCK TABLES `guest_requests` WRITE;
/*!40000 ALTER TABLE `guest_requests` DISABLE KEYS */;
INSERT INTO `guest_requests` VALUES (1,'REQ-1','V-102','Claire Moreau','Housekeeping','Urgent','Extra hypoallergenic pillows & fresh pool towels','Bopha N.','Open','2026-12-19 21:32:28','2026-12-20 05:05:00'),(2,'REQ-2','V-101','Sophea Sok','Front Desk','High','Confirm airport SUV pickup time for Dec 16','Rathana K.','In Progress','2026-12-19 21:32:28','2026-12-20 05:05:00'),(3,'REQ-3','S-201','David Chen','F&B','Normal','Chilled coconut water & Kampot fruit basket','Vichea M.','Open','2026-12-19 21:32:28','2026-12-20 05:05:00');
/*!40000 ALTER TABLE `guest_requests` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `inventory`
--

DROP TABLE IF EXISTS `inventory`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `inventory` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `code` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `item_name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `category` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `quantity` int NOT NULL DEFAULT '0',
  `threshold` int NOT NULL DEFAULT '10',
  `unit` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'pcs',
  `status` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'In Stock',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `inventory`
--

LOCK TABLES `inventory` WRITE;
/*!40000 ALTER TABLE `inventory` DISABLE KEYS */;
INSERT INTO `inventory` VALUES (1,NULL,'Organic Cotton Bath Towels','Housekeeping',48,10,'pcs','In Stock','2026-12-20 05:08:59','2026-12-20 05:08:59'),(2,NULL,'Wild Lemongrass Massage Oil','Spa',9,10,'bottles','Low Stock','2026-12-20 05:08:59','2026-12-20 05:08:59'),(3,NULL,'Sparkling Mineral Water','Minibar',34,10,'boxes','In Stock','2026-12-20 05:08:59','2026-12-20 05:08:59'),(4,NULL,'Egyptian Cotton King Duvet Sets','Housekeeping',14,10,'sets','Low Stock','2026-12-20 05:08:59','2026-12-20 05:08:59');
/*!40000 ALTER TABLE `inventory` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `job_batches`
--

DROP TABLE IF EXISTS `job_batches`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `job_batches` (
  `id` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `total_jobs` int NOT NULL,
  `pending_jobs` int NOT NULL,
  `failed_jobs` int NOT NULL,
  `failed_job_ids` longtext COLLATE utf8mb4_unicode_ci NOT NULL,
  `options` mediumtext COLLATE utf8mb4_unicode_ci,
  `cancelled_at` int DEFAULT NULL,
  `created_at` int NOT NULL,
  `finished_at` int DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `job_batches`
--

LOCK TABLES `job_batches` WRITE;
/*!40000 ALTER TABLE `job_batches` DISABLE KEYS */;
/*!40000 ALTER TABLE `job_batches` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `jobs`
--

DROP TABLE IF EXISTS `jobs`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `jobs` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `queue` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `payload` longtext COLLATE utf8mb4_unicode_ci NOT NULL,
  `attempts` smallint unsigned NOT NULL,
  `reserved_at` int unsigned DEFAULT NULL,
  `available_at` int unsigned NOT NULL,
  `created_at` int unsigned NOT NULL,
  PRIMARY KEY (`id`),
  KEY `jobs_queue_index` (`queue`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `jobs`
--

LOCK TABLES `jobs` WRITE;
/*!40000 ALTER TABLE `jobs` DISABLE KEYS */;
/*!40000 ALTER TABLE `jobs` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `migrations`
--

DROP TABLE IF EXISTS `migrations`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `migrations` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `migration` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `batch` int NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `migrations`
--

LOCK TABLES `migrations` WRITE;
/*!40000 ALTER TABLE `migrations` DISABLE KEYS */;
INSERT INTO `migrations` VALUES (1,'0001_01_01_000000_create_users_table',1),(2,'0001_01_01_000001_create_cache_table',1),(3,'0001_01_01_000002_create_jobs_table',1),(4,'2026_12_19_151750_create_personal_access_tokens_table',1),(5,'2026_12_19_153419_create_resort_tables',1),(6,'2026_12_20_043950_add_details_to_rooms_table',2);
/*!40000 ALTER TABLE `migrations` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `password_reset_tokens`
--

DROP TABLE IF EXISTS `password_reset_tokens`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `password_reset_tokens` (
  `email` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `token` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `password_reset_tokens`
--

LOCK TABLES `password_reset_tokens` WRITE;
/*!40000 ALTER TABLE `password_reset_tokens` DISABLE KEYS */;
/*!40000 ALTER TABLE `password_reset_tokens` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `personal_access_tokens`
--

DROP TABLE IF EXISTS `personal_access_tokens`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `personal_access_tokens` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `tokenable_type` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `tokenable_id` bigint unsigned NOT NULL,
  `name` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `token` varchar(64) COLLATE utf8mb4_unicode_ci NOT NULL,
  `abilities` text COLLATE utf8mb4_unicode_ci,
  `last_used_at` timestamp NULL DEFAULT NULL,
  `expires_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `personal_access_tokens_token_unique` (`token`),
  KEY `personal_access_tokens_tokenable_type_tokenable_id_index` (`tokenable_type`,`tokenable_id`),
  KEY `personal_access_tokens_expires_at_index` (`expires_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `personal_access_tokens`
--

LOCK TABLES `personal_access_tokens` WRITE;
/*!40000 ALTER TABLE `personal_access_tokens` DISABLE KEYS */;
/*!40000 ALTER TABLE `personal_access_tokens` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `reservations`
--

DROP TABLE IF EXISTS `reservations`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `reservations` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `booking_code` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `room_id` bigint unsigned NOT NULL,
  `guest_name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `guest_email` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `guest_phone` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `check_in` date NOT NULL,
  `check_out` date NOT NULL,
  `nights` int unsigned NOT NULL DEFAULT '1',
  `guests` int NOT NULL DEFAULT '2',
  `services` json DEFAULT NULL,
  `total_amount` decimal(10,2) NOT NULL,
  `status` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'Confirmed',
  `payment_status` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'Paid',
  `payment_method` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `reservations_booking_code_unique` (`booking_code`),
  KEY `reservations_room_id_foreign` (`room_id`),
  CONSTRAINT `reservations_room_id_foreign` FOREIGN KEY (`room_id`) REFERENCES `rooms` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=10 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `reservations`
--

LOCK TABLES `reservations` WRITE;
/*!40000 ALTER TABLE `reservations` DISABLE KEYS */;
INSERT INTO `reservations` VALUES (1,'SBR-2026-1042',1,'Sophea Sok','sophea@example.com',NULL,'2026-12-13','2026-12-16',1,2,NULL,1177.00,'Confirmed','Paid',NULL,'2026-12-20 04:59:19','2026-12-20 05:03:46'),(2,'SBR-2026-1043',2,'Claire Moreau','claire@example.com',NULL,'2026-12-12','2026-12-16',1,3,NULL,1545.50,'Checked-In','Paid',NULL,'2026-12-20 04:59:19','2026-12-20 05:03:46'),(3,'SBR-2026-1044',3,'David Chen','david@example.com',NULL,'2026-12-15','2026-12-17',1,2,NULL,484.00,'Confirmed','Pending',NULL,'2026-12-20 04:59:19','2026-12-20 05:03:46'),(4,'SBR-2026-1045',9,'Vannak Pich','vannak@example.com',NULL,'2026-12-10','2026-12-13',1,2,NULL,572.00,'Checked-Out','Paid',NULL,'2026-12-20 04:59:19','2026-12-20 05:03:46');
/*!40000 ALTER TABLE `reservations` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `reviews`
--

DROP TABLE IF EXISTS `reviews`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `reviews` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `code` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL,
  `initials` varchar(10) COLLATE utf8mb4_unicode_ci NOT NULL,
  `quote` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `author` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `country` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `suite` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `rating` tinyint unsigned NOT NULL DEFAULT '5',
  `review_date` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `categories` json DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `code` (`code`)
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `reviews`
--

LOCK TABLES `reviews` WRITE;
/*!40000 ALTER TABLE `reviews` DISABLE KEYS */;
INSERT INTO `reviews` VALUES (1,'REV-1','CM','Waking up to the Gulf breeze on our limestone terrace was unforgettable. The butler team remembered our morning coffee ritual without ever being intrusive.','Claire Moreau','Paris, France','Coastal Cliff Pool Villa',5,'Dec 2026','[\"VIP Villas\", \"Dining & Spa\"]','2026-12-23 01:19:14','2026-12-23 01:19:14'),(2,'REV-2','SS','Calm architecture, extraordinary Kep blue crab tasting by lantern light, and effortless QR check-in right from the private beach deck.','Sophea Sok','Phnom Penh, Cambodia','Oceanfront Horizon Villa',5,'Dec 2026','[\"VIP Villas\", \"Dining & Spa\"]','2026-12-23 01:19:14','2026-12-23 01:19:14'),(3,'REV-3','KT','The sunken reading lounge and frangipani courtyard felt like a private architectural museum. Quietest sleep we have had all year.','Kenji Takahashi','Tokyo, Japan','Limestone Garden Suite',5,'Nov 2026','[\"Signature Suites\"]','2026-12-23 01:19:14','2026-12-23 01:19:14'),(4,'REV-4','EV','We chartered the resort yacht to Koh Tonsay in the morning and returned for a basalt stone massage overlooking the sunset tide. Pure five-star serenity.','Elena & Marcus Vance','Zurich, Switzerland','Sea Breeze Terrace Suite',5,'Nov 2026','[\"Signature Suites\", \"Dining & Spa\"]','2026-12-23 01:19:14','2026-12-23 01:19:14'),(5,'REV-5','DC','The culinary team elevated local Kampot peppercorn and fresh bay seafood to Michelin-level finesse. Worth the journey for the dining alone.','David Chen','Singapore','Botanical Courtyard Suite',5,'Nov 2026','[\"Signature Suites\", \"Dining & Spa\"]','2026-12-23 01:19:14','2026-12-23 01:19:14'),(6,'REV-6','VP','Spotless modern coastal finishes, warm oak accents, and genuine Khmer hospitality from arrival SUV pickup to departure.','Vannak Pich','Siem Reap, Cambodia','Coastal Deluxe King',5,'Oct 2026','[\"VIP Villas\", \"Signature Suites\"]','2026-12-23 01:19:14','2026-12-23 01:19:14');
/*!40000 ALTER TABLE `reviews` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `rooms`
--

DROP TABLE IF EXISTS `rooms`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `rooms` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `code` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `category` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'Villa',
  `tier` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `badge` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `price_per_night` decimal(10,2) NOT NULL,
  `rating` decimal(3,2) NOT NULL DEFAULT '0.00',
  `view` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `capacity` int NOT NULL DEFAULT '2',
  `beds` tinyint unsigned NOT NULL DEFAULT '1',
  `bed` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `size` int unsigned NOT NULL DEFAULT '0',
  `status` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'Available',
  `description` text COLLATE utf8mb4_unicode_ci,
  `amenities` json DEFAULT NULL,
  `gallery` json DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `rooms_code_unique` (`code`)
) ENGINE=InnoDB AUTO_INCREMENT=28 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `rooms`
--

LOCK TABLES `rooms` WRITE;
/*!40000 ALTER TABLE `rooms` DISABLE KEYS */;
INSERT INTO `rooms` VALUES (1,'V-101','Oceanfront Horizon Villa','Villa','vip','VIP Collection',320.00,5.00,'Panoramic Gulf View',2,1,'1 Super King Bed',84,'Clean','Perched directly above the limestone shoreline with floor-to-ceiling teak glass and a private salt-plunge terrace.','[\"Private Plunge Pool\", \"Oceanfront Deck\", \"Outdoor Rain Shower\", \"Butler Service\", \"Espresso Bar\", \"High-Speed Wi-Fi\"]','[{\"url\": \"https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1200&q=80\", \"label\": \"Oceanfront Suite\"}, {\"url\": \"https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1200&q=80\", \"label\": \"Master Bedroom\"}, {\"url\": \"https://images.unsplash.com/photo-1584132967334-10e028bd69f7?auto=format&fit=crop&w=1200&q=80\", \"label\": \"Private Terrace\"}]','2026-12-19 21:32:28','2026-12-20 04:49:52'),(2,'V-102','Coastal Cliff Pool Villa','Villa','vip','VIP Collection',380.00,5.00,'Western Sunset Cliff',4,2,'2 King Beds',108,'Occupied','Elevated along the western headland for golden-hour sunsets, featuring an infinity plunge pool and shaded dining loggia.','[\"Infinity Plunge Pool\", \"Sunset Dining Loggia\", \"Soaking Stone Tub\", \"Private Wine Fridge\", \"Sound System\", \"Complimentary Transfers\"]','[{\"url\": \"https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=1200&q=80\", \"label\": \"Infinity Pool Villa\"}, {\"url\": \"https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=1200&q=80\", \"label\": \"King Suite\"}, {\"url\": \"https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=1200&q=80\", \"label\": \"Sunset Deck\"}]','2026-12-19 21:32:28','2026-12-20 04:49:52'),(3,'S-201','Limestone Garden Suite','Suite','suite','Signature Suite',220.00,4.90,'Botanical Courtyard',2,1,'1 King Bed',62,'Clean','Framed by native frangipani trees and carved local stone, offering a sunken reading lounge and private veranda.','[\"Private Garden Veranda\", \"Sunken Reading Lounge\", \"Deep Soaking Tub\", \"Artisan Tea Set\", \"Climate Control\", \"High-Speed Wi-Fi\"]','[{\"url\": \"https://images.unsplash.com/photo-1602002418082-a4443e081dd1?auto=format&fit=crop&w=1200&q=80\", \"label\": \"Coastal Residence\"}, {\"url\": \"https://images.unsplash.com/photo-1591088398332-8a7791972843?auto=format&fit=crop&w=1200&q=80\", \"label\": \"Living Lounge\"}, {\"url\": \"https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80\", \"label\": \"Resort View\"}]','2026-12-19 21:32:28','2026-12-20 04:49:52'),(4,'V-103','Presidential Sunset Residence','Villa','vip','VIP Collection',520.00,5.00,'270° Ocean & Island View',6,3,'3 King Bedrooms',156,'Clean','Our flagship three-bedroom coastal residence with a 12-meter private infinity pool, dedicated butler pantry, and private beach steps.','[\"12m Infinity Pool\", \"Private Beach Steps\", \"Dedicated Butler\", \"Full Chef Kitchen\", \"3 En-Suite Baths\", \"Sunset Pavilion\"]','[{\"url\": \"https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=1200&q=80\", \"label\": \"Lagoon Villa\"}, {\"url\": \"https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=1200&q=80\", \"label\": \"Interior Lounge\"}, {\"url\": \"https://images.unsplash.com/photo-1571003123894-1f0594d2b5d9?auto=format&fit=crop&w=1200&q=80\", \"label\": \"Poolside Deck\"}]','2026-12-20 04:49:52','2026-12-20 04:49:52'),(5,'V-104','Sanctuary Lagoon Villa','Villa','vip','VIP Collection',440.00,5.00,'Private Tidal Lagoon',4,2,'1 King + 1 Queen Bed',112,'Maintenance','Secluded over-water deck framed by tropical palms with direct kayak access and tranquil architectural reflection ponds.','[\"Private Lagoon Deck\", \"Double Rain Shower\", \"Sunken Lounge\", \"Kayak Access\", \"Organic Bath Rituals\", \"Espresso Bar\"]','[{\"url\": \"https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=1200&q=80\", \"label\": \"Signature Suite\"}, {\"url\": \"https://images.unsplash.com/photo-1595576508898-0ad5c879a061?auto=format&fit=crop&w=1200&q=80\", \"label\": \"Teak Bedroom\"}, {\"url\": \"https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1200&q=80\", \"label\": \"Bay Balcony\"}]','2026-12-20 04:49:52','2026-12-20 04:49:52'),(6,'S-202','Sea Breeze Terrace Suite','Suite','suite','Signature Suite',250.00,4.90,'Elevated Sea View',4,2,'2 Queen Beds',74,'Clean','Expansive teak wrap-around balcony designed to catch the afternoon sea breeze with bespoke woven textiles.','[\"Wrap-Around Sea Terrace\", \"Dual Vanity Bath\", \"Lounging Daybed\", \"Curated Minibar\", \"Bluetooth Audio\", \"High-Speed Wi-Fi\"]','[{\"url\": \"https://images.unsplash.com/photo-1566665797739-1674de7a421a?auto=format&fit=crop&w=1200&q=80\", \"label\": \"Deluxe Coastal Room\"}, {\"url\": \"https://images.unsplash.com/photo-1590490359683-658d3d23f972?auto=format&fit=crop&w=1200&q=80\", \"label\": \"Oak Interior\"}, {\"url\": \"https://images.unsplash.com/photo-1584132915807-fd1f5fbc078f?auto=format&fit=crop&w=1200&q=80\", \"label\": \"Garden Patio\"}]','2026-12-20 04:49:52','2026-12-20 04:49:52'),(7,'S-203','Panoramic Family Suite','Suite','suite','Signature Suite',295.00,4.90,'Bay & Horizon View',6,3,'1 King + 2 Twin Beds',96,'Dirty','Thoughtfully proportioned family sanctuary with interconnecting bedrooms, dining table, and panoramic ocean windows.','[\"Interconnecting Rooms\", \"Family Dining Area\", \"Ocean Balcony\", \"Two Bathrooms\", \"Smart TV\", \"Kids Welcome Kit\"]','[{\"url\": \"https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&w=1200&q=80\", \"label\": \"Panoramic Suite\"}, {\"url\": \"https://images.unsplash.com/photo-1578683010236-d716f9a3f461?auto=format&fit=crop&w=1200&q=80\", \"label\": \"Master Suite\"}, {\"url\": \"https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=1200&q=80\", \"label\": \"Ocean Horizon\"}]','2026-12-20 04:49:52','2026-12-20 04:49:52'),(8,'S-204','Botanical Courtyard Suite','Suite','suite','Signature Suite',235.00,4.90,'Lotus Pond & Palms',2,1,'1 King Bed',64,'Clean','Quiet ground-level retreat opening onto private lotus ponds with natural cedar louvers and hand-glazed ceramics.','[\"Private Lotus Patio\", \"Outdoor Daybed\", \"Rain Shower\", \"Yoga Mats\", \"Organic Linens\", \"High-Speed Wi-Fi\"]','[{\"url\": \"https://images.unsplash.com/photo-1578683010236-d716f9a3f461?auto=format&fit=crop&w=1200&q=80\", \"label\": \"Sanctuary Pavilion\"}, {\"url\": \"https://images.unsplash.com/photo-1596394516093-501ba68a0ba6?auto=format&fit=crop&w=1200&q=80\", \"label\": \"Private Veranda\"}, {\"url\": \"https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=1200&q=80\", \"label\": \"Sunset Pool\"}]','2026-12-20 04:49:52','2026-12-20 04:49:52'),(9,'D-301','Coastal Deluxe King','Deluxe','best','Best Price',165.00,4.90,'Partial Ocean & Palm',2,1,'1 King Bed',46,'Clean','Sun-filled modern coastal room with warm oak finishes, private Juliet balcony, and direct walkway to the infinity pool.','[\"Juliet Balcony\", \"Walk-In Rain Shower\", \"Work Desk\", \"Espresso Machine\", \"In-Room Safe\", \"High-Speed Wi-Fi\"]','[{\"url\": \"https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1200&q=80\", \"label\": \"Oceanfront Suite\"}, {\"url\": \"https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1200&q=80\", \"label\": \"Master Bedroom\"}, {\"url\": \"https://images.unsplash.com/photo-1584132967334-10e028bd69f7?auto=format&fit=crop&w=1200&q=80\", \"label\": \"Private Terrace\"}]','2026-12-20 04:49:52','2026-12-20 04:49:52'),(10,'D-302','Coastal Deluxe Twin','Deluxe','best','Best Price',175.00,4.90,'Coastal Promenade',4,2,'2 Queen Twin Beds',52,'Clean','Bathed in soft morning light with bespoke rattan accents, acoustic insulation, and two plush queen beds.','[\"Two Queen Beds\", \"Garden Balcony\", \"Rain Shower\", \"Tea & Coffee Station\", \"Smart TV\", \"High-Speed Wi-Fi\"]','[{\"url\": \"https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=1200&q=80\", \"label\": \"Infinity Pool Villa\"}, {\"url\": \"https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=1200&q=80\", \"label\": \"King Suite\"}, {\"url\": \"https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=1200&q=80\", \"label\": \"Sunset Deck\"}]','2026-12-20 04:49:52','2026-12-20 04:49:52'),(11,'D-303','Garden Breeze Deluxe','Deluxe','best','Best Price',145.00,4.90,'Tropical Orchard',2,1,'1 King Bed',42,'Clean','Our best-value coastal escape surrounded by fragrant mango and frangipani groves, steps from the wellness pavilion.','[\"Orchard Terrace\", \"Natural Stone Bath\", \"Organic Toiletries\", \"Climate Control\", \"In-Room Safe\", \"High-Speed Wi-Fi\"]','[{\"url\": \"https://images.unsplash.com/photo-1602002418082-a4443e081dd1?auto=format&fit=crop&w=1200&q=80\", \"label\": \"Coastal Residence\"}, {\"url\": \"https://images.unsplash.com/photo-1591088398332-8a7791972843?auto=format&fit=crop&w=1200&q=80\", \"label\": \"Living Lounge\"}, {\"url\": \"https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80\", \"label\": \"Resort View\"}]','2026-12-20 04:49:52','2026-12-20 04:49:52'),(12,'D-304','Coral View Trio Room','Deluxe','best','Best Price',195.00,4.90,'Coral Bay & Pool',6,3,'3 Single / Queen Beds',60,'Clean','Smart, airy coastal room designed for friends or families traveling together with generous lounge seating.','[\"Three Comfortable Beds\", \"Poolside Access\", \"Dual Sink Bath\", \"Mini Fridge\", \"High-Speed Wi-Fi\", \"Daily Housekeeping\"]','[{\"url\": \"https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=1200&q=80\", \"label\": \"Lagoon Villa\"}, {\"url\": \"https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=1200&q=80\", \"label\": \"Interior Lounge\"}, {\"url\": \"https://images.unsplash.com/photo-1571003123894-1f0594d2b5d9?auto=format&fit=crop&w=1200&q=80\", \"label\": \"Poolside Deck\"}]','2026-12-20 04:49:52','2026-12-20 04:49:52'),(16,'V-105','Kep Limestone Ridge Villa','Villa','vip','VIP Collection',410.00,4.97,'Phu Quoc & Palm View',4,2,'2 King Beds',132,'Available','Elevated above tropical palms with an outdoor rain shower, private lap pool, and sweeping views toward Phu Quoc.','[\"Private Plunge Pool\", \"Oceanfront Deck\", \"Outdoor Rain Shower\", \"Butler Service\", \"Espresso Bar\", \"High-Speed Wi-Fi\"]','[{\"url\": \"https://images.unsplash.com/photo-1578683010236-d716f9a3f461?auto=format&fit=crop&w=1200&q=80\", \"label\": \"Sanctuary Pavilion\"}, {\"url\": \"https://images.unsplash.com/photo-1596394516093-501ba68a0ba6?auto=format&fit=crop&w=1200&q=80\", \"label\": \"Private Veranda\"}, {\"url\": \"https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=1200&q=80\", \"label\": \"Sunset Pool\"}]','2026-12-20 06:04:04','2026-12-20 06:04:04'),(17,'V-106','Golden Horizon Cliff Residence','Villa','vip','VIP Collection',465.00,4.99,'Headland Horizon View',2,1,'1 Super King Bed',104,'Available','Intimate one-bedroom headland residence with a cantilevered infinity pool, private wine cellar, and butler deck.','[\"Private Plunge Pool\", \"Oceanfront Deck\", \"Outdoor Rain Shower\", \"Butler Service\", \"Espresso Bar\", \"High-Speed Wi-Fi\"]','[{\"url\": \"https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1200&q=80\", \"label\": \"Oceanfront Suite\"}, {\"url\": \"https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1200&q=80\", \"label\": \"Master Bedroom\"}, {\"url\": \"https://images.unsplash.com/photo-1584132967334-10e028bd69f7?auto=format&fit=crop&w=1200&q=80\", \"label\": \"Private Terrace\"}]','2026-12-20 06:04:04','2026-12-20 06:04:04'),(18,'V-107','Royal Sanctuary 3-Bed Estate','Villa','vip','VIP Collection',640.00,4.98,'Private Beachfront',6,3,'3 King Bedrooms',215,'Available','Expansive coastal estate with three en-suite bedrooms, sunken courtyard lounge, and private beachfront cabana.','[\"Private Plunge Pool\", \"Oceanfront Deck\", \"Outdoor Rain Shower\", \"Butler Service\", \"Espresso Bar\", \"High-Speed Wi-Fi\"]','[{\"url\": \"https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=1200&q=80\", \"label\": \"Infinity Pool Villa\"}, {\"url\": \"https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=1200&q=80\", \"label\": \"King Suite\"}, {\"url\": \"https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=1200&q=80\", \"label\": \"Sunset Deck\"}]','2026-12-20 06:04:04','2026-12-20 06:04:04'),(19,'V-108','Tidepool Overwater Pavilion','Villa','vip','VIP Collection',395.00,4.96,'Emerald Bay View',2,1,'1 King Bed',98,'Available','Direct ladder access into calm emerald water, teak sun deck, and outdoor soaking tub overlooking the bay.','[\"Private Plunge Pool\", \"Oceanfront Deck\", \"Outdoor Rain Shower\", \"Butler Service\", \"Espresso Bar\", \"High-Speed Wi-Fi\"]','[{\"url\": \"https://images.unsplash.com/photo-1602002418082-a4443e081dd1?auto=format&fit=crop&w=1200&q=80\", \"label\": \"Coastal Residence\"}, {\"url\": \"https://images.unsplash.com/photo-1591088398332-8a7791972843?auto=format&fit=crop&w=1200&q=80\", \"label\": \"Living Lounge\"}, {\"url\": \"https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80\", \"label\": \"Resort View\"}]','2026-12-20 06:04:04','2026-12-20 06:04:04'),(20,'S-205','Coral Breeze Corner Suite','Suite','suite','Signature Suite',265.00,4.94,'Morning Sea Breeze',3,1,'1 King Bed',76,'Available','Wrap-around teak balcony catching morning sea breezes, soaking tub, and curated Khmer artisanal minibar.','[\"Private Sea Terrace\", \"Dual Vanity Bath\", \"Lounging Daybed\", \"Curated Minibar\", \"Climate Control\", \"High-Speed Wi-Fi\"]','[{\"url\": \"https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=1200&q=80\", \"label\": \"Lagoon Villa\"}, {\"url\": \"https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=1200&q=80\", \"label\": \"Interior Lounge\"}, {\"url\": \"https://images.unsplash.com/photo-1571003123894-1f0594d2b5d9?auto=format&fit=crop&w=1200&q=80\", \"label\": \"Poolside Deck\"}]','2026-12-20 06:04:04','2026-12-20 06:04:04'),(21,'S-206','Sunset Veranda 2-Bed Suite','Suite','suite','Signature Suite',335.00,4.95,'Ocean Reflection View',4,2,'2 King Beds',118,'Available','Dual-aspect coastal suite with generous dining terrace, artisan ceramics, and calming ocean reflections.','[\"Private Sea Terrace\", \"Dual Vanity Bath\", \"Lounging Daybed\", \"Curated Minibar\", \"Climate Control\", \"High-Speed Wi-Fi\"]','[{\"url\": \"https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=1200&q=80\", \"label\": \"Signature Suite\"}, {\"url\": \"https://images.unsplash.com/photo-1595576508898-0ad5c879a061?auto=format&fit=crop&w=1200&q=80\", \"label\": \"Teak Bedroom\"}, {\"url\": \"https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1200&q=80\", \"label\": \"Bay Balcony\"}]','2026-12-20 06:04:04','2026-12-20 06:04:04'),(22,'S-207','Kep Heritage Penthouse Suite','Suite','suite','Signature Suite',480.00,4.93,'Panoramic Rooftop',6,3,'3 King Bedrooms',165,'Available','Top-floor architectural suite offering three bedrooms, panoramic roof lounge, and bespoke concierge service.','[\"Private Sea Terrace\", \"Dual Vanity Bath\", \"Lounging Daybed\", \"Curated Minibar\", \"Climate Control\", \"High-Speed Wi-Fi\"]','[{\"url\": \"https://images.unsplash.com/photo-1566665797739-1674de7a421a?auto=format&fit=crop&w=1200&q=80\", \"label\": \"Deluxe Coastal Room\"}, {\"url\": \"https://images.unsplash.com/photo-1590490359683-658d3d23f972?auto=format&fit=crop&w=1200&q=80\", \"label\": \"Oak Interior\"}, {\"url\": \"https://images.unsplash.com/photo-1584132915807-fd1f5fbc078f?auto=format&fit=crop&w=1200&q=80\", \"label\": \"Garden Patio\"}]','2026-12-20 06:04:04','2026-12-20 06:04:04'),(23,'S-208','Palm Lagoon Junior Suite','Suite','suite','Signature Suite',240.00,4.91,'Reflection Pool View',2,1,'1 King Bed',68,'Available','Warm limestone walls, handwoven textiles, and a private daybed overlooking the resort reflection pools.','[\"Private Sea Terrace\", \"Dual Vanity Bath\", \"Lounging Daybed\", \"Curated Minibar\", \"Climate Control\", \"High-Speed Wi-Fi\"]','[{\"url\": \"https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&w=1200&q=80\", \"label\": \"Panoramic Suite\"}, {\"url\": \"https://images.unsplash.com/photo-1578683010236-d716f9a3f461?auto=format&fit=crop&w=1200&q=80\", \"label\": \"Master Suite\"}, {\"url\": \"https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=1200&q=80\", \"label\": \"Ocean Horizon\"}]','2026-12-20 06:04:04','2026-12-20 06:04:04'),(24,'D-305','Garden Courtyard Deluxe','Deluxe','best','Best Price',165.00,4.88,'Frangipani Garden',2,1,'1 King Bed',54,'Available','Quiet ground-floor sanctuary framed by frangipani trees, steps from the lap pool and morning espresso bar.','[\"Garden Patio\", \"Walk-In Rain Shower\", \"Tea & Coffee Station\", \"In-Room Safe\", \"Smart TV\", \"High-Speed Wi-Fi\"]','[{\"url\": \"https://images.unsplash.com/photo-1578683010236-d716f9a3f461?auto=format&fit=crop&w=1200&q=80\", \"label\": \"Sanctuary Pavilion\"}, {\"url\": \"https://images.unsplash.com/photo-1596394516093-501ba68a0ba6?auto=format&fit=crop&w=1200&q=80\", \"label\": \"Private Veranda\"}, {\"url\": \"https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=1200&q=80\", \"label\": \"Sunset Pool\"}]','2026-12-20 06:04:04','2026-12-20 06:04:04'),(25,'D-306','Family Bay Twin Room','Deluxe','best','Best Price',195.00,4.90,'Coastal Terrace',4,2,'2 Queen Twin Beds',62,'Available','Spacious twin-bed coastal room designed for friends or families, with blackout linen and coastal terrace seating.','[\"Garden Patio\", \"Walk-In Rain Shower\", \"Tea & Coffee Station\", \"In-Room Safe\", \"Smart TV\", \"High-Speed Wi-Fi\"]','[{\"url\": \"https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1200&q=80\", \"label\": \"Oceanfront Suite\"}, {\"url\": \"https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1200&q=80\", \"label\": \"Master Bedroom\"}, {\"url\": \"https://images.unsplash.com/photo-1584132967334-10e028bd69f7?auto=format&fit=crop&w=1200&q=80\", \"label\": \"Private Terrace\"}]','2026-12-20 06:04:04','2026-12-20 06:04:04'),(26,'D-307','Breeze Terrace King Room','Deluxe','best','Best Price',155.00,4.87,'Private Garden Patio',2,1,'1 King Bed',50,'Available','Bright coastal king room with private garden patio, rainfall shower, and complimentary resort bicycles.','[\"Garden Patio\", \"Walk-In Rain Shower\", \"Tea & Coffee Station\", \"In-Room Safe\", \"Smart TV\", \"High-Speed Wi-Fi\"]','[{\"url\": \"https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=1200&q=80\", \"label\": \"Infinity Pool Villa\"}, {\"url\": \"https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=1200&q=80\", \"label\": \"King Suite\"}, {\"url\": \"https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=1200&q=80\", \"label\": \"Sunset Deck\"}]','2026-12-20 06:04:04','2026-12-20 06:04:04'),(27,'D-308','Coastal Grove 3-Bed Family','Deluxe','best','Best Price',310.00,4.92,'Garden Path View',6,3,'3 Queen Beds',140,'Available','Value-forward multi-bedroom retreat ideal for extended families, featuring a shared living deck and garden path.','[\"Garden Patio\", \"Walk-In Rain Shower\", \"Tea & Coffee Station\", \"In-Room Safe\", \"Smart TV\", \"High-Speed Wi-Fi\"]','[{\"url\": \"https://images.unsplash.com/photo-1602002418082-a4443e081dd1?auto=format&fit=crop&w=1200&q=80\", \"label\": \"Coastal Residence\"}, {\"url\": \"https://images.unsplash.com/photo-1591088398332-8a7791972843?auto=format&fit=crop&w=1200&q=80\", \"label\": \"Living Lounge\"}, {\"url\": \"https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80\", \"label\": \"Resort View\"}]','2026-12-20 06:04:04','2026-12-20 06:04:04');
/*!40000 ALTER TABLE `rooms` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `service_bookings`
--

DROP TABLE IF EXISTS `service_bookings`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `service_bookings` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `code` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL,
  `booking_time` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL,
  `guest_name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `room_code` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL,
  `service_name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `staff_name` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `payment_status` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'Charge to Room',
  `status` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'Scheduled',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `code` (`code`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `service_bookings`
--

LOCK TABLES `service_bookings` WRITE;
/*!40000 ALTER TABLE `service_bookings` DISABLE KEYS */;
INSERT INTO `service_bookings` VALUES (1,'SB-1','13:30','Claire Moreau','V-102','Tide & Stone Couples Spa Ritual','Sreymom K.','Paid','In Progress','2026-12-20 05:02:27','2026-12-20 05:03:46'),(2,'SB-2','17:00','Sophea Sok','V-101','Private Yacht Island Charter','Capt. Dara','Charge to Room','Scheduled','2026-12-20 05:02:27','2026-12-20 05:03:46'),(3,'SB-3','19:00','David Chen','S-201','Lantern Beachfront Crab Tasting','Chef Piseth','Charge to Room','Scheduled','2026-12-20 05:02:27','2026-12-20 05:03:46');
/*!40000 ALTER TABLE `service_bookings` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `services`
--

DROP TABLE IF EXISTS `services`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `services` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `code` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `category` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `price` decimal(10,2) NOT NULL,
  `duration` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `bookings_count` int unsigned NOT NULL DEFAULT '0',
  `active` tinyint(1) NOT NULL DEFAULT '1',
  `description` text COLLATE utf8mb4_unicode_ci,
  `image` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `code` (`code`)
) ENGINE=InnoDB AUTO_INCREMENT=42 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `services`
--

LOCK TABLES `services` WRITE;
/*!40000 ALTER TABLE `services` DISABLE KEYS */;
INSERT INTO `services` VALUES (1,'SRV-1','Artisan Coastal Breakfast','Dining',25.00,'90 min',28,1,'Freshly baked sourdough, tropical orchard fruits, single-origin coffee, and cooked-to-order Khmer & Western classics.','https://images.unsplash.com/photo-1533089860892-a7c6f0a88666?auto=format&fit=crop&w=1000&q=80','2026-12-20 04:55:09','2026-12-20 04:55:09'),(2,'SRV-2','Lantern Beachfront Crab Tasting','Dining',68.00,'120 min',19,1,'Four-course Kep blue crab and Kampot peppercorn tasting menu served under private woven beach lanterns.','https://images.unsplash.com/photo-1559339352-11d035aa65de?auto=format&fit=crop&w=1000&q=80','2026-12-20 04:55:09','2026-12-20 04:55:09'),(3,'SRV-7','Sunset Pier Craft Cocktails','Dining',38.00,'90 min',24,1,'Small-batch Kampot peppercorn infusions, coastal botanical spritzes, and freshly shucked bay oysters at golden hour.','https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?auto=format&fit=crop&w=1000&q=80','2026-12-20 04:55:09','2026-12-20 04:55:09'),(4,'SRV-3','Tide & Stone Couples Spa Ritual','Spa',110.00,'90 min',16,1,'Warm coastal basalt stone massage with wild lemongrass oil and herbal steam in our open-air sea pavilion.','https://images.unsplash.com/photo-1544161515-4ab6ce6db874?auto=format&fit=crop&w=1000&q=80','2026-12-20 04:55:09','2026-12-20 04:55:09'),(5,'SRV-4','Sunrise Cliffside Yoga & Sound Bath','Spa',30.00,'60 min',22,1,'Guided vinyasa flow and crystal bowl meditation overlooking calm morning tides.','https://images.unsplash.com/photo-1506126613408-eca07ce68773?auto=format&fit=crop&w=1000&q=80','2026-12-20 04:55:09','2026-12-20 04:55:09'),(6,'SRV-5','Private Airport Chauffeur SUV','Excursions',55.00,'90 min',14,1,'Direct luxury SUV transfer from Phnom Penh or Sihanoukville with chilled towels and coastal refreshments.','https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=1000&q=80','2026-12-20 04:55:09','2026-12-20 04:55:09'),(7,'SRV-6','Private Yacht Island Charter','Excursions',240.00,'4 hrs',11,1,'Sail to secluded Koh Tonsay coral coves aboard our custom cruiser with snorkeling gear and private captain.','https://images.unsplash.com/photo-1567899378494-47b22a2ae96a?auto=format&fit=crop&w=1000&q=80','2026-12-20 04:55:09','2026-12-20 04:55:09'),(8,'SRV-8','Kep Blue Crab Claypot Feast','Dining',74.00,'120 min',0,1,'Whole steamed Kep blue crab simmered with green Kampot peppercorns, lemongrass broth, and jasmine rice.','https://images.unsplash.com/photo-1559339352-11d035aa65de?auto=format&fit=crop&w=1400&q=85','2026-12-20 06:46:10','2026-12-20 06:50:35'),(9,'SRV-9','Charcoal Gulf Catch Platter','Dining',62.00,'105 min',0,1,'Wood-grilled snapper, prawns, and squid glazed with calamansi butter and coastal herb chimichurri.','https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=1400&q=85','2026-12-20 06:46:10','2026-12-20 06:50:35'),(10,'SRV-10','Khmer Heritage Degustation','Dining',88.00,'150 min',0,1,'Seven-course royal-inspired coastal menu celebrating heirloom rice, smoked fish, and palm-sugar desserts.','https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=1400&q=85','2026-12-20 06:46:10','2026-12-20 06:50:35'),(11,'SRV-11','Sunlit Garden Brunch Table','Dining',32.00,'90 min',0,1,'Avocado sourdough, poached farm eggs, cold-pressed tropical juices, and warm cardamom pastries.','https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=1400&q=85','2026-12-20 06:46:10','2026-12-20 06:50:35'),(12,'SRV-12','Wood-Fired Reef Lobster Table','Dining',96.00,'120 min',0,1,'Butter-poached spiny lobster with roasted garlic, Kampot lime leaf oil, and charred baby bok choy.','https://images.unsplash.com/photo-1553621042-f6e147245754?auto=format&fit=crop&w=1400&q=85','2026-12-20 06:46:10','2026-12-20 06:50:35'),(13,'SRV-13','Beachfront Lantern Chef Counter','Dining',82.00,'135 min',0,1,'Front-row tasting counter directly on the sand with live hearth searing and herbal coastal broths.','https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1400&q=85','2026-12-20 06:46:10','2026-12-20 06:50:35'),(14,'SRV-14','Kampot Pepper Negroni Flight','Drinks',28.00,'60 min',0,1,'Three botanical twists on the classic negroni infused with aged Kampot red pepper and blood orange.','https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?auto=format&fit=crop&w=1400&q=85','2026-12-20 06:46:10','2026-12-20 06:50:35'),(15,'SRV-15','Tidewater Cellar Pairing','Drinks',78.00,'90 min',0,1,'Sommelier-led tasting of biodynamic coastal wines and artisanal cheeses overlooking the bay.','https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?auto=format&fit=crop&w=1400&q=85','2026-12-20 06:46:10','2026-12-20 06:50:35'),(16,'SRV-16','Coconut & Pandan Spritz Bar','Drinks',22.00,'60 min',0,1,'Refreshing zero-proof and low-ABV coastal spritzes chilled with young coconut water and pandan leaf.','https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=1800&q=85','2026-12-20 06:46:10','2026-12-20 06:51:27'),(17,'SRV-17','Smoked Tamarind Sunset Sour','Drinks',24.00,'60 min',0,1,'Silky coastal sour shaken with caramelized tamarind, charred lime peel, and botanical bitters.','https://images.unsplash.com/photo-1536935338788-846bb9981813?auto=format&fit=crop&w=1400&q=85','2026-12-20 06:46:10','2026-12-20 06:50:35'),(18,'SRV-18','Artisanal Mezcal & Pomelo Bar','Drinks',34.00,'75 min',0,1,'Agave pours balanced with pink pomelo reduction, sea-salt rim, and fresh Thai basil.','https://images.unsplash.com/photo-1551024709-8f23befd6f87?auto=format&fit=crop&w=1400&q=85','2026-12-20 06:46:10','2026-12-20 06:50:35'),(19,'SRV-19','Private Sunset Champagne Lounge','Drinks',110.00,'90 min',0,1,'Reserved daybed service with grower champagne, oysters on ice, and chilled tropical digestifs.','https://images.unsplash.com/photo-1578662996442-48f60103fc96?auto=format&fit=crop&w=1400&q=85','2026-12-20 06:46:10','2026-12-20 06:50:35'),(21,'SRV-20','Kru Khmer Herbal Compress Ritual','Spa',95.00,'90 min',0,1,'Steamed plai root, kaffir lime, and tamarind poultices pressed along meridian lines to release deep muscle tension.','https://images.unsplash.com/photo-1600334089648-b0d9d3028eb2?auto=format&fit=crop&w=1400&q=85','2026-12-20 10:05:00','2026-12-20 10:07:11'),(22,'SRV-21','Sunset Lagoon Hydrotherapy','Spa',78.00,'75 min',0,1,'Alternating mineral plunge pools, eucalyptus steam, and warm coconut scalp massage as dusk settles.','https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=1400&q=85','2026-12-20 10:05:00','2026-12-20 10:07:11'),(23,'SRV-22','Coconut & Sea Salt Body Glow','Spa',68.00,'60 min',0,1,'Gentle exfoliation using Kampot sea salt and cold-pressed virgin coconut oil for luminous coastal skin.','https://images.unsplash.com/photo-1519823551278-64ac92734fb1?auto=format&fit=crop&w=1400&q=85','2026-12-20 10:05:00','2026-12-20 10:07:11'),(24,'SRV-23','Royal Villa Couples Sanctuary','Spa',210.00,'150 min',0,1,'Private floral bath, four-hand Khmer massage, organic body wrap, and champagne service for two.','https://images.unsplash.com/photo-1515377905703-c4788e51af15?auto=format&fit=crop&w=1400&q=85','2026-12-20 10:05:00','2026-12-20 10:07:11'),(25,'SRV-24','Bamboo & Neroli Facial Renewal','Spa',84.00,'60 min',0,1,'Lymphatic sculpting massage with cold-pressed neroli oil and mineral mist for radiant skin.','https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?auto=format&fit=crop&w=1400&q=85','2026-12-20 10:05:00','2026-12-20 10:07:11'),(26,'SRV-25','Cliffside Sunrise Breath & Yoga','Yoga',38.00,'60 min',0,1,'Guided coastal vinyasa and pranayama overlooking Kep Bay followed by warm ginger-lemongrass tea.','https://images.unsplash.com/photo-1545205597-3d9d02c29597?auto=format&fit=crop&w=1400&q=85','2026-12-20 10:05:00','2026-12-20 10:07:11'),(27,'SRV-26','Dusk Tibetan Bowl Sound Bath','Yoga',45.00,'60 min',0,1,'Restorative floor postures paired with resonant bronze singing bowls as twilight cools the limestone terrace.','https://images.unsplash.com/photo-1599447421416-3414500d18a5?auto=format&fit=crop&w=1400&q=85','2026-12-20 10:05:00','2026-12-20 10:07:11'),(28,'SRV-27','Private Morning Flow Session','Yoga',85.00,'75 min',0,1,'One-on-one alignment coaching, mobility work, and breathwork tailored on your private villa deck.','https://images.unsplash.com/photo-1518611012118-696072aa579a?auto=format&fit=crop&w=1400&q=85','2026-12-20 10:05:00','2026-12-20 10:07:11'),(29,'SRV-28','Retreat Recovery Yin Immersion','Yoga',165.00,'120 min',0,1,'Extended deep-stretch yin practice, guided yoga nidra, and herbal elixir tasting in the pavilion.','https://images.unsplash.com/photo-1575052814086-f385e2e2ad1b?auto=format&fit=crop&w=1400&q=85','2026-12-20 10:05:00','2026-12-20 10:07:11'),(30,'SRV-29','Aerial Silk Coastal Stretch','Yoga',55.00,'60 min',0,1,'Decompress the spine and open the shoulders in our breezy open-air garden studio.','https://images.unsplash.com/photo-1593811167562-9cef47bfc4d7?auto=format&fit=crop&w=1400&q=85','2026-12-20 10:05:00','2026-12-20 10:07:11'),(31,'SRV-30','Kep National Park Guided Hike','Excursions',45.00,'3 hrs',0,1,'Shaded jungle trails with a naturalist guide, butterfly viewpoints, and panoramic Gulf lookouts.','https://images.unsplash.com/photo-1551632811-561732d1e306?auto=format&fit=crop&w=1400&q=85','2026-12-20 10:05:00','2026-12-20 10:07:11'),(32,'SRV-31','Kampot Pepper Farm Sunset Tour','Excursions',64.00,'3.5 hrs',0,1,'Visit organic family pepper vines, taste fresh green and red harvests, and enjoy golden-hour river views.','https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1400&q=85','2026-12-20 10:05:00','2026-12-20 10:07:11'),(33,'SRV-32','Crab Market Morning Walk','Excursions',32.00,'2 hrs',0,1,'Stroll the historic Kep piers with our culinary host to select fresh blue crabs and coastal spices.','https://images.unsplash.com/photo-1473116763249-2faaef81ccda?auto=format&fit=crop&w=1400&q=85','2026-12-20 10:05:00','2026-12-20 10:07:11'),(34,'SRV-33','Koh Tonsay Snorkel & Picnic','Excursions',115.00,'4.5 hrs',0,1,'Wooden boat transfer to Rabbit Island with reef snorkeling equipment and a beachside hamper lunch.','https://images.unsplash.com/photo-1519046904884-53103b34b206?auto=format&fit=crop&w=1400&q=85','2026-12-20 10:05:00','2026-12-20 10:07:11'),(35,'SRV-34','Salt Fields Golden Hour Walk','Excursions',40.00,'2 hrs',0,1,'Explore geometric coastal salt pans and traditional harvesting huts with our local historian.','https://images.unsplash.com/photo-1469474968028-56623f02e42e?auto=format&fit=crop&w=1400&q=85','2026-12-20 10:05:00','2026-12-20 10:07:11'),(36,'SRV-35','Sunset Catamaran Champagne Sail','Transfers',165.00,'2.5 hrs',0,1,'Glide across Kep Bay with chilled sparkling wine, acoustic playlists, and front-row coastal sunsets.','https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=1400&q=85','2026-12-20 10:05:00','2026-12-20 10:07:11'),(37,'SRV-36','Private Chauffeur Airport Transfer','Transfers',185.00,'2.5 hrs',0,1,'Door-to-door luxury SUV transfer between Phnom Penh International Airport and Sea Breeze Resort.','https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=1400&q=85','2026-12-20 10:05:00','2026-12-20 10:07:11'),(38,'SRV-37','Koh Tonsay Speedboat Crossing','Transfers',55.00,'35 min',0,1,'Direct private speedboat shuttle from our jetty to Rabbit Island with chilled towels.','https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?auto=format&fit=crop&w=1400&q=85','2026-12-20 10:05:00','2026-12-20 10:07:11'),(39,'SRV-38','Kampot River Town Chauffeur','Transfers',95.00,'4 hrs',0,1,'Flexible private car and driver for riverside cafes, colonial architecture walks, and evening return.','https://images.unsplash.com/photo-1567899378494-47b22a2ae96a?auto=format&fit=crop&w=1400&q=85','2026-12-20 10:05:00','2026-12-20 10:07:11'),(40,'SRV-39','Private Bay Tender Charter','Transfers',220.00,'3 hrs',0,1,'Bespoke wooden tender with skipper, cold drinks, and flexible cove stops around the archipelago.','https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=1400&q=85','2026-12-20 10:05:00','2026-12-20 10:07:11');
/*!40000 ALTER TABLE `services` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `sessions`
--

DROP TABLE IF EXISTS `sessions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `sessions` (
  `id` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `user_id` bigint unsigned DEFAULT NULL,
  `ip_address` varchar(45) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `user_agent` text COLLATE utf8mb4_unicode_ci,
  `payload` longtext COLLATE utf8mb4_unicode_ci NOT NULL,
  `last_activity` int NOT NULL,
  PRIMARY KEY (`id`),
  KEY `sessions_user_id_index` (`user_id`),
  KEY `sessions_last_activity_index` (`last_activity`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `sessions`
--

LOCK TABLES `sessions` WRITE;
/*!40000 ALTER TABLE `sessions` DISABLE KEYS */;
/*!40000 ALTER TABLE `sessions` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `staff`
--

DROP TABLE IF EXISTS `staff`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `staff` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `role` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `department` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `phone` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `shift` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'Morning',
  `hours` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `salary` decimal(10,2) NOT NULL DEFAULT '0.00',
  `status` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'Active',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `staff`
--

LOCK TABLES `staff` WRITE;
/*!40000 ALTER TABLE `staff` DISABLE KEYS */;
INSERT INTO `staff` VALUES (1,'Rathana Keo','Front Desk Lead','Front Desk',NULL,'Morning',NULL,0.00,'On Duty','2026-12-20 05:08:09','2026-12-20 05:08:09'),(2,'Bopha Nhem','Housekeeping Supervisor','Housekeeping',NULL,'Morning',NULL,0.00,'On Duty','2026-12-20 05:08:09','2026-12-20 05:08:09'),(3,'Chef Piseth Ouk','Executive Coastal Chef','Dining',NULL,'Split',NULL,0.00,'On Break','2026-12-20 05:08:09','2026-12-20 05:08:09'),(4,'Sreymom Kong','Senior Spa Therapist','Spa & Wellness',NULL,'Afternoon',NULL,0.00,'Upcoming','2026-12-20 05:08:09','2026-12-20 05:08:09');
/*!40000 ALTER TABLE `staff` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `users` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `email` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `role` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'guest',
  `email_verified_at` timestamp NULL DEFAULT NULL,
  `password` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `remember_token` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `users_email_unique` (`email`)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` VALUES (1,'Resort Owner','owner@gmail.com','owner',NULL,'$2y$12$Q7gYV6wIU9FE5tg/JF2mnuNJFxzgWDie2GM0VHNQvgRacBngxUpki',NULL,'2026-12-19 21:32:28','2026-12-19 21:32:28'),(2,'Front Desk Admin','admin@gmail.com','admin',NULL,'$2y$12$ava/JB5k4ckLnZMY8DC0Z.G1BW3spffzbT3tPH98BqUMhy6Vg2Bg6',NULL,'2026-12-19 21:32:28','2026-12-19 21:32:28');
/*!40000 ALTER TABLE `users` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-12-23  8:26:19
