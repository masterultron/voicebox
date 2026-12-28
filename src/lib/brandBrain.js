import { CONTENT_PILLARS, VISUAL_STYLES } from '../data/presets';

/**
 * Lightweight client-side PDF text preview extractor (zero external cost).
 * Pulls readable ASCII text tokens from PDF streams when available, and falls back gracefully.
 */
export async function extractPdfTextLocally(file) {
  try {
    const buffer = await file.arrayBuffer();
    const raw = new TextDecoder('latin1').decode(buffer);
    const matches = raw.match(/\(([^()\\]{4,140})\)/g) || [];
    const cleaned = matches
      .map((m) => m.slice(1, -1).replace(/[^\x20-\x7E]/g, ' ').trim())
      .filter((s) => s.length >= 4 && /[a-zA-Z]{3,}/.test(s))
      .slice(0, 40)
      .join(' ');
    return cleaned.slice(0, 1200);
  } catch {
    return '';
  }
}

export function splitList(text) {
  return (text || '')
    .split(/[,;\n]+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

/**
 * Builds the Brand Brain ("What we learned") directly from the SME's intake data.
 */
export function buildBrandLearnings(business) {
  const offerings = splitList(business.offerings);
  const priorities = splitList(business.monthlyPriorities);
  const sampleSentences = (business.sampleCaptions || '')
    .split(/[.!?]+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 6);

  const avgWords = sampleSentences.length
    ? Math.round(
        sampleSentences.reduce((acc, s) => acc + s.split(/\s+/).length, 0) /
          sampleSentences.length
      )
    : 9;

  const verticalRules = {
    cafe: ['warm', 'welcoming', 'local'],
    salon: ['calm', 'reassuring', 'honest'],
    retail: ['tactile', 'thoughtful', 'clear'],
    clinic: ['empathetic', 'clear', 'trustworthy'],
    services: ['straight-talking', 'reliable', 'local'],
    other: ['human', 'clear', 'approachable'],
  };

  const verticalNeverSays = {
    cafe: ['indulge', 'elevate', 'best in town'],
    salon: ['miracle cure', 'flawless', 'revolutionary'],
    retail: ['must-have', 'unbeatable luxury', 'obsessed'],
    clinic: ['guaranteed cure', 'instant fix', 'game-changer'],
    services: ['100% hassle-free forever', 'cheapest in town', 'unmatched'],
    other: ['elevate', 'game-changer', 'synergy'],
  };

  const styleNotes = [
    avgWords <= 11 ? 'short, breathable sentences' : 'conversational storytelling',
    'one emoji at most',
    'everyday human openers',
    'local words where natural',
  ];

  const facts = [
    ...offerings.slice(0, 3),
    ...(priorities.slice(0, 2)),
    ...(business.tagline ? [business.tagline] : []),
  ].filter(Boolean);

  return [
    {
      title: 'RULES',
      source: 'From your business & guidelines',
      values: verticalRules[business.vertical] || verticalRules.other,
    },
    {
      title: 'NEVER SAYS',
      source: 'Words we leave out',
      values: verticalNeverSays[business.vertical] || verticalNeverSays.other,
    },
    {
      title: 'STYLE',
      source: business.sampleCaptions ? 'From your real captions' : 'From your social voice',
      values: styleNotes,
    },
    {
      title: 'FACTS',
      source: 'From your offerings & priorities',
      values: facts.length ? facts : ['locally run small business', 'personal customer care'],
    },
  ];
}

function pickLocalWord(location) {
  if (!location || !location.words) return '';
  const words = location.words
    .split(',')
    .map((w) => w.trim())
    .filter(Boolean);
  return words[0] || '';
}

function capitalize(str) {
  if (!str) return '';
  return str.charAt(0).toUpperCase() + str.slice(1);
}

function scrubNeverSays(text, neverSays) {
  let out = text;
  for (const phrase of neverSays || []) {
    if (!phrase || phrase.length < 2) continue;
    const escaped = phrase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    out = out.replace(new RegExp(escaped, 'gi'), '').replace(/\s{2,}/g, ' ').trim();
  }
  return out;
}

/**
 * Generates an on-brand 3-sentence caption (returned as array of 3 phrases so each phrase
 * supports Voicebox's interactive "Not me" / "More like this" feedback modal).
 */
export function generateCaptionParts({
  business,
  voice,
  location,
  topic,
  pillar = 'spotlight',
  entryMode = 'ai_suggested',
  mediaDescription = '',
  phraseOverrides = {},
}) {
  const offerings = splitList(business.offerings);
  const heroItem = topic || offerings[0] || business.name || 'what we make';
  const cta = business.primaryCta || 'Pop in and say hello';
  const isBritish = (location?.language || '').toLowerCase().includes('british');
  const localWord = pickLocalWord(location);
  const { energy = 0, verbosity = 0, emojiLevel = 1, useLocalFlavour = true, neverSays = [] } = voice;

  let opener = '';
  let middle = '';
  let closer = '';

  if (entryMode === 'existing_media') {
    const visualContext = mediaDescription.trim() || heroItem;
    opener =
      energy === 0
        ? `Caught this moment right here: ${visualContext}.`
        : energy === 1
        ? `A real look at ${visualContext} today.`
        : `Quiet moment with ${visualContext}.`;
    middle = verbosity
      ? `No staging needed — this is what ${business.name || 'our team'} actually does for ${business.targetAudience || 'our neighbours'} every day.`
      : `Real work, straight from ${business.name || 'our space'}${isBritish ? ', done proper' : ''}.`;
  } else if (entryMode === 'owner_idea') {
    opener =
      energy === 0
        ? `Quick heads-up — ${heroItem}.`
        : energy === 1
        ? `Something worth sharing today: ${heroItem}.`
        : `A little note from us: ${heroItem}.`;
    middle = verbosity
      ? `Built with ${business.targetAudience || 'our regulars'} in mind, keeping everything ${voice.rules?.slice(0, 2).join(' and ') || 'honest and personal'}.`
      : `Made with care${isBritish ? ' and proper attention' : ''}, just how you like it.`;
  } else {
    // AI Suggested based on pillar
    if (pillar === 'bts') {
      opener =
        energy === 0
          ? `Behind the scenes before the doors open.`
          : energy === 1
          ? `A quick peek at how ${heroItem} comes together.`
          : `Quiet prep before the day starts.`;
      middle = verbosity
        ? `Every detail of ${heroItem} is handled in-house so ${business.targetAudience || 'our customers'} always get the real thing.`
        : `Hands on ${heroItem}, made carefully from scratch.`;
    } else if (pillar === 'social_proof') {
      opener =
        energy === 0
          ? `The kind of feedback that makes our whole week.`
          : energy === 1
          ? `Why regulars keep coming back for ${heroItem}.`
          : `Honest results speak louder than ads.`;
      middle = verbosity
        ? `When ${business.targetAudience || 'people'} tell us ${heroItem} made their day easier, we listen and keep it consistent.`
        : `Real people, real ${heroItem}, zero shortcuts.`;
    } else if (pillar === 'local') {
      opener =
        energy === 0
          ? `${location?.name || 'Neighbourhood'} days call for ${heroItem}.`
          : energy === 1
          ? `Made for life right here in ${location?.name || 'your neighbourhood'}.`
          : `A calm pause in ${location?.name || 'the city'} with ${heroItem}.`;
      middle = verbosity
        ? `Whether you're passing through ${location?.name || 'town'} or making it part of your routine, we keep things ${isBritish ? 'proper and welcoming' : 'warm and familiar'}.`
        : `${capitalize(heroItem)}, ready whenever you're nearby.`;
    } else if (pillar === 'promo') {
      opener =
        energy === 0
          ? `Good timing — ${heroItem} is ready for you.`
          : energy === 1
          ? `Planning your week? ${capitalize(heroItem)} is open now.`
          : `Simple reminder: ${heroItem} is available this week.`;
      middle = verbosity
        ? `No complicated hoops — just ${heroItem} tailored for ${business.targetAudience || 'our community'}.`
        : `Clear, straightforward, and ready when you are.`;
    } else {
      // spotlight
      opener =
        energy === 0
          ? `${capitalize(heroItem)} is having a moment.`
          : energy === 1
          ? `Meet one of our favourites: ${heroItem}.`
          : `Today's spotlight: ${heroItem}.`;
      middle = verbosity
        ? `Crafted for ${business.targetAudience || 'our community'}, keeping every detail ${isBritish ? 'proper and unhurried' : 'honest and warm'}.`
        : `${capitalize(heroItem)}, done the ${business.name || 'right'} way.`;
    }
  }

  if (useLocalFlavour && localWord) {
    closer = `${capitalize(localWord)}, ${cta.charAt(0).toLowerCase() + cta.slice(1)}.`;
  } else {
    closer = `${capitalize(cta)}.`;
  }

  const verticalEmoji = {
    cafe: '☕',
    salon: '✨',
    retail: '🧵',
    clinic: '🌿',
    services: '⚡',
    other: '🙌',
  }[business.vertical || 'other'];

  if (emojiLevel === 2) {
    opener += ` ${verticalEmoji}`;
    middle += ' ✨';
    closer += ` ${verticalEmoji}`;
  } else if (emojiLevel === 1) {
    closer += ` ${verticalEmoji}`;
  }

  return [opener, middle, closer].map((part) => {
    const overridden = phraseOverrides[part] || part;
    return scrubNeverSays(overridden, neverSays);
  });
}

/**
 * Generates a paired picture/content style brief that tallies with the topic & pillar.
 */
export function generateVisualBrief({ business, visual, topic, pillar = 'spotlight', entryMode = 'ai_suggested' }) {
  const preferred = visual?.preferredStyles?.length ? visual.preferredStyles : ['warm-editorial', 'bts-raw'];

  const pillarStyleMap = {
    spotlight: preferred.includes('clean-product') ? 'clean-product' : preferred[0],
    bts: preferred.includes('bts-raw') ? 'bts-raw' : preferred[0],
    social_proof: preferred.includes('proof-transform')
      ? 'proof-transform'
      : preferred.includes('human-moment')
      ? 'human-moment'
      : preferred[0],
    local: preferred.includes('warm-editorial') ? 'warm-editorial' : preferred[0],
    promo: preferred.includes('bold-graphic') ? 'bold-graphic' : preferred[0],
  };

  let styleId = pillarStyleMap[pillar] || preferred[0];
  if (entryMode === 'owner_idea' && topic) {
    const lower = topic.toLowerCase();
    if (/before|after|result|transform|install|fix/.test(lower)) styleId = 'proof-transform';
    else if (/sale|offer|off|discount|hours|closed|open|announcement|slot|book/.test(lower)) styleId = 'bold-graphic';
    else if (/behind|prep|making|team|packing|kitchen|studio/.test(lower)) styleId = 'bts-raw';
    else if (/customer|client|regular|review|thank/.test(lower)) styleId = 'human-moment';
  }

  const style = VISUAL_STYLES.find((s) => s.id === styleId) || VISUAL_STYLES[0];
  const subjectText = topic || splitList(business.offerings)[0] || business.name;
  const constraintsNote =
    visual?.constraints?.length > 0 ? `Constraints: ${visual.constraints.join(' · ')}.` : '';

  const shotDirection =
    style.id === 'bold-graphic'
      ? `Typography card in your brand colors (${(visual?.brandColors || ['#D9622B', '#FAF5EE']).join(' / ')}) with a 6-word headline about "${subjectText}" — keep full details in the caption.`
      : style.id === 'bts-raw'
      ? `Candid mid-action shot of hands preparing or working on ${subjectText} in your real workspace.`
      : style.id === 'proof-transform'
      ? `2-slide before & after carousel of ${subjectText} taken from the exact same spot and lighting.`
      : style.id === 'human-moment'
      ? `Warm eye-level candid moment showing a real customer or team handoff featuring ${subjectText}.`
      : style.id === 'clean-product'
      ? `Crisp 4:5 hero shot of ${subjectText} centered on a clean matte surface with zero background clutter.`
      : `Warm 45° editorial shot of ${subjectText} by natural window light with soft shadows and room to breathe.`;

  return {
    styleId: style.id,
    styleName: style.name,
    shotDirection,
    composition: style.composition,
    lighting: style.lighting,
    props: style.props,
    phoneTips: style.phoneTips,
    constraintsNote,
    accentBg: style.accentBg,
  };
}

/**
 * Generates a full monthly content calendar (12, 16, or 20 posts) grounded in the SME's Brand Brain.
 */
export function generateMonthlyCalendar({
  business,
  voice,
  visual,
  locations,
  monthOffset = 0,
  postsPerWeek = 3,
}) {
  const now = new Date();
  const target = new Date(now.getFullYear(), now.getMonth() + monthOffset, 1);
  const year = target.getFullYear();
  const month = target.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const offerings = splitList(business.offerings);
  const priorities = splitList(business.monthlyPriorities);
  const topics = [...offerings, ...priorities].filter(Boolean);
  const safeTopics = topics.length ? topics : [business.name || 'our signature service'];
  const safeLocations = locations.length
    ? locations
    : [{ name: 'Local', language: 'English', words: '', care: '' }];

  const totalPosts = postsPerWeek * 4;
  const step = Math.max(1, Math.floor(daysInMonth / totalPosts));
  const posts = [];

  for (let i = 0; i < totalPosts; i++) {
    const dayNum = Math.min(daysInMonth, 1 + i * step);
    const dateObj = new Date(year, month, dayNum);
    const dateStr = dateObj.toISOString().slice(0, 10);
    const pillar = CONTENT_PILLARS[i % CONTENT_PILLARS.length];
    const topic = safeTopics[i % safeTopics.length];
    const location = safeLocations[i % safeLocations.length];

    const captionParts = generateCaptionParts({
      business,
      voice,
      location,
      topic,
      pillar: pillar.id,
      entryMode: 'ai_suggested',
    });

    const visualBrief = generateVisualBrief({
      business,
      visual,
      topic,
      pillar: pillar.id,
      entryMode: 'ai_suggested',
    });

    posts.push({
      id: `post-${year}-${month + 1}-${dayNum}-${i}`,
      date: dateStr,
      dayLabel: dateObj.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }),
      pillarId: pillar.id,
      pillarLabel: pillar.label,
      locationName: location.name,
      topic,
      entryMode: 'ai_suggested', // 'ai_suggested' | 'owner_idea' | 'existing_media'
      ownerIdeaPrompt: '',
      mediaDescription: '',
      uploadedPhotoDataUrl: '',
      visualLocked: false,
      captionParts,
      captionText: captionParts.join(' '),
      visualBrief,
      status: 'draft', // 'draft' | 'approved'
    });
  }

  return {
    monthLabel: target.toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
    monthKey: `${year}-${String(month + 1).padStart(2, '0')}`,
    posts,
  };
}

