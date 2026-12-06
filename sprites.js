// محرك رسم Pixel Art مبرمج بدقة عالية للبطلة، الحشرات السبع العملاقة، ووحش العنكبيات
class PixelSpriteEngine {
  constructor() {
    this.customImages = {};
    this.tryLoadCustomAssets();
  }

  tryLoadCustomAssets() {
    const keys = [
      "hero", "beetle", "wasp", "mantis",
      "arachnid_monster", "moth", "dragonfly", "butterfly", "grasshopper"
    ];
    keys.forEach((key) => {
      const img = new Image();
      img.src = `assets/sprites/${key}.png`;
      img.onload = () => {
        this.customImages[key] = img;
      };
    });
  }

  // رسم شبكة بكسلات ملونة بدقة
  drawPixelMatrix(ctx, matrix, palette, x, y, pixelSize, flipX = false) {
    ctx.save();
    if (flipX) {
      const totalW = matrix[0].length * pixelSize;
      ctx.translate(x + totalW, y);
      ctx.scale(-1, 1);
      x = 0;
      y = 0;
    }
    for (let r = 0; r < matrix.length; r++) {
      const row = matrix[r];
      for (let c = 0; c < row.length; c++) {
        const ch = row[c];
        if (ch !== "." && palette[ch]) {
          ctx.fillStyle = palette[ch];
          ctx.fillRect(
            Math.round(x + c * pixelSize),
            Math.round(y + r * pixelSize),
            pixelSize,
            pixelSize
          );
        }
      }
    }
    ctx.restore();
  }

  // رسم البطلة الطالبة (شعر قصير داكن، نظارات واضحة، زي مدرسي ياباني، أنيميشن متعدد)
  drawHero(ctx, hero, time) {
    const px = 4; // حجم كل بكسل
    const w = 18 * px;
    const h = 28 * px;
    const drawX = Math.round(hero.x - w / 2);
    const bob = hero.state === "idle" ? Math.sin(time * 3.5) * 2 :
                hero.state === "walk" ? Math.abs(Math.sin(time * 10)) * -4 :
                hero.state === "run" ? Math.abs(Math.sin(time * 15)) * -5 :
                hero.state === "victory" ? Math.abs(Math.sin(time * 9)) * -8 :
                hero.state === "shock" ? -6 : 0;
    const drawY = Math.round(hero.y - h + bob);

    if (this.customImages.hero) {
      ctx.save();
      if (hero.facing < 0) {
        ctx.translate(hero.x + w / 2, drawY);
        ctx.scale(-1, 1);
        ctx.drawImage(this.customImages.hero, 0, 0, w, h);
      } else {
        ctx.drawImage(this.customImages.hero, drawX, drawY, w, h);
      }
      ctx.restore();
      return;
    }

    const palette = {
      H: "#1d1a2b", // شعر قصير داكن
      h: "#35304d", // لمعة الشعر
      S: "#fde8dc", // بشرة
      s: "#e6c3b3", // ظل البشرة
      G: "#a9e4ff", // عدسات النظارات
      F: "#2c283d", // إطار النظارات
      E: "#3c2f59", // العيون
      W: "#f7f5f0", // قميص الزي المدرسي الياباني
      N: "#26314a", // ياقة البحار وتنورة الزي
      R: "#d96b8a", // ربطة العنق الوردية الباهتة
      K: "#1e1b29", // الجوارب والحذاء
      B: "#ff8fa3"  // احمرار خفيف / تعبير
    };

    const walkFrame = Math.floor(time * (hero.state === "run" ? 14 : 9)) % 2;

    // الرأس والشعر القصير المميز والنظارات
    const headMatrix = [
      ".....HHHHHHH......",
      "...HHHHHHHHHHH....",
      "..HHHHhhHHHHHHH...",
      "..HHHSSSSSSSHHH...",
      ".HHHSSSSSSSSSHHH..",
      ".HHSSFFFSFFFSSHH..",
      ".HHSSFGFSFGFSSHH..",
      ".HHSSFFFSFFFSSHH..",
      "..HSSSSSSSSSSSH...",
      "..HSSSSB.BSSSS....",
      "...SSSSSSSSSS....."
    ];

    // تغيير تعبير الوجه حسب الحالة (مفاجأة، فوز، خسارة/ارتباك)
    if (hero.state === "shock" || hero.state === "lose") {
      headMatrix[6] = ".HHSSFGFSFGFSSHH..";
      headMatrix[9] = "..HSSSS...SSSS....";
    } else if (hero.state === "victory") {
      headMatrix[6] = ".HHSSFFFSFFFSSHH..";
      headMatrix[9] = "..HSSSSRRRssss....";
    }

    // الجسم بالزي المدرسي الياباني (Sailor Uniform)
    let bodyMatrix = [
      "....WWWWWWWWWW....",
      "...WNNNNRRNNNNW...",
      "..WWNNNNRRNNNNWW..",
      "..W.WWWWWWWWWW.W..",
      "..S.WWWWWWWWWW.S..",
      "....NNNNNNNNNN....",
      "....NNNNNNNNNN....",
      "....NNNNNNNNNN....",
      ".....SS....SS.....",
      ".....KK....KK.....",
      ".....KK....KK.....",
      "....KKK....KKK...."
    ];

    // حركة الأرجل أثناء المشي والركض
    if ((hero.state === "walk" || hero.state === "run") && walkFrame === 1) {
      bodyMatrix[8] = "....SS......SS....";
      bodyMatrix[9] = "...KK........KK...";
      bodyMatrix[10] = "...KK........KK...";
      bodyMatrix[11] = "..KKK........KKK..";
    } else if (hero.state === "victory") {
      // رفع الذراعين احتفالًا بالفوز
      bodyMatrix[1] = ".S.WNNNNRRNNNNW.S.";
      bodyMatrix[2] = ".W.WNNNNRRNNNNW.W.";
      bodyMatrix[3] = "....WWWWWWWWWW....";
      bodyMatrix[4] = "....WWWWWWWWWW....";
    } else if (hero.state === "lose") {
      // انحناء خفيف عند الخطأ
      bodyMatrix[3] = "...WWWWWWWWWWWW...";
      bodyMatrix[4] = "...W.WWWWWWWW.W...";
    }

    const fullMatrix = [...headMatrix, ...bodyMatrix];
    this.drawPixelMatrix(ctx, fullMatrix, palette, drawX, drawY, px, hero.facing < 0);
  }

