'use strict';

// Preserves original chiptune2 (.xm / .mod) background music from main repo + crisp Web Audio SFX
class ArcadeAudio {
  constructor() {
    this.ctx = null;
    this.musicMuted = false;
    this.sfxMuted = false;
    try {
      this.musicMuted = localStorage.getItem('fruitMute.music') === 'true';
      this.sfxMuted = localStorage.getItem('fruitMute.sfx') === 'true';
    } catch (_) { /* Storage is optional. */ }
    this.paused = false;
    this.requestId = 0;
    this.currentTrack = null;
    this.stressMode = false;
    this.currentLevel = 1;
    this.chiptunePlayer = null;
    this.tracks = {
      game_over: { file: 'sound/game_over_old_keys.mod', gain: 0.15 },
      level_1:   { file: 'sound/level_1_raina_-_smile.xm', gain: 0.25 },
      level_2:   { file: 'sound/level_2_im_a_chip_melody.xm', gain: 0.15 },
      level_3:   { file: 'sound/level_3_arcane_toaster_-_warios_game_room.xm', gain: 0.15 },
      level_4:   { file: 'sound/level_4_god_no_love_me.mod', gain: 0.15 },
      level_5:   { file: 'sound/level_5_jazzberr.mod', gain: 0.15 },
      level_6:   { file: 'sound/level_5_jazzberr.mod', gain: 0.15 },
      stress:    { file: 'sound/last_10_sec_civilian.xm', gain: 0.18 },
      you_win:   { file: 'sound/you_win_cerror_-_ode_to_maktone.mod', gain: 0.18 }
    };
  }

  unlock() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    if (this.ctx && !this.chiptunePlayer && typeof ChiptuneJsPlayer !== 'undefined') {
      // Music and effects must share the context unlocked by the Play gesture.
      this.chiptunePlayer = new ChiptuneJsPlayer(new ChiptuneJsConfig(-1, 100, 0, this.ctx));
      this.chiptunePlayer.unlock();
    }
  }

  toggle(channel) {
    this.unlock();
    const key = channel + 'Muted';
    this[key] = !this[key];
    try { localStorage.setItem('fruitMute.' + channel, String(this[key])); } catch (_) {}
    if (channel === 'music') this.syncPlayback();
    else if (!this.sfxMuted) this.bounce();
  }

  setPaused(paused) {
    this.paused = paused;
    this.syncPlayback();
  }

  syncPlayback() {
    const player = this.chiptunePlayer;
    const node = player?.currentPlayingNode;
    if (!node) return;
    const silent = this.paused || this.musicMuted;
    player.musicGain.gain.value = silent ? 0 : this.tracks[this.currentTrack].gain;
    if (silent) node.pause();
    else node.unpause();
  }

  async playTrackKey(key) {
    this.unlock();
    this.stopMusic();
    const info = this.tracks[key];
    if (!info || !this.chiptunePlayer) return;
    this.currentTrack = key;
    const id = this.requestId;
    try {
      const response = await fetch(info.file);
      if (!response.ok) throw new Error('HTTP ' + response.status);
      const buffer = await response.arrayBuffer();
      await decoderReady;
      if (id !== this.requestId) return; // Another level or the menu superseded this load.
      this.chiptunePlayer.play(buffer);
      this.syncPlayback();
    } catch (error) {
      console.warn('Unable to play ' + info.file, error);
    }
  }

  playTone(freq, duration, type = 'triangle', vol = 0.12, slideTo = null) {
    if (this.sfxMuted || !this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + duration);
  }

  bounce(combo = 0) {
    const base = 240 + Math.min(combo, 6) * 45;
    this.playTone(base, 0.11, 'sine', 0.14, base * 1.45);
  }

  passFloor(streak = 1) {
    const freq = 420 + Math.min(streak, 8) * 75;
    this.playTone(freq, 0.12, 'triangle', 0.11, freq * 1.25);
  }

  smash() {
    this.playTone(170, 0.24, 'sawtooth', 0.18, 52);
    this.playTone(520, 0.16, 'square', 0.1, 220);
  }

  collect(good = true) {
    if (good) {
      this.playTone(660, 0.08, 'triangle', 0.12, 990);
      setTimeout(() => this.playTone(990, 0.11, 'triangle', 0.1, 1320), 65);
    } else {
      this.playTone(220, 0.22, 'sawtooth', 0.12, 110);
    }
  }

  pickup(type) {
    // Preserve the tracker backing. Give each item a short distinct cue.
    const notes = {
      apple:[659,988,1318], banana:[392,523,659,784,1046], choco:[988,740,988],
      diamond:[784,1175,1568,1976], rotten:[294,220,147], cockroach:[196,131,98]
    }[type];
    const tone = type==='diamond' ? 'sine' : type==='banana' ? 'square' : 'triangle';
    notes.forEach((f,i) => setTimeout(() => {
      if (!this.paused && this.currentTrack) this.playTone(f,.13,tone,tone==='square' ? .06 : .115);
    },i*53));
  }

  damage() {
    this.playTone(190, 0.28, 'sawtooth', 0.16, 75);
  }

  crystalCrack() {
    this.playTone(880, 0.14, 'square', 0.13, 1480);
    setTimeout(() => this.playTone(1174, 0.18, 'triangle', 0.13, 1760), 80);
  }

  win() {
    this.playTrackKey('you_win');
  }

  gameOver() {
    this.playTrackKey('game_over');
  }

  startMusic(level) {
    this.currentLevel = level;
    this.stressMode = false;
    this.playTrackKey(`level_${level}`);
  }

  setStress(active) {
    if (this.stressMode !== active) {
      this.stressMode = active;
      if (active) {
        this.playTrackKey('stress');
      } else {
        this.playTrackKey(`level_${this.currentLevel}`);
      }
    }
  }

  stopMusic() {
    this.requestId++;
    this.currentTrack = null;
    if (this.chiptunePlayer) {
      try { this.chiptunePlayer.stop(); } catch (_) {}
    }
  }
}
