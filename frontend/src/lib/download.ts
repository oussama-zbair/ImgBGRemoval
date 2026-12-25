/**
 * Saves a remote file to the user's device without leaving the page.
 *
 * Browsers ignore the `download` attribute on cross-origin links, so the file is
 * fetched as a blob and saved from a same-origin object URL. If the fetch fails
 * (for example the storage host does not allow CORS), the file opens in a new tab
 * as a fallback.
 */
export async function downloadFile(url: string, filename: string): Promise<void> {
  try {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`Download failed (${response.status})`);
    const blob = await response.blob();
    const objectUrl = URL.createObjectURL(blob);
    try {
      triggerDownload(objectUrl, filename);
    } finally {
      // Give the browser a moment to start the download before releasing the URL.
      setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
    }
  } catch {
    window.open(url, "_blank", "noopener,noreferrer");
  }
}

function triggerDownload(href: string, filename: string): void {
  const a = document.createElement("a");
  a.href = href;
  a.download = filename;
  a.rel = "noopener";
  document.body.appendChild(a);
  a.click();
  a.remove();
}
