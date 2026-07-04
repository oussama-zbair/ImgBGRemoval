import { motion } from "framer-motion";

interface ProcessingOverlayProps {
  stage: "uploading" | "processing" | "finalizing";
  previewUrl?: string;
}

const stageLabels = {
  uploading: "Uploading your image…",
  processing: "Removing background…",
  finalizing: "Finalizing result…",
};

const stageProgress = {
  uploading: 25,
  processing: 60,
  finalizing: 90,
};

export default function ProcessingOverlay({ stage, previewUrl }: ProcessingOverlayProps) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-6"
    >
      {/* Preview shimmer */}
      <div className="relative aspect-video w-full overflow-hidden rounded-xl border border-border">
        {previewUrl ? (
          <img
            src={previewUrl}
            alt="Processing preview"
            className="h-full w-full object-contain opacity-40"
          />
        ) : (
          <div className="shimmer h-full w-full" />
        )}
        <div className="absolute inset-0 flex items-center justify-center backdrop-blur-sm">
          <div className="flex flex-col items-center gap-3">
            <div className="relative h-10 w-10">
              <motion.div
                className="absolute inset-0 rounded-full border-2 border-primary/30"
                animate={{ scale: [1, 1.3, 1], opacity: [0.5, 0, 0.5] }}
                transition={{ duration: 1.5, repeat: Infinity }}
              />
              <motion.div
                className="absolute inset-0 rounded-full border-2 border-t-primary border-r-transparent border-b-transparent border-l-transparent"
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
              />
            </div>
            <p className="text-sm font-medium text-foreground">{stageLabels[stage]}</p>
          </div>
        </div>
      </div>

      {/* Progress bar */}
      <div className="h-1 w-full overflow-hidden rounded-full bg-muted">
        <motion.div
          className="h-full rounded-full bg-primary"
          initial={{ width: "0%" }}
          animate={{ width: `${stageProgress[stage]}%` }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        />
      </div>
    </motion.div>
  );
}
