import express from 'express';
import type { Request, Response, NextFunction } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const MODEL_NAME = 'gemini-helium';

interface SeoRouteMeta {
  path: string;
  title: string;
  description: string;
  keywords: string;
  changefreq: string;
  priority: string;
}

interface SeoStateMeta {
  id: string;
  slug: string;
  name: string;
  totalSeats: number;
}

interface SeoConfig {
  siteUrl: string;
  siteName: string;
  lastmod: string;
  routes: Record<'home' | 'updatedList2026' | 'form20' | 'dataConversion' | 'checkName' | 'contact', SeoRouteMeta>;
  states: SeoStateMeta[];
}

interface ResolvedRouteSeo {
  status: number;
  title: string;
  description: string;
  keywords: string;
  canonicalUrl: string;
  ogType: string;
  robots: string;
  jsonLd: Record<string, unknown>;
}

const seoConfig: SeoConfig = JSON.parse(fs.readFileSync(path.join(__dirname, 'seo-data.json'), 'utf8'));
const stateSeoBySlug = new Map(seoConfig.states.map((s) => [s.slug, s]));

function escapeHtmlAttr(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
}

function escapeJsonForScript(data: Record<string, unknown>): string {
  return JSON.stringify(data).replaceAll('<', '\\u003c');
}

function escapeXml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');
}

