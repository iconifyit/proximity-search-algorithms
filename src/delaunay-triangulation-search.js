// =============================================================
// Delaunay Triangulation Search – Fully CommonJS-Compatible
// =============================================================

const containingTriangle = require('@kninnug/containing-triangle');
let Delaunator; // will import dynamically

// =============================================================
// Converts degrees to radians
// =============================================================
const toRad = (deg) => deg * Math.PI / 180;

// =============================================================
// Projects lat/lon to Cartesian (meters) — sufficient for city scale
// =============================================================
const project = (lat, lon) => {
    const R = 6371000;
    const x = lon * R * Math.cos(toRad(lat));
    const y = lat * R;
    return [x, y];
};

// =============================================================
// Finds the 3 known points forming the triangle containing the target
// =============================================================
/**
 * @param {{lat: number, lon: number}} target
 * @param {Array<{lat: number, lon: number, hasService: number}>} knownPoints
 * @returns {Array|null}
 */
const findNearbyPoints = async (target, knownPoints) => {
    if (!Delaunator) {
        Delaunator = (await import('delaunator'))
            .default;
    }

    const coords = knownPoints.map(p => project(p.lat, p.lon));
    const delaunay = Delaunator.from(coords);

    const id = containingTriangle(
        delaunay,
        ...project(target.lat, target.lon)
    );

    if (id < 0) {
        return null;
    }

    const i0 = delaunay.triangles[id * 3 + 0];
    const i1 = delaunay.triangles[id * 3 + 1];
    const i2 = delaunay.triangles[id * 3 + 2];

    return [knownPoints[i0], knownPoints[i1], knownPoints[i2]];
};

// =============================================================
// Estimate service based on triangle vote
// =============================================================
/**
 * @param {{lat: number, lon: number}} target
 * @param {Array<{lat: number, lon: number, hasService: number}>} knownPoints
 * @returns {Promise<Object>}
 */
const estimateService = async (target, knownPoints) => {
    const vertices = await findNearbyPoints(target, knownPoints);

    if (!vertices || vertices.length < 3) {
        return {
            method     : 'delaunay',
            decision   : 'unknown',
            probability: 0,
            vertices   : []
        };
    }

    const yesCount = vertices.reduce((sum, p) => sum + p.hasService, 0);
    const probability = yesCount / vertices.length;

    let decision = 'maybe';
    if (probability === 0) {
        decision = 'no';
    }
    else if (probability > 0.5) {
        decision = 'yes';
    }

    return {
        method     : 'delaunay',
        decision,
        probability,
        vertices
    };
};

// =============================================================
// Demo – wrap in async to call our async function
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

    const result = await estimateService(target, known);
    console.log(result);
})();