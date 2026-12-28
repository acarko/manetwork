import { getStudios } from '@/content';
import styles from './StudioRooms.module.css';

export async function StudioRooms() {
  const studios = await getStudios();
  return (
    <ul className={styles.rooms}>
      {studios.map((s) => (
        <li key={s.id} id={s.id} className={styles.room}>
          <span className={styles.letter} aria-hidden="true">
            {s.room}
          </span>
          <div className={styles.body}>
            <div className={styles.top}>
              <h3 className={styles.name}>
                <span className="visually-hidden">Oda {s.room} — </span>
                {s.name}
              </h3>
              <span className="t-meta t-muted">
                {s.kind}
                {s.hourlyPrice ? `${s.kind ? ' · ' : ''}$${s.hourlyPrice.toLocaleString('tr-TR')}/saat` : ''}
              </span>
            </div>
            <p className={styles.focus}>{s.focus}</p>
            <ul className={styles.specs}>
              {s.specs.map((sp) => (
                <li key={sp} className="t-meta">
                  {sp}
                </li>
              ))}
            </ul>
          </div>
        </li>
      ))}
    </ul>
  );
}
