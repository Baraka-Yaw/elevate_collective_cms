import { Reveal, RevealItem } from '@/components/motion/Reveal'

type Step = { title: string; text: string }

/**
 * The five-step journey (spec s7; clean layout): one clear glass card per step
 * over soft colour glows, its number in a glossy plum tile. The sheen follows the
 * pointer. Stacked below 1024 px.
 */
export function JourneySteps({ steps }: { steps: Step[] }) {
  return (
    <div className="relative isolate">
      {/* Colour glows under the glass cards */}
      <div aria-hidden className="glass-glows inset-x-0 -inset-y-[45%]">
        <span />
        <span />
        <span />
      </div>
      <Reveal as="ol" stagger className="grid gap-12 md:grid-cols-2 lg:grid-cols-5">
        {steps.map((step, index) => (
          <RevealItem
            as="li"
            key={step.title}
            glassInteractive
            className="glass glass-clear glass-interactive relative flex flex-col gap-16 rounded-card p-24"
          >
            <span
              aria-hidden
              className="btn-primary grid size-[40px] place-items-center rounded-[12px] text-small font-semibold tabular-nums"
            >
              {String(index + 1).padStart(2, '0')}
            </span>
            <div>
              <h3 className="text-h3 text-espresso">
                <span className="sr-only">Step {index + 1}: </span>
                {step.title}
              </h3>
              <p className="mt-8 text-body text-ink-muted">{step.text}</p>
            </div>
          </RevealItem>
        ))}
      </Reveal>
    </div>
  )
}
