function enhanceSeoWithAi(data) {
  const apiKey = data.apiKey || getSecret("GEMINI_API_KEY");
  const topic = (data.topic || "").trim();
  if (!apiKey || !topic) return { success: false, error: "Missing API key or topic." };

  const url = "https://googleapis.com" + encodeURIComponent(apiKey);
  const res = UrlFetchApp.fetch(url, {
    method: "post",
    contentType: "application/json",
    muteHttpExceptions: true,
    payload: JSON.stringify({
      contents: [{
        parts: [{
          text: `Generate SEO metadata as raw JSON with keys "title" (max 60 chars), "description" (max 155 chars), and "keywords" (comma separated) for: ${topic}. No markdown.`
        }]
      }]
    })
  });

  const json = JSON.parse(res.getContentText());
  const text = (json?.candidates?.[0]?.content?.parts?.[0]?.text || "{}").replace(/```json|```/gi, "").trim();
  return { success: true, seo: JSON.parse(text) };
}
