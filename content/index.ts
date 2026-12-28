/**
 * Content selectors — the only entry point components use for data.
 * Everything is read from PostgreSQL (DATABASE_URL); `pnpm db:migration` creates and seeds the tables.
 * Each list is memoised per request with React `cache`, so repeated lookups cost one query.
 */
import 'server-only';
import { cache } from 'react';
import { query } from '@/lib/db';
import type {
  Artist,
  Company,
  Department,
  DirectoryEntry,
  Label,
  LabelId,
  Person,
  Release,
  Studio,
  Venture,
  VentureKind,
} from './types';

export * from './types';
export { formatDate } from './format';

const loadLabels = cache(async (): Promise<Label[]> => {
  const { rows } = await query(`SELECT * FROM labels ORDER BY sort_order, name`);
  return rows.map((r) => ({
    id: r.id as LabelId,
    name: r.name,
    shortName: r.short_name,
    tier: r.tier,
    established: r.established,
    manager: r.manager,
    genres: r.genres,
    summary: r.summary,
    logo: r.logo,
    catalogPrefix: r.catalog_prefix,
    forumUrl: r.forum_url ?? undefined,
  }));
});

const loadArtists = cache(async (): Promise<Artist[]> => {
  const { rows } = await query(`SELECT * FROM artists ORDER BY sort_order, name`);
  return rows.map((r) => ({
    id: r.id,
    name: r.name,
    kind: r.kind,
    labelId: r.label_id as LabelId,
    image: r.image,
    descriptor: r.descriptor,
    facebrowserUrl: r.facebrowser_url ?? undefined,
    soundloopUrl: r.soundloop_url ?? undefined,
  }));
});

const loadReleases = cache(async (): Promise<Release[]> => {
  const { rows } = await query(`SELECT * FROM releases ORDER BY released_on DESC, sort_order`);
  // Gizlenen yayınlar sitede görünmez (sütun henüz yoksa hepsi görünür).
  return rows.filter((r) => r.hidden !== true).map((r) => ({
    id: r.id,
    title: r.title,
    artistId: r.artist_id,
    labelId: r.label_id as LabelId,
    format: r.format,
    date: r.released_on,
    catalog: r.catalog,
    cover: r.cover,
    tracks: r.tracks ?? undefined,
    soundloopUrl: r.soundloop_url ?? undefined,
    image: r.image ?? undefined,
  }));
});

const loadStudios = cache(async (): Promise<Studio[]> => {
  const { rows } = await query(`SELECT * FROM studios ORDER BY sort_order, room`);
  return rows.map((r) => ({
    id: r.id,
    name: r.name,
    room: r.room,
    labelId: r.label_id as LabelId,
    kind: r.kind ?? '',
    hourlyPrice: r.hourly_price ?? 0,
    focus: r.focus,
    specs: r.specs,
    location: r.location,
  }));
});

const loadVentures = cache(async (): Promise<Venture[]> => {
  const { rows } = await query(`SELECT * FROM ventures ORDER BY sort_order, name`);
  return rows.map((r) => ({
    id: r.id,
    name: r.name,
    kind: r.kind,
    category: r.category,
    location: r.location ?? undefined,
    summary: r.summary,
    contact: r.contact_label ? { label: r.contact_label, value: r.contact_value, href: r.contact_href ?? undefined } : undefined,
  }));
});

export const getLabels = async () => loadLabels();
export const getLabel = async (id: LabelId) => (await loadLabels()).find((l) => l.id === id)!;

export const getArtists = async (labelId?: LabelId) => {
  const all = await loadArtists();
  return labelId ? all.filter((a) => a.labelId === labelId) : all;
};
export const getArtist = async (id: string) => (await loadArtists()).find((a) => a.id === id);

export const getReleases = async (limit?: number) => {
  const all = await loadReleases();
  return limit ? all.slice(0, limit) : all;
};

export const getStudios = async () => loadStudios();

export const getVentures = async (kinds?: VentureKind[]) => {
  const all = await loadVentures();
  return kinds ? all.filter((v) => kinds.includes(v.kind)) : all;
};

/** The homepage hero features the four newest releases. */
const HERO_SLIDES = 4;

export const getHeroSlides = async () => {
  const [releases, artists, labels] = await Promise.all([loadReleases(), loadArtists(), loadLabels()]);
  return releases
    .flatMap((release) => {
      const artist = artists.find((a) => a.id === release.artistId);
      const label = labels.find((l) => l.id === release.labelId);
      return artist && label ? [{ release, artist, label }] : [];
    })
    .slice(0, HERO_SLIDES);
};

export const getCompany = cache(async (): Promise<Company> => {
  const { rows } = await query<{ key: string; value: string }>(`SELECT key, value FROM company`);
  const map = Object.fromEntries(rows.map((r) => [r.key, r.value]));
  return map as unknown as Company;
});

export const getLeadership = cache(async (): Promise<Person[]> => {
  const { rows } = await query(`SELECT id, name, role, unit FROM people ORDER BY sort_order`);
  return rows as Person[];
});

export const getDepartments = cache(async (): Promise<Department[]> => {
  const { rows } = await query(`SELECT id, name, summary, email FROM departments ORDER BY sort_order`);
  return rows as Department[];
});

export const getDirectory = cache(async (): Promise<DirectoryEntry[]> => {
  const { rows } = await query(`SELECT label, value, href FROM directory_entries ORDER BY sort_order`);
  return rows.map((r) => ({ label: r.label, value: r.value, href: r.href ?? undefined }));
});
