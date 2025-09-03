// =============================================================
// KNN implementation for 2D proximity search (lat/lon)
// =============================================================

/**
 * @typedef {Object} GeoPoint
 * @property {number} lat         - Latitude
 * @property {number} lon         - Longitude
 * @property {number} hasService  - 1 if service is available, 0 if not
 */

/**
 * Convert degrees to radians
 * @param {number} deg
 * @returns {number}
 */
const toRad = deg => deg * Math.PI / 180;

/**
 * Calculate the Haversine distance in meters
 * @param {GeoPoint} a
 * @param {GeoPoint} b
 * @returns {number}
 */
const haversine = (a, b) => {
    const R     = 6371000;
    const dLat  = toRad(b.lat - a.lat);
    const dLon  = toRad(b.lon - a.lon);
    const lat1  = toRad(a.lat);
    const lat2  = toRad(b.lat);
    const x     = Math.sin(dLat / 2) ** 2 +
                  Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) ** 2;

    return 2 * R * Math.atan2(Math.sqrt(x), Math.sqrt(1 - x));
};
// =============================================================
// Find k nearest neighbors using the KNN algorithm
// =============================================================

/**
 * Search for k nearest neighbors
 * @param {GeoPoint[]} points - Array of known points
 * @param {GeoPoint} target   - The target point to search for
 * @param {number} k          - The number of neighbors to find
 * @returns {GeoPoint[]}
 */
const knnSearch = (points, target, k) => {
    // Calculate distances and sort by nearest
    const distances = points.map(p => ({
        point     : p,
        distance  : haversine(p, target)
    })).sort((a, b) => a.distance - b.distance);

    // Return the top k nearest neighbors
    return distances.slice(0, k).map(d => d.point);
};

/**
 * Estimate service availability using KNN
 * @param {GeoPoint} target - The target point to estimate
 * @param {GeoPoint[]} known - Array of known points
 * @param {number} k - Number of neighbors to consider
 * @returns {Object} - { method, decision, probability, neighbors }
 */
const estimateService = (target, known, k = 3) => {
    const neighbors = knnSearch(known, target, k);
    if (!neighbors.length) {
        return {
            method     : 'knn',
            decision   : 'unknown',
            probability: 0,
            neighbors  : []
        };
    }

    // Calculate the probability of service based on neighbors
    const total = neighbors.reduce((sum, n) => sum + n.hasService, 0);
    const probability = total / neighbors.length;

    return {
        method     : 'knn',
        decision   : probability > 0.5 ? 'available' : 'unavailable',
        probability,
        neighbors
    };
};

// =============================================================
// Example usage
// =============================================================

const knownPoints = [
    { lat: 38.8992, lon: -77.0399, hasService: 0 }, // 18th & N St NW
    { lat: 38.8997, lon: -77.0388, hasService: 1 }, // 18th & M St NW
    { lat: 38.9010, lon: -77.0410, hasService: 1 }  // 20th & O St NW
];

// New address - Central Dupont Circle area
const newAddress = { lat: 38.9000, lon: -77.0400 }; 

const result = estimateService(newAddress, knownPoints, 3);
console.log(result);