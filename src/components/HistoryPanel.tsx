import { motion, AnimatePresence } from "framer-motion";
import { Clock, Trash2, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { HistoryItem } from "@/lib/types";

interface HistoryPanelProps {
  items: HistoryItem[];
  onSelect: (item: HistoryItem) => void;
  onClear: () => void;
}

export default function HistoryPanel({ items, onSelect, onClear }: HistoryPanelProps) {
  if (items.length === 0) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.3 }}
      className="rounded-xl border border-border bg-card p-5 glow-border"
    >
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Clock className="h-4 w-4 text-muted-foreground" />
          <h3 className="font-display text-sm font-semibold uppercase tracking-wider text-muted-foreground">
            Recent
          </h3>
        </div>
        <Button variant="ghost" size="sm" onClick={onClear} className="h-7 gap-1 text-xs text-muted-foreground">
          <Trash2 className="h-3 w-3" />
          Clear
        </Button>
      </div>

      <div className="flex gap-3 overflow-x-auto pb-2">
        <AnimatePresence>
          {items.slice(0, 8).map((item) => (
            <motion.button
              key={item.id}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              onClick={() => onSelect(item)}
              className="group relative flex-shrink-0 overflow-hidden rounded-lg border border-border transition-all hover:border-primary/50 hover:glow-border-active"
              aria-label={`Reopen result from ${new Date(item.timestamp).toLocaleString()}`}
            >
              <img
                src={item.previewUrl}
                alt="Previous result"
                className="h-16 w-16 object-cover transition-transform group-hover:scale-105"
              />
              <div className="absolute inset-0 flex items-center justify-center bg-background/60 opacity-0 transition-opacity group-hover:opacity-100">
                <ExternalLink className="h-4 w-4 text-primary" />
              </div>
            </motion.button>
          ))}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
