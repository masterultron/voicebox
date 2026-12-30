import { useRef, useState } from 'react';
import {
  ArrowRight,
  Check,
  ChevronDown,
  FileText,
  Globe,
  Instagram,
  MapPin,
  Plus,
  Sparkles,
  Store,
  Upload,
  X,
} from 'lucide-react';
import { DEMO_PRESETS, VERTICALS } from '../data/presets';
import { extractPdfTextLocally } from '../lib/brandBrain';
import TiltCard from './TiltCard';

const PRIMARY_BTN =
  'btn-3d inline-flex min-h-12 cursor-pointer items-center justify-center gap-2.5 rounded-xl px-6 py-3 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50';

export default function StepTeach({
  business,
  setBusiness,
  learnings,
  setLearnings,
  learned,
  learningStage,
  onStartLearn,
  locations,
  setLocations,
  onLoadPreset,
  onEditLearning,
  onNext,
  showToast,
}) {
  const fileInputRef = useRef(null);
  const [dragging, setDragging] = useState(false);
  const [openLoc, setOpenLoc] = useState(null);
  const [addingLoc, setAddingLoc] = useState(false);
  const [newLocName, setNewLocName] = useState('');

  const canLearn = Boolean(
    business.name.trim() ||
      business.offerings.trim() ||
      business.pdfName ||
      business.handle.trim() ||
      business.website.trim()
  );

  async function handlePdfFile(file) {
    if (!file) return;
    if (file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')) {
      const extracted = await extractPdfTextLocally(file);
      setBusiness((prev) => ({
        ...prev,
        pdfName: file.name,
        pdfExtractedText: extracted,
      }));
      showToast(
        extracted
          ? `Read ${file.name} locally — ready to teach your Brand Brain.`
          : `Added ${file.name} locally.`
      );
    } else {
      showToast('Please choose a PDF file for your brand guidelines.');
    }
  }

  function handleAddLocation(e) {
    e.preventDefault();
    const trimmed = newLocName.trim();
    if (!trimmed) return;
    if (locations.some((l) => l.name.toLowerCase() === trimmed.toLowerCase())) {
      showToast(`${trimmed} is already in your locations.`);
      return;
    }
    setLocations((prev) => [...prev, { name: trimmed, language: 'English', words: '', care: '' }]);
    setOpenLoc(trimmed);
    setNewLocName('');
    setAddingLoc(false);
  }

  function removeLocation(name) {
    if (locations.length <= 1) {
      showToast('Keep at least one location.');
      return;
    }
    setLocations((prev) => prev.filter((l) => l.name !== name));
    if (openLoc === name) setOpenLoc(null);
  }

  return (
    <div className="space-y-8">
      {/* Demo SME presets bar */}
      <section className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-white/80 px-5 py-4">
        <div className="flex items-center gap-2 text-sm text-muted">
          <Sparkles size={16} className="text-accent-dark" />
          <span>Try an instant SME demo or fill in your own business below:</span>
        </div>
        <div className="flex flex-wrap gap-2">
          {Object.entries(DEMO_PRESETS).map(([key, preset]) => (
            <button
              key={key}
              type="button"
              onClick={() => onLoadPreset(key)}
              className="cursor-pointer rounded-full border border-warm-line bg-soft-orange/60 px-3.5 py-1.5 text-xs font-semibold text-accent-dark transition hover:bg-soft-orange"
            >
              {preset.name} ↗
            </button>
          ))}
        </div>
      </section>

      {/* Business Brain Core Intake */}
      <section aria-label="Business profile" className="card-3d rounded-2xl p-6 sm:p-7">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-soft-orange text-accent-dark">
              <Store size={21} />
            </span>
            <div>
              <h2 className="text-lg font-semibold">Tell us about your business first</h2>
              <p className="text-sm text-muted">
                This becomes your Brand Brain — every caption, calendar idea, and shot brief starts here.
              </p>
            </div>
          </div>
          <span
            className={`rounded-full px-3 py-1 text-xs font-medium ${
              business.name.trim() && business.offerings.trim()
                ? 'bg-sage-light text-sage-dark'
                : 'bg-canvas text-muted'
            }`}
          >
            {business.name.trim() && business.offerings.trim() ? '✓ Core ready' : 'Step 1 of 2'}
          </span>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          <div>
            <label htmlFor="biz-name" className="mb-1.5 block text-xs font-semibold text-muted">
              Business name
            </label>
            <input
              id="biz-name"
              type="text"
              placeholder="e.g. Glow Studio, Corner Cup, Khayyr Studio"
              value={business.name}
              onChange={(e) => setBusiness((p) => ({ ...p, name: e.target.value }))}
              className="h-12 w-full rounded-lg border border-line bg-canvas/40 px-3.5 text-sm outline-none focus:border-accent"
            />
          </div>

          <div>
            <label htmlFor="biz-vertical" className="mb-1.5 block text-xs font-semibold text-muted">
              Business type / industry
            </label>
            <select
              id="biz-vertical"
              value={business.vertical}
              onChange={(e) => setBusiness((p) => ({ ...p, vertical: e.target.value }))}
              className="h-12 w-full rounded-lg border border-line bg-canvas/40 px-3.5 text-sm outline-none focus:border-accent"
            >
              {VERTICALS.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.label}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <label htmlFor="biz-offerings" className="mb-1.5 block text-xs font-semibold text-muted">
              What you sell (top products or services, separated by commas)
            </label>
            <input
              id="biz-offerings"
              type="text"
              placeholder="e.g. Spiced date latte, pistachio buns, house espresso — or 30-min hydra facial, bridal prep"
              value={business.offerings}
              onChange={(e) => setBusiness((p) => ({ ...p, offerings: e.target.value }))}
              className="h-12 w-full rounded-lg border border-line bg-canvas/40 px-3.5 text-sm outline-none focus:border-accent"
            />
          </div>

          <div>
            <label htmlFor="biz-audience" className="mb-1.5 block text-xs font-semibold text-muted">
              Who you serve (target customers)
            </label>
            <input
              id="biz-audience"
              type="text"
              placeholder="e.g. Busy professionals, neighbourhood regulars, brides"
              value={business.targetAudience}
              onChange={(e) => setBusiness((p) => ({ ...p, targetAudience: e.target.value }))}
              className="h-12 w-full rounded-lg border border-line bg-canvas/40 px-3.5 text-sm outline-none focus:border-accent"
            />
          </div>

          <div>
            <label htmlFor="biz-cta" className="mb-1.5 block text-xs font-semibold text-muted">
              Main customer action (CTA)
            </label>
            <input
              id="biz-cta"
              type="text"
              placeholder="e.g. Pop in for a cup, DM to order, Book via link in bio"
              value={business.primaryCta}
              onChange={(e) => setBusiness((p) => ({ ...p, primaryCta: e.target.value }))}
              className="h-12 w-full rounded-lg border border-line bg-canvas/40 px-3.5 text-sm outline-none focus:border-accent"
            />
          </div>

          <div className="md:col-span-2">
            <label htmlFor="biz-priorities" className="mb-1.5 block text-xs font-semibold text-muted">
              This month&apos;s focus (launches, slow days to boost, seasonal promos)
            </label>
            <input
              id="biz-priorities"
              type="text"
              placeholder="e.g. Launch summer iced menu, fill Tuesday afternoon slots, promote weekend bundle"
              value={business.monthlyPriorities}
              onChange={(e) => setBusiness((p) => ({ ...p, monthlyPriorities: e.target.value }))}
              className="h-12 w-full rounded-lg border border-line bg-canvas/40 px-3.5 text-sm outline-none focus:border-accent"
            />
          </div>
        </div>
      </section>

      {/* Brand Sources 3-card row (exact Voicebox visual language) */}
      <section aria-label="Brand sources">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-base font-semibold">Start with the good stuff</h2>
          <span className="text-xs text-muted">Optional extras that sharpen your voice</span>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          {/* Card 1: Brand guidelines PDF */}
          <TiltCard intensity={6} className="rounded-2xl">
          <div className="card-3d h-full rounded-2xl p-6">
            <div className="mb-5 flex items-start justify-between">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-soft-orange text-accent-dark">
                <FileText size={20} />
              </span>
              <span
                className={`rounded-full px-2.5 py-1 text-xs ${
                  business.pdfName ? 'bg-sage-light text-sage-dark' : 'bg-canvas text-muted'
                }`}
              >
                {business.pdfName ? '✓ Added' : 'Not added'}
              </span>
            </div>
            <h3 className="text-lg font-semibold">Brand guidelines</h3>
            <p className="mb-5 mt-1.5 text-sm text-muted">The things that make you, you.</p>
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,application/pdf"
              className="hidden"
              onChange={(e) => handlePdfFile(e.target.files?.[0])}
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              onDragOver={(e) => {
                e.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragging(false);
                handlePdfFile(e.dataTransfer.files?.[0]);
              }}
              className={`flex min-h-[104px] w-full cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-dashed px-3 text-center text-sm transition ${
                dragging ? 'border-accent bg-soft-orange' : 'border-warm-line bg-canvas/60 hover:bg-canvas'
              }`}
            >
              {business.pdfName ? <Check size={19} className="text-sage-dark" /> : <Upload size={19} className="text-muted" />}
              <span className="max-w-full break-words">
                {business.pdfName || (
                  <>
                    <span className="font-semibold text-accent-dark">Click to upload</span> or drag &amp; drop
                  </>
                )}
              </span>
              {!business.pdfName && <span className="text-xs text-muted">PDF · parsed locally</span>}
            </button>
          </div>
          </TiltCard>

          {/* Card 2: Social media & real captions */}
          <TiltCard intensity={6} className="rounded-2xl">
          <div className="card-3d h-full rounded-2xl p-6">
            <div className="mb-5 flex items-start justify-between">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-soft-orange text-accent-dark">
                <Instagram size={20} />
              </span>
              <span
                className={`rounded-full px-2.5 py-1 text-xs ${
                  business.handle || business.sampleCaptions ? 'bg-sage-light text-sage-dark' : 'bg-canvas text-muted'
                }`}
              >
                {business.handle || business.sampleCaptions ? '✓ Added' : 'Not added'}
              </span>
            </div>
            <h3 className="text-lg font-semibold">Social media</h3>
            <p className="mb-4 mt-1.5 text-sm text-muted">How you already show up online.</p>
            <label htmlFor="social-handle" className="mb-1.5 block text-xs font-medium text-muted">
              Instagram handle
            </label>
            <div className="flex h-11 items-center gap-2 rounded-lg border border-line bg-canvas/40 px-3">
              <span className="text-muted">@</span>
              <input
                id="social-handle"
                className="min-w-0 flex-1 bg-transparent text-sm outline-none"
                placeholder="yourbusiness"
                value={business.handle}
                onChange={(e) => setBusiness((p) => ({ ...p, handle: e.target.value.replace(/^@/, '') }))}
              />
            </div>
            <label htmlFor="sample-captions" className="mb-1.5 mt-3 block text-xs font-medium text-muted">
              Paste 1–2 real captions you liked
            </label>
            <textarea
              id="sample-captions"
              rows={2}
              placeholder="Paste a real post so we learn your rhythm..."
              value={business.sampleCaptions}
              onChange={(e) => setBusiness((p) => ({ ...p, sampleCaptions: e.target.value }))}
              className="w-full resize-none rounded-lg border border-line bg-canvas/40 p-2.5 text-xs outline-none focus:border-accent"
            />
          </div>
          </TiltCard>

          {/* Card 3: Website & tagline */}
          <TiltCard intensity={6} className="rounded-2xl">
          <div className="card-3d h-full rounded-2xl p-6">
            <div className="mb-5 flex items-start justify-between">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-soft-orange text-accent-dark">
                <Globe size={20} />
              </span>
              <span
                className={`rounded-full px-2.5 py-1 text-xs ${
                  business.website || business.tagline ? 'bg-sage-light text-sage-dark' : 'bg-canvas text-muted'
                }`}
              >
                {business.website || business.tagline ? '✓ Added' : 'Not added'}
              </span>
            </div>
            <h3 className="text-lg font-semibold">Website</h3>
            <p className="mb-4 mt-1.5 text-sm text-muted">Your story, straight from the source.</p>
            <label htmlFor="website-url" className="mb-1.5 block text-xs font-medium text-muted">
              Website URL
            </label>
            <div className="flex h-11 items-center gap-2 rounded-lg border border-line bg-canvas/40 px-3">
              <span className="text-muted">↗</span>
              <input
                id="website-url"
                className="min-w-0 flex-1 bg-transparent text-sm outline-none"
                placeholder="yourbusiness.com"
                value={business.website}
                onChange={(e) => setBusiness((p) => ({ ...p, website: e.target.value }))}
              />
            </div>
            <label htmlFor="biz-tagline" className="mb-1.5 mt-3 block text-xs font-medium text-muted">
              Short tagline or bio line
            </label>
            <input
              id="biz-tagline"
              type="text"
              placeholder="e.g. Calm skin, zero rush"
              value={business.tagline}
              onChange={(e) => setBusiness((p) => ({ ...p, tagline: e.target.value }))}
              className="h-11 w-full rounded-lg border border-line bg-canvas/40 px-3 text-xs outline-none focus:border-accent"
            />
          </div>
          </TiltCard>
        </div>
      </section>

      {/* Learn our brand CTA */}
      <div className="flex flex-col items-center gap-3 border-b border-line pb-8">
        <button
          type="button"
          disabled={!canLearn || learningStage >= 0}
          onClick={onStartLearn}
          className={PRIMARY_BTN}
        >
          {learningStage >= 0 ? (
            <>
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
              {
                [
                  'Reading your business details...',
                  'Studying your everyday voice...',
                  'Building your Brand Brain...',
                ][learningStage]
              }
            </>
          ) : (
            <>
              {learned ? 'Refresh Brand Brain' : 'Learn our brand'}
              <ArrowRight size={17} />
            </>
          )}
        </button>
        <p className="text-xs text-muted">A few familiar things. A voice that feels like home.</p>
      </div>

      {/* What we learned */}
      {learned && (
        <section className="card-3d rounded-2xl p-6 sm:p-8">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-sage-dark">
                <Check size={15} />
                BRAND BRAIN READY
              </div>
              <h2 className="font-display text-2xl">What we learned about {business.name || 'your brand'}</h2>
            </div>
            <span className="text-sm text-muted">Tap any pill to edit. Nothing is set in stone.</span>
          </div>

          <div className="grid gap-x-10 gap-y-6 md:grid-cols-2">
            {learnings.map((group, gIdx) => (
              <div key={group.title}>
                <div className="mb-3 flex items-center gap-3">
                  <h3 className="text-xs font-bold tracking-widest text-ink">{group.title}</h3>
                  <span className="text-xs text-muted">{group.source}</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {group.values.map((val, vIdx) => (
                    <span
                      key={`${vIdx}-${val}`}
                      className="inline-flex items-center rounded-lg border border-line bg-canvas text-sm"
                    >
                      <button
                        type="button"
                        onClick={() => onEditLearning({ group: gIdx, index: vIdx, value: val })}
                        className="min-h-10 cursor-pointer px-3 text-left hover:text-accent-dark"
                      >
                        {val}
                      </button>
                      <button
                        type="button"
                        aria-label={`Remove ${val}`}
                        onClick={() =>
                          setLearnings((prev) =>
                            prev.map((grp, idx) =>
                              idx === gIdx
                                ? { ...grp, values: grp.values.filter((_, i) => i !== vIdx) }
                                : grp
                            )
                          )
                        }
                        className="min-h-10 min-w-8 cursor-pointer pr-2 text-muted hover:text-ink"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                  <button
                    type="button"
                    onClick={() => onEditLearning({ group: gIdx, index: -1, value: '' })}
                    className="min-h-10 cursor-pointer rounded-lg border border-dashed border-warm-line px-3 text-sm text-accent-dark hover:bg-soft-orange/50"
                  >
                    + add
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Locations */}
      <section className="card-3d rounded-2xl p-6 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-canvas text-accent-dark">
              <MapPin size={20} />
            </span>
            <div>
              <h2 className="font-semibold">One brand. A few different neighbourhoods.</h2>
              <p className="mt-0.5 text-sm text-muted">
                Add your locations. We&apos;ll keep the voice, and find the local flavour.
              </p>
            </div>
          </div>
          <span className="text-xs font-medium tracking-wider text-muted">YOUR LOCATIONS</span>
        </div>

        <div className="mt-5 flex flex-wrap gap-2">
          {locations.map((loc) => (
            <button
              key={loc.name}
              type="button"
              onClick={() => setOpenLoc(openLoc === loc.name ? null : loc.name)}
              aria-expanded={openLoc === loc.name}
              className={`flex min-h-11 cursor-pointer items-center gap-2 rounded-full border px-4 text-sm transition ${
                openLoc === loc.name
                  ? 'border-accent bg-soft-orange text-accent-dark'
                  : 'border-line bg-white hover:border-warm-line'
              }`}
            >
              <MapPin size={14} />
              <span>{loc.name}</span>
              <ChevronDown
                size={14}
                className={`text-muted transition-transform ${openLoc === loc.name ? 'rotate-180' : ''}`}
              />
            </button>
          ))}
          <button
            type="button"
            onClick={() => setAddingLoc(!addingLoc)}
            className="flex min-h-11 cursor-pointer items-center gap-1 px-3 text-sm font-medium text-accent-dark hover:underline"
          >
            <Plus size={15} /> Add location
          </button>
        </div>

        {addingLoc && (
          <form onSubmit={handleAddLocation} className="mt-4 flex gap-2">
            <input
              autoFocus
              aria-label="New location name"
              placeholder="Your city or neighbourhood"
              value={newLocName}
              onChange={(e) => setNewLocName(e.target.value)}
              className="min-w-0 flex-1 rounded-lg border border-line bg-canvas/40 px-3.5 py-2.5 text-sm outline-none focus:border-accent"
            />
            <button type="submit" className={PRIMARY_BTN}>
              Add
            </button>
          </form>
        )}

        {locations
          .filter((l) => l.name === openLoc)
          .map((loc) => (
            <div key={loc.name} className="mt-5 rounded-xl bg-canvas p-5">
              <div className="mb-3 flex items-center justify-between">
                <span className="text-xs font-bold tracking-wider text-accent-dark">
                  {loc.name.toUpperCase()} LOCAL FLAVOUR
                </span>
                {locations.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeLocation(loc.name)}
                    className="inline-flex cursor-pointer items-center gap-1 text-xs text-muted hover:text-ink"
                  >
                    <X size={13} /> Remove location
                  </button>
                )}
              </div>
              <div className="grid gap-4 md:grid-cols-3">
                {[
                  { key: 'language', label: 'Languages' },
                  { key: 'words', label: 'Local words (comma-separated)' },
                  { key: 'care', label: 'Occasions & customs to handle with care' },
                ].map((field) => (
                  <label key={field.key} className="text-sm font-medium">
                    {field.label}
                    <textarea
                      rows={2}
                      value={loc[field.key]}
                      onChange={(e) =>
                        setLocations((prev) =>
                          prev.map((item) =>
                            item.name === loc.name ? { ...item, [field.key]: e.target.value } : item
                          )
                        )
                      }
                      className="mt-2 w-full resize-y rounded-lg border border-line bg-white p-3 text-sm font-normal outline-none focus:border-accent"
                    />
                  </label>
                ))}
              </div>
            </div>
          ))}
      </section>

      {/* Bottom next step */}
      <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
        <p className="flex items-center gap-2 text-sm text-muted">
          <Globe size={16} />
          Works for any small business, in any city.
        </p>
        <button type="button" disabled={!learned || !locations.length} onClick={onNext} className={PRIMARY_BTN}>
          Tune voice &amp; visuals
          <ArrowRight size={17} />
        </button>
      </div>
    </div>
  );
}
