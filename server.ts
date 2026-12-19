import express from 'express';
import type { Request, Response, NextFunction } from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const MODEL_NAME = 'gemini-helium';

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function sanitizeText(value: unknown, maxLength = 200): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLength);
}

function getHttpStatusFromError(error: unknown): number {
  if (error && typeof error === 'object') {
    const errObj = error as { status?: number; statusCode?: number; message?: string };
    if (typeof errObj.status === 'number' && errObj.status >= 400 && errObj.status < 600) {
      return errObj.status;
    }
    if (typeof errObj.statusCode === 'number' && errObj.statusCode >= 400 && errObj.statusCode < 600) {
      return errObj.statusCode;
    }
    const msg = errObj.message || '';
    if (msg.includes('API_KEY_INVALID') || msg.includes('400')) return 400;
    if (msg.includes('PERMISSION_DENIED') || msg.includes('403')) return 403;
    if (msg.includes('NOT_FOUND') || msg.includes('404')) return 404;
    if (msg.includes('RESOURCE_EXHAUSTED') || msg.includes('429')) return 429;
    if (msg.includes('UNAVAILABLE') || msg.includes('503')) return 503;
  }
  return 500;
}

function getCleanErrorMessage(error: unknown, fallback: string): string {
  if (!(error instanceof Error)) return fallback;
  try {
    const parsed = JSON.parse(error.message) as { error?: { message?: string } };
    if (parsed?.error?.message) return parsed.error.message;
  } catch {
    // Message is not JSON; return as-is.
  }
  return error.message || fallback;
}

async function createInteractionWithRetry(ai: GoogleGenAI, input: string, maxRetries = 2) {
  let lastError: unknown;
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await ai.interactions.create({
        model: MODEL_NAME,
        input,
        store: false,
      });
    } catch (error) {
      lastError = error;
      const status = getHttpStatusFromError(error);
      const isTransient = status === 429 || status === 503 || status === 500;
      if (!isTransient || attempt === maxRetries) {
        throw error;
      }
      const delayMs = 400 * Math.pow(2, attempt);
      await new Promise((resolve) => setTimeout(resolve, delayMs));
    }
  }
  throw lastError;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '64kb' }));

  app.post('/api/gemini/insight', async (req: Request, res: Response) => {
    const locationName = sanitizeText(req.body?.locationName, 120);
    const type = req.body?.type === 'AC' ? 'AC' : req.body?.type === 'STATE' ? 'STATE' : null;

    if (!locationName || !type) {
      res.status(400).json({ error: 'Valid locationName and type (STATE or AC) are required.' });
      return;
    }

    const ai = getGeminiClient();
    if (!ai) {
      res.status(500).json({ error: 'Gemini API key is not configured on the server.' });
      return;
    }

    try {
      const prompt = `Provide a very brief (max 20 words), professional, and analytical "AI Intelligence insight" about the voter demographics and electoral importance of ${locationName} (${type}) in India for 2026. Start with "AI INTELLIGENCE:"`;
      const interaction = await createInteractionWithRetry(ai, prompt);
      const text = interaction.output_text?.trim();

      if (!text) {
        res.status(502).json({ error: 'Empty response received from Gemini API.' });
        return;
      }

      res.json({ text });
    } catch (error) {
      const status = getHttpStatusFromError(error);
      const message = getCleanErrorMessage(error, 'Failed to generate political insight.');
      res.status(status).json({ error: message });
    }
  });

  app.post('/api/gemini/campaign', async (req: Request, res: Response) => {
    const toolType = req.body?.toolType;
    const rawParams = req.body?.params;

    const allowedTools = ['SLOGAN', 'IVR_SCRIPT', 'SURVEY_QUESTIONS', 'STRATEGY'] as const;
    if (!allowedTools.includes(toolType)) {
      res.status(400).json({ error: 'Invalid campaign toolType.' });
      return;
    }

    if (!rawParams || typeof rawParams !== 'object' || Array.isArray(rawParams)) {
      res.status(400).json({ error: 'Valid params object is required.' });
      return;
    }

    const ai = getGeminiClient();
    if (!ai) {
      res.status(500).json({ error: 'Gemini API key is not configured on the server.' });
      return;
    }

    const name = sanitizeText(rawParams.name, 120);
    const party = sanitizeText(rawParams.party, 120);
    const theme = sanitizeText(rawParams.theme, 250);
    const focus = sanitizeText(rawParams.focus, 250);
    const language = sanitizeText(rawParams.language, 60) || 'Hindi';
    const region = sanitizeText(rawParams.region, 120);
    const topic = sanitizeText(rawParams.topic, 250);

    let prompt = '';
    switch (toolType) {
      case 'SLOGAN':
        prompt = `Act as an expert Indian Political Campaign Manager. Write 5 catchy, rhyming, and powerful election slogans in ${language} for a candidate named "${name}" from party "${party}". The key theme is "${theme}". Output as a numbered list.`;
        break;
      case 'IVR_SCRIPT':
        prompt = `Write a 30-second professional script for an Automated Voice Call (OBD/IVR) for an Indian election campaign.
Candidate: ${name}
Party: ${party}
Message Focus: ${focus}
Language: ${language} (Use Roman Script for Hindi if selected).
The script should be polite, energetic, and end with a call to action to press a button or vote.`;
        break;
      case 'SURVEY_QUESTIONS':
        prompt = `Design a professional Political Opinion Poll Survey (5 Questions) for the constituency: ${region}.
Focus area: ${topic}.
Language: ${language}.
The questions should be unbiased and suitable for a door-to-door survey app. Return as a numbered list.`;
        break;
      case 'STRATEGY':
        prompt = `Analyze the political situation for a campaign focusing on: ${focus}. Give 3 bullet points of strategic advice for winning this election in India.`;
        break;
    }

    try {
      const interaction = await createInteractionWithRetry(ai, prompt);
      const text = interaction.output_text?.trim();

      if (!text) {
        res.status(502).json({ error: 'Empty response received from Gemini API.' });
        return;
      }

      res.json({ text });
    } catch (error) {
      const status = getHttpStatusFromError(error);
      const message = getCleanErrorMessage(error, 'Failed to generate campaign content.');
      res.status(status).json({ error: message });
    }
  });

  if (process.env.NODE_ENV === 'production') {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.use((req: Request, res: Response, next: NextFunction) => {
      if (req.method === 'GET' && !req.path.startsWith('/api/')) {
        res.sendFile(path.join(distDir, 'index.html'));
        return;
      }
      next();
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
