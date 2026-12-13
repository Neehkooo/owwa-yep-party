import React from 'react';
import {createRoot} from 'react-dom/client';
import './style.css';
import {JudgePage} from './judges.jsx';

const event = {
  year: '2026',
  title: ['Year-End Get Together', 'A Promenade Night'],
  date: 'December 18, 2026 · 4:00 PM · OWWA RWO',
  host: 'OWWA RWO',
};

/* One entry per part of the 2026 YEP programme, in running order.
   `idxLabel`, `short` and `time` drive the remote; `title` and `note`
   are shown on the backdrop. After Part 7 comes the awarding ceremony,
   then Dance for All. */
const scenes = [
  {
    id: 'special',
    idxLabel: 'Special',
    name: 'Special Performance Backdrop',
    short: 'Special Performance',
    title: 'Special Performance',
    note: 'A special number for everyone',
    time: 'Special number',
    /* no song starts on its own for this part; the operator picks one */
    noAutoplay: true,
  },
  {
    id: 'landing',
    idxLabel: 'Intro',
    name: 'Landing Backdrop',
    short: 'Landing',
    title: 'Year-End Get Together',
    note: 'Please take your seats — the programme will begin shortly',
    time: '4:00 PM',
    hero: true,
  },
  {
    id: 'arrival',
    idxLabel: 'Part 1',
    name: 'Arrival Backdrop',
    short: 'Arrival',
    title: 'Arrival & Registration',
    note: 'Welcome at the lobby · Please take your seats',
    time: '3:45 – 4:00 PM',
    hero: true,
  },
  {
    id: 'opening',
    idxLabel: 'Part 2',
    name: 'Opening Program Backdrop',
    short: 'Opening',
    title: 'Opening Program',
    note: 'Opening prayer · Welcome remarks · Christmas message',
    time: '4:00 – 4:30 PM',
    hero: true,
  },
  {
    id: 'promenade',
    idxLabel: 'Part 3',
    name: 'Grand Promenade Backdrop',
    short: 'Promenade',
    title: 'The Grand Promenade',
    note: 'Runway and Best Dressed Showcase · GIP intermission number',
    time: '4:30 – 5:00 PM',
  },
  {
    id: 'runaway',
    idxLabel: 'Part 3.1',
    name: 'Runaway Backdrop',
    short: 'Runaway',
    title: 'Runaway',
    note: 'Dance music',
    time: 'Music',
  },
  {
    id: 'cotillion',
    idxLabel: 'Part 4',
    name: 'Cotillion Backdrop',
    short: 'Cotillion',
    title: 'Grand Cotillion Dance',
    note: 'Cotillion dance of the debutantes',
    time: '5:00 – 5:30 PM',
  },
  {
    id: 'games',
    idxLabel: 'Part 5',
    name: 'Games Backdrop',
    short: 'Games',
    title: 'Games',
    note: 'Fun and prizes for everyone',
    time: '5:30 – 6:00 PM',
  },
  {
    id: 'dinner',
    idxLabel: 'Part 6',
    name: 'Dinner Backdrop',
    short: 'Dinner',
    title: 'Dinner Break',
    note: 'Dinner is served',
    time: '6:00 – 7:00 PM',
  },
  {
    id: 'games-continued',
    idxLabel: 'Part 7',
    name: 'Games Continuation Backdrop',
    short: 'More Games',
    title: 'Continuation of Games',
    note: 'More fun and prizes',
    time: '7:00 – 7:30 PM',
  },
  {
    id: 'awarding',
    idxLabel: 'Part 8',
    name: 'Awarding Ceremony Backdrop',
    short: 'Awarding',
    title: 'Awarding Ceremony',
    note: 'Recognition of our awardees',
    time: '7:30 – 8:30 PM',
  },
  {
    id: 'dancing',
    idxLabel: 'Part 9',
    name: 'Dance for All Backdrop',
    short: 'Dance for All',
    title: 'Dance for All',
    note: 'Dance the night away',
    time: '8:30 PM onwards',
  },
  {
    id: 'finale',
    idxLabel: 'End',
    name: 'End of Programme Backdrop',
    short: 'Finale',
    title: 'Thank You & Good Night',
    note: 'Maligayang Pasko at Manigong Bagong Taon',
    time: 'Closing',
  },
];

/* The backdrop's palette follows the clock: dawn → morning → afternoon → dusk → night. */
const PHASES = [
  {id: 'dawn', from: 5, to: 8},
  {id: 'morning', from: 8, to: 12},
  {id: 'afternoon', from: 12, to: 17},
  {id: 'dusk', from: 17, to: 19},
  {id: 'night', from: 19, to: 5},
];

function phaseForHour(hour) {
  const found = PHASES.find((p) =>
    p.from < p.to ? hour >= p.from && hour < p.to : hour >= p.from || hour < p.to
  );
  return found ? found.id : 'night';
}

function useTimeOfDay() {
  const [phase, setPhase] = React.useState(() => phaseForHour(new Date().getHours()));
  React.useEffect(() => {
    const tick = window.setInterval(() => setPhase(phaseForHour(new Date().getHours())), 60000);
    return () => window.clearInterval(tick);
  }, []);
  return phase;
}

const CHANNEL = 'gala-backdrop';
const STORAGE_KEY = 'gala-backdrop:scene';
const TRACK_KEY = 'gala-backdrop:track';
const PAUSE_KEY = 'gala-backdrop:paused';
const isScene = (id) => scenes.some((s) => s.id === id);

