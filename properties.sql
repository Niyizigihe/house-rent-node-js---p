-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: Nov 16, 2025 at 05:26 PM
-- Server version: 10.11.14-MariaDB
-- PHP Version: 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `houserent`
--

-- --------------------------------------------------------

--
-- Table structure for table `properties`
--

CREATE TABLE `properties` (
  `id` int(11) NOT NULL,
  `landlord_id` int(11) NOT NULL,
  `title` varchar(255) NOT NULL,
  `description` text DEFAULT NULL,
  `property_type` enum('single_room','ghetto','apartment','house','commercial') NOT NULL,
  `price` decimal(10,2) NOT NULL,
  `currency` enum('RWF','USD') DEFAULT 'RWF',
  `period` enum('daily','weekly','monthly','yearly') DEFAULT 'monthly',
  `location` varchar(255) NOT NULL,
  `district` varchar(100) NOT NULL,
  `sector` varchar(100) DEFAULT NULL,
  `cell` varchar(100) DEFAULT NULL,
  `latitude` decimal(10,8) DEFAULT NULL,
  `longitude` decimal(11,8) DEFAULT NULL,
  `bedrooms` int(11) DEFAULT NULL,
  `bathrooms` int(11) DEFAULT NULL,
  `area_sqft` int(11) DEFAULT NULL,
  `is_furnished` tinyint(1) DEFAULT 0,
  `has_kitchen` tinyint(1) DEFAULT 0,
  `has_bathroom` tinyint(1) DEFAULT 0,
  `has_internet` tinyint(1) DEFAULT 0,
  `has_water` tinyint(1) DEFAULT 0,
  `has_electricity` tinyint(1) DEFAULT 0,
  `has_parking` tinyint(1) DEFAULT 0,
  `has_security` tinyint(1) DEFAULT 0,
  `proximity_university` varchar(100) DEFAULT NULL,
  `proximity_school` varchar(100) DEFAULT NULL,
  `proximity_hospital` varchar(100) DEFAULT NULL,
  `proximity_market` varchar(100) DEFAULT NULL,
  `status` enum('active','inactive','rented','pending') DEFAULT 'pending',
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

--
-- Dumping data for table `properties`
--

INSERT INTO `properties` (`id`, `landlord_id`, `title`, `description`, `property_type`, `price`, `currency`, `period`, `location`, `district`, `sector`, `cell`, `latitude`, `longitude`, `bedrooms`, `bathrooms`, `area_sqft`, `is_furnished`, `has_kitchen`, `has_bathroom`, `has_internet`, `has_water`, `has_electricity`, `has_parking`, `has_security`, `proximity_university`, `proximity_school`, `proximity_hospital`, `proximity_market`, `status`, `created_at`, `updated_at`) VALUES
(1, 34, 'Ghetto Z\'abanyeshuri', 'Inzu nziza zifite icymba na salon, mu gipangu.', 'ghetto', 10000.00, 'RWF', 'monthly', 'Hafi ya IPRC Tumba', 'Rulindo', 'Bushoki', 'Tumba', NULL, NULL, 1, NULL, NULL, 0, 0, 0, 0, 1, 1, 0, 0, 'IPRC Tumba', 'EP Murambi Publique', 'Kinihira Hospital', 'Tumba Market', 'active', '2025-11-14 13:59:54', '2025-11-14 15:27:48'),
(2, 33, 'Ghetto Z\'abanyeshuri', 'Inzu nziza zifite icymba na salon, mu gipangu.', 'ghetto', 10000.00, 'RWF', 'monthly', 'Hafi ya IPRC Tumba', 'Rulindo', 'Bushoki', 'Tumba', NULL, NULL, 1, NULL, NULL, 0, 0, 0, 0, 1, 1, 0, 0, 'IPRC Tumba', 'EP Murambi Publique', 'Kinihira Hospital', 'Tumba Market', 'active', '2025-11-14 13:59:54', '2025-11-14 14:05:30'),
(3, 33, 'Ghetto Z\'abanyeshuri', 'Inzu nziza zifite icymba na salon, mu gipangu.', 'ghetto', 10000.00, 'RWF', 'monthly', 'Hafi ya IPRC Tumba', 'Rulindo', 'Bushoki', 'Tumba', NULL, NULL, 1, NULL, NULL, 0, 0, 0, 0, 1, 1, 0, 0, 'IPRC Tumba', 'EP Murambi Publique', 'Kinihira Hospital', 'Tumba Market', 'active', '2025-11-14 13:59:54', '2025-11-14 14:05:30'),
(4, 33, 'Inzu yo guturamo', 'Inzu nziza zifite ibyumba 5 na salon, mu gipangu.', 'house', 90000.00, 'RWF', 'monthly', 'Kuri Nyirangarama', 'Rulindo', 'Bushoki', 'Nyirangarama', NULL, NULL, 5, 1, 12, 1, 1, 1, 0, 1, 1, 1, 0, 'IPRC Tumba', 'GS Inyange', NULL, 'Base Market', 'active', '2025-11-14 13:59:54', '2025-11-14 14:43:36');

--
-- Indexes for dumped tables
--

--
-- Indexes for table `properties`
--
ALTER TABLE `properties`
  ADD PRIMARY KEY (`id`),
  ADD KEY `landlord_id` (`landlord_id`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `properties`
--
ALTER TABLE `properties`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `properties`
--
ALTER TABLE `properties`
  ADD CONSTRAINT `properties_ibfk_1` FOREIGN KEY (`landlord_id`) REFERENCES `users` (`id`);
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
