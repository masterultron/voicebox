/**
 * Free-tier Serverless AI Endpoint for Voicebox (Vercel / Cloudflare compatible).
 * Uses Google Gemini 2.5 Flash (free tier) or Groq Llama 3.3 70B (free tier fallback).
 * Returns 501 when no server API key is configured so the client falls back cleanly.
 */
export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const geminiKey = process.env.GEMINI_API_KEY;
  const groqKey = process.env.GROQ_API_KEY;

  if (!geminiKey && !groqKey) {
    return res.status(501).json({ error: 'No AI key configured; using local Brand Brain engine.' });
  }

  const { mode, business, voice, visual, location, pillar, topic, mediaDescription } = req.body || {};

  const energyLabel = ['Playful', 'Balanced', 'Calm'][voice?.energy ?? 0];
  const lengthLabel = voice?.verbosity ? 'A little chatty (2-3 fuller sentences)' : 'Short & sweet (3 punchy short sentences)';
  const emojiLabel = ['No emojis', 'At most 1 emoji', '2-3 tasteful emojis'][voice?.emojiLevel ?? 1];

  const systemPrompt = `You are Voicebox, an AI Marketing Director for small businesses.
Write copy that sounds like the real business owner — NEVER generic AI marketing fluff.
STRICTLY FORBIDDEN words/phrases: ${(voice?.neverSays || []).join(', ') || 'indulge, elevate, game-changer'}.
ACTIVE GUARDRAILS: ${(voice?.guardrails || []).join('; ')}.
Respond with valid JSON ONLY matching:
{
  "captionParts": ["sentence 1", "sentence 2", "sentence 3"],
  "captionText": "full caption joining the 3 sentences",
  "visualBrief": ${
    mode === 'existing_media'
      ? 'null'
      : '{"styleName": "string", "shotDirection": "string", "composition": "string", "lighting": "string", "props": "string", "phoneTips": ["tip 1", "tip 2"]}'
  }
}`;

  const userPrompt = `Business: ${business?.name} (${business?.vertical})
Offerings: ${business?.offerings}
Audience: ${business?.targetAudience}
Primary CTA: ${business?.primaryCta}
Sample real voice: ${business?.sampleCaptions || 'N/A'}
Voice rules: ${(voice?.rules || []).join(', ')}
Tone: ${energyLabel} | Length: ${lengthLabel} | Emojis: ${emojiLabel}
Location: ${location?.name} (${location?.language}) | Local words: ${voice?.useLocalFlavour ? location?.words : 'none'} | Care: ${location?.care}
Preferred visual styles: ${(visual?.preferredStyles || []).join(', ')}
Mode: ${mode}
Pillar: ${pillar}
${
  mode === 'existing_media'
    ? `Owner already has this photo/content: "${mediaDescription}". Write ONLY a matching caption in the brand voice.`
    : `Topic / Owner idea for this day: "${topic}". Write the brand-voice caption AND a matching visualBrief so the photo tallies with the caption.`
}`;

  try {
    if (geminiKey) {
      const gRes = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${geminiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ role: 'user', parts: [{ text: `${systemPrompt}\n\n${userPrompt}` }] }],
            generationConfig: { responseMimeType: 'application/json', temperature: 0.7 },
          }),
        }
      );
      if (gRes.ok) {
        const gData = await gRes.json();
        const text = gData?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (text) {
          return res.status(200).json({ provider: 'gemini', ...JSON.parse(text) });
        }
      }
    }

    if (groqKey) {
      const qRes = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${groqKey}`,
        },
        body: JSON.stringify({
          model: 'llama-3.3-70b-versatile',
          response_format: { type: 'json_object' },
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userPrompt },
          ],
          temperature: 0.7,
        }),
      });
      if (qRes.ok) {
        const qData = await qRes.json();
        const text = qData?.choices?.[0]?.message?.content;
        if (text) {
          return res.status(200).json({ provider: 'groq', ...JSON.parse(text) });
        }
      }
    }

    return res.status(502).json({ error: 'Upstream AI request failed' });
  } catch (err) {
    return res.status(500).json({ error: err.message || 'Generation error' });
  }
}
