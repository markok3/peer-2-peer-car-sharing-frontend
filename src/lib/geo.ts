/** A point on the map, in degrees. */
export type LatLng = { latitude: number; longitude: number };

/** The edges of a map view, in degrees. */
export type GeoBounds = { west: number; south: number; east: number; north: number };

const EARTH_RADIUS_KM = 6371.0088;

const toRadians = (degrees: number) => (degrees * Math.PI) / 180;

/** Great-circle (haversine) distance in kilometres, the same formula the backend uses. */
export function distanceKm(from: LatLng, to: LatLng): number {
  const dLat = toRadians(to.latitude - from.latitude);
  const dLon = toRadians(to.longitude - from.longitude);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRadians(from.latitude)) * Math.cos(toRadians(to.latitude)) * Math.sin(dLon / 2) ** 2;
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.sqrt(a));
}

export function isInBounds(point: LatLng, bounds: GeoBounds): boolean {
  return (
    point.latitude >= bounds.south &&
    point.latitude <= bounds.north &&
    point.longitude >= bounds.west &&
    point.longitude <= bounds.east
  );
}

const KM_PER_DEGREE_LATITUDE = 111.32;

/** The box around a point that reaches `radiusKm` north, south, east and west. */
export function boundsAround(center: LatLng, radiusKm: number): GeoBounds {
  const latDelta = radiusKm / KM_PER_DEGREE_LATITUDE;
  const lonDelta = radiusKm / (KM_PER_DEGREE_LATITUDE * Math.max(Math.cos(toRadians(center.latitude)), 0.01));
  return {
    west: center.longitude - lonDelta,
    south: center.latitude - latDelta,
    east: center.longitude + lonDelta,
    north: center.latitude + latDelta,
  };
}
