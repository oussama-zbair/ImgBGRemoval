import { useState, useRef, useCallback, useEffect } from "react";
import { motion } from "framer-motion";
import { GripVertical } from "lucide-react";

interface CompareSliderProps {
  beforeSrc: string;
  afterSrc: string;
  beforeLabel?: string;
  afterLabel?: string;
  bgStyle?: string;
  bgColor?: string;
}

const SNAP_POINTS = [25, 50, 75];
const SNAP_THRESHOLD = 5;

export default function CompareSlider({
  beforeSrc,
  afterSrc,
  beforeLabel = "Original",
  afterLabel = "Result",
  bgStyle = "checkerboard",
  bgColor,
}: CompareSliderProps) {
  const [position, setPosition] = useState(50);
  const [isDragging, setIsDragging] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const getPosition = useCallback((clientX: number) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return 50;
    let pct = ((clientX - rect.left) / rect.width) * 100;
    pct = Math.max(0, Math.min(100, pct));
    for (const snap of SNAP_POINTS) {
      if (Math.abs(pct - snap) < SNAP_THRESHOLD) return snap;
    }
    return pct;
  }, []);

  const handlePointerDown = useCallback((e: React.PointerEvent) => {
    e.preventDefault();
    setIsDragging(true);
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
  }, []);

  const handlePointerMove = useCallback(
    (e: React.PointerEvent) => {
      if (!isDragging) return;
      setPosition(getPosition(e.clientX));
    },
    [isDragging, getPosition]
  );

  const handlePointerUp = useCallback(() => {
    setIsDragging(false);
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") setPosition((p) => Math.max(0, p - 2));
      if (e.key === "ArrowRight") setPosition((p) => Math.min(100, p + 2));
    };
    el.addEventListener("keydown", handleKeyDown);
    return () => el.removeEventListener("keydown", handleKeyDown);
  }, []);

  const afterBgStyle: React.CSSProperties =
    bgStyle === "checkerboard"
      ? {}
      : { backgroundColor: bgColor || (bgStyle === "black" ? "#000" : "#fff") };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.97 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.4 }}
      ref={containerRef}
      tabIndex={0}
      role="slider"
      aria-label="Compare before and after"
      aria-valuenow={Math.round(position)}
      aria-valuemin={0}
      aria-valuemax={100}
      className="relative aspect-video w-full select-none overflow-hidden rounded-xl border border-border glow-border focus:outline-none focus:ring-2 focus:ring-ring"
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
    >
      {/* After (bottom layer) */}
      <div
        className={`absolute inset-0 ${bgStyle === "checkerboard" ? "checkerboard" : ""}`}
        style={afterBgStyle}
      >
        <img
          src={afterSrc}
          alt={afterLabel}
          className="h-full w-full object-cover pointer-events-none"
          draggable={false}
        />
      </div>

      {/* Before (clipped) */}
      <div
        className="absolute inset-0"
        style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
      >
        <img
          src={beforeSrc}
          alt={beforeLabel}
          className="h-full w-full object-cover pointer-events-none"
          draggable={false}
        />
      </div>

      {/* Divider */}
      <div
        className="absolute top-0 bottom-0 z-10 w-0.5 bg-primary/80"
        style={{ left: `${position}%`, transform: "translateX(-50%)" }}
      >
        <div
          onPointerDown={handlePointerDown}
          className={`absolute top-1/2 left-1/2 flex h-10 w-10 -translate-x-1/2 -translate-y-1/2 cursor-grab items-center justify-center rounded-full border-2 border-primary bg-background/90 shadow-lg backdrop-blur-sm transition-transform ${isDragging ? "scale-110 cursor-grabbing" : "hover:scale-105"}`}
        >
          <GripVertical className="h-4 w-4 text-primary" />
        </div>
      </div>

      {/* Labels */}
      <div className="absolute top-3 left-3 rounded-md bg-background/70 px-2 py-1 text-xs font-medium text-foreground backdrop-blur-sm">
        {beforeLabel}
      </div>
      <div className="absolute top-3 right-3 rounded-md bg-background/70 px-2 py-1 text-xs font-medium text-foreground backdrop-blur-sm">
        {afterLabel}
      </div>
    </motion.div>
  );
}
