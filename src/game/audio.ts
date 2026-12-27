import { asset } from "./asset";

const CACHE_BUST = "audio2";
const SETTINGS_KEY = "bmm-audio-settings";
const THEME_FADE = 1.2;
const STAGE_FADE = 0.85;
const STING_DUCK = 0.22;

export type MusicId =
  | "theme"
  | "canyon"
  | "deep"
  | "boss"
  | "final"
  | "victory"
  | "vanTheft";

export type SfxId =
  | "sfx_grok_blaster"
  | "sfx_goblin_blaster"
  | "sfx_wpn_homing"
  | "sfx_wpn_pulse"
  | "sfx_wpn_beam"
  | "sfx_wpn_spread"
  | "sfx_wpn_charge"
  | "sfx_wpn_nova"
  | "sfx_wpn_ricochet"
  | "sfx_jump"
  | "sfx_double_jump"
  | "sfx_goblin_flutter"
  | "sfx_land_light"
  | "sfx_land_heavy"
  | "sfx_jetpack_start"
  | "sfx_jetpack_loop"
  | "sfx_jetpack_stop"
  | "sfx_dash_whoosh"
  | "sfx_hero_hurt"
  | "sfx_hero_death"
  | "sfx_shield_up"
  | "sfx_shield_hit"
  | "sfx_shield_break"
  | "sfx_prism_bounce"
  | "sfx_prism_charge"
  | "sfx_honey_squish"
  | "sfx_honey_caramelize"
  | "sfx_zip_grab"
  | "sfx_zip_vault"
  | "sfx_polarity_flip"
  | "sfx_thermal_geyser"
  | "sfx_seesaw_catapult"
  | "sfx_warp_portal"
  | "sfx_holo_bridge"
  | "sfx_spring"
  | "sfx_crate_break"
  | "sfx_enemy_shot"
  | "sfx_enemy_hit"
  | "sfx_enemy_ko"
  | "sfx_boss_hit"
  | "sfx_boss_phase"
  | "sfx_boss_telegraph"
  | "sfx_boss_lightning"
  | "sfx_boss_defeat"
  | "sfx_coin"
  | "sfx_ammo"
  | "sfx_health"
  | "sfx_power_seed"
  | "sfx_hex_seed"
  | "sfx_honey_bun"
  | "sfx_checkpoint"
  | "sfx_cage_clear"
  | "sfx_level_clear"
  | "sfx_ui_select"
  | "sfx_ui_confirm"
  | "sfx_ui_back"
  | "sfx_ui_pause"
  | "sfx_ui_deny"
  | "sfx_empty_click";

export type AudioSettings = {
  muted: boolean;
  musicOn: boolean;
  sfxOn: boolean;
  musicVolume: number;
  sfxVolume: number;
};

type PlayOpts = {
  volume?: number;
  rate?: number;
  loop?: boolean;
  vary?: boolean;
};

const MUSIC_FILES: Record<MusicId, string> = {
  theme: "audio/music/bird-mafia-theme.mp3",
  canyon: "audio/music/bgm_canyon_stage.mp3",
  deep: "audio/music/bgm_deep_canyon.mp3",
  boss: "audio/music/bgm_boss_battle.mp3",
  final: "audio/music/bgm_final_boss.mp3",
  victory: "audio/music/sting_victory.mp3",
  vanTheft: "audio/music/sting_van_theft.mp3",
};

const SFX_IDS: SfxId[] = [
  "sfx_grok_blaster",
  "sfx_goblin_blaster",
  "sfx_wpn_homing",
  "sfx_wpn_pulse",
  "sfx_wpn_beam",
  "sfx_wpn_spread",
  "sfx_wpn_charge",
  "sfx_wpn_nova",
  "sfx_wpn_ricochet",
  "sfx_jump",
  "sfx_double_jump",
  "sfx_goblin_flutter",
  "sfx_land_light",
  "sfx_land_heavy",
  "sfx_jetpack_start",
  "sfx_jetpack_loop",
  "sfx_jetpack_stop",
  "sfx_dash_whoosh",
  "sfx_hero_hurt",
  "sfx_hero_death",
  "sfx_shield_up",
  "sfx_shield_hit",
  "sfx_shield_break",
  "sfx_prism_bounce",
  "sfx_prism_charge",
  "sfx_honey_squish",
  "sfx_honey_caramelize",
  "sfx_zip_grab",
  "sfx_zip_vault",
  "sfx_polarity_flip",
  "sfx_thermal_geyser",
  "sfx_seesaw_catapult",
  "sfx_warp_portal",
  "sfx_holo_bridge",
  "sfx_spring",
  "sfx_crate_break",
  "sfx_enemy_shot",
  "sfx_enemy_hit",
  "sfx_enemy_ko",
  "sfx_boss_hit",
  "sfx_boss_phase",
  "sfx_boss_telegraph",
  "sfx_boss_lightning",
  "sfx_boss_defeat",
  "sfx_coin",
  "sfx_ammo",
  "sfx_health",
  "sfx_power_seed",
  "sfx_hex_seed",
  "sfx_honey_bun",
  "sfx_checkpoint",
  "sfx_cage_clear",
  "sfx_level_clear",
  "sfx_ui_select",
  "sfx_ui_confirm",
  "sfx_ui_back",
  "sfx_ui_pause",
  "sfx_ui_deny",
  "sfx_empty_click",
];

