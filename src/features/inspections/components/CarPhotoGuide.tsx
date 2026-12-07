"use client";

import { cn } from "@/lib/utils";
import { useGuideAnimation } from "../hooks/useGuideAnimation";
import type { PhotoSlot } from "../models/TripInspection";

type Point = { x: number; y: number };

/** Where the renter stands for each side (the car seen from above, front at the top) and the edge they photograph. */
const views: Partial<Record<PhotoSlot, { camera: Point; edge: [Point, Point] }>> = {
  FRONT: { camera: { x: 100, y: 16 }, edge: [{ x: 68, y: 52 }, { x: 132, y: 52 }] },
  LEFT: { camera: { x: 22, y: 130 }, edge: [{ x: 68, y: 52 }, { x: 68, y: 208 }] },
  BACK: { camera: { x: 100, y: 244 }, edge: [{ x: 68, y: 208 }, { x: 132, y: 208 }] },
  RIGHT: { camera: { x: 178, y: 130 }, edge: [{ x: 132, y: 52 }, { x: 132, y: 208 }] },
};

type CarPhotoGuideProps = {
  /** The side to show; ignored while animating. */
  slot?: PhotoSlot;
  /** Walk the camera around the car (the guide screen). */
  animate?: boolean;
  className?: string;
};

/**
 * The car from above with the renter's phone where they should stand, its view on the side to photograph and that
 * side highlighted. Animated on the guide screen (front, left, back, right), fixed on each photo tile.
 */
export function CarPhotoGuide({ slot, animate = false, className }: CarPhotoGuideProps) {
  const shown = useGuideAnimation(animate, slot);

  return (
    <svg
      viewBox="0 0 200 260"
      role="img"
      aria-label={`Where to stand to photograph the ${shown?.toLowerCase() ?? "car"}`}
      className={cn("h-full w-full", className)}
    >
      {/* Wheels */}
      {[
        [60, 72],
        [132, 72],
        [60, 168],
        [132, 168],
      ].map(([x, y]) => (
        <rect key={`${x}-${y}`} x={x} y={y} width={8} height={26} rx={3} className="fill-foreground/70" />
      ))}
      {/* Body, windscreen, rear window, mirrors */}
      <rect x={68} y={52} width={64} height={156} rx={24} className="fill-card stroke-border" strokeWidth={3} />
      <rect x={76} y={88} width={48} height={24} rx={7} className="fill-accent/30" />
      <rect x={78} y={168} width={44} height={16} rx={5} className="fill-accent/30" />
      <rect x={80} y={114} width={40} height={52} rx={6} className="fill-muted" />
      <rect x={58} y={104} width={10} height={6} rx={2} className="fill-foreground/50" />
      <rect x={132} y={104} width={10} height={6} rx={2} className="fill-foreground/50" />
      <path d="M86 58 h28" className="stroke-primary/60" strokeWidth={3} strokeLinecap="round" />
      {(Object.keys(views) as PhotoSlot[]).map((side) => {
        const { camera, edge } = views[side]!;
        return (
          <g
            key={side}
            aria-hidden
            className={cn(
              "transition-opacity duration-500 ease-in-out",
              side === shown ? "opacity-100" : "opacity-0",
            )}
          >
            {/* What the phone sees, the side to photograph, and where to stand */}
            <polygon
              points={`${camera.x},${camera.y} ${edge[0].x},${edge[0].y} ${edge[1].x},${edge[1].y}`}
              className="fill-primary/10 stroke-primary/50"
              strokeDasharray="4 4"
              strokeWidth={1.5}
            />
            <line
              x1={edge[0].x}
              y1={edge[0].y}
              x2={edge[1].x}
              y2={edge[1].y}
              className="stroke-primary"
              strokeWidth={5}
              strokeLinecap="round"
            />
            <circle cx={camera.x} cy={camera.y} r={14} className="fill-primary" />
            <rect x={camera.x - 7} y={camera.y - 5} width={14} height={10} rx={2} className="fill-primary-foreground" />
            <circle cx={camera.x} cy={camera.y} r={3} className="fill-primary" />
          </g>
        );
      })}
    </svg>
  );
}
