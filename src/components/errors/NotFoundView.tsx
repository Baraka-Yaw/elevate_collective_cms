import { AmbientField } from '@/components/glass/AmbientField'
import { Container } from '@/components/layout/Container'
import { Button } from '@/components/ui/Button'

/** The 404 (spec s6.10; clean layout): the brand line on the dotted canvas, and ways back in. */
export function NotFoundView() {
  return (
    <section data-header-tone="light" className="relative isolate flex min-h-svh items-center py-160">
      <AmbientField tone="paper" />
      <Container className="flex flex-col items-center text-center">
        <p className="text-eyebrow text-ink-muted">Page not found</p>
        <h1 className="mt-16 max-w-manifesto text-display-l text-espresso">
          This path doesn’t lead anywhere <span className="text-plum">— yet.</span>
        </h1>
        <nav aria-label="Ways back" className="mt-48 flex flex-wrap items-center justify-center gap-12">
          <Button href="/apply" size="lg">
            Apply to join
          </Button>
          <Button href="/" variant="secondary" size="lg">
            Home
          </Button>
          <Button href="/events" variant="link">
            Events
          </Button>
        </nav>
      </Container>
    </section>
  )
}