const WEAPON_SFX: Record<string, SfxId> = {
  homing: "sfx_wpn_homing",
  pulse: "sfx_wpn_pulse",
  beam: "sfx_wpn_beam",
  spread: "sfx_wpn_spread",
  charge: "sfx_wpn_charge",
  nova: "sfx_wpn_nova",
  ricochet: "sfx_wpn_ricochet",
};

const DEFAULT_SETTINGS: AudioSettings = {
  muted: false,
  musicOn: true,
  sfxOn: true,
  musicVolume: 0.72,
  sfxVolume: 0.82,
};

function audioUrl(path: string): string {
  return `${asset(path)}?v=${CACHE_BUST}`;
}

function clamp01(n: number): number {
  if (!Number.isFinite(n)) return 0;
  return Math.max(0, Math.min(1, n));
}

function loadSettings(): AudioSettings {
  if (typeof window === "undefined") return { ...DEFAULT_SETTINGS };
  try {
    const raw = window.localStorage.getItem(SETTINGS_KEY);
    if (!raw) return { ...DEFAULT_SETTINGS };
    const parsed = JSON.parse(raw) as Partial<AudioSettings>;
    return {
      muted: !!parsed.muted,
      musicOn: parsed.musicOn !== false,
      sfxOn: parsed.sfxOn !== false,
      musicVolume: clamp01(parsed.musicVolume ?? DEFAULT_SETTINGS.musicVolume),
      sfxVolume: clamp01(parsed.sfxVolume ?? DEFAULT_SETTINGS.sfxVolume),
    };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

function saveSettings(settings: AudioSettings) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    /* private mode / quota */
  }
}

export function musicForLevel(level: {
  operation?: number;
  boss?: boolean;
  epic?: boolean;
}): MusicId {
  const op = level.operation ?? 1;
  if (level.boss) {
    if (level.epic || op === 10) return "final";
    return "boss";
  }
  return op <= 3 ? "canyon" : "deep";
}

export function weaponSfx(weapon: string): SfxId {
  return WEAPON_SFX[weapon] ?? "sfx_wpn_homing";
}

class GameAudio {
  private ctx: AudioContext | null = null;
  private buffers = new Map<string, AudioBuffer>();
  private loading = new Map<string, Promise<AudioBuffer | null>>();
  private master: GainNode | null = null;
  private musicBus: GainNode | null = null;
  private sfxBus: GainNode | null = null;
  private musicSource: AudioBufferSourceNode | null = null;
  private musicGain: GainNode | null = null;
  private stingSource: AudioBufferSourceNode | null = null;
  private stingGain: GainNode | null = null;
  private themeEl: HTMLAudioElement | null = null;
  private themeSrc: MediaElementAudioSourceNode | null = null;
  private themeGain: GainNode | null = null;
  private themeFadeTimer: number | null = null;
  private jetLoop: AudioBufferSourceNode | null = null;
  private jetGain: GainNode | null = null;
  private jetActive = false;
  private unlocked = false;
  private currentMusic: MusicId | null = null;
  private pendingMusic: MusicId | null = null;
  private musicWanted = false;
  private ducked = false;
  private stingEndsAt = 0;
  private stingPending = false;
  private stingEpoch = 0;
  private backgrounded = false;
  private settings: AudioSettings = loadSettings();
  private listenersArmed = false;
  private settingsListeners = new Set<(s: AudioSettings) => void>();

  constructor() {
    if (typeof window !== "undefined") this.armLifecycle();
  }

  getSettings(): AudioSettings {
    return { ...this.settings };
  }

