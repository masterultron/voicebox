import { useEffect, useState } from 'react';
import Header from './components/Header';
import VoiceboxStage3D from './components/VoiceboxStage3D';
import StepTeach from './components/StepTeach';
import StepTune from './components/StepTune';
import StepMonthlyPlan from './components/StepMonthlyPlan';
import { DEFAULT_GUARDRAILS, DEMO_PRESETS } from './data/presets';
import { buildBrandLearnings, generateMonthlyCalendar } from './lib/brandBrain';

const STORAGE_KEY = 'voicebox_sme_state_v1';

const INITIAL_BUSINESS = {
  name: '',
  handle: '',
  website: '',
  vertical: 'cafe',
  tagline: '',
  offerings: '',
  targetAudience: '',
  primaryCta: '',
  monthlyPriorities: '',
  sampleCaptions: '',
  pdfName: '',
  pdfExtractedText: '',
};

const INITIAL_LOCATIONS = [
  {
    name: 'Dubai',
    language: 'English + Arabic',
    words: 'yalla',
    care: 'Be thoughtful around Ramadan and local traditions.',
  },
  {
    name: 'London',
    language: 'British English',
    words: 'cheers, proper',
    care: 'Keep local references natural, never stereotyped.',
  },
];

const INITIAL_VOICE = {
  energy: 0,
  verbosity: 0,
  emojiLevel: 1,
  useLocalFlavour: true,
  guardrails: [...DEFAULT_GUARDRAILS],
};

const INITIAL_VISUAL = {
  preferredStyles: ['warm-editorial', 'bts-raw', 'clean-product'],
  brandColors: ['#D9622B', '#FAF5EE', '#1F1A17'],
  constraints: ['Phone camera only', 'Quick 2-minute setups'],
};

