import { motion } from "framer-motion";
import { AlertCircle, WifiOff, ServerCrash, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { AppError } from "@/lib/types";

interface ErrorDisplayProps {
  error: AppError;
  onRetry: () => void;
  onReset: () => void;
}

const iconMap = {
  size: AlertCircle,
  rate: Clock,
  network: WifiOff,
  server: ServerCrash,
  validation: AlertCircle,
};

export default function ErrorDisplay({ error, onRetry, onReset }: ErrorDisplayProps) {
  const Icon = iconMap[error.type];

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="flex flex-col items-center gap-4 rounded-xl border border-destructive/30 bg-destructive/5 p-8 text-center"
    >
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-destructive/10">
        <Icon className="h-6 w-6 text-destructive" />
      </div>
      <div>
        <h3 className="text-lg font-semibold text-foreground">{error.title}</h3>
        <p className="mt-1 text-sm text-muted-foreground">{error.message}</p>
      </div>
      <div className="flex gap-3">
        <Button onClick={onRetry} variant="secondary" size="sm">
          {error.action}
        </Button>
        <Button onClick={onReset} variant="ghost" size="sm">
          Start Over
        </Button>
      </div>
    </motion.div>
  );
}
