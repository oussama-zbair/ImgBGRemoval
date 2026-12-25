export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "https://api.example.com";

export const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
export const ALLOWED_FILE_TYPES = ["image/png", "image/jpeg", "image/webp"];
export const ALLOWED_EXTENSIONS = [".png", ".jpg", ".jpeg", ".webp"];

export const OUTPUT_FORMATS = [
  { value: "png" as const, label: "PNG (Transparent)" },
  { value: "webp" as const, label: "WebP" },
  { value: "jpg" as const, label: "JPG" },
];

export const BACKGROUND_PRESETS = [
  { value: "checkerboard", label: "Transparent", class: "checkerboard" },
  { value: "white", label: "White", color: "#FFFFFF" },
  { value: "black", label: "Black", color: "#000000" },
  { value: "custom", label: "Custom" },
] as const;

export const HISTORY_STORAGE_KEY = "removebg_history";
export const MAX_HISTORY_ITEMS = 20;

export const AUTHOR_NAME = "Oussama Zbair";
export const AUTHOR_URL = "https://github.com/oussama-zbair";
export const REPO_URL = "https://github.com/oussama-zbair/ImgBGRemoval";
