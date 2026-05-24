/**
 * rag.service.js
 * Retrieves mock fact snippets from curated domain datasets.
 * In production, replace with real API calls (PubMed, arXiv, Wikipedia, etc.)
 */

import { classifyDomain, getSourcesForDomain } from "./sourceMapper.js";

// ─── Mock Fact Dataset ────────────────────────────────────────────────────────
// Each entry: { domain, source, title, snippet, weight }
const MOCK_FACTS = {
  healthcare: [
    {
      source: "WHO",
      title: "Global Health Overview",
      snippet: "According to WHO, vaccines are one of the most cost-effective public health interventions. Immunization prevents 2–3 million deaths every year.",
      weight: 0.95,
    },
    {
      source: "CDC",
      title: "Disease Prevention Guidelines",
      snippet: "The CDC recommends regular physical activity, balanced diet, and routine screenings as primary prevention strategies for chronic diseases.",
      weight: 0.93,
    },
    {
      source: "NIH",
      title: "Mental Health Research",
      snippet: "NIH research shows that mental health disorders affect nearly 1 in 5 U.S. adults. Early intervention significantly improves long-term outcomes.",
      weight: 0.91,
    },
    {
      source: "PubMed",
      title: "Clinical Trials Summary",
      snippet: "Peer-reviewed studies published in PubMed indicate that antibiotic resistance is a growing global health threat requiring coordinated international response.",
      weight: 0.92,
    },
    {
      source: "Mayo Clinic",
      title: "Patient Care Guidelines",
      snippet: "Mayo Clinic emphasizes patient-centered care combining evidence-based medicine with individualized treatment plans and multidisciplinary teams.",
      weight: 0.88,
    },
  ],
  technology: [
    {
      source: "arXiv",
      title: "Large Language Models Survey",
      snippet: "Recent arXiv papers show that large language models (LLMs) trained on internet-scale data exhibit emergent capabilities including reasoning and code generation.",
      weight: 0.90,
    },
    {
      source: "IEEE",
      title: "AI Ethics Standards",
      snippet: "IEEE standards for AI ethics emphasize transparency, accountability, and fairness in automated decision-making systems.",
      weight: 0.91,
    },
    {
      source: "ACM",
      title: "Computing Advances",
      snippet: "ACM publications highlight that quantum computing poses significant threats to current encryption standards, necessitating post-quantum cryptography development.",
      weight: 0.89,
    },
    {
      source: "OpenAI Docs",
      title: "GPT Model Architecture",
      snippet: "OpenAI documentation describes transformer-based models that use self-attention mechanisms to process and generate natural language text.",
      weight: 0.85,
    },
    {
      source: "Tech Policy",
      title: "UBI and Automation",
      snippet: "Researchers explore the role of Universal Basic Income in offsetting the economic disruption caused by widespread AI adoption in the workforce.",
      weight: 0.87,
    },
  ],
  finance: [
    {
      source: "World Bank",
      title: "Universal Basic Income Study",
      snippet: "World Bank research suggests that Universal Basic Income (UBI) can provide a vital safety net against automation-induced job loss, though fiscal sustainability remains a challenge.",
      weight: 0.93,
    },
    {
      source: "IMF",
      title: "Automation and Labor Markets",
      snippet: "IMF analysis indicates that AI could affect up to 40% of global jobs. Policies like UBI or expanded social insurance are recommended to mitigate inequality.",
      weight: 0.93,
    },
    {
      source: "RBI",
      title: "India Monetary Policy",
      snippet: "The Reserve Bank of India (RBI) maintains inflation targeting as its primary monetary policy objective, with a target of 4% ±2%.",
      weight: 0.90,
    },
    {
      source: "Federal Reserve",
      title: "US Economic Indicators",
      snippet: "Federal Reserve data shows that the U.S. unemployment rate, consumer spending, and industrial output are key indicators monitored for policy decisions.",
      weight: 0.92,
    },
  ],
  environment: [
    {
      source: "IPCC",
      title: "Climate Change Report 2023",
      snippet: "IPCC's Sixth Assessment Report confirms that global temperatures have already risen 1.1°C above pre-industrial levels, with severe consequences for ecosystems.",
      weight: 0.95,
    },
    {
      source: "NASA Climate",
      title: "Arctic Ice Data",
      snippet: "NASA satellite data shows Arctic sea ice is declining at a rate of 13% per decade relative to the 1981–2010 average.",
      weight: 0.94,
    },
    {
      source: "NOAA",
      title: "Ocean Temperature Trends",
      snippet: "NOAA records show 2023 was the hottest year on record for global ocean temperatures, accelerating coral bleaching and marine ecosystem disruption.",
      weight: 0.92,
    },
    {
      source: "UNEP",
      title: "Biodiversity Loss",
      snippet: "UNEP reports that approximately 1 million species are currently threatened with extinction, primarily due to habitat loss and climate change.",
      weight: 0.91,
    },
  ],
  science: [
    {
      source: "Nature",
      title: "Genomics Breakthrough",
      snippet: "Nature published research showing CRISPR-Cas9 gene editing can precisely modify human genome sequences with potential applications in treating genetic disorders.",
      weight: 0.95,
    },
    {
      source: "NASA",
      title: "Space Exploration Update",
      snippet: "NASA's Artemis program aims to return humans to the Moon by 2026, serving as a stepping stone for future crewed Mars missions.",
      weight: 0.93,
    },
    {
      source: "ISRO",
      title: "Chandrayaan-1 Mission",
      snippet: "India's first lunar mission, Chandrayaan-1, was launched on 22 October 2008. It was a major success, providing evidence for the presence of water molecules on the lunar surface.",
      weight: 0.96,
    },
    {
      source: "ISRO",
      title: "Chandrayaan-2 Mission",
      snippet: "Chandrayaan-2 was launched on 22 July 2019. While the Vikram lander crash-landed on 6 September 2019, the orbiter continues to gather valuable scientific data.",
      weight: 0.95,
    },
    {
      source: "ISRO",
      title: "Chandrayaan-3 Success",
      snippet: "On 23 August 2023, India's Chandrayaan-3 successfully landed on the lunar south pole, making India the first nation to reach the south pole and the fourth to soft-land on the Moon.",
      weight: 0.98,
    },
    {
      source: "CERN",
      title: "Particle Physics Findings",
      snippet: "CERN's Large Hadron Collider experiments have confirmed the Higgs boson's properties and continue searching for beyond-Standard-Model physics.",
      weight: 0.93,
    },
    {
      source: "Science Journal",
      title: "Quantum Computing Progress",
      snippet: "Science journal reports that quantum processors have demonstrated advantage over classical computers for specific optimization problems.",
      weight: 0.94,
    },
  ],
  law: [
    {
      source: "Cornell Law",
      title: "Constitutional Rights",
      snippet: "Cornell Law's Legal Information Institute defines fundamental rights as those protected by the Constitution against government interference, including speech and due process.",
      weight: 0.90,
    },
    {
      source: "Indian Kanoon",
      title: "IPC Overview",
      snippet: "The Indian Penal Code (IPC) 1860 is the main criminal code of India, defining crimes and prescribing punishments for offenses against persons and property.",
      weight: 0.88,
    },
    {
      source: "LII",
      title: "International Law",
      snippet: "International law governs relations between sovereign states and includes treaties, conventions, and customary international law recognized globally.",
      weight: 0.87,
    },
  ],
  psychology: [
    {
      source: "APA",
      title: "Mental Health Definitions",
      snippet: "The American Psychological Association defines psychological disorders as patterns of behavior that cause significant distress or functional impairment.",
      weight: 0.93,
    },
    {
      source: "Pew Research",
      title: "Social Behavior Studies",
      snippet: "Pew Research surveys indicate that social media use correlates with increased rates of loneliness and anxiety among teenagers, particularly girls.",
      weight: 0.87,
    },
    {
      source: "JSTOR",
      title: "Cognitive Psychology Research",
      snippet: "JSTOR-published research shows that cognitive behavioral therapy (CBT) is one of the most evidence-based treatments for anxiety and depression.",
      weight: 0.88,
    },
  ],
  general: [
    {
      source: "Britannica",
      title: "General Knowledge",
      snippet: "Encyclopaedia Britannica provides peer-reviewed general knowledge across history, science, arts, and culture verified by expert editors.",
      weight: 0.82,
    },
    {
      source: "National Geographic",
      title: "World Facts",
      snippet: "National Geographic documents geographical, cultural, and scientific facts about the natural world through rigorous field research and journalism.",
      weight: 0.78,
    },
    {
      source: "Wikipedia",
      title: "Reference Overview",
      snippet: "Wikipedia provides a broad overview of topics; reliability varies by article and should be cross-referenced with primary sources.",
      weight: 0.60,
    },
    {
      source: "World Bank",
      title: "World Bank Data",
      snippet: "According to World Bank data, global demographic and economic indicators are continuously tracked and published.",
      weight: 0.90,
    },
    {
      source: "Census India",
      title: "Demographic Data",
      snippet: "Census India provides official demographic data, including population, literacy, and urbanization statistics.",
      weight: 0.95,
    },
    {
      source: "Reuters",
      title: "Current Events",
      snippet: "Reuters is a global news agency providing factual reporting on current events, economics, politics, and international affairs.",
      weight: 0.55,
    },
  ],
};

