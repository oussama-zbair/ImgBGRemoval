import { motion } from "framer-motion";
import { Slider } from "@/components/ui/slider";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { RefreshCw } from "lucide-react";
import type { ProcessingParams } from "@/lib/types";

interface ControlsPanelProps {
  params: ProcessingParams;
  onChange: (params: Partial<ProcessingParams>) => void;
  onReprocess: () => void;
  isProcessing: boolean;
}

export default function ControlsPanel({
  params,
  onChange,
  onReprocess,
  isProcessing,
}: ControlsPanelProps) {
  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.4, delay: 0.1 }}
      className="space-y-6 rounded-xl border border-border bg-card p-5 glow-border"
    >
      <h3 className="font-display text-sm font-semibold uppercase tracking-wider text-muted-foreground">
        Processing Controls
      </h3>

      {/* Threshold */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label htmlFor="threshold" className="text-sm text-foreground">
            Threshold
          </Label>
          <Input
            id="threshold-input"
            type="number"
            min={0}
            max={1}
            step={0.05}
            value={params.threshold}
            onChange={(e) =>
              onChange({ threshold: Math.max(0, Math.min(1, parseFloat(e.target.value) || 0)) })
            }
            disabled={isProcessing}
            className="h-7 w-16 text-center text-xs"
            aria-label="Threshold value"
          />
        </div>
        <Slider
          id="threshold"
          min={0}
          max={1}
          step={0.05}
          value={[params.threshold]}
          onValueChange={([v]) => onChange({ threshold: v })}
          disabled={isProcessing}
          aria-label="Threshold slider"
        />
      </div>

      {/* Feather */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label htmlFor="feather" className="text-sm text-foreground">
            Feather
          </Label>
          <Input
            id="feather-input"
            type="number"
            min={0}
            max={20}
            step={1}
            value={params.feather}
            onChange={(e) =>
              onChange({ feather: Math.max(0, Math.min(20, parseInt(e.target.value) || 0)) })
            }
            disabled={isProcessing}
            className="h-7 w-16 text-center text-xs"
            aria-label="Feather value"
          />
        </div>
        <Slider
          id="feather"
          min={0}
          max={20}
          step={1}
          value={[params.feather]}
          onValueChange={([v]) => onChange({ feather: v })}
          disabled={isProcessing}
          aria-label="Feather slider"
        />
      </div>

      {/* Reprocess */}
      <Button
        onClick={onReprocess}
        disabled={isProcessing}
        className="w-full gap-2"
        variant="secondary"
      >
        <RefreshCw className={`h-4 w-4 ${isProcessing ? "animate-spin" : ""}`} />
        {isProcessing ? "Processing…" : "Reprocess"}
      </Button>
    </motion.div>
  );
}