/**
 * Calls serverless /api/generate when deployed with GEMINI_API_KEY or GROQ_API_KEY,
 * falling back cleanly to the deterministic Brand Brain engine locally.
 */
export async function generateSingleDaySmart({
  business,
  voice,
  visual,
  location,
  post,
  entryMode,
  ownerIdeaPrompt,
  mediaDescription,
}) {
  const effectiveTopic =
    entryMode === 'owner_idea'
      ? ownerIdeaPrompt.trim() || post.topic
      : entryMode === 'existing_media'
      ? mediaDescription.trim() || post.topic
      : post.topic;

  try {
    const res = await fetch('/api/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        mode: entryMode,
        business,
        voice,
        visual,
        location,
        pillar: post.pillarId,
        topic: effectiveTopic,
        mediaDescription,
      }),
    });
    if (res.ok) {
      const data = await res.json();
      if (data?.captionText) {
        return {
          source: data.provider || 'ai',
          captionParts: data.captionParts || [data.captionText],
          captionText: data.captionText,
          visualBrief:
            entryMode === 'existing_media'
              ? post.visualBrief
              : data.visualBrief || generateVisualBrief({ business, visual, topic: effectiveTopic, pillar: post.pillarId, entryMode }),
        };
      }
    }
  } catch {
    // Expected in local/no-key mode — fall through to Brand Brain engine
  }

  const captionParts = generateCaptionParts({
    business,
    voice,
    location,
    topic: effectiveTopic,
    pillar: post.pillarId,
    entryMode,
    mediaDescription,
  });

  const visualBrief =
    entryMode === 'existing_media'
      ? post.visualBrief
      : generateVisualBrief({
          business,
          visual,
          topic: effectiveTopic,
          pillar: post.pillarId,
          entryMode,
        });

  return {
    source: 'brand-brain',
    captionParts,
    captionText: captionParts.join(' '),
    visualBrief,
  };
}

