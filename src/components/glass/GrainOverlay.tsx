/** Fine paper-grain texture layer. 4–6% on light grounds, stronger on plum (spec s4). */
export function GrainOverlay({ strength = 'subtle' }: { strength?: 'subtle' | 'strong' }) {
  return <span aria-hidden className="grain" data-strength={strength} />
}