  // رسم الحشرات العملاقة والوحش بتفاصيل غنية وحجم ضخم
  drawEnemy(ctx, enemy, time, shockProgress = 0, vanishProgress = 0) {
    if (vanishProgress >= 1) return;

    const scale = 6; // حجم عملاق مقارنة بالبطلة
    const floatY = Math.sin(time * 2.8) * 6;
    const talkShake = enemy.isTalking ? Math.sin(time * 22) * 3 : 0;
    const shockShake = shockProgress > 0 ? (Math.random() - 0.5) * 14 : 0;

    ctx.save();
    ctx.globalAlpha = Math.max(0, 1 - vanishProgress);

    const spriteData = this.getEnemySpriteData(enemy.spriteKey, time);
    const w = spriteData.matrix[0].length * scale;
    const h = spriteData.matrix.length * scale;
    const drawX = Math.round(enemy.x - w / 2 + shockShake);
    const drawY = Math.round(enemy.y - h + floatY + talkShake + vanishProgress * 25);

    if (this.customImages[enemy.spriteKey]) {
      ctx.drawImage(this.customImages[enemy.spriteKey], drawX, drawY, w, h);
    } else {
      // رسم مصفوفة الحشرة أو الوحش
      for (let r = 0; r < spriteData.matrix.length; r++) {
        // تأثير التفكك التدريجي عند الهزيمة
        if (vanishProgress > 0 && Math.random() < vanishProgress * 0.85) continue;
        const row = spriteData.matrix[r];
        for (let c = 0; c < row.length; c++) {
          const ch = row[c];
          if (ch !== "." && spriteData.palette[ch]) {
            if (vanishProgress > 0.2 && Math.random() < vanishProgress * 0.6) continue;
            ctx.fillStyle = shockProgress > 0 && Math.random() > 0.55
              ? "#ffffff"
              : spriteData.palette[ch];
            const scatterX = vanishProgress * (Math.random() - 0.5) * 40;
            const scatterY = -vanishProgress * Math.random() * 35;
            ctx.fillRect(
              Math.round(drawX + c * scale + scatterX),
              Math.round(drawY + r * scale + scatterY),
              scale,
              scale
            );
          }
        }
      }
    }

    // تأثير الكهرباء والومضات حول جسم الخصم عند الإجابة الصحيحة
    if (shockProgress > 0 && vanishProgress < 0.7) {
      this.drawElectricArcs(ctx, enemy.x, enemy.y - h / 2, w * 0.65, h * 0.65, time);
    }

    ctx.restore();
  }

