// =============================================================
// KD-Tree implementation for 2D proximity search (lat/lon)
// =============================================================

/**
 * @typedef {Object} GeoPoint
 * @property {number} lat         - Latitude
 * @property {number} lon         - Longitude
 * @property {number} hasService  - 1 if service is available, 0 if not
 */
class KDNode {
    constructor(point, axis, left = null, right = null) {
        this.point  = point;
        this.axis   = axis;     // 0 for lat, 1 for lon
        this.left   = left;
        this.right  = right;
    }
}

/**
 * Build a KD-Tree from a list of geographic points
 *
 * @param {GeoPoint[]} points - Array of {lat, lon, hasService}
 * @param {number} depth      - Internal use for recursion
 * @returns {KDNode|null}
 */
const buildKDTree = (points, depth = 0) => {
    if (!points.length) return null;

    const axis   = depth % 2;
    const key    = axis === 0 ? 'lat' : 'lon';

    points.sort((a, b) => a[key] - b[key]);
    const median = Math.floor(points.length / 2);

    return new KDNode(
        points[median],
        axis,
        buildKDTree(points.slice(0, median), depth + 1),
        buildKDTree(points.slice(median + 1), depth + 1)
    );
};

// =============================================================
// Haversine formula for spherical distance between two points
// =============================================================

const toRad = deg => deg * Math.PI / 180;

/**
 * Calculate the Haversine distance in meters
 *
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
// Find k nearest neighbors using the KD-Tree
// =============================================================

/**
 * Search KD-Tree for k nearest neighbors
 *
 * @param {KDNode} node
 * @param {GeoPoint} target
 * @param {number} k
 * @param {Array} heap
 * @param {number} depth
 * @returns {{ point: GeoPoint, dist: number }[]}
 */
const findNearest = (node, target, k, heap = [], depth = 0) => {
    if (!node) return heap;

    const axis   = node.axis;
    const key    = axis === 0 ? 'lat' : 'lon';
    const diff   = target[key] - node.point[key];
    const [near, far] = diff < 0 ? [node.left, node.right] : [node.right, node.left];

    findNearest(near, target, k, heap, depth + 1);

    const dist = haversine(node.point, target);
    heap.push({ point: node.point, dist });

    heap.sort((a, b) => a.dist - b.dist);
    if (heap.length > k) heap.pop();

    if (Math.abs(diff) < heap[heap.length - 1]?.dist) {
        findNearest(far, target, k, heap, depth + 1);
    }

    return heap;
};

/**
 * Wrapper: Finds nearby points to a target using KD-Tree
 *
 * @param {KDNode} tree
 * @param {GeoPoint} target
 * @param {number} k
 * @returns {GeoPoint[]}
 */
const findNearbyPoints = (tree, target, k = 3) => {
    const nearest = findNearest(tree, target, k);
    return nearest.map(n => n.point);
};

/**
 * Given a target and KD-Tree, estimate service availability
 *
 * @param {KDNode} tree
 * @param {GeoPoint} target
 * @param {number} k
 * @returns {{
 *   method: string,
 *   decision: string,
 *   probability: number,
 *   neighbors: GeoPoint[]
 * }}
 */
const estimateService = (tree, target, k = 3) => {
    const nearbyPoints = findNearbyPoints(tree, target, k);

    if (!nearbyPoints.length) {
        return {
            method     : 'kd-tree',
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
        method     : 'kd-tree',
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
    const tree = buildKDTree(known);

    console.log(estimateService(tree, target, 3));
})();