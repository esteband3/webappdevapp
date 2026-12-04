-- MySQL dump 10.13  Distrib 8.0.46, for Win64 (x86_64)
--
-- Host: localhost    Database: smartchildren
-- ------------------------------------------------------
-- Server version	8.0.46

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
-- Table structure for table `attendance`
--

DROP TABLE IF EXISTS `attendance`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `attendance` (
  `Child_Firstname` varchar(50) NOT NULL,
  `Child_Lastname` varchar(50) NOT NULL,
  `CT_Firstname` varchar(50) DEFAULT NULL,
  `CT_Lastname` varchar(50) DEFAULT NULL,
  `PrimaryCTUsername` varchar(50) DEFAULT NULL,
  `DateandTime` datetime NOT NULL,
  `TypeofAttendance` varchar(50) DEFAULT NULL,
  PRIMARY KEY (`Child_Firstname`,`Child_Lastname`,`DateandTime`),
  KEY `CT_Firstname` (`CT_Firstname`,`CT_Lastname`),
  KEY `PrimaryCTUsername` (`PrimaryCTUsername`),
  CONSTRAINT `attendance_ibfk_1` FOREIGN KEY (`CT_Firstname`, `CT_Lastname`) REFERENCES `caretakers_records` (`Firstname`, `Lastname`),
  CONSTRAINT `attendance_ibfk_2` FOREIGN KEY (`PrimaryCTUsername`) REFERENCES `caretakers_records` (`Username`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `attendance`
--

LOCK TABLES `attendance` WRITE;
/*!40000 ALTER TABLE `attendance` DISABLE KEYS */;
INSERT INTO `attendance` VALUES ('Abigail','Clark','Mia','Clark','mclark23','2026-10-20 09:20:00','Drop-off'),('Aiden','Thomas','Frank','Thomas','fthomas16','2026-10-20 08:45:00','Drop-off'),('Alexander','Martinez','Clara','Martinez','cmartinez13','2026-10-20 10:05:00','Drop-off'),('Amelia','Davis','Amanda','Davis','adavis11','2026-10-20 09:55:00','Drop-off'),('Aria','Hall','Quinn','Hall','qhall27','2026-10-20 09:40:00','Drop-off'),('Benjamin','Walker','Peter','Walker','pwalker26','2026-10-20 09:35:00','Drop-off'),('Charlotte','White','Kevin','White','kwhite29','2026-10-20 09:50:00','Drop-off'),('Ella','Lee','Olivia','Lee','olee25','2026-10-20 09:30:00','Drop-off'),('Emma','Smith','John','Smith','jsmith10','2026-10-20 08:00:00','Drop-off'),('Ethan','Harris','Henry','Harris','hharris18','2026-10-20 08:55:00','Drop-off'),('Evelyn','Garcia','Karen','Garcia','kgarcia21','2026-10-20 09:10:00','Drop-off'),('Harper','Martin','Isabella','Martin','imartin19','2026-10-20 09:00:00','Drop-off'),('Henry','Wilson','Brian','Wilson','bwilson12','2026-10-20 10:00:00','Drop-off'),('Jackson','Taylor','Daniel','Taylor','dtaylor14','2026-10-20 08:35:00','Drop-off'),('James','Lewis','Nathan','Lewis','nlewis24','2026-10-20 09:25:00','Drop-off'),('Leo','Doe','Amanda','Davis','adavis11','2026-10-20 08:30:00','Drop-off'),('Leo','Doe','Amanda','Davis','adavis11','2026-10-20 09:30:00','Pick-up'),('Leo','Doe','Amanda','Davis','adavis11','2026-10-20 10:30:00','Drop-off'),('Leo','Doe','Amanda','Davis','adavis11','2026-10-20 11:30:00','Drop-off'),('Leo','Doe','Amanda','Davis','adavis11','2026-10-20 12:30:00','Pick-up'),('Liam','Smith','John','Smith','jsmith10','2026-10-20 08:00:00','Drop-off'),('Logan','Robertson','Liam','Robertson','lrobertson22','2026-10-20 09:15:00','Drop-off'),('Lucas','Anderson','Elena','Anderson','eanderson15','2026-10-20 08:40:00','Drop-off'),('Mason','Thompson','Jack','Thompson','jthompson20','2026-10-20 09:05:00','Drop-off'),('Mia','Jackson','Grace','Jackson','gjackson17','2026-10-20 08:50:00','Drop-off'),('Noah','Davis','Amanda','Davis','adavis11','2026-10-20 08:15:00','Drop-off'),('Oliver','Allen','Rachel','Allen','rallen28','2026-10-20 09:45:00','Drop-off'),('Olivia','Wilson','Brian','Wilson','bwilson12','2026-10-20 08:20:00','Drop-off'),('Sebastian','Taylor','Daniel','Taylor','dtaylor14','2026-10-20 10:10:00','Drop-off'),('Sophia','Martinez','Clara','Martinez','cmartinez13','2026-10-20 08:30:00','Drop-off');
/*!40000 ALTER TABLE `attendance` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `caretakers_records`
--

DROP TABLE IF EXISTS `caretakers_records`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `caretakers_records` (
  `Username` varchar(50) NOT NULL,
  `Firstname` varchar(50) NOT NULL,
  `Lastname` varchar(50) NOT NULL,
  `Mailing_Address` varchar(255) DEFAULT NULL,
  `Phone_Number` varchar(20) DEFAULT NULL,
  `Email` varchar(100) DEFAULT NULL,
  `Caretaker_type` varchar(50) DEFAULT NULL,
  `Is_Archived` tinyint(1) DEFAULT '0',
  PRIMARY KEY (`Username`),
  UNIQUE KEY `Firstname` (`Firstname`,`Lastname`),
  CONSTRAINT `caretakers_records_ibfk_1` FOREIGN KEY (`Username`) REFERENCES `login_credentials` (`Username`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `caretakers_records`
--

LOCK TABLES `caretakers_records` WRITE;
/*!40000 ALTER TABLE `caretakers_records` DISABLE KEYS */;
INSERT INTO `caretakers_records` VALUES ('adavis11','Amanda','Davis','102 Oak Ave, Dallas, TX','214-555-0202','amanda.davis@email.com','Primary',0),('bwilson12','Brian','Wilson','103 Elm St, Dallas, TX','214-555-0203','brian.wilson@email.com','Primary',0),('cmartinez13','Clara','Martinez','104 Maple Rd, Dallas, TX','214-555-0204','newer@gmail.com','Primary',0),('dtaylor14','Daniel','Taylor','105 Cedar Blvd, Dallas, TX','214-555-0205','daniel.taylor@email.com','Primary',0),('eanderson15','Elena','Anderson','106 Birch Dr, Dallas, TX','214-555-0206','elena.anderson@email.com','Primary',0),('fthomas16','Frank','Thomas','107 Spruce Ln, Dallas, TX','214-555-0207','frank.thomas@email.com','Primary',0),('gjackson17','Grace','Jackson','108 Walnut St, Dallas, TX','214-555-0208','grace.jackson@email.com','Primary',0),('hharris18','Henry','Harris','109 Chestnut Ct, Dallas, TX','214-555-0209','henry.harris@email.com','Primary',0),('imartin19','Isabella','Martin','110 Ash Way, Dallas, TX','214-555-0210','isabella.martin@email.com','Primary',0),('jsmith10','John','Smith','101 Pine St, Dallas, TX','214-555-0201','john.smith@email.com','Primary',0),('jthompson20','Jack','Thompson','111 Cypress Ave, Dallas, TX','214-555-0211','jack.thompson@email.com','Primary',0),('kgarcia21','Karen','Garcia','112 Magnolia St, Dallas, TX','214-555-0212','karen.garcia@email.com','Primary',0),('kwhite29','Kevin','White','120 Alder Way, Dallas, TX','214-555-0220','kevin.white@daycare.com','Primary',0),('lrobertson22','Liam','Robertson','113 Poplar Dr, Dallas, TX','214-555-0213','liam.robertson@email.com','Primary',0),('mclark23','Mia','Clark','114 Beech St, Dallas, TX','214-555-0214','mia.clark@email.com','Primary',0),('nlewis24','Nathan','Lewis','115 Willow Rd, Dallas, TX','214-555-0215','nathan.lewis@email.com','Primary',0),('olee25','Olivia','Lee','116 Sycamore St, Dallas, TX','214-555-0216','olivia.lee@email.com','Primary',0),('pwalker26','Peter','Walker','117 Hickory Ln, Dallas, TX','214-555-0217','peter.walker@email.com','Primary',0),('qhall27','Quinn','Hall','118 Redwood Dr, Dallas, TX','214-555-0218','quinn.hall@email.com','Secondary',0),('rallen28','Rachel','Allen','119 Pecan Ct, Dallas, TX','214-555-0219','rachel.allen@email.com','Secondary',0);
/*!40000 ALTER TABLE `caretakers_records` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `child_caretakers`
--

DROP TABLE IF EXISTS `child_caretakers`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `child_caretakers` (
  `Child_Firstname` varchar(50) NOT NULL,
  `Child_Lastname` varchar(50) NOT NULL,
  `CT_Firstname` varchar(50) NOT NULL,
  `CT_Lastname` varchar(50) NOT NULL,
  `Caretaker_Type` varchar(20) DEFAULT 'Secondary',
  PRIMARY KEY (`Child_Firstname`,`Child_Lastname`,`CT_Firstname`,`CT_Lastname`),
  KEY `CT_Firstname` (`CT_Firstname`,`CT_Lastname`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `child_caretakers`
--

LOCK TABLES `child_caretakers` WRITE;
/*!40000 ALTER TABLE `child_caretakers` DISABLE KEYS */;
INSERT INTO `child_caretakers` VALUES ('Abigail','Clark','Mia','Clark','Primary'),('Aiden','Thomas','Frank','Thomas','Primary'),('Amelia','Davis','Amanda','Davis','Primary'),('Aria','Hall','Quinn','Hall','Primary'),('Benjamin','Walker','Peter','Walker','Primary'),('Charlotte','White','Kevin','White','Primary'),('Ella','Lee','Olivia','Lee','Primary'),('Emma','Smith','John','Smith','Primary'),('Emma','Smith','Quinn','Hall','Secondary'),('Ethan','Harris','Henry','Harris','Primary'),('Evelyn','Garcia','Karen','Garcia','Primary'),('Harper','Martin','Isabella','Martin','Primary'),('Jackson','Taylor','Daniel','Taylor','Primary'),('James','Lewis','Nathan','Lewis','Primary'),('Leo','Doe','Amanda','Davis','Secondary'),('Leo','Doe','Carlos','Diaz','Secondary'),('Leo','Doe','Jose','Diaz','Secondary'),('Liam','Smith','John','Smith','Primary'),('Logan','Robertson','Liam','Robertson','Primary'),('Lucas','Anderson','Elena','Anderson','Primary'),('Mason','Thompson','Jack','Thompson','Primary'),('Mia','Jackson','Grace','Jackson','Primary'),('Noah','Davis','Amanda','Davis','Primary'),('Noah','Davis','John','Smith','Secondary'),('Oliver','Allen','Rachel','Allen','Primary'),('Olivia','Wilson','Brian','Wilson','Primary'),('Olivia','Wilson','Clara','Martinez','Secondary'),('Sophia','Martinez','Clara','Martinez','Primary');
/*!40000 ALTER TABLE `child_caretakers` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `child_primary_caretakers`
--

DROP TABLE IF EXISTS `child_primary_caretakers`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `child_primary_caretakers` (
  `Child_Firstname` varchar(50) NOT NULL,
  `Child_Lastname` varchar(50) NOT NULL,
  `PrimaryCTUsername` varchar(50) NOT NULL,
  PRIMARY KEY (`Child_Firstname`,`Child_Lastname`,`PrimaryCTUsername`),
  KEY `PrimaryCTUsername` (`PrimaryCTUsername`),
  CONSTRAINT `child_primary_caretakers_ibfk_1` FOREIGN KEY (`Child_Firstname`, `Child_Lastname`) REFERENCES `child_records` (`Firstname`, `Lastname`),
  CONSTRAINT `child_primary_caretakers_ibfk_2` FOREIGN KEY (`PrimaryCTUsername`) REFERENCES `caretakers_records` (`Username`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `child_primary_caretakers`
--

LOCK TABLES `child_primary_caretakers` WRITE;
/*!40000 ALTER TABLE `child_primary_caretakers` DISABLE KEYS */;
INSERT INTO `child_primary_caretakers` VALUES ('Amelia','Davis','adavis11'),('Leo','Doe','adavis11'),('Noah','Davis','adavis11'),('Henry','Wilson','bwilson12'),('Olivia','Wilson','bwilson12'),('Alexander','Martinez','cmartinez13'),('Sophia','Martinez','cmartinez13'),('Jackson','Taylor','dtaylor14'),('Sebastian','Taylor','dtaylor14'),('Lucas','Anderson','eanderson15'),('Aiden','Thomas','fthomas16'),('Mia','Jackson','gjackson17'),('Ethan','Harris','hharris18'),('Harper','Martin','imartin19'),('Emma','Smith','jsmith10'),('Liam','Smith','jsmith10'),('Mason','Thompson','jthompson20'),('Evelyn','Garcia','kgarcia21'),('Charlotte','White','kwhite29'),('Logan','Robertson','lrobertson22'),('Abigail','Clark','mclark23'),('James','Lewis','nlewis24'),('Ella','Lee','olee25'),('Benjamin','Walker','pwalker26'),('Aria','Hall','qhall27'),('Oliver','Allen','rallen28');
/*!40000 ALTER TABLE `child_primary_caretakers` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `child_records`
--

DROP TABLE IF EXISTS `child_records`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `child_records` (
  `Firstname` varchar(50) NOT NULL,
  `Lastname` varchar(50) NOT NULL,
  `Date_of_Birth` date DEFAULT NULL,
  `Primary_CT_Firstname` varchar(50) DEFAULT NULL,
  `Primary_CT_Lastname` varchar(50) DEFAULT NULL,
  `Is_Archived` tinyint(1) DEFAULT '0',
  PRIMARY KEY (`Firstname`,`Lastname`),
  KEY `Primary_CT_Firstname` (`Primary_CT_Firstname`,`Primary_CT_Lastname`),
  CONSTRAINT `child_records_ibfk_1` FOREIGN KEY (`Primary_CT_Firstname`, `Primary_CT_Lastname`) REFERENCES `caretakers_records` (`Firstname`, `Lastname`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `child_records`
--

LOCK TABLES `child_records` WRITE;
/*!40000 ALTER TABLE `child_records` DISABLE KEYS */;
INSERT INTO `child_records` VALUES ('Abigail','Clark','2021-07-29','Mia','Clark',0),('Aiden','Thomas','2023-02-14','Frank','Thomas',0),('Alexander','Martinez','2022-02-28','Clara','Martinez',0),('Amelia','Davis','2023-11-15','Amanda','Davis',0),('Aria','Hall','2022-12-21','Quinn','Hall',0),('Benjamin','Walker','2021-10-04','Peter','Walker',0),('Charlotte','White','2022-05-09','Kevin','White',0),('Ella','Lee','2023-01-08','Olivia','Lee',0),('Emma','Smith','2022-03-15','John','Smith',0),('Ethan','Harris','2022-06-25','Henry','Harris',0),('Evelyn','Garcia','2022-04-03','Karen','Garcia',0),('Harper','Martin','2023-09-01','Isabella','Martin',0),('Henry','Wilson','2021-06-02','Brian','Wilson',0),('Jackson','Taylor','2021-08-22','Daniel','Taylor',0),('James','Lewis','2022-09-17','Nathan','Lewis',0),('Leo','Doe','2022-05-14','Amanda','Davis',0),('Liam','Smith','2023-07-20','John','Smith',1),('Logan','Robertson','2023-08-11','Liam','Robertson',0),('Lucas','Anderson','2022-10-30','Elena','Anderson',0),('Mason','Thompson','2021-12-19','Jack','Thompson',0),('Mia','Jackson','2021-04-10','Grace','Jackson',0),('Noah','Davis','2021-11-05','Amanda','Davis',0),('Oliver','Allen','2023-03-30','Rachel','Allen',0),('Olivia','Wilson','2022-01-12','Brian','Wilson',0),('Sebastian','Taylor','2023-04-16','Daniel','Taylor',0),('Sophia','Martinez','2023-05-18','Clara','Martinez',0);
/*!40000 ALTER TABLE `child_records` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `child_removal_queue`
--

DROP TABLE IF EXISTS `child_removal_queue`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `child_removal_queue` (
  `Firstname` varchar(50) NOT NULL,
  `Lastname` varchar(50) NOT NULL,
  `DateofBirth` date DEFAULT NULL,
  `PrimaryCTUsername` varchar(50) NOT NULL,
  PRIMARY KEY (`Firstname`,`Lastname`,`PrimaryCTUsername`),
  KEY `PrimaryCTUsername` (`PrimaryCTUsername`),
  CONSTRAINT `child_removal_queue_ibfk_1` FOREIGN KEY (`PrimaryCTUsername`) REFERENCES `caretakers_records` (`Username`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `child_removal_queue`
--

LOCK TABLES `child_removal_queue` WRITE;
/*!40000 ALTER TABLE `child_removal_queue` DISABLE KEYS */;
INSERT INTO `child_removal_queue` VALUES ('Aaron','Harris','2021-09-01','hharris18'),('Audrey','Martinez','2021-04-01','cmartinez13'),('Bella','Anderson','2021-06-01','eanderson15'),('Caroline','Davis','2022-10-01','adavis11'),('Carson','Wilson','2022-11-01','bwilson12'),('Chloe','Davis','2021-02-01','adavis11'),('Claire','Jackson','2021-08-01','gjackson17'),('Connor','Taylor','2021-05-01','dtaylor14'),('Cooper','Walker','2022-05-01','pwalker26'),('Dominic','Taylor','2023-01-01','dtaylor14'),('Easton','Lewis','2022-03-01','nlewis24'),('Eli','Thomas','2021-07-01','fthomas16'),('Ellie','Garcia','2021-12-01','kgarcia21'),('Hazel','Clark','2022-02-01','mclark23'),('Hudson','Smith','2022-09-01','jsmith10'),('Isaac','Thompson','2021-11-01','jthompson20'),('Jeremiah','Allen','2022-07-01','rallen28'),('Kennedy','Martinez','2022-12-01','cmartinez13'),('Liam','Smith','2023-07-20','jsmith10'),('Lucy','Martin','2021-10-01','imartin19'),('Nolan','Robertson','2022-01-01','lrobertson22'),('Paisley','Hall','2022-06-01','qhall27'),('Sadie','White','2022-08-01','kwhite29'),('Skylar','Lee','2022-04-01','olee25'),('Wyatt','Wilson','2021-03-01','bwilson12');
/*!40000 ALTER TABLE `child_removal_queue` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `child_request_queue`
--

DROP TABLE IF EXISTS `child_request_queue`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `child_request_queue` (
  `Child_Firstname` varchar(50) DEFAULT NULL,
  `Child_Lastname` varchar(50) DEFAULT NULL,
  `DateofBirth` date DEFAULT NULL,
  `PrimaryCTUsername` varchar(50) NOT NULL,
  PRIMARY KEY (`PrimaryCTUsername`),
  CONSTRAINT `child_request_queue_ibfk_1` FOREIGN KEY (`PrimaryCTUsername`) REFERENCES `caretakers_records` (`Username`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `child_request_queue`
--

LOCK TABLES `child_request_queue` WRITE;
/*!40000 ALTER TABLE `child_request_queue` DISABLE KEYS */;
INSERT INTO `child_request_queue` VALUES ('Leo','Doe','2022-05-14','adavis11'),('Caleb','Wilson','2024-01-03','bwilson12'),('Maya','Martinez','2024-01-04','cmartinez13'),('Owen','Taylor','2024-01-05','dtaylor14'),('Nora','Anderson','2024-01-06','eanderson15'),('Julian','Thomas','2024-01-07','fthomas16'),('Hazel','Jackson','2024-01-08','gjackson17'),('Miles','Harris','2024-01-09','hharris18'),('Aurora','Martin','2024-01-10','imartin19'),('Lucas','Smith','2024-01-01','jsmith10'),('Declan','Thompson','2024-01-11','jthompson20'),('Violet','Garcia','2024-01-12','kgarcia21'),('Luna','White','2024-01-20','kwhite29'),('Asher','Robertson','2024-01-13','lrobertson22'),('Penelope','Clark','2024-01-14','mclark23'),('Ezra','Lewis','2024-01-15','nlewis24'),('Savannah','Lee','2024-01-16','olee25'),('Levi','Walker','2024-01-17','pwalker26'),('Stella','Hall','2024-01-18','qhall27'),('Grayson','Allen','2024-01-19','rallen28');
/*!40000 ALTER TABLE `child_request_queue` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `login_credentials`
--

DROP TABLE IF EXISTS `login_credentials`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `login_credentials` (
  `Username` varchar(50) NOT NULL,
  `Password` varchar(255) NOT NULL,
  `Email` varchar(100) NOT NULL,
  PRIMARY KEY (`Username`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `login_credentials`
--

LOCK TABLES `login_credentials` WRITE;
/*!40000 ALTER TABLE `login_credentials` DISABLE KEYS */;
INSERT INTO `login_credentials` VALUES ('adavis11','Pass1234','amanda.davis@email.com'),('admin','Admin123','admin@daycare.com'),('bwilson12','Pass1234','brian.wilson@email.com'),('cmartinez13','Pass1234','clara.martinez@email.com'),('djohnson02','Staff456','david.johnson@daycare.com'),('dtaylor14','Pass1234','daniel.taylor@email.com'),('eanderson15','Pass1234','elena.anderson@email.com'),('ebrown04','Staff321','emily.brown@daycare.com'),('edehoyos','staff_pass456','edehoyos@email.com'),('fthomas16','Pass1234','frank.thomas@email.com'),('gjackson17','Pass1234','grace.jackson@email.com'),('hharris18','Pass1234','henry.harris@email.com'),('imartin19','Pass1234','isabella.martin@email.com'),('jsmith10','Care123','john.smith@email.com'),('jthompson20','Pass1234','jack.thompson@email.com'),('kgarcia21','Pass1234','karen.garcia@email.com'),('kwhite29','Pass1234','kevin.white@daycare.com'),('lrobertson22','Pass1234','liam.robertson@email.com'),('mclark23','Pass1234','mia.clark@email.com'),('mlopez01','Staff123','maria.lopez@daycare.com'),('msmith_staff','staff_pass456','mark.smith@daycare.com'),('nlewis24','Pass1234','nathan.lewis@email.com'),('olee25','Pass1234','olivia.lee@email.com'),('pwalker26','Pass1234','peter.walker@email.com'),('qhall27','Pass1234','quinn.hall@email.com'),('rallen28','Pass1234','rachel.allen@email.com'),('srodgers03','Staff789','sarah.rodgers@daycare.com');
/*!40000 ALTER TABLE `login_credentials` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `payment`
--

DROP TABLE IF EXISTS `payment`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `payment` (
  `Child_Firstname` varchar(50) NOT NULL,
  `Child_Lastname` varchar(50) NOT NULL,
  `PrimaryCTUsername` varchar(50) DEFAULT NULL,
  `Due_on` date DEFAULT NULL,
  `Amount_Due` decimal(10,2) DEFAULT NULL,
  `Paid_on` date DEFAULT NULL,
  `Amount_Paid` decimal(10,2) DEFAULT NULL,
  `Balance` decimal(10,2) DEFAULT NULL,
  PRIMARY KEY (`Child_Firstname`,`Child_Lastname`),
  KEY `PrimaryCTUsername` (`PrimaryCTUsername`),
  CONSTRAINT `payment_ibfk_1` FOREIGN KEY (`PrimaryCTUsername`) REFERENCES `caretakers_records` (`Username`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `payment`
--

LOCK TABLES `payment` WRITE;
/*!40000 ALTER TABLE `payment` DISABLE KEYS */;
INSERT INTO `payment` VALUES ('Abigail','Clark','mclark23','2026-11-01',550.00,NULL,0.00,550.00),('Aiden','Thomas','fthomas16','2026-11-01',600.00,NULL,0.00,600.00),('Alexander','Martinez','cmartinez13','2026-11-01',550.00,'2026-10-10',550.00,0.00),('Amelia','Davis','adavis11','2026-11-01',550.00,'2026-10-18',550.00,0.00),('Aria','Hall','qhall27','2026-11-01',550.00,'2026-10-15',550.00,0.00),('Benjamin','Walker','pwalker26','2026-11-01',600.00,NULL,0.00,600.00),('Charlotte','White','kwhite29','2026-11-01',550.00,NULL,0.00,550.00),('Ella','Lee','olee25','2026-11-01',550.00,'2026-10-19',550.00,0.00),('Emma','Smith','jsmith10','2026-11-01',600.00,'2026-10-15',600.00,0.00),('Ethan','Harris','hharris18','2026-11-01',600.00,'2026-10-14',600.00,0.00),('Evelyn','Garcia','kgarcia21','2026-11-01',550.00,'2026-10-17',250.00,300.00),('Harper','Martin','imartin19','2026-11-01',550.00,NULL,0.00,550.00),('Henry','Wilson','bwilson12','2026-11-01',600.00,'2026-10-14',600.00,0.00),('Jackson','Taylor','dtaylor14','2026-11-01',600.00,NULL,0.00,600.00),('James','Lewis','nlewis24','2026-11-01',600.00,'2026-10-13',600.00,0.00),('Leo','Doe',NULL,'2026-11-01',600.00,'2026-10-20',400.00,200.00),('Liam','Smith','jsmith10','2026-11-01',600.00,'2026-10-15',600.00,0.00),('Logan','Robertson','lrobertson22','2026-11-01',600.00,'2026-10-11',600.00,0.00),('Lucas','Anderson','eanderson15','2026-11-01',550.00,'2026-10-19',550.00,0.00),('Mason','Thompson','jthompson20','2026-11-01',600.00,'2026-10-16',600.00,0.00),('Mia','Jackson','gjackson17','2026-11-01',550.00,'2026-10-12',550.00,0.00),('Noah','Davis','adavis11','2026-11-01',550.00,'2026-10-18',300.00,250.00),('Oliver','Allen','rallen28','2026-11-01',600.00,'2026-10-18',600.00,0.00),('Olivia','Wilson','bwilson12','2026-11-01',600.00,NULL,0.00,600.00),('Sebastian','Taylor','dtaylor14','2026-11-01',600.00,NULL,0.00,600.00),('Sophia','Martinez','cmartinez13','2026-11-01',550.00,'2026-10-10',550.00,0.00);
/*!40000 ALTER TABLE `payment` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `staff_records`
--

DROP TABLE IF EXISTS `staff_records`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `staff_records` (
  `Username` varchar(50) NOT NULL,
  `Firstname` varchar(50) NOT NULL,
  `Lastname` varchar(50) NOT NULL,
  `Phone_Number` varchar(20) DEFAULT NULL,
  `Email` varchar(100) DEFAULT NULL,
  `Is_Archived` tinyint(1) DEFAULT '0',
  PRIMARY KEY (`Username`),
  CONSTRAINT `staff_records_ibfk_1` FOREIGN KEY (`Username`) REFERENCES `login_credentials` (`Username`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `staff_records`
--

LOCK TABLES `staff_records` WRITE;
/*!40000 ALTER TABLE `staff_records` DISABLE KEYS */;
INSERT INTO `staff_records` VALUES ('admin','Admin','User','214-555-0100','admin@daycare.com',0),('djohnson02','David','Johnson','214-555-0102','david.johnson@daycare.com',0),('ebrown04','Emily','Brown','214-555-0104','emily.brown@daycare.com',0),('edehoyos','Mark','Smith','214-555-0100','mark.smith@daycare.com',0),('mlopez01','Maria','Lopez','214-555-0101','new@gmail.com',0),('msmith_staff','Mark','Smith','214-555-0100','mark.smith@daycare.com',0),('srodgers03','Sarah','Rodgers','214-555-0103','sarah.rodgers@daycare.com',0);
/*!40000 ALTER TABLE `staff_records` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `user_removal_queue`
--

DROP TABLE IF EXISTS `user_removal_queue`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `user_removal_queue` (
  `Username` varchar(50) NOT NULL,
  `Firstname` varchar(50) DEFAULT NULL,
  `Lastname` varchar(50) DEFAULT NULL,
  `Email` varchar(100) DEFAULT NULL,
  `Phone_Number` varchar(20) DEFAULT NULL,
  `Mailing_Address` varchar(255) DEFAULT NULL,
  `RoleType` varchar(50) DEFAULT NULL,
  PRIMARY KEY (`Username`),
  CONSTRAINT `user_removal_queue_ibfk_1` FOREIGN KEY (`Username`) REFERENCES `login_credentials` (`Username`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `user_removal_queue`
--

LOCK TABLES `user_removal_queue` WRITE;
/*!40000 ALTER TABLE `user_removal_queue` DISABLE KEYS */;
INSERT INTO `user_removal_queue` VALUES ('adavis11','Amanda','Davis','amanda.davis@email.com','214-555-0202','102 Oak Ave, Dallas, TX','Caretaker'),('admin','Admin','User','admin@daycare.com','214-555-0100','100 Main St, Dallas, TX','Staff'),('bwilson12','Brian','Wilson','brian.wilson@email.com','214-555-0203','103 Elm St, Dallas, TX','Caretaker'),('cmartinez13','Clara','Martinez','clara.martinez@email.com','214-555-0204','104 Maple Rd, Dallas, TX','Caretaker'),('djohnson02','David','Johnson','david.johnson@daycare.com','214-555-0102','102 Main St, Dallas, TX','Staff'),('dtaylor14','Daniel','Taylor','daniel.taylor@email.com','214-555-0205','105 Cedar Blvd, Dallas, TX','Caretaker'),('eanderson15','Elena','Anderson','elena.anderson@email.com','214-555-0206','106 Birch Dr, Dallas, TX','Caretaker'),('ebrown04','Emily','Brown','emily.brown@daycare.com','214-555-0104','104 Willow Dr, Dallas, TX','Staff'),('fthomas16','Frank','Thomas','frank.thomas@email.com','214-555-0207','107 Spruce Ln, Dallas, TX','Caretaker'),('gjackson17','Grace','Jackson','grace.jackson@email.com','214-555-0208','108 Walnut St, Dallas, TX','Caretaker'),('hharris18','Henry','Harris','henry.harris@email.com','214-555-0209','109 Chestnut Ct, Dallas, TX','Caretaker'),('imartin19','Isabella','Martin','isabella.martin@email.com','214-555-0210','110 Ash Way, Dallas, TX','Caretaker'),('jsmith10','John','Smith','john.smith@email.com','214-555-0201','101 Pine St, Dallas, TX','Caretaker'),('jthompson20','Jack','Thompson','jack.thompson@email.com','214-555-0211','111 Cypress Ave, Dallas, TX','Caretaker'),('kgarcia21','Karen','Garcia','karen.garcia@email.com','214-555-0212','112 Magnolia St, Dallas, TX','Caretaker'),('kwhite29','Kevin','White','kevin.white@daycare.com','214-555-0220','120 Alder Way, Dallas, TX','Caretaker'),('lrobertson22','Liam','Robertson','liam.robertson@email.com','214-555-0213','113 Poplar Dr, Dallas, TX','Caretaker'),('mclark23','Mia','Clark','mia.clark@email.com','214-555-0214','114 Beech St, Dallas, TX','Caretaker'),('mlopez01','Maria','Lopez','maria.lopez@daycare.com','214-555-0101','101 Main St, Dallas, TX','Staff'),('nlewis24','Nathan','Lewis','nathan.lewis@email.com','214-555-0215','115 Willow Rd, Dallas, TX','Caretaker'),('olee25','Olivia','Lee','olivia.lee@email.com','214-555-0216','116 Sycamore St, Dallas, TX','Caretaker'),('pwalker26','Peter','Walker','peter.walker@email.com','214-555-0217','117 Hickory Ln, Dallas, TX','Caretaker'),('qhall27','Quinn','Hall','quinn.hall@email.com','214-555-0218','118 Redwood Dr, Dallas, TX','Caretaker'),('rallen28','Rachel','Allen','rachel.allen@email.com','214-555-0219','119 Pecan Ct, Dallas, TX','Caretaker'),('srodgers03','Sarah','Rodgers','sarah.rodgers@daycare.com','214-555-0103','103 Main St, Dallas, TX','Staff');
/*!40000 ALTER TABLE `user_removal_queue` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `user_request_queue`
--

DROP TABLE IF EXISTS `user_request_queue`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `user_request_queue` (
  `Firstname` varchar(50) NOT NULL,
  `Lastname` varchar(50) NOT NULL,
  `Email` varchar(100) DEFAULT NULL,
  `Phone_Number` varchar(20) DEFAULT NULL,
  `Mailing_Address` varchar(255) DEFAULT NULL,
  `RoleType` varchar(50) DEFAULT NULL,
  PRIMARY KEY (`Firstname`,`Lastname`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `user_request_queue`
--

LOCK TABLES `user_request_queue` WRITE;
/*!40000 ALTER TABLE `user_request_queue` DISABLE KEYS */;
INSERT INTO `user_request_queue` VALUES ('Alice','Chase','alice.chase@email.com','214-555-0319','219 Alder St, Dallas, TX','Caretaker'),('Bob','Dixon','bob.dixon@email.com','214-555-0320','220 Chestnut St, Dallas, TX','Caretaker'),('Cathy','Evans','cathy.evans@email.com','214-555-0321','221 Spruce St, Dallas, TX','Caretaker'),('David','Fox','david.fox@email.com','214-555-0322','222 Ridge St, Dallas, TX','Staff'),('Eva','Green','eva.green@email.com','214-555-0323','223 Valley St, Dallas, TX','Staff'),('Frank','Hill','frank.hill@email.com','214-555-0324','224 Brook St, Dallas, TX','Staff'),('Owen','Nelson','owen.nelson@email.com','214-555-0308','208 Walnut St, Dallas, TX','Caretaker'),('Penelope','Perez','penelope.perez@email.com','214-555-0309','209 Ash St, Dallas, TX','Caretaker'),('Quincy','Reed','quincy.reed@email.com','214-555-0310','210 Cypress St, Dallas, TX','Caretaker'),('Rachel','Scott','rachel.scott@email.com','214-555-0311','211 Magnolia St, Dallas, TX','Caretaker'),('Ruby','Miller','ruby.miller@email.com','214-555-0307','207 Birch St, Dallas, TX','Caretaker'),('Samuel','King','samuel.king@email.com','214-555-0306','206 Cedar St, Dallas, TX','Caretaker'),('Steven','Turner','steven.turner@email.com','214-555-0312','212 Poplar St, Dallas, TX','Caretaker'),('Tanya','Howard','tanya.howard@email.com','214-555-0305','205 Maple St, Dallas, TX','Caretaker'),('Tina','Vance','tina.vance@email.com','214-555-0313','213 Beech St, Dallas, TX','Caretaker'),('Ulysses','Grant','ulysses.grant@email.com','214-555-0304','204 Pine St, Dallas, TX','Caretaker'),('Victor','Wolf','victor.wolf@email.com','214-555-0314','214 Willow St, Dallas, TX','Caretaker'),('Victoria','Cook','victoria.cook@email.com','214-555-0303','203 Oak St, Dallas, TX','Caretaker'),('Wendy','Young','wendy.young@email.com','214-555-0315','215 Sycamore St, Dallas, TX','Caretaker'),('Wyatt','Baker','wyatt.baker@email.com','214-555-0302','202 Elm St, Dallas, TX','Caretaker'),('Xander','Zane','xander.zane@email.com','214-555-0316','216 Hickory St, Dallas, TX','Caretaker'),('Yara','Abbott','yara.abbott@email.com','214-555-0317','217 Redwood St, Dallas, TX','Caretaker'),('Zach','Turner','zach.turner@email.com','214-555-0221','125 Cedar Rd, Dallas, TX','Caretaker'),('Zack','Bates','zack.bates@email.com','214-555-0318','218 Pecan St, Dallas, TX','Caretaker'),('Zoe','Adams','zoe.adams@email.com','214-555-0301','201 Main St, Dallas, TX','Caretaker');
/*!40000 ALTER TABLE `user_request_queue` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-12-02 18:24:48
