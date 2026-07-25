const AI_TRANSITIONS = [
  "however", "furthermore", "moreover", "in addition", "additionally",
  "consequently", "therefore", "thus", "hence", "notably",
  "specifically", "particularly", "importantly", "significantly",
  "regarding", "concerning", "with respect to", "in terms of",
  "it is important to", "it is worth noting", "it should be noted",
  "as previously mentioned", "as discussed", "as shown",
  "in conclusion", "to summarize", "in summary", "overall",
  "for example", "for instance", "such as", "including",
  "on the other hand", "in contrast", "conversely", "alternatively",
  "as a result", "due to", "because of", "owing to",
  "in order to", "so as to", "with the aim of",
  "in the context of", "in the realm of", "in the field of",
  "it is essential to", "it is crucial to", "it is necessary to",
];

const AI_PATTERNS = [
  /\b(?:delve|navigate|testament|arguably|ubiquitous|paradigm|paradigm shift|pivotal|revolutionize|cutting-edge|state-of-the-art|game-changer|game-changing)\b/i,
  /\b(?:in summary|to sum up|in conclusion)\b.{0,50}$/i,
  /\bnot\s+only\b.{0,30}\bbut\s+also\b/i,
  /\bit(?:'s| is) (?:essential|crucial|important|worth|noteworthy|significant) to\b/i,
  /\bas we (?:have )?(?:seen|discussed|explored|examined|noted)\b/i,
  /\b(?:the|this|these) (?:following|aforementioned|above-mentioned)\b/i,
];

function getSentences(text) {
  return text.split(/[.!?]+/).map(s => s.trim()).filter(s => s.length > 0);
}

function getWords(text) {
  return text.toLowerCase().match(/\b[a-z]+\b/g) || [];
}

function sentenceLengthVariance(text) {
  const sentences = getSentences(text);
  if (sentences.length < 3) return 0.5;
  const lengths = sentences.map(s => s.split(/\s+/).length);
  const mean = lengths.reduce((a, b) => a + b, 0) / lengths.length;
  const variance = lengths.reduce((sum, l) => sum + (l - mean) ** 2, 0) / lengths.length;
  const stdDev = Math.sqrt(variance);
  // Low variance => suspicious (AI text has uniform length)
  // Normalize: 0 = high variance (human), 1 = low variance (AI)
  const maxStdDev = mean * 0.8;
  return Math.min(Math.max(1 - stdDev / maxStdDev, 0), 1);
}

function repetitionScore(text) {
  const words = getWords(text);
  if (words.length < 20) return 0.5;
  const freq = {};
  words.forEach(w => { freq[w] = (freq[w] || 0) + 1; });
  const uniqueRatio = Object.keys(freq).length / words.length;
  // Low unique ratio => repetitive (suspicious)
  // Normalize: 0 = diverse (human), 1 = repetitive (AI)
  const threshold = 0.5;
  if (uniqueRatio > 0.6) return Math.max(0, 1 - (uniqueRatio - 0.3) / 0.5);
  return Math.min(1, (0.6 - uniqueRatio) / 0.3);
}

function transitionPhraseScore(text) {
  const lower = text.toLowerCase();
  let count = 0;
  AI_TRANSITIONS.forEach(t => {
    const regex = new RegExp("\\b" + t.replace(/\s+/g, "\\s+") + "\\b", "gi");
    const matches = lower.match(regex);
    if (matches) count += matches.length;
  });
  const words = getWords(text);
  const wordCount = words.length || 1;
  const freq = count / wordCount * 100;
  // Normalize: > 8% transition density => likely AI
  return Math.min(freq / 10, 1);
}

function aiPatternScore(text) {
  let matches = 0;
  AI_PATTERNS.forEach(pattern => {
    const found = text.match(pattern);
    if (found) matches += found.length;
  });
  const wordCount = getWords(text).length || 1;
  const freq = matches / wordCount * 100;
  return Math.min(freq / 5, 1);
}

function sentenceStartDiversity(text) {
  const sentences = getSentences(text);
  if (sentences.length < 5) return 0.5;
  const starters = sentences.map(s => {
    const words = s.split(/\s+/);
    return words.length > 0 ? words[0].toLowerCase() : "";
  }).filter(Boolean);
  const unique = new Set(starters).size;
  const ratio = unique / starters.length;
  // Low diversity => suspicious (AI overuses same sentence starters)
  if (ratio > 0.5) return Math.max(0, 1 - (ratio - 0.3) / 0.5);
  return Math.min(1, (0.5 - ratio) / 0.3);
}

function perplexityApproximation(text) {
  const words = getWords(text);
  if (words.length < 10) return 0.5;
  const freq = {};
  words.forEach(w => { freq[w] = (freq[w] || 0) + 1; });
  const total = words.length;
  let logProb = 0;
  words.forEach(w => {
    const p = (freq[w] || 1) / total;
    logProb += Math.log(p);
  });
  const entropy = -logProb / total;
  // Lower entropy (more predictable) => more likely AI
  const maxEntropy = Math.log(total);
  return Math.min(Math.max(1 - entropy / maxEntropy, 0), 1);
}

function readabilityScore(text) {
  const sentences = getSentences(text);
  const words = getWords(text);
  if (sentences.length < 2 || words.length < 10) return 0.5;
  const syllableCount = words.reduce((sum, w) => {
    const syllables = w.match(/[aeiouy]+/gi);
    return sum + (syllables ? syllables.length : 1);
  }, 0);
  const score = 206.835 - 1.015 * (words.length / sentences.length) - 84.6 * (syllableCount / words.length);
  // Flesch: 0-30 very complex (AI), 60-100 simple (human-like)
  // Normalize: low readability => more likely AI
  const normalized = Math.max(0, Math.min(1, (70 - score) / 70));
  return normalized;
}

function findHighlightedSections(text) {
  const sections = [];
  const sentences = getSentences(text);
  let cursor = 0;
  sentences.forEach((sentence) => {
    const start = text.indexOf(sentence, cursor);
    if (start === -1) return;
    const end = start + sentence.length;

    const lower = sentence.toLowerCase();
    const hasTransition = AI_TRANSITIONS.some(t => lower.includes(t));
    const hasPattern = AI_PATTERNS.some(p => p.test(sentence));
    const wordCount = sentence.split(/\s+/).length;
    const isUniform = wordCount > 8 && wordCount < 15;

    if (hasPattern) {
      sections.push({ start, end, label: "Common AI phrasing pattern" });
    } else if (hasTransition && isUniform) {
      sections.push({ start, end, label: "Formulaic transition structure" });
    }

    cursor = end;
  });
  return sections.slice(0, 8);
}

export function analyzeText(text) {
  if (!text || text.trim().length < 10) {
    return {
      stats: null,
      categories: [],
      combinedConfidence: 0.5,
    };
  }

  const stats = {
    burstiness: sentenceLengthVariance(text),
    repetition: repetitionScore(text),
    transitions: transitionPhraseScore(text),
    aiPatterns: aiPatternScore(text),
    sentenceStarts: sentenceStartDiversity(text),
    perplexity: perplexityApproximation(text),
    readability: readabilityScore(text),
  };

  const labels = {
    burstiness: "Burstiness",
    repetition: "Repetition",
    transitions: "Transition phrases",
    aiPatterns: "AI giveaways",
    sentenceStarts: "Sentence variety",
    perplexity: "Perplexity",
    readability: "Readability",
  };

  const weightedScore = (
    stats.burstiness * 0.20 +
    stats.repetition * 0.15 +
    stats.transitions * 0.15 +
    stats.aiPatterns * 0.20 +
    stats.sentenceStarts * 0.10 +
    stats.perplexity * 0.10 +
    stats.readability * 0.10
  );

  stats.weightedScore = weightedScore;

  const categories = Object.entries(stats).filter(([key]) => key !== "weightedScore").map(([key, score]) => ({
    label: labels[key],
    score: Math.round(score * 100) / 100,
  }));

  return { stats, categories, combinedConfidence: Math.round(weightedScore * 100) / 100 };
}
