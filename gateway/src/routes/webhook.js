import { Router } from 'express';
import crypto from 'crypto';
import express from 'express';
import { PrismaClient } from '@prisma/client';

const router = Router();
const prisma = new PrismaClient();

function verifySignature(payload, sigHeader) {
  const secret = process.env.GITHUB_WEBHOOK_SECRET;
  const expected = 'sha256=' +
    crypto.createHmac('sha256', secret).update(payload).digest('hex');
  return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(sigHeader));
}

router.post('/webhook/github',
  express.raw({ type: 'application/json' }),
  async (req, res) => {
    const sig = req.headers['x-hub-signature-256'] || '';
    if (!verifySignature(req.body, sig))
      return res.status(401).json({ error: 'Invalid signature' });

    const event = req.headers['x-github-event'];
    const payload = JSON.parse(req.body);

    if (event === 'push') {
      const job = await prisma.job.create({
        data: {
          repo: payload.repository.full_name,
          commitSha: payload.after,
          branch: payload.ref.replace('refs/heads/', ''),
        }
      });
      return res.json({ status: 'job created', jobId: job.id });
    }
    res.json({ status: 'ignored', event });
  }
);

router.get('/jobs', async (req, res) => {
  const jobs = await prisma.job.findMany({
    orderBy: {
      createdAt: 'desc'
    }
  });

  res.json(jobs);
});

export default router;