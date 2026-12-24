import { useEffect, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";
import { gameAudio, type AudioSettings } from "./audio";

export function AudioControls({ compact = false }: { compact?: boolean }) {
  const [settings, setSettings] = useState<AudioSettings>(() => gameAudio.getSettings());

  useEffect(() => gameAudio.subscribe(setSettings), []);

  const unlock = () => {
    void gameAudio.unlock();
  };

  return (
    <div
      className={`audio-controls ${compact ? "is-compact" : ""}`}
      onPointerDown={unlock}
    >
      <button
        type="button"
        className={`audio-mute ${settings.muted ? "is-off" : ""}`}
        aria-pressed={settings.muted}
        aria-label={settings.muted ? "Unmute" : "Mute"}
        onClick={() => {
          unlock();
          gameAudio.setMuted(!settings.muted);
          gameAudio.play("sfx_ui_select", { volume: 0.45, vary: false });
        }}
      >
        {settings.muted ? <VolumeX size={16} aria-hidden /> : <Volume2 size={16} aria-hidden />}
        <span>{settings.muted ? "Muted" : "Mute"}</span>
      </button>
      <label className="audio-row">
        <button
          type="button"
          className={`audio-toggle ${settings.musicOn ? "is-on" : ""}`}
          aria-pressed={settings.musicOn}
          onClick={() => {
            unlock();
            gameAudio.setMusicOn(!settings.musicOn);
            gameAudio.play("sfx_ui_select", { volume: 0.4, vary: false });
          }}
        >
          Music
        </button>
        <input
          type="range"
          min={0}
          max={100}
          value={Math.round(settings.musicVolume * 100)}
          aria-label="Music volume"
          onChange={(e) => {
            unlock();
            gameAudio.setMusicVolume(Number(e.target.value) / 100);
          }}
        />
      </label>
      <label className="audio-row">
        <button
          type="button"
          className={`audio-toggle ${settings.sfxOn ? "is-on" : ""}`}
          aria-pressed={settings.sfxOn}
          onClick={() => {
            unlock();
            gameAudio.setSfxOn(!settings.sfxOn);
            gameAudio.play("sfx_ui_select", { volume: 0.4, vary: false });
          }}
        >
          SFX
        </button>
        <input
          type="range"
          min={0}
          max={100}
          value={Math.round(settings.sfxVolume * 100)}
          aria-label="SFX volume"
          onChange={(e) => {
            unlock();
            gameAudio.setSfxVolume(Number(e.target.value) / 100);
          }}
        />
      </label>
    </div>
  );
}