function resolveRouteSeo(pathname: string): ResolvedRouteSeo {
  const baseUrl = seoConfig.siteUrl;
  const normalized = pathname.replace(/\/+$/, '').toLowerCase() || '/';

  if (normalized === '/') {
    const r = seoConfig.routes.home;
    return {
      status: 200,
      title: r.title,
      description: r.description,
      keywords: r.keywords,
      canonicalUrl: `${baseUrl}/`,
      ogType: 'website',
      robots: 'index, follow',
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          { '@type': 'WebSite', name: seoConfig.siteName, url: `${baseUrl}/`, description: r.description },
          { '@type': 'Organization', name: seoConfig.siteName, url: `${baseUrl}/`, description: r.description },
          {
            '@type': 'Service',
            name: 'Voter List Excel Download & PDF to Excel Conversion',
            description: r.description,
            provider: { '@type': 'Organization', name: seoConfig.siteName, url: `${baseUrl}/` },
            areaServed: { '@type': 'Country', name: 'India' },
            offers: { '@type': 'AggregateOffer', priceCurrency: 'INR', lowPrice: '8000', highPrice: '10000' },
          },
          {
            '@type': 'FAQPage',
            mainEntity: [
              {
                '@type': 'Question',
                name: 'How to download voter list in excel format assembly wise?',
                acceptedAnswer: {
                  '@type': 'Answer',
                  text: 'Select your state and assembly constituency on VoterListExcel.in, check the booth count and pricing, and request instant WhatsApp delivery in Excel (.xlsx/CSV) format for 2026-27.',
                },
              },
              {
                '@type': 'Question',
                name: 'Do you convert voter list 2026 PDF download files to Excel?',
                acceptedAnswer: {
                  '@type': 'Answer',
                  text: 'Yes. We convert scanned and digital Hindi or regional language electoral roll PDFs into clean, sortable Excel sheets with EPIC number, name, relative name, age, and gender columns.',
                },
              },
              {
                '@type': 'Question',
                name: 'Do you provide Form 20 booth-wise election result sheets in Excel?',
                acceptedAnswer: {
                  '@type': 'Answer',
                  text: 'Yes. Sortable and filterable Form 20 Final Result Sheets in Excel format are available for booth-level trend analysis and weak-booth identification.',
                },
              },
            ],
          },
        ],
      },
    };
  }

  if (normalized === seoConfig.routes.updatedList2026.path) {
    const r = seoConfig.routes.updatedList2026;
    const canonicalUrl = `${baseUrl}${r.path}`;
    return {
      status: 200,
      title: r.title,
      description: r.description,
      keywords: r.keywords,
      canonicalUrl,
      ogType: 'website',
      robots: 'index, follow',
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          { '@type': 'CollectionPage', name: '2027 Updated Voter List - All Indian States', description: r.description, url: canonicalUrl },
          {
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Home', item: `${baseUrl}/` },
              { '@type': 'ListItem', position: 2, name: '2027 Updated Voter List', item: canonicalUrl },
            ],
          },
        ],
      },
    };
  }

  if (normalized === seoConfig.routes.form20.path) {
    const r = seoConfig.routes.form20;
    const canonicalUrl = `${baseUrl}${r.path}`;
    return {
      status: 200,
      title: r.title,
      description: r.description,
      keywords: r.keywords,
      canonicalUrl,
      ogType: 'website',
      robots: 'index, follow',
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'Service',
            name: 'Form 20 Election Result Sheet in Excel',
            description: r.description,
            url: canonicalUrl,
            provider: { '@type': 'Organization', name: seoConfig.siteName, url: baseUrl },
          },
          {
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Home', item: `${baseUrl}/` },
              { '@type': 'ListItem', position: 2, name: 'Form 20 Excel', item: canonicalUrl },
            ],
          },
        ],
      },
    };
  }

  if (normalized === seoConfig.routes.dataConversion.path) {
    const r = seoConfig.routes.dataConversion;
    const canonicalUrl = `${baseUrl}${r.path}`;
    return {
      status: 200,
      title: r.title,
      description: r.description,
      keywords: r.keywords,
      canonicalUrl,
      ogType: 'article',
      robots: 'index, follow',
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'HowTo',
            name: 'How to Convert Voter List PDF to Excel',
            description: r.description,
            step: [
              {
                '@type': 'HowToStep',
                position: 1,
                name: 'Identify PDF Type',
                text: 'Check if your voter list is a Digital PDF (Searchable) or a Scanned PDF (Image). Scanned lists require OCR technology to extract Hindi or regional languages accurately.',
              },
              {
                '@type': 'HowToStep',
                position: 2,
                name: 'OCR Processing (Scanned Lists)',
                text: 'Use professional OCR tools or manual data entry for Hindi fonts and complex table structures of the Indian Electoral Roll.',
              },
              {
                '@type': 'HowToStep',
                position: 3,
                name: 'Data Structuring & Cleaning',
                text: 'Map extracted records into columns: S.No, EPIC Number, Name, Father/Husband Name, Age, and Gender for Panna Pramukh list generation.',
              },
            ],
          },
          {
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Home', item: `${baseUrl}/` },
              { '@type': 'ListItem', position: 2, name: 'PDF to Excel Conversion', item: canonicalUrl },
            ],
          },
        ],
      },
    };
  }

  if (normalized === seoConfig.routes.checkName.path) {
    const r = seoConfig.routes.checkName;
    const canonicalUrl = `${baseUrl}${r.path}`;
    return {
      status: 200,
      title: r.title,
      description: r.description,
      keywords: r.keywords,
      canonicalUrl,
      ogType: 'article',
      robots: 'index, follow',
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'HowTo',
            name: 'How to Check Your Name in the Voter List Online (Official ECI Portal)',
            description: r.description,
            step: [
              {
                '@type': 'HowToStep',
                position: 1,
                name: 'Open the Official ECI Search Portal',
                text: 'Visit electoralsearch.eci.gov.in — the official Election Commission of India website for checking voter list records free.',
              },
              {
                '@type': 'HowToStep',
                position: 2,
                name: 'Choose Your Search Method',
                text: 'Search by EPIC Number (Voter ID), Personal Details (name, age, state, district), or Registered Mobile Number.',
              },
              {
                '@type': 'HowToStep',
                position: 3,
                name: 'View Booth Details or Download e-EPIC',
                text: 'Enter the captcha and click Search to see your polling station, part number, serial number, or visit voters.eci.gov.in to download your e-EPIC or official voter list PDF.',
              },
            ],
          },
          {
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Home', item: `${baseUrl}/` },
              { '@type': 'ListItem', position: 2, name: 'Check Name in Voter List', item: canonicalUrl },
            ],
          },
        ],
      },
    };
  }

  if (normalized === seoConfig.routes.contact.path) {
    const r = seoConfig.routes.contact;
    const canonicalUrl = `${baseUrl}${r.path}`;
    return {
      status: 200,
      title: r.title,
      description: r.description,
      keywords: r.keywords,
      canonicalUrl,
      ogType: 'website',
      robots: 'index, follow',
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          { '@type': 'ContactPage', name: 'Contact VoterListExcel.in', description: r.description, url: canonicalUrl },
          {
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Home', item: `${baseUrl}/` },
              { '@type': 'ListItem', position: 2, name: 'Contact', item: canonicalUrl },
            ],
          },
        ],
      },
    };
  }

  const slug = normalized.replace(/^\//, '');
  const state = stateSeoBySlug.get(slug);
  if (state) {
    const canonicalUrl = `${baseUrl}/${state.slug}`;
    const title = `${state.name} Voter List Excel Download 2027 | Verified Booth Data`;
    const description = `Download official ${state.name} 2027 Voter List in Excel. Accurate booth & ward wise data for ${state.name} elections. Format: CSV/Excel.`;
    const keywords = `${state.name} voter list excel, how to convert ${state.name} voter list to excel, booth wise data ${state.name}, election roll download`;
    return {
      status: 200,
      title,
      description,
      keywords,
      canonicalUrl,
      ogType: 'website',
      robots: 'index, follow',
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'Service',
            name: `${state.name} Voter List Excel Data 2027`,
            description,
            url: canonicalUrl,
            provider: { '@type': 'Organization', name: seoConfig.siteName, url: baseUrl },
            areaServed: { '@type': 'State', name: state.name },
            offers: {
              '@type': 'AggregateOffer',
              priceCurrency: 'INR',
              lowPrice: '8000',
              highPrice: '10000',
              offerCount: String(state.totalSeats),
            },
          },
          {
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Home', item: `${baseUrl}/` },
              { '@type': 'ListItem', position: 2, name: '2027 Updated Voter List', item: `${baseUrl}${seoConfig.routes.updatedList2026.path}` },
              { '@type': 'ListItem', position: 3, name: `${state.name} Voter List Excel`, item: canonicalUrl },
            ],
          },
        ],
      },
    };
  }

  const home = seoConfig.routes.home;
  return {
    status: 404,
    title: home.title,
    description: home.description,
    keywords: home.keywords,
    canonicalUrl: `${baseUrl}/`,
    ogType: 'website',
    robots: 'noindex, follow',
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: seoConfig.siteName,
      url: `${baseUrl}/`,
    },
  };
}

