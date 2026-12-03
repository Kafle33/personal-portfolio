import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { CONTINENTS } from "../ui/continents-data";
import { NEPAL_BORDERS } from "../ui/nepal-data";

const GLOBE_RADIUS = 2;
const ORIGIN = { lat: 27.7172, lng: 85.324 };
const STUDY_LOCATION = { lat: 47.8095, lng: 13.055 };
const JOURNEY_DESTINATIONS = [
    { country: "Australia", city: "Brisbane", lat: -27.4698, lng: 153.0251, color: "#34d399", labelOffset: [-0.12, 0.08] as const, labelAlign: "center" as const },
    { country: "Austria", city: "Salzburg", lat: 47.8095, lng: 13.055, color: "#fbbf24", labelOffset: [0.08, 0.1] as const, labelAlign: "left" as const },
    { country: "France", city: "Vannes", lat: 47.6454701, lng: -2.7466531, color: "#c4b5fd", labelOffset: [-0.03, -0.05] as const, labelAlign: "right" as const },
] as const;
const IDLE_ROTATION_SPEED = 0.008;

const latLngToVector3 = (lat: number, lng: number, radius = GLOBE_RADIUS) => {
    const phi = ((90 - lat) * Math.PI) / 180;
    const theta = ((lng + 180) * Math.PI) / 180;
    return new THREE.Vector3(
        -radius * Math.sin(phi) * Math.cos(theta),
        radius * Math.cos(phi),
        radius * Math.sin(phi) * Math.sin(theta)
    );
};

/** All continent outlines merged into a single LineSegments draw call */
const ContinentLines = () => {
    const geometry = useMemo(() => {
        const positions: number[] = [];
        for (const polygon of CONTINENTS) {
            for (let i = 0; i < polygon.length - 1; i++) {
                const [lat1, lng1] = polygon[i];
                const [lat2, lng2] = polygon[i + 1];
                const a = latLngToVector3(lat1, lng1);
                const b = latLngToVector3(lat2, lng2);
                positions.push(a.x, a.y, a.z, b.x, b.y, b.z);
            }
        }
        const geo = new THREE.BufferGeometry();
        geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
        return geo;
    }, []);

    return (
        <lineSegments geometry={geometry}>
            <lineBasicMaterial color="#12c285" transparent opacity={0.55} />
        </lineSegments>
    );
};

/** Faint graticule every 30 degrees */
const Graticule = () => {
    const geometry = useMemo(() => {
        const positions: number[] = [];
        const push = (a: THREE.Vector3, b: THREE.Vector3) =>
            positions.push(a.x, a.y, a.z, b.x, b.y, b.z);
        for (let lat = -60; lat <= 60; lat += 30) {
            for (let lng = -180; lng < 180; lng += 5) {
                push(latLngToVector3(lat, lng), latLngToVector3(lat, lng + 5));
            }
        }
        for (let lng = -180; lng < 180; lng += 30) {
            for (let lat = -85; lat < 85; lat += 5) {
                push(latLngToVector3(lat, lng), latLngToVector3(lat + 5, lng));
            }
        }
        const geo = new THREE.BufferGeometry();
        geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
        return geo;
    }, []);

    return (
        <lineSegments geometry={geometry}>
            <lineBasicMaterial color="#12c285" transparent opacity={0.12} />
        </lineSegments>
    );
};

