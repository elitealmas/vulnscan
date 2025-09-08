const express = require('express');
const axios = require('axios');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

const ZAP_URL = 'http://localhost:8080'; // ZAP daemon API

// Store scan IDs to track progress
const scans = {};

/**
 * Start a new scan
 * POST { target: "https://example.com" }
 */
app.post('/start-scan', async (req, res) => {
  const { target } = req.body;

  if (!target) {
    return res.status(400).json({ error: 'Target URL is required' });
  }

  try {
    const response = await axios.get(`${ZAP_URL}/JSON/ascan/action/scan/`, {
      params: { url: target }
    });

    const scanId = response.data.scan;
    scans[scanId] = { target, progress: 0 };
    res.json({ scanId });
  } catch (err) {
    console.error('Error starting scan:', err.message);
    res.status(500).json({ error: err.message });
  }
});

/**
 * Get scan progress
 * GET /scan-status/:id
 */
app.get('/scan-status/:id', async (req, res) => {
  const scanId = req.params.id;

  if (!scans[scanId]) {
    return res.status(404).json({ error: 'Scan not found' });
  }

  try {
    const response = await axios.get(`${ZAP_URL}/JSON/ascan/view/status/`, {
      params: { scanId }
    });

    const progress = parseInt(response.data.status, 10);
    scans[scanId].progress = progress;

    res.json({ progress });
  } catch (err) {
    console.error('Error fetching scan status:', err.message);
    res.status(500).json({ error: err.message });
  }
});

/**
 * Get scan results
 * GET /scan-results/:id
 */
app.get('/scan-results/:id', async (req, res) => {
  const scanId = req.params.id;

  if (!scans[scanId]) {
    return res.status(404).json({ error: 'Scan not found' });
  }

  const target = scans[scanId].target;

  try {
    const response = await axios.get(`${ZAP_URL}/JSON/core/view/alerts/`, {
      params: { baseurl: target, start: 0, count: 100 }
    });

    res.json({ alerts: response.data.alerts });
  } catch (err) {
    console.error('Error fetching scan results:', err.message);
    res.status(500).json({ error: err.message });
  }
});

/**
 * Optional: Cancel scan
 * GET /cancel-scan/:id
 */
app.get('/cancel-scan/:id', async (req, res) => {
  const scanId = req.params.id;

  if (!scans[scanId]) {
    return res.status(404).json({ error: 'Scan not found' });
  }

  try {
    await axios.get(`${ZAP_URL}/JSON/ascan/action/stop/`, {
      params: { scanId }
    });

    delete scans[scanId];
    res.json({ message: 'Scan cancelled' });
  } catch (err) {
    console.error('Error cancelling scan:', err.message);
    res.status(500).json({ error: err.message });
  }
});

// Start server
const PORT = 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
