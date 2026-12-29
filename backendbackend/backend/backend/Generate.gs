function generateProject(data) {
  const apiKey = data.apiKey || getSecret("GEMINI_API_KEY");
  if (!apiKey) return { success: false, error: "GEMINI_API_KEY missing in Script Properties." };

  const mode = (data.mode || "website").toLowerCase();
  const prompt = (data.prompt || "").trim();
  if (!prompt) return { success: false, error: "Prompt is empty." };

  const blueprints = {
    website:   "Create a complete, responsive, high-converting multi-section business website with modern CSS Grid/Flexbox, hero banner, services, testimonials, and contact form.",
    webapp:    "Create a complete, functional single-page interactive web application with working JavaScript state, interactive controls/calculators, and localStorage persistence.",
    portfolio: "Create a sleek, modern personal or creative portfolio website with a hero bio, filterable project gallery, skills showcase, and contact links.",
    saas:      "Create a high-converting SaaS landing page with interactive feature tabs, monthly/yearly pricing toggle, FAQ accordion, and signup modal."
  };

  const instruction = [
    blueprints[mode] || blueprints.website,
    "STRICT OUTPUT RULES:",
    "- Output ONLY complete, valid HTML5 starting with <!DOCTYPE html> and ending with </html>.",
    "- Embed all CSS inside <style> and all JavaScript inside <script>.",
    "- Include proper <title> and <meta name='description'> tags for SEO.",
    "- Use clean Unsplash image URLs (https://unsplash.com...) where photos fit.",
    "- NEVER include markdown backticks (```) or explanations.",
    "\nUSER PROMPT: " + prompt
  ].join("\n");

  const url = "https://googleapis.com" + encodeURIComponent(apiKey);
  const res = UrlFetchApp.fetch(url, {
    method: "post",
    contentType: "application/json",
    muteHttpExceptions: true,
    payload: JSON.stringify({
      contents: [{ parts: [{ text: instruction }] }],
      generationConfig: { temperature: 0.7, maxOutputTokens: 8192 }
    })
  });

  if (res.getResponseCode() !== 200) {
    return { success: false, error: "Gemini API Error: " + res.getContentText() };
  }

  const json = JSON.parse(res.getContentText());
  const raw = json?.candidates?.[0]?.content?.parts?.[0]?.text || "";
  const cleanHtml = raw.replace(/^```html\s*/i, "").replace(/^```\s*/i, "").replace(/```\s*$/i, "").trim();

  return { success: true, mode: mode, html: cleanHtml };
}
