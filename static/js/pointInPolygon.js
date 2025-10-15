// Ray casting algorithm for checking if a point is inside a polygon
// point: [lon, lat], polygon: [[lon, lat], ...]
function isPointInPolygon(point, polygon) {
    const x = point[0];
    const y = point[1];
    let inside = false;
    for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
        const xi = polygon[i][0], yi = polygon[i][1];
        const xj = polygon[j][0], yj = polygon[j][1];
        const intersect = ((yi > y) !== (yj > y)) &&
            (x < (xj - xi) * (y - yi) / (yj - yi + 0.0) + xi);
        if (intersect) inside = !inside;
    }
    return inside;
}

// Handle MultiPolygon or Polygon GeoJSON geometry
function pointInGeoJSONPolygon(point, geometry) {
    if (!geometry) return false;
    if (geometry.type === 'Polygon') {
        const [outerRing] = geometry.coordinates;
        return isPointInPolygon(point, outerRing);
    }
    if (geometry.type === 'MultiPolygon') {
        return geometry.coordinates.some(poly => isPointInPolygon(point, poly[0]));
    }
    return false;
}

window.pointInGeoJSONPolygon = pointInGeoJSONPolygon;