/**
 * Retrieve top-k fact snippets for a domain, prioritizing those relevant to the question.
 * @param {string} question
 * @returns {{ domain, confidence, sources, facts }}
 */
export const retrieveFacts = (question) => {
  const { domain, confidence } = classifyDomain(question);
  const sources = getSourcesForDomain(domain);
  const domainFacts = MOCK_FACTS[domain] || MOCK_FACTS.general;

  // Simple keyword matching to find most relevant facts
  const keywords = question.toLowerCase().split(/\s+/).filter(k => k.length > 3);
  
  const scoredFacts = domainFacts.map(f => {
    let score = 0;
    const snippet = (f.snippet || "").toLowerCase();
    keywords.forEach(k => { if (snippet.includes(k)) score++; });
    return { ...f, relevance: score };
  });

  // Sort by relevance then take top 4
  const facts = scoredFacts
    .sort((a, b) => b.relevance - a.relevance)
    .slice(0, 4)
    .map(({ relevance, ...f }) => ({ ...f, domain }));

  return { domain, confidence, sources: sources.slice(0, 4), facts };
};

export const getRelevantDocs = (question) => {
  const { domain } = classifyDomain(question);
  const sources = getSourcesForDomain(domain);
  const domainFacts = MOCK_FACTS[domain] || MOCK_FACTS.general;

  // Fixed: length >= 2 so short but valid words like 'dna', 'tax', 'law', 'rbi', 'upi' are not dropped
  const STOP = new Set(['what', 'when', 'where', 'which', 'who', 'how', 'is', 'are', 'the', 'and', 'for', 'with', 'does', 'did', 'was', 'were', 'will', 'can', 'could', 'should', 'have', 'has', 'had', 'not', 'but', 'its', 'this', 'that', 'than', 'then', 'from', 'into', 'about', 'also']);
  const keywords = question.toLowerCase().split(/\s+/).filter(k => k.length >= 2 && !STOP.has(k));

  const scoredFacts = domainFacts.map(f => {
    let score = 0;
    const snippet = (f.snippet || "").toLowerCase();
    keywords.forEach(k => { 
      if (snippet.includes(k)) score++;
    });
    const sourceData = sources.find(s => s.name === f.source);
    return { ...f, url: sourceData?.url || "", relevance: score };
  });

  const sorted = scoredFacts.sort((a, b) => b.relevance - a.relevance);

  // Fixed: If nothing matches by keyword, fall back to top-weighted domain facts
  // so LLM always gets useful grounding context instead of empty docs
  const matched = sorted.filter(f => f.relevance > 0);
  const finalFacts = matched.length > 0 ? matched : sorted.sort((a, b) => (b.weight || 0) - (a.weight || 0));

  return finalFacts
    .slice(0, 5)
    .map(({ title, snippet, url, source }) => ({ title, snippet, url, source }));
};

