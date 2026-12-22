import crypto from 'crypto';

export default async function handler(req, res) {
  // Only allow POST requests
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { htmlContent, siteName } = req.body;

  if (!htmlContent) {
    return res.status(400).json({ error: 'No HTML content provided' });
  }

  const NETLIFY_TOKEN = process.env.NETLIFY_TOKEN;

  if (!NETLIFY_TOKEN) {
    return res.status(500).json({ error: 'Server missing NETLIFY_TOKEN' });
  }

  try {
    // 1. Create a SHA1 hash of the index.html file (required by Netlify)
    const sha1 = crypto.createHash('sha1').update(htmlContent, 'utf8').digest('hex');

    // Clean up custom site name or let Netlify generate a random one
    const cleanName = siteName 
      ? siteName.toLowerCase().replace(/[^a-z0-9-]/g, '-') + '-' + Date.now().toString().slice(-4)
      : undefined;

    // 2. Create a new site and tell Netlify what file hash to expect
    const createRes = await fetch('https://netlify.com', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${NETLIFY_TOKEN}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        name: cleanName,
        files: {
          '/index.html': sha1
        }
      })
    });

    const siteData = await createRes.json();

    if (!createRes.ok) {
      return res.status(createRes.status).json({ error: siteData.message || 'Failed to create site' });
    }

    const deployId = siteData.deploy_id;
    const liveUrl = siteData.ssl_url || siteData.url;

    // 3. Upload the actual index.html string to that deploy ID
    const uploadRes = await fetch(`https://netlify.com{deployId}/files/index.html`, {
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${NETLIFY_TOKEN}`,
        'Content-Type': 'application/octet-stream'
      },
      body: htmlContent
    });

    if (!uploadRes.ok) {
      return res.status(uploadRes.status).json({ error: 'Failed to upload HTML file' });
    }

    // 4. Return the live URL back to your 3D gadget UI
    return res.status(200).json({ 
      success: true, 
      url: liveUrl 
    });

  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
}
