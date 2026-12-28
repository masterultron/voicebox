import {
  ArrowLeft,
  ArrowRight,
  AudioLines,
  Camera,
  Check,
  MapPin,
  Sparkles,
} from 'lucide-react';
import { DEFAULT_GUARDRAILS, SHOOTING_CONSTRAINTS, VISUAL_STYLES } from '../data/presets';
import { generateCaptionParts, generateVisualBrief, splitList } from '../lib/brandBrain';

const PRIMARY_BTN =
  'inline-flex min-h-12 cursor-pointer items-center justify-center gap-2.5 rounded-xl bg-accent px-6 py-3 text-sm font-semibold text-white transition hover:bg-accent-dark';

function Segmented({ label, options, value, onChange }) {
  return (
    <fieldset className="mt-5">
      <legend className="mb-2.5 text-sm font-semibold">{label}</legend>
      <div className="flex gap-1 rounded-xl bg-canvas p-1">
        {options.map((opt, idx) => (
          <button
            key={opt}
            type="button"
            aria-pressed={value === idx}
            onClick={() => onChange(idx)}
            className={`min-h-11 flex-1 cursor-pointer rounded-lg px-2 text-sm transition ${
              value === idx
                ? 'bg-white font-semibold text-accent-dark shadow-sm'
                : 'text-muted hover:text-ink'
            }`}
          >
            {opt}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

export default function StepTune({
  business,
  learnings,
  locations,
  activeLocationName,
  setActiveLocationName,
  voice,
  setVoice,
  visual,
  setVisual,
  phraseOverrides,
  likedPhrases,
  onSelectPhrase,
  onBack,
  onNext,
}) {
  const activeLoc = locations.find((l) => l.name === activeLocationName) || locations[0];
  const neverSays = learnings[1]?.values || [];
  const rules = learnings[0]?.values || [];
  const heroItem = splitList(business.offerings)[0] || business.name || 'your hero offering';

  const captionParts = generateCaptionParts({
    business,
    voice: { ...voice, rules, neverSays },
    location: activeLoc,
    topic: heroItem,
    pillar: 'spotlight',
    entryMode: 'ai_suggested',
    phraseOverrides,
  });

  const previewBrief = generateVisualBrief({
    business,
    visual,
    topic: heroItem,
    pillar: 'spotlight',
    entryMode: 'ai_suggested',
  });

  const initials = (business.name || 'VB')
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toLowerCase() || '')
    .join('');

  function toggleStyle(styleId) {
    setVisual((prev) => {
      const exists = prev.preferredStyles.includes(styleId);
      if (exists && prev.preferredStyles.length <= 1) return prev;
      return {
        ...prev,
        preferredStyles: exists
          ? prev.preferredStyles.filter((id) => id !== styleId)
          : [...prev.preferredStyles, styleId],
      };
    });
  }

  function toggleConstraint(item) {
    setVisual((prev) => ({
      ...prev,
      constraints: prev.constraints.includes(item)
        ? prev.constraints.filter((c) => c !== item)
        : [...prev.constraints, item],
    }));
  }

  function toggleGuardrail(rule) {
    setVoice((prev) => ({
      ...prev,
      guardrails: prev.guardrails.includes(rule)
        ? prev.guardrails.filter((g) => g !== rule)
        : [...prev.guardrails, rule],
    }));
  }

  return (
    <div className="space-y-8">
      {/* Location tabs */}
      <div role="tablist" aria-label="Location" className="flex flex-wrap gap-2">
        {locations.map((loc) => (
          <button
            key={loc.name}
            type="button"
            role="tab"
            aria-selected={activeLoc?.name === loc.name}
            onClick={() => setActiveLocationName(loc.name)}
            className={`flex min-h-11 cursor-pointer items-center gap-2 rounded-full border px-5 text-sm transition ${
              activeLoc?.name === loc.name
                ? 'border-ink bg-ink text-white'
                : 'border-line bg-white text-ink hover:border-warm-line'
            }`}
          >
            <MapPin size={15} />
            {loc.name}
          </button>
        ))}
      </div>

      <div className="grid items-start gap-7 lg:grid-cols-[1.05fr_1fr]">
        {/* Left sticky Instagram preview */}
        <div className="lg:sticky lg:top-6">
          <section className="overflow-hidden rounded-2xl border border-line bg-white shadow-sm">
            <div className="flex items-center gap-3 p-5">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-soft-orange font-display text-lg text-accent-dark">
                {initials}.
              </span>
              <div className="flex-1">
                <div className="text-sm font-semibold">{business.handle || 'yourbusiness'}</div>
                <div className="text-xs text-muted">
                  {activeLoc?.name} · {business.tagline || 'Your neighbourhood favourite'}
                </div>
              </div>
              <span className="text-xs text-muted">•••</span>
            </div>

            {/* Paired picture style preview card */}
            <div
              className="flex min-h-[210px] flex-col justify-between border-y border-line p-6"
              style={{ backgroundColor: previewBrief.accentBg || '#F6E8D8' }}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-accent-dark">
                  <Camera size={13} />
                  Suggested style: {previewBrief.styleName}
                </span>
                <span className="rounded-full bg-white/75 px-2.5 py-1 text-[11px] font-medium text-muted">
                  Tallies with caption
                </span>
              </div>
              <div className="my-4">
                <div className="font-display text-2xl leading-snug text-ink">{heroItem}</div>
                <p className="mt-2 text-sm leading-6 text-ink/80">{previewBrief.shotDirection}</p>
              </div>
              <div className="flex flex-wrap gap-2 text-xs text-muted">
                <span className="rounded-md bg-white/75 px-2.5 py-1">{previewBrief.lighting}</span>
                <span className="rounded-md bg-white/75 px-2.5 py-1">{previewBrief.composition}</span>
              </div>
            </div>

            <div className="px-6 pb-6 pt-4">
              <div className="mb-3 text-sm font-semibold">{business.handle || 'yourbusiness'}</div>

              <div
                key={captionParts.join('')}
                className="caption-enter min-h-[110px] text-base leading-8"
              >
                {captionParts.map((phrase, idx) => (
                  <span key={idx}>
                    <button
                      type="button"
                      onClick={() => onSelectPhrase(phrase, idx)}
                      aria-label={`Give feedback on: ${phrase}`}
                      className={`cursor-pointer rounded px-0.5 text-left transition hover:bg-soft-orange ${
                        likedPhrases.includes(phrase) ? 'bg-sage-light' : ''
                      }`}
                    >
                      {phrase}
                    </button>{' '}
                  </span>
                ))}
              </div>

              <div className="mt-4 flex items-center gap-2 border-t border-line pt-4 text-xs text-muted">
                <Sparkles size={15} className="text-accent-dark" />
                <span>Tap any phrase. Teach us what feels like you.</span>
              </div>
            </div>
          </section>
        </div>

        {/* Right tuning column */}
        <div className="space-y-5">
          {/* Voice tuning */}
          <section className="rounded-2xl border border-line bg-white p-6 sm:p-7">
            <div className="mb-5 flex items-start justify-between gap-3">
              <div>
                <h2 className="font-display text-2xl">Find your sweet spot</h2>
                <p className="mt-1.5 text-sm text-muted">
                  A few small changes. See them come to life.
                </p>
              </div>
              <AudioLines size={22} className="text-accent-dark" />
            </div>

            <div className="rounded-lg bg-canvas px-3 py-2.5 text-xs text-muted">
              ↔ These settings shape your voice across all locations and the whole month.
            </div>

            <Segmented
              label="The energy"
              options={['Playful', 'Balanced', 'Calm']}
              value={voice.energy}
              onChange={(val) => setVoice((p) => ({ ...p, energy: val }))}
            />
            <Segmented
              label="A little or a lot?"
              options={['Short & sweet', 'A little chatty']}
              value={voice.verbosity}
              onChange={(val) => setVoice((p) => ({ ...p, verbosity: val }))}
            />
            <Segmented
              label="Room for an emoji?"
              options={['None', 'Some ☕', 'Lots ✨']}
              value={voice.emojiLevel}
              onChange={(val) => setVoice((p) => ({ ...p, emojiLevel: val }))}
            />

            <div className="mt-6 flex items-center justify-between gap-4 border-t border-line pt-6">
              <div>
                <h3 className="text-sm font-semibold">Add local flavour</h3>
                <p className="mt-1 text-sm text-muted">A familiar word from around the corner.</p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={voice.useLocalFlavour}
                aria-label="Add local flavour"
                onClick={() => setVoice((p) => ({ ...p, useLocalFlavour: !p.useLocalFlavour }))}
                className={`flex h-11 w-[52px] shrink-0 cursor-pointer items-center rounded-full p-1.5 transition ${
                  voice.useLocalFlavour ? 'bg-accent' : 'bg-warm-line'
                }`}
              >
                <span
                  className={`h-7 w-7 rounded-full bg-white shadow-sm transition-transform ${
                    voice.useLocalFlavour ? 'translate-x-3' : ''
                  }`}
                />
              </button>
            </div>
          </section>

          {/* Visual Identity Profile */}
          <section className="rounded-2xl border border-line bg-white p-6 sm:p-7">
            <div className="mb-4 flex items-start justify-between gap-3">
              <div>
                <h2 className="font-display text-2xl">Picture styles that fit you</h2>
                <p className="mt-1 text-sm text-muted">
                  Pick the visual styles your business can realistically shoot. Each calendar post pairs its caption with one of these.
                </p>
              </div>
              <Camera size={21} className="shrink-0 text-accent-dark" />
            </div>

            <div className="grid gap-2.5 sm:grid-cols-2">
              {VISUAL_STYLES.map((style) => {
                const selected = visual.preferredStyles.includes(style.id);
                return (
                  <button
                    key={style.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => toggleStyle(style.id)}
                    className={`cursor-pointer rounded-xl border p-3.5 text-left transition ${
                      selected
                        ? 'border-accent bg-soft-orange/50'
                        : 'border-line bg-canvas/40 hover:border-warm-line'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-ink">{style.name}</span>
                      {selected && <Check size={15} className="text-accent-dark" />}
                    </div>
                    <p className="mt-1 text-xs leading-5 text-muted">{style.shortDesc}</p>
                  </button>
                );
              })}
            </div>

            <div className="mt-5 border-t border-line pt-4">
              <div className="mb-2.5 text-xs font-semibold tracking-wider text-muted">
                SHOOTING REALITY
              </div>
              <div className="flex flex-wrap gap-2">
                {SHOOTING_CONSTRAINTS.map((item) => {
                  const active = visual.constraints.includes(item);
                  return (
                    <button
                      key={item}
                      type="button"
                      onClick={() => toggleConstraint(item)}
                      className={`min-h-9 cursor-pointer rounded-lg border px-3 text-xs font-medium transition ${
                        active
                          ? 'border-sage-border bg-sage-light text-sage-dark'
                          : 'border-line bg-white text-muted hover:text-ink'
                      }`}
                    >
                      {active ? '✓ ' : '+ '}
                      {item}
                    </button>
                  );
                })}
              </div>
            </div>
          </section>

          {/* Guardrails */}
          <section className="rounded-2xl border border-line bg-white p-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-semibold">A few things we always keep in mind</h2>
              <span className="rounded-full bg-sage-light px-3 py-1 text-xs font-medium text-sage-dark">
                {voice.guardrails.length} guardrails checked ✓
              </span>
            </div>
            <div className="flex flex-wrap gap-2">
              {DEFAULT_GUARDRAILS.map((rule) => {
                const checked = voice.guardrails.includes(rule);
                return (
                  <button
                    key={rule}
                    type="button"
                    aria-pressed={checked}
                    onClick={() => toggleGuardrail(rule)}
                    className={`min-h-10 cursor-pointer rounded-lg border px-3 text-sm transition ${
                      checked
                        ? 'border-sage-border bg-sage-light text-sage-dark'
                        : 'border-line text-muted hover:text-ink'
                    }`}
                  >
                    {checked ? '✓ ' : '+ '}
                    {rule}
                  </button>
                );
              })}
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span className="mr-1 text-xs font-semibold text-muted">NEVER SAYS</span>
              {neverSays.map((word) => (
                <span
                  key={word}
                  className="rounded-lg bg-canvas px-3 py-1.5 text-sm line-through decoration-warm-line"
                >
                  {word}
                </span>
              ))}
            </div>
          </section>
        </div>
      </div>

      {/* Bottom navigation */}
      <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex min-h-11 cursor-pointer items-center gap-1.5 text-sm text-muted hover:text-ink"
        >
          <ArrowLeft size={16} /> Back to what we learned
        </button>
        <button type="button" onClick={onNext} className={PRIMARY_BTN}>
          Build our monthly plan
          <ArrowRight size={17} />
        </button>
      </div>
    </div>
  );
}
