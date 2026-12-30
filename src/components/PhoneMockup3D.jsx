import { Camera, Check, Heart, MessageCircle, Send, Sparkles } from 'lucide-react';
import TiltCard from './TiltCard';

export default function PhoneMockup3D({
  initials,
  handle,
  locationName,
  tagline,
  heroItem,
  previewBrief,
  captionParts,
  likedPhrases,
  onSelectPhrase,
  guardrailCount,
}) {
  return (
    <div className="relative mx-auto max-w-[430px] pt-2">
      {/* Ambient 3D shadow pool under device */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-x-4 -bottom-6 h-16 rounded-full bg-[#1f1a17]/15 blur-2xl"
      />

      <TiltCard intensity={6} className="rounded-[40px]">
        {/* Sculpted metallic 3D phone frame */}
        <div className="relative rounded-[40px] border-[6px] border-[#26201c] bg-[#1a1512] p-2 shadow-[0_32px_70px_-20px_rgba(31,26,23,0.48),inset_0_1px_1px_rgba(255,255,255,0.22)]">
          {/* Dynamic island */}
          <div className="mx-auto mb-2 mt-1 flex h-6 w-28 items-center justify-center rounded-full bg-black">
            <span className="h-2 w-2 rounded-full bg-[#2b2520] ring-1 ring-white/10" />
          </div>

          {/* Inner phone screen */}
          <div className="overflow-hidden rounded-[30px] bg-white text-ink">
            {/* IG Profile Bar */}
            <div className="flex items-center gap-3 px-4 py-3.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-soft-orange font-display text-base font-medium text-accent-dark ring-2 ring-accent/25">
                {initials}.
              </span>
              <div className="min-w-0 flex-1">
                <div className="truncate text-sm font-semibold">{handle || 'yourbusiness'}</div>
                <div className="truncate text-[11px] text-muted">
                  {locationName} · {tagline || 'Your neighbourhood favourite'}
                </div>
              </div>
              <span className="rounded-full bg-sage-light px-2.5 py-0.5 text-[10px] font-semibold text-sage-dark">
                ✓ {guardrailCount} rules
              </span>
            </div>

            {/* Paired Visual Stage inside phone */}
            <div
              className="relative flex min-h-[215px] flex-col justify-between border-y border-line p-5"
              style={{
                background: `linear-gradient(145deg, ${previewBrief.accentBg || '#F6E8D8'} 0%, #fffaf4 100%)`,
              }}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1 text-[11px] font-semibold text-accent-dark shadow-sm">
                  <Camera size={12} />
                  {previewBrief.styleName}
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-ink/85 px-2.5 py-1 text-[10px] font-semibold text-white">
                  <Check size={10} /> Tallies with caption
                </span>
              </div>

              <div className="my-4">
                <div className="font-display text-2xl leading-snug text-ink">{heroItem}</div>
                <p className="mt-1.5 text-xs leading-5 text-ink/80">{previewBrief.shotDirection}</p>
              </div>

              <div className="flex flex-wrap gap-1.5 text-[11px] text-muted">
                <span className="rounded-md bg-white/85 px-2 py-0.5 shadow-xs">{previewBrief.lighting}</span>
              </div>
            </div>

            {/* IG action row */}
            <div className="flex items-center gap-4 px-5 pt-3.5 text-ink/80">
              <Heart size={19} />
              <MessageCircle size={19} />
              <Send size={18} />
              <span className="ml-auto text-[11px] font-medium text-muted">Live preview</span>
            </div>

            {/* Interactive Tap-a-Phrase Caption */}
            <div className="px-5 pb-5 pt-2.5">
              <div className="mb-1.5 text-xs font-semibold">{handle || 'yourbusiness'}</div>
              <div
                key={captionParts.join('')}
                className="caption-enter min-h-[95px] text-[15px] leading-7"
              >
                {captionParts.map((phrase, idx) => (
                  <span key={idx}>
                    <button
                      type="button"
                      onClick={() => onSelectPhrase(phrase, idx)}
                      aria-label={`Give feedback on: ${phrase}`}
                      className={`cursor-pointer rounded px-1 text-left transition hover:bg-soft-orange ${
                        likedPhrases.includes(phrase) ? 'bg-sage-light' : ''
                      }`}
                    >
                      {phrase}
                    </button>{' '}
                  </span>
                ))}
              </div>

              <div className="mt-3 flex items-center gap-1.5 border-t border-line pt-3 text-[11px] text-muted">
                <Sparkles size={13} className="text-accent-dark" />
                <span>Tap any sentence to teach Voicebox what sounds like you.</span>
              </div>
            </div>
          </div>
        </div>
      </TiltCard>
    </div>
  );
}
