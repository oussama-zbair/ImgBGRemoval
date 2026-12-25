import { afterEach, beforeEach, describe, it, expect, vi } from "vitest";
import { downloadFile } from "./download";

describe("downloadFile", () => {
  let clicked: { href: string; download: string }[];

  beforeEach(() => {
    clicked = [];
    vi.useFakeTimers();
    URL.createObjectURL = vi.fn(() => "blob:fake-url");
    URL.revokeObjectURL = vi.fn();
    vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(function (this: HTMLAnchorElement) {
      clicked.push({ href: this.href, download: this.download });
    });
    vi.spyOn(window, "open").mockImplementation(() => null);
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it("fetches the file and saves it as a blob with the given filename", async () => {
    const blob = new Blob(["img"], { type: "image/png" });
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true, status: 200, blob: async () => blob }));

    await downloadFile("http://api/static/uploads/a_result.png", "photo.png");

    expect(clicked).toEqual([{ href: "blob:fake-url", download: "photo.png" }]);
    expect(window.open).not.toHaveBeenCalled();

    vi.advanceTimersByTime(1000);
    expect(URL.revokeObjectURL).toHaveBeenCalledWith("blob:fake-url");
  });

  it("opens the file in a new tab when the request fails", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: false, status: 404 }));

    await downloadFile("http://api/static/uploads/gone.png", "photo.png");

    expect(clicked).toEqual([]);
    expect(window.open).toHaveBeenCalledWith("http://api/static/uploads/gone.png", "_blank", "noopener,noreferrer");
  });

  it("opens the file in a new tab on a network or CORS error", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("Failed to fetch")));

    await downloadFile("http://other-host/x.png", "photo.png");

    expect(window.open).toHaveBeenCalledTimes(1);
  });
});
