const geohash = require('ngeohash');

/**
 * @typedef {Object} GeoPoint
 * @property {number} lat         - Latitude
 * @property {number} lon         - Longitude
 * @property {number} hasService  - 1 if service is available, 0 if not
 */

/**
 * Calculate the Haversine distance in meters
 *
 * @param {GeoPoint} a
 * @param {GeoPoint} b
 * @returns {number}
 */
const haversine = (a, b) => {
    const toRad = deg => deg * Math.PI / 180;
    const R     = 6371000;
    const dLat  = toRad(b.lat - a.lat);
    const dLon  = toRad(b.lon - a.lon);
    const lat1  = toRad(a.lat);
    const lat2  = toRad(b.lat);

    const x = Math.sin(dLat / 2) ** 2 +
              Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) ** 2;

    return 2 * R * Math.atan2(Math.sqrt(x), Math.sqrt(1 - x));
};

// =============================================================
// Build a spatial index using geohashes
// =============================================================

/**
 * Index known points by geohash
 *
 * @param {GeoPoint[]} points
 * @param {number} precision - Number of geohash characters
 * @returns {Object<string, GeoPoint[]>}
 */
const buildGeohashIndex = (points, precision = 6) => {
    const index = {};

    for (const point of points) {
        const hash = geohash.encode(point.lat, point.lon, precision);
        if (!index[hash]) {
            index[hash] = [];
        }
        index[hash].push(point);
    }

    return index;
};

/**
 * Find nearby points to a target using geohash neighbors
 *
 * @param {Object<string, GeoPoint[]>} index
 * @param {GeoPoint} target
 * @param {number} k                    - Number of neighbors to return
 * @param {number} precision            - Geohash precision level
 * @returns {GeoPoint[]}
 */
const findNearbyPoints = (index, target, k = 3, precision = 6) => {
    const targetHash = geohash.encode(target.lat, target.lon, precision);
    const neighbors  = geohash.neighbors(targetHash);
    neighbors.push(targetHash); // include center hash

    let candidates = [];

    for (const hash of neighbors) {
        if (index[hash]) {
            candidates = candidates.concat(index[hash]);
        }
    }

    // Sort by distance and return k nearest
    const sorted = candidates
        .map(point => ({ point, dist: haversine(point, target) }))
        .sort((a, b) => a.dist - b.dist);

    return sorted.slice(0, k).map(entry => entry.point);
};

/**
 * Given a target and geohash index, estimate service availability
 *
 * @param {Object<string, GeoPoint[]>} index
 * @param {GeoPoint} target
 * @param {number} k
 * @param {number} precision
 * @returns {{
 *   method: string,
 *   decision: string,
 *   probability: number,
 *   neighbors: GeoPoint[]
 * }}
 */
const estimateService = (index, target, k = 3, precision = 6) => {
    const nearbyPoints = findNearbyPoints(index, target, k, precision);

    if (!nearbyPoints.length) {
        return {
            method     : 'geohash',
            decision   : 'unknown',
            probability: 0,
            neighbors  : []
        };
    }

    const yesVotes = nearbyPoints.reduce((sum, pt) => sum + pt.hasService, 0);
    const prob     = yesVotes / nearbyPoints.length;

    let decision = 'maybe';
    if (prob === 0) {
        decision = 'no';
    }
    else if (prob > 0.5) {
        decision = 'yes';
    }

    return {
        method     : 'geohash',
        decision   : decision,
        probability: prob,
        neighbors  : nearbyPoints
    };
};

// =============================================================
    // Example Usage
// =============================================================
(async () => {
    const known = [
        { lat: 38.9005, lon: -77.0405, hasService: 1 },
        { lat: 38.8992, lon: -77.0399, hasService: 0 },
        { lat: 38.8997, lon: -77.0388, hasService: 1 },
        { lat: 38.9010, lon: -77.0410, hasService: 1 },
        { lat: 38.9020, lon: -77.0450, hasService: 0 }
    ];

    const target = { lat: 38.9000, lon: -77.0400 };
    const index = buildGeohashIndex(known);
    
    console.log(estimateService(index, target, 3, 6));
})();