  drawElectricArcs(ctx, cx, cy, rx, ry, time) {
    ctx.save();
    ctx.strokeStyle = "#9ef6ff";
    ctx.lineWidth = 3;
    ctx.shadowColor = "#6be8ff";
    ctx.shadowBlur = 14;

    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      let px = cx + (Math.random() - 0.5) * rx * 1.4;
      let py = cy + (Math.random() - 0.5) * ry * 1.4;
      ctx.moveTo(px, py);
      for (let seg = 0; seg < 4; seg++) {
        px += (Math.random() - 0.5) * 45;
        py += (Math.random() - 0.5) * 45;
        ctx.lineTo(px, py);
      }
      ctx.stroke();
    }
    ctx.restore();
  }

  getEnemySpriteData(key, time) {
    const wingFlap = Math.floor(time * 8) % 2 === 0;

    const sprites = {
      // 1. خنفساء عملاقة (6 أرجل، رأس وصدر وبطن، قرون استشعار)
      beetle: {
        palette: {
          D: "#241d38",
          P: "#59487a",
          L: "#9dbcd4",
          E: "#ff8fa3",
          A: "#e8dca8"
        },
        matrix: [
          "....A.........A.........",
          ".....A.......A..........",
          "......DDDDDDD...........",
          ".....DPEEEEPDD..........",
          "....DDDDDDDDDDD.........",
          "..LL.PPPPPPPPP.LL.......",
          ".LL.PPPPPLPPPPP.LL......",
          "....PPPPPLPPPPP.........",
          "..LL.PPPPPPPPPP.LL......",
          ".LL..DDDDDDDDDD..LL.....",
          ".....DDDDDDDDDD.........",
          "..LL..DDDDDDDD..LL......",
          ".LL....DDDDDD....LL.....",
          "........................"
        ]
      },

      // 2. دبور البلور العملاق (رأس، صدر، بطن مخطط بوضوح)
      wasp: {
        palette: {
          Y: "#e8dca8",
          D: "#231e30",
          W: "#cfe6f7",
          E: "#ff7b93"
        },
        matrix: [
          "...Y...........Y........",
          "....Y.........Y.........",
          ".....DDDDDDDDD..........",
          "....DDEEEEEEEDD.........",
          "..WWWW.DDDDD.WWWW.......",
          ".WWWWWWDDDDDWWWWWW......",
          "..WWWW..DDD..WWWW.......",
          ".......YYYYY............",
          "......DDDDDDD...........",
          ".....YYYYYYYYY..........",
          ".....DDDDDDDDD..........",
          "......YYYYYYY...........",
          ".......DDDDD............",
          "........DDD............."
        ]
      },

      // 3. فرس النبي الشاحب (تحول غير كامل)
      mantis: {
        palette: {
          G: "#a9d6b9",
          D: "#4d7863",
          E: "#f4f1ea",
          P: "#e6b8c9"
        },
        matrix: [
          ".....P.......P..........",
          "......P.....P...........",
          ".....GGGGGGGGG..........",
          "....GEEGGGGGEGG.........",
          ".....GGGGGGGGG..........",
          "...DD..GGGGG..DD........",
          "..DDDD.GGGGG.DDDD.......",
          ".DD..D.GGGGG.D..DD......",
          ".......DDDDD............",
          "......GGGGGGG...........",
          ".....GGGGGGGGG..........",
          "....DD.GGGGG.DD.........",
          "...DD...GGG...DD........",
          "..DD...........DD......."
        ]
      },

      // 4. وحش العنكبيات الخيالي (8 أرجل، بدون قرون استشعار، جسم من منطقتين)
      arachnid_monster: {
        palette: {
          B: "#1c1326",
          V: "#703868",
          M: "#e6b8c9",
          E: "#ff4d6d",
          C: "#9dbcd4"
        },
        matrix: [
          "........................",
          ".CC..................CC.",
          "CC..VVVVVVVVVVVVVV..CC..",
          "...VVBBBBBBBBBBBBVV.....",
          ".CC.VBBEEBBEBBEEBBV.CC..",
          "CC..VBBBBBBBBBBBBBV..CC.",
          ".....VVVBBBBBBBVVV......",
          ".CC...VVVVMMMVVVV...CC..",
          "CC...VVMMMMMMMMMVV...CC.",
          "....VVMMMMMMMMMMMVV.....",
          ".CC.VVMMMMMMMMMMMVV.CC..",
          "CC...VVVMMMMMMMVVV...CC.",
          ".......VVVVVVVVV........",
          "........................"
        ]
      },

      // 5. عثّة الليل الفضية (قرون استشعار ريشية كبيرة)
      moth: {
        palette: {
          W: "#f4f1ea",
          P: "#d8b4c8",
          D: "#463d5c",
          E: "#9dbcd4",
          A: "#e8dca8"
        },
        matrix: [
          "...AAA...........AAA....",
          "..AAAAA.........AAAAA...",
          "...AAA..DDDDD....AAA....",
          ".......DDEEEEDD.........",
          ".WWWWWW.DDDDD.WWWWWW....",
          "WWWWPPPPDDDDDPPPPWWWW...",
          "WWWPPPPDDDDDDDPPPPWWW...",
          ".WWWWWWDDDDDDDWWWWWW....",
          "..WWWW..DDDDD..WWWW.....",
          "...WW....DDD....WW......",
          "........................",
          "........................",
          "........................",
          "........................"
        ]
      },

      // 6. اليعسوب الطيفي (عيون مركبة ضخمة وأجنحة مزدوجة)
      dragonfly: {
        palette: {
          B: "#8ecae6",
          D: "#2b3a55",
          E: "#ff9ebb",
          W: "#e8f4fa"
        },
        matrix: [
          "......EEEEEEEEE.........",
          ".....EEEEEEEEEEE........",
          "......DDDDDDDDD.........",
          (wingFlap ? "WWWWWWWWDDDDDWWWWWWWW..." : ".WWWWWW.DDDDD.WWWWWW...."),
          "......BBBBBBBBB.........",
          (wingFlap ? ".WWWWWW.DDDDD.WWWWWW...." : "WWWWWWWWDDDDDWWWWWWWW..."),
          "........BBBBB...........",
          "........DDDDD...........",
          "........BBBBB...........",
          "........DDDDD...........",
          "........BBBBB...........",
          "........DDDDD...........",
          ".........BBB............",
          "........................"
        ]
      },

      // 7. فراشة الفجر الشاحبة (التحول الكامل)
      butterfly: {
        palette: {
          P: "#f2bfd4",
          Y: "#f5e6ad",
          D: "#382e4a",
          W: "#ffffff"
        },
        matrix: [
          ".....D...........D......",
          "......D.........D.......",
          ".PPPPPP..DDDDD..PPPPPP..",
          "PPPPYYYYDDDDDDDYYYYPPPP.",
          "PPPYYYYWDDDDDDDWYYYYPPP.",
          ".PPPPPP.DDDDDDD.PPPPPP..",
          "..PPPP...DDDDD...PPPP...",
          "..PPPYYYYDDDDDYYYYPPP...",
          "...PPPPPP.DDD.PPPPPP....",
          "....PPPP.......PPPP.....",
          "........................",
          "........................",
          "........................",
          "........................"
        ]
      },

      // 8. الجرادة الأسطورية (أرجل قفز خلفية ضخمة ومتحورة)
      grasshopper: {
        palette: {
          G: "#8ab899",
          L: "#c7e3b6",
          D: "#355245",
          E: "#e8dca8"
        },
        matrix: [
          "...D.........D..........",
          "....D.......D...........",
          "....GGGGGGGGG...........",
          "...GEEGGGGGEGG..........",
          "....GGGGGGGGG......LL...",
          ".....GGGGGGG......LLLL..",
          "....GGGGGGGGG....LL..LL.",
          "...GGGGGGGGGGG..LL....LL",
          "..DD.GGGGGGG.DDLL......L",
          ".DD...GGGGG...LL.......D",
          "......DDDDD..LL........D",
          "............LL........DD",
          "...........DD...........",
          "........................"
        ]
      }
    };

    return sprites[key] || sprites.beetle;
  }
}
