-- SQL-220 Task 1: Schema DDL, constraints, sample inserts, and invalid JSON validation

CREATE DATABASE IF NOT EXISTS real_estate_db;
USE real_estate_db;

DROP TABLE IF EXISTS price_history;
DROP TABLE IF EXISTS listings;
DROP TABLE IF EXISTS agents;


CREATE TABLE agents (
    agent_id INT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    agency VARCHAR(100) NOT NULL
);


CREATE TABLE listings (
    listing_id INT PRIMARY KEY,
    agent_id INT NOT NULL,
    city VARCHAR(100) NOT NULL,
    locality VARCHAR(100) NOT NULL,
    bhk INT NOT NULL,
    area_sqft INT NOT NULL,
    listed_on DATE NOT NULL,
    status ENUM('ACTIVE', 'SOLD', 'WITHDRAWN') NOT NULL,
    amenities JSON,

    CONSTRAINT chk_listings_bhk CHECK (bhk BETWEEN 1 AND 6),
    CONSTRAINT chk_listings_area CHECK (area_sqft > 0),

    CONSTRAINT fk_listings_agent
        FOREIGN KEY (agent_id)
        REFERENCES agents(agent_id)
);


CREATE TABLE price_history (
    listing_id INT NOT NULL,
    changed_on DATE NOT NULL,
    price DECIMAL(15, 2) NOT NULL,

    CONSTRAINT pk_price_history
        PRIMARY KEY (listing_id, changed_on),

    CONSTRAINT chk_price_history_price CHECK (price > 0),

    CONSTRAINT fk_price_history_listing
        FOREIGN KEY (listing_id)
        REFERENCES listings(listing_id)
);


INSERT INTO agents (agent_id, name, agency) VALUES
(1, 'Harish', 'PrimeHomes'),
(2, 'Indu', 'PrimeHomes'),
(3, 'Jacob', 'KeyRealty');


INSERT INTO listings
    (listing_id, agent_id, city, locality, bhk, area_sqft,
     listed_on, status, amenities)
VALUES
(1, 1, 'Chennai', 'Velachery', 2, 1050,
 '2026-09-01', 'SOLD',
 '{"parking": true, "lift": true, "gym": false}'),

(2, 1, 'Chennai', 'Adyar', 3, 1620,
 '2026-09-15', 'ACTIVE',
 '{"parking": true, "lift": true, "gym": true, "pool": true}'),

(3, 2, 'Chennai', 'Velachery', 3, 1400,
 '2026-10-02', 'ACTIVE',
 '{"parking": true, "lift": false}'),

(4, 2, 'Chennai', 'Tambaram', 2, 980,
 '2026-10-20', 'ACTIVE',
 '{"parking": false}'),

(5, 3, 'Bengaluru', 'Whitefield', 2, 1180,
 '2026-08-10', 'SOLD',
 '{"parking": true, "lift": true, "gym": true}'),

(6, 3, 'Bengaluru', 'Whitefield', 3, 1550,
 '2026-11-05', 'ACTIVE',
 '{}'),

(7, 3, 'Bengaluru', 'HSR Layout', 2, 1100,
 '2026-11-20', 'WITHDRAWN',
 NULL);


INSERT INTO price_history (listing_id, changed_on, price) VALUES
(1, '2026-09-01', 8400000),
(1, '2026-10-10', 8100000),

(2, '2026-09-15', 21500000),
(2, '2026-11-01', 20500000),
(2, '2026-12-01', 19900000),

(3, '2026-10-02', 11200000),
(4, '2026-10-20', 5400000),
(5, '2026-08-10', 9800000),
(6, '2026-11-05', 14200000),
(7, '2026-11-20', 10500000);

-- SQL-220 Task 1: Verify inserted valid data
SELECT * FROM agents;
SELECT * FROM listings;
SELECT * FROM price_history;

-- SQL-220 Task 1: Show that inserting invalid JSON fails (expected MySQL ERROR 3140)
INSERT INTO listings
    (listing_id, agent_id, city, locality, bhk, area_sqft,
     listed_on, status, amenities)
VALUES
(8, 1, 'Chennai', 'OMR', 2, 1000,
 '2026-12-01', 'ACTIVE', '{"parking": true, "lift": }');
