import * as validUrl from 'valid-url';
import { UrlLink } from '../Model/UrlScheme.js';

const CODE_RE = /^[A-Za-z0-9]{6,8}$/;

export const createLink = async (req, res) => {
  try {
    const { url, code } = req.body; // <- include code here


    if (!url || !validUrl.isUri(url)) {
      return res.status(400).json({ error: 'Invalid URL' });
    }

    let finalCode = code; // now works if user provides code

    // If user provides a code
    if (finalCode) {
      if (!CODE_RE.test(finalCode)) {
        return res.status(400).json({ error: 'Code must be 6-8 chars A-Za-z0-9' });
      }

      const exists = await UrlLink.findOne({ code: finalCode });
      if (exists) return res.status(409).json({ error: 'Code already exists' });
    } 
    // If no code provided, generate one
    else {
      const gen = () =>
        Math.random().toString(36).replace(/[^a-z0-9]+/g, '').slice(0, 6);

      let tries = 0;
      do {
        finalCode = gen();
        tries++;
        if (tries > 20)
          finalCode = Math.random().toString(36).slice(2, 10);
      } while (await UrlLink.findOne({ code: finalCode }));
    }

    const link = new UrlLink({ code: finalCode, url });
    await link.save();

    res.status(201).json({
      code: link.code,
      url: link.url,
      clicks: link.clicks,
      createdAt: link.createdAt
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};



// ===== GET ALL LINKS =====
export const getAll = async (req, res) => {
  const links = await UrlLink.find().sort({ createdAt: -1 }).lean();
  res.json(links);
};


// ===== GET LINK BY CODE =====
export const getById = async (req, res) => {
  const { code } = req.params;
  const link = await UrlLink.findOne({ code }).lean();
  if (!link) return res.status(404).json({ error: 'Not found' });
  res.json(link);
};


// ===== DELETE LINK =====
export const deletById = async (req, res) => {
  const { code } = req.params;
  const r = await UrlLink.findOneAndDelete({ code });
  if (!r) return res.status(404).json({ error: 'Not found' });
  res.json({ ok: true });
};
