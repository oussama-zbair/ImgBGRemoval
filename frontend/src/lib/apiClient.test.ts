import { afterEach, describe, it, expect, vi } from "vitest";
import { removeBackground } from "./apiClient";
import type { ProcessingParams } from "./types";

const params: ProcessingParams = {
  threshold: 0.6,
  feather: 3,
  outputFormat: "png",
  bgColor: "#ffffff",
  filename: "photo",
};

const file = new File(["data"], "photo.png", { type: "image/png" });

const apiResponse = {
  id: "abc",
  originalUrl: "http://api/abc_original.jpg",
  resultUrl: "http://api/abc_result.png",
  previewUrl: "http://api/abc_result.png",
  downloadUrl: "http://api/abc_result.png",
};

function mockFetch(response: Partial<Response>) {
  const fn = vi.fn().mockResolvedValue(response);
  vi.stubGlobal("fetch", fn);
  return fn;
}

afterEach(() => vi.unstubAllGlobals());

describe("removeBackground", () => {
  it("posts the file and parameters as form data and returns the response", async () => {
    const fetchMock = mockFetch({ ok: true, status: 200, json: async () => apiResponse });
    const stages: string[] = [];

    const result = await removeBackground(file, params, (s) => stages.push(s));

    expect(result).toEqual(apiResponse);
    expect(stages).toEqual(["uploading", "processing", "finalizing"]);

    const [url, init] = fetchMock.mock.calls[0];
    expect(String(url)).toMatch(/\/api\/remove-bg$/);
    expect(init.method).toBe("POST");
    const body = init.body as FormData;
    expect(body.get("file")).toBeInstanceOf(File);
    expect(body.get("threshold")).toBe("0.6");
    expect(body.get("feather")).toBe("3");
    expect(body.get("outputFormat")).toBe("png");
    expect(body.get("bgColor")).toBeNull(); // only sent for jpg
  });

  it("sends the background color for jpg output", async () => {
    const fetchMock = mockFetch({ ok: true, status: 200, json: async () => apiResponse });
    await removeBackground(file, { ...params, outputFormat: "jpg", bgColor: "#ff0000" });
    const body = fetchMock.mock.calls[0][1].body as FormData;
    expect(body.get("bgColor")).toBe("#ff0000");
  });

  it.each([
    [413, "size"],
    [429, "rate"],
    [500, "server"],
    [422, "server"],
  ])("maps HTTP %i to a %s error", async (status, type) => {
    mockFetch({ ok: false, status });
    await expect(removeBackground(file, params)).rejects.toMatchObject({ type });
  });
});
