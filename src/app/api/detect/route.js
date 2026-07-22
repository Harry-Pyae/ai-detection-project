import { NextResponse } from "next/server";

export async function POST(request) {
  const apiKey = process.env.GROQ_API_KEY;

  if (!apiKey) {
    return NextResponse.json(
      {
        mock: true,
        isAiGenerated: true,
        confidence: 0.87,
        categories: [
          { label: "Texture patterns", score: 0.82 },
          { label: "Lighting consistency", score: 0.91 },
          { label: "Edge artifacts", score: 0.76 },
          { label: "Color distribution", score: 0.85 },
          { label: "Metadata analysis", score: 0.79 },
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
                text: `Analyze this image for AI generation signs. Return ONLY valid JSON (no markdown, no code fences) with real values following this example structure:
{
  "isAiGenerated": true,
  "confidence": 0.87,
  "categories": [{"label": "texture patterns", "score": 0.82}],
  "regions": [{"x": 0.15, "y": 0.2, "w": 0.3, "h": 0.25, "label": "Repeating texture pattern"}],
  "analysis": "description of findings"
}
Possible categories: texture patterns, lighting consistency, edge artifacts, color distribution, metadata analysis.
regions x,y,w,h are relative coordinates (0-1) of suspicious areas.`,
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
      const start = clean.indexOf("{");
      const end = clean.lastIndexOf("}");
      const data = JSON.parse(start !== -1 && end !== -1 ? clean.slice(start, end + 1) : "{}");

      return NextResponse.json({ ...data, mock: false }, { status: 200 });
    }

    if (type === "audio") {
      const transcription = await groq.audio.transcriptions.create({
        file: content,
        model: "whisper-large-v3-turbo",
        response_format: "text",
      });

      const analysisResponse = await groq.chat.completions.create({
        model: "llama-3.3-70b-versatile",
        messages: [
          {
            role: "user",
            content: `Analyze this transcribed text for AI generation signs. Return ONLY valid JSON (no markdown, no code fences) with real values following this example structure:
{
  "isAiGenerated": true,
  "confidence": 0.87,
  "categories": [{"label": "sentence variety", "score": 0.82}],
  "highlightedSections": [{"start": 45, "end": 128, "label": "Repetitive phrasing"}],
  "analysis": "description of findings"
}

Possible categories: sentence variety, vocabulary richness, coherence patterns, formality level.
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
      const start = raw.indexOf("{");
      const end = raw.lastIndexOf("}");
      const data = JSON.parse(start !== -1 && end !== -1 ? raw.slice(start, end + 1) : "{}");

      return NextResponse.json(
        { ...data, transcription, mock: false },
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
    //   const start = clean.indexOf("{");
    //   const end = clean.lastIndexOf("}");
    //   const data = JSON.parse(start !== -1 && end !== -1 ? clean.slice(start, end + 1) : "{}");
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

    const response = await groq.chat.completions.create({
      model: "llama-3.3-70b-versatile",
      messages: [
        {
          role: "user",
          content: `Analyze this text for AI generation signs. Return ONLY valid JSON (no markdown, no code fences) with real values following this example structure:
{
  "isAiGenerated": true,
  "confidence": 0.87,
  "categories": [{"label": "sentence variety", "score": 0.82}],
  "highlightedSections": [{"start": 45, "end": 128, "label": "Repetitive phrasing"}],
  "analysis": "description of findings"
}

Possible categories: sentence variety, vocabulary richness, coherence patterns, formality level, repetition score.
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
    const start = raw.indexOf("{");
    const end = raw.lastIndexOf("}");
    const data = JSON.parse(start !== -1 && end !== -1 ? raw.slice(start, end + 1) : "{}");

    return NextResponse.json(
      { ...data, transcription: null, mock: false },
      { status: 200 }
    );
  } catch (error) {
    return NextResponse.json(
      { error: error.message || "Analysis failed" },
      { status: 500 }
    );
  }
}
