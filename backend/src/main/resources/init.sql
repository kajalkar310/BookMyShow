-- BookMyShow seed data
-- This file runs once when the Docker MySQL container is first created

-- Insert cities
INSERT IGNORE INTO cities (id, name, state) VALUES
  (1, 'Mumbai', 'Maharashtra'),
  (2, 'Delhi', 'Delhi'),
  (3, 'Bangalore', 'Karnataka'),
  (4, 'Chennai', 'Tamil Nadu'),
  (5, 'Hyderabad', 'Telangana'),
  (6, 'Kolkata', 'West Bengal'),
  (7, 'Pune', 'Maharashtra'),
  (8, 'Ahmedabad', 'Gujarat');

-- Insert theatres
INSERT IGNORE INTO theatres (id, name, address, city_id) VALUES
  (1, 'PVR Cinemas BKC', 'Bandra Kurla Complex, Mumbai', 1),
  (2, 'INOX Nariman Point', 'Marine Lines, Mumbai', 1),
  (3, 'Cinepolis Vasant Kunj', 'Vasant Kunj, New Delhi', 2),
  (4, 'PVR Forum Mall', 'Koramangala, Bangalore', 3),
  (5, 'SPI Cinemas', 'Anna Salai, Chennai', 4);

-- Insert screens
INSERT IGNORE INTO screens (id, name, total_seats, theatre_id) VALUES
  (1, 'Screen 1 - IMAX', 200, 1),
  (2, 'Screen 2 - 4DX', 120, 1),
  (3, 'Screen 3', 160, 1),
  (4, 'Screen 1', 180, 2),
  (5, 'Screen 2', 150, 2),
  (6, 'Screen 1 - IMAX', 220, 3),
  (7, 'Screen 2', 140, 4),
  (8, 'Screen 1', 170, 5);

-- Insert seats for Screen 1 (IMAX, 200 seats: rows A-J, 20 seats per row)
-- Rows A-D: REGULAR, E-G: PREMIUM, H-J: VIP
INSERT IGNORE INTO seats (screen_id, row_name, seat_number, seat_type)
SELECT 1, r.row_name, n.num,
  CASE WHEN r.row_name IN ('A','B','C','D') THEN 'REGULAR'
       WHEN r.row_name IN ('E','F','G') THEN 'PREMIUM'
       ELSE 'VIP' END
FROM
  (SELECT 'A' AS row_name UNION SELECT 'B' UNION SELECT 'C' UNION SELECT 'D'
   UNION SELECT 'E' UNION SELECT 'F' UNION SELECT 'G'
   UNION SELECT 'H' UNION SELECT 'I' UNION SELECT 'J') r
  CROSS JOIN
  (SELECT 1 AS num UNION SELECT 2 UNION SELECT 3 UNION SELECT 4 UNION SELECT 5
   UNION SELECT 6 UNION SELECT 7 UNION SELECT 8 UNION SELECT 9 UNION SELECT 10
   UNION SELECT 11 UNION SELECT 12 UNION SELECT 13 UNION SELECT 14 UNION SELECT 15
   UNION SELECT 16 UNION SELECT 17 UNION SELECT 18 UNION SELECT 19 UNION SELECT 20) n
ON DUPLICATE KEY UPDATE seat_type = seat_type;

-- Insert actors
INSERT IGNORE INTO actors (id, name, bio) VALUES
  (1, 'Shah Rukh Khan', 'Bollywood superstar known as King Khan'),
  (2, 'Deepika Padukone', 'Leading actress of Bollywood'),
  (3, 'Ranveer Singh', 'High-energy Bollywood actor'),
  (4, 'Alia Bhatt', 'Award-winning actress and filmmaker'),
  (5, 'Ranbir Kapoor', 'Acclaimed actor from the Kapoor dynasty'),
  (6, 'Kareena Kapoor', 'Bebo of Bollywood'),
  (7, 'Hrithik Roshan', 'Greek God of Bollywood'),
  (8, 'Katrina Kaif', 'Bollywood actress and model');
