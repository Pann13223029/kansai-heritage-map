import { cityColors } from '../lib/cityColors'
import styles from './Legend.module.css'

export default function Legend() {
  return (
    <aside className={styles.legend} aria-label="Site colours by city">
      <ul>
        {Object.entries(cityColors).map(([city, color]) => (
          <li key={city}>
            <span className={styles.swatch} style={{ backgroundColor: color }} aria-hidden="true" />
            <span>{city.charAt(0).toUpperCase() + city.slice(1)}</span>
          </li>
        ))}
      </ul>
    </aside>
  )
}
