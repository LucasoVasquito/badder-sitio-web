import { videos, type VideoEntry } from "./visuals";

// Estructura reutilizable para MUSIC. Para sumar un release, agregá un objeto a `releases`.
// `audio` debe coincidir con un archivo de /public/audio cargado en src/data/audio.ts (reproductor).
// `links` solo con URLs verificadas (Bandcamp, Spotify, Beatport, etc.).

export type ReleaseType = "EP" | "TRACK" | "ALBUM" | "REMIX" | "RELEASE";

export interface ReleaseTrack {
  title: string;
  audio?: string;
  /** Duración como figura en la tienda, p. ej. "06:28". */
  duration?: string;
  /** Preview = fragmento, no el track completo. */
  preview?: boolean;
}

export interface Release {
  id: string;
  title: string;
  artist: string;
  type: ReleaseType;
  year?: number;
  /** Tapa oficial. Sin tapa se muestra un bloque tipográfico. */
  cover?: string;
  note?: string;
  tracks: ReleaseTrack[];
  links: { label: string; url: string }[];
}

export const releases: Release[] = [
  // --- Lanzamientos 2025–2026 (datos de Bandcamp e Instagram, diciembre 2026) ---
  {
    id: "motion-and-emotion-ep",
    title: "Motion And Emotion EP",
    artist: "Pollini",
    type: "EP",
    year: 2026,
    cover: "/music/motion-and-emotion.webp",
    note: "Address of Time Records · 046",
    tracks: [
      { title: "Moment (Original Mix)", duration: "06:28" },
      { title: "Motion And Emotion (Original Mix)", duration: "05:29" },
      { title: "My Mind (Original Mix)", duration: "07:56" },
    ],
    links: [{ label: "Bandcamp", url: "https://addressoftimerecords.bandcamp.com/album/pollini-motion-and-emotion-ep-046" }],
  },
  {
    id: "radar-siniestro-ep",
    title: "Radar Siniestro EP",
    artist: "PM199X · Uriel Galeano · Pollini",
    type: "EP",
    year: 2026,
    cover: "/music/radar-siniestro.webp",
    note: "Address of Time Records",
    tracks: [
      { title: "Tenebrae (PM199X Remix) — Uriel Galeano ft. Pollini", duration: "05:59" },
      { title: "Concussion (Original Mix) — Uriel Galeano ft. Pollini", duration: "06:45" },
      { title: "Blind Guy (Uriel Galeano Remix) — PM199X", duration: "06:12" },
      { title: "Blind Guy (Original Mix) — PM199X", duration: "06:35" },
      { title: "Tenebrae (Original Mix) — Uriel Galeano ft. Pollini", duration: "06:42" },
      { title: "Mr. Ortel (Original Mix) — PM199X", duration: "05:54" },
    ],
    links: [{ label: "Bandcamp", url: "https://addressoftimerecords.bandcamp.com/album/pm199x-uriel-galeano-pollini-radar-siniestro-ep" }],
  },
  {
    id: "meh-meh",
    title: "Meh Meh",
    artist: "Uriel Galeano",
    type: "TRACK",
    year: 2025,
    note: "En el V.A. Corriente Alternativa · Abrakadabra",
    tracks: [{ title: "Meh Meh" }],
    links: [{ label: "Instagram", url: "https://www.instagram.com/abrakadabra.rec/p/DOTqZNKjtBL/" }],
  },
  {
    id: "relax-boy",
    title: "Relax Boy",
    artist: "Uriel Galeano",
    type: "RELEASE",
    year: 2025,
    cover: "/music/relax-boy.webp",
    note: "Symbiotical Records · SYMBIOTICALW001 · Master: Vitor Munhoz",
    tracks: [
      { title: "Relax Boy", duration: "07:02" },
      { title: "Ho Wow", duration: "06:06" },
      { title: "Ye Yea", duration: "07:19" },
    ],
    links: [{ label: "Bandcamp", url: "https://symbioticalrecords.bandcamp.com/album/relax-boy" }],
  },
  {
    id: "bad-habits",
    title: "Bad Habits",
    artist: "Anguis",
    type: "TRACK",
    note: "Unreleased",
    tracks: [{ title: "Bad Habits" }],
    links: [{ label: "Instagram", url: "https://www.instagram.com/p/DggTG3SI6wc/" }],
  },
  {
    id: "freaky-motion",
    title: "Freaky Motion",
    artist: "Anguis ft. Ocampo",
    type: "TRACK",
    note: "Unreleased",
    tracks: [{ title: "Freaky Motion" }],
    links: [{ label: "Instagram", url: "https://www.instagram.com/p/DggTG3SI6wc/" }],
  },

  // --- Lanzamientos anteriores ---
  {
    id: "not-rules-ep",
    title: "Not Rules EP",
    artist: "Uriel Galeano",
    type: "EP",
    cover: "/audio/cover (6).webp",
    note: "Incl. Agustin Barbei Psychokiller Remix",
    tracks: [
      {
        title: "Not Rules EP (Incl. Agustin Barbei Psychokiller Remix)",
        audio: "/audio/Uriel Galeano - Not Rules EP (Incl. Agustin Barbei Psychokiller Remix).mp3",
      },
    ],
    links: [],
  },
  {
    id: "beeacks-breck-me-ep",
    title: "Beeacks Breck Me EP",
    artist: "Uriel Galeano",
    type: "EP",
    cover: "/audio/cover (5).webp",
    // Tracklist según la tapa; "Dark Intentions" no tiene audio cargado en el sitio.
    tracks: [
      { title: "Beeacks Breck Me", audio: "/audio/Beeacks Breck Me.mp3" },
      { title: "Dark Intentions" },
      { title: "Devil Voice", audio: "/audio/Devil Voice.mp3" },
      { title: "Uesa", audio: "/audio/Uesa.mp3" },
    ],
    links: [],
  },
  { id: "club-motion", title: "Club Motion", artist: "Anguis", type: "TRACK", cover: "/audio/cover (1).webp", tracks: [{ title: "Club Motion", audio: "/audio/Anguis - Club Motion (Preview).mp3", preview: true }], links: [] },
  { id: "dope-energy", title: "Dope Energy", artist: "Anguis", type: "TRACK", cover: "/audio/cover (2).webp", tracks: [{ title: "Dope Energy", audio: "/audio/Anguis - Dope Energy (Preview).mp3", preview: true }], links: [] },
  { id: "power-up", title: "Power Up", artist: "Anguis", type: "TRACK", cover: "/audio/cover (3).webp", tracks: [{ title: "Power Up", audio: "/audio/Anguis - Power Up (Preview).mp3", preview: true }], links: [] },
  { id: "talk-like-that", title: "Talk Like That", artist: "Anguis", type: "TRACK", cover: "/audio/cover (4).webp", tracks: [{ title: "Talk Like That", audio: "/audio/Anguis - Talk Like That (Preview).mp3", preview: true }], links: [] },
];

const byId = (ids: number[]) => ids.map((id) => videos.find((v) => v.id === id)).filter(Boolean) as VideoEntry[];

/** Sets grabados (showcases y Emergent x Badder). */
export const djSets = byId([2, 3, 4, 5, 6]);

/** Sesiones y registros producidos por BADDER. */
export const sessions = byId([1]);