/** Great-circle arc sampled over the globe, with one restrained travelling marker. */
const Arc = ({ from, to, color, speed = 0.045, offset = 0, reducedMotion }: {
    from: { lat: number; lng: number };
    to: { lat: number; lng: number };
    color: string;
    speed?: number;
    offset?: number;
    reducedMotion: boolean;
}) => {
    const dotRef = useRef<THREE.Mesh>(null);

    const route = useMemo(() => {
        const start = latLngToVector3(from.lat, from.lng, 1).normalize();
        const end = latLngToVector3(to.lat, to.lng, 1).normalize();
        const angle = start.angleTo(end);
        const axis = new THREE.Vector3().crossVectors(start, end);
        if (axis.lengthSq() < 1e-12) {
            axis.crossVectors(start, Math.abs(start.x) < 0.9
                ? new THREE.Vector3(1, 0, 0)
                : new THREE.Vector3(0, 1, 0));
        }
        axis.normalize();
        const getPoint = (t: number) => {
            const direction = start.clone();
            if (angle > 1e-8) direction.applyAxisAngle(axis, angle * t);
            return direction.multiplyScalar(GLOBE_RADIUS + 0.025 + 0.12 * Math.sin(Math.PI * t));
        };
        const points = Array.from({ length: 97 }, (_, index) => getPoint(index / 96));
        const positions: number[] = [];
        for (let i = 0; i < points.length - 1; i++) {
            positions.push(
                points[i].x, points[i].y, points[i].z,
                points[i + 1].x, points[i + 1].y, points[i + 1].z
            );
        }
        const geometry = new THREE.BufferGeometry();
        geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
        return {
            geometry,
            getPoint,
        };
    }, [from.lat, from.lng, to.lat, to.lng]);

    useEffect(() => () => route.geometry.dispose(), [route]);

    useFrame(({ clock }) => {
        if (dotRef.current) {
            const t = reducedMotion ? offset : (clock.elapsedTime * speed + offset) % 1;
            dotRef.current.position.copy(route.getPoint(t));
        }
    });

    return (
        <group>
            <lineSegments geometry={route.geometry} renderOrder={2}>
                <lineBasicMaterial color={color} transparent opacity={0.48} depthWrite={false} />
            </lineSegments>
            <mesh ref={dotRef}>
                <sphereGeometry args={[0.022, 10, 10]} />
                <meshBasicMaterial color={color} />
            </mesh>
        </group>
    );
};

const NepalBoundary = () => {
    const geometry = useMemo(() => {
        const positions: number[] = [];
        for (const border of NEPAL_BORDERS) {
            for (let i = 0; i < border.length; i++) {
                const [lat1, lng1] = border[i];
                const [lat2, lng2] = border[(i + 1) % border.length];
                const a = latLngToVector3(lat1, lng1, GLOBE_RADIUS + 0.008);
                const b = latLngToVector3(lat2, lng2, GLOBE_RADIUS + 0.008);
                positions.push(a.x, a.y, a.z, b.x, b.y, b.z);
            }
        }
        const borderGeometry = new THREE.BufferGeometry();
        borderGeometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
        return borderGeometry;
    }, []);

    useEffect(() => () => geometry.dispose(), [geometry]);

    return (
        <lineSegments geometry={geometry} renderOrder={2}>
            <lineBasicMaterial color="#a5f3fc" transparent opacity={0.78} depthWrite={false} />
        </lineSegments>
    );
};

