import { getDepartments, getLeadership } from '@/content';
import styles from './Company.module.css';

const initials = (name: string) =>
  name
    .replace(/[“”"].*?[“”"]/g, '')
    .split(/\s+/)
    .filter(Boolean)
    .map((p) => p[0])
    .join('');

export async function Leadership() {
  const leadership = await getLeadership();
  return (
    <ul className={styles.people}>
      {leadership.map((p) => (
        <li key={p.id} className={styles.person}>
          <span className={styles.mono} aria-hidden="true">
            {initials(p.name)}
          </span>
          <div>
            <h3 className={styles.personName}>{p.name}</h3>
            <p className={styles.role}>{p.role}</p>
            <p className="t-meta t-muted">{p.unit}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}

export async function DepartmentGrid() {
  const departments = await getDepartments();
  return (
    <ol className={styles.depts}>
      {departments.map((d, i) => (
        <li key={d.id} className={styles.dept}>
          <span className="t-meta t-muted">{String(i + 1).padStart(2, '0')}</span>
          <h3 className={styles.deptName}>{d.name}</h3>
          <p className={styles.deptSummary}>{d.summary}</p>
          <a className={`t-meta ${styles.mail}`} href={`mailto:${d.email}`} lang="en">
            {d.email}
          </a>
        </li>
      ))}
    </ol>
  );
}

export function DemoCallout() {
  return (
    <div className={styles.callout}>
      <div>
        <p className="t-meta t-muted">A&R kurulu · Demo değerlendirme ve yetenek keşfi</p>
        <p className={styles.calloutLine}>
          Kimsenin imzalamayacağı <em>plağı bize gönder.</em>
        </p>
      </div>
      <div className={styles.calloutLinks}>
        <a href="mailto:ar@macorp.com" lang="en">
          <span className="t-meta t-muted" lang="tr">Demolar</span>
          ar@macorp.com
        </a>
        <a href="mailto:hiring@macorp.com" lang="en">
          <span className="t-meta t-muted" lang="tr">Kariyer</span>
          hiring@macorp.com
        </a>
      </div>
    </div>
  );
}