/* Keeps the scene in sync across every tab of this page, without a server. */
function useGalaChannel() {
  const [scene, setScene] = React.useState(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      return isScene(saved) ? saved : scenes[0].id;
    } catch {
      return scenes[0].id;
    }
  });
  const [trackKey, setTrackKey] = React.useState(() => {
    try {
      return window.localStorage.getItem(TRACK_KEY) || '';
    } catch {
      return '';
    }
  });
  const [paused, setPaused] = React.useState(() => {
    try {
      return window.localStorage.getItem(PAUSE_KEY) === '1';
    } catch {
      return false;
    }
  });
  const [volume, setVolume] = React.useState(readVolume);
  const [backdropLive, setBackdropLive] = React.useState(false);
  const channel = React.useRef(null);
  const lastPing = React.useRef(0);
  const sceneRef = React.useRef(scene);
  sceneRef.current = scene;

  React.useEffect(() => {
    let bc = null;
    try {
      bc = new BroadcastChannel(CHANNEL);
      channel.current = bc;
    } catch {
      channel.current = null;
    }
    const apply = (id) => {
      if (isScene(id)) setScene(id);
    };
    const onMessage = (e) => {
      const data = e.data;
      if (!data || typeof data !== 'object') return;
      if (data.type === 'scene') apply(data.scene);
      if (data.type === 'track') setTrackKey(typeof data.track === 'string' ? data.track : '');
      if (data.type === 'paused') setPaused(!!data.paused);
      if (data.type === 'volume') setVolume(clampVolume(Number(data.volume) || 0));
      if (data.type === 'ping') {
        lastPing.current = Date.now();
        setBackdropLive(true);
      }
    };
    const onStorage = (e) => {
      if (e.key === STORAGE_KEY && e.newValue) apply(e.newValue);
      if (e.key === TRACK_KEY) setTrackKey(e.newValue || '');
      if (e.key === PAUSE_KEY) setPaused(e.newValue === '1');
      if (e.key === VOLUME_KEY) setVolume(readVolume());
    };
    if (bc) bc.addEventListener('message', onMessage);
    window.addEventListener('storage', onStorage);
    const tick = window.setInterval(() => {
      if (Date.now() - lastPing.current > 6000) setBackdropLive(false);
    }, 2000);
    return () => {
      if (bc) {
        bc.removeEventListener('message', onMessage);
        bc.close();
      }
      window.removeEventListener('storage', onStorage);
      window.clearInterval(tick);
    };
  }, []);

  const select = React.useCallback((id) => {
    if (!isScene(id)) return;
    setScene(id);
    try {
      window.localStorage.setItem(STORAGE_KEY, id);
    } catch {
      /* private mode — the broadcast below still works */
    }
    channel.current?.postMessage({type: 'scene', scene: id});
  }, []);

  const selectTrack = React.useCallback((key) => {
    setTrackKey(key);
    try {
      window.localStorage.setItem(TRACK_KEY, key);
    } catch {
      /* private mode — the broadcast below still works */
    }
    channel.current?.postMessage({type: 'track', track: key});
  }, []);

  const pauseMusic = React.useCallback((value) => {
    setPaused(value);
    try {
      window.localStorage.setItem(PAUSE_KEY, value ? '1' : '0');
    } catch {
      /* private mode — the broadcast below still works */
    }
    channel.current?.postMessage({type: 'paused', paused: value});
  }, []);

  const changeVolume = React.useCallback((value) => {
    const v = clampVolume(value);
    setVolume(v);
    try {
      window.localStorage.setItem(VOLUME_KEY, String(Math.round(v * 100)));
    } catch {
      /* private mode — the broadcast below still works */
    }
    channel.current?.postMessage({type: 'volume', volume: v});
  }, []);

  const broadcast = React.useCallback((message) => {
    channel.current?.postMessage(message);
  }, []);

  return {
    scene,
    select,
    trackKey,
    selectTrack,
    paused,
    pauseMusic,
    volume,
    changeVolume,
    backdropLive,
    broadcast,
  };
}

