import express from 'express';
import { createLink, getAll, getById, deletById } from '../Controller/Link.js';

const router = express.Router();

// POST /api/createLink
router.post("/createLink", createLink);

// GET /api/links → list all links
router.get("/links", getAll);

// GET or DELETE by code → /api/:code
router.route("/link/:code")
  .get(getById)
  .delete(deletById);

export default router;
