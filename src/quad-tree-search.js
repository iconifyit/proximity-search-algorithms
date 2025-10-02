// =============================================================
// Quadtree for 2D spatial partitioning (lat/lon)
// =============================================================

/**
 * Quadtree node class for spatial indexing.
 */
class QuadTreeNode {
    constructor(boundary, capacity = 4) {
        this.boundary = boundary; // { x, y, w, h }
        this.capacity = capacity;
        this.points   = [];
        this.divided  = false;
    }

    /**
     * Inserts a point into the Quadtree.
     * @param {Object} point - { lat, lon, hasService }
     * @returns {boolean} - True if inserted
     */
    insert(point) {
        const x = projectX(point);
        const y = projectY(point);

        if (!this.contains(x, y)) return false;

        if (this.points.length < this.capacity) {
            this.points.push({ ...point, x, y });
            return true;
        }

        if (!this.divided) {
            this.subdivide();
        }

        return (
            this.northeast.insert(point) ||
            this.northwest.insert(point) ||
            this.southeast.insert(point) ||
            this.southwest.insert(point)
        );
    }

    /**
     * Checks whether a point is inside this node boundary.
     */
    contains(x, y) {
        return (
            x >= this.boundary.x - this.boundary.w &&
            x <= this.boundary.x + this.boundary.w &&
            y >= this.boundary.y - this.boundary.h &&
            y <= this.boundary.y + this.boundary.h
        );
    }

    /**
     * Subdivides the current node into four child quadrants.
     */
    subdivide() {
        const { x, y, w, h } = this.boundary;
        const hw = w / 2;
        const hh = h / 2;

        this.northeast = new QuadTreeNode({ x: x + hw, y: y - hh, w: hw, h: hh }, this.capacity);
        this.northwest = new QuadTreeNode({ x: x - hw, y: y - hh, w: hw, h: hh }, this.capacity);
        this.southeast = new QuadTreeNode({ x: x + hw, y: y + hh, w: hw, h: hh }, this.capacity);
        this.southwest = new QuadTreeNode({ x: x - hw, y: y + hh, w: hw, h: hh }, this.capacity);

        this.divided = true;
    }

    /**
     * Queries the tree for points within a given radius from center.
     * @param {Object} center - { x, y }
     * @param {number} radius - search radius (meters)
     * @param {Array} found - accumulator array for results
     */
    queryRadius(center, radius, found = []) {
        if (!this.intersectsCircle(center, radius)) return found;

        for (const pt of this.points) {
            const dx = pt.x - center.x;
            const dy = pt.y - center.y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            if (dist <= radius) {
                found.push(pt);
            }
        }

        if (this.divided) {
            this.northwest.queryRadius(center, radius, found);
            this.northeast.queryRadius(center, radius, found);
            this.southwest.queryRadius(center, radius, found);
            this.southeast.queryRadius(center, radius, found);
        }

        return found;
    }

    /**
     * Determines if a bounding box intersects with a circle (for radius queries).
     */
    intersectsCircle(center, radius) {
        const { x, y, w, h } = this.boundary;
        const xDist = Math.abs(center.x - x);                                                                                                                                                                                                                                                  
        const yDist = Math.abs(center.y - y);

                                                                                                                                                                                                                                                                                 const edges = (xDist - w) ** 2 + (yDist - h) ** 2;
        if (xDist > radius + w || yDist > radius + h) return false;
        if (xDist <= w || yDist <= h) return true;

        return edges <= radius * radius;
    }
}

// =============================================================
// Coordinate projection (convert lat/lon to meters)
// =============================================================

const R     = 6371000;
const toRad = deg => deg * Math.PI / 180;

const projectX = ({ lon, lat }) => R * toRad(lon) * Math.cos(toRad(lat));
const projectY = ({ lat }) => R * toRad(lat);

// =============================================================
// Spatial search using Quadtree
// =============================================================

/**
 * Builds a Quadtree and finds neighbors within radius.
 * @param {Array} known - list of known addresses { lat, lon, hasService }
 * @param {Object} target - { lat, lon }
 * @param {number} radius - radius in meters
 * @returns {Array} - nearby points
 */
const findNearbyPoints = (known, target, radius = 400) => {
    const originX = projectX(target);
    const originY = projectY(target);

    const root = new QuadTreeNode({ x: originX, y: originY, w: 1000, h: 1000 });
    known.forEach(p => root.insert(p));

    return root.queryRadius({ x: originX, y: originY }, radius);
};

/**
 * Uses neighbor voting to estimate if the target has service.
 * @param {Object} target - { lat, lon }
 * @param {Array} known - list of known points { lat, lon, hasService }
 * @returns {Object} - decision, probability, neighbors
 */
const estimateService = (target, known) => {
    const nearby = findNearbyPoints(known, target, 400);
    if (!nearby.length) {
        return {
            method     : 'quadtree',
            decision   : 'unknown',
            probability: 0,
            neighbors  : []
        };
    }

    const yesVotes = nearby.reduce((sum, n) => sum + n.hasService, 0);
    const prob     = yesVotes / nearby.length;

    let decision = 'maybe';
    if (prob === 0) {
        decision = 'no';
    }
    else if (prob > 0.5) {
        decision = 'yes';
    }

    return {
        method     : 'quadtree',
        decision,
        probability: prob,
        neighbors  : nearby.map(({ lat, lon, hasService }) => ({ lat, lon, hasService }))
    };
};

// =============================================================
// Example usage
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

    console.log(estimateService(target, known));
})();
