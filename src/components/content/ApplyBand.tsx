import { NewsletterForm } from '@/components/forms/NewsletterForm'
import { Container } from '@/components/layout/Container'
import { Section } from '@/components/layout/Section'
import { Button } from '@/components/ui/Button'
import { getSiteContent } from '@/lib/site-content'

type ApplyBandProps = {
  title?: string
  body?: string
  /** Home shows newsletter sign-up beneath as the secondary option (spec s6.1) */
  withNewsletter?: boolean
}

/**
 * The call to action that closes every page (spec s7; clean layout): a big centred
 * heading, one line and the Apply button on the canvas. Copy defaults to Site settings.
 */
export async function ApplyBand({ title, body, withNewsletter = false }: ApplyBandProps) {
  const { applyBand } = await getSiteContent()
  return (
    <Section tone="paper" data-analytics-location="band" className="overflow-hidden">
      <Container className="flex flex-col items-center text-center">
        {/* A clear glass panel over soft colour glows */}
        <div className="relative isolate w-full max-w-manifesto">
          <div aria-hidden className="glass-glows -inset-x-[16%] -inset-y-[30%]">
            <span />
            <span />
            <span />
          </div>
          <div className="glass glass-clear flex flex-col items-center rounded-glass px-24 py-48 md:px-64 md:py-64">
            <h2 className="text-h1 text-espresso">{title ?? applyBand.heading}</h2>
            <p className="mt-24 max-w-reading text-body-l text-ink-muted">
              {body ?? applyBand.line}
            </p>
            <div className="mt-32">
              <Button href="/apply" size="lg">
                Apply to join
              </Button>
            </div>
          </div>
        </div>
        {withNewsletter && (
          <div id="newsletter" className="card mt-64 w-full max-w-reading p-24 text-left md:p-32">
            <NewsletterForm
              tone="light"
              source="footer"
              turnstileSiteKey={process.env.TURNSTILE_SITE_KEY}
            />
          </div>
        )}
      </Container>
    </Section>
  )
}
