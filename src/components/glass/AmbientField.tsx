import { cn } from '@/lib/cn'

type AmbientFieldProps = {
  tone?: 'plum' | 'paper'
  intensity?: 'low' | 'medium'
  className?: string
}

/**
 * The quiet texture behind a section. On light grounds: a faint dot grid that
 * fades out at the edges (clean layout). On plum: drifting blurred colour shapes
 * plus grain (spec s4), which stay still when reduced motion is set. The parent
 * needs `relative isolate`.
 */
export function AmbientField({ tone = 'plum', intensity = 'medium', className }: AmbientFieldProps) {
  if (tone === 'paper') {
    return <div aria-hidden className={cn('dot-field', className)} data-intensity={intensity} />
  }
  return (
    <div aria-hidden className={cn('ambient', `ambient-${tone}`, className)} data-intensity={intensity}>
      <span className="ambient-blob" />
      <span className="ambient-blob" />
      <span className="ambient-blob" />
      <span className="ambient-blob" />
      <span className="grain" data-strength="strong" />
    </div>
  )
}