const CountryLabel = ({ lat, lng, label, offset, align }: {
    lat: number;
    lng: number;
    label: string;
    offset: readonly [number, number];
    align: CanvasTextAlign;
}) => {
    const groupRef = useRef<THREE.Group>(null);
    const texture = useMemo(() => {
        const canvas = document.createElement("canvas");
        canvas.width = 256;
        canvas.height = 64;
        const context = canvas.getContext("2d");
        if (!context) throw new Error("Unable to create the globe label canvas.");

        context.lineJoin = "round";
        context.lineWidth = 6;
        context.strokeStyle = "rgba(2, 8, 6, 0.92)";
        context.fillStyle = "#eafff6";
        context.font = "600 28px ui-monospace, SFMono-Regular, monospace";
        context.textAlign = align;
        context.textBaseline = "middle";
        const textX = align === "left" ? 128 : align === "right" ? 128 : canvas.width / 2;
        context.strokeText(label.toUpperCase(), textX, canvas.height / 2, canvas.width - 24);
        context.fillText(label.toUpperCase(), textX, canvas.height / 2, canvas.width - 24);

        const map = new THREE.CanvasTexture(canvas);
        map.colorSpace = THREE.SRGBColorSpace;
        return map;
    }, [align, label]);

    const anchor = useMemo(
        () => latLngToVector3(lat, lng, GLOBE_RADIUS + 0.04),
        [lat, lng]
    );
    const labelPosition = useMemo(() => {
        const latitude = THREE.MathUtils.degToRad(lat);
        const longitude = THREE.MathUtils.degToRad(lng);
        const east = new THREE.Vector3(-Math.sin(longitude), 0, -Math.cos(longitude));
        const north = new THREE.Vector3(
            -Math.sin(latitude) * Math.cos(longitude),
            Math.cos(latitude),
            Math.sin(latitude) * Math.sin(longitude)
        );
        return anchor.clone()
            .addScaledVector(east, offset[0])
            .addScaledVector(north, offset[1]);
    }, [anchor, lat, lng, offset]);
    useEffect(() => () => texture.dispose(), [texture]);

    useFrame(({ camera }) => {
        const group = groupRef.current;
        if (!group) return;
        const worldAnchor = anchor.clone();
        group.localToWorld(worldAnchor);
        group.visible = worldAnchor.normalize().dot(camera.position.clone().normalize()) > 0.02;
    });

    return (
        <group ref={groupRef}>
            <sprite position={labelPosition} scale={[label.length * 0.056 + 0.18, 0.18, 1]} renderOrder={4}>
                <spriteMaterial map={texture} transparent depthTest={false} depthWrite={false} />
            </sprite>
        </group>
    );
};

const LocationMarker = ({ lat, lng, color = "#12c285", size = 0.045 }: {
    lat: number; lng: number; color?: string; size?: number;
}) => {
    const position = useMemo(
        () => latLngToVector3(lat, lng, GLOBE_RADIUS + 0.02),
        [lat, lng]
    );
    return (
        <mesh position={position}>
            <sphereGeometry args={[size, 12, 12]} />
            <meshBasicMaterial color={color} />
        </mesh>
    );
};

