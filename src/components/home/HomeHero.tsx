import type { ReactNode } from 'react'
import {
  CalendarBlankIcon,
  ChatsCircleIcon,
  HandshakeIcon,
  HouseLineIcon,
  PathIcon,
  SparkleIcon,
  UserPlusIcon,
  WhatsappLogoIcon,
} from '@phosphor-icons/react/dist/ssr'

import { Container } from '@/components/layout/Container'
import { cn } from '@/lib/cn'
import { splitHeadline } from '@/lib/headline'
import { formatEventDate } from '@/lib/format'
import { EVENT_FORMATS } from '@/lib/taxonomy'

type HomeHeroProps = {
  eyebrow?: string | null
  /** The CMS headline; its last sentence is set in plum */
  title?: string | null
  /** Shown when the CMS headline is empty, so the hero always has a headline */
  fallbackTitle: string
  subtitle?: string | null
  actions: ReactNode
  /** The five journey steps (Meet → Grow) */
  steps: string[]
  /** "Connections", "Ideas"… from the membership preview */
  benefits: string[]
  nextEvent?: { title: string; startDateTime: string; city: string } | null
  /** The members-only WhatsApp channel's role, e.g. "The living room" */
  whatsappRole?: string | null
}

const FORMAT_ICONS = [ChatsCircleIcon, HandshakeIcon, SparkleIcon, HouseLineIcon]

/** A node on the canvas: a small label with an icon tile, a title, then rows */
function Node({ icon, label, title, children, className }: { icon: ReactNode; label: string; title: string; children?: ReactNode; className?: string }) {
  return (
    <div
      className={cn(
        'hero-node rounded-[18px] bg-white/80 p-16 shadow-[inset_0_1px_0_rgb(255_255_255/0.95),0_0_0_1px_rgb(46_26_32/0.06),0_12px_32px_-16px_rgb(46_26_32/0.25)] backdrop-blur-[12px]',
        className,
      )}
    >
      <p className="flex items-center gap-8 text-[12px] font-medium tracking-[0.08em] text-ink-muted uppercase">
        <span className="grid size-[24px] place-items-center rounded-[8px] bg-plum text-paper">{icon}</span>
        {label}
      </p>
      <p className="mt-8 text-small font-semibold text-espresso">{title}</p>
      {children}
    </div>
  )
}

/**
 * Home hero (clean layout, Dialflow reference, 2026-12-10). A big headline over an
 * outlined "ELEVATE" and faint rings, then a product-style window drawn from the
 * site's own content: the experience formats, the journey as a connected flow,
 * the next real gathering and the members-only WhatsApp room. No invented figures.
 */
