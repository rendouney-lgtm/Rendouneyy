// المحرك الرئيسي للعبة The Lost Specimen
class LostSpecimenGame {
  constructor() {
    this.canvas = document.getElementById("gameCanvas");
    this.ctx = this.canvas.getContext("2d");

    this.sound = new SoundSystem();
    this.sprites = new PixelSpriteEngine();

    // حالة اللعبة
    this.state = "START"; // START, EXPLORE, DIALOGUE, QUESTION, RESOLVING, DOOR_OPENING, PAUSED, END
    this.stageIndex = 0;
    this.completedCount = 0;
    this.time = 0;
    this.lastTimestamp = 0;

    // إعدادات الشخصية الرئيسية
    this.hero = {
      x: 140,
      y: 0,
      vx: 0,
      vy: 0,
      facing: 1,
      grounded: true,
      state: "idle", // idle, walk, run, jump, shock, victory, lose
      stateTimer: 0
    };

    // إعدادات الخصم والباب
    this.enemy = {
      x: 600,
      y: 0,
      name: "",
      spriteKey: "beetle",
      isMonster: false,
      defeated: false,
      isTalking: false,
      shockProgress: 0,
      vanishProgress: 0
    };

    this.door = {
      x: 820,
      y: 0,
      width: 78,
      height: 132,
      openProgress: 0,
      isOpen: false
    };

    // نظام الكاميرا السينمائية (مثل Friday Night Funkin')
    this.camera = {
      zoom: 1,
      targetZoom: 1,
      panX: 0,
      targetPanX: 0,
      focusTarget: "neutral" // neutral, enemy, hero
    };

    // نظام الحوار والكتابة التدريجية
    this.dialogueQueue = [];
    this.currentDialogue = null;
    this.typedChars = 0;
    this.typeTimer = 0;
    this.isTyping = false;
    this.awaitingDoorWalk = false;

    // المدخلات
    this.keys = {};
    this.touch = { left: false, right: false };

    // جسيمات الغبار الحالمة
    this.particles = Array.from({ length: 32 }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: 1.5 + Math.random() * 2.5,
      speedY: -0.02 - Math.random() * 0.03,
      alpha: 0.25 + Math.random() * 0.55
    }));

    this.bindEvents();
    this.resize();
    requestAnimationFrame((t) => this.loop(t));
  }

  resize() {
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
    this.groundY = Math.round(this.canvas.height * 0.78);
    if (this.hero.grounded) this.hero.y = this.groundY;
    this.enemy.y = this.groundY;
    this.door.y = this.groundY - this.door.height;
    this.repositionStageEntities();
  }

  repositionStageEntities() {
    const stage = GAME_STAGES[this.stageIndex];
    if (!stage) return;
    const w = this.canvas.width;
    this.enemy.x = Math.round(w * stage.enemy.xRatio);
    this.door.x = Math.round(w * stage.doorXRatio);
    if (this.hero.x > w - 40) this.hero.x = w - 40;
  }

  bindEvents() {
    window.addEventListener("resize", () => this.resize());

    // لوحة المفاتيح
    window.addEventListener("keydown", (e) => {
      this.sound.unlock();
      this.keys[e.code] = true;

      if (e.code === "Space" || e.code === "ArrowUp" || e.code === "KeyW") {
        if (this.state === "EXPLORE") this.jumpHero();
      }
      if (e.code === "KeyE" || e.code === "Enter") {
        if (this.state === "EXPLORE") {
          this.handleInteract();
        } else if (this.state === "DIALOGUE") {
          this.advanceDialogue();
        }
      }
      if (e.code === "Escape") {
        this.togglePause();
      }
    });

    window.addEventListener("keyup", (e) => {
      this.keys[e.code] = false;
    });

    // النقر على صندوق الحوار لإكمال الكتابة أو الانتقال
    const dialogueBox = document.getElementById("dialogue-box");
    dialogueBox.addEventListener("click", (e) => {
      if (e.target.classList.contains("choice-btn")) return;
      if (this.state === "DIALOGUE") {
        this.advanceDialogue();
      }
    });

    // أزرار الشاشة الرئيسية والإيقاف والنهاية
    document.getElementById("btn-start").addEventListener("click", () => {
      this.sound.unlock();
      this.sound.playSfx("click");
      document.getElementById("start-screen").classList.add("hidden");
      document.getElementById("hud").classList.remove("hidden");
      document.getElementById("touch-controls").classList.remove("hidden");
      this.loadStage(0);
    });

    document.getElementById("btn-start-audio").addEventListener("click", () => {
      this.sound.unlock();
      this.sound.playSfx("click");
      document.getElementById("pause-screen").classList.remove("hidden");
    });

    document.getElementById("btn-mute").addEventListener("click", () => {
      this.sound.unlock();
      const nextMute = !this.sound.muted;
      this.sound.setMuted(nextMute);
      document.getElementById("btn-mute").textContent = nextMute ? "🔇" : "🔊";
    });

    document.getElementById("btn-pause").addEventListener("click", () => {
      this.togglePause();
    });

    document.getElementById("btn-resume").addEventListener("click", () => {
      this.sound.playSfx("click");
      document.getElementById("pause-screen").classList.add("hidden");
      if (this.state === "PAUSED") {
        this.state = this.prevState || "EXPLORE";
      }
    });

    document.getElementById("btn-restart").addEventListener("click", () => {
      this.sound.playSfx("click");
      document.getElementById("pause-screen").classList.add("hidden");
      this.restartGame();
    });

    document.getElementById("btn-play-again").addEventListener("click", () => {
      this.sound.playSfx("click");
      document.getElementById("end-screen").classList.add("hidden");
      this.restartGame();
    });

    document.getElementById("music-volume").addEventListener("input", (e) => {
      this.sound.setMusicVolume(e.target.value);
    });

    document.getElementById("sfx-volume").addEventListener("input", (e) => {
      this.sound.setSfxVolume(e.target.value);
    });

    // أزرار اللمس للهواتف والآيباد
    this.bindTouchHold("touch-left-btn", "left");
    this.bindTouchHold("touch-right-btn", "right");

    const jumpBtn = document.getElementById("touch-jump-btn");
    jumpBtn.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      this.sound.unlock();
      if (this.state === "EXPLORE") this.jumpHero();
    });

    const actionBtn = document.getElementById("touch-action-btn");
    actionBtn.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      this.sound.unlock();
      if (this.state === "EXPLORE") this.handleInteract();
      else if (this.state === "DIALOGUE") this.advanceDialogue();
    });
  }

  bindTouchHold(id, dir) {
    const btn = document.getElementById(id);
    const start = (e) => {
      e.preventDefault();
      this.sound.unlock();
      this.touch[dir] = true;
      btn.classList.add("pressed");
    };
    const end = (e) => {
      e.preventDefault();
      this.touch[dir] = false;
      btn.classList.remove("pressed");
    };
    btn.addEventListener("pointerdown", start);
    btn.addEventListener("pointerup", end);
    btn.addEventListener("pointerleave", end);
    btn.addEventListener("pointercancel", end);
  }

  togglePause() {
    this.sound.unlock();
    this.sound.playSfx("click");
    const pauseEl = document.getElementById("pause-screen");
    if (pauseEl.classList.contains("hidden")) {
      if (this.state !== "START" && this.state !== "END") {
        this.prevState = this.state;
        this.state = "PAUSED";
      }
      pauseEl.classList.remove("hidden");
    } else {
      pauseEl.classList.add("hidden");
      if (this.state === "PAUSED") {
        this.state = this.prevState || "EXPLORE";
      }
    }
  }

  restartGame() {
    this.completedCount = 0;
    this.updateHud();
    document.getElementById("hud").classList.remove("hidden");
    document.getElementById("touch-controls").classList.remove("hidden");
    this.loadStage(0);
  }

  loadStage(index) {
    this.stageIndex = index;
    const stage = GAME_STAGES[index];
    this.state = "EXPLORE";
    this.awaitingDoorWalk = false;

    // إعادة تموضع البطلة في بداية المنطقة
    this.hero.x = Math.max(90, Math.round(this.canvas.width * 0.13));
    this.hero.y = this.groundY;
    this.hero.vx = 0;
    this.hero.vy = 0;
    this.hero.facing = 1;
    this.hero.grounded = true;
    this.hero.state = "idle";

    // تهيئة الخصم والباب
    this.enemy.name = stage.enemy.name;
    this.enemy.spriteKey = stage.enemy.spriteKey;
    this.enemy.isMonster = stage.enemy.isMonster;
    this.enemy.defeated = false;
    this.enemy.isTalking = false;
    this.enemy.shockProgress = 0;
    this.enemy.vanishProgress = 0;

    this.door.openProgress = 0;
    this.door.isOpen = false;

    this.repositionStageEntities();
    this.setCameraFocus("neutral");
    this.hideDialogueBox();
    this.updateHud();
    this.sound.playMusic("explore");
  }

  updateHud() {
    const stage = GAME_STAGES[this.stageIndex];
    document.getElementById("progress-text").textContent = `${this.completedCount} / 8`;
    if (stage) {
      document.getElementById("zone-title").textContent = `المنطقة ${stage.id}: ${stage.zoneName}`;
    }
  }

  jumpHero() {
    if (!this.hero.grounded) return;
    this.hero.vy = -540;
    this.hero.grounded = false;
    this.hero.state = "jump";
    this.sound.playSfx("jump");
  }

  handleInteract() {
    // التفاعل مع الخصم لبدء الحوار والمواجهة
    if (!this.enemy.defeated && Math.abs(this.hero.x - this.enemy.x) < 185) {
      this.startEncounter();
      return;
    }
    // العبور من الباب المفتوح بعد هزيمة الخصم
    if (this.door.isOpen && Math.abs(this.hero.x - this.door.x) < 95) {
      this.crossDoorToNextStage();
    }
  }

  startEncounter() {
    const stage = GAME_STAGES[this.stageIndex];
    this.state = "DIALOGUE";
    this.hero.vx = 0;
    this.hero.facing = this.enemy.x >= this.hero.x ? 1 : -1;
    this.hero.state = "shock";
    this.hero.stateTimer = 0.65;

    this.sound.playMusic("dialogue");
    this.dialogueQueue = [...stage.introDialogue];
    this.showDialogueBox();
    this.nextDialogueLine();
  }

  showDialogueBox() {
    document.getElementById("dialogue-box").classList.remove("hidden");
    document.getElementById("action-prompt").classList.add("hidden");
    document.getElementById("touch-controls").classList.add("hidden");
  }

  hideDialogueBox() {
    document.getElementById("dialogue-box").classList.add("hidden");
    document.getElementById("choices-container").classList.add("hidden");
    document.getElementById("feedback-banner").classList.add("hidden");
    document.getElementById("touch-controls").classList.remove("hidden");
    this.enemy.isTalking = false;
    this.setCameraFocus("neutral");
  }

  setCameraFocus(target) {
    this.camera.focusTarget = target;
    const w = this.canvas.width;
    if (target === "enemy") {
      this.camera.targetZoom = 1.16;
      this.camera.targetPanX = (w * 0.5 - this.enemy.x) * 0.28;
    } else if (target === "hero") {
      this.camera.targetZoom = 1.15;
      this.camera.targetPanX = (w * 0.5 - this.hero.x) * 0.25;
    } else {
      this.camera.targetZoom = 1.0;
      this.camera.targetPanX = 0;
    }
  }

  nextDialogueLine() {
    if (this.dialogueQueue.length === 0) {
      // الانتقال إلى السؤال العلمي الخاص بالمواجهة
      this.presentQuestion();
      return;
    }

    this.currentDialogue = this.dialogueQueue.shift();
    document.getElementById("speaker-name-tag").textContent = this.currentDialogue.speaker;
    document.getElementById("choices-container").classList.add("hidden");
    document.getElementById("feedback-banner").classList.add("hidden");
    document.getElementById("dialogue-hint").classList.remove("hidden");

    const isHeroSpeaking = this.currentDialogue.speaker.includes("الطالبة");
    this.enemy.isTalking = !isHeroSpeaking;
    this.setCameraFocus(isHeroSpeaking ? "hero" : "enemy");

    this.typedChars = 0;
    this.typeTimer = 0;
    this.isTyping = true;
    document.getElementById("dialogue-text").textContent = "";
  }

  advanceDialogue() {
    if (this.isTyping && this.currentDialogue) {
      // إظهار النص كاملًا عند الضغط
      this.isTyping = false;
      this.typedChars = this.currentDialogue.text.length;
      document.getElementById("dialogue-text").textContent = this.currentDialogue.text;
      return;
    }

    if (this.awaitingDoorWalk) {
      // بعد التوضيح العلمي للإجابة الصحيحة، يغلق الحوار ليتمكن اللاعب من المشي إلى الباب
      this.awaitingDoorWalk = false;
      this.hideDialogueBox();
      this.state = "EXPLORE";
      this.sound.playMusic("explore");
      return;
    }

    if (this.state === "DIALOGUE") {
      this.sound.playSfx("click");
      this.nextDialogueLine();
    }
  }

  presentQuestion() {
    const stage = GAME_STAGES[this.stageIndex];
    this.state = "QUESTION";
    this.sound.playMusic("tension");

    // التركيز على البطلة أثناء اختيار الإجابة
    this.enemy.isTalking = false;
    this.setCameraFocus("hero");

    document.getElementById("speaker-name-tag").textContent = `${stage.enemy.name} — اختبار العبور`;
    document.getElementById("dialogue-text").textContent = stage.question.prompt;
    document.getElementById("dialogue-hint").classList.add("hidden");
    document.getElementById("feedback-banner").classList.add("hidden");

    const container = document.getElementById("choices-container");
    container.innerHTML = "";
    container.classList.remove("hidden");

    stage.question.options.forEach((opt) => {
      const btn = document.createElement("button");
      btn.className = "choice-btn";
      btn.textContent = opt.text;
      btn.addEventListener("click", () => this.evaluateAnswer(opt.id));
      container.appendChild(btn);
    });
  }

  evaluateAnswer(selectedId) {
    const stage = GAME_STAGES[this.stageIndex];
    const isCorrect = selectedId === stage.question.correctId;
    const banner = document.getElementById("feedback-banner");

    if (isCorrect) {
      this.state = "RESOLVING";
      document.getElementById("choices-container").classList.add("hidden");

      // 1. حركة فرح وانتصار على الشخصية الرئيسية + موسيقى انتصار
      this.hero.state = "victory";
      this.hero.stateTimer = 2.6;
      this.sound.playMusic("victory");

      // 2. عرض التوضيح العلمي
      banner.className = "correct";
      banner.textContent = `✦ إجابة صحيحة! ${stage.question.explanation}`;
      banner.classList.remove("hidden");

      // 3. تأثير كهربائي واضح ومتحرك على الخصم + تفكك تدريجي
      this.setCameraFocus("enemy");
      this.sound.playSfx("shock");
      this.enemy.shockProgress = 0.01;

      setTimeout(() => {
        this.sound.playSfx("vanish");
        this.enemy.vanishProgress = 0.01;
      }, 950);

      setTimeout(() => {
        this.enemy.defeated = true;
        this.completedCount++;
        this.updateHud();

        // 4. أنيميشن فتح الباب التالي
        this.door.isOpen = true;
        this.sound.playSfx("door");
        this.setCameraFocus("neutral");

        this.awaitingDoorWalk = true;
        this.state = "DIALOGUE";
        document.getElementById("dialogue-hint").classList.remove("hidden");
        document.getElementById("dialogue-hint").textContent = "انقري للمتابعة ثم اعبرِي الباب المفتوح 🚪";
      }, 2150);

    } else {
      // الإجابة الخاطئة: لا تنهي اللعبة، موسيقى خاصة، حركة ارتباك، إمكانية المحاولة مجددًا
      this.hero.state = "lose";
      this.hero.stateTimer = 1.4;
      this.enemy.isTalking = true;
      this.sound.playMusic("wrong");

      banner.className = "wrong";
      banner.textContent = "✖ إجابة خاطئة! راجعي معلومات الدرس وحاولي مرة أخرى...";
      banner.classList.remove("hidden");
    }
  }

  crossDoorToNextStage() {
    this.state = "DOOR_OPENING";
    this.sound.playSfx("transition");
    const overlay = document.getElementById("scene-transition");
    overlay.classList.add("active");

    setTimeout(() => {
      if (this.stageIndex + 1 < GAME_STAGES.length) {
        this.loadStage(this.stageIndex + 1);
      } else {
        // إنهاء المواجهات الثماني بنجاح
        this.state = "END";
        document.getElementById("hud").classList.add("hidden");
        document.getElementById("touch-controls").classList.add("hidden");
        document.getElementById("action-prompt").classList.add("hidden");
        document.getElementById("end-screen").classList.remove("hidden");
        this.sound.playMusic("victory");
      }
      overlay.classList.remove("active");
    }, 480);
  }

  update(dt) {
    if (this.state === "PAUSED" || this.state === "START" || this.state === "END") return;
    this.time += dt;

    // تحديث الجسيمات الحالمة
    this.particles.forEach((p) => {
      p.y += p.speedY * dt;
      if (p.y < 0) {
        p.y = 1;
        p.x = Math.random();
      }
    });

    // تحديث الكاميرا السينمائية بسلاسة
    this.camera.zoom += (this.camera.targetZoom - this.camera.zoom) * Math.min(1, dt * 5);
    this.camera.panX += (this.camera.targetPanX - this.camera.panX) * Math.min(1, dt * 5);

    // تحديث الكتابة التدريجية للنص
    if (this.isTyping && this.currentDialogue) {
      this.typeTimer += dt;
      if (this.typeTimer >= 0.024) {
        this.typeTimer = 0;
        this.typedChars++;
        document.getElementById("dialogue-text").textContent =
          this.currentDialogue.text.slice(0, this.typedChars);
        if (this.typedChars >= this.currentDialogue.text.length) {
          this.isTyping = false;
        }
      }
    }

    // تحديث مؤقت حالة أنيميشن البطلة
    if (this.hero.stateTimer > 0) {
      this.hero.stateTimer -= dt;
      if (this.hero.stateTimer <= 0 && this.hero.grounded) {
        this.hero.state = "idle";
      }
    }

    // تحديث أنيميشن تكهرب الخصم وتفككه
    if (this.enemy.shockProgress > 0 && !this.enemy.defeated) {
      this.enemy.shockProgress = Math.min(1, this.enemy.shockProgress + dt * 1.1);
    }
    if (this.enemy.vanishProgress > 0 && !this.enemy.defeated) {
      this.enemy.vanishProgress = Math.min(1, this.enemy.vanishProgress + dt * 0.95);
    }

    // تحديث فتح الباب تدريجيًا
    if (this.door.isOpen && this.door.openProgress < 1) {
      this.door.openProgress = Math.min(1, this.door.openProgress + dt * 1.8);
    }

    // حركة اللاعب في وضع الاستكشاف
    if (this.state === "EXPLORE") {
      const moveLeft = this.keys["ArrowLeft"] || this.keys["KeyA"] || this.touch.left;
      const moveRight = this.keys["ArrowRight"] || this.keys["KeyD"] || this.touch.right;
      const isRunning = this.keys["ShiftLeft"] || this.keys["ShiftRight"];
      const speed = isRunning ? 330 : 215;

      if (moveLeft && !moveRight) {
        this.hero.vx = -speed;
        this.hero.facing = -1;
        if (this.hero.grounded && this.hero.stateTimer <= 0) {
          this.hero.state = isRunning ? "run" : "walk";
        }
      } else if (moveRight && !moveLeft) {
        this.hero.vx = speed;
        this.hero.facing = 1;
        if (this.hero.grounded && this.hero.stateTimer <= 0) {
          this.hero.state = isRunning ? "run" : "walk";
        }
      } else {
        this.hero.vx = 0;
        if (this.hero.grounded && this.hero.stateTimer <= 0) {
          this.hero.state = "idle";
        }
      }

      this.hero.x += this.hero.vx * dt;

      // حدود الحركة ومنع تجاوز الخصم قبل هزيمته
      const minX = 45;
      const maxX = this.enemy.defeated
        ? this.canvas.width - 45
        : Math.max(minX, this.enemy.x - 115);
      this.hero.x = Math.max(minX, Math.min(maxX, this.hero.x));

      // الجاذبية والقفز
      if (!this.hero.grounded) {
        this.hero.vy += 1350 * dt;
        this.hero.y += this.hero.vy * dt;
        if (this.hero.y >= this.groundY) {
          this.hero.y = this.groundY;
          this.hero.vy = 0;
          this.hero.grounded = true;
          this.hero.state = "idle";
        }
      }

      // إظهار تلميح التفاعل عند الاقتراب من الخصم أو الباب المفتوح
      const promptEl = document.getElementById("action-prompt");
      if (!this.enemy.defeated && Math.abs(this.hero.x - this.enemy.x) < 185) {
        promptEl.textContent = "اضغط للتحدث مع الكائن ✦";
        promptEl.classList.remove("hidden");
      } else if (this.door.isOpen && Math.abs(this.hero.x - this.door.x) < 95) {
        promptEl.textContent = "اضغط لعبور الباب إلى المنطقة التالية 🚪";
        promptEl.classList.remove("hidden");
        // العبور السلس تلقائيًا عند الوصول إلى مركز الباب المفتوح
        if (Math.abs(this.hero.x - this.door.x) < 28) {
          this.crossDoorToNextStage();
        }
      } else {
        promptEl.classList.add("hidden");
      }
    }
  }

  render() {
    const ctx = this.ctx;
    const w = this.canvas.width;
    const h = this.canvas.height;
    const stage = GAME_STAGES[this.stageIndex] || GAME_STAGES[0];

    ctx.clearRect(0, 0, w, h);

    ctx.save();
    // تطبيق حركة الكاميرا السينمائية
    ctx.translate(w / 2 + this.camera.panX, h / 2);
    ctx.scale(this.camera.zoom, this.camera.zoom);
    ctx.translate(-w / 2, -h / 2);

    // 1. رسم الخلفية بأسلوب Dreamcore / Liminal Space
    this.drawEnvironment(ctx, w, h, stage);

    // 2. رسم الباب المترابط للمرحلة
    this.drawStageDoor(ctx, stage);

    // 3. رسم الحشرة العملاقة أو الوحش
    if (!this.enemy.defeated) {
      ctx.save();
      if (this.camera.focusTarget === "hero") {
        ctx.filter = "brightness(0.68)";
      }
      this.sprites.drawEnemy(
        ctx,
        this.enemy,
        this.time,
        this.enemy.shockProgress,
        this.enemy.vanishProgress
      );
      ctx.restore();
    }

    // 4. رسم البطلة الطالبة
    ctx.save();
    if (this.camera.focusTarget === "enemy") {
      ctx.filter = "brightness(0.72)";
    }
    this.sprites.drawHero(ctx, this.hero, this.time);
    ctx.restore();

    // 5. الإضاءة المتدرجة الناعمة حول الشخصية الرئيسية (بدون بقعة سوداء!)
    this.drawSoftHeroAura(ctx, w, h);

    ctx.restore();
  }

  drawEnvironment(ctx, w, h, stage) {
    const t = stage.theme;
    const grad = ctx.createLinearGradient(0, 0, 0, this.groundY);
    grad.addColorStop(0, t.bgTop);
    grad.addColorStop(1, t.bgBottom);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, this.groundY);

    // خط زخرفي علوي
    ctx.fillStyle = t.wallAccent;
    ctx.globalAlpha = 0.25;
    ctx.fillRect(0, 58, w, 6);
    ctx.globalAlpha = 1;

    // عناصر Dreamcore متغيرة بصريًا في كل منطقة
    const spacing = 220;
    for (let x = 90; x < w - 120; x += spacing) {
      // نوافذ حالمة مضيئة
      ctx.fillStyle = "rgba(244, 241, 234, 0.14)";
      ctx.fillRect(x, 110, 74, 118);
      ctx.strokeStyle = t.trimColor;
      ctx.lineWidth = 2;
      ctx.strokeRect(x, 110, 74, 118);

      // تقسيمات النافذة
      ctx.beginPath();
      ctx.moveTo(x + 37, 110);
      ctx.lineTo(x + 37, 228);
      ctx.moveTo(x, 169);
      ctx.lineTo(x + 74, 169);
      ctx.stroke();

      // مصباح معلق متأرجح بلطف
      const sway = Math.sin(this.time * 1.6 + x) * 4;
      ctx.strokeStyle = "rgba(255,255,255,0.28)";
      ctx.beginPath();
      ctx.moveTo(x + 120, 0);
      ctx.lineTo(x + 120 + sway, 85);
      ctx.stroke();

      ctx.fillStyle = t.windowGlow;
      ctx.beginPath();
      ctx.arc(x + 120 + sway, 92, 9, 0, Math.PI * 2);
      ctx.fill();

      // زخارف خاصة بكل منطقة
      if (t.propType === "clocks") {
        ctx.beginPath();
        ctx.arc(x + 37, 82, 16, 0, Math.PI * 2);
        ctx.strokeStyle = t.wallAccent;
        ctx.stroke();
      } else if (t.propType === "eyes") {
        ctx.beginPath();
        ctx.ellipse(x + 37, 82, 20, 10, 0, 0, Math.PI * 2);
        ctx.strokeStyle = t.wallAccent;
        ctx.stroke();
      }
    }

    // جسيمات ضوئية عائمة
    this.particles.forEach((p) => {
      ctx.fillStyle = `rgba(244, 241, 234, ${p.alpha})`;
      ctx.fillRect(p.x * w, p.y * this.groundY, p.r * 2, p.r * 2);
    });

    // الأرضية المنظورية (Liminal Corridor Floor)
    ctx.fillStyle = t.floorColor;
    ctx.fillRect(0, this.groundY, w, h - this.groundY);

    ctx.fillStyle = t.trimColor;
    ctx.globalAlpha = 0.45;
    ctx.fillRect(0, this.groundY, w, 4);
    ctx.globalAlpha = 0.14;
    for (let gx = 0; gx < w; gx += 64) {
      ctx.fillRect(gx, this.groundY + 4, 2, h - this.groundY);
    }
    ctx.globalAlpha = 1;
  }

  drawStageDoor(ctx, stage) {
    const d = this.door;
    const x = d.x - d.width / 2;
    const y = d.y;

    // إطار الباب
    ctx.fillStyle = "#262136";
    ctx.fillRect(x - 6, y - 6, d.width + 12, d.height + 6);
    ctx.strokeStyle = d.isOpen ? "#7ee0a8" : stage.theme.wallAccent;
    ctx.lineWidth = 3;
    ctx.strokeRect(x - 6, y - 6, d.width + 12, d.height + 6);

    // داخل الباب عند الفتح (نور حالم يدعو للعبور)
    if (d.openProgress > 0) {
      const glow = ctx.createLinearGradient(x, y, x, y + d.height);
      glow.addColorStop(0, "#f4f1ea");
      glow.addColorStop(1, "#e6b8c9");
      ctx.fillStyle = glow;
      ctx.fillRect(x, y, d.width, d.height);
    }

    // ضلفة الباب المتحركة
    const doorWidthVisual = d.width * (1 - d.openProgress * 0.88);
    if (doorWidthVisual > 2) {
      ctx.fillStyle = "#3f3854";
      ctx.fillRect(x, y, doorWidthVisual, d.height);
      ctx.strokeStyle = "#e8dca8";
      ctx.lineWidth = 2;
      ctx.strokeRect(x + 6, y + 10, Math.max(2, doorWidthVisual - 12), d.height - 20);

      // مقبض الباب
      if (doorWidthVisual > 18) {
        ctx.fillStyle = "#e8dca8";
        ctx.fillRect(x + doorWidthVisual - 14, y + d.height / 2, 6, 6);
      }
    }

    // رمز حالة الباب في الأعلى
    ctx.fillStyle = d.isOpen ? "#7ee0a8" : "#ff8fa3";
    ctx.beginPath();
    ctx.arc(d.x, y - 18, 6, 0, Math.PI * 2);
    ctx.fill();
  }

  drawSoftHeroAura(ctx, w, h) {
    // هالة مضيئة ناعمة ومتدرجة حول البطلة تبرز تفاصيلها والأرضية المحيطة دون أي سواد
    const hx = this.hero.x;
    const hy = this.hero.y - 52;
    const radius = Math.max(210, w * 0.24);

    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const aura = ctx.createRadialGradient(hx, hy, 12, hx, hy, radius);
    aura.addColorStop(0, "rgba(244, 241, 234, 0.26)");
    aura.addColorStop(0.45, "rgba(230, 184, 201, 0.12)");
    aura.addColorStop(1, "rgba(157, 188, 212, 0)");
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(hx, hy, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  loop(timestamp) {
    const dt = Math.min(0.05, (timestamp - this.lastTimestamp) / 1000 || 0.016);
    this.lastTimestamp = timestamp;

    this.update(dt);
    this.render();

    requestAnimationFrame((t) => this.loop(t));
  }
}

window.addEventListener("DOMContentLoaded", () => {
  window.gameInstance = new LostSpecimenGame();
});