function loadSavedState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export default function App() {
  const saved = loadSavedState();

  const [step, setStep] = useState(saved?.step || 1);
  const [business, setBusiness] = useState(saved?.business || INITIAL_BUSINESS);
  const [locations, setLocations] = useState(saved?.locations || INITIAL_LOCATIONS);
  const [activeLocationName, setActiveLocationName] = useState(
    saved?.activeLocationName || (saved?.locations?.[0]?.name ?? 'Dubai')
  );
  const [learned, setLearned] = useState(Boolean(saved?.learned));
  const [learningStage, setLearningStage] = useState(-1);
  const [learnings, setLearnings] = useState(saved?.learnings || []);
  const [voice, setVoice] = useState(saved?.voice || INITIAL_VOICE);
  const [visual, setVisual] = useState(saved?.visual || INITIAL_VISUAL);
  const [phraseOverrides, setPhraseOverrides] = useState(saved?.phraseOverrides || {});
  const [likedPhrases, setLikedPhrases] = useState(saved?.likedPhrases || []);

  const [postsPerWeek, setPostsPerWeek] = useState(saved?.postsPerWeek || 3);
  const [monthOffset, setMonthOffset] = useState(saved?.monthOffset || 0);
  const [calendar, setCalendar] = useState(saved?.calendar || null);

  const [feedbackModal, setFeedbackModal] = useState(null); // { phrase, idx }
  const [editLearningModal, setEditLearningModal] = useState(null); // { group, index, value }
  const [toast, setToast] = useState('');

  // Persist to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          step,
          business,
          locations,
          activeLocationName,
          learned,
          learnings,
          voice,
          visual,
          phraseOverrides,
          likedPhrases,
          postsPerWeek,
          monthOffset,
          calendar,
        })
      );
    } catch {
      // Ignore storage quota errors if large photos are uploaded
    }
  }, [
    step,
    business,
    locations,
    activeLocationName,
    learned,
    learnings,
    voice,
    visual,
    phraseOverrides,
    likedPhrases,
    postsPerWeek,
    monthOffset,
    calendar,
  ]);

  // 3-step learning loader
  useEffect(() => {
    if (learningStage < 0) return;
    const timer = setTimeout(() => {
      if (learningStage === 2) {
        setLearningStage(-1);
        setLearnings(buildBrandLearnings(business));
        setLearned(true);
        setToast(`Brand Brain ready for ${business.name || 'your business'}.`);
      } else {
        setLearningStage((s) => s + 1);
      }
    }, 550);
    return () => clearTimeout(timer);
  }, [learningStage, business]);

  // Toast auto-dismiss
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(''), 3400);
    return () => clearTimeout(timer);
  }, [toast]);

  function navigate(targetStep) {
    if (targetStep === 3 && !calendar) {
      rebuildCalendar(postsPerWeek, monthOffset);
    }
    setStep(targetStep);
    setFeedbackModal(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function rebuildCalendar(cadence = postsPerWeek, offset = monthOffset) {
    const next = generateMonthlyCalendar({
      business,
      voice: {
        ...voice,
        rules: learnings[0]?.values || [],
        neverSays: learnings[1]?.values || [],
      },
      visual,
      locations,
      monthOffset: offset,
      postsPerWeek: cadence,
    });
    setCalendar(next);
  }

  function handleLoadPreset(presetKey) {
    const p = DEMO_PRESETS[presetKey];
    if (!p) return;
    const nextBiz = {
      name: p.name,
      handle: p.handle,
      website: p.website,
      vertical: p.vertical,
      tagline: p.tagline,
      offerings: p.offerings,
      targetAudience: p.targetAudience,
      primaryCta: p.primaryCta,
      monthlyPriorities: p.monthlyPriorities,
      sampleCaptions: p.sampleCaptions,
      pdfName: p.pdfName,
      pdfExtractedText: '',
    };
    setBusiness(nextBiz);
    setLocations(p.locations);
    setActiveLocationName(p.locations[0]?.name || 'Dubai');
    setVisual({
      preferredStyles: p.preferredStyles,
      brandColors: p.brandColors,
      constraints: p.constraints,
    });
    setLearnings(buildBrandLearnings(nextBiz));
    setLearned(true);
    setCalendar(null);
    setToast(`Loaded ${p.name} — Brand Brain ready.`);
  }

  function handleSaveLearning(e) {
    e.preventDefault();
    if (!editLearningModal) return;
    const val = editLearningModal.value.trim();
    if (val) {
      setLearnings((prev) =>
        prev.map((grp, gIdx) =>
          gIdx === editLearningModal.group
            ? {
                ...grp,
                values:
                  editLearningModal.index < 0
                    ? [...grp.values, val]
                    : grp.values.map((v, i) => (i === editLearningModal.index ? val : v)),
              }
            : grp
        )
      );
    }
    setEditLearningModal(null);
  }

  function handleUpdatePost(postId, patch) {
    setCalendar((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        posts: prev.posts.map((p) => (p.id === postId ? { ...p, ...patch } : p)),
      };
    });
  }

  function handleResetDemo() {
    localStorage.removeItem(STORAGE_KEY);
    setStep(1);
    setBusiness(INITIAL_BUSINESS);
    setLocations(INITIAL_LOCATIONS);
    setActiveLocationName('Dubai');
    setLearned(false);
    setLearnings([]);
    setVoice(INITIAL_VOICE);
    setVisual(INITIAL_VISUAL);
    setPhraseOverrides({});
    setLikedPhrases([]);
    setCalendar(null);
    setToast('Cleared saved workspace.');
  }

  return (
    <div className="min-h-screen bg-canvas text-ink">
      <Header step={step} learned={learned} onNavigate={navigate} />

      <main className="mx-auto max-w-[1200px] px-5 pb-16 pt-8 sm:px-6 lg:px-10 lg:pt-10">
        {/* Live Interactive 3D Three.js Brand Brain Stage */}
        <VoiceboxStage3D
          step={step}
          businessName={business.name}
          energy={voice.energy}
          learned={learned}
          locationsCount={locations.length}
          stylesCount={visual.preferredStyles.length}
          postsCount={calendar?.posts?.length || postsPerWeek * 4}
        />

        {/* Step Heading */}
        <div className="mb-9 flex items-end justify-between gap-4">
          <div>
            <div className="mb-2.5 text-xs font-bold uppercase tracking-[0.18em] text-accent-dark">
              YOUR BRAND. YOUR WORDS. YOUR MONTH.
            </div>
            <h1 className="font-display text-4xl leading-tight tracking-[-1.2px] sm:text-[46px]">
              {step === 1
                ? 'Give us what you already have'
                : step === 2
                ? 'A little tuning. A lot more you.'
                : `${business.name || 'Your'} monthly marketing plan`}
            </h1>
            <p className="mt-2.5 max-w-2xl text-[15px] leading-7 text-muted">
              {step === 1
                ? 'Teach Voicebox your business first — everything from captions to monthly calendars and picture styles flows from here.'
                : step === 2
                ? 'Shape your brand voice and picture styles together so every caption and photo feel like they came from you.'
                : 'A full month of paired captions and picture styles — override any single day with your own idea or already-taken photo.'}
            </p>
          </div>

          <span className="hidden whitespace-nowrap pb-1 text-sm text-muted sm:block">
            0{step} <span className="mx-2 text-line">/</span> 03
          </span>
        </div>

        {step === 1 && (
          <StepTeach
            business={business}
            setBusiness={setBusiness}
            learnings={learnings}
            setLearnings={setLearnings}
            learned={learned}
            learningStage={learningStage}
            onStartLearn={() => setLearningStage(0)}
            locations={locations}
            setLocations={setLocations}
            onLoadPreset={handleLoadPreset}
            onEditLearning={setEditLearningModal}
            onNext={() => navigate(2)}
            showToast={setToast}
          />
        )}

        {step === 2 && (
          <StepTune
            business={business}
            learnings={learnings}
            locations={locations}
            activeLocationName={activeLocationName}
            setActiveLocationName={setActiveLocationName}
            voice={voice}
            setVoice={setVoice}
            visual={visual}
            setVisual={setVisual}
            phraseOverrides={phraseOverrides}
            likedPhrases={likedPhrases}
            onSelectPhrase={(phrase, idx) => setFeedbackModal({ phrase, idx })}
            onBack={() => navigate(1)}
            onNext={() => {
              rebuildCalendar(postsPerWeek, monthOffset);
              navigate(3);
            }}
          />
        )}

        {step === 3 && calendar && (
          <StepMonthlyPlan
            business={business}
            learnings={learnings}
            locations={locations}
            voice={voice}
            visual={visual}
            calendar={calendar}
            postsPerWeek={postsPerWeek}
            onChangeCadence={(nextCadence) => {
              setPostsPerWeek(nextCadence);
              rebuildCalendar(nextCadence, monthOffset);
              setToast(`Rebuilt monthly plan for ${nextCadence}×/week.`);
            }}
            onChangeMonth={(delta) => {
              const nextOffset = monthOffset + delta;
              setMonthOffset(nextOffset);
              rebuildCalendar(postsPerWeek, nextOffset);
            }}
            onUpdatePost={handleUpdatePost}
            onBack={() => navigate(2)}
            showToast={setToast}
          />
        )}

        <footer className="mt-14 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5 text-xs text-muted">
          <span>Voicebox · AI Marketing Director for small businesses.</span>
          <div className="flex items-center gap-4">
            <span>Free-tier ready · Saved locally in your browser</span>
            <button
              type="button"
              onClick={handleResetDemo}
              className="cursor-pointer underline hover:text-ink"
            >
              Reset workspace
            </button>
          </div>
        </footer>
      </main>

      {/* Phrase Feedback Modal */}
      {feedbackModal && (
        <div
          className="fixed inset-0 z-30 flex items-center justify-center bg-ink/25 p-5"
          onClick={() => setFeedbackModal(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Teach your voice"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm rounded-2xl border border-line bg-white p-6 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-semibold">Does this sound like us?</h2>
              <button
                type="button"
                aria-label="Close feedback"
                onClick={() => setFeedbackModal(null)}
                className="h-9 w-9 cursor-pointer rounded-lg text-muted hover:bg-canvas hover:text-ink"
              >
                ×
              </button>
            </div>
            <p className="my-3 rounded-lg bg-canvas p-4 text-sm leading-6">
              “{feedbackModal.phrase}”
            </p>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => {
                  const replacement =
                    feedbackModal.idx === 0
                      ? 'Something fresh is ready today.'
                      : feedbackModal.idx === 1
                      ? 'Made with care, the way we always do.'
                      : 'See you around the corner.';
                  setPhraseOverrides((prev) => ({
                    ...prev,
                    [feedbackModal.phrase]: replacement,
                  }));
                  setLearnings((prev) =>
                    prev.map((grp, gIdx) =>
                      gIdx === 1
                        ? { ...grp, values: [...new Set([...grp.values, feedbackModal.phrase])] }
                        : grp
                    )
                  );
                  setToast(`Learned: never '${feedbackModal.phrase}'`);
                  setFeedbackModal(null);
                }}
                className="min-h-12 cursor-pointer rounded-xl border border-line text-sm font-semibold hover:bg-canvas"
              >
                Not me
              </button>
              <button
                type="button"
                onClick={() => {
                  setLikedPhrases((prev) => [...new Set([...prev, feedbackModal.phrase])]);
                  setToast('Learned: a little more like this.');
                  setFeedbackModal(null);
                }}
                className="min-h-12 cursor-pointer rounded-xl bg-accent text-sm font-semibold text-white hover:bg-accent-dark"
              >
                More like this
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Brand Learning Modal */}
      {editLearningModal && (
        <div
          className="fixed inset-0 z-40 flex items-center justify-center bg-ink/30 p-5"
          onClick={() => setEditLearningModal(null)}
        >
          <form
            role="dialog"
            aria-modal="true"
            aria-label="Edit brand learning"
            onSubmit={handleSaveLearning}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl bg-white p-7 shadow-xl"
          >
            <h2 className="font-display text-2xl">
              {editLearningModal.index < 0 ? 'Add a little more you' : 'Make it your own'}
            </h2>
            <label className="mt-5 block text-sm">
              {learnings[editLearningModal.group]?.title}
              <input
                autoFocus
                value={editLearningModal.value}
                onChange={(e) =>
                  setEditLearningModal((prev) => ({ ...prev, value: e.target.value }))
                }
                className="mt-2 min-h-12 w-full rounded-lg border border-line px-3 text-sm outline-none focus:border-accent"
              />
            </label>
            <div className="mt-5 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setEditLearningModal(null)}
                className="min-h-11 cursor-pointer px-4 text-sm text-muted hover:text-ink"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="min-h-11 cursor-pointer rounded-xl bg-accent px-5 text-sm font-semibold text-white hover:bg-accent-dark"
              >
                Save
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Toast */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-6 left-1/2 z-50 max-w-[90vw] -translate-x-1/2 rounded-xl bg-ink px-5 py-3.5 text-sm text-white shadow-lg"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