function injectSeoIntoHtml(html: string, seo: ResolvedRouteSeo): string {
  const safeTitle = escapeHtmlAttr(seo.title);
  const safeDesc = escapeHtmlAttr(seo.description);
  const safeKeywords = escapeHtmlAttr(seo.keywords);
  const safeCanonical = escapeHtmlAttr(seo.canonicalUrl);
  const safeOgType = escapeHtmlAttr(seo.ogType);
  const safeRobots = escapeHtmlAttr(seo.robots);
  const safeJsonLd = escapeJsonForScript(seo.jsonLd);

  return html
    .replace(/<title>[\s\S]*?<\/title>/i, `<title>${safeTitle}</title>`)
    .replace(/<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i, `<meta name="description" content="${safeDesc}" />`)
    .replace(/<meta\s+name="keywords"\s+content="[^"]*"\s*\/?>/i, `<meta name="keywords" content="${safeKeywords}" />`)
    .replace(/<meta\s+name="robots"\s+content="[^"]*"\s*\/?>/i, `<meta name="robots" content="${safeRobots}" />`)
    .replace(/<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/i, `<link rel="canonical" href="${safeCanonical}" />`)
    .replace(/<meta\s+property="og:type"\s+content="[^"]*"\s*\/?>/i, `<meta property="og:type" content="${safeOgType}" />`)
    .replace(/<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/i, `<meta property="og:title" content="${safeTitle}" />`)
    .replace(/<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/i, `<meta property="og:description" content="${safeDesc}" />`)
    .replace(/<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/i, `<meta property="og:url" content="${safeCanonical}" />`)
    .replace(/<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/?>/i, `<meta name="twitter:title" content="${safeTitle}" />`)
    .replace(/<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/?>/i, `<meta name="twitter:description" content="${safeDesc}" />`)
    .replace(
      /<script\s+id="structured-data"\s+type="application\/ld\+json">[\s\S]*?<\/script>/i,
      `<script id="structured-data" type="application/ld+json">${safeJsonLd}</script>`
    );
}

