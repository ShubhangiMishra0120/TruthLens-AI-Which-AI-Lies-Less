const tokenize = (text) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter(Boolean);

const STOPWORDS = new Set([
  "a", "an", "the", "is", "it", "in", "on", "at", "to", "of",
  "and", "or", "but", "for", "with", "this", "that", "was", "are",
  "be", "been", "being", "have", "has", "had", "do", "does", "did",
  "as", "by", "from", "how", "what", "which", "who", "whom"
]);

const filterStopwords = (tokens) => tokens.filter((t) => !STOPWORDS.has(t));

const getBigrams = (str) => {
  const bigrams = [];
  for (let i = 0; i < str.length - 1; i++) {
    bigrams.push(str.substring(i, i + 2));
  }
  return bigrams;
};

const fuzzyMatch = (text1, text2) => {
  if (!text1 || !text2) return 0;
  
  const str1 = filterStopwords(tokenize(text1)).join("");
  const str2 = filterStopwords(tokenize(text2)).join("");
  
  if (str1 === str2) return 1;
  if (str1.length < 2 || str2.length < 2) return 0;

  const bg1 = getBigrams(str1);
  const bg2 = getBigrams(str2);

  let matches = 0;
  const bg2Copy = [...bg2];

  for (const bg of bg1) {
    const idx = bg2Copy.indexOf(bg);
    if (idx !== -1) {
      matches++;
      bg2Copy.splice(idx, 1);
    }
  }

  return (2.0 * matches) / (bg1.length + bg2.length);
};

export const keywordOverlap = (text1, text2) => {
  const set1 = new Set(filterStopwords(tokenize(text1)));
  const set2 = new Set(filterStopwords(tokenize(text2)));

  const intersection = [...set1].filter((w) => set2.has(w));
  const union = new Set([...set1, ...set2]);

  const score = union.size === 0 ? 0 : intersection.length / union.size;

  return {
    sharedKeywords: intersection,
    totalUnique: union.size,
    score: parseFloat(score.toFixed(4)),
  };
};

export const similarityScore = (text1, text2) => {
  if (!text1 || !text2) return 0;

  const tokens1 = filterStopwords(tokenize(text1));
  const tokens2 = filterStopwords(tokenize(text2));

  const freq1 = tokens1.reduce((acc, w) => ({ ...acc, [w]: (acc[w] || 0) + 1 }), {});
  const freq2 = tokens2.reduce((acc, w) => ({ ...acc, [w]: (acc[w] || 0) + 1 }), {});

  const allWords = new Set([...Object.keys(freq1), ...Object.keys(freq2)]);

  let dotProduct = 0;
  let mag1 = 0;
  let mag2 = 0;

  for (const word of allWords) {
    const v1 = freq1[word] || 0;
    const v2 = freq2[word] || 0;
    dotProduct += v1 * v2;
    mag1 += v1 * v1;
    mag2 += v2 * v2;
  }

  const magnitude = Math.sqrt(mag1) * Math.sqrt(mag2);
  const tfCosineScore = magnitude === 0 ? 0 : dotProduct / magnitude;

  const fuzzyScore = fuzzyMatch(text1, text2);

  const combined = (tfCosineScore * 0.4) + (fuzzyScore * 0.6);

  return parseFloat(combined.toFixed(4));
};