  subscribe(fn: (s: AudioSettings) => void): () => void {
    this.settingsListeners.add(fn);
    return () => this.settingsListeners.delete(fn);
  }

  private emitSettings() {
    const snap = this.getSettings();
    for (const fn of this.settingsListeners) fn(snap);
  }

  private persist() {
    saveSettings(this.settings);
    this.applyVolumes();
    this.emitSettings();
  }

  private musicAudible(): boolean {
    return !this.settings.muted && this.settings.musicOn && this.settings.musicVolume > 0.001;
  }

  private sfxAudible(): boolean {
    return !this.settings.muted && this.settings.sfxOn && this.settings.sfxVolume > 0.001;
  }

  private musicGainValue(): number {
    if (!this.musicAudible()) return 0;
    const curved = this.settings.musicVolume * this.settings.musicVolume;
    return this.ducked ? curved * STING_DUCK : curved;
  }

  private sfxGainValue(): number {
    if (!this.sfxAudible()) return 0;
    return this.settings.sfxVolume * this.settings.sfxVolume;
  }

  private applyVolumes() {
    const now = this.ctx?.currentTime ?? 0;
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(this.settings.muted ? 0 : 1, now, 0.02);
    }
    if (this.musicBus && this.ctx) {
      this.musicBus.gain.setTargetAtTime(this.musicGainValue(), now, 0.03);
    }
    if (this.sfxBus && this.ctx) {
      this.sfxBus.gain.setTargetAtTime(this.sfxGainValue(), now, 0.02);
    }
    if (this.themeEl) {
      const themeLive = this.currentMusic === "theme" && this.musicWanted && !this.backgrounded;
      const vol = themeLive ? this.musicGainValue() : this.themeEl.volume;
      if (!this.themeSrc) this.themeEl.volume = this.settings.muted ? 0 : vol;
      this.themeEl.muted = this.settings.muted || !this.settings.musicOn;
    }
  }

  private armLifecycle() {
    if (this.listenersArmed || typeof window === "undefined") return;
    this.listenersArmed = true;
    const unlock = () => {
      void this.unlock();
    };
    window.addEventListener("pointerdown", unlock, { passive: true });
    window.addEventListener("keydown", unlock, { passive: true });
    window.addEventListener("touchend", unlock, { passive: true });
    document.addEventListener(
      "visibilitychange",
      () => {
        if (document.visibilityState === "hidden") this.onBackground();
        else this.onForeground();
      },
      { passive: true },
    );
    window.addEventListener("pagehide", () => this.onBackground(), { passive: true });
    window.addEventListener("focus", () => this.onForeground(), { passive: true });
    window.addEventListener("blur", () => {
      if (document.visibilityState === "hidden") this.onBackground();
    });
  }

  private onBackground() {
    this.backgrounded = true;
    this.stopJetpack(false);
    if (this.themeEl && !this.themeEl.paused) {
      try {
        this.themeEl.pause();
      } catch {
        /* */
      }
    }
    if (this.ctx && this.ctx.state === "running") {
      void this.ctx.suspend().catch(() => {});
    }
  }

  private onForeground() {
    this.backgrounded = false;
    if (this.ctx?.state === "suspended") {
      void this.ctx.resume().catch(() => {});
    }
    if (this.currentMusic === "theme" && this.musicWanted && this.unlocked) {
      void this.themeEl?.play().catch(() => {});
    }
    this.applyVolumes();
  }

  async unlock() {
    this.armLifecycle();
    try {
      if (!this.ctx) {
        const AC =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (AC) {
          this.ctx = new AC({ latencyHint: "interactive" });
          this.master = this.ctx.createGain();
          this.musicBus = this.ctx.createGain();
          this.sfxBus = this.ctx.createGain();
          this.musicBus.connect(this.master);
          this.sfxBus.connect(this.master);
          this.master.connect(this.ctx.destination);
          this.applyVolumes();
        }
      }
      if (this.ctx?.state === "suspended") {
        try {
          await Promise.race([this.ctx.resume(), new Promise((r) => setTimeout(r, 250))]);
        } catch {
          /* ignore */
        }
      }
    } catch {
      /* Android / preview WebViews can reject AudioContext */
    }
    this.unlocked = true;
    this.ensureThemeElement();
    if (this.pendingMusic) {
      const id = this.pendingMusic;
      this.pendingMusic = null;
      this.playMusic(id);
    } else if (this.currentMusic === "theme" && this.musicWanted) {
      void this.themeEl?.play().catch(() => {});
    }
  }

  async preload() {
    if (!this.unlocked) await this.unlock();
    const work = Promise.all(SFX_IDS.map((id) => this.loadSfx(id)));
    await Promise.race([work, new Promise((r) => setTimeout(r, 8000))]);
  }

  private sfxUrl(id: SfxId): string {
    return audioUrl(`audio/sfx/${id}.mp3`);
  }

  private musicUrl(id: MusicId): string {
    return audioUrl(MUSIC_FILES[id]);
  }

  private async decodeUrl(url: string): Promise<AudioBuffer | null> {
    if (this.buffers.has(url)) return this.buffers.get(url)!;
    const inflight = this.loading.get(url);
    if (inflight) return inflight;
    const job = (async () => {
      try {
        if (!this.ctx) await this.unlock();
        if (!this.ctx) return null;
        const res = await fetch(url);
        if (!res.ok) return null;
        const ab = await res.arrayBuffer();
        const buf = await this.ctx.decodeAudioData(ab.slice(0));
        this.buffers.set(url, buf);
        return buf;
      } catch {
        return null;
      } finally {
        this.loading.delete(url);
      }
    })();
    this.loading.set(url, job);
    return job;
  }

  private loadSfx(id: SfxId) {
    return this.decodeUrl(this.sfxUrl(id));
  }

  private loadMusicBuffer(id: MusicId) {
    return this.decodeUrl(this.musicUrl(id));
  }

  private ensureThemeElement() {
    if (this.themeEl || typeof Audio === "undefined") return;
    const el = new Audio();
    el.preload = "none";
    el.loop = true;
    el.crossOrigin = "anonymous";
    el.setAttribute("playsinline", "true");
    el.setAttribute("webkit-playsinline", "true");
    el.src = this.musicUrl("theme");
    el.addEventListener("ended", () => {
      if (this.currentMusic === "theme" && this.musicWanted && !this.backgrounded) {
        el.currentTime = 0;
        void el.play().catch(() => {});
      }
    });
    this.themeEl = el;
    if (this.ctx && this.musicBus) {
      try {
        this.themeSrc = this.ctx.createMediaElementSource(el);
        this.themeGain = this.ctx.createGain();
        this.themeGain.gain.value = 0;
        this.themeSrc.connect(this.themeGain);
        this.themeGain.connect(this.musicBus);
        el.volume = 1;
      } catch {
        this.themeSrc = null;
        this.themeGain = null;
      }
    }
    this.applyVolumes();
  }

  private fadeTheme(to: number, seconds: number, thenPause = false) {
    this.ensureThemeElement();
    const el = this.themeEl;
    if (!el) return;
    if (this.themeFadeTimer != null) {
      window.clearInterval(this.themeFadeTimer);
      this.themeFadeTimer = null;
    }
    const start = this.themeGain ? this.themeGain.gain.value : el.volume;
    const started = performance.now();
    const dur = Math.max(0.05, seconds) * 1000;
    const step = () => {
      const t = Math.min(1, (performance.now() - started) / dur);
      const v = start + (to - start) * t;
      if (this.themeGain && this.ctx) {
        this.themeGain.gain.setTargetAtTime(v, this.ctx.currentTime, 0.03);
      } else {
        el.volume = this.settings.muted || !this.settings.musicOn ? 0 : v * this.settings.musicVolume;
      }
      if (t >= 1) {
        if (this.themeFadeTimer != null) {
          window.clearInterval(this.themeFadeTimer);
          this.themeFadeTimer = null;
        }
        if (thenPause) {
          try {
            el.pause();
          } catch {
            /* */
          }
        }
      }
    };
    this.themeFadeTimer = window.setInterval(step, 40);
    step();
  }

  private stopBufferMusic(fade: number) {
    if (!this.musicSource || !this.musicGain || !this.ctx) {
      this.musicSource = null;
      this.musicGain = null;
      return;
    }
    const now = this.ctx.currentTime;
    this.musicGain.gain.cancelScheduledValues(now);
    this.musicGain.gain.setValueAtTime(this.musicGain.gain.value, now);
    this.musicGain.gain.linearRampToValueAtTime(0, now + fade);
    const old = this.musicSource;
    window.setTimeout(() => {
      try {
        old.stop();
      } catch {
        /* */
      }
      try {
        old.disconnect();
      } catch {
        /* */
      }
    }, fade * 1000 + 40);
    this.musicSource = null;
    this.musicGain = null;
  }

  private async startBufferMusic(id: MusicId, fade: number, loop: boolean) {
    const buf = await this.loadMusicBuffer(id);
    if (!buf || !this.ctx || !this.musicBus) return;
    if (this.currentMusic !== id || !this.musicWanted) return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    src.loop = loop;
    const g = this.ctx.createGain();
    g.gain.value = 0;
    g.gain.linearRampToValueAtTime(1, now + fade);
    src.connect(g);
    g.connect(this.musicBus);
    src.start();
    this.musicSource = src;
    this.musicGain = g;
  }

  playMusic(id: MusicId, fade = id === "theme" ? THEME_FADE : STAGE_FADE) {
    this.pendingMusic = id;
    this.musicWanted = true;
    if (id === "victory" || id === "vanTheft") {
      void this.playSting(id);
      return;
    }
    if (!this.unlocked) {
      this.currentMusic = id;
      return;
    }
    this.pendingMusic = null;
    if (this.currentMusic === id && (this.musicSource || (id === "theme" && this.themeEl && !this.themeEl.paused))) {
      this.applyVolumes();
      return;
    }

    const prev = this.currentMusic;
    this.currentMusic = id;
    this.ducked = false;
    this.applyVolumes();

    if (id === "theme") {
      this.stopBufferMusic(fade);
      this.ensureThemeElement();
      const el = this.themeEl;
      if (!el) return;
      if (el.src.indexOf("bird-mafia-theme") < 0) el.src = this.musicUrl("theme");
      if (this.themeGain) this.themeGain.gain.value = 0;
      else el.volume = 0;
      void el.play().catch(() => {});
      this.fadeTheme(1, fade, false);
      return;
    }

    if (prev === "theme") this.fadeTheme(0, fade, true);
    else this.stopBufferMusic(fade);
    void this.startBufferMusic(id, fade, true);
  }

  playStageMusic(level: { operation?: number; boss?: boolean; epic?: boolean }) {
    this.playMusic(musicForLevel(level));
  }

  async playSting(id: "victory" | "vanTheft") {
    const epoch = this.stingEpoch;
    const buf = await this.loadMusicBuffer(id);
    if (epoch !== this.stingEpoch) return;
    this.ducked = true;
    this.applyVolumes();
    if (!buf || !this.ctx || !this.musicBus) {
      window.setTimeout(() => {
        if (epoch !== this.stingEpoch) return;
        this.ducked = false;
        this.applyVolumes();
      }, 1800);
      return;
    }
    if (this.stingSource) {
      try {
        this.stingSource.stop();
      } catch {
        /* */
      }
    }
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const g = this.ctx.createGain();
    g.gain.value = 1;
    src.connect(g);
    g.connect(this.musicBus);
    src.start();
    this.stingSource = src;
    this.stingGain = g;
    const ms = Math.ceil(buf.duration * 1000) + 80;
    this.stingEndsAt = performance.now() + ms;
    window.setTimeout(() => {
      if (epoch !== this.stingEpoch) return;
      if (this.stingSource === src) {
        this.stingSource = null;
        this.stingGain = null;
      }
      this.ducked = false;
      this.applyVolumes();
    }, ms);
  }

  remainingStingMs() {
    return Math.max(0, this.stingEndsAt - performance.now());
  }

  waitForSting(): Promise<void> {
    return new Promise((resolve) => {
      const tick = () => {
        const ms = this.remainingStingMs();
        if (!this.stingPending && ms <= 0) {
          resolve();
          return;
        }
        window.setTimeout(tick, Math.min(120, Math.max(40, ms || 40)));
      };
      tick();
    });
  }

  playVictory(opts?: { repriseTheme?: boolean }) {
    void this.playSting("victory");
    this.play("sfx_level_clear", { volume: 0.7, vary: false });
    if (opts?.repriseTheme) {
      window.setTimeout(() => this.playMusic("theme", THEME_FADE), 900);
    }
  }

  playVanTheft() {
    this.stingEpoch += 1;
    this.stingPending = true;
    this.stingEndsAt = performance.now() + 5300;
    const epoch = this.stingEpoch;
    void this.playSting("vanTheft").finally(() => {
      if (epoch === this.stingEpoch) this.stingPending = false;
    });
  }

  /** Fade any leftover theft sting and bring the theme back. Immediate on skip. */
  restoreAfterVanTheft(immediate = false) {
    const resume = () => {
      this.ducked = false;
      this.applyVolumes();
      if (this.musicWanted) this.playMusic("theme");
    };
    if (immediate) {
      this.stingEpoch += 1;
      this.stingPending = false;
      this.stingEndsAt = 0;
      const src = this.stingSource;
      const gain = this.stingGain;
      this.stingSource = null;
      this.stingGain = null;
      if (src && gain && this.ctx) {
        const now = this.ctx.currentTime;
        gain.gain.cancelScheduledValues(now);
        gain.gain.setValueAtTime(Math.max(0.0001, gain.gain.value), now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.08);
        window.setTimeout(() => {
          try {
            src.stop();
          } catch {
            /* already stopped */
          }
          try {
            src.disconnect();
            gain.disconnect();
          } catch {
            /* */
          }
        }, 100);
      }
      resume();
      return;
    }
    const wait = this.remainingStingMs();
    if (wait <= 0) resume();
    else window.setTimeout(resume, wait);
  }

  stopMusic(fade = 0.4) {
    this.musicWanted = false;
    this.pendingMusic = null;
    if (this.currentMusic === "theme") this.fadeTheme(0, fade, true);
    this.stopBufferMusic(fade);
    this.currentMusic = null;
  }

  play(id: SfxId, opts?: PlayOpts) {
    if (!this.unlocked || this.backgrounded) return;
    if (!this.sfxAudible() && id !== "sfx_jetpack_loop") return;
    const url = this.sfxUrl(id);
    const buf = this.buffers.get(url);
    if (!buf) {
      void this.loadSfx(id).then((loaded) => {
        if (loaded) this.play(id, { ...opts, vary: false, rate: opts?.rate ?? 1 });
      });
      return;
    }
    if (!this.ctx || !this.sfxBus) return;
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    src.loop = !!opts?.loop;
    const vary = opts?.vary !== false && !opts?.loop;
    const jitter = vary ? 1 + (Math.random() * 0.08 - 0.04) : 1;
    src.playbackRate.value = (opts?.rate ?? 1) * jitter;
    const g = this.ctx.createGain();
    g.gain.value = opts?.volume ?? 1;
    src.connect(g);
    g.connect(this.sfxBus);
    src.start();
    src.onended = () => {
      try {
        src.disconnect();
        g.disconnect();
      } catch {
        /* */
      }
    };
    return src;
  }

  startJetpack() {
    if (this.jetActive) return;
    this.jetActive = true;
    this.play("sfx_jetpack_start", { volume: 0.7, vary: false });
    const url = this.sfxUrl("sfx_jetpack_loop");
    const buf = this.buffers.get(url);
    if (!buf || !this.ctx || !this.sfxBus) {
      void this.loadSfx("sfx_jetpack_loop").then((loaded) => {
        if (loaded && this.jetActive && !this.jetLoop) this.startJetpackLoop(loaded);
      });
      return;
    }
    this.startJetpackLoop(buf);
  }

  private startJetpackLoop(buf: AudioBuffer) {
    if (!this.ctx || !this.sfxBus || this.jetLoop) return;
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    const g = this.ctx.createGain();
    g.gain.value = 0.55;
    src.connect(g);
    g.connect(this.sfxBus);
    src.start();
    this.jetLoop = src;
    this.jetGain = g;
  }

  stopJetpack(playStop = true) {
    if (!this.jetActive && !this.jetLoop) return;
    this.jetActive = false;
    if (this.jetLoop) {
      try {
        this.jetLoop.stop();
      } catch {
        /* */
      }
      try {
        this.jetLoop.disconnect();
        this.jetGain?.disconnect();
      } catch {
        /* */
      }
      this.jetLoop = null;
      this.jetGain = null;
    }
    if (playStop) this.play("sfx_jetpack_stop", { volume: 0.65, vary: false });
  }

  setMuted(m: boolean) {
    this.settings.muted = m;
    this.persist();
  }

  setMusicOn(on: boolean) {
    this.settings.musicOn = on;
    this.persist();
  }

  setSfxOn(on: boolean) {
    this.settings.sfxOn = on;
    this.persist();
    if (!on) this.stopJetpack(false);
  }

  setMusicVolume(v: number) {
    this.settings.musicVolume = clamp01(v);
    if (this.settings.musicVolume > 0) this.settings.musicOn = true;
    this.persist();
  }

  setSfxVolume(v: number) {
    this.settings.sfxVolume = clamp01(v);
    if (this.settings.sfxVolume > 0) this.settings.sfxOn = true;
    this.persist();
  }

  isMuted() {
    return this.settings.muted;
  }

  isUnlocked() {
    return this.unlocked;
  }
}

export const gameAudio = new GameAudio();
