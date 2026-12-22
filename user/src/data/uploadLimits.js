// One upload rule for every screen that takes files: all files a user adds in one place (one birth profile, one booking,
// one question, one chat session, one ticket) add up to at most UPLOAD_TOTAL_MB. A single-file screen is simply a 2 MB limit.
export const UPLOAD_TOTAL_MB = 2;
export const UPLOAD_TOTAL_BYTES = UPLOAD_TOTAL_MB * 1048576;

export const mb = (bytes) => (Math.round((bytes / 1048576) * 10) / 10).toFixed(1);
// Bytes of a saved file record: { bytes } when known, else parsed from a text size such as "210 KB" or "1.2 MB" (sample data).
export const bytesOf = (d) => {
  if (!d) return 0;
  if (typeof d.bytes === "number") return d.bytes;
  const m = /([\d.]+)\s*(KB|MB)/i.exec(d.size || "");
  return m ? Math.round(parseFloat(m[1]) * (/MB/i.test(m[2]) ? 1048576 : 1024)) : 0;
};
export const sumBytes = (list) => (list || []).reduce((n, d) => n + bytesOf(d), 0);
// Error text when adding `file` would take the total past the limit; "" when it fits.
export const totalErr = (usedBytes, file) =>
  usedBytes + file.size > UPLOAD_TOTAL_BYTES
    ? "Total uploads can be up to " + UPLOAD_TOTAL_MB + " MB. You have used " + mb(usedBytes) + " MB; this file is " + mb(file.size) + " MB."
    : "";
export const usedText = (usedBytes) => mb(usedBytes) + " of " + UPLOAD_TOTAL_MB + " MB used";
export const limitText = "Up to " + UPLOAD_TOTAL_MB + " MB in total.";
