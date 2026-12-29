function publishToCloudflare(data) {
  const workerUrl = (data.workerUrl || getSecret("CLOUDFLARE_WORKER_URL")).replace(/\/+$/, "");
  if (!workerUrl) return { success: false, error: "CLOUDFLARE_WORKER_URL not set." };

  const slug = (data.slug || "").trim();
  const html = (data.html || "").trim();
  if (!slug || !html) return { success: false, error: "Site slug and HTML are required." };

  const res = UrlFetchApp.fetch(workerUrl + "/publish", {
    method: "post",
    contentType: "application/json",
    muteHttpExceptions: true,
    payload: JSON.stringify({ slug: slug, html: html })
  });

  const result = JSON.parse(res.getContentText());
  if (res.getResponseCode() !== 200 || !result.success) {
    return { success: false, error: result.error || "Cloudflare publish failed." };
  }

  return { success: true, url: result.url, slug: slug };
}
