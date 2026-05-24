/**
 * sourceMapper.js
 * Classifies a user query into a domain and returns curated trusted sources
 * with their associated trust weights.
 */

const DOMAIN_KEYWORDS = {
  healthcare: [
    "health","disease","medicine","drug","treatment","symptom","vaccine","virus",
    "cancer","diabetes","hospital","doctor","patient","clinical","therapy","mental health",
    "covid","infection","surgery","diagnosis","nutrition","pregnancy","obesity","heart",
  ],
  technology: [
    "ai","artificial intelligence","machine learning","deep learning","neural network",
    "algorithm","software","hardware","computer","programming","internet","cybersecurity",
    "blockchain","robot","automation","data","cloud","quantum","semiconductor","api",
  ],
  finance: [
    "economy","gdp","inflation","stock","market","investment","bank","currency","tax",
    "budget","recession","debt","interest rate","cryptocurrency","bitcoin","nifty","sensex",
    "mutual fund","insurance","loan","equity","bond","hedge fund","rbi","sebi","fed",
  ],
  law: [
    "law","legal","court","judge","constitution","act","section","rights","crime",
    "petition","verdict","case","legislation","parliament","supreme court","high court",
    "ipc","criminal","civil","contract","property","divorce","bail","arrest",
  ],
  environment: [
    "climate","global warming","carbon","emission","pollution","environment","biodiversity",
    "deforestation","ocean","glacier","renewable","solar","wind energy","ozone","fossil fuel",
    "sustainability","greenhouse","ecology","wildlife","species","flood","drought",
  ],
  science: [
    "physics","chemistry","biology","space","planet","atom","quantum","relativity",
    "evolution","dna","genome","black hole","galaxy","telescope","experiment","hypothesis",
    "periodic table","element","enzyme","cell","photosynthesis","gravity","nasa","cern","isro","chandrayaan",
  ],
  psychology: [
    "psychology","mental","behavior","cognition","emotion","stress","anxiety","depression",
    "therapy","trauma","personality","phobia","addiction","memory","consciousness",
    "social","motivation","iq","autism","adhd","schizophrenia","brain","neuroscience",
  ],
  general: [
    "population", "demographics", "census", "history", "culture", "geography", "general", "facts"
  ]
};

const DOMAIN_SOURCES = {
  healthcare: [
    { name: "WHO",        url: "https://www.who.int",          weight: 0.95 },
    { name: "CDC",        url: "https://www.cdc.gov",          weight: 0.93 },
    { name: "PubMed",     url: "https://pubmed.ncbi.nlm.nih.gov", weight: 0.92 },
    { name: "NIH",        url: "https://www.nih.gov",          weight: 0.91 },
    { name: "Mayo Clinic",url: "https://www.mayoclinic.org",   weight: 0.88 },
    { name: "NHS",        url: "https://www.nhs.uk",           weight: 0.88 },
  ],
  technology: [
    { name: "arXiv",      url: "https://arxiv.org",            weight: 0.90 },
    { name: "IEEE",       url: "https://ieeexplore.ieee.org",  weight: 0.91 },
    { name: "ACM",        url: "https://dl.acm.org",           weight: 0.89 },
    { name: "GitHub",     url: "https://github.com",           weight: 0.78 },
    { name: "OpenAI Docs",url: "https://platform.openai.com/docs", weight: 0.85 },
  ],
  finance: [
    { name: "World Bank", url: "https://www.worldbank.org",    weight: 0.93 },
    { name: "IMF",        url: "https://www.imf.org",          weight: 0.93 },
    { name: "RBI",        url: "https://www.rbi.org.in",       weight: 0.90 },
    { name: "Federal Reserve", url: "https://www.federalreserve.gov", weight: 0.92 },
    { name: "OECD",       url: "https://www.oecd.org",         weight: 0.91 },
    { name: "Investopedia",url:"https://www.investopedia.com", weight: 0.72 },
  ],
  law: [
    { name: "Indian Kanoon",url:"https://indiankanoon.org",    weight: 0.88 },
    { name: "Cornell Law", url:"https://www.law.cornell.edu",  weight: 0.90 },
    { name: "LII",         url:"https://www.law.cornell.edu/wex", weight: 0.87 },
    { name: "India.gov.in",url:"https://www.india.gov.in",    weight: 0.85 },
  ],
  environment: [
    { name: "IPCC",  url:"https://www.ipcc.ch",                weight: 0.95 },
    { name: "NASA Climate",url:"https://climate.nasa.gov",     weight: 0.94 },
    { name: "NOAA",  url:"https://www.noaa.gov",               weight: 0.92 },
    { name: "UNEP",  url:"https://www.unep.org",               weight: 0.91 },
    { name: "WRI",   url:"https://www.wri.org",                weight: 0.89 },
  ],
  science: [
    { name: "Nature",     url:"https://www.nature.com",        weight: 0.95 },
    { name: "Science",    url:"https://www.sciencemag.org",    weight: 0.94 },
    { name: "CERN",       url:"https://home.cern",             weight: 0.93 },
    { name: "NASA",       url:"https://www.nasa.gov",          weight: 0.93 },
    { name: "Britannica", url:"https://www.britannica.com",    weight: 0.82 },
  ],
  psychology: [
    { name: "APA",        url:"https://www.apa.org",           weight: 0.93 },
    { name: "JSTOR",      url:"https://www.jstor.org",         weight: 0.88 },
    { name: "Pew Research",url:"https://www.pewresearch.org",  weight: 0.87 },
    { name: "Google Scholar",url:"https://scholar.google.com", weight: 0.80 },
  ],
  general: [
    { name: "Britannica",       url:"https://www.britannica.com",       weight: 0.82 },
    { name: "Wikipedia",        url:"https://en.wikipedia.org",         weight: 0.60 },
    { name: "National Geographic",url:"https://www.nationalgeographic.com",weight: 0.78 },
    { name: "Reuters",          url:"https://www.reuters.com",          weight: 0.55 },
    { name: "BBC",              url:"https://www.bbc.com",              weight: 0.55 },
  ],
};

/**
 * Classify a question into a domain by keyword frequency scoring.
 * @param {string} question
 * @returns {{ domain: string, confidence: number }}
 */
export const classifyDomain = (question) => {
  const q = question.toLowerCase();
  const scores = {};

  for (const [domain, keywords] of Object.entries(DOMAIN_KEYWORDS)) {
    let hits = 0;
    for (const kw of keywords) {
      if (q.includes(kw)) hits++;
    }
    scores[domain] = hits;
  }

  const sorted = Object.entries(scores).sort((a, b) => b[1] - a[1]);
  const topHits = sorted[0][1];

  if (topHits === 0) {
    return { domain: "general", confidence: 0.5 };
  }

  const totalHits = Object.values(scores).reduce((a, b) => a + b, 0) || 1;
  const confidence = parseFloat(Math.min(0.95, 0.5 + (topHits / totalHits) * 2).toFixed(2));

  return { domain: sorted[0][0], confidence };
};

/**
 * Get trusted sources for a given domain.
 * @param {string} domain
 * @returns {Array<{ name, url, weight }>}
 */
export const getSourcesForDomain = (domain) => {
  return DOMAIN_SOURCES[domain] || DOMAIN_SOURCES.general;
};