const GlobeScene = ({ visitor, reducedMotion }: {
    visitor: { lat: number; lng: number } | null;
    reducedMotion: boolean;
}) => {
    const groupRef = useRef<THREE.Group>(null);
    const dragState = useRef({ dragging: false, lastX: 0, lastTime: 0, velocity: IDLE_ROTATION_SPEED });
    const { gl } = useThree();
    const initialRotation = useMemo(() => {
        const cameraDirection = new THREE.Vector3(0, 0.6, 5.2).normalize();
        const latitude = THREE.MathUtils.degToRad(ORIGIN.lat);
        const longitude = THREE.MathUtils.degToRad(ORIGIN.lng);
        const originDirection = latLngToVector3(ORIGIN.lat, ORIGIN.lng, 1).normalize();
        const north = new THREE.Vector3(
            -Math.sin(latitude) * Math.cos(longitude),
            Math.cos(latitude),
            Math.sin(latitude) * Math.sin(longitude)
        );
        const east = new THREE.Vector3(-Math.sin(longitude), 0, -Math.cos(longitude));
        const cameraUp = new THREE.Vector3(0, 1, 0)
            .addScaledVector(cameraDirection, -cameraDirection.y)
            .normalize();
        const cameraRight = new THREE.Vector3().crossVectors(cameraUp, cameraDirection).normalize();
        const sourceBasis = new THREE.Matrix4().makeBasis(east, north, originDirection);
        const cameraBasis = new THREE.Matrix4().makeBasis(cameraRight, cameraUp, cameraDirection);
        const rotation = cameraBasis.multiply(sourceBasis.transpose());
        return new THREE.Euler().setFromQuaternion(
            new THREE.Quaternion().setFromRotationMatrix(rotation)
        );
    }, []);

    // Drag on the canvas DOM element, not via raycast hits on the sphere —
    // raycast-based moves die the moment the cursor leaves the globe's
    // silhouette, which made dragging feel broken. Pointer capture keeps
    // the drag alive even outside the canvas.
    useEffect(() => {
        const el = gl.domElement;
        el.style.cursor = "grab";
        // Horizontal drags rotate; vertical swipes still scroll the page
        el.style.touchAction = "pan-y";

        const down = (e: PointerEvent) => {
            dragState.current.dragging = true;
            dragState.current.lastX = e.clientX;
            dragState.current.lastTime = e.timeStamp;
            el.setPointerCapture?.(e.pointerId);
            el.style.cursor = "grabbing";
        };
        const move = (e: PointerEvent) => {
            if (!dragState.current.dragging || !groupRef.current) return;
            const dx = e.clientX - dragState.current.lastX;
            const elapsed = Math.max(8, e.timeStamp - dragState.current.lastTime);
            dragState.current.lastX = e.clientX;
            dragState.current.lastTime = e.timeStamp;
            groupRef.current.rotation.y -= dx * 0.005;
            dragState.current.velocity = (-dx * 0.0009 * 1000) / elapsed;
        };
        const up = (e: PointerEvent) => {
            dragState.current.dragging = false;
            // releasePointerCapture throws if this id was never actually
            // captured (e.g. capture lost mid-drag) — guard defensively
            if (el.hasPointerCapture?.(e.pointerId)) {
                el.releasePointerCapture(e.pointerId);
            }
            el.style.cursor = "grab";
        };

        el.addEventListener("pointerdown", down);
        el.addEventListener("pointermove", move);
        el.addEventListener("pointerup", up);
        el.addEventListener("pointercancel", up);
        return () => {
            el.removeEventListener("pointerdown", down);
            el.removeEventListener("pointermove", move);
            el.removeEventListener("pointerup", up);
            el.removeEventListener("pointercancel", up);
        };
    }, [gl]);

    useFrame((_, delta) => {
        const group = groupRef.current;
        if (!group) return;
        if (!dragState.current.dragging) {
            // Ease back toward idle rotation speed after a drag
            const idle = reducedMotion ? 0 : IDLE_ROTATION_SPEED;
            dragState.current.velocity += (idle - dragState.current.velocity) * Math.min(1, delta * 3);
            group.rotation.y += dragState.current.velocity * delta;
        }
    });

    return (
        <group ref={groupRef} rotation={initialRotation}>
            {/* Occluder sphere hides back-side lines */}
            <mesh>
                <sphereGeometry args={[GLOBE_RADIUS - 0.015, 48, 48]} />
                <meshBasicMaterial color="#04120c" />
            </mesh>
            <ContinentLines />
            <Graticule />
            <NepalBoundary />

            <LocationMarker lat={ORIGIN.lat} lng={ORIGIN.lng} color="#a5f3fc" size={0.045} />
            <CountryLabel
                lat={ORIGIN.lat}
                lng={ORIGIN.lng}
                label="Nepal"
                offset={[0, 0.06]}
                align="center"
            />

            {JOURNEY_DESTINATIONS.map((destination, index) => (
                <group key={destination.country}>
                    <LocationMarker
                        lat={destination.lat}
                        lng={destination.lng}
                        color={destination.color}
                        size={0.04}
                    />
                    <Arc
                        from={ORIGIN}
                        to={destination}
                        color={destination.color}
                        speed={reducedMotion ? 0 : 0.045}
                        offset={index * 0.31}
                        reducedMotion={reducedMotion}
                    />
                    <CountryLabel
                        lat={destination.lat}
                        lng={destination.lng}
                        label={destination.country}
                        offset={destination.labelOffset}
                        align={destination.labelAlign}
                    />
                </group>
            ))}

            {visitor && (
                <group>
                    <LocationMarker lat={visitor.lat} lng={visitor.lng} color="#38bdf8" size={0.06} />
                    <Arc
                        from={visitor}
                        to={STUDY_LOCATION}
                        color="#38bdf8"
                        speed={reducedMotion ? 0 : 0.045}
                        reducedMotion={reducedMotion}
                    />
                </group>
            )}
        </group>
    );
};

