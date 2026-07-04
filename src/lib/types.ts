export interface ProcessingParams {
  threshold: number;
  feather: number;
  outputFormat: "png" | "webp" | "jpg";
  bgColor: string;
  filename: string;
}

export interface ApiResponse {
  id: string;
  originalUrl: string;
  resultUrl: string;
  previewUrl: string;
  downloadUrl: string;
}

export interface HistoryItem {
  id: string;
  timestamp: number;
  originalUrl: string;
  resultUrl: string;
  previewUrl: string;
  downloadUrl: string;
  filename: string;
}

export type ProcessingStage = "idle" | "uploading" | "processing" | "finalizing" | "done" | "error";

export interface AppError {
  title: string;
  message: string;
  action: string;
  type: "size" | "rate" | "network" | "server" | "validation";
}
