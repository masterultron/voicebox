import { useRef, useState } from 'react';
import {
  ArrowLeft,
  Calendar as CalendarIcon,
  Camera,
  Check,
  Copy,
  Download,
  Image as ImageIcon,
  Lightbulb,
  Lock,
  MapPin,
  RefreshCw,
  Sparkles,
  Upload,
} from 'lucide-react';
import {
  exportCalendarCSV,
  exportCalendarICS,
  generateCaptionParts,
  generateSingleDaySmart,
} from '../lib/brandBrain';

const PRIMARY_BTN =
  'inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-xl bg-accent px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-accent-dark disabled:cursor-not-allowed disabled:opacity-50';

const MODE_META = {
  ai_suggested: {
    label: 'AI suggested',
    badgeClass: 'bg-canvas text-muted border border-line',
  },
  owner_idea: {
    label: 'Your idea',
    badgeClass: 'bg-soft-orange text-accent-dark border border-warm-line',
  },
  existing_media: {
    label: 'Photo uploaded',
    badgeClass: 'bg-sage-light text-sage-dark border border-sage-border',
  },
};

export default function StepMonthlyPlan({
  business,
  learnings,
  locations,
  voice,
  visual,
  calendar,
  postsPerWeek,
  onChangeCadence,
  onChangeMonth,
  onUpdatePost,
  onBack,
  showToast,
}) {
  const [selectedId, setSelectedId] = useState(calendar.posts[0]?.id || null);
  const [ideaInput, setIdeaInput] = useState('');
  const [mediaDescInput, setMediaDescInput] = useState('');
  const [busy, setBusy] = useState(false);
  const photoInputRef = useRef(null);

  const selectedPost =
    calendar.posts.find((p) => p.id === selectedId) || calendar.posts[0] || null;

  const approvedCount = calendar.posts.filter((p) => p.status === 'approved').length;
  const rules = learnings[0]?.values || [];
  const neverSays = learnings[1]?.values || [];

  function selectPost(post) {
    setSelectedId(post.id);
    setIdeaInput(post.ownerIdeaPrompt || '');
    setMediaDescInput(post.mediaDescription || '');
  }

  async function applyDayMode(targetMode, overrides = {}) {
    if (!selectedPost) return;
    setBusy(true);
    const loc =
      locations.find((l) => l.name === (overrides.locationName || selectedPost.locationName)) ||
      locations[0];

    const ideaText = overrides.ownerIdeaPrompt ?? ideaInput;
    const mediaDesc = overrides.mediaDescription ?? mediaDescInput;

    const result = await generateSingleDaySmart({
      business,
      voice: { ...voice, rules, neverSays },
      visual,
      location: loc,
      post: selectedPost,
      entryMode: targetMode,
      ownerIdeaPrompt: ideaText,
      mediaDescription: mediaDesc,
    });

    onUpdatePost(selectedPost.id, {
      entryMode: targetMode,
      locationName: loc.name,
      ownerIdeaPrompt: targetMode === 'owner_idea' ? ideaText : selectedPost.ownerIdeaPrompt,
      mediaDescription: targetMode === 'existing_media' ? mediaDesc : selectedPost.mediaDescription,
      uploadedPhotoDataUrl:
        overrides.uploadedPhotoDataUrl !== undefined
          ? overrides.uploadedPhotoDataUrl
          : selectedPost.uploadedPhotoDataUrl,
      visualLocked: targetMode === 'existing_media',
      captionParts: result.captionParts,
      captionText: result.captionText,
      visualBrief: result.visualBrief,
    });

    setBusy(false);
    if (targetMode === 'owner_idea') {
      showToast('Updated caption + picture style for this day only.');
    } else if (targetMode === 'existing_media') {
      showToast('Visual locked — adapted only the caption to match your content.');
    } else {
      showToast('Refreshed AI suggestion for this day.');
    }
  }

  function handlePhotoUpload(file) {
    if (!file || !selectedPost) return;
    if (!file.type.startsWith('image/')) {
      showToast('Please choose an image file (JPG, PNG, WebP).');
      return;
    }
    const reader = new FileReader();
    reader.onload = async () => {
      const dataUrl = String(reader.result || '');
      const cleanName = file.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ');
      const nextDesc = mediaDescInput.trim() || cleanName;
      setMediaDescInput(nextDesc);
      await applyDayMode('existing_media', {
        uploadedPhotoDataUrl: dataUrl,
        mediaDescription: nextDesc,
      });
    };
    reader.readAsDataURL(file);
  }

  function handleCopyCaption(text) {
    navigator.clipboard?.writeText(text);
    showToast('Caption copied to clipboard.');
  }

  const initials = (business.name || 'VB')
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toLowerCase() || '')
    .join('');

  const sampleAfterCaption =
    selectedPost?.captionText ||
    generateCaptionParts({
      business,
      voice: { ...voice, rules, neverSays },
      location: locations[0],
      pillar: 'spotlight',
    }).join(' ');

  return (
    <div className="space-y-8">
      {/* Month & Cadence Toolbar */}
      <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-line bg-white p-5">
        <div className="flex flex-wrap items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-soft-orange text-accent-dark">
            <CalendarIcon size={20} />
          </span>
          <div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onChangeMonth(-1)}
                className="cursor-pointer rounded-md border border-line px-2 py-0.5 text-xs text-muted hover:text-ink"
                aria-label="Previous month"
              >
                ←
              </button>
              <h2 className="font-display text-xl font-medium">{calendar.monthLabel}</h2>
              <button
                type="button"
                onClick={() => onChangeMonth(1)}
                className="cursor-pointer rounded-md border border-line px-2 py-0.5 text-xs text-muted hover:text-ink"
                aria-label="Next month"
              >
                →
              </button>
            </div>
            <p className="text-xs text-muted">
              {calendar.posts.length} posts planned · {approvedCount} approved · edit any day independently
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex rounded-xl bg-canvas p-1 text-xs">
            {[
              { val: 3, label: '3×/wk' },
              { val: 4, label: '4×/wk' },
              { val: 5, label: '5×/wk' },
            ].map((opt) => (
              <button
                key={opt.val}
                type="button"
                onClick={() => onChangeCadence(opt.val)}
                className={`cursor-pointer rounded-lg px-3 py-1.5 font-medium transition ${
                  postsPerWeek === opt.val
                    ? 'bg-white text-accent-dark shadow-sm'
                    : 'text-muted hover:text-ink'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => exportCalendarCSV(calendar.posts, business.name)}
            className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-xl border border-line bg-white px-3.5 text-xs font-semibold text-ink hover:bg-canvas"
          >
            <Download size={14} /> CSV pack
          </button>

          <button
            type="button"
            onClick={() => exportCalendarICS(calendar.posts, business.name)}
            className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-xl border border-line bg-white px-3.5 text-xs font-semibold text-ink hover:bg-canvas"
          >
            <CalendarIcon size={14} /> .ics reminders
          </button>
        </div>
      </section>

      {/* Main Split: Monthly Calendar Grid + Per-Day Flexible Studio */}
      <div className="grid items-start gap-7 lg:grid-cols-[1.1fr_1fr]">
        {/* Left: Month Post Grid */}
        <section aria-label="Monthly posts" className="grid gap-3.5 sm:grid-cols-2">
          {calendar.posts.map((post) => {
            const isSelected = selectedPost?.id === post.id;
            const modeInfo = MODE_META[post.entryMode] || MODE_META.ai_suggested;
            return (
              <button
                key={post.id}
                type="button"
                onClick={() => selectPost(post)}
                className={`flex cursor-pointer flex-col rounded-2xl border p-4 text-left transition ${
                  isSelected
                    ? 'border-accent bg-white shadow-md ring-1 ring-accent/20'
                    : 'border-line bg-white hover:border-warm-line'
                }`}
              >
                <div className="mb-2.5 flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-ink">{post.dayLabel}</span>
                  <span className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${modeInfo.badgeClass}`}>
                    {modeInfo.label}
                  </span>
                </div>

                <div className="mb-2 flex flex-wrap items-center gap-1.5 text-[11px] text-muted">
                  <span className="rounded bg-canvas px-2 py-0.5 font-medium text-ink">
                    {post.pillarLabel}
                  </span>
                  <span className="inline-flex items-center gap-0.5">
                    <MapPin size={11} /> {post.locationName}
                  </span>
                </div>

                <p className="line-clamp-3 flex-1 text-xs leading-5 text-ink/85">
                  {post.captionText}
                </p>

                <div className="mt-3 flex items-center justify-between gap-2 border-t border-line pt-2.5 text-[11px]">
                  <span className="inline-flex items-center gap-1 truncate text-muted">
                    {post.visualLocked ? (
                      <>
                        <Lock size={11} className="text-sage-dark" />
                        <span className="font-medium text-sage-dark">Owner content attached</span>
                      </>
                    ) : (
                      <>
                        <Camera size={11} className="text-accent-dark" />
                        <span className="truncate">{post.visualBrief?.styleName}</span>
                      </>
                    )}
                  </span>
                  {post.status === 'approved' && (
                    <span className="inline-flex shrink-0 items-center gap-0.5 font-semibold text-sage-dark">
                      <Check size={12} /> Ready
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </section>

        {/* Right: Sticky Per-Day Flexible Studio */}
        {selectedPost && (
          <aside className="rounded-2xl border border-line bg-white p-6 shadow-sm lg:sticky lg:top-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-line pb-4">
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-accent-dark">
                  {selectedPost.dayLabel} · {selectedPost.pillarLabel}
                </div>
                <h3 className="mt-0.5 font-display text-2xl">Edit just this day</h3>
              </div>

              <div className="flex items-center gap-2">
                <select
                  aria-label="Post location"
                  value={selectedPost.locationName}
                  onChange={(e) => applyDayMode(selectedPost.entryMode, { locationName: e.target.value })}
                  className="h-9 rounded-lg border border-line bg-canvas px-2.5 text-xs font-medium outline-none"
                >
                  {locations.map((loc) => (
                    <option key={loc.name} value={loc.name}>
                      {loc.name}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() =>
                    onUpdatePost(selectedPost.id, {
                      status: selectedPost.status === 'approved' ? 'draft' : 'approved',
                    })
                  }
                  className={`inline-flex h-9 cursor-pointer items-center gap-1 rounded-lg border px-3 text-xs font-semibold transition ${
                    selectedPost.status === 'approved'
                      ? 'border-sage-border bg-sage-light text-sage-dark'
                      : 'border-line bg-white text-muted hover:text-ink'
                  }`}
                >
                  <Check size={14} />
                  {selectedPost.status === 'approved' ? 'Approved' : 'Mark ready'}
                </button>
              </div>
            </div>

            {/* 3 Flexible Modes for this day */}
            <div className="mb-5">
              <div className="mb-2 text-xs font-semibold text-muted">
                HOW DO YOU WANT TO HANDLE THIS DAY?
              </div>
              <div className="grid grid-cols-3 gap-1.5 rounded-xl bg-canvas p-1">
                <button
                  type="button"
                  onClick={() => applyDayMode('ai_suggested')}
                  className={`flex min-h-10 cursor-pointer items-center justify-center gap-1.5 rounded-lg px-2 text-xs font-semibold transition ${
                    selectedPost.entryMode === 'ai_suggested'
                      ? 'bg-white text-accent-dark shadow-sm'
                      : 'text-muted hover:text-ink'
                  }`}
                >
                  <Sparkles size={13} /> AI suggest
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onUpdatePost(selectedPost.id, {
                      entryMode: 'owner_idea',
                      visualLocked: false,
                    })
                  }
                  className={`flex min-h-10 cursor-pointer items-center justify-center gap-1.5 rounded-lg px-2 text-xs font-semibold transition ${
                    selectedPost.entryMode === 'owner_idea'
                      ? 'bg-white text-accent-dark shadow-sm'
                      : 'text-muted hover:text-ink'
                  }`}
                >
                  <Lightbulb size={13} /> My idea
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onUpdatePost(selectedPost.id, {
                      entryMode: 'existing_media',
                      visualLocked: true,
                    })
                  }
                  className={`flex min-h-10 cursor-pointer items-center justify-center gap-1.5 rounded-lg px-2 text-xs font-semibold transition ${
                    selectedPost.entryMode === 'existing_media'
                      ? 'bg-white text-sage-dark shadow-sm'
                      : 'text-muted hover:text-ink'
                  }`}
                >
                  <ImageIcon size={13} /> My content
                </button>
              </div>
            </div>

            {/* Mode B: Owner enters a custom idea -> updates caption + picture style */}
            {selectedPost.entryMode === 'owner_idea' && (
              <div className="mb-5 rounded-xl border border-warm-line bg-soft-orange/40 p-4">
                <label htmlFor="day-idea" className="block text-xs font-semibold text-accent-dark">
                  What do you want to post on {selectedPost.dayLabel}?
                </label>
                <p className="mt-0.5 text-xs text-muted">
                  Updates <strong>both the caption and picture style</strong> for this day only.
                </p>
                <textarea
                  id="day-idea"
                  rows={2}
                  placeholder="e.g. Rainy afternoon 2-for-1 on iced drinks, or Behind-the-scenes packing wholesale orders..."
                  value={ideaInput}
                  onChange={(e) => setIdeaInput(e.target.value)}
                  className="mt-2.5 w-full rounded-lg border border-line bg-white p-2.5 text-sm outline-none focus:border-accent"
                />
                <button
                  type="button"
                  disabled={busy || !ideaInput.trim()}
                  onClick={() => applyDayMode('owner_idea', { ownerIdeaPrompt: ideaInput })}
                  className={`${PRIMARY_BTN} mt-2.5 w-full`}
                >
                  <RefreshCw size={15} className={busy ? 'animate-spin' : ''} />
                  Update caption &amp; picture style for this day
                </button>
              </div>
            )}

            {/* Mode C: Owner already has content -> locks visual, adapts caption only */}
            {selectedPost.entryMode === 'existing_media' && (
              <div className="mb-5 rounded-xl border border-sage-border bg-sage-light/70 p-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-sage-dark">
                    Already have your photo or video?
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-white px-2 py-0.5 text-[11px] font-medium text-sage-dark">
                    <Lock size={11} /> Caption-only mode
                  </span>
                </div>
                <p className="mt-0.5 text-xs text-muted">
                  Upload your shot or describe what&apos;s in it. We keep your visual and rewrite <strong>only the caption</strong> in your brand voice.
                </p>

                <input
                  ref={photoInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => handlePhotoUpload(e.target.files?.[0])}
                />

                {selectedPost.uploadedPhotoDataUrl ? (
                  <div className="mt-3 overflow-hidden rounded-xl border border-sage-border bg-white">
                    <img
                      src={selectedPost.uploadedPhotoDataUrl}
                      alt="Uploaded post visual"
                      className="max-h-48 w-full object-cover"
                    />
                    <div className="flex items-center justify-between px-3 py-2 text-xs">
                      <span className="text-sage-dark">Using your uploaded photo</span>
                      <button
                        type="button"
                        onClick={() => photoInputRef.current?.click()}
                        className="cursor-pointer font-semibold text-accent-dark hover:underline"
                      >
                        Replace photo
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => photoInputRef.current?.click()}
                    className="mt-3 flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-sage-border bg-white/80 py-4 text-xs font-semibold text-sage-dark hover:bg-white"
                  >
                    <Upload size={15} /> Upload photo you already took
                  </button>
                )}

                <label htmlFor="media-desc" className="mt-3 block text-xs font-medium text-ink">
                  What&apos;s in your photo / clip? (helps the caption match it)
                </label>
                <input
                  id="media-desc"
                  type="text"
                  placeholder="e.g. Close-up of a customer smiling with our new pistachio bun"
                  value={mediaDescInput}
                  onChange={(e) => setMediaDescInput(e.target.value)}
                  className="mt-1.5 h-10 w-full rounded-lg border border-line bg-white px-3 text-sm outline-none focus:border-accent"
                />
                <button
                  type="button"
                  disabled={busy || !mediaDescInput.trim()}
                  onClick={() => applyDayMode('existing_media', { mediaDescription: mediaDescInput })}
                  className={`${PRIMARY_BTN} mt-2.5 w-full`}
                >
                  <RefreshCw size={15} className={busy ? 'animate-spin' : ''} />
                  Adapt caption only to match my content
                </button>
              </div>
            )}

            {/* Editable Caption Box */}
            <div className="mb-5">
              <div className="mb-1.5 flex items-center justify-between">
                <label htmlFor="day-caption" className="text-xs font-bold tracking-wider text-muted">
                  ON-BRAND CAPTION
                </label>
                <button
                  type="button"
                  onClick={() => handleCopyCaption(selectedPost.captionText)}
                  className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-accent-dark hover:underline"
                >
                  <Copy size={13} /> Copy caption
                </button>
              </div>
              <textarea
                id="day-caption"
                rows={4}
                value={selectedPost.captionText}
                onChange={(e) => onUpdatePost(selectedPost.id, { captionText: e.target.value })}
                className="w-full rounded-xl border border-line bg-canvas/50 p-3.5 text-sm leading-6 outline-none focus:border-accent"
              />
            </div>

            {/* Paired Picture Style Brief (shown when visual is NOT locked by uploaded media) */}
            {!selectedPost.visualLocked && selectedPost.visualBrief && (
              <div
                className="rounded-xl border border-line p-4"
                style={{ backgroundColor: selectedPost.visualBrief.accentBg || '#FAF5EE' }}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-accent-dark">
                    <Camera size={14} />
                    SUGGESTED PICTURE STYLE
                  </span>
                  <span className="rounded-full bg-white/85 px-2.5 py-0.5 text-xs font-semibold text-ink">
                    {selectedPost.visualBrief.styleName}
                  </span>
                </div>
                <p className="mt-2 text-sm leading-6 text-ink">
                  {selectedPost.visualBrief.shotDirection}
                </p>
                <div className="mt-3 grid gap-2 text-xs text-ink/80 sm:grid-cols-2">
                  <div className="rounded-lg bg-white/75 p-2.5">
                    <div className="font-semibold text-muted">Composition</div>
                    <div className="mt-0.5">{selectedPost.visualBrief.composition}</div>
                  </div>
                  <div className="rounded-lg bg-white/75 p-2.5">
                    <div className="font-semibold text-muted">Lighting</div>
                    <div className="mt-0.5">{selectedPost.visualBrief.lighting}</div>
                  </div>
                </div>
                {selectedPost.visualBrief.phoneTips?.length > 0 && (
                  <ul className="mt-3 list-disc space-y-1 pl-4 text-xs text-ink/80">
                    {selectedPost.visualBrief.phoneTips.map((tip) => (
                      <li key={tip}>{tip}</li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </aside>
        )}
      </div>

      {/* Brand Voice Summary + Before/After Comparison (Signature Voicebox finish) */}
      <section className="overflow-hidden rounded-2xl border border-line bg-white">
        <div className="flex flex-col gap-5 border-b border-line p-7 sm:flex-row sm:items-center sm:p-8">
          <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-soft-orange font-display text-3xl text-accent-dark">
            {initials}.
          </span>
          <div>
            <div className="mb-1.5 text-xs font-bold uppercase tracking-widest text-accent-dark">
              THE {(business.name || 'VOICEBOX').toUpperCase()} WAY
            </div>
            <h2 className="max-w-3xl font-display text-2xl leading-relaxed">
              {business.name || 'Your brand'} sounds {rules.join(', ') || 'human, clear, local'}.
              <br />
              <span className="text-muted">
                {voice.verbosity ? 'A little chatty' : 'Short sentences'}.{' '}
                {voice.emojiLevel === 0
                  ? 'No emojis'
                  : voice.emojiLevel === 1
                  ? 'One emoji at most'
                  : 'A playful sprinkle of emojis'}
                .{' '}
                {voice.useLocalFlavour
                  ? 'Local words where they feel natural.'
                  : 'A familiar welcome, wherever you are.'}
              </span>
            </h2>
          </div>
        </div>

        <div className="p-7 sm:p-8">
          <h3 className="mb-5 font-display text-2xl">
            Less machine. More {business.name || 'you'}.
          </h3>
          <div className="grid gap-5 md:grid-cols-2">
            <div className="rounded-xl bg-canvas p-5">
              <div className="mb-2.5 text-xs font-bold tracking-widest text-muted">
                BEFORE · THE GENERIC AI VERSION
              </div>
              <p className="text-sm leading-7 text-muted">
                Elevate your day and indulge in the ultimate experience with {business.name || 'our business'}!
                Discover our game-changing, best-in-town offerings crafted to perfection just for you! 🌟✨🔥
                #MustTry #SmallBusiness #BestInTown
              </p>
            </div>
            <div className="rounded-xl border border-sage-border bg-sage-light p-5">
              <div className="mb-2.5 text-xs font-bold tracking-widest text-sage-dark">
                AFTER · SOUNDS LIKE US
              </div>
              <p className="text-sm leading-7 text-ink">{sampleAfterCaption}</p>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap gap-2">
            {voice.guardrails.map((g) => (
              <span key={g} className="rounded-lg border border-line px-3 py-1.5 text-xs font-medium">
                ✓ {g}
              </span>
            ))}
            {neverSays.map((w) => (
              <span key={w} className="rounded-lg bg-canvas px-3 py-1.5 text-xs text-muted">
                Never “{w}”
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Bottom footer nav */}
      <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex min-h-11 cursor-pointer items-center gap-1.5 text-sm font-semibold text-accent-dark hover:underline"
        >
          <ArrowLeft size={16} /> Keep tuning voice &amp; visuals
        </button>
        <p className="text-sm text-muted">
          Works for any SME, in any city. Ready for your whole month.
        </p>
      </div>
    </div>
  );
}