const haversineKm = (a: { lat: number; lng: number }, b: { lat: number; lng: number }) => {
    const R = 6371;
    const dLat = ((b.lat - a.lat) * Math.PI) / 180;
    const dLng = ((b.lng - a.lng) * Math.PI) / 180;
    const s =
        Math.sin(dLat / 2) ** 2 +
        Math.cos((a.lat * Math.PI) / 180) * Math.cos((b.lat * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
    return Math.round(R * 2 * Math.atan2(Math.sqrt(s), Math.sqrt(1 - s)));
};

/**
 * Interactive Nepal-centred globe with journey arcs. Visitors can still plot
 * their own position and see the great-circle distance to Salzburg.
 */
const ContactGlobe = () => {
    const [visitor, setVisitor] = useState<{ lat: number; lng: number } | null>(null);
    const [geoState, setGeoState] = useState<"idle" | "locating" | "done" | "denied">("idle");
    const reducedMotion = typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const locate = () => {
        if (!navigator.geolocation) {
            setGeoState("denied");
            return;
        }
        setGeoState("locating");
        navigator.geolocation.getCurrentPosition(
            (pos) => {
                setVisitor({ lat: pos.coords.latitude, lng: pos.coords.longitude });
                setGeoState("done");
            },
            () => setGeoState("denied"),
            { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
        );
    };

    return (
        <div className="mb-16">
            <div className="relative h-[380px] sm:h-[440px] rounded-2xl overflow-hidden border border-border/60 bg-[#020806]/60">
                <Canvas
                    dpr={[1, 1.5]}
                    camera={{ position: [0, 0.6, 5.2], fov: 45 }}
                    gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
                >
                    <GlobeScene visitor={visitor} reducedMotion={reducedMotion} />
                </Canvas>

                {/* HUD */}
                <div className="absolute left-4 top-4 hidden font-mono text-[9px] uppercase tracking-[0.16em] text-primary/70 pointer-events-none select-none sm:block">
                    <div>Origin · Kathmandu, Nepal</div>
                    <div className="mt-1 text-emerald-300/80">Previous work · Brisbane, Australia</div>
                    <div className="mt-1 text-amber-300/80">Current study · Salzburg, Austria</div>
                    <div className="mt-1 text-violet-300/80">Year 2 · Vannes, France</div>
                </div>
                <div className="absolute bottom-4 left-4 right-4 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex max-w-[220px] flex-col gap-1">
                        <span className="font-mono text-[9px] tracking-[0.2em] text-muted-foreground/70 uppercase select-none">
                            Drag to rotate
                        </span>
                        <span className="font-mono text-[8px] leading-tight text-muted-foreground/50">
                            Boundary:{" "}
                            <a
                                href="https://www.geoboundaries.org/data/snapshots/1c423398df24ddf6e730b116567d2181c9782778d0459c3f3b76ca2f9f12b6bc/gbOpen/NPL/ADM0/geoBoundaries-NPL-ADM0_simplified.geojson"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="hover:text-muted-foreground/80"
                            >
                                geoBoundaries / Open Data Nepal
                            </a>
                            {" · "}
                            <a
                                href="https://creativecommons.org/licenses/by/4.0/"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="hover:text-muted-foreground/80"
                            >
                                CC BY 4.0
                            </a>
                        </span>
                    </div>
                    <div className="flex items-center gap-3">
                        {geoState === "done" && visitor && (
                            <span className="font-mono text-[10px] text-sky-400/90 bg-background/70 backdrop-blur-sm border border-sky-400/20 rounded-md px-2 py-1">
                                You ↔ Me: {haversineKm(visitor, STUDY_LOCATION).toLocaleString()} km
                            </span>
                        )}
                        {geoState === "denied" && (
                            <span className="font-mono text-[10px] text-muted-foreground">
                                Location unavailable
                            </span>
                        )}
                        <button
                            onClick={locate}
                            disabled={geoState === "locating"}
                            className="px-3 py-1.5 rounded-md font-mono text-[10px] tracking-wide uppercase bg-primary/10 text-primary border border-primary/30 hover:bg-primary/20 transition-colors disabled:opacity-50"
                        >
                            {geoState === "locating" ? "Acquiring fix…" : geoState === "done" ? "↻ Re-plot" : "📍 Plot my location"}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ContactGlobe;
