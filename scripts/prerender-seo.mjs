import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');
const distDir = path.join(rootDir, 'dist');

const seoConfig = JSON.parse(fs.readFileSync(path.join(rootDir, 'seo-data.json'), 'utf8'));
const baseHtmlPath = path.join(distDir, 'index.html');
const baseHtml = fs.readFileSync(baseHtmlPath, 'utf8');

function escapeHtmlAttr(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
}

function escapeJsonForScript(data) {
  return JSON.stringify(data).replaceAll('<', '\\u003c');
}

function escapeXml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');
}

function injectSeoIntoHtml(html, seo) {
  const safeTitle = escapeHtmlAttr(seo.title);
  const safeDesc = escapeHtmlAttr(seo.description);
  const safeKeywords = escapeHtmlAttr(seo.keywords);
  const safeCanonical = escapeHtmlAttr(seo.canonicalUrl);
  const safeOgType = escapeHtmlAttr(seo.ogType);
  const safeJsonLd = escapeJsonForScript(seo.jsonLd);

  return html
    .replace(/<title>[\s\S]*?<\/title>/i, `<title>${safeTitle}</title>`)
    .replace(/<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i, `<meta name="description" content="${safeDesc}" />`)
    .replace(/<meta\s+name="keywords"\s+content="[^"]*"\s*\/?>/i, `<meta name="keywords" content="${safeKeywords}" />`)
    .replace(/<meta\s+name="robots"\s+content="[^"]*"\s*\/?>/i, `<meta name="robots" content="index, follow" />`)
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

const baseUrl = seoConfig.siteUrl;
const pages = [];

// Home
{
  const r = seoConfig.routes.home;
  pages.push({
    path: r.path,
    changefreq: r.changefreq,
    priority: r.priority,
    seo: {
      title: r.title,
      description: r.description,
      keywords: r.keywords,
      canonicalUrl: `${baseUrl}/`,
      ogType: 'website',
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
    },
  });
}

// 2027 Updated List
{
  const r = seoConfig.routes.updatedList2026;
  const canonicalUrl = `${baseUrl}${r.path}`;
  pages.push({
    path: r.path,
    changefreq: r.changefreq,
    priority: r.priority,
    seo: {
      title: r.title,
      description: r.description,
      keywords: r.keywords,
      canonicalUrl,
      ogType: 'website',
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
    },
  });
}

// Form 20
{
  const r = seoConfig.routes.form20;
  const canonicalUrl = `${baseUrl}${r.path}`;
  pages.push({
    path: r.path,
    changefreq: r.changefreq,
    priority: r.priority,
    seo: {
      title: r.title,
      description: r.description,
      keywords: r.keywords,
      canonicalUrl,
      ogType: 'website',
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
    },
  });
}

// PDF to Excel
{
  const r = seoConfig.routes.dataConversion;
  const canonicalUrl = `${baseUrl}${r.path}`;
  pages.push({
    path: r.path,
    changefreq: r.changefreq,
    priority: r.priority,
    seo: {
      title: r.title,
      description: r.description,
      keywords: r.keywords,
      canonicalUrl,
      ogType: 'article',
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
    },
  });
}

// Check Name in Voter List (Official ECI Guide)
{
  const r = seoConfig.routes.checkName;
  const canonicalUrl = `${baseUrl}${r.path}`;
  pages.push({
    path: r.path,
    changefreq: r.changefreq,
    priority: r.priority,
    seo: {
      title: r.title,
      description: r.description,
      keywords: r.keywords,
      canonicalUrl,
      ogType: 'article',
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
    },
  });
}

// Contact
{
  const r = seoConfig.routes.contact;
  const canonicalUrl = `${baseUrl}${r.path}`;
  pages.push({
    path: r.path,
    changefreq: r.changefreq,
    priority: r.priority,
    seo: {
      title: r.title,
      description: r.description,
      keywords: r.keywords,
      canonicalUrl,
      ogType: 'website',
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
    },
  });
}

// 31 States
for (const state of seoConfig.states) {
  const routePath = `/${state.slug}`;
  const canonicalUrl = `${baseUrl}${routePath}`;
  const title = `${state.name} Voter List Excel Download 2027 | Verified Booth Data`;
  const description = `Download official ${state.name} 2027 Voter List in Excel. Accurate booth & ward wise data for ${state.name} elections. Format: CSV/Excel.`;
  const keywords = `${state.name} voter list excel, how to convert ${state.name} voter list to excel, booth wise data ${state.name}, election roll download`;

  pages.push({
    path: routePath,
    changefreq: 'weekly',
    priority: '0.8',
    seo: {
      title,
      description,
      keywords,
      canonicalUrl,
      ogType: 'website',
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
    },
  });
}

// Write prerendered HTML files for every route
for (const page of pages) {
  const html = injectSeoIntoHtml(baseHtml, page.seo);
  if (page.path === '/') {
    fs.writeFileSync(baseHtmlPath, html, 'utf8');
  } else {
    const outDir = path.join(distDir, page.path.replace(/^\//, ''));
    fs.mkdirSync(outDir, { recursive: true });
    fs.writeFileSync(path.join(outDir, 'index.html'), html, 'utf8');
  }
}

// Write synced sitemap.xml and robots.txt into dist/
const sitemapUrls = pages
  .map(
    (p) => `  <url>\n    <loc>${escapeXml(`${baseUrl}${p.path}`)}</loc>\n    <lastmod>${escapeXml(seoConfig.lastmod)}</lastmod>\n    <changefreq>${escapeXml(p.changefreq)}</changefreq>\n    <priority>${escapeXml(p.priority)}</priority>\n  </url>`
  )
  .join('\n');
fs.writeFileSync(
  path.join(distDir, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemapUrls}\n</urlset>\n`,
  'utf8'
);
fs.writeFileSync(
  path.join(distDir, 'robots.txt'),
  `User-agent: *\nAllow: /\nDisallow: /api/\n\nSitemap: ${baseUrl}/sitemap.xml\n`,
  'utf8'
);

console.log(`Prerendered ${pages.length} static SEO pages + sitemap.xml + robots.txt into dist/`);