function useFullscreen() {
  const [full, setFull] = React.useState(false);
  React.useEffect(() => {
    const onChange = () => setFull(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', onChange);
    return () => document.removeEventListener('fullscreenchange', onChange);
  }, []);
  async function toggle() {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch {
      /* fullscreen can be blocked by the browser */
    }
  }
  return [full, toggle];
}

/* Music folders from YEP_music/: a scene may hold a whole playlist.
   The files live in public/music/<folder>/. */
const MUSIC = {
  landing: {
    label: 'Landing',
    tracks: [
      {
        title: 'Golden Hour',
        artist: 'JVKE · piano cover',
        file: 'music/landing/golden-hour.mp3',
      },
      {
        title: 'Until I Found You',
        artist: 'Stephen Sanchez · piano cover',
        file: 'music/landing/until-i-found-you.mp3',
      },
      {
        title: 'Enchanted',
        artist: 'Taylor Swift · piano cover',
        file: 'music/landing/enchanted.mp3',
      },
      {
        title: 'Golden Brown',
        artist: 'The Stranglers',
        file: 'music/landing/golden-brown.mp3',
      },
    ],
  },
  runaway: {
    label: 'Runaway',
    tracks: [
      {
        title: 'Waiting For Love',
        artist: 'Avicii',
        file: 'music/runaway/01-waiting-for-love.mp3',
      },
      {
        title: 'High on Life',
        artist: 'Martin Garrix · Bonn',
        file: 'music/runaway/02-high-on-life.mp3',
      },
      {
        title: 'If I Lose Myself',
        artist: 'Alesso · OneRepublic',
        file: 'music/runaway/03-if-i-lose-myself.mp3',
      },
      {
        title: 'Beautiful Now',
        artist: 'Zedd · Jon Bellion',
        file: 'music/runaway/04-beautiful-now.mp3',
      },
      {
        title: 'Clarity',
        artist: 'Zedd · Foxes',
        file: 'music/runaway/05-clarity.mp3',
      },
    ],
  },
  arrival: {
    label: 'Arrival',
    tracks: [
      {
        title: 'If You Love Me for Me',
        artist: 'Barbie as the Princess and the Pauper',
        file: 'music/arrival/01-if-you-love-me-for-me.mp3',
      },
      {
        title: 'Right Here in My Arms',
        artist: 'Barbie as the Island Princess',
        file: 'music/arrival/02-right-here-in-my-arms.mp3',
      },
      {
        title: 'Dance of the Sugar Plum Fairy',
        artist: 'Tchaikovsky',
        file: 'music/arrival/03-sugar-plum-fairy.mp3',
      },
      {
        title: 'Whispers of Starlight',
        artist: 'Waltz instrumental',
        file: 'music/arrival/04-whispers-of-starlight.mp3',
      },
      {
        title: 'Written in Your Heart',
        artist: 'Barbie as the Princess and the Pauper',
        file: 'music/arrival/05-written-in-your-heart.mp3',
      },
    ],
  },
  cotillion: {
    label: 'Cotillion',
    tracks: [
      {
        title: 'Merry-Go-Round of Life',
        artist: 'Joe Hisaishi · Howl’s Moving Castle',
        file: 'music/cotillion/01-merry-go-round-of-life.mp3',
      },
    ],
  },
  dinner: {
    label: 'Dinner',
    tracks: [
      {
        title: 'From the Start',
        artist: 'Laufey',
        file: 'music/dinner/01-from-the-start.mp3',
      },
      {
        title: 'Let You Break My Heart Again',
        artist: 'Laufey · Philharmonia Orchestra',
        file: 'music/dinner/02-let-you-break-my-heart-again.mp3',
      },
      {
        title: 'Can’t Help Falling in Love',
        artist: 'Elvis Presley',
        file: 'music/dinner/03-cant-help-falling-in-love.mp3',
      },
      {
        title: 'Like the Movies',
        artist: 'Laufey',
        file: 'music/dinner/04-like-the-movies.mp3',
      },
      {
        title: 'Valentine',
        artist: 'Laufey',
        file: 'music/dinner/05-valentine.mp3',
      },
    ],
  },
  dancing: {
    label: 'Dance for All',
    tracks: [
      {
        title: 'Dance the Night',
        artist: 'Dua Lipa',
        file: 'music/dancing/01-dance-the-night.mp3',
      },
      {
        title: 'Levitating',
        artist: 'Dua Lipa',
        file: 'music/dancing/02-levitating.mp3',
      },
      {
        title: 'September',
        artist: 'Earth, Wind & Fire',
        file: 'music/dancing/03-september.mp3',
      },
      {
        title: 'Fireball',
        artist: 'Pitbull · John Ryan',
        file: 'music/dancing/04-fireball.mp3',
      },
      {
        title: 'Shut Up and Dance',
        artist: 'WALK THE MOON',
        file: 'music/dancing/05-shut-up-and-dance.mp3',
      },
    ],
  },
};

const DEFAULT_VOLUME = 0.55;
const VOLUME_KEY = 'gala-backdrop:volume';

const clampVolume = (v) => Math.min(1, Math.max(0, v));

function readVolume() {
  try {
    const raw = window.localStorage.getItem(VOLUME_KEY);
    const v = raw == null ? NaN : Number(raw);
    if (!Number.isFinite(v)) return DEFAULT_VOLUME;
    return clampVolume(v / 100);
  } catch {
    return DEFAULT_VOLUME;
  }
}

/* The remote saves the chosen song as "scene:index". */
function trackIndexFor(sceneId, trackKey) {
  const set = MUSIC[sceneId];
  if (!set) return 0;
  const [key, value] = String(trackKey || '').split(':');
  const i = key === sceneId ? Number(value) : 0;
  return set.tracks[i] ? i : 0;
}

/* Plays the scene's track with a soft fade. Browsers block sound until the
   page has been clicked, so a "Tap for sound" button appears if playback
   is refused. */
function useSceneMusic(track, paused, volume) {
  const audioRef = React.useRef(null);
  const rampRef = React.useRef(0);
  const [blocked, setBlocked] = React.useState(false);
  const file = track ? track.file : null;
  const volRef = React.useRef(volume);
  volRef.current = volume;
  const fileRef = React.useRef(file);
  fileRef.current = file;

  const fadeTo = React.useCallback((target, ms, done) => {
    const el = audioRef.current;
    if (!el) return;
    window.clearInterval(rampRef.current);
    if (ms <= 0) {
      el.volume = target;
      if (done) done();
      return;
    }
    const from = el.volume;
    const start = performance.now();
    rampRef.current = window.setInterval(() => {
      const t = Math.min(1, (performance.now() - start) / ms);
      el.volume = Math.max(0, Math.min(1, from + (target - from) * t));
      if (t >= 1) {
        window.clearInterval(rampRef.current);
        if (done) done();
      }
    }, 40);
  }, []);

  const start = React.useCallback(() => {
    const el = audioRef.current;
    const want = fileRef.current;
    if (!el || !want) return;
    if (!(el.getAttribute('src') || '').endsWith(want)) {
      el.src = `${import.meta.env.BASE_URL}${want}`;
      el.volume = 0;
    } else if (el.paused) {
      el.volume = 0;
    }
    let attempt = null;
    try {
      attempt = el.play();
    } catch {
      attempt = null;
    }
    if (attempt && attempt.then) {
      attempt
        .then(() => {
          setBlocked(false);
          fadeTo(volRef.current, 2200);
        })
        .catch(() => setBlocked(true));
    } else {
      fadeTo(volRef.current, 2200);
    }
  }, [fadeTo]);

  React.useEffect(() => {
    const el = audioRef.current;
    if (!el) return;
    if (!file) {
      fadeTo(0, 900, () => {
        el.pause();
        try {
          el.currentTime = 0;
        } catch {
          /* not loaded yet — nothing to rewind */
        }
      });
      return;
    }
    if (paused) {
      /* stay on the same spot in the song, ready for the resume */
      fadeTo(0, 400, () => el.pause());
      return;
    }
    /* another song from the same part: fade the old one, then swap */
    if (!el.paused && !(el.getAttribute('src') || '').endsWith(file)) {
      fadeTo(0, 500, start);
    } else {
      start();
    }
  }, [file, paused, start, fadeTo]);

  /* the slider moves the level while the song plays */
  React.useEffect(() => {
    const el = audioRef.current;
    if (!el || el.paused) return;
    fadeTo(volume, 250);
  }, [volume, fadeTo]);

  React.useEffect(() => () => window.clearInterval(rampRef.current), []);

  return {audioRef, blocked, enableSound: start};
}

/* ---------- decorative pieces ---------- */

function Curtain({right = false}) {
  const gradientId = right ? 'curtain-right' : 'curtain-left';
  return (
    <svg
      className={`curtain ${right ? 'curtain--right' : 'curtain--left'}`}
      viewBox="0 0 300 900"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="0">
          <stop stopColor="#2b0208" />
          <stop offset=".28" stopColor="#7d0817" />
          <stop offset=".5" stopColor="#c0182c" />
          <stop offset=".68" stopColor="#7a0614" />
          <stop offset=".88" stopColor="#4a030c" />
          <stop offset="1" stopColor="#250207" />
        </linearGradient>
        <linearGradient id={`${gradientId}-shade`} x1="0" y1="0" x2="1" y2="0">
          <stop stopColor="#000" stopOpacity=".6" />
          <stop offset=".32" stopColor="#000" stopOpacity="0" />
          <stop offset=".68" stopColor="#000" stopOpacity=".08" />
          <stop offset="1" stopColor="#000" stopOpacity=".5" />
        </linearGradient>
      </defs>
      <path d="M0 0H300Q280 245 90 425Q130 610 235 900H0Z" fill={`url(#${gradientId})`} />
      {[35, 80, 125, 170, 215, 260].map((x, i) => (
        <path
          key={x}
          d={`M${x} 0 Q${x * 0.85} 260 ${70 + i * 4} 425 Q${80 + i * 12} 650 ${30 + i * 35} 900`}
          fill="none"
          stroke={i % 2 ? '#ff5260' : '#430511'}
          strokeOpacity=".35"
          strokeWidth="18"
        />
      ))}
      <path d="M0 407 Q50 448 100 425" fill="none" stroke="#eac15c" strokeWidth="12" />
      <path d="M0 416 Q50 457 100 434" fill="none" stroke="#a76b20" strokeWidth="3" />
      <path d="M20 0 Q16 220 12 440 Q10 660 8 900" fill="none" stroke="#ff8a92" strokeOpacity=".18" strokeWidth="9" />
      <path d="M0 898 H238" fill="none" stroke="#c9a24a" strokeOpacity=".65" strokeWidth="4" />
      <path
        d="M0 0H300Q280 245 90 425Q130 610 235 900H0Z"
        fill={`url(#${gradientId}-shade)`}
      />
    </svg>
  );
}

/* the scalloped swag that closes the top of the proscenium */
function Valance() {
  const swags = 8;
  const width = 1600;
  const step = width / swags;
  let edge = `M${width} 34`;
  for (let i = swags; i > 0; i -= 1) {
    const x = (i - 1) * step;
    edge += ` Q${x + step / 2} 124 ${x} 34`;
  }
  return (
    <svg
      className="valance"
      viewBox={`0 0 ${width} 124`}
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="swag-fill" x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="#8f0d1e" />
          <stop offset=".55" stopColor="#5b0814" />
          <stop offset="1" stopColor="#2c040a" />
        </linearGradient>
      </defs>
      <path
        d={`M0 0H${width}V34${edge.replace(`M${width} 34`, '')}L0 0Z`}
        fill="url(#swag-fill)"
      />
      <path d={edge} fill="none" stroke="#eac15c" strokeWidth="7" strokeOpacity=".85" />
      <path d={edge} fill="none" stroke="#8a5f16" strokeWidth="2" strokeOpacity=".7" />
    </svg>
  );
}

/* shafts of warm light fanning down from the chandelier */
function Beams() {
  const rays = [
    {rot: '-17deg', w: '30%', o: 0.42},
    {rot: '-6deg', w: '23%', o: 0.58},
    {rot: '6deg', w: '25%', o: 0.52},
    {rot: '17deg', w: '30%', o: 0.38},
  ];
  return (
    <div className="beams" aria-hidden="true">
      {rays.map((r, i) => (
        <span
          key={r.rot}
          style={{
            '--rot': r.rot,
            '--w': r.w,
            '--o': r.o,
            '--delay': `${-i * 2.4}s`,
          }}
        />
      ))}
    </div>
  );
}

/* out-of-focus lights drifting in front of the stage for depth of field */
function Bokeh() {
  const dots = [
    {l: 5, t: 64, s: 9, o: 0.16, d: 26},
    {l: 15, t: 80, s: 6, o: 0.12, d: 33},
    {l: 27, t: 56, s: 4.5, o: 0.1, d: 22},
    {l: 39, t: 87, s: 7, o: 0.13, d: 30},
    {l: 61, t: 85, s: 5.5, o: 0.11, d: 27},
    {l: 73, t: 59, s: 5, o: 0.1, d: 29},
    {l: 84, t: 76, s: 8, o: 0.15, d: 35},
    {l: 94, t: 48, s: 4, o: 0.09, d: 24},
  ];
  return (
    <div className="bokeh" aria-hidden="true">
      {dots.map((d, i) => (
        <i
          key={d.l}
          style={{
            left: `${d.l}%`,
            top: `${d.t}%`,
            width: `${d.s}vh`,
            height: `${d.s}vh`,
            '--o': d.o,
            '--dur': `${d.d}s`,
            '--delay': `${-i * 3.1}s`,
          }}
        />
      ))}
    </div>
  );
}

function Chandelier() {
  return (
    <svg className="chandelier" viewBox="0 0 400 230" aria-hidden="true">
      <defs>
        <radialGradient id="chan-glow">
          <stop stopColor="#ffeec2" stopOpacity=".38" />
          <stop offset=".55" stopColor="#ffd98a" stopOpacity=".14" />
          <stop offset="1" stopColor="#ffcb6a" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="chan-flame">
          <stop stopColor="#fffbe6" />
          <stop offset=".4" stopColor="#ffe3a0" stopOpacity=".75" />
          <stop offset="1" stopColor="#ffc766" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="200" cy="128" r="168" fill="url(#chan-glow)" />
      {[55, 105, 150, 250, 295, 345].map((x) => (
        <circle key={`glow-${x}`} cx={x} cy="70" r="26" fill="url(#chan-flame)" />
      ))}
      <g fill="none" stroke="#fff1bf" strokeWidth="2.5">
        <path d="M200 0V150 M180 32Q200 5 220 32L200 55Z M200 42Q130 85 125 145M200 42Q270 85 275 145" />
        {[55, 105, 150, 250, 295, 345].map((x) => (
          <g key={x}>
            <path d={`M200 145 Q${x} 210 ${x} 100 V78`} />
            <path d={`M${x - 12} 100H${x + 12}`} />
            <ellipse cx={x} cy="70" rx="5" ry="10" fill="#fff6d4" />
            <path d={`M${x} 110 Q${x} 190 200 195`} strokeDasharray="2 6" />
          </g>
        ))}
        <path d="M125 145Q200 220 275 145M150 175Q200 225 250 175" strokeDasharray="2 5" />
        <path d="M200 195l-7 14 7 14 7-14Z" fill="#fff4cc" />
      </g>
      <g fill="none" stroke="#ffe9b8" strokeOpacity=".55" strokeWidth="1.4">
        <ellipse cx="200" cy="146" rx="88" ry="16" />
        <ellipse cx="200" cy="186" rx="52" ry="11" />
        {[80, 120, 160, 240, 280, 320].map((x) => (
          <path key={`drop-${x}`} d={`M${x} 112 V142`} strokeDasharray="1.5 5" />
        ))}
      </g>
    </svg>
  );
}

function Logo({file, label}) {
  const [missing, setMissing] = React.useState(false);
  return (
    <div className="event-logo">
      {missing ? (
        <span>{label}</span>
      ) : (
        <img
          src={`${import.meta.env.BASE_URL}logos/${file}`}
          alt={label}
          onError={() => setMissing(true)}
        />
      )}
    </div>
  );
}

/* a small steady random number, so every star keeps its own place */
function seeded(seed, n) {
  const v = Math.sin((seed + n) * 12.9898) * 43758.5453;
  return v - Math.floor(v);
}

function Stars({depth = 'far'}) {
  const far = depth === 'far';
  /* five sizes from a pin prick to a wide glint, so the sky has depth */
  const sizes = far ? [1.6, 2.1, 2.7, 3.5, 4.8] : [2.4, 3.2, 4.2, 5.4, 7];
  const count = far ? 110 : 58;
  const base = far ? 0 : 500;
  return (
    <div className={`stars stars--${depth}`} aria-hidden="true">
      {Array.from({length: count}, (_, i) => {
        const seed = i + base;
        const size = sizes[Math.floor(seeded(seed, 1) * sizes.length)];
        return (
          <i
            key={seed}
            style={{
              left: `${(seeded(seed, 2) * 100).toFixed(2)}%`,
              top: `${(seeded(seed, 3) * 94).toFixed(2)}%`,
              width: size,
              height: size,
              opacity: 0.45 + seeded(seed, 5) * 0.55,
              boxShadow:
                size >= 4.2
                  ? '0 0 12px 3px rgba(186, 216, 255, .7)'
                  : size >= 3
                    ? '0 0 8px 2px rgba(182, 215, 255, .55)'
                    : undefined,
              animationDelay: `${-(seeded(seed, 4) * 6).toFixed(2)}s`,
              animationDuration: `${(far ? 4.4 : 2.4) + seeded(seed, 6) * 2.6}s`,
            }}
          />
        );
      })}
    </div>
  );
}

/* soft snow, slow and light, so it reads as Christmas and not as noise */
function Snow() {
  const flakes = React.useMemo(
    () =>
      Array.from({length: 58}, (_, i) => {
        const size = 2 + seeded(i + 9, 1) * 8;
        return {
          key: i,
          left: `${(seeded(i + 9, 2) * 100).toFixed(2)}%`,
          size: `${size.toFixed(1)}px`,
          dur: `${(15 + seeded(i + 9, 3) * 17).toFixed(1)}s`,
          delay: `${(-seeded(i + 9, 4) * 32).toFixed(1)}s`,
          sway: `${(3.2 + seeded(i + 9, 5) * 4.4).toFixed(1)}s`,
          drift: `${((seeded(i + 9, 6) - 0.5) * 70).toFixed(0)}px`,
          o: (0.3 + seeded(i + 9, 7) * 0.55).toFixed(2),
        };
      }),
    []
  );

  return (
    <div className="snow" aria-hidden="true">
      {flakes.map((f) => (
        <i
          key={f.key}
          style={{
            left: f.left,
            width: f.size,
            height: f.size,
            '--dur': f.dur,
            '--delay': f.delay,
            '--sway': f.sway,
            '--drift': f.drift,
            '--o': f.o,
          }}
        />
      ))}
    </div>
  );
}

/* the night country past the balustrade: two ridges, then a pine line */
function Scenery() {
  return (
    <svg
      className="scenery"
      viewBox="0 0 1200 160"
      preserveAspectRatio="none"
      overflow="visible"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="ridge-far" x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="#48609a" />
          <stop offset="1" stopColor="#22345a" />
        </linearGradient>
        <linearGradient id="ridge-near" x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="#2b3f68" />
          <stop offset="1" stopColor="#101c31" />
        </linearGradient>
      </defs>
      <path
        d="M0 108 L96 62 L168 92 L246 44 L330 84 L402 60 L470 90 L560 40 L640 82 L722 56 L800 88 L884 50 L966 86 L1050 62 L1128 90 L1200 72 L1200 160 L0 160 Z"
        fill="url(#ridge-far)"
        opacity=".82"
      />
      <path
        d="M0 128 L72 100 L140 120 L212 86 L286 118 L360 98 L432 124 L510 82 L590 118 L664 100 L740 122 L818 92 L892 120 L968 102 L1044 124 L1124 100 L1200 118 L1200 160 L0 160 Z"
        fill="url(#ridge-near)"
        opacity=".9"
      />
      {Array.from({length: 52}, (_, i) => {
        const x = i * 23 + seeded(i, 8) * 10;
        const h = 22 + seeded(i, 9) * 52;
        const w = 6 + seeded(i, 10) * 6;
        return (
          <path
            key={i}
            d={`M${x - w} 160 L${x} ${160 - h} L${x + w} 160 Z`}
            fill="#081120"
            opacity=".86"
          />
        );
      })}
      <rect x="0" y="128" width="1200" height="32" fill="#060d18" opacity=".45" />
    </svg>
  );
}

/* red carpet whose gold border follows its slanted edges */
function Carpet() {
  return (
    <svg className="carpet" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id="carpet-red" x1="0" y1="0" x2="1" y2="0">
          <stop stopColor="#6d0812" />
          <stop offset=".3" stopColor="#ad1120" />
          <stop offset=".5" stopColor="#d01f33" />
          <stop offset=".72" stopColor="#a30f1c" />
          <stop offset="1" stopColor="#650711" />
        </linearGradient>
        <linearGradient id="carpet-sheen" x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="#fff" stopOpacity=".18" />
          <stop offset=".6" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
      </defs>
      <polygon
        points="27,0 73,0 100,100 0,100"
        fill="url(#carpet-red)"
        stroke="#e8c069"
        strokeWidth="3"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
      <polygon points="27,0 73,0 100,100 0,100" fill="url(#carpet-sheen)" />
    </svg>
  );
}

/* soft falling dust and star glints */
function Falling({front = false}) {
  const count = front ? 26 : 84;
  const bits = React.useMemo(
    () =>
      Array.from({length: count}, (_, i) => {
        const seed = i + (front ? 100 : 0);
        const rand = (n) => {
          const v = Math.sin((seed + n) * 12.9898) * 43758.5453;
          return v - Math.floor(v);
        };
        const star = i % 6 === (front ? 2 : 4);
        const size = star ? 7 + rand(2) * 5 : 1.4 + rand(2) * 2.2;
        return {
          key: seed,
          left: `${rand(1) * 100}%`,
          size,
          dur: star ? 18 + rand(3) * 12 : 8 + rand(3) * 8,
          delay: -rand(4) * 44,
          drift: (rand(5) - 0.5) * 140,
          opacity: star ? 0.32 + rand(6) * 0.28 : 0.2 + rand(6) * 0.48,
          star,
        };
      }),
    [count, front]
  );

  return (
    <div className={`fall ${front ? 'fall--front' : ''}`} aria-hidden="true">
      {bits.map((b) => (
        <i
          key={b.key}
          className={b.star ? 'mote mote--star' : 'mote'}
          style={{
            left: b.left,
            width: `${b.size}px`,
            height: `${b.size}px`,
            fontSize: `${b.size}px`,
            '--dur': `${b.dur}s`,
            '--delay': `${b.delay}s`,
            '--drift': `${b.drift}px`,
            '--o': b.opacity,
          }}
        >
          {b.star ? '✦' : ''}
        </i>
      ))}
    </div>
  );
}

/* the couple artwork, centred on the stage */
function Couple() {
  return (
    <div className="couple">
      <img src={`${import.meta.env.BASE_URL}images/couple.webp`} alt="" />
    </div>
  );
}

/* ---------- backdrop ---------- */

function Scene({scene, active}) {
  /* `hero` parts use the full title card, like the landing backdrop */
  const hero = !!scene.hero;
  return (
    <section
      className={`scene ${hero ? 'scene--landing' : 'scene--chapter'} ${
        active ? 'is-active' : ''
      }`}
      aria-hidden={!active}
    >
      <div className="event-copy">
        {hero ? (
          <>
            <div className="event-logos">
              <Logo file="owwa.svg" label="OWWA" />
              <Logo file="bagong-pilipinas.png" label="Bagong Pilipinas" />
            </div>
            <div className="year">{event.year}</div>
            <h1>
              {event.title.map((line) => (
                <span className="block" key={line}>
                  {line}
                </span>
              ))}
            </h1>
            <div className="ornament">✦</div>
            <p className="date">{event.date}</p>
          </>
        ) : (
          <>
            <h1>{scene.title}</h1>
            <div className="ornament">✦</div>
            <p className="theme">{scene.note}</p>
            <p className="date">{scene.idxLabel}</p>
          </>
        )}
      </div>
    </section>
  );
}

function Backdrop() {
  const {scene, trackKey, paused, volume, broadcast} = useGalaChannel();
  const [full, toggleFull] = useFullscreen();
  const phase = useTimeOfDay();
  const currentPart = scenes.find((s) => s.id === scene);
  const playlist = MUSIC[scene] || null;
  /* parts marked `noAutoplay` stay silent until the remote picks a song */
  const picked = typeof trackKey === 'string' && trackKey.startsWith(`${scene}:`);
  const trackIndex = currentPart?.noAutoplay && !picked ? -1 : trackIndexFor(scene, trackKey);
  const currentTrack = playlist && trackIndex >= 0 ? playlist.tracks[trackIndex] : null;
  const {audioRef, blocked, enableSound} = useSceneMusic(currentTrack, paused, volume);

  React.useEffect(() => {
    broadcast({type: 'ping'});
    const ping = window.setInterval(() => broadcast({type: 'ping'}), 2000);
    return () => window.clearInterval(ping);
  }, [broadcast]);

  return (
    <main className="stage" data-phase={phase}>
      <div className="sky" aria-hidden="true">
        {PHASES.map((p) => (
          <div
            key={p.id}
            className={`sky-layer sky-layer--${p.id} ${p.id === phase ? 'is-on' : ''}`}
          />
        ))}
      </div>
      <div className="wall-texture" aria-hidden="true" />
      <div className="wall-ornament" aria-hidden="true" />
      <Stars depth="far" />
      <Stars depth="near" />
      <Falling />
      <Snow />
      <div className="haze" aria-hidden="true" />
      <div className="lights" aria-hidden="true">
        {[9, 19, 31, 69, 81, 91].map((x, i) => (
          <span
            key={x}
            style={{
              left: `${x}%`,
              height: `${9 + (i % 3) * 4}vh`,
              '--swing': `${5 + (i % 3) * 1.4}s`,
              '--delay': `${-i * 1.7}s`,
            }}
          />
        ))}
      </div>
      <Beams />
      <Chandelier />
      <div className="floor" />
      <div className="moon" aria-hidden="true" />
      <Scenery />
      <Carpet />
      <div className="footlights" aria-hidden="true">
        {Array.from({length: 11}, (_, i) => (
          <i key={i} />
        ))}
      </div>
      <div className="rail" aria-hidden="true">
        <div className="rail-top" />
        <div className="balusters">
          {Array.from({length: 22}, (_, i) => (
            <svg key={i} viewBox="0 0 40 100" preserveAspectRatio="none">
              <path
                d="M5 0H35V8Q12 25 27 43Q39 57 22 78L34 92V100H6V92L18 78Q1 57 13 43Q28 25 5 8Z"
                fill="#f1eee7"
              />
            </svg>
          ))}
        </div>
        <div className="rail-top" />
      </div>

      <div className="couple-halo" aria-hidden="true" />
      <Couple />
      <div className="vignette" aria-hidden="true" />
      <div className="proscenium" aria-hidden="true" />

      <div className="scenes">
        {scenes.map((s) => (
          <Scene key={s.id} scene={s} active={s.id === scene} />
        ))}
      </div>

      <Falling front />
      <Bokeh />

      <Curtain />
      <Curtain right />
      <Valance />
      <div className="grain" aria-hidden="true" />

      <audio ref={audioRef} loop preload="auto" />

      <div className="stage-tools">
        {blocked && (
          <button className="stage-btn stage-btn--sound" onClick={enableSound}>
            ♫ Tap for sound
          </button>
        )}
        <a className="stage-btn" href="#/remote" target="_blank" rel="noreferrer">
          Remote
        </a>
        <button
          className="stage-btn"
          onClick={toggleFull}
          aria-label={full ? 'Exit fullscreen' : 'Enter fullscreen'}
        >
          {full ? 'Exit fullscreen' : 'Fullscreen ⛶'}
        </button>
      </div>
    </main>
  );
}

/* ---------- remote ---------- */

/* One song list, used by the main remote and the music remote. */
function TrackList({playlist, trackIndex, onPick}) {
  return (
    <ol className="track-list">
      {playlist.tracks.map((t, i) => (
        <li key={t.file}>
          <button
            className={`track ${i === trackIndex ? 'is-active' : ''}`}
            onClick={() => onPick(i)}
            aria-pressed={i === trackIndex}
          >
            <span className="track-num">{String(i + 1).padStart(2, '0')}</span>
            <span className="track-meta">
              <span className="track-title">{t.title}</span>
              <span className="track-artist">{t.artist}</span>
            </span>
            <span className="track-flag">{i === trackIndex ? 'Now' : 'Play'}</span>
          </button>
        </li>
      ))}
    </ol>
  );
}

/* the wall clock, so the host can see the real time on stage */
function useClock() {
  const [now, setNow] = React.useState(() => new Date());
  React.useEffect(() => {
    const tick = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(tick);
  }, []);
  return now;
}

function Remote() {
  const {
    scene,
    select,
    trackKey,
    selectTrack,
    paused,
    pauseMusic,
    volume,
    changeVolume,
    backdropLive,
  } = useGalaChannel();
  const current = scenes.find((s) => s.id === scene) ?? scenes[0];
  const playlist = MUSIC[scene] || null;
  const picked = typeof trackKey === 'string' && trackKey.startsWith(`${scene}:`);
  const trackIndex =
    current.noAutoplay && !picked ? -1 : trackIndexFor(scene, trackKey);
  const now = useClock();
  const clockTime = now.toLocaleTimeString('en-PH', {
    hour: 'numeric',
    minute: '2-digit',
    second: '2-digit',
  });
  const clockDate = now.toLocaleDateString('en-PH', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });

  React.useEffect(() => {
    const step = (dir) => {
      const i = scenes.findIndex((s) => s.id === scene);
      select(scenes[(i + dir + scenes.length) % scenes.length].id);
    };
    const onKey = (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      /* arrows on the volume slider must not change the scene */
      if (e.target instanceof HTMLElement && e.target.closest('input, textarea, select')) return;
      const n = Number(e.key);
      if (n >= 1 && n <= 9) select(scenes[n - 1].id);
      if (e.key === 'ArrowRight') step(1);
      if (e.key === 'ArrowLeft') step(-1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [select, scene]);

  return (
    <main className="remote">
      <div className="remote-shell">
        <div className="remote-col remote-col--left">
        <p className="remote-brand">
          {event.host} · {event.year} Year-End Get Together
        </p>
        <h1 className="remote-title">Gala Remote</h1>
        <p className="remote-sub">One tab holds the backdrop, this one drives it.</p>

        <div className="remote-statusrow">
          <span className={`status ${backdropLive ? 'is-live' : ''}`}>
            <span className="status-dot" />
            {backdropLive ? 'Backdrop connected' : 'Backdrop not detected'}
          </span>
          <span className="now">
            Now showing <strong>{current.short}</strong>
            {current.time ? <span className="now-time"> · {current.time}</span> : null}
          </span>
          <span className="clock" aria-label={`Current time ${clockTime}`}>
            <strong>{clockTime}</strong>
            <em>{clockDate}</em>
          </span>
        </div>

        <div className="remote-grid">
          {scenes.map((s) => (
            <button
              key={s.id}
              className={`scene-card ${s.id === scene ? 'is-active' : ''}`}
              onClick={() => select(s.id)}
              aria-pressed={s.id === scene}
            >
              <span className="idx">{s.idxLabel}</span>
              <span className="name">{s.short}</span>
              <span className="cap">{s.time || 'Backdrop'}</span>
            </button>
          ))}
        </div>

        <div className="remote-foot">
          <a className="ghost-btn" href="#" target="_blank" rel="noreferrer">
            Open backdrop in a new tab
          </a>
          <a className="ghost-btn" href="#/judges" target="_blank" rel="noreferrer">
            Open judges’ page
          </a>
          <p className="remote-hint">
            Keys 1–9 jump ahead · arrows step through. Sound plays on the backdrop tab — tap “Tap
            for sound” there once if the browser blocks it.
          </p>
        </div>
        </div>

        <aside className="remote-col remote-col--right">
          <p className="remote-brand">Playlist</p>
          <h2 className="playlist-title">{current.short}</h2>
          {playlist ? (
            <>
              <p className="playlist-set">
                {playlist.label} · {playlist.tracks.length}{' '}
                {playlist.tracks.length === 1 ? 'song' : 'songs'}
              </p>
              <div className="playlist-actions">
                <button
                  className={`pill-btn ${paused ? 'is-paused' : ''}`}
                  onClick={() => pauseMusic(!paused)}
                  aria-pressed={paused}
                >
                  {paused ? '▶ Resume' : '❚❚ Pause'}
                </button>
              </div>
              <div className="volume-row">
                <label className="volume-label" htmlFor="music-volume">
                  Volume
                </label>
                <input
                  id="music-volume"
                  className="volume-slider"
                  type="range"
                  min="0"
                  max="100"
                  step="1"
                  value={Math.round(volume * 100)}
                  onChange={(e) => changeVolume(Number(e.target.value) / 100)}
                />
                <span className="volume-value">{Math.round(volume * 100)}</span>
              </div>
              <TrackList
                playlist={playlist}
                trackIndex={trackIndex}
                onPick={(i) => {
                  selectTrack(`${scene}:${i}`);
                  if (paused) pauseMusic(false);
                }}
              />
              <p className="playlist-hint">
                {current.noAutoplay
                  ? 'No song starts on its own for this part. Pick one above to play it.'
                  : 'This song plays with the selected backdrop.'}
              </p>
            </>
          ) : (
            <p className="playlist-empty">
              No music for this part yet. Add a folder to <code>public/music/</code> and list it in{' '}
              <code>MUSIC</code>.
            </p>
          )}
        </aside>
      </div>
    </main>
  );
}

/* ---------- judges ---------- */

/* The score sheet is in judges.jsx. */

function routeName() {
  const hash = window.location.hash.replace(/^#\/?/, '').replace(/\/$/, '');
  const path = window.location.pathname;
  if (hash === 'remote' || /\/remote\/?$/.test(path)) return 'remote';
  if (hash === 'judges' || /\/judges\/?$/.test(path)) return 'judges';
  return 'backdrop';
}

/* Reuse the root across hot reloads; a second createRoot() on the same
   container leaves a stale root whose click handlers never fire. */
const container = document.getElementById('root');
const root = container.__galaRoot || (container.__galaRoot = createRoot(container));

function renderRoute() {
  const name = routeName();
  if (name === 'remote') root.render(<Remote />);
  else if (name === 'judges') root.render(<JudgePage event={event} />);
  else root.render(<Backdrop />);
}

renderRoute();
window.addEventListener('hashchange', renderRoute);
