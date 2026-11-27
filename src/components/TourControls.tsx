import type { SiteFeature } from '../types/site'
import styles from './TourControls.module.css'

interface TourControlsProps {
  active: boolean
  stops: SiteFeature[]
  index: number
  onStart: () => void
  onStop: () => void
  onStep: (index: number) => void
}

export default function TourControls({ active, stops, index, onStart, onStop, onStep }: TourControlsProps) {
  return (
    <section className={styles.tour} aria-label="Site tour">
      {!active ? (
        <button type="button" onClick={onStart} disabled={stops.length === 0}>Start tour ({stops.length} sites)</button>
      ) : (
        <>
          <div className={styles.row}>
            <button type="button" onClick={() => onStep(index - 1)} disabled={index <= 0} aria-label="Previous site">←</button>
            <span aria-live="polite">{index + 1} / {stops.length}</span>
            <button type="button" onClick={() => onStep(index + 1)} disabled={index >= stops.length - 1} aria-label="Next site">→</button>
            <button type="button" onClick={onStop}>End tour</button>
          </div>
          <p className={styles.name}>{stops[index]?.properties.name_en}</p>
          <p className={styles.note}>Line shows stop order, not a travel route.</p>
        </>
      )}
    </section>
  )
}
