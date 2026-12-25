import { describe, it, expect } from "vitest";
import { validateFile, sanitizeFilename, isValidHexColor } from "./validators";
import { MAX_FILE_SIZE } from "./constants";

function fakeFile(type: string, size: number): File {
  const file = new File(["x"], "image", { type });
  Object.defineProperty(file, "size", { value: size });
  return file;
}

describe("validateFile", () => {
  it.each(["image/png", "image/jpeg", "image/webp"])("accepts %s", (type) => {
    expect(validateFile(fakeFile(type, 1024))).toBeNull();
  });

  it("rejects unsupported types", () => {
    expect(validateFile(fakeFile("image/gif", 1024))).toMatch(/PNG, JPG, or WebP/);
    expect(validateFile(fakeFile("application/pdf", 1024))).not.toBeNull();
  });

  it("rejects files over the size limit", () => {
    expect(validateFile(fakeFile("image/png", MAX_FILE_SIZE + 1))).toMatch(/too large/i);
  });

  it("accepts a file exactly at the size limit", () => {
    expect(validateFile(fakeFile("image/png", MAX_FILE_SIZE))).toBeNull();
  });
});

describe("sanitizeFilename", () => {
  it("removes path and reserved characters and replaces spaces", () => {
    expect(sanitizeFilename('my photo: "final"/v2?.png')).toBe("my_photo_finalv2.png");
  });

  it("falls back to a default for empty names", () => {
    expect(sanitizeFilename("///")).toBe("image");
  });

  it("limits the length to 100 characters", () => {
    expect(sanitizeFilename("a".repeat(300))).toHaveLength(100);
  });
});

describe("isValidHexColor", () => {
  it("accepts 6 digit hex colors", () => {
    expect(isValidHexColor("#ffffff")).toBe(true);
    expect(isValidHexColor("#A1b2C3")).toBe(true);
  });

  it("rejects other formats", () => {
    expect(isValidHexColor("#fff")).toBe(false);
    expect(isValidHexColor("ffffff")).toBe(false);
    expect(isValidHexColor("#gggggg")).toBe(false);
  });
});
