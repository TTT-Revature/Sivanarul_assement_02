USE real_estate_db;

-- SQL-220 Task 2: Current price (latest price_history via ROW_NUMBER), price per sqft, and % drop from first price
WITH price_details AS (
    SELECT
        listing_id,
        changed_on,
        price,
        ROW_NUMBER() OVER (
            PARTITION BY listing_id
            ORDER BY changed_on DESC
        ) AS latest_rank,
        ROW_NUMBER() OVER (
            PARTITION BY listing_id
            ORDER BY changed_on ASC
        ) AS first_rank
    FROM price_history
),
current_prices AS (
    SELECT listing_id, price AS current_price
    FROM price_details
    WHERE latest_rank = 1
),
first_prices AS (
    SELECT listing_id, price AS first_price
    FROM price_details
    WHERE first_rank = 1
)
SELECT
    l.listing_id,
    l.city,
    l.locality,
    l.bhk,
    l.area_sqft,
    cp.current_price,
    ROUND(cp.current_price / l.area_sqft, 2) AS price_per_sqft,
    ROUND(
        ((fp.first_price - cp.current_price) / fp.first_price) * 100,
        2
    ) AS percentage_drop
FROM listings AS l
JOIN current_prices AS cp
    ON l.listing_id = cp.listing_id
JOIN first_prices AS fp
    ON l.listing_id = fp.listing_id
ORDER BY l.listing_id;


-- SQL-220 Task 3a: List ACTIVE listings with both parking and lift set to true (safe for {} and NULL)
SELECT
    listing_id,
    city,
    locality,
    amenities
FROM listings
WHERE status = 'ACTIVE'
  AND JSON_UNQUOTE(JSON_EXTRACT(amenities, '$.parking')) = 'true'
  AND JSON_UNQUOTE(JSON_EXTRACT(amenities, '$.lift')) = 'true';


-- SQL-220 Task 3b: Count listings per amenity set to true (safe for {} and NULL)
SELECT
    SUM(
        JSON_UNQUOTE(JSON_EXTRACT(amenities, '$.parking')) = 'true'
    ) AS parking_count,
    SUM(
        JSON_UNQUOTE(JSON_EXTRACT(amenities, '$.lift')) = 'true'
    ) AS lift_count,
    SUM(
        JSON_UNQUOTE(JSON_EXTRACT(amenities, '$.gym')) = 'true'
    ) AS gym_count,
    SUM(
        JSON_UNQUOTE(JSON_EXTRACT(amenities, '$.pool')) = 'true'
    ) AS pool_count
FROM listings;


-- SQL-220 Task 4: For ACTIVE listings, average price per sqft by city/locality and PERCENT_RANK within city
WITH current_prices AS (
    SELECT
        listing_id,
        price,
        ROW_NUMBER() OVER (
            PARTITION BY listing_id
            ORDER BY changed_on DESC
        ) AS rn
    FROM price_history
),
listing_prices AS (
    SELECT
        l.listing_id,
        l.city,
        l.locality,
        l.area_sqft,
        cp.price,
        cp.price / l.area_sqft AS price_per_sqft
    FROM listings AS l
    JOIN current_prices AS cp
        ON l.listing_id = cp.listing_id
    WHERE l.status = 'ACTIVE'
      AND cp.rn = 1
),
locality_average AS (
    SELECT
        city,
        locality,
        ROUND(AVG(price_per_sqft), 2) AS avg_price_per_sqft
    FROM listing_prices
    GROUP BY city, locality
)
SELECT
    lp.listing_id,
    lp.city,
    lp.locality,
    ROUND(lp.price_per_sqft, 2) AS price_per_sqft,
    la.avg_price_per_sqft,
    ROUND(
        PERCENT_RANK() OVER (
            PARTITION BY lp.city
            ORDER BY lp.price_per_sqft
        ),
        2
    ) AS city_percent_rank
FROM listing_prices AS lp
JOIN locality_average AS la
    ON lp.city = la.city
   AND lp.locality = la.locality
ORDER BY lp.city, lp.price_per_sqft;


-- SQL-220 Task 5: Create agent dashboard view (avg days on market for ACTIVE listings using DATEDIFF('2026-12-16', listed_on))
CREATE OR REPLACE VIEW vw_agent_dashboard AS
SELECT
    a.agent_id,
    a.name AS agent_name,
    a.agency,
    COUNT(l.listing_id) AS total_listings,
    SUM(CASE WHEN l.status = 'SOLD' THEN 1 ELSE 0 END) AS sold_listings,
    SUM(CASE WHEN l.status = 'ACTIVE' THEN 1 ELSE 0 END) AS active_listings,
    SUM(CASE WHEN l.status = 'WITHDRAWN' THEN 1 ELSE 0 END) AS withdrawn_listings,
    ROUND(
        AVG(
            CASE
                WHEN l.status = 'ACTIVE'
                THEN DATEDIFF('2026-12-16', l.listed_on)
            END
        ),
        2
    ) AS avg_days_on_market
FROM agents AS a
LEFT JOIN listings AS l
    ON a.agent_id = l.agent_id
GROUP BY
    a.agent_id,
    a.name,
    a.agency;

-- SQL-220 Task 5: Query agent dashboard view
SELECT *
FROM vw_agent_dashboard
ORDER BY agent_id;