export function HomeHero({ eyebrow, title, fallbackTitle, subtitle, actions, steps, benefits, nextEvent, whatsappRole }: HomeHeroProps) {
  const [lead, accent] = splitHeadline(title?.trim() || fallbackTitle)
  const shownSteps = steps.slice(0, 5)
  const [benefitA, benefitB] = [benefits[0] ?? 'Connections', benefits[2] ?? benefits[1] ?? 'Opportunities']

  return (
    <section
      data-header-tone="light"
      data-analytics-location="hero"
      className="relative isolate overflow-hidden pt-[calc(var(--header-h)+56px)] pb-(--section-y-compact) lg:pt-[calc(var(--header-h)+80px)]"
    >
      {/* Backdrop: dots, faint rings and the outlined word */}
      <div aria-hidden className="dot-field" />
      <svg aria-hidden className="absolute top-0 left-1/2 -z-10 h-[1100px] w-[1600px] -translate-x-1/2 text-espresso/10" viewBox="0 0 1600 1100" fill="none">
        <circle cx="800" cy="420" r="380" stroke="currentColor" />
        <circle cx="800" cy="420" r="560" stroke="currentColor" />
        <circle cx="800" cy="420" r="760" stroke="currentColor" strokeDasharray="2 10" />
      </svg>
      <svg aria-hidden className="absolute top-[calc(var(--header-h)+24px)] left-1/2 -z-10 hidden w-[1280px] -translate-x-1/2 text-espresso/6 md:block" viewBox="0 0 1280 300">
        <text
          x="640"
          y="250"
          textAnchor="middle"
          fontSize="300"
          fontWeight="700"
          letterSpacing="-6"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          style={{ fontFamily: 'var(--font-sans)' }}
        >
          ELEVATE
        </text>
      </svg>

      <Container className="flex flex-col items-center text-center">
        {eyebrow && (
          <p className="inline-flex items-center gap-8 rounded-pill bg-surface py-4 pr-16 pl-8 text-small text-ink-muted shadow-[0_0_0_1px_rgb(46_26_32/0.06)]">
            <span aria-hidden className="rounded-pill bg-plum px-8 py-[2px] text-[12px] font-semibold text-paper">
              Elevate
            </span>
            {eyebrow}
          </p>
        )}
        <h1 className={cn('max-w-manifesto text-display-xl text-espresso', eyebrow && 'mt-24')}>
          {lead}
          {accent && <span className="block text-plum">{accent}</span>}
        </h1>
        {subtitle && <p className="mt-24 max-w-reading text-body-l text-ink-muted">{subtitle}</p>}
        <div className="mt-32 flex flex-wrap justify-center gap-12">{actions}</div>
      </Container>

      {/* The product window */}
      <Container className="mt-64 lg:mt-96">
        <div aria-hidden className="relative isolate">
          {/* Colour glows under the glass window */}
          <div className="glass-glows -inset-x-[12%] -inset-y-[18%]">
            <span />
            <span />
            <span />
          </div>
          <div className="glass glass-clear overflow-hidden rounded-glass">
            {/* Title bar */}
            <div className="flex items-center gap-12 border-b border-white/60 bg-white/30 px-16 py-12">
              <span className="flex gap-8">
                <span className="size-[12px] rounded-full bg-espresso/15" />
                <span className="size-[12px] rounded-full bg-espresso/15" />
                <span className="size-[12px] rounded-full bg-espresso/15" />
              </span>
              <span className="mx-auto flex items-center gap-8 text-small text-espresso">
                Elevate Collective
                <span className="hidden rounded-[8px] bg-surface px-8 py-[2px] text-[12px] text-ink-muted sm:inline">members only</span>
              </span>
              <span className="hidden rounded-pill bg-surface px-12 py-4 text-[12px] text-ink-muted sm:inline">Apply</span>
            </div>

            <div className="flex">
              {/* Sidebar: the formats */}
              <div className="hidden w-[220px] shrink-0 border-r border-white/60 bg-white/20 p-16 md:block">
                <p className="text-center text-[12px] font-medium tracking-[0.12em] text-ink-muted uppercase">Experiences</p>
                <ul className="mt-16 flex flex-col gap-12">
                  {EVENT_FORMATS.map((format, index) => {
                    const Icon = FORMAT_ICONS[index]
                    return (
                      <li key={format.value} className="flex items-center gap-12 text-small text-espresso">
                        <span className="grid size-[32px] place-items-center rounded-[10px] bg-plum text-paper">
                          <Icon size={16} />
                        </span>
                        {format.label}
                      </li>
                    )
                  })}
                </ul>
              </div>

              {/* Canvas */}
              <div className="relative flex-1 bg-white/25 bg-[radial-gradient(rgb(46_26_32/0.12)_1px,transparent_1.3px)] bg-size-[20px_20px] p-16 pb-64 md:min-h-[440px] md:pb-16">
                {/* Connectors (wide screens) */}
                <svg className="absolute inset-0 hidden h-full w-full md:block" viewBox="0 0 100 100" preserveAspectRatio="none" fill="none">
                  <path d="M24 72 C 30 72, 28 40, 36 40" stroke="rgb(46 26 32 / 0.3)" strokeWidth="1.2" vectorEffect="non-scaling-stroke" />
                  <path d="M64 30 C 69 30, 67 18, 72 18" stroke="rgb(46 26 32 / 0.3)" strokeWidth="1.2" vectorEffect="non-scaling-stroke" />
                  <path d="M64 50 C 69 50, 67 50, 72 50" stroke="rgb(46 26 32 / 0.3)" strokeWidth="1.2" vectorEffect="non-scaling-stroke" />
                </svg>

                {/* Start */}
                <Node
                  icon={<UserPlusIcon size={14} />}
                  label="Start"
                  title="Apply to join"
                  className="absolute top-[62%] left-[3%] hidden w-[20%] min-w-[150px] md:block"
                />

                {/* The journey */}
                <Node
                  icon={<PathIcon size={14} />}
                  label="The journey"
                  title="Where meeting leads"
                  className="mx-auto w-full max-w-[320px] md:absolute md:top-[8%] md:left-[36%] md:w-[28%] md:max-w-none"
                >
                  <ol className="mt-12 flex flex-col gap-4">
                    {shownSteps.map((step, index) => (
                      <li key={step} className="rounded-[10px] bg-canvas px-12 py-8 text-small text-espresso">
                        {index + 1}. {step}
                      </li>
                    ))}
                  </ol>
                </Node>

                {/* Benefits */}
                <Node
                  icon={<SparkleIcon size={14} />}
                  label="Membership"
                  title={benefitA}
                  className="absolute top-[6%] right-[3%] hidden w-[24%] md:block"
                >
                  <p className="mt-8 rounded-[10px] bg-canvas px-12 py-8 text-[13px] text-ink-muted">by application</p>
                </Node>
                <Node
                  icon={<HandshakeIcon size={14} />}
                  label="Membership"
                  title={benefitB}
                  className="absolute top-[38%] right-[3%] hidden w-[24%] md:block"
                >
                  <p className="mt-8 rounded-[10px] bg-canvas px-12 py-8 text-[13px] text-ink-muted">members only</p>
                </Node>
              </div>
            </div>
          </div>

          {/* Floating: the next real gathering */}
          <div className="hero-float glass glass-clear relative mx-auto -mt-48 w-[calc(100%-32px)] max-w-[320px] rounded-card p-24 text-left md:absolute md:-right-24 md:-bottom-32 md:mt-0 md:w-[300px] lg:-right-48">
            <p className="flex items-center gap-8 text-small text-ink-muted">
              <CalendarBlankIcon size={16} />
              Next gathering
            </p>
            {nextEvent ? (
              <>
                <p className="mt-12 text-h3 text-espresso">{nextEvent.title}</p>
                <p className="mt-8 text-small font-medium text-plum">
                  {formatEventDate(nextEvent.startDateTime)} · {nextEvent.city}
                </p>
              </>
            ) : (
              <>
                <p className="mt-12 text-h3 text-espresso">Being planned</p>
                <p className="mt-8 text-small font-medium text-plum">Join the newsletter to hear first</p>
              </>
            )}
          </div>

          {/* Floating: the members-only room */}
          <div className="hero-float-slow glass glass-clear absolute -bottom-32 -left-16 hidden w-[300px] rounded-card p-24 md:block lg:-left-48">
            <p className="flex items-center gap-8 text-small text-ink-muted">
              <WhatsappLogoIcon size={16} />
              Community · WhatsApp
            </p>
            <p className="mt-12 text-body text-espresso">{whatsappRole || 'The living room'}, for members only.</p>
            <p className="mt-8 flex items-center gap-8 text-small text-success">
              <span className="size-[8px] rounded-full bg-success" />
              Open to members
            </p>
          </div>
        </div>

      </Container>
    </section>
  )
}
