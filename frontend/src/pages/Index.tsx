import { useState, useCallback, useMemo, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles } from "lucide-react";
import UploadCard from "@/components/UploadCard";
import CompareSlider from "@/components/CompareSlider";
import ControlsPanel from "@/components/ControlsPanel";
import ResultsPanel from "@/components/ResultsPanel";
import HistoryPanel from "@/components/HistoryPanel";
import ErrorDisplay from "@/components/ErrorDisplay";
import ProcessingOverlay from "@/components/ProcessingOverlay";
import HowItWorks from "@/components/HowItWorks";
import CategoryShowcase from "@/components/CategoryShowcase";
import FeaturesGrid from "@/components/FeaturesGrid";
import UseCases from "@/components/UseCases";

import FormatSupport from "@/components/FormatSupport";
import TechArchitecture from "@/components/TechArchitecture";
import FAQ from "@/components/FAQ";
import CTASection from "@/components/CTASection";
import { removeBackground, createNetworkError } from "@/lib/apiClient";
import { AUTHOR_NAME, AUTHOR_URL, REPO_URL } from "@/lib/constants";
import { SiGithub } from "react-icons/si";
import { sanitizeFilename } from "@/lib/validators";
import { getHistory, addToHistory, clearHistory } from "@/lib/history";
import type { ProcessingParams, ApiResponse, ProcessingStage, AppError, HistoryItem } from "@/lib/types";
import demoOriginal from "@/assets/demo-original.jpg";
import demoResult from "@/assets/demo-result.jpg";

const defaultParams: ProcessingParams = {
  threshold: 0.5,
  feather: 0,
  outputFormat: "png",
  bgColor: "#ffffff",
  filename: "image",
};