function buildSitemapXml(): string {
  const baseUrl = seoConfig.siteUrl;
  const lastmod = seoConfig.lastmod;
  const entries: { loc: string; changefreq: string; priority: string }[] = [
    ...Object.values(seoConfig.routes).map((r) => ({
      loc: `${baseUrl}${r.path}`,
      changefreq: r.changefreq,
      priority: r.priority,
    })),
    ...seoConfig.states.map((s) => ({
      loc: `${baseUrl}/${s.slug}`,
      changefreq: 'weekly',
      priority: '0.8',
    })),
  ];

  const urlsXml = entries
    .map(
      (entry) => `  <url>\n    <loc>${escapeXml(entry.loc)}</loc>\n    <lastmod>${escapeXml(lastmod)}</lastmod>\n    <changefreq>${escapeXml(entry.changefreq)}</changefreq>\n    <priority>${escapeXml(entry.priority)}</priority>\n  </url>`
    )
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urlsXml}\n</urlset>\n`;
}

function buildRobotsTxt(): string {
  return `User-agent: *\nAllow: /\nDisallow: /api/\n\nSitemap: ${seoConfig.siteUrl}/sitemap.xml\n`;
}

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
      const prompt = `Provide a very brief (max 20 words), professional, and analytical "AI Intelligence insight" about the voter demographics and electoral importance of ${locationName} (${type}) in India for 2027. Start with "AI INTELLIGENCE:"`;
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

  app.get('/2026-updated-voter-list', (_req: Request, res: Response) => {
    res.redirect(301, seoConfig.routes.updatedList2026.path);
  });

  app.get('/sitemap.xml', (_req: Request, res: Response) => {
    res.type('application/xml').send(buildSitemapXml());
  });

  app.get('/robots.txt', (_req: Request, res: Response) => {
    res.type('text/plain').send(buildRobotsTxt());
  });

  if (process.env.NODE_ENV === 'production') {
    const distDir = path.resolve(__dirname, 'dist');
    const indexHtmlTemplate = fs.readFileSync(path.join(distDir, 'index.html'), 'utf8');
    app.use(express.static(distDir, { index: false }));
    app.use((req: Request, res: Response, next: NextFunction) => {
      if (req.method === 'GET' && !req.path.startsWith('/api/') && !path.extname(req.path)) {
        const seo = resolveRouteSeo(req.path);
        const html = injectSeoIntoHtml(indexHtmlTemplate, seo);
        res.status(seo.status).type('html').send(html);
        return;
      }
      next();
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false },
      appType: 'custom',
    });
    app.use(vite.middlewares);
    app.use(async (req: Request, res: Response, next: NextFunction) => {
      if (req.method === 'GET' && !req.path.startsWith('/api/') && !path.extname(req.path)) {
        try {
          const templatePath = path.resolve(__dirname, 'index.html');
          const rawTemplate = fs.readFileSync(templatePath, 'utf8');
          const transformed = await vite.transformIndexHtml(req.originalUrl, rawTemplate);
          const seo = resolveRouteSeo(req.path);
          const html = injectSeoIntoHtml(transformed, seo);
          res.status(seo.status).type('html').send(html);
          return;
        } catch (err) {
          vite.ssrFixStacktrace(err as Error);
          next(err);
          return;
        }
      }
      next();
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
