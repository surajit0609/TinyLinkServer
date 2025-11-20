import express from 'express';
import cors from "cors";
import { connect } from './Utill/db.js';
import router from './Router/router.js';
import { UrlLink } from './Model/UrlScheme.js';
import dotenv from 'dotenv';
dotenv.config();

const app = express();




app.use(cors({ origin: "*" }));

app.use(express.json()); 


app.use("/api", router);

// Health check
app.get('/health', (req, res) => {
  res.status(200).json({
    ok: true,
    version: '1.0',
    uptime: process.uptime(),
    timestamp: Date.now()
  });
});

// REDIRECT HANDLER
app.get('/:code', async (req, res, next) => {
  const { code } = req.params;
    
  // Skip API routes
  if (req.path.startsWith('/api') || req.path.startsWith('/healthz')) return next();
  if (req.path.includes('.')) return next(); // Skip static files

  try {
    const link = await UrlLink.findOne({ code });
    if (!link) return res.status(404).send('Not found');

    link.clicks = (link.clicks || 0) + 1;
    link.lastClickedAt = new Date();
    await link.save();

    res.redirect(302, link.url);
  } catch (err) {
    console.error(err);
    res.status(500).send('Server error');
  }
});

// Start server after DB connection
const PORT =process.env.PORT;
connect().then(() => {
  app.listen(PORT, () => {
    console.log(`Backend running on port ${PORT}`);
  });
}).catch(err => {
  console.error('DB connection failed:', err);
});
