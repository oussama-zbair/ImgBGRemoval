import { motion } from "framer-motion";
import { Download, Copy, RotateCcw, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { OUTPUT_FORMATS, BACKGROUND_PRESETS } from "@/lib/constants";
import { sanitizeFilename, isValidHexColor } from "@/lib/validators";
import { downloadFile } from "@/lib/download";
import { useState } from "react";
import type { ProcessingParams } from "@/lib/types";

interface ResultsPanelProps {
  params: ProcessingParams;
  onChange: (params: Partial<ProcessingParams>) => void;
  downloadUrl: string;
  onReset: () => void;
  previewBg: string;
  previewColor: string;
  onPreviewBgChange: (bg: string) => void;
  onPreviewColorChange: (color: string) => void;
  isProcessing: boolean;
}

export default function ResultsPanel({
  params,
  onChange,
  downloadUrl,
  onReset,
  previewBg,
  previewColor,
  onPreviewBgChange,
  onPreviewColorChange,
  isProcessing,
}: ResultsPanelProps) {
  const [copied, setCopied] = useState(false);
  const [downloading, setDownloading] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(downloadUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = async () => {
    setDownloading(true);
    try {
      await downloadFile(downloadUrl, `${sanitizeFilename(params.filename)}.${params.outputFormat}`);
    } finally {
      setDownloading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.4, delay: 0.2 }}
      className="space-y-5 rounded-xl border border-border bg-card p-5 glow-border"
    >
      <h3 className="font-display text-sm font-semibold uppercase tracking-wider text-muted-foreground">
        Export
      </h3>

      {/* Background Preview */}
      <div className="space-y-2">
        <Label className="text-sm text-foreground">Preview Background</Label>
        <div className="flex gap-2">
          {BACKGROUND_PRESETS.map((preset) => (
            <button
              key={preset.value}
              onClick={() => onPreviewBgChange(preset.value)}
              className={`h-8 w-8 rounded-lg border-2 transition-all ${
                previewBg === preset.value
                  ? "border-primary scale-110"
                  : "border-border hover:border-muted-foreground/40"
              } ${preset.value === "checkerboard" ? "checkerboard" : ""}`}
              style={
                preset.value !== "checkerboard" && preset.value !== "custom"
                  ? { backgroundColor: preset.color }
                  : preset.value === "custom"
                  ? { backgroundColor: previewColor || "#ff6b6b" }
                  : undefined
              }
              aria-label={preset.label}
              title={preset.label}
            />
          ))}
          {previewBg === "custom" && (
            <Input
              type="color"
              value={previewColor || "#ff6b6b"}
              onChange={(e) => onPreviewColorChange(e.target.value)}
              className="h-8 w-12 cursor-pointer rounded-lg border-border p-0"
              aria-label="Custom background color"
            />
          )}
        </div>
      </div>

      {/* Filename */}
      <div className="space-y-2">
        <Label htmlFor="filename" className="text-sm text-foreground">
          Filename
        </Label>
        <Input
          id="filename"
          value={params.filename}
          onChange={(e) => onChange({ filename: sanitizeFilename(e.target.value) })}
          placeholder="my-image"
          disabled={isProcessing}
          maxLength={100}
        />
      </div>

      {/* Format */}
      <div className="space-y-2">
        <Label className="text-sm text-foreground">Format</Label>
        <Select
          value={params.outputFormat}
          onValueChange={(v) => onChange({ outputFormat: v as ProcessingParams["outputFormat"] })}
          disabled={isProcessing}
        >
          <SelectTrigger aria-label="Output format">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {OUTPUT_FORMATS.map((f) => (
              <SelectItem key={f.value} value={f.value}>
                {f.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* JPG bg color */}
      {params.outputFormat === "jpg" && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          exit={{ opacity: 0, height: 0 }}
          className="space-y-2"
        >
          <Label className="text-sm text-foreground">JPG Background</Label>
          <div className="flex items-center gap-2">
            <Input
              type="color"
              value={params.bgColor.startsWith("#") ? params.bgColor : "#ffffff"}
              onChange={(e) => {
                if (isValidHexColor(e.target.value)) onChange({ bgColor: e.target.value });
              }}
              className="h-9 w-12 cursor-pointer p-0"
              aria-label="JPG background color"
            />
            <Input
              value={params.bgColor}
              onChange={(e) => onChange({ bgColor: e.target.value })}
              className="font-mono text-xs"
              maxLength={7}
              disabled={isProcessing}
            />
          </div>
        </motion.div>
      )}

      {/* Actions */}
      <div className="flex gap-2 pt-1">
        <Button onClick={handleDownload} className="flex-1 gap-2" disabled={isProcessing || downloading}>
          <Download className="h-4 w-4" />
          Download
        </Button>
        <Button variant="secondary" onClick={handleCopy} className="gap-2" disabled={isProcessing}>
          {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
          {copied ? "Copied" : "Link"}
        </Button>
      </div>

      <Button variant="ghost" onClick={onReset} className="w-full gap-2 text-muted-foreground">
        <RotateCcw className="h-4 w-4" />
        Start Over
      </Button>
    </motion.div>
  );
}