export default function Index() {
  const uploadRef = useRef<HTMLDivElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [localPreview, setLocalPreview] = useState<string | null>(null);
  const [result, setResult] = useState<ApiResponse | null>(null);
  const [stage, setStage] = useState<ProcessingStage>("idle");
  const [error, setError] = useState<AppError | null>(null);
  const [params, setParams] = useState<ProcessingParams>(defaultParams);
  const [previewBg, setPreviewBg] = useState("checkerboard");
  const [previewColor, setPreviewColor] = useState("#ff6b6b");
  const [history, setHistory] = useState<HistoryItem[]>(getHistory());

  const isProcessing = stage === "uploading" || stage === "processing" || stage === "finalizing";

  const handleParamsChange = useCallback((partial: Partial<ProcessingParams>) => {
    setParams((p) => ({ ...p, ...partial }));
  }, []);

  const processImage = useCallback(
    async (imageFile: File, processingParams: ProcessingParams) => {
      setError(null);
      setStage("uploading");
      try {
        const data = await removeBackground(imageFile, processingParams, (s) =>
          setStage(s as ProcessingStage)
        );
        setResult(data);
        setStage("done");

        const historyItem: HistoryItem = {
          id: data.id,
          timestamp: Date.now(),
          originalUrl: data.originalUrl,
          resultUrl: data.resultUrl,
          previewUrl: data.previewUrl,
          downloadUrl: data.downloadUrl,
          filename: processingParams.filename,
        };
        addToHistory(historyItem);
        setHistory(getHistory());
      } catch (err) {
        if (err && typeof err === "object" && "title" in err) {
          setError(err as AppError);
        } else {
          setError(createNetworkError());
        }
        setStage("error");
      }
    },
    []
  );

  const handleFileSelect = useCallback(
    (f: File) => {
      setFile(f);
      const url = URL.createObjectURL(f);
      setLocalPreview(url);
      const name = sanitizeFilename(f.name.replace(/\.[^.]+$/, ""));
      const newParams = { ...params, filename: name };
      setParams(newParams);
      setResult(null);
      setError(null);
      processImage(f, newParams);
    },
    [params, processImage]
  );

  const handleReprocess = useCallback(() => {
    if (file) processImage(file, params);
  }, [file, params, processImage]);

  const handleReset = useCallback(() => {
    if (localPreview) URL.revokeObjectURL(localPreview);
    setFile(null);
    setLocalPreview(null);
    setResult(null);
    setStage("idle");
    setError(null);
    setParams(defaultParams);
  }, [localPreview]);

  const handleRetry = useCallback(() => {
    if (file) processImage(file, params);
  }, [file, params, processImage]);

  const handleHistorySelect = useCallback((item: HistoryItem) => {
    setResult({
      id: item.id,
      originalUrl: item.originalUrl,
      resultUrl: item.resultUrl,
      previewUrl: item.previewUrl,
      downloadUrl: item.downloadUrl,
    });
    setLocalPreview(null);
    setFile(null);
    setStage("done");
    setError(null);
    setParams((p) => ({ ...p, filename: item.filename }));
  }, []);

  const handleClearHistory = useCallback(() => {
    clearHistory();
    setHistory([]);
  }, []);

  const bgColor = useMemo(() => {
    if (previewBg === "white") return "#ffffff";
    if (previewBg === "black") return "#000000";
    if (previewBg === "custom") return previewColor;
    return undefined;
  }, [previewBg, previewColor]);

  const afterSrc = useMemo(() => {
    if (!result) return "";
    if (previewBg === "checkerboard") return result.resultUrl;
    return result.previewUrl;
  }, [result, previewBg]);

  // Disable right-click and screenshot shortcuts
  useEffect(() => {
    const handleContextMenu = (e: MouseEvent) => e.preventDefault();
    const handleKeyDown = (e: KeyboardEvent) => {
      // Block PrintScreen, Ctrl+Shift+S, Ctrl+P, Ctrl+Shift+I
      if (
        e.key === "PrintScreen" ||
        (e.ctrlKey && e.shiftKey && (e.key === "S" || e.key === "s" || e.key === "I" || e.key === "i")) ||
        (e.ctrlKey && (e.key === "p" || e.key === "P"))
      ) {
        e.preventDefault();
      }
    };
    document.addEventListener("contextmenu", handleContextMenu);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("contextmenu", handleContextMenu);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  return (
    <div className="min-h-screen gradient-hero">
      {/* Hero */}
      <AnimatePresence mode="wait">
        {stage === "idle" && !result && (
          <motion.header
            key="hero"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, y: -30 }}
            transition={{ duration: 0.4 }}
            className="flex flex-col items-center px-6 pt-16 pb-8 text-center"
          >
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="mb-6 flex items-center gap-2 rounded-full border border-border bg-surface px-4 py-1.5 text-xs font-medium text-muted-foreground"
            >
              <Sparkles className="h-3.5 w-3.5 text-primary" />
              AI-Powered Background Removal: ImgBGRemoval
            </motion.div>
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="font-display text-4xl font-bold leading-tight tracking-tight text-foreground sm:text-5xl md:text-6xl"
            >
              Remove backgrounds
              <br />
              <span className="text-primary glow-text">in seconds</span>
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="mt-4 max-w-md text-base text-muted-foreground sm:text-lg"
            >
              Upload any image and get a clean, transparent result. Fine-tune with precision controls.
            </motion.p>
          </motion.header>
        )}
      </AnimatePresence>

      {/* Compact header when working */}
      {(stage !== "idle" || result) && (
        <motion.header
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex items-center justify-center gap-2 px-6 pt-8 pb-4"
        >
          <img src="/favicon.svg" alt="ImgBGRemoval" className="h-7 w-7 rounded-lg" />
          <span className="font-display text-lg font-semibold text-foreground">ImgBGRemoval</span>
        </motion.header>
      )}

      {/* Main Content */}
      <main className="mx-auto max-w-5xl px-4 pb-16 sm:px-6">
        {/* Demo compare slider on hero */}
        {stage === "idle" && !result && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.5 }}
            className="mx-auto mb-10 max-w-2xl"
          >
            <p className="mb-3 text-center text-xs font-medium uppercase tracking-widest text-muted-foreground">
              Drag to compare
            </p>
            <CompareSlider
              beforeSrc={demoOriginal}
              afterSrc={demoResult}
              beforeLabel="Before"
              afterLabel="After"
              bgStyle="white"
            />
          </motion.div>
        )}

        <AnimatePresence mode="wait">
          {/* Upload State */}
          {stage === "idle" && !result && (
            <motion.div key="upload" exit={{ opacity: 0 }} ref={uploadRef}>
              <UploadCard onFileSelect={handleFileSelect} />
            </motion.div>
          )}

          {/* Processing State */}
          {isProcessing && (
            <motion.div key="processing" exit={{ opacity: 0 }}>
              <ProcessingOverlay
                stage={stage as "uploading" | "processing" | "finalizing"}
                previewUrl={localPreview ?? undefined}
              />
            </motion.div>
          )}

          {/* Error State */}
          {stage === "error" && error && (
            <motion.div key="error" exit={{ opacity: 0 }}>
              <ErrorDisplay error={error} onRetry={handleRetry} onReset={handleReset} />
            </motion.div>
          )}

          {/* Results State */}
          {stage === "done" && result && (
            <motion.div
              key="results"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="grid gap-6 lg:grid-cols-[1fr_300px]"
            >
              <div className="space-y-6">
                <CompareSlider
                  beforeSrc={result.originalUrl}
                  afterSrc={afterSrc}
                  bgStyle={previewBg}
                  bgColor={bgColor}
                />
                {file && (
                  <UploadCard onFileSelect={handleFileSelect} />
                )}
              </div>
              <div className="space-y-4">
                {file && (
                  <ControlsPanel
                    params={params}
                    onChange={handleParamsChange}
                    onReprocess={handleReprocess}
                    isProcessing={isProcessing}
                  />
                )}
                <ResultsPanel
                  params={params}
                  onChange={handleParamsChange}
                  downloadUrl={result.downloadUrl}
                  onReset={handleReset}
                  previewBg={previewBg}
                  previewColor={previewColor}
                  onPreviewBgChange={setPreviewBg}
                  onPreviewColorChange={setPreviewColor}
                  isProcessing={isProcessing}
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* History */}
        <div className="mt-10">
          <HistoryPanel
            items={history}
            onSelect={handleHistorySelect}
            onClear={handleClearHistory}
          />
        </div>
      </main>

      {/* Landing sections - only show on idle */}
      {stage === "idle" && !result && (
        <>
          <CategoryShowcase />
          <HowItWorks />
          <UseCases />
          <FeaturesGrid />
          <FormatSupport />
          <TechArchitecture />
          <FAQ />
          <CTASection onScrollToUpload={() => uploadRef.current?.scrollIntoView({ behavior: "smooth" })} />
        </>
      )}

      {/* Footer */}
      <footer className="pb-8 text-center text-xs text-muted-foreground">
        <p>
          Built by{" "}
          <a
            href={AUTHOR_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-foreground hover:text-primary transition-colors"
          >
            {AUTHOR_NAME}
          </a>
          {" · "}
          <a
            href={REPO_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 hover:text-primary transition-colors"
          >
            <SiGithub className="h-3.5 w-3.5" aria-hidden="true" />
            View source on GitHub
          </a>
        </p>
        <p className="mt-1">
          Powered by the U²-Net model (Qin et al., Apache 2.0)
        </p>
      </footer>
    </div>
  );
}
