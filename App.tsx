import React, { useState, useMemo, useEffect } from 'react';
import { 
  Search, ChevronRight, Phone, Sparkles, ArrowLeft, X, 
  FileSpreadsheet, MessageSquare, Database, CheckCircle2, 
  Download, Users, ArrowRight, Settings, FileSearch, Layers,
  ExternalLink, UserCheck, ShieldCheck
} from 'lucide-react';
import { INDIAN_STATES, CONTACT_WHATSAPP } from './constants';
import { StateData, ViewState, AssemblyConstituency } from './types';
import { getPoliticalInsight } from './services/geminiService';
import { getPageSEO, getRoutePath, getStatePath, parseRoutePath } from './seo';

// --- Helper to keep meta / canonical / JSON-LD tags synced ---
const setMetaTag = (selector: string, attrName: string, attrValue: string, content: string) => {
  let tag = document.querySelector(selector);
  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute(attrName, attrValue);
    document.head.appendChild(tag);
  }
  tag.setAttribute('content', content);
};

// --- Custom Hook for Dynamic SEO ---
const usePageSEO = (view: ViewState, state: StateData | null) => {
  useEffect(() => {
    const seo = getPageSEO(view, state);

    document.title = seo.title;
    setMetaTag('meta[name="description"]', 'name', 'description', seo.description);
    setMetaTag('meta[name="keywords"]', 'name', 'keywords', seo.keywords);
    setMetaTag('meta[property="og:type"]', 'property', 'og:type', seo.ogType);
    setMetaTag('meta[property="og:title"]', 'property', 'og:title', seo.title);
    setMetaTag('meta[property="og:description"]', 'property', 'og:description', seo.description);
    setMetaTag('meta[property="og:url"]', 'property', 'og:url', seo.canonicalUrl);
    setMetaTag('meta[name="twitter:title"]', 'name', 'twitter:title', seo.title);
    setMetaTag('meta[name="twitter:description"]', 'name', 'twitter:description', seo.description);

    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', seo.canonicalUrl);

    let jsonLdScript = document.getElementById('structured-data') as HTMLScriptElement | null;
    if (!jsonLdScript) {
      jsonLdScript = document.createElement('script');
      jsonLdScript.id = 'structured-data';
      jsonLdScript.type = 'application/ld+json';
      document.head.appendChild(jsonLdScript);
    }
    jsonLdScript.textContent = JSON.stringify(seo.jsonLd);
  }, [view, state]);
};

const isPlainLeftClick = (e: React.MouseEvent<HTMLAnchorElement>) =>
  e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey;

// --- Components ---

const AdPlaceholder = ({ text = "Google Ad Space" }: { text?: string }) => (
  <div className="w-full bg-slate-100 border-2 border-dashed border-slate-300 rounded-lg h-32 flex flex-col items-center justify-center text-slate-400 my-6 relative overflow-hidden group">
    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/50 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000"></div>
    <p className="font-bold text-xs uppercase tracking-widest">{text}</p>
    <p className="text-[10px]">Auto Ads / Display Ad</p>
  </div>
);

const Badge = ({ children, variant = 'blue', className = "" }: { children?: React.ReactNode, variant?: 'blue' | 'green' | 'amber' | 'slate' | 'whatsapp' | 'red' | 'purple' | 'orange', className?: string }) => {
  const styles = {
    blue: 'bg-blue-50 text-blue-700 border-blue-200',
    green: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    whatsapp: 'bg-green-50 text-green-700 border-green-200',
    amber: 'bg-amber-50 text-amber-700 border-amber-200',
    orange: 'bg-orange-50 text-orange-700 border-orange-200',
    slate: 'bg-slate-100 text-slate-600 border-slate-200',
    red: 'bg-red-50 text-red-700 border-red-200',
    purple: 'bg-purple-50 text-purple-700 border-purple-200',
  };
  return (
    <span className={`px-2 py-0.5 rounded text-[10px] font-bold border uppercase tracking-widest ${styles[variant]} inline-flex items-center gap-1 ${className}`}>
      {children}
    </span>
  );
};

const PremiumLogo = () => (
  <div className="flex items-center gap-2 group cursor-pointer">
    <div className="w-8 h-8 bg-orange-500 rounded-lg flex items-center justify-center text-white shadow-md group-hover:bg-orange-600 transition-colors">
      <Database className="w-4 h-4" />
    </div>
    <div className="flex flex-col">
      <span className="text-base font-black tracking-tighter text-slate-900 leading-none">
        VOTERLIST<span className="text-orange-500">EXCEL</span>
      </span>
      <span className="text-[6px] font-bold text-slate-500 uppercase tracking-[0.2em]">Verified Data Hub</span>
    </div>
  </div>
);

interface InquiryContext {
  service: string;
  stateName?: string;
  acName?: string;
  price?: number;
}

