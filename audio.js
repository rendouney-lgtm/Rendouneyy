// نظام الصوت والموسيقى التفاعلي - النسخة الكاملة الجاهزة للنسخ
class SoundSystem {
  constructor() {
    this.ctx = null;
    this.unlocked = false;
    this.muted = false;
    this.musicVolume = 0.55;
    this.sfxVolume = 0.75;
    this.currentTrackName = null;
    this.loopTimer = null;
    this.activeHtmlAudio = null;

    // قائمة المسارات المحتملة لكل مقطع صوتي لضمان عمله أينما وضعتِ الملف
    this.musicCandidates = {
      explore: [
        "assets / sprites/music/Explore.mp3",
        "assets/music/explore.mp3",
        "assets/music/Explore.mp3",
        "Explore.mp3",
        "explore.mp3"
      ],
      dialogue: [
        "assets / sprites/music/dialogue.mp3",
        "assets/music/dialogue.mp3",
        "dialogue.mp3"
      ],
      tension: [
        "assets / sprites/music/tension.mp3",
        "assets/music/tension.mp3",
        "tension.mp3"
      ],
      wrong: [
        "assets / sprites/music/wrong.mp3",
        "assets/music/wrong.mp3",
        "wrong.mp3"
      ],
      victory: [
        "assets / sprites/music/win.mp3",
        "assets/music/victory.mp3",
        "assets/music/win.mp3",
        "win.mp3",
        "victory.mp3"
      ]
    };

    this.sfxPaths = {
      shock: "assets/sounds/shock.mp3",
      vanish: "assets/sounds/vanish.mp3",
      door: "assets/sounds/door.mp3",
      transition: "assets/sounds/transition.mp3",
      click: "assets/sounds/click.mp3",
      jump: "assets/sounds/jump.mp3"
    };
  }

  unlock() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    this.unlocked = true;
  }

  setMuted(muted) {
    this.muted = muted;
    if (this.activeHtmlAudio) {
      this.activeHtmlAudio.muted = muted;
    }
    if (muted) {
      this.stopSynthLoop();
    } else if (this.currentTrackName && this.unlocked) {
      const track = this.currentTrackName;
      this.currentTrackName = null;
      this.playMusic(track);
    }
  }

  setMusicVolume(val) {
    this.musicVolume = parseFloat(val);
    if (this.activeHtmlAudio) {
      this.activeHtmlAudio.volume = this.musicVolume;
    }
  }

  setSfxVolume(val) {
    this.sfxVolume = parseFloat(val);
  }

  stopSynthLoop() {
    if (this.loopTimer) {
      clearInterval(this.loopTimer);
      this.loopTimer = null;
    }
  }

  stopAllMusic() {
    this.stopSynthLoop();
    if (this.activeHtmlAudio) {
      this.activeHtmlAudio.pause();
      this.activeHtmlAudio.currentTime = 0;
      this.activeHtmlAudio = null;
    }
  }

  playMusic(trackName) {
    if (!this.unlocked) return;
    if (this.currentTrackName === trackName) return;
    this.currentTrackName = trackName;
    this.stopAllMusic();

    if (this.muted || this.musicVolume <= 0.01) return;

    const candidates = this.musicCandidates[trackName] || [];
    this.tryPlayCandidate(trackName, candidates, 0);
  }

  tryPlayCandidate(trackName, list, index) {
    if (this.currentTrackName !== trackName || this.muted) return;

    if (index >= list.length) {
      this.startSynthPattern(trackName);
      return;
    }

    const audio = new Audio(list[index]);
    audio.loop = true;
    audio.volume = this.musicVolume;
    audio.muted = this.muted;

    audio.play().then(() => {
      if (this.currentTrackName === trackName) {
        this.activeHtmlAudio = audio;
      } else {
        audio.pause();
      }
    }).catch(() => {
      this.tryPlayCandidate(trackName, list, index + 1);
    });
  }

  startSynthPattern(trackName) {
    this.stopSynthLoop();

    const patterns = {
      explore: {
        tempo: 520,
        wave: "sine",
        notes: [329.63, 392.00, 493.88, 587.33, 493.88, 392.00, 349.23, 440.00]
      },
      dialogue: {
        tempo: 620,
        wave: "triangle",
        notes: [261.63, 329.63, 392.00, 329.63, 293.66, 349.23, 440.00, 392.00]
      },
      tension: {
        tempo: 280,
        wave: "sawtooth",
        notes: [146.83, 155.56, 146.83, 174.61, 138.59, 146.83, 130.81, 138.59]
      },
      wrong: {
        tempo: 360,
        wave: "sawtooth",
        notes: [220.00, 207.65, 196.00, 185.00, 174.61, 164.81]
      },
      victory: {
        tempo: 240,
        wave: "triangle",
        notes: [392.00, 493.88, 587.33, 783.99, 659.25, 783.99]
      }
    };

    const pattern = patterns[trackName] || patterns.explore;
    let step = 0;

    const playStep = () => {
      if (this.muted || !this.ctx) return;
      const freq = pattern.notes[step % pattern.notes.length];
      step++;
      this.playTone(freq, (pattern.tempo / 1000) * 0.85, pattern.wave, this.musicVolume * 0.22);
    };

    playStep();
    this.loopTimer = setInterval(playStep, pattern.tempo);
  }

  playTone(freq, duration, type = "sine", gainVal = 0.2) {
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(Math.max(0.002, gainVal), now + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playSfx(sfxName) {
    if (!this.unlocked || this.muted || this.sfxVolume <= 0.01) return;

    const src = this.sfxPaths[sfxName];
    if (src) {
      const sfxAudio = new Audio(src);
      sfxAudio.volume = this.sfxVolume;
      sfxAudio.play().catch(() => {
        this.playSynthSfx(sfxName);
      });
      return;
    }

    this.playSynthSfx(sfxName);
  }

  playSynthSfx(sfxName) {
    if (!this.ctx || this.muted) return;
    const vol = this.sfxVolume;

    switch (sfxName) {
      case "click":
        this.playTone(660, 0.07, "sine", vol * 0.25);
        break;
      case "jump":
        this.playTone(260, 0.14, "triangle", vol * 0.25);
        setTimeout(() => this.playTone(420, 0.14, "triangle", vol * 0.22), 55);
        break;
      case "shock":
        for (let i = 0; i < 6; i++) {
          setTimeout(() => {
            this.playTone(180 + Math.random() * 750, 0.08, "sawtooth", vol * 0.35);
          }, i * 70);
        }
        break;
      case "vanish":
        [520, 410, 310, 210, 140].forEach((f, idx) => {
          setTimeout(() => this.playTone(f, 0.16, "sine", vol * 0.28), idx * 75);
        });
        break;
      case "door":
        this.playTone(130, 0.25, "triangle", vol * 0.35);
        setTimeout(() => this.playTone(261.6, 0.35, "sine", vol * 0.32), 180);
        setTimeout(() => this.playTone(392.0, 0.45, "sine", vol * 0.32), 340);
        break;
      case "transition":
        this.playTone(330, 0.25, "sine", vol * 0.25);
        setTimeout(() => this.playTone(495, 0.35, "sine", vol * 0.25), 140);
        break;
    }
  }
}
