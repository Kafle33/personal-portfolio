import nepalBoundarySource from "../../data/nepal-boundary.geojson?raw";

type Position = [number, number, ...number[]];
type BoundaryGeometry =
    | { type: "Polygon"; coordinates: Position[][] }
    | { type: "MultiPolygon"; coordinates: Position[][][] };

const boundary = JSON.parse(nepalBoundarySource) as {
    features?: Array<{ geometry?: BoundaryGeometry | null }>;
};
const geometry = boundary.features?.find((feature) => feature.geometry)?.geometry;

if (!geometry) {
    throw new Error("Nepal boundary GeoJSON does not contain a polygon geometry.");
}

const outerRings = geometry.type === "Polygon"
    ? [geometry.coordinates[0]]
    : geometry.coordinates.map((polygon) => polygon[0]);

if (outerRings.length === 0 || outerRings.some((ring) => !ring || ring.length < 4)) {
    throw new Error("Nepal boundary GeoJSON contains an invalid outer ring.");
}

// geoBoundaries gbOpen/NPL/ADM0 from Open Data Nepal (boundary year 2019), simplified
// for globe rendering with a 0.01-degree Douglas-Peucker tolerance.
// https://www.geoboundaries.org/data/snapshots/1c423398df24ddf6e730b116567d2181c9782778d0459c3f3b76ca2f9f12b6bc/gbOpen/NPL/ADM0/geoBoundaries-NPL-ADM0_simplified.geojson
// Licensed under CC BY 4.0: https://creativecommons.org/licenses/by/4.0/
export const NEPAL_BORDERS: [number, number][][] = outerRings.map((ring) =>
    ring.map(([longitude, latitude]) => [latitude, longitude])
);
