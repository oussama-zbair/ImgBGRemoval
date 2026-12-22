import { API_BASE_URL } from "./constants";
import type { ProcessingParams, ApiResponse, AppError } from "./types";

export async function removeBackground(
  file: File,
  params: ProcessingParams,
  onProgress?: (stage: string) => void
): Promise<ApiResponse> {
  onProgress?.("uploading");

  const formData = new FormData();
  formData.append("file", file);
  formData.append("threshold", String(params.threshold));
  formData.append("feather", String(params.feather));
  formData.append("outputFormat", params.outputFormat);
  formData.append("filename", params.filename);
  if (params.outputFormat === "jpg") {
    formData.append("bgColor", params.bgColor);
  }

  onProgress?.("processing");

  const response = await fetch(`${API_BASE_URL}/api/remove-bg`, {
    method: "POST",
    body: formData,
  });

  if (!response.ok) {
    throw createApiError(response.status);
  }

  onProgress?.("finalizing");

  const data: ApiResponse = await response.json();
  return data;
}

function createApiError(status: number): AppError {
  switch (status) {
    case 413:
      return {
        title: "File Too Large",
        message: "The image exceeds the maximum allowed size. Try compressing or resizing your image first.",
        action: "Choose a smaller image",
        type: "size",
      };
    case 429:
      return {
        title: "Too Many Requests",
        message: "You've been making requests too quickly. Please wait a moment before trying again.",
        action: "Wait and retry",
        type: "rate",
      };
    default:
      if (status >= 500) {
        return {
          title: "Server Error",
          message: "Something went wrong on our end. The service may be temporarily unavailable.",
          action: "Try again in a moment",
          type: "server",
        };
      }
      return {
        title: "Request Failed",
        message: `An unexpected error occurred (${status}). Please try again.`,
        action: "Try again",
        type: "server",
      };
  }
}

export function createNetworkError(): AppError {
  return {
    title: "Connection Failed",
    message: "Unable to reach the server. Check your internet connection and try again.",
    action: "Check connection and retry",
    type: "network",
  };
}
