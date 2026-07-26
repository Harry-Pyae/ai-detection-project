import { NextResponse } from "next/server";
import { analyzeText } from "@/lib/analyzeText";
import { withSecurity } from "@/lib/security/withSecurity";
import { z } from "zod";

function extractJSON(text) {
  const start = text.indexOf("{");
  if (start === -1) return null;
  let depth = 0;
  let inString = false;
  for (let i = start; i < text.length; i++) {
    const char = text[i];
    if (char === '"' && (i === 0 || text[i - 1] !== "\\")) {
      inString = !inString;
    } else if (!inString) {
      if (char === "{") depth++;
      else if (char === "}") {
        depth--;
        if (depth === 0) {
          const candidate = text.slice(start, i + 1);
          try { return JSON.parse(candidate); } catch {}
        }
      }
    }
  }
  return null;
}

const DetectSchema = z.object({
  type: z.enum(["text", "image", "audio"]),
  content: z.any(),
  frames: z.array(z.any()).optional(),
});

async function _POST(request) {
  const apiKey = process.env.GROQ_API_KEY;

  if (!apiKey) {
    const { type } = await request.json().catch(() => ({ type: "text" }));

    if (type === "audio") {
      return NextResponse.json(
        {
          mock: true,
          isAiGenerated: true,
          confidence: 0.79,
          transcription: "This is a sample transcription of an audio recording. The speaker discusses various topics related to artificial intelligence and its impact on modern society. The overall tone and structure of the speech exhibit several patterns commonly associated with AI-generated content.",
          categories: [
            { label: "Speech fluency", score: 0.85 },
            { label: "Vocabulary richness", score: 0.72 },
            { label: "Pacing consistency", score: 0.91 },
            { label: "Natural hesitation", score: 0.68 },
            { label: "Emotional variety", score: 0.74 },
            { label: "Repetition score", score: 0.82 },
            { label: "Coherence patterns", score: 0.88 },
            { label: "Formality level", score: 0.76 },
          ],
          highlightedSections: [
            { start: 30, end: 85, label: "Overly fluent delivery" },
            { start: 120, end: 175, label: "Uniform pacing detected" },
            { start: 200, end: 240, label: "Lack of natural hesitation" },
          ],
          analysis: "The transcribed speech shows signs of AI generation. The pacing is unusually uniform with no natural pauses or hesitations. Vocabulary choice is consistently formal without the variation typical of natural human speech. The overall fluency score is higher than what is typically observed in spontaneous human recordings.",
        },
        { status: 200 }
      );
    }

    return NextResponse.json(
      {
        mock: true,
        isAiGenerated: true,
        confidence: 0.87,
        categories: [
          { label: "Sentence variety", score: 0.88 },
          { label: "Vocabulary richness", score: 0.82 },
          { label: "Coherence patterns", score: 0.91 },
          { label: "Formality level", score: 0.79 },
          { label: "Repetition score", score: 0.85 },
          { label: "Perplexity", score: 0.76 },
          { label: "Burstiness", score: 0.93 },
          { label: "Readability", score: 0.71 },
        ],
        regions: [
          { x: 0.15, y: 0.2, w: 0.3, h: 0.25, label: "Repeating texture pattern" },
          { x: 0.6, y: 0.5, w: 0.25, h: 0.3, label: "Unnatural lighting gradient" },
          { x: 0.7, y: 0.15, w: 0.2, h: 0.15, label: "Edge artifact detected" },
        ],
        highlightedSections: [
          { start: 45, end: 128, label: "Repetitive phrasing pattern" },
          { start: 200, end: 290, label: "Overly formal structure" },
          { start: 350, end: 420, label: "Generic transition phrases" },
          { start: 500, end: 580, label: "Uniform sentence length" },
          { start: 620, end: 700, label: "Predictable transition pattern" },
        ],
        analysis:
          "This content shows multiple indicators of AI generation. The texture analysis reveals unusually repeating patterns consistent with generative model outputs. Lighting inconsistencies and subtle edge artifacts further support this conclusion. The text analysis detected overly uniform sentence structure and generic transitional phrases commonly found in LLM outputs.",
      },
      { status: 200 }
    );
  }

  try {
    const { type, content, frames } = await request.json();

    const Groq = (await import("groq-sdk")).default;
    const groq = new Groq({ apiKey });

    if (type === "image") {
      const response = await groq.chat.completions.create({
        model: "qwen/qwen3.6-27b",
        messages: [
          {
            role: "user",
            content: [
              {
                type: "text",
                text: `You are a forensic image analyst specializing in AI-generated image detection. Analyze this image and return ONLY valid JSON (no markdown, no code fences).

First, look for these specific forensic signs and score each 0.0-1.0:
1. "Texture patterns" — Are there repeating, uniform, or overly smooth textures? AI images often have unnatural texture uniformity.
2. "Lighting consistency" — Is the lighting direction consistent across the scene? AI often gets shadows and highlights wrong.
3. "Edge artifacts" — Are there unusual artifacts at object boundaries, weird halos, or blurry transitions?
4. "Color distribution" — Is the color palette unnatural or overly saturated? AI images sometimes have unusual color distributions.
5. "Metadata analysis" — Check if there are signs of digital generation in the pixel structure.
6. "Compression artifacts" — Are there inconsistent JPEG/compression artifacts that suggest splicing?
7. "Frequency domain" — Are there unusual patterns in high-frequency details (text, foliage, skin texture)?
8. "Semantic consistency" — Do objects make logical sense? Are there anatomical impossibilities or nonsensical details?

Return this exact JSON structure:
{
  "isAiGenerated": true/false,
  "confidence": 0.87,
  "categories": [
    {"label": "texture patterns", "score": 0.82},
    {"label": "lighting consistency", "score": 0.91}
  ],
  "regions": [
    {"x": 0.15, "y": 0.2, "w": 0.3, "h": 0.25, "label": "Description of suspicious region"}
  ],
  "analysis": "Write a short, specific forensic analysis explaining what you found and why."
}

IMPORTANT: Be critical and specific. If the image appears to be a real photograph with no clear AI signs, set isAiGenerated to false and confidence below 0.5. Only flag it as AI if you see concrete forensic evidence.`,
              },
              {
                type: "image_url",
                image_url: { url: content },
              },
            ],
          },
        ],
        temperature: 0.1,
        max_tokens: 4096,
      });

      const text = response.choices[0]?.message?.content || "{}";
      const clean = text.replace(/```json|```/g, "").trim();
      const data = extractJSON(clean) || {};

      return NextResponse.json({ ...data, mock: false }, { status: 200 });
    }

    if (type === "audio") {
      let transcription;

      if (typeof content === "string" && (content.startsWith("http://") || content.startsWith("https://"))) {
        transcription = await groq.audio.transcriptions.create({
          url: content,
          model: "whisper-large-v3-turbo",
          response_format: "text",
        });
      } else if (typeof content === "string" && content.startsWith("data:")) {
        transcription = await groq.audio.transcriptions.create({
          url: content,
          model: "whisper-large-v3-turbo",
          response_format: "text",
        });
      } else {
        const audioBuffer = Buffer.from(content);
        transcription = await groq.audio.transcriptions.create({
          file: { data: audioBuffer, name: "audio.webm", type: "audio/webm" },
          model: "whisper-large-v3-turbo",
          response_format: "text",
        });
      }

      const { stats: audioStats, combinedConfidence: audioStatsConfidence } = analyzeText(transcription);

      const analysisResponse = await groq.chat.completions.create({
        model: "qwen/qwen3.6-27b",
        messages: [
          {
            role: "user",
            content: `Analyze this transcribed text for AI generation signs.

Statistical measurements of the transcription:
- Burstiness (sentence variance): ${audioStats.burstiness.toFixed(2)}
- Word repetition rate: ${audioStats.repetition.toFixed(2)}
- Transition phrase density: ${audioStats.transitions.toFixed(2)}
- AI giveaway patterns: ${audioStats.aiPatterns.toFixed(2)}
- Perplexity score: ${audioStats.perplexity.toFixed(2)}
- Combined statistical confidence: ${audioStatsConfidence.toFixed(2)}

Return ONLY valid JSON (no markdown, no code fences) with real values:

{
  "isAiGenerated": true,
  "confidence": 0.87,
  "categories": [{"label": "sentence variety", "score": 0.82}],
  "highlightedSections": [{"start": 45, "end": 128, "label": "Repetitive phrasing"}],
  "analysis": "description of findings"
}

Possible categories: sentence variety, vocabulary richness, coherence patterns, formality level, repetition score, perplexity, burstiness.
start/end are character offsets into the transcription text.

Text:
${transcription}`,
          },
        ],
        temperature: 0.1,
        max_tokens: 4096,
      });

      let raw = analysisResponse.choices[0]?.message?.content || "{}";
      raw = raw.replace(/```json|```/g, "").trim();
      const data = extractJSON(raw) || {};

      const llmConfidence = typeof data.confidence === "number" ? data.confidence : 0.5;
      const blended = audioStatsConfidence * 0.55 + llmConfidence * 0.45;

      return NextResponse.json(
        { ...data, confidence: Math.round(blended * 100) / 100, transcription, mock: false },
        { status: 200 }
      );
    }

    // if (type === "video") {
    //   if (!frames || frames.length === 0) {
    //     return NextResponse.json(
    //       { error: "No video frames provided for analysis" },
    //       { status: 400 }
    //     );
    //   }
    //
    //   const timestamps = frames.map((f) => `${f.timestamp.toFixed(1)}s`).join(", ");
    //
    //   const response = await groq.chat.completions.create({
    //     model: "qwen/qwen3.6-27b",
    //     messages: [
    //       {
    //         role: "user",
    //         content: [
    //           {
    //             type: "text",
    //             text: `These are ${frames.length} frames extracted from a video at timestamps: ${timestamps}.
    //
    // Analyze each frame for AI generation signs. Return ONLY valid JSON (no markdown, no code fences):
    // {
    //   "isAiGenerated": true,
    //   "overallConfidence": 0.85,
    //   "categories": [
    //     {"label": "texture patterns", "score": 0.82},
    //     {"label": "lighting consistency", "score": 0.78}
    //   ],
    //   "frameResults": [
    //     {"frameIndex": 0, "confidence": 0.91, "label": "Repeating texture pattern"},
    //     {"frameIndex": 1, "confidence": 0.85, "label": "Unnatural lighting gradient"}
    //   ],
    //   "analysis": "Overall analysis description"
    // }
    //
    // frameIndex refers to the position in the frames array (0-based).
    // Possible categories: texture patterns, lighting consistency, edge artifacts, color distribution, temporal consistency.`,
    //           },
    //           ...frames.map((f) => ({
    //             type: "image_url",
    //             image_url: { url: f.dataUrl },
    //           })),
    //         ],
    //       },
    //     ],
    //     temperature: 0.1,
    //     max_tokens: 4096,
    //   });
    //
    //   const text = response.choices[0]?.message?.content || "{}";
    //   const clean = text.replace(/```json|```/g, "").trim();
    //   const data = extractJSON(clean) || {};
    //
    //   const frameResults = Array.isArray(data.frameResults) ? data.frameResults : [];
    //
    //   const highlightedFrames = frameResults.map((fr) => {
    //     const source = frames[fr.frameIndex];
    //     return {
    //       timestamp: source ? source.timestamp : 0,
    //       frameNumber: source ? Math.round(source.timestamp * 30) : 0,
    //       confidence: fr.confidence || 0,
    //       label: fr.label || "AI generation indicator",
    //       dataUrl: source ? source.dataUrl : null,
    //     };
    //   });
    //
    //   return NextResponse.json(
    //     {
    //       isAiGenerated: data.isAiGenerated || false,
    //       confidence: data.overallConfidence || data.confidence || 0,
    //       categories: Array.isArray(data.categories) ? data.categories : [],
    //       highlightedFrames,
    //       analysis: data.analysis || "",
    //       mock: false,
    //     },
    //     { status: 200 }
    //   );
    // }

    const { stats, categories: statCategories, combinedConfidence } = analyzeText(content);

    const response = await groq.chat.completions.create({
      model: "qwen/qwen3.6-27b",
      messages: [
        {
          role: "user",
          content: `You are a forensic text analyst. Analyze this text for AI generation signs.

First, here are the ACTUAL statistical measurements computed from the text:

Burstiness (sentence length variance): ${stats.burstiness.toFixed(2)} (0=human-like variance, 1=uniform AI-like)
Word repetition rate: ${stats.repetition.toFixed(2)} (0=diverse, 1=repetitive)
Transition phrase density: ${stats.transitions.toFixed(2)} (0=natural, 1=overused)
AI giveaway patterns: ${stats.aiPatterns.toFixed(2)} (0=none, 1=many)
Sentence start diversity: ${stats.sentenceStarts.toFixed(2)} (0=diverse, 1=uniform)
Perplexity score: ${stats.perplexity.toFixed(2)} (0=high perplexity/human, 1=low perplexity/AI)
Readability score: ${stats.readability.toFixed(2)} (0=natural range, 1=AI-typical range)

Statistical combined confidence: ${stats.weightedScore.toFixed(2)}

Review these statistics and your own analysis of the text. Return ONLY valid JSON (no markdown, no code fences):

{
  "isAiGenerated": true/false,
  "confidence": 0.87,
  "categories": [
    {"label": "sentence variety", "score": 0.82},
    {"label": "vocabulary richness", "score": 0.82}
  ],
  "highlightedSections": [
    {"start": 45, "end": 128, "label": "What you found"}
  ],
  "analysis": "Brief forensic explanation"
}

Your final confidence should be a blend of the statistical evidence above and your own qualitative assessment.
start/end are character offsets into the original text.

Text:
${content}`,
        },
      ],
      temperature: 0.1,
      max_tokens: 4096,
    });

    let raw = response.choices[0]?.message?.content || "{}";
    raw = raw.replace(/```json|```/g, "").trim();
    const data = extractJSON(raw) || {};

    // Blend statistical confidence with LLM confidence
    const llmConfidence = typeof data.confidence === "number" ? data.confidence : 0.5;
    const blendedConfidence = combinedConfidence * 0.55 + llmConfidence * 0.45;

    // Combine categories from both sources
    const combinedCategories = [...(data.categories || []), ...statCategories];
    const seen = new Set();
    const dedupedCategories = [];
    combinedCategories.forEach((c) => {
      const key = c.label.toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        dedupedCategories.push(c);
      }
    });

    return NextResponse.json(
      {
        ...data,
        confidence: Math.round(blendedConfidence * 100) / 100,
        categories: dedupedCategories,
        transcription: null,
        mock: false,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Detection error:", error.message);
    return NextResponse.json(
      { error: error.message || "Analysis failed" },
      { status: 500 }
    );
  }
}

export const POST = withSecurity({ schema: DetectSchema, sizeLimit: 26_214_400, rateLimitMax: 20 })(_POST);
