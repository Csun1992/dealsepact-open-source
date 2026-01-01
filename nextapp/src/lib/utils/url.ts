export function isMinimumQualityUrl(userInput: string): boolean {
  const trimmed = userInput.trim();

  // If there's no scheme, let's temporarily assume "http://"
  // so that new URL() can parse it properly.
  let candidate = trimmed;
  if (!/^https?:\/\//i.test(trimmed)) {
    candidate = `http://${trimmed}`;
  }

  try {
    const urlObj = new URL(candidate);
    // Check for http or https protocol, and a non-empty hostname
    return (
      (urlObj.protocol === "http:" || urlObj.protocol === "https:") &&
      !!urlObj.hostname
    );
  } catch {
    // If it fails to parse, not a valid URL
    return false;
  }
}

export function normalizeUrl(userInput: string): URL {
  let candidate = userInput.trim();

  // Default to https:// if no protocol is included
  if (!/^https?:\/\//i.test(candidate)) {
    candidate = `https://${candidate}`;
  }

  return new URL(candidate);
}

export function normalizeUrlToRoot(userInput: string) {
  const urlObj = normalizeUrl(userInput);
  return `https://${urlObj.hostname}`;
}

export async function checkUrlOk(url: string): Promise<boolean> {
  try {
    const response = await fetch(url, { method: "HEAD" });
    // If you want to allow other 2xx statuses, consider response.ok instead.
    return response.status === 200;
  } catch {
    // Network or fetch error implies it's not accessible (or not 200).
    return false;
  }
}
