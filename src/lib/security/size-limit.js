const DEFAULT_SIZE_LIMIT = 1_048_576;

export function checkSizeLimit(headers, maxBytes = DEFAULT_SIZE_LIMIT) {
  const contentLength = headers.get("content-length");
  if (contentLength) {
    const len = parseInt(contentLength, 10);
    if (!isNaN(len) && len > maxBytes) {
      const limitMb = (maxBytes / 1_048_576).toFixed(1);
      return { allowed: false, message: `Request body exceeds ${limitMb}MB limit` };
    }
  }
  return { allowed: true };
}
