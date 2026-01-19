/**
 * Vercel Serverless Function
 * Serves configuration with environment variables
 *
 * GET /api/config
 * Returns: { webhookUrl: "...", configured: true/false }
 */

module.exports = async (req, res) => {
  // Set CORS headers
  res.setHeader('Access-Control-Allow-Credentials', true);
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  // Handle OPTIONS preflight
  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

  // Only allow GET requests
  if (req.method !== 'GET') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  // Get webhook URL from environment variable
  const webhookUrl = process.env.WEBHOOK_URL || process.env.N8N_WEBHOOK_URL || '';

  // Return configuration
  res.status(200).json({
    webhookUrl: webhookUrl,
    configured: !!webhookUrl,
    timestamp: Date.now()
  });
};
