import seoData from './seo-data.json';
import { INDIAN_STATES } from './constants';
import type { StateData, ViewState } from './types';

export interface PageSEO {
  path: string;
  title: string;
  description: string;
  keywords: string;
  canonicalUrl: string;
  ogType: string;
  jsonLd: Record<string, unknown>;
}

const stateMetaById = new Map(seoData.states.map((s) => [s.id, s]));
const stateDataBySlug = new Map<string, StateData>();

for (const state of INDIAN_STATES) {
  const meta = stateMetaById.get(state.id);
  if (meta) {
    stateDataBySlug.set(meta.slug, state);
  }
}

export function getStatePath(stateId: string): string {
  const meta = stateMetaById.get(stateId);
  return meta ? `/${meta.slug}` : seoData.routes.updatedList2026.path;
}

export function getRoutePath(view: ViewState, state: StateData | null = null): string {
  switch (view) {
    case 'STATE_VIEW':
      return state ? getStatePath(state.id) : seoData.routes.updatedList2026.path;
    case 'UPDATED_LIST_2026':
      return seoData.routes.updatedList2026.path;
    case 'FORM20':
      return seoData.routes.form20.path;
    case 'DATA_CONVERSION':
      return seoData.routes.dataConversion.path;
    case 'CHECK_NAME':
      return seoData.routes.checkName.path;
    case 'CONTACT':
      return seoData.routes.contact.path;
    case 'HOME':
    default:
      return seoData.routes.home.path;
  }
}

export function parseRoutePath(pathname: string): { view: ViewState; state: StateData | null } {
  const normalized = pathname.replace(/\/+$/, '').toLowerCase() || '/';

  if (normalized === '/') return { view: 'HOME', state: null };
  if (normalized === seoData.routes.updatedList2026.path) return { view: 'UPDATED_LIST_2026', state: null };
  if (normalized === seoData.routes.form20.path) return { view: 'FORM20', state: null };
  if (normalized === seoData.routes.dataConversion.path) return { view: 'DATA_CONVERSION', state: null };
  if (normalized === seoData.routes.checkName.path) return { view: 'CHECK_NAME', state: null };
  if (normalized === seoData.routes.contact.path) return { view: 'CONTACT', state: null };

  const slug = normalized.replace(/^\//, '');
  const matchedState = stateDataBySlug.get(slug);
  if (matchedState) {
    return { view: 'STATE_VIEW', state: matchedState };
  }

  return { view: 'HOME', state: null };
}

export function getPageSEO(view: ViewState, state: StateData | null): PageSEO {
  const baseUrl = seoData.siteUrl;
  const path = getRoutePath(view, state);
  const canonicalUrl = `${baseUrl}${path}`;

  if (view === 'STATE_VIEW' && state) {
    const title = `${state.name} Voter List Excel Download 2027 | Verified Booth Data`;
    const description = `Download official ${state.name} 2027 Voter List in Excel. Accurate booth & ward wise data for ${state.name} elections. Format: CSV/Excel.`;
    const keywords = `${state.name} voter list excel, how to convert ${state.name} voter list to excel, booth wise data ${state.name}, election roll download`;

    return {
      path,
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
            provider: { '@type': 'Organization', name: seoData.siteName, url: baseUrl },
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
              {
                '@type': 'ListItem',
                position: 2,
                name: '2027 Updated Voter List',
                item: `${baseUrl}${seoData.routes.updatedList2026.path}`,
              },
              { '@type': 'ListItem', position: 3, name: `${state.name} Voter List Excel`, item: canonicalUrl },
            ],
          },
        ],
      },
    };
  }

  if (view === 'DATA_CONVERSION') {
    const route = seoData.routes.dataConversion;
    return {
      path,
      title: route.title,
      description: route.description,
      keywords: route.keywords,
      canonicalUrl,
      ogType: 'article',
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'HowTo',
            name: 'How to Convert Voter List PDF to Excel',
            description: route.description,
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

  if (view === 'FORM20') {
    const route = seoData.routes.form20;
    return {
      path,
      title: route.title,
      description: route.description,
      keywords: route.keywords,
      canonicalUrl,
      ogType: 'website',
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'Service',
            name: 'Form 20 Election Result Sheet in Excel',
            description: route.description,
            url: canonicalUrl,
            provider: { '@type': 'Organization', name: seoData.siteName, url: baseUrl },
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

  if (view === 'UPDATED_LIST_2026') {
    const route = seoData.routes.updatedList2026;
    return {
      path,
      title: route.title,
      description: route.description,
      keywords: route.keywords,
      canonicalUrl,
      ogType: 'website',
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'CollectionPage',
            name: '2027 Updated Voter List - All Indian States',
            description: route.description,
            url: canonicalUrl,
          },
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

  if (view === 'CHECK_NAME') {
    const route = seoData.routes.checkName;
    return {
      path,
      title: route.title,
      description: route.description,
      keywords: route.keywords,
      canonicalUrl,
      ogType: 'article',
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'HowTo',
            name: 'How to Check Your Name in the Voter List Online (Official ECI Portal)',
            description: route.description,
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

  if (view === 'CONTACT') {
    const route = seoData.routes.contact;
    return {
      path,
      title: route.title,
      description: route.description,
      keywords: route.keywords,
      canonicalUrl,
      ogType: 'website',
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'ContactPage',
            name: 'Contact VoterListExcel.in',
            description: route.description,
            url: canonicalUrl,
          },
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

  const route = seoData.routes.home;
  return {
    path: '/',
    title: route.title,
    description: route.description,
    keywords: route.keywords,
    canonicalUrl: `${baseUrl}/`,
    ogType: 'website',
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'WebSite',
          name: seoData.siteName,
          url: `${baseUrl}/`,
          description: route.description,
        },
        {
          '@type': 'Organization',
          name: seoData.siteName,
          url: `${baseUrl}/`,
          description: route.description,
        },
        {
          '@type': 'Service',
          name: 'Voter List Excel Download & PDF to Excel Conversion',
          description: route.description,
          provider: { '@type': 'Organization', name: seoData.siteName, url: `${baseUrl}/` },
          areaServed: { '@type': 'Country', name: 'India' },
          offers: {
            '@type': 'AggregateOffer',
            priceCurrency: 'INR',
            lowPrice: '8000',
            highPrice: '10000',
          },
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