const InquiryQualifierModal = ({
  isOpen,
  onClose,
  context,
}: {
  isOpen: boolean;
  onClose: () => void;
  context: InquiryContext | null;
}) => {
  const [step, setStep] = useState<'INTENT' | 'PERSONAL' | 'BUYER'>('INTENT');
  const [buyerName, setBuyerName] = useState('');
  const [buyerState, setBuyerState] = useState('');
  const [buyerAc, setBuyerAc] = useState('');
  const [buyerRole, setBuyerRole] = useState('Election Candidate');
  const [confirmedPaid, setConfirmedPaid] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setStep('INTENT');
      setBuyerName('');
      setBuyerState(context?.stateName || '');
      setBuyerAc(context?.acName || '');
      setBuyerRole('Election Candidate');
      setConfirmedPaid(false);
    }
  }, [isOpen, context]);

  if (!isOpen) return null;

  const canSubmit =
    buyerName.trim().length >= 2 &&
    buyerState.trim().length > 0 &&
    buyerAc.trim().length >= 2 &&
    confirmedPaid;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit) return;
    const lines = [
      '*PAID BULK EXCEL INQUIRY*',
      `Service: ${context?.service || 'Bulk Voter List Excel'}`,
      `Name: ${buyerName.trim()}`,
      `Role: ${buyerRole}`,
      `State: ${buyerState}`,
      `AC / Vidhan Sabha: ${buyerAc.trim()}`,
      context?.price ? `Listed AC Price: ₹${context.price}` : 'Budget Confirmed: ₹8,000–₹10,000 per AC',
    ];
    const url = `https://wa.me/${CONTACT_WHATSAPP}?text=${encodeURIComponent(lines.join('\n'))}`;
    window.open(url, '_blank', 'noopener,noreferrer');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-sm animate-fade-in">
      <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl overflow-hidden border border-slate-200">
        <div className="bg-slate-900 p-5 text-white flex justify-between items-start gap-3">
          <div>
            <Badge variant="orange" className="mb-2">Quick Verification</Badge>
            <h3 className="text-lg font-black uppercase tracking-tight">
              {step === 'INTENT' && 'Aapko Kya Chahiye?'}
              {step === 'PERSONAL' && 'Official ECI Free Portal'}
              {step === 'BUYER' && 'Bulk Excel Order Details'}
            </h3>
          </div>
          <button onClick={onClose} aria-label="Close modal" className="bg-white/10 p-2 rounded-full hover:bg-white/20 transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6">
          {step === 'INTENT' && (
            <div className="space-y-3">
              <p className="text-xs text-slate-500 font-medium mb-4">
                Sahi service par jaane ke liye apna option chunein:
              </p>

              <button
                onClick={() => setStep('BUYER')}
                className="w-full text-left p-4 rounded-xl border-2 border-orange-200 bg-orange-50 hover:border-orange-500 transition-all group"
              >
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="font-black text-slate-900 text-sm uppercase">Buy Bulk Voter List in Excel</span>
                  <ArrowRight className="w-4 h-4 text-orange-600 group-hover:translate-x-0.5 transition-transform shrink-0" />
                </div>
                <p className="text-[11px] text-slate-600 font-medium">
                  Paid Service (₹8,000–₹10,000 per Vidhan Sabha / AC) • Political Campaigns & Agencies Only
                </p>
              </button>

              <button
                onClick={() => setStep('PERSONAL')}
                className="w-full text-left p-4 rounded-xl border-2 border-blue-100 bg-blue-50/70 hover:border-blue-400 transition-all group"
              >
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="font-black text-slate-900 text-sm uppercase">Naam Check / Add / Correction</span>
                  <ExternalLink className="w-4 h-4 text-blue-600 shrink-0" />
                </div>
                <p className="text-[11px] text-slate-600 font-medium">
                  Apna naam voter list mein add, check, ya Voter ID card download karna hai (100% Free ECI Portal)
                </p>
              </button>
            </div>
          )}

          {step === 'PERSONAL' && (
            <div className="space-y-4">
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
                <p className="text-xs font-black text-amber-900 mb-1">WhatsApp Support Is Not Available For This</p>
                <p className="text-xs text-amber-800 leading-relaxed">
                  Hum voter list mein kisi ka naam <b>add, check, ya correct nahi karte</b>. Ye sab kaam Bharat Sarkar ke official Election Commission portal par <b>100% Free</b> hota hai.
                </p>
              </div>

              <div className="space-y-2.5">
                <a
                  href="https://electoralsearch.eci.gov.in/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3.5 px-4 rounded-xl font-black uppercase tracking-widest text-xs flex items-center justify-center gap-2 transition-colors"
                >
                  Check Name Online (Free) <ExternalLink className="w-4 h-4" />
                </a>
                <a
                  href="https://voters.eci.gov.in/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full bg-slate-900 hover:bg-slate-800 text-white py-3.5 px-4 rounded-xl font-black uppercase tracking-widest text-xs flex items-center justify-center gap-2 transition-colors"
                >
                  Add Name / Form 6 / e-EPIC (Free) <ExternalLink className="w-4 h-4" />
                </a>
              </div>

              <button
                onClick={() => setStep('INTENT')}
                className="w-full text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-slate-600 pt-1"
              >
                ← Go Back
              </button>
            </div>
          )}

          {step === 'BUYER' && (
            <form onSubmit={handleSubmit} className="space-y-3.5">
              <div className="bg-emerald-50 border border-emerald-200 rounded-xl px-3.5 py-2.5 text-[11px] font-bold text-emerald-800">
                {context?.price
                  ? `${context.service} • Listed Price: ₹${context.price}`
                  : 'Paid Bulk Excel Data: ₹8,000–₹10,000 per Assembly Constituency (AC)'}
              </div>

              <div>
                <label className="block text-[10px] font-black uppercase tracking-widest text-slate-500 mb-1">Your Name *</label>
                <input
                  type="text"
                  required
                  value={buyerName}
                  onChange={(e) => setBuyerName(e.target.value)}
                  placeholder="Enter your full name"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-medium focus:border-orange-500 focus:ring-2 focus:ring-orange-100 outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-black uppercase tracking-widest text-slate-500 mb-1">State *</label>
                  <select
                    required
                    value={buyerState}
                    onChange={(e) => setBuyerState(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm font-medium bg-white focus:border-orange-500 focus:ring-2 focus:ring-orange-100 outline-none"
                  >
                    <option value="">Select State</option>
                    {INDIAN_STATES.map((s) => (
                      <option key={s.id} value={s.name}>{s.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-black uppercase tracking-widest text-slate-500 mb-1">Your Role *</label>
                  <select
                    value={buyerRole}
                    onChange={(e) => setBuyerRole(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm font-medium bg-white focus:border-orange-500 focus:ring-2 focus:ring-orange-100 outline-none"
                  >
                    <option>Election Candidate</option>
                    <option>Political Campaign Team</option>
                    <option>Election Agency / Consultant</option>
                    <option>Survey / Research Team</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-black uppercase tracking-widest text-slate-500 mb-1">Assembly Constituency (Vidhan Sabha) *</label>
                <input
                  type="text"
                  required
                  value={buyerAc}
                  onChange={(e) => setBuyerAc(e.target.value)}
                  placeholder="e.g., Ludhiana West / Full State"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-medium focus:border-orange-500 focus:ring-2 focus:ring-orange-100 outline-none"
                />
              </div>

              <label className="flex items-start gap-2.5 p-3 rounded-xl bg-slate-50 border border-slate-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={confirmedPaid}
                  onChange={(e) => setConfirmedPaid(e.target.checked)}
                  className="mt-0.5 accent-orange-500 w-4 h-4 shrink-0"
                />
                <span className="text-[11px] text-slate-700 font-medium leading-snug">
                  Main confirm karta/karti hoon ki mujhe <b>Paid Bulk Excel Data</b> (₹8,000–₹10,000 per AC) chahiye. Mujhe voter list mein naam add, check ya correction nahi karwana.
                </span>
              </label>

              <button
                type="submit"
                disabled={!canSubmit}
                className={`w-full py-3.5 rounded-xl font-black uppercase tracking-widest text-xs flex items-center justify-center gap-2 transition-all ${
                  canSubmit
                    ? 'bg-[#25D366] hover:bg-[#20bd5a] text-white shadow-lg'
                    : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                }`}
              >
                <MessageSquare className="w-4 h-4" /> Continue to WhatsApp
              </button>

              <button
                type="button"
                onClick={() => setStep('INTENT')}
                className="w-full text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-slate-600"
              >
                ← Go Back
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

const FloatingWhatsApp = ({ onOpen }: { onOpen: () => void }) => (
  <div className="fixed bottom-6 right-6 z-[999] group flex items-center gap-3">
    <div className="bg-white border border-slate-200 text-slate-800 px-3 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-opacity shadow-xl">
      Bulk Excel Data (Paid)
    </div>
    <button 
      onClick={onOpen}
      className="w-14 h-14 bg-[#25D366] text-white rounded-full flex items-center justify-center shadow-[0_4px_15px_rgba(37,211,102,0.4)] hover:scale-110 transition-transform active:scale-95"
      aria-label="Inquire about Paid Bulk Voter List Excel Data"
    >
      <MessageSquare className="w-7 h-7" />
    </button>
  </div>
);

const VisitorCounter = () => {
  const [count, setCount] = useState(12);
  useEffect(() => {
    const interval = setInterval(() => {
      setCount(prev => Math.max(8, Math.min(24, prev + (Math.random() > 0.5 ? 1 : -1))));
    }, 5000);
    return () => clearInterval(interval);
  }, []);
  return (
    <div className="flex items-center gap-2 text-[10px] font-black uppercase text-orange-600 bg-orange-50 px-2 py-1 rounded-md border border-orange-100">
      <Users className="w-3 h-3" /> {count} People viewing this
    </div>
  );
};

const LegalDisclaimer = () => (
   <section className="py-8 px-4 text-center border-t border-slate-200 bg-slate-50">
      <p className="text-[10px] text-slate-400 max-w-4xl mx-auto leading-relaxed">
         Disclaimer: VoterListExcel.in is a private data processing service. We help organize publicly available electoral roll data (PDFs) into digital formats (Excel) for ease of analysis. We are not affiliated with the Election Commission of India. All data is for internal campaign management and research purposes only.
      </p>
   </section>
);

const DataConversionView = ({ onBack, onInquire }: { onBack: () => void, onInquire: (ctx: InquiryContext) => void }) => (
  <div className="max-w-6xl mx-auto px-4 animate-fade-in pb-10">
    <button onClick={onBack} className="flex items-center gap-2 text-slate-500 hover:text-purple-600 text-[9px] font-black uppercase tracking-widest mb-10 group transition-all">
      <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" /> BACK TO HOME
    </button>

    <div className="bg-gradient-to-br from-purple-900 to-slate-900 rounded-3xl p-8 md:p-12 mb-10 text-white shadow-2xl relative overflow-hidden">
      <div className="absolute top-0 right-0 w-80 h-80 bg-purple-500 rounded-full blur-[100px] opacity-20"></div>
      <div className="relative z-10">
        <Badge variant="purple" className="mb-6">Data Expert Solutions</Badge>
        <h1 className="text-4xl md:text-6xl font-black uppercase tracking-tight mb-6">How to Convert <br/><span className="text-purple-400">Voter List to Excel?</span></h1>
        <p className="text-slate-300 text-lg max-w-2xl font-medium leading-relaxed">
          Converting scanned voter list PDFs to clean, sortable Excel files is a complex task. 
          Discover the complete guide to data extraction and our premium conversion services.
        </p>
      </div>
    </div>

    <div className="grid md:grid-cols-3 gap-8 mb-16">
      <div className="md:col-span-2 space-y-10">
        {/* Step-by-Step Guide Section */}
        <section className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm">
          <h2 className="text-2xl font-black uppercase text-slate-900 mb-8 flex items-center gap-3">
            <Settings className="w-6 h-6 text-purple-600" /> Complete Guide: PDF to Excel
          </h2>
          
          <div className="space-y-12">
            <div className="flex gap-6">
              <div className="flex-shrink-0 w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center font-black text-purple-600 text-xl border-2 border-purple-200">1</div>
              <div>
                <h3 className="text-lg font-bold text-slate-900 mb-2">Identify PDF Type</h3>
                <p className="text-sm text-slate-500 leading-relaxed mb-4">Check if your voter list is a "Digital PDF" (Searchable) or a "Scanned PDF" (Image). Scanned lists require advanced OCR technology to extract Hindi or regional languages accurately.</p>
                <div className="flex gap-2 flex-wrap">
                  <Badge variant="slate">Searchable PDF</Badge>
                  <Badge variant="slate">Scanned Image</Badge>
                  <Badge variant="slate">Regional Language OCR</Badge>
                </div>
              </div>
            </div>

            <div className="flex gap-6">
              <div className="flex-shrink-0 w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center font-black text-purple-600 text-xl border-2 border-purple-200">2</div>
              <div>
                <h3 className="text-lg font-bold text-slate-900 mb-2">OCR Processing (Scanned Lists)</h3>
                <p className="text-sm text-slate-500 leading-relaxed">Standard tools like Adobe or SmallPDF often fail with Hindi fonts or complex table structures of the Indian Electoral Roll. Professional OCR tools or manual data entry are necessary for 100% precision.</p>
              </div>
            </div>

            <div className="flex gap-6">
              <div className="flex-shrink-0 w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center font-black text-purple-600 text-xl border-2 border-purple-200">3</div>
              <div>
                <h3 className="text-lg font-bold text-slate-900 mb-2">Data Structuring & Cleaning</h3>
                <p className="text-sm text-slate-500 leading-relaxed">Once extracted, the data must be mapped into columns: S.No, EPIC Number, Name, Father/Husband Name, Age, and Gender. This is essential for <b>Panna Pramukh</b> list generation.</p>
              </div>
            </div>
          </div>
        </section>

        {/* Why Choose Us Section */}
        <section className="bg-slate-50 p-8 rounded-2xl border border-slate-200">
          <h2 className="text-xl font-black uppercase text-slate-900 mb-6">Why Hire Our Experts?</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-sm flex gap-4">
              <div className="text-purple-600"><CheckCircle2 className="w-5 h-5" /></div>
              <div>
                <h4 className="font-bold text-sm text-slate-900 mb-1">Hindi Language Experts</h4>
                <p className="text-xs text-slate-500">Perfect extraction of names in Hindi/Regional scripts.</p>
              </div>
            </div>
            <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-sm flex gap-4">
              <div className="text-purple-600"><CheckCircle2 className="w-5 h-5" /></div>
              <div>
                <h4 className="font-bold text-sm text-slate-900 mb-1">Panna Pramukh Ready</h4>
                <p className="text-xs text-slate-500">Sorted data by Part No. and Section No. for workers.</p>
              </div>
            </div>
            <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-sm flex gap-4">
              <div className="text-purple-600"><CheckCircle2 className="w-5 h-5" /></div>
              <div>
                <h4 className="font-bold text-sm text-slate-900 mb-1">EPIC Number Linking</h4>
                <p className="text-xs text-slate-500">Directly searchable Excel for quick voter verification.</p>
              </div>
            </div>
            <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-sm flex gap-4">
              <div className="text-purple-600"><CheckCircle2 className="w-5 h-5" /></div>
              <div>
                <h4 className="font-bold text-sm text-slate-900 mb-1">Affordable Pricing</h4>
                <p className="text-xs text-slate-500">Bulk conversion starting at ₹8000 per AC.</p>
              </div>
            </div>
          </div>
        </section>
      </div>

      <aside className="space-y-6">
        <div className="bg-purple-900 text-white p-6 rounded-2xl shadow-xl">
          <h3 className="font-black uppercase tracking-tight text-xl mb-4">Request Quote</h3>
          <p className="text-purple-200 text-xs mb-6">Send us a sample PDF, and we will share a free Excel sample within 1 hour.</p>
          <button 
             onClick={() => onInquire({ service: 'PDF to Excel Conversion Sample' })}
             className="w-full bg-[#25D366] text-white py-4 rounded-xl font-black uppercase tracking-widest flex items-center justify-center gap-2 shadow-lg shadow-green-900/50 hover:scale-105 transition-all"
          >
             <MessageSquare className="w-5 h-5" /> Request Excel Sample
          </button>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200">
          <h4 className="text-xs font-black uppercase tracking-widest text-slate-400 mb-4">Keyword Index</h4>
          <div className="flex flex-wrap gap-2">
            {["Voter List to Excel", "PDF to CSV", "Electoral Roll OCR", "Hindi Data Entry", "Election Analytics", "Panna Pramukh Tool", "Bulk Conversion", "Scanned PDF OCR"].map(k => (
              <span key={k} className="px-2 py-1 bg-slate-100 text-[9px] font-bold text-slate-600 rounded uppercase border border-slate-200">{k}</span>
            ))}
          </div>
        </div>

        <AdPlaceholder text="Conversion Page Ad" />
      </aside>
    </div>
  </div>
);

const PurchaseModal = ({ isOpen, onClose, ac, stateName, onInquire }: { isOpen: boolean, onClose: () => void, ac: AssemblyConstituency | null, stateName?: string, onInquire: (ctx: InquiryContext) => void }) => {
   if (!isOpen || !ac) return null;
   return (
      <div className="fixed inset-0 z-[150] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
         <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl overflow-hidden">
            <div className="bg-slate-900 p-6 text-white flex justify-between items-start">
               <div>
                  <Badge variant="orange" className="mb-2">Instant Download</Badge>
                  <h3 className="text-xl font-black uppercase tracking-tight">{ac.name}</h3>
                  <p className="text-xs text-slate-400 mt-1">{stateName} • AC No. {ac.number}</p>
               </div>
               <button onClick={onClose} className="bg-white/10 p-2 rounded-full hover:bg-white/20 transition-colors"><X className="w-4 h-4" /></button>
            </div>
            <div className="p-6">
               <div className="flex justify-between items-center mb-6">
                  <div>
                     <p className="text-xs font-bold text-slate-500 uppercase">Data Year</p>
                     <p className="font-bold text-slate-900">{ac.dataYear}</p>
                  </div>
                  <div className="text-right">
                     <p className="text-xs font-bold text-slate-500 uppercase">Price</p>
                     <p className="text-2xl font-black text-green-600">₹{ac.price}</p>
                  </div>
               </div>
               
               <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 mb-6 space-y-2">
                  <div className="flex items-center gap-2 text-xs font-medium text-slate-600">
                     <CheckCircle2 className="w-4 h-4 text-green-500" /> Full Booth Wise Voter Data
                  </div>
                  <div className="flex items-center gap-2 text-xs font-medium text-slate-600">
                     <CheckCircle2 className="w-4 h-4 text-green-500" /> Phone Numbers (Where Available)
                  </div>
                  <div className="flex items-center gap-2 text-xs font-medium text-slate-600">
                     <CheckCircle2 className="w-4 h-4 text-green-500" /> Excel (.xlsx) Format
                  </div>
               </div>

               <button 
                  onClick={() => {
                    onClose();
                    onInquire({ service: 'Buy Voter List Excel', stateName, acName: ac.name, price: ac.price });
                  }}
                  className="w-full bg-[#25D366] hover:bg-[#20bd5a] text-white py-4 rounded-xl font-black uppercase tracking-widest flex items-center justify-center gap-2 shadow-lg shadow-green-200 transition-all active:scale-95"
               >
                  <MessageSquare className="w-5 h-5" /> Buy via WhatsApp
               </button>
            </div>
         </div>
      </div>
   );
};

const StateView = ({ state, onBack, onBuy }: { state: StateData, onBack: () => void, onBuy: (ac: AssemblyConstituency) => void }) => {
   const [searchTerm, setSearchTerm] = useState("");
   const filteredAcs = useMemo(() => {
      return state.acs.filter(ac => ac.name.toLowerCase().includes(searchTerm.toLowerCase()));
   }, [state.acs, searchTerm]);

   const [insight, setInsight] = useState("");

   useEffect(() => {
      getPoliticalInsight(state.name, 'STATE').then(setInsight);
   }, [state.name]);

   return (
      <div className="max-w-7xl mx-auto px-4 pb-12 animate-fade-in">
         <button onClick={onBack} className="flex items-center gap-2 text-slate-500 hover:text-orange-500 text-[9px] font-black uppercase tracking-widest mb-8 group transition-all">
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" /> BACK TO ALL STATES
         </button>

         <div className="flex flex-col md:flex-row justify-between items-end mb-8 gap-6">
            <div>
               <div className="inline-flex items-center gap-2 px-3 py-1 bg-blue-50 border border-blue-100 rounded-full mb-4">
                  <Badge variant="blue">Verified Data</Badge>
                  <span className="text-[10px] font-bold text-blue-700 uppercase tracking-widest">Last Updated: 2027</span>
               </div>
               <h1 className="text-4xl md:text-6xl font-black uppercase tracking-tight text-slate-900 mb-2">{state.name}</h1>
               <p className="text-slate-500 font-medium">Select your Assembly Constituency to download booth-wise list.</p>
            </div>
            <div className="relative w-full md:w-96">
               <input 
                  type="text" 
                  placeholder="Search Constituency Name..." 
                  className="w-full pl-12 pr-4 py-4 rounded-xl border border-slate-200 shadow-sm focus:border-orange-500 focus:ring-4 focus:ring-orange-100 outline-none transition-all font-bold text-sm"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
               />
               <Search className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
            </div>
         </div>

         <div className="bg-gradient-to-r from-slate-900 to-slate-800 text-white p-6 rounded-2xl shadow-xl mb-12 flex items-start gap-4">
            <div className="p-3 bg-white/10 rounded-lg"><Sparkles className="w-6 h-6 text-orange-400" /></div>
            <div>
               <h3 className="text-xs font-black uppercase tracking-widest text-orange-400 mb-2">AI Strategic Intelligence</h3>
               <p className="text-sm md:text-base leading-relaxed font-medium opacity-90 italic">"{insight}"</p>
            </div>
         </div>

         <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {filteredAcs.map((ac) => (
               <div key={ac.id} className="bg-white p-5 rounded-xl border border-slate-200 hover:border-orange-300 hover:shadow-lg transition-all group relative">
                  <div className="flex justify-between items-start mb-4">
                     <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">AC No. {ac.number}</span>
                     <Badge variant="green" className="opacity-0 group-hover:opacity-100 transition-opacity">Ready</Badge>
                  </div>
                  <h3 className="text-lg font-black uppercase text-slate-900 mb-1 truncate">{ac.name}</h3>
                  <p className="text-xs text-slate-500 font-bold mb-6">{ac.partsCount} Booths • {ac.dataYear}</p>
                  <div className="flex items-center justify-between mt-auto pt-4 border-t border-slate-50">
                     <span className="text-lg font-black text-slate-700">₹{ac.price}</span>
                     <button onClick={() => onBuy(ac)} className="bg-slate-900 hover:bg-orange-500 text-white px-4 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-colors flex items-center gap-2">
                        Download <Download className="w-3 h-3" />
                     </button>
                  </div>
               </div>
            ))}
         </div>
      </div>
   );
};

const Form20View = ({ onBack, onInquire }: { onBack: () => void, onInquire: (ctx: InquiryContext) => void }) => (
   <div className="max-w-6xl mx-auto px-4 animate-fade-in pb-10">
      <button onClick={onBack} className="flex items-center gap-2 text-slate-500 hover:text-emerald-600 text-[9px] font-black uppercase tracking-widest mb-10 group transition-all">
         <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" /> BACK TO HOME
      </button>

      <div className="bg-gradient-to-br from-emerald-900 to-slate-900 rounded-3xl p-8 md:p-12 mb-10 text-white shadow-2xl relative border-b-4 border-emerald-500">
         <h1 className="text-4xl md:text-6xl font-black uppercase tracking-tight mb-4">Form 20 Result <br/><span className="text-emerald-400">in Excel Format</span></h1>
         <p className="text-slate-300 text-lg max-w-xl mb-8">Download Booth-wise result sheets. Perfect for trend analysis and weak-booth identification.</p>
         <button 
            onClick={() => onInquire({ service: 'Form 20 Result in Excel' })}
            className="bg-emerald-500 hover:bg-emerald-600 text-white px-8 py-4 rounded-xl font-black uppercase tracking-widest transition-all shadow-lg"
         >
            Buy Form 20 Excel
         </button>
      </div>
      <AdPlaceholder text="Form 20 Bottom Ad" />
   </div>
);

const CheckNameView = ({ onBack, onBulkClick }: { onBack: () => void, onBulkClick: () => void }) => (
  <div className="max-w-6xl mx-auto px-4 animate-fade-in pb-12">
    <button onClick={onBack} className="flex items-center gap-2 text-slate-500 hover:text-blue-600 text-[9px] font-black uppercase tracking-widest mb-8 group transition-all">
      <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" /> BACK TO HOME
    </button>

    <div className="bg-gradient-to-br from-blue-900 to-slate-900 rounded-3xl p-8 md:p-12 mb-8 text-white shadow-2xl relative overflow-hidden">
      <div className="absolute top-0 right-0 w-80 h-80 bg-blue-500 rounded-full blur-[100px] opacity-20"></div>
      <div className="relative z-10">
        <Badge variant="blue" className="mb-6">Free Official ECI Links • Independent Guide</Badge>
        <h1 className="text-4xl md:text-6xl font-black uppercase tracking-tight mb-4">Check Your Name <br /><span className="text-blue-400">in Voter List Online</span></h1>
        <p className="text-slate-300 text-base md:text-lg max-w-2xl font-medium leading-relaxed mb-8">
          Voter list mein apna naam, polling booth, aur EPIC details free mein check karne ke liye niche diye gaye official Election Commission of India (ECI) portal links ka use karein.
        </p>
        <div className="flex flex-wrap gap-4">
          <a
            href="https://electoralsearch.eci.gov.in/"
            target="_blank"
            rel="noopener noreferrer"
            className="bg-orange-500 hover:bg-orange-600 text-white px-7 py-4 rounded-xl font-black uppercase tracking-widest text-xs transition-all inline-flex items-center gap-2 shadow-lg"
          >
            Search Name on ECI Portal <ExternalLink className="w-4 h-4" />
          </a>
          <a
            href="https://voters.eci.gov.in/"
            target="_blank"
            rel="noopener noreferrer"
            className="bg-white/10 hover:bg-white/20 text-white px-7 py-4 rounded-xl font-black uppercase tracking-widest text-xs transition-all border border-white/20 inline-flex items-center gap-2"
          >
            Download e-EPIC / Voter PDF <ExternalLink className="w-4 h-4" />
          </a>
        </div>
      </div>
    </div>

    <AdPlaceholder text="Voter Search Guide Top Ad" />

    <div className="grid md:grid-cols-3 gap-6 mb-10">
      <a
        href="https://electoralsearch.eci.gov.in/"
        target="_blank"
        rel="noopener noreferrer"
        className="block bg-white p-6 rounded-2xl border border-slate-200 hover:border-blue-400 hover:shadow-lg transition-all group"
      >
        <div className="w-11 h-11 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center mb-4">
          <Search className="w-5 h-5" />
        </div>
        <h2 className="font-black text-slate-900 uppercase text-sm mb-2 flex items-center justify-between gap-2">
          Search Name by Details / EPIC
          <ExternalLink className="w-4 h-4 text-slate-400 group-hover:text-blue-600 shrink-0" />
        </h2>
        <p className="text-xs text-slate-500 leading-relaxed mb-3">Apna naam, pita/pati ka naam, age, state ya Voter ID (EPIC) number daal kar seedha official electoral roll mein record check karein.</p>
        <span className="text-[10px] font-black uppercase tracking-widest text-blue-600">electoralsearch.eci.gov.in</span>
      </a>

      <a
        href="https://voters.eci.gov.in/"
        target="_blank"
        rel="noopener noreferrer"
        className="block bg-white p-6 rounded-2xl border border-slate-200 hover:border-emerald-400 hover:shadow-lg transition-all group"
      >
        <div className="w-11 h-11 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center mb-4">
          <Download className="w-5 h-5" />
        </div>
        <h2 className="font-black text-slate-900 uppercase text-sm mb-2 flex items-center justify-between gap-2">
          Download Official PDF & e-EPIC
          <ExternalLink className="w-4 h-4 text-slate-400 group-hover:text-emerald-600 shrink-0" />
        </h2>
        <p className="text-xs text-slate-500 leading-relaxed mb-3">Digital Voter ID Card (e-EPIC) aur official Election Commission PDF electoral roll bilkul free download karein.</p>
        <span className="text-[10px] font-black uppercase tracking-widest text-emerald-600">voters.eci.gov.in</span>
      </a>

      <a
        href="https://voters.eci.gov.in/"
        target="_blank"
        rel="noopener noreferrer"
        className="block bg-white p-6 rounded-2xl border border-slate-200 hover:border-orange-400 hover:shadow-lg transition-all group"
      >
        <div className="w-11 h-11 bg-orange-50 text-orange-600 rounded-xl flex items-center justify-center mb-4">
          <UserCheck className="w-5 h-5" />
        </div>
        <h2 className="font-black text-slate-900 uppercase text-sm mb-2 flex items-center justify-between gap-2">
          New Voter / Name Correction
          <ExternalLink className="w-4 h-4 text-slate-400 group-hover:text-orange-600 shrink-0" />
        </h2>
        <p className="text-xs text-slate-500 leading-relaxed mb-3">Naye voter registration (Form 6), naam deletion (Form 7), ya address/name correction (Form 8) ke liye apply karein.</p>
        <span className="text-[10px] font-black uppercase tracking-widest text-orange-600">voters.eci.gov.in</span>
      </a>
    </div>

    <div className="grid md:grid-cols-3 gap-8 mb-10">
      <div className="md:col-span-2 bg-white p-8 rounded-2xl border border-slate-200 shadow-sm">
        <h2 className="text-xl font-black uppercase text-slate-900 mb-6 flex items-center gap-2">
          <ShieldCheck className="w-6 h-6 text-blue-600" /> Voter List Mein Apna Naam Kaise Check Karein?
        </h2>
        <div className="space-y-6">
          <div className="flex gap-4">
            <div className="flex-shrink-0 w-9 h-9 bg-blue-100 rounded-full flex items-center justify-center font-black text-blue-700 text-sm">1</div>
            <div>
              <h3 className="font-bold text-slate-900 text-sm mb-1">Official ECI Portal Kholein</h3>
              <p className="text-xs text-slate-500 leading-relaxed">Upar diye gaye button par click karke Election Commission of India ki official site <b>electoralsearch.eci.gov.in</b> open karein.</p>
            </div>
          </div>
          <div className="flex gap-4">
            <div className="flex-shrink-0 w-9 h-9 bg-blue-100 rounded-full flex items-center justify-center font-black text-blue-700 text-sm">2</div>
            <div>
              <h3 className="font-bold text-slate-900 text-sm mb-1">Search Option Chunein</h3>
              <p className="text-xs text-slate-500 leading-relaxed"><b>Search by EPIC</b> (Voter ID number), <b>Search by Details</b> (Naam, Pita ka Naam, Age, District), ya <b>Search by Mobile</b> mein se koi ek chunein.</p>
            </div>
          </div>
          <div className="flex gap-4">
            <div className="flex-shrink-0 w-9 h-9 bg-blue-100 rounded-full flex items-center justify-center font-black text-blue-700 text-sm">3</div>
            <div>
              <h3 className="font-bold text-slate-900 text-sm mb-1">Captcha Daalkar Result Dekhein</h3>
              <p className="text-xs text-slate-500 leading-relaxed">Captcha code enter karke <b>Search</b> dabaein. Aapko apna Serial Number, Part Number, Assembly Constituency, aur Polling Booth ka naam screen par dikh jayega.</p>
            </div>
          </div>
        </div>

        <div className="mt-8 bg-amber-50 border border-amber-200 rounded-xl p-4">
          <p className="text-xs font-bold text-amber-900 mb-1">Important Notice (Individual Voters):</p>
          <p className="text-xs text-amber-800 leading-relaxed">
            Personal voter list check, Voter ID correction, ya e-EPIC download ke liye humara WhatsApp number nahi hai. Kripya upar diye gaye <b>official ECI portal (100% Free)</b> ka hi istemal karein. Humari service sirf political campaigns aur bulk Excel data conversion ke liye hai.
          </p>
        </div>
      </div>

      <aside className="space-y-6">
        <div className="bg-slate-900 text-white p-6 rounded-2xl shadow-xl">
          <Badge variant="orange" className="mb-3">Campaign Teams Only</Badge>
          <h3 className="font-black uppercase tracking-tight text-lg mb-2">Need Bulk Excel Data?</h3>
          <p className="text-slate-300 text-xs leading-relaxed mb-5">
            Agar aapko kisi poore Vidhan Sabha (AC) ka booth-wise voter list <b>Excel (.xlsx)</b> format mein chahiye, to state-wise data yahan dekhein.
          </p>
          <button
            onClick={onBulkClick}
            className="w-full bg-orange-500 hover:bg-orange-600 text-white py-3.5 rounded-xl font-black uppercase tracking-widest text-xs transition-colors flex items-center justify-center gap-2"
          >
            Browse State Excel Data <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <AdPlaceholder text="Check Name Sidebar Ad" />
      </aside>
    </div>

    <AdPlaceholder text="Voter Search Guide Bottom Ad" />
  </div>
);

const UpdatedList2026View = ({ onBack, onStateClick }: { onBack: () => void, onStateClick: (state: StateData) => void }) => {
  const [searchTerm, setSearchTerm] = useState("");
  const filteredStates = useMemo(() => {
    return INDIAN_STATES.filter(state => state.name.toLowerCase().includes(searchTerm.toLowerCase()));
  }, [searchTerm]);

  return (
    <div className="max-w-7xl mx-auto px-4 pb-12 animate-fade-in">
      <button onClick={onBack} className="flex items-center gap-2 text-slate-500 hover:text-orange-500 text-[9px] font-black uppercase tracking-widest mb-8 group transition-all">
        <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" /> BACK TO HOME
      </button>

      <div className="text-center mb-8">
        <Badge variant="orange" className="mb-4">All India Data 2027</Badge>
        <h1 className="text-4xl md:text-6xl font-black uppercase tracking-tight text-slate-900 mb-2">2027 Updated Voter List</h1>
        <p className="text-slate-500 font-medium max-w-2xl mx-auto">Select a State or Union Territory to view all Assembly Constituencies and download the voter list in Excel format.</p>
      </div>

      <div className="max-w-4xl mx-auto mb-10 bg-blue-50 border border-blue-200 rounded-2xl p-5 md:p-6 flex flex-col md:flex-row items-center justify-between gap-4 shadow-sm">
        <div className="flex items-start gap-3 text-left">
          <div className="w-10 h-10 bg-blue-600 text-white rounded-xl flex items-center justify-center shrink-0 mt-0.5">
            <UserCheck className="w-5 h-5" />
          </div>
          <div>
            <p className="text-sm font-black text-slate-900 uppercase tracking-tight">Check Your Name in Voter List (Free Official ECI Portal)</p>
            <p className="text-xs text-slate-600 font-medium mt-0.5">Apna naam, booth ya Voter ID (EPIC) check karne ke liye neeche official Election Commission of India portal par jayein. Neeche diye gaye state cards sirf bulk Excel data ke liye hain.</p>
          </div>
        </div>
        <div className="flex flex-wrap justify-center md:justify-end gap-2 shrink-0">
          <a
            href="https://electoralsearch.eci.gov.in/"
            target="_blank"
            rel="noopener noreferrer"
            className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest inline-flex items-center gap-2 transition-colors shadow-sm"
          >
            Check Your Name <ExternalLink className="w-3.5 h-3.5" />
          </a>
          <a
            href="https://voters.eci.gov.in/"
            target="_blank"
            rel="noopener noreferrer"
            className="bg-white hover:bg-slate-50 text-blue-700 border border-blue-200 px-4 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest inline-flex items-center gap-1.5 transition-colors"
          >
            e-EPIC / PDF <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>

      <div className="relative w-full md:w-1/2 mx-auto mb-12">
        <input
          type="text"
          placeholder="Search State Name..."
          className="w-full pl-12 pr-4 py-4 rounded-xl border border-slate-200 shadow-sm focus:border-orange-500 focus:ring-4 focus:ring-orange-100 outline-none transition-all font-bold text-sm"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
        <Search className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {filteredStates.map((state) => (
          <a
            key={state.id}
            href={getStatePath(state.id)}
            onClick={(e) => {
              if (isPlainLeftClick(e)) {
                e.preventDefault();
                onStateClick(state);
              }
            }}
            className="block bg-white hover:bg-slate-50 border border-slate-200 hover:border-orange-300 p-6 rounded-xl cursor-pointer transition-all group shadow-sm"
          >
            <div className="flex justify-between items-start mb-4">
              <div className="w-12 h-12 bg-slate-100 rounded-lg flex items-center justify-center text-slate-400 font-black text-xl group-hover:bg-orange-500 group-hover:text-white transition-colors">{state.code}</div>
              <Badge variant="slate">{state.totalSeats} Seats</Badge>
            </div>
            <h3 className="text-lg font-black uppercase text-slate-900 group-hover:text-orange-600 transition-colors">{state.name}</h3>
            <p className="text-xs text-slate-500 font-medium mt-1">Browse Constituencies <ChevronRight className="w-3 h-3 inline" /></p>
          </a>
        ))}
      </div>
    </div>
  );
};


const App = () => {
  const initialRoute = useMemo(() => {
    if (typeof window === 'undefined') return { view: 'HOME' as ViewState, state: null as StateData | null };
    return parseRoutePath(window.location.pathname);
  }, []);

  const [view, setView] = useState<ViewState>(initialRoute.view);
  const [selectedState, setSelectedState] = useState<StateData | null>(initialRoute.state);
  const [selectedAc, setSelectedAc] = useState<AssemblyConstituency | null>(null);
  const [isPurchaseModalOpen, setIsPurchaseModalOpen] = useState(false);
  const [inquiryContext, setInquiryContext] = useState<InquiryContext | null>(null);

  const openQualifier = (ctx: InquiryContext) => {
    setInquiryContext(ctx);
  };

  usePageSEO(view, selectedState);

  useEffect(() => {
    const handlePopState = () => {
      const next = parseRoutePath(window.location.pathname);
      setView(next.view);
      setSelectedState(next.state);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigate = (nextView: ViewState, nextState: StateData | null = null) => {
    setView(nextView);
    setSelectedState(nextState);
    const targetPath = getRoutePath(nextView, nextState);
    if (window.location.pathname !== targetPath) {
      window.history.pushState({}, '', targetPath);
    }
    window.scrollTo(0, 0);
  };

  const handleStateClick = (state: StateData) => {
    navigate('STATE_VIEW', state);
  };

  const makeNavHandler = (nextView: ViewState, nextState: StateData | null = null) => (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (isPlainLeftClick(e)) {
      e.preventDefault();
      navigate(nextView, nextState);
    }
  };

  const renderContent = () => {
    switch (view) {
      case 'STATE_VIEW':
        return selectedState ? <StateView state={selectedState} onBack={() => navigate('UPDATED_LIST_2026')} onBuy={(ac) => { setSelectedAc(ac); setIsPurchaseModalOpen(true); }} /> : null;
      case 'UPDATED_LIST_2026':
        return <UpdatedList2026View onBack={() => navigate('HOME')} onStateClick={handleStateClick} />;
      case 'FORM20':
        return <Form20View onBack={() => navigate('HOME')} onInquire={openQualifier} />;
      case 'DATA_CONVERSION':
        return <DataConversionView onBack={() => navigate('HOME')} onInquire={openQualifier} />;
      case 'CHECK_NAME':
        return <CheckNameView onBack={() => navigate('HOME')} onBulkClick={() => navigate('UPDATED_LIST_2026')} />;
      case 'CONTACT':
        return (
           <div className="max-w-4xl mx-auto px-4 animate-fade-in pb-10">
              <button onClick={() => navigate('HOME')} className="mb-10 text-[9px] font-black uppercase tracking-widest text-slate-500 hover:text-orange-500 flex items-center gap-2"><ArrowLeft className="w-4 h-4" /> BACK</button>
              <div className="bg-white rounded-3xl shadow-xl border border-slate-200 p-10 text-center">
                 <Badge variant="orange" className="mb-4">Paid Bulk Excel Data Only</Badge>
                 <h2 className="text-3xl font-black mb-4">Contact Us</h2>
                 <p className="text-slate-500 mb-6 max-w-lg mx-auto">Only for political campaigns &amp; agencies purchasing booth-wise Voter List in Excel format (₹8,000–₹10,000 per AC).</p>
                 <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-8 max-w-lg mx-auto text-left">
                    <p className="text-xs font-bold text-amber-900 mb-1">Naam Check / Add / Correction?</p>
                    <p className="text-xs text-amber-800">Kripya WhatsApp na karein — yeh kaam <a href="https://voters.eci.gov.in/" target="_blank" rel="noopener noreferrer" className="underline font-bold">voters.eci.gov.in</a> par 100% Free hota hai.</p>
                 </div>
                 <button onClick={() => openQualifier({ service: 'Bulk Voter List Excel Inquiry' })} className="bg-[#25D366] text-white px-10 py-5 rounded-2xl font-black uppercase text-base md:text-lg shadow-xl hover:scale-105 transition-all">Verify &amp; Order Bulk Excel</button>
              </div>
           </div>
        );
      case 'HOME':
      default:
        return (
          <div className="max-w-7xl mx-auto px-4 pb-20">
            <div className="text-center py-20 bg-slate-900 text-white rounded-3xl mb-16 relative overflow-hidden shadow-2xl">
              <div className="relative z-10 px-4">
                <Badge variant="orange" className="mb-6 scale-110">India's #1 Election Data Provider</Badge>
                <h1 className="text-5xl md:text-7xl font-black uppercase tracking-tighter mb-6">Win Your <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-400 to-yellow-300">Election</span></h1>
                <p className="text-slate-400 text-lg md:text-xl font-medium max-w-2xl mx-auto mb-10">Download voter list in excel format assembly wise (2026-27). Paid booth-wise .xlsx data &amp; PDF to Excel conversion for political campaigns.</p>
                <div className="flex flex-col md:flex-row justify-center gap-4">
                   <button onClick={() => document.getElementById('states-section')?.scrollIntoView({ behavior: 'smooth' })} className="bg-orange-500 hover:bg-orange-600 text-white px-8 py-4 rounded-xl font-black uppercase tracking-widest transition-all flex items-center justify-center gap-2">Download Data <ArrowRight className="w-5 h-5" /></button>
                   <a href={getRoutePath('DATA_CONVERSION')} onClick={makeNavHandler('DATA_CONVERSION')} className="bg-white/10 hover:bg-white/20 text-white px-8 py-4 rounded-xl font-black uppercase tracking-widest transition-all border border-white/10">Convert PDF to Excel</a>
                </div>
              </div>
            </div>

            <a
              href={getRoutePath('CHECK_NAME')}
              onClick={makeNavHandler('CHECK_NAME')}
              className="mb-10 bg-blue-50 hover:bg-blue-100/80 border border-blue-200 rounded-2xl p-4 md:p-5 flex flex-col sm:flex-row items-center justify-between gap-4 transition-all group shadow-sm"
            >
              <div className="flex items-center gap-3 text-center sm:text-left">
                <div className="w-10 h-10 bg-blue-600 text-white rounded-xl flex items-center justify-center shrink-0">
                  <UserCheck className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-sm font-black text-slate-900 uppercase tracking-tight">Apna Naam Voter List Mein Check Karna Hai? (Free)</p>
                  <p className="text-xs text-slate-600 font-medium">Official Election Commission of India (ECI) portal se turant apna naam, booth aur e-EPIC check karein.</p>
                </div>
              </div>
              <span className="bg-blue-600 group-hover:bg-blue-700 text-white px-5 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest inline-flex items-center gap-2 shrink-0 transition-colors">
                Check Name Online <ExternalLink className="w-3.5 h-3.5" />
              </span>
            </a>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-20">
               <a href={getRoutePath('FORM20')} onClick={makeNavHandler('FORM20')} className="block bg-emerald-50 hover:bg-emerald-100 p-6 rounded-2xl border border-emerald-100 cursor-pointer transition-all group">
                  <FileSpreadsheet className="w-8 h-8 text-emerald-600 mb-3 group-hover:scale-110" />
                  <h3 className="font-black text-slate-900 uppercase text-sm">Form 20 Excel</h3>
                  <p className="text-[10px] text-slate-500 font-bold mt-1">Booth Wise Result</p>
               </a>
               <a href={getRoutePath('DATA_CONVERSION')} onClick={makeNavHandler('DATA_CONVERSION')} className="block bg-purple-50 hover:bg-purple-100 p-6 rounded-2xl border border-purple-100 cursor-pointer transition-all group">
                  <FileSearch className="w-8 h-8 text-purple-600 mb-3 group-hover:scale-110" />
                  <h3 className="font-black text-slate-900 uppercase text-sm">PDF to Excel</h3>
                  <p className="text-[10px] text-slate-500 font-bold mt-1">Guide & Service</p>
               </a>
               <a href={getRoutePath('UPDATED_LIST_2026')} onClick={makeNavHandler('UPDATED_LIST_2026')} className="block bg-blue-50 hover:bg-blue-100 p-6 rounded-2xl border border-blue-100 cursor-pointer transition-all group">
                  <Layers className="w-8 h-8 text-blue-600 mb-3 group-hover:scale-110" />
                  <h3 className="font-black text-slate-900 uppercase text-sm">2027 Updated List</h3>
                  <p className="text-[10px] text-slate-500 font-bold mt-1">All India Data</p>
               </a>
               <div onClick={() => openQualifier({ service: 'Full State Bulk Quote' })} className="bg-orange-50 hover:bg-orange-100 p-6 rounded-2xl border border-orange-100 cursor-pointer transition-all group">
                  <Phone className="w-8 h-8 text-orange-600 mb-3 group-hover:scale-110" />
                  <h3 className="font-black text-slate-900 uppercase text-sm">Bulk Quote</h3>
                  <p className="text-[10px] text-slate-500 font-bold mt-1">Full State Data</p>
               </div>
            </div>

            <div id="states-section" className="mb-20">
               <h2 className="text-2xl font-black uppercase tracking-tight text-center mb-8">Select Your State</h2>
               <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                  {INDIAN_STATES.slice(0, 8).map((state) => (
                     <a
                       key={state.id}
                       href={getStatePath(state.id)}
                       onClick={makeNavHandler('STATE_VIEW', state)}
                       className="block bg-white hover:bg-slate-50 border border-slate-200 hover:border-orange-300 p-6 rounded-xl cursor-pointer transition-all group shadow-sm"
                     >
                        <div className="flex justify-between items-start mb-4">
                           <div className="w-12 h-12 bg-slate-100 rounded-lg flex items-center justify-center text-slate-400 font-black text-xl group-hover:bg-orange-500 group-hover:text-white transition-colors">{state.code}</div>
                           <Badge variant="slate">{state.totalSeats} Seats</Badge>
                        </div>
                        <h3 className="text-lg font-black uppercase text-slate-900 group-hover:text-orange-600 transition-colors">{state.name}</h3>
                        <p className="text-xs text-slate-500 font-medium mt-1">Browse Constituencies <ChevronRight className="w-3 h-3 inline" /></p>
                     </a>
                  ))}
               </div>
                <div className="text-center mt-8">
                    <a href={getRoutePath('UPDATED_LIST_2026')} onClick={makeNavHandler('UPDATED_LIST_2026')} className="bg-slate-900 hover:bg-orange-500 text-white px-8 py-3 rounded-lg text-xs font-black uppercase tracking-widest transition-colors inline-flex items-center gap-2 mx-auto">
                        View All States <ArrowRight className="w-4 h-4" />
                    </a>
                </div>
            </div>

            <section className="max-w-4xl mx-auto mb-8">
              <h2 className="text-2xl font-black uppercase tracking-tight text-center mb-6">Frequently Asked Questions</h2>
              <div className="space-y-4">
                <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6">
                  <h3 className="font-black text-slate-900 text-sm mb-2">How to download voter list in excel format assembly wise?</h3>
                  <p className="text-xs text-slate-600 leading-relaxed">Select your state and assembly constituency on VoterListExcel.in, check the booth count and pricing, and request instant WhatsApp delivery in Excel (.xlsx/CSV) format for 2026-27.</p>
                </div>
                <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6">
                  <h3 className="font-black text-slate-900 text-sm mb-2">Do you convert voter list 2026 PDF download files to Excel?</h3>
                  <p className="text-xs text-slate-600 leading-relaxed">Yes. We convert scanned and digital Hindi or regional language electoral roll PDFs into clean, sortable Excel sheets with EPIC number, name, relative name, age, and gender columns.</p>
                </div>
                <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6">
                  <h3 className="font-black text-slate-900 text-sm mb-2">Do you provide Form 20 booth-wise election result sheets in Excel?</h3>
                  <p className="text-xs text-slate-600 leading-relaxed">Yes. Sortable and filterable Form 20 Final Result Sheets in Excel format are available for booth-level trend analysis and weak-booth identification.</p>
                </div>
              </div>
            </section>
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-white font-sans selection:bg-orange-100 selection:text-orange-900">
      <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <a href="/" onClick={makeNavHandler('HOME')}><PremiumLogo /></a>
          <div className="hidden md:flex items-center gap-7">
             <a href="/" onClick={makeNavHandler('HOME')} className={`text-xs font-bold uppercase tracking-widest ${view === 'HOME' ? 'text-orange-500' : 'text-slate-600'}`}>Home</a>
             <a href={getRoutePath('CHECK_NAME')} onClick={makeNavHandler('CHECK_NAME')} className={`text-xs font-bold uppercase tracking-widest ${view === 'CHECK_NAME' ? 'text-blue-600' : 'text-slate-600'}`}>Check Name</a>
             <a href={getRoutePath('UPDATED_LIST_2026')} onClick={makeNavHandler('UPDATED_LIST_2026')} className={`text-xs font-bold uppercase tracking-widest ${view === 'UPDATED_LIST_2026' ? 'text-orange-500' : 'text-slate-600'}`}>2027 List</a>
             <a href={getRoutePath('FORM20')} onClick={makeNavHandler('FORM20')} className={`text-xs font-bold uppercase tracking-widest ${view === 'FORM20' ? 'text-orange-500' : 'text-slate-600'}`}>Form 20</a>
             <a href={getRoutePath('DATA_CONVERSION')} onClick={makeNavHandler('DATA_CONVERSION')} className={`text-xs font-bold uppercase tracking-widest ${view === 'DATA_CONVERSION' ? 'text-orange-500' : 'text-slate-600'}`}>Convert PDF</a>
             <a href={getRoutePath('CONTACT')} onClick={makeNavHandler('CONTACT')} className="bg-slate-900 hover:bg-slate-800 text-white px-4 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-colors">Support</a>
          </div>
        </div>
      </nav>

      <main className="pt-8">{renderContent()}</main>

      <footer className="bg-slate-50 border-t border-slate-200 py-12 px-4 mt-auto">
         <div className="max-w-7xl mx-auto grid md:grid-cols-4 gap-8 mb-8">
            <div className="md:col-span-2">
               <a href="/" onClick={makeNavHandler('HOME')} className="inline-block"><PremiumLogo /></a>
               <p className="text-xs text-slate-500 mt-4 leading-relaxed max-w-sm">VoterListExcel.in provides premium electoral data solutions for 2027. Specializing in "How to convert voter list to excel" and booth-wise analysis.</p>
            </div>
            <div>
               <h4 className="font-bold text-slate-900 uppercase text-xs tracking-widest mb-4">Services</h4>
               <ul className="space-y-2 text-xs text-slate-500 font-medium">
                  <li><a href={getRoutePath('CHECK_NAME')} onClick={makeNavHandler('CHECK_NAME')} className="cursor-pointer hover:text-orange-500">Check Name in Voter List (ECI)</a></li>
                  <li><a href={getRoutePath('DATA_CONVERSION')} onClick={makeNavHandler('DATA_CONVERSION')} className="cursor-pointer hover:text-orange-500 underline underline-offset-4 decoration-slate-200">PDF to Excel Conversion Guide</a></li>
                  <li><a href={getRoutePath('FORM20')} onClick={makeNavHandler('FORM20')} className="cursor-pointer hover:text-orange-500">Booth Wise Results</a></li>
                  <li><a href={getRoutePath('CONTACT')} onClick={makeNavHandler('CONTACT')} className="cursor-pointer hover:text-orange-500">Bulk Data Supply</a></li>
               </ul>
            </div>
            <div>
               <h4 className="font-bold text-slate-900 uppercase text-xs tracking-widest mb-4">Help</h4>
               <ul className="space-y-2 text-xs text-slate-500 font-medium">
                  <li className="cursor-pointer hover:text-orange-500">Terms & Privacy</li>
                  <li><a href={getRoutePath('CONTACT')} onClick={makeNavHandler('CONTACT')} className="cursor-pointer hover:text-orange-500">Contact Support</a></li>
               </ul>
            </div>
         </div>
         <LegalDisclaimer />
      </footer>

      {view !== 'CHECK_NAME' && <FloatingWhatsApp onOpen={() => openQualifier({ service: 'Bulk Voter List Excel Inquiry' })} />}
      <div className="fixed bottom-6 left-6 z-50"><VisitorCounter /></div>
      <PurchaseModal
        isOpen={isPurchaseModalOpen}
        onClose={() => setIsPurchaseModalOpen(false)}
        ac={selectedAc}
        stateName={selectedState?.name}
        onInquire={openQualifier}
      />
      <InquiryQualifierModal
        isOpen={inquiryContext !== null}
        onClose={() => setInquiryContext(null)}
        context={inquiryContext}
      />
    </div>
  );
};

export default App;