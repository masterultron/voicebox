import { Check, AudioLines } from 'lucide-react';

const STEPS = ['Teach', 'Tune', 'Monthly plan'];

export default function Header({ step, learned, onNavigate }) {
  return (
    <header className="sticky top-0 z-20 border-b border-line/80 bg-canvas/80 backdrop-blur-xl">
      <div className="mx-auto flex min-h-20 max-w-[1320px] items-center justify-between gap-4 px-5 sm:px-6 lg:px-12">
        <button
          type="button"
          onClick={() => onNavigate(1)}
          aria-label="Voicebox home"
          className="flex cursor-pointer items-center gap-2.5 text-[25px] font-bold tracking-[-1.2px] text-ink sm:text-[27px]"
        >
          <span className="btn-3d flex h-9 w-9 items-center justify-center rounded-xl text-white">
            <AudioLines size={20} strokeWidth={2.2} />
          </span>
          <span>voicebox</span>
          <span className="self-start pt-0.5 text-accent">.</span>
        </button>

        <nav aria-label="Your progress" className="flex items-center gap-2 rounded-full border border-line bg-white/85 px-3 py-1 shadow-sm sm:gap-4 sm:px-4">
          {STEPS.map((label, idx) => {
            const num = idx + 1;
            const disabled = num > 1 && !learned;
            const isActive = step === num;
            const isDone = step > num;
            return (
              <div key={label} className="flex items-center gap-2 sm:gap-5">
                <button
                  type="button"
                  disabled={disabled}
                  onClick={() => onNavigate(num)}
                  aria-current={isActive ? 'step' : undefined}
                  className={`flex min-h-11 items-center gap-2 text-sm transition ${
                    disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'
                  } ${isActive ? 'font-semibold text-ink' : 'text-muted hover:text-ink'}`}
                >
                  <span
                    className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-medium ${
                      isActive
                        ? 'bg-accent text-white'
                        : isDone
                        ? 'bg-soft-orange text-accent-dark'
                        : 'border border-line text-muted'
                    }`}
                  >
                    {isDone ? <Check size={14} strokeWidth={2.5} /> : num}
                  </span>
                  <span className="hidden sm:inline">{label}</span>
                </button>
                {idx < STEPS.length - 1 && (
                  <span className={`h-px w-4 lg:w-10 ${isDone ? 'bg-accent' : 'bg-line'}`} />
                )}
              </div>
            );
          })}
        </nav>

        <span className="hidden items-center gap-2 rounded-full border border-line bg-white/60 px-3.5 py-2 text-xs font-medium text-muted lg:flex">
          <span className="h-1.5 w-1.5 rounded-full bg-sage" />
          A little more you. A lot less AI.
        </span>
      </div>
    </header>
  );
}