export function downloadTextFile(filename, content, mime = 'text/plain;charset=utf-8') {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function exportCalendarCSV(posts, businessName) {
  const header = ['Date', 'Location', 'Pillar', 'Mode', 'Topic', 'Caption', 'Picture Style', 'Shot Direction', 'Status'];
  const escape = (v) => `"${String(v || '').replace(/"/g, '""')}"`;
  const rows = posts.map((p) =>
    [
      p.date,
      p.locationName,
      p.pillarLabel,
      p.entryMode,
      p.ownerIdeaPrompt || p.topic,
      p.captionText,
      p.visualLocked ? 'Owner photo uploaded' : p.visualBrief?.styleName,
      p.visualLocked ? p.mediaDescription || 'Using owner media' : p.visualBrief?.shotDirection,
      p.status,
    ]
      .map(escape)
      .join(',')
  );
  const csv = [header.join(','), ...rows].join('\n');
  const slug = (businessName || 'voicebox').toLowerCase().replace(/[^a-z0-9]+/g, '-');
  downloadTextFile(`${slug}-monthly-calendar.csv`, csv, 'text/csv;charset=utf-8');
}

export function exportCalendarICS(posts, businessName) {
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Voicebox//AI Marketing Director//EN',
  ];
  for (const p of posts) {
    const dt = p.date.replace(/-/g, '');
    const summary = `[${businessName || 'Voicebox'}] ${p.pillarLabel}: ${p.ownerIdeaPrompt || p.topic}`.replace(/\n/g, ' ');
    const desc = `Caption: ${p.captionText}\\n\\nVisual: ${
      p.visualLocked ? 'Owner uploaded content' : `${p.visualBrief?.styleName} — ${p.visualBrief?.shotDirection}`
    }`.replace(/\n/g, '\\n');
    lines.push(
      'BEGIN:VEVENT',
      `UID:${p.id}@voicebox`,
      `DTSTART;VALUE=DATE:${dt}`,
      `SUMMARY:${summary}`,
      `DESCRIPTION:${desc}`,
      'END:VEVENT'
    );
  }
  lines.push('END:VCALENDAR');
  const slug = (businessName || 'voicebox').toLowerCase().replace(/[^a-z0-9]+/g, '-');
  downloadTextFile(`${slug}-post-reminders.ics`, lines.join('\r\n'), 'text/calendar;charset=utf-8');
}
