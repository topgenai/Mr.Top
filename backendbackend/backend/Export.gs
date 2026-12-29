function cleanForExport(data) {
  const rawHtml = (data.html || "").trim();
  if (!rawHtml) return { success: false, error: "No HTML to export." };

  const clean = rawHtml
    .replace(/\s*contenteditable="(true|false)"/gi, "")
    .replace(/\s*title="Click to upload replacement image"/gi, "");

  return {
    success: true,
    filename: (data.filename || "topai-project") + ".html",
    html: clean.startsWith("<!DOCTYPE") ? clean : "<!DOCTYPE html>\n" + clean
  };
}
