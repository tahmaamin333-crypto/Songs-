/* استوديو الأغاني — تطبيق صفحة واحدة، كله على الجهاز */
(function () {
  "use strict";

  /* ---------------- بيانات ---------------- */
  const GENRES = {
    "عاطفية": "Arabic romantic pop ballad, warm and melodic",
    "حزينة": "Arabic sad ballad, minor key",
    "دينية": "Arabic Islamic nasheed, spiritual",
    "أطفال": "Arabic children's song, playful singalong",
    "وطنية": "Arabic patriotic anthem, orchestral",
    "راب": "Egyptian hip-hop, rap",
    "مهرجانات": "Egyptian mahraganat, electro shaabi",
    "شعبي": "Egyptian shaabi pop, wedding energy",
    "مدح": "Arabic Sufi praise, devotional",
    "فرح": "Egyptian wedding pop, upbeat",
    "روك": "Arabic rock, live band",
    "إلكتروني": "Arabic electronic pop, modern club"
  };
  const DIALECTS = {
    "مصري": "Egyptian Arabic vocals",
    "فصحى": "Modern Standard Arabic vocals",
    "خليجي": "Gulf Arabic vocals",
    "شامي": "Levantine Arabic vocals",
    "مغربي": "Moroccan Arabic vocals"
  };
  const MOODS = {
    "حزين": "melancholic", "رومانسي": "romantic", "حماسي": "energetic",
    "هادي": "calm and intimate", "ملحمي": "epic", "مرح": "playful"
  };
  const INSTRUMENTS = {
    "عود": "oud", "قانون": "qanun", "ناي": "ney flute", "كمان": "violin",
    "كمانجات": "string section", "جيتار": "electric guitar", "بيانو": "piano",
    "سينث": "warm synth pads", "808": "808 sub bass", "درمز": "drum kit",
    "إيقاع مصري": "Egyptian percussion (tabla, riq)", "باص": "bass guitar",
    "أكورديون": "accordion", "طبلة": "tabla", "كورال": "choir"
  };
  const VOCALS = {
    "راجل": "male vocal", "ست": "female vocal", "ثنائي": "male and female duet",
    "كورس": "choir harmonies", "راب": "rap delivery", "أطفال": "children's voices"
  };
  const SECTIONS = {
    intro: "[Intro]", verse: "[Verse 1]", verse2: "[Verse 2]", prechorus: "[Pre-Chorus]",
    chorus: "[Chorus]", chorus2: "[Chorus]", bridge: "[Bridge]",
    instrumental: "[Instrumental Break]", outro: "[Outro]"
  };
  const SECTION_EN = {
    intro: "intro", verse: "verse", verse2: "verse 2", prechorus: "pre-chorus",
    chorus: "chorus", chorus2: "chorus 2", bridge: "bridge",
    instrumental: "instrumental break", outro: "outro"
  };
  const SECTION_LABELS = {
    intro: "مقدمة", verse: "كوبليه ١", verse2: "كوبليه ٢", prechorus: "ما قبل الكورس",
    chorus: "كورس", chorus2: "كورس ٢", bridge: "جسر", instrumental: "فاصل موسيقي", outro: "خاتمة"
  };
  const TAGS = ["[Intro]", "[Verse 1]", "[Verse 2]", "[Pre-Chorus]", "[Chorus]", "[Bridge]",
    "[Instrumental Break]", "[Outro]", "[male vocal]", "[female vocal]", "[whispered]",
    "[belting]", "[spoken word]", "[harmonies]", "[build]", "[drop]", "[end]"];

  const STYLE_LIMIT = 1000, LYRICS_LIMIT = 5000;

  const BUILTIN_PRESETS = [
    { id: "el_khal", name: "ستايل الخال", badge: "محلّل",
      desc: "هيب هوب مصري داكن، باص 808 وإيقاع تقيل، صوت راجل ومزاج تحدّي",
      prompt: "Egyptian hip-hop, dark trap, 152 BPM with a half-time feel, D minor, deep 808 sub bass, punchy trap drums, Egyptian percussion accents, sparse minor-key synth melody, warm low-mid mix, moody and defiant male rap vocal with a melodic hook" },
    { id: "ghawazia", name: "ستايل غجارية", badge: "محلّل",
      desc: "تراث ليبي بشكل حديث: صوت ست، إيقاع شمال أفريقي، باص فانكي ومزيج دافي",
      prompt: "Libyan heritage pop, 118 BPM, G minor, female lead vocal with folk ornamentation, funky syncopated bass line, North African hand percussion (darbuka, bendir), handclaps, modern club-ready mix, dark warm low end, confident and playful" },
    { id: "tarab", name: "طرَب شعبي", badge: "جاهز",
      desc: "ستايل الطرب المصري القديم: عود وقانون وكمانجات وصوت راجل دافئ",
      prompt: "Classic Egyptian tarab, 90 BPM, maqam-based melody, oud, qanun, string section and riq, warm male vocal with long melismatic phrases, live room sound, emotional and dignified" },
    { id: "ballad", name: "بالاد عاطفي", badge: "جاهز",
      desc: "بالاد حزين بطيء، بيانو ووترية، صوت راجل حزين",
      prompt: "Arabic romantic ballad, slow 72 BPM, minor key, solo piano and string section, soft male vocal up close, gentle build into a wide emotional chorus, intimate and aching" },
    { id: "mahraganat", name: "مهرجانات", badge: "جاهز",
      desc: "مهرجانات مصرية سريعة، سينث وإيقاع نادي وأوتوتيون",
      prompt: "Egyptian mahraganat, 128 BPM, electro shaabi, distorted synth stabs, heavy 4/4 club kick, autotuned male vocal, shouted hooks, raw street energy" },
    { id: "nasheed", name: "أنشودة دينية", badge: "جاهز",
      desc: "أنشودة إسلامية هادية، دف وإيقاع خفيف، كورال رجالي",
      prompt: "Arabic Islamic nasheed, 80 BPM, soft frame drum and light percussion, male lead with a small male choir answering, no string stabs, sincere and spacious" },
    { id: "kids", name: "أغنية أطفال", badge: "جاهز",
      desc: "لحن بسيط مبهج للأطفال، إيقاع خفيف وكورس أطفال",
      prompt: "Arabic children's song, 110 BPM, simple singalong melody, bright xylophone and ukulele, handclaps, children's choir on the chorus, playful and clean" },
    { id: "patriotic", name: "وطني ملحمي", badge: "جاهز",
      desc: "أغنية وطنية كبيرة، أوركسترا وطبول مسيرة وكورال",
      prompt: "Arabic patriotic anthem, 96 BPM, orchestral strings and brass, marching drums, big mixed choir on the chorus, wide cinematic reverb, proud and uplifting" },
    { id: "sufi", name: "مدح صوفي", badge: "جاهز",
      desc: "مدح صوفي بناي وإيقاع متكرر ومزاج روحاني",
      prompt: "Arabic Sufi praise song, 84 BPM, ney flute and frame drum, hypnotic repeating groove, group of male voices answering, live hall reverb, trance-like and devotional" },
    { id: "modern_trap", name: "تراب حديث", badge: "جاهز",
      desc: "تراب عربي حديث، سينث داكن وصوت راجل مغني",
      prompt: "Modern Arabic trap, 140 BPM, dark synth pads, rolling 808 bass, tight hi-hats, melodic male vocal with autotune, spacious and moody" }
  ];

  /* ---------------- حالة ---------------- */
  const LS = {
    get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  };

  const state = {
    title: "", genre: "عاطفية", dialect: "مصري", mood: "حزين", bpm: 96,
    instruments: ["عود", "إيقاع مصري"], vocal: "راجل", durationMin: 3,
    structure: ["intro", "verse", "prechorus", "chorus", "verse2", "chorus", "outro"],
    lyrics: "", presetName: "", presetPrompt: "", styleOverride: "", editingId: null
  };

  const $ = (id) => document.getElementById(id);

  function toast(msg) {
    const t = $("toast");
    t.textContent = msg;
    t.classList.add("on");
    clearTimeout(t._t);
    t._t = setTimeout(() => t.classList.remove("on"), 1600);
  }

  function copy(text, msg) {
    const done = () => toast(msg || "اتنسخ ✓");
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, () => fallbackCopy(text, done));
    } else fallbackCopy(text, done);
  }
  function fallbackCopy(text, done) {
    const ta = document.createElement("textarea");
    ta.value = text; ta.style.position = "fixed"; ta.style.opacity = "0";
    document.body.appendChild(ta); ta.select();
    try { document.execCommand("copy"); done(); } catch (e) { toast("انسخ يدوي"); }
    document.body.removeChild(ta);
  }

  /* ---------------- مولّد الستايل ---------------- */
  function tempoWord(bpm) {
    if (bpm <= 70) return "slow";
    if (bpm <= 92) return "mid-tempo";
    if (bpm <= 115) return "steady";
    if (bpm <= 135) return "up-tempo";
    return "fast";
  }

  function buildStylePrompt(s) {
    const parts = [];
    parts.push(GENRES[s.genre] || "Arabic pop");
    parts.push(tempoWord(s.bpm) + " " + s.bpm + " BPM");
    if (DIALECTS[s.dialect]) parts.push(DIALECTS[s.dialect]);
    if (VOCALS[s.vocal]) parts.push(VOCALS[s.vocal]);
    const inst = [];
    (s.instruments || []).forEach((i) => {
      const e = INSTRUMENTS[i];
      if (e && !inst.includes(e) && inst.length < 5) inst.push(e);
    });
    if (inst.length) parts.push(inst.join(", "));
    if (MOODS[s.mood]) parts.push(MOODS[s.mood]);
    parts.push("clean modern mix, wide stereo");
    let out = parts.join(", ");
    if (s.structure && s.structure.length) {
      out += ", arrangement: " + s.structure.map((k) => SECTION_EN[k] || k).join(", ");
      if (s.structure.includes("bridge")) out += ", bridge drops the drums before the last chorus";
    }
    return out.slice(0, STYLE_LIMIT);
  }

  function hasTags(t) { return t.indexOf("[") >= 0 && t.indexOf("]") >= 0; }

  function cleanTags(text) {
    if (!text) return "";
    let t = text.replace(/\r\n/g, "\n");
    t = t.replace(/[ \t]*\[/g, "\n[");
    t = t.replace(/\][ \t]*(?=[^\n])/g, "]\n");
    t = t.replace(/\n{3,}/g, "\n\n");
    return t.split("\n").map((l) => l.trim()).join("\n").trim();
  }

  function scaffold(structure) {
    return structure.map((k) => (SECTIONS[k] || "[Verse]") + "\n").join("\n").trim();
  }

  function applyStructure(lyrics, structure) {
    const clean = (lyrics || "").trim();
    if (!structure.length) return clean;
    if (!clean) return scaffold(structure);
    if (hasTags(clean)) return cleanTags(clean);

    let paragraphs = clean.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
    if (paragraphs.length < 2) {
      const lines = clean.split("\n");
      const chunks = Math.min(structure.length, Math.max(1, Math.floor(lines.length / 2)));
      if (chunks <= 1) return (SECTIONS[structure[0]] || "[Verse]") + "\n" + clean;
      paragraphs = [];
      const per = Math.ceil(lines.length / chunks);
      for (let i = 0; i < lines.length; i += per) {
        paragraphs.push(lines.slice(i, i + per).join("\n").trim());
      }
    }
    return paragraphs.map((p, i) =>
      (SECTIONS[structure[Math.min(i, structure.length - 1)]] || "[Verse]") + "\n" + p
    ).join("\n\n").trim();
  }

  function finalLyrics(s) {
    const lyr = s.lyrics || "";
    if (hasTags(lyr)) return cleanTags(lyr);
    if (s.structure && s.structure.length) return applyStructure(lyr, s.structure);
    return lyr.trim();
  }

  function summaryLine(s) {
    const bits = [];
    if (s.genre) bits.push(s.genre);
    if (s.mood) bits.push(s.mood);
    bits.push(s.bpm + " BPM");
    if (s.vocal) bits.push(s.vocal);
    return bits.join(" · ");
  }

  /* ---------------- رندر الشرائح ---------------- */
  function chipRow(el, items, isOn, onPick) {
    el.innerHTML = "";
    items.forEach((item) => {
      const b = document.createElement("button");
      b.className = "chip" + (isOn(item) ? " on" : "");
      b.textContent = item;
      b.onclick = () => { onPick(item); };
      el.appendChild(b);
    });
  }

  function renderBuild() {
    chipRow($("chipsGenre"), Object.keys(GENRES), (i) => i === state.genre,
      (i) => { state.genre = i; renderBuild(); });
    chipRow($("chipsDialect"), Object.keys(DIALECTS), (i) => i === state.dialect,
      (i) => { state.dialect = i; renderBuild(); });
    chipRow($("chipsMood"), Object.keys(MOODS), (i) => i === state.mood,
      (i) => { state.mood = i; renderBuild(); });
    chipRow($("chipsVocal"), Object.keys(VOCALS), (i) => i === state.vocal,
      (i) => { state.vocal = i; renderBuild(); });
    chipRow($("chipsInst"), Object.keys(INSTRUMENTS), (i) => state.instruments.includes(i),
      (i) => {
        const idx = state.instruments.indexOf(i);
        if (idx >= 0) state.instruments.splice(idx, 1);
        else {
          if (state.instruments.length >= 5) { toast("٥ آلات كفاية"); return; }
          state.instruments.push(i);
        }
        renderBuild();
      });

    const durs = [["٢ دقايق", 2], ["٣ دقايق", 3], ["٤ دقايق", 4], ["٥ دقايق", 5]];
    chipRow($("chipsDur"), durs.map((d) => d[0]), (l) => durs.find((d) => d[0] === l)[1] === state.durationMin,
      (l) => { state.durationMin = durs.find((d) => d[0] === l)[1]; renderBuild(); });

    $("bpm").value = state.bpm;
    $("tempoLabel").textContent = state.bpm + " BPM";
    $("songTitle").value = state.title;
    $("lyrics").value = state.lyrics;
    updateLyrCounter();

    const st = $("structure");
    st.innerHTML = "";
    state.structure.forEach((key, i) => {
      const row = document.createElement("div");
      row.className = "sect-row";
      const label = document.createElement("span");
      label.textContent = (i + 1) + ". " + (SECTION_LABELS[key] || key);
      row.appendChild(label);
      const mk = (svg, fn, danger) => {
        const b = document.createElement("button");
        b.innerHTML = svg;
        if (danger) b.style.color = "var(--danger)";
        b.onclick = fn;
        return b;
      };
      row.appendChild(mk('<svg viewBox="0 0 24 24"><path d="M4 12l1.4 1.4L11 7.8V20h2V7.8l5.6 5.6L20 12l-8-8-8 8z"/></svg>',
        () => { if (i > 0) { const t = state.structure[i - 1]; state.structure[i - 1] = state.structure[i]; state.structure[i] = t; renderBuild(); } }));
      row.appendChild(mk('<svg viewBox="0 0 24 24"><path d="M20 12l-1.4-1.4L13 16.2V4h-2v12.2L5.4 10.6 4 12l8 8 8-8z"/></svg>',
        () => { if (i < state.structure.length - 1) { const t = state.structure[i + 1]; state.structure[i + 1] = state.structure[i]; state.structure[i] = t; renderBuild(); } }));
      row.appendChild(mk('<svg viewBox="0 0 24 24"><path d="M6 19a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/></svg>',
        () => { if (state.structure.length > 1) { state.structure.splice(i, 1); renderBuild(); } }, true));
      st.appendChild(row);
    });
  }

  function updateLyrCounter() {
    const t = $("lyrics").value;
    const c = $("lyrCounter");
    c.textContent = t.length + " حرف";
    c.className = "counter" + (t.length > LYRICS_LIMIT ? " over" : "");
  }

  /* ---------------- النتيجة ---------------- */
  function renderResult() {
    const s = state;
    const style = s.styleOverride || s.presetPrompt || buildStylePrompt(s);
    const lyrics = finalLyrics(s);
    $("resTitle").textContent = s.title || "أغنية بدون اسم";
    $("resSummary").textContent = summaryLine(s);
    $("styleOut").textContent = style;
    $("lyricsOut").textContent = lyrics || "—";
    $("styleCounter").textContent = style.length + " / " + STYLE_LIMIT;
    const over = lyrics.length > LYRICS_LIMIT;
    $("lyrOutCounter").textContent = lyrics.length + " / " + LYRICS_LIMIT;
    $("lyrOutCounter").className = "counter" + (over ? " over" : "");
    state._style = style; state._lyrics = lyrics;
  }

  /* ---------------- المكتبة ---------------- */
  function getSongs() { return LS.get("songs", []); }

  function saveSong() {
    const songs = getSongs();
    const song = {
      id: state.editingId || ("s" + Date.now()),
      title: state.title || "بدون اسم",
      genre: state.genre, dialect: state.dialect, mood: state.mood,
      bpm: state.bpm, instruments: state.instruments.slice(), vocal: state.vocal,
      durationMin: state.durationMin, structure: state.structure.slice(),
      lyrics: state.lyrics, style: state._style || "", presetName: state.presetName,
      createdAt: Date.now()
    };
    const i = songs.findIndex((x) => x.id === song.id);
    if (i >= 0) songs[i] = song; else songs.unshift(song);
    LS.set("songs", songs);
    state.editingId = song.id;
    toast("اتحفظت في المكتبة ✓");
  }

  function renderLibrary() {
    const box = $("libraryList");
    const songs = getSongs();
    if (!songs.length) {
      box.innerHTML = '<div class="empty">مفيش أغاني محفوظة لسه.<br>اعمل أغنية واضغط «حفظ في المكتبة».</div>';
      return;
    }
    box.innerHTML = "";
    songs.forEach((s) => {
      const el = document.createElement("div");
      el.className = "list-item";
      el.innerHTML = '<div class="meta"><b></b><small></small></div>' +
        '<button class="btn ghost small" data-act="open">فتح</button>' +
        '<button class="btn ghost small" data-act="del" style="color:var(--danger)">مسح</button>';
      el.querySelector("b").textContent = s.title;
      el.querySelector("small").textContent = summaryLine(s);
      el.querySelector('[data-act="open"]').onclick = () => {
        Object.assign(state, {
          title: s.title, genre: s.genre, dialect: s.dialect, mood: s.mood, bpm: s.bpm,
          instruments: (s.instruments || []).slice(), vocal: s.vocal, durationMin: s.durationMin,
          structure: (s.structure || []).slice(), lyrics: s.lyrics || "",
          presetName: s.presetName || "", presetPrompt: s.presetName ? (s.style || "") : "",
          styleOverride: s.style || "", editingId: s.id
        });
        renderBuild(); renderResult(); go("result");
      };
      el.querySelector('[data-act="del"]').onclick = () => {
        LS.set("songs", getSongs().filter((x) => x.id !== s.id));
        renderLibrary();
        toast("اتمسحت");
      };
      box.appendChild(el);
    });
  }

  /* ---------------- البريسِتات ---------------- */
  function customPresets() { return LS.get("presets", []); }

  function addPreset(p) {
    const all = customPresets();
    all.unshift(Object.assign({ id: "p" + Date.now(), badge: "بتاعي" }, p));
    LS.set("presets", all);
  }

  function renderPresets() {
    const box = $("presetList");
    box.innerHTML = "";
    const all = customPresets().concat(BUILTIN_PRESETS);
    all.forEach((p) => {
      const card = document.createElement("div");
      card.className = "card";
      card.innerHTML =
        '<div class="row between"><h2></h2><span class="pill"></span></div>' +
        '<p class="sub"></p><div class="code"></div>' +
        '<div class="row" style="margin-top:10px;gap:8px">' +
        '<button class="btn small" data-a="use" style="flex:1">استخدم</button>' +
        '<button class="btn ghost small" data-a="copy" style="flex:1">نسخ</button>' +
        '<button class="btn ghost small" data-a="del" style="flex:1;color:var(--danger)">مسح</button></div>';
      card.querySelector("h2").textContent = p.name;
      card.querySelector(".pill").textContent = p.badge || "جاهز";
      card.querySelector(".sub").textContent = p.desc || "";
      card.querySelector(".code").textContent = p.prompt;
      card.querySelector('[data-a="use"]').onclick = () => {
        Object.assign(state, {
          presetName: p.name, presetPrompt: p.prompt, styleOverride: "", title: state.title,
          editingId: null
        });
        renderBuild(); renderResult(); go("result");
        toast("البريسِت اتطبّق");
      };
      card.querySelector('[data-a="copy"]').onclick = () => copy(p.prompt);
      const del = card.querySelector('[data-a="del"]');
      if (!p.id.startsWith("p")) del.style.display = "none";
      del.onclick = () => {
        LS.set("presets", customPresets().filter((x) => x.id !== p.id));
        renderPresets();
      };
      box.appendChild(card);
    });
  }

  /* ---------------- تحليل الصوت ---------------- */
  function fft(re, im) {
    const n = re.length;
    for (let i = 1, j = 0; i < n; i++) {
      let bit = n >> 1;
      for (; j & bit; bit >>= 1) j ^= bit;
      j ^= bit;
      if (i < j) {
        let t = re[i]; re[i] = re[j]; re[j] = t;
        t = im[i]; im[i] = im[j]; im[j] = t;
      }
    }
    for (let len = 2; len <= n; len <<= 1) {
      const ang = -2 * Math.PI / len;
      const wr = Math.cos(ang), wi = Math.sin(ang);
      for (let i = 0; i < n; i += len) {
        let cr = 1, ci = 0;
        for (let k = 0; k < len / 2; k++) {
          const a = i + k, b = i + k + len / 2;
          const vr = re[b] * cr - im[b] * ci;
          const vi = re[b] * ci + im[b] * cr;
          re[b] = re[a] - vr; im[b] = im[a] - vi;
          re[a] += vr; im[a] += vi;
          const nr = cr * wr - ci * wi;
          ci = cr * wi + ci * wr; cr = nr;
        }
      }
    }
  }

  const NOTES = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
  const KRUM_MAJ = [6.35, 2.23, 3.48, 2.33, 4.38, 4.09, 2.52, 5.19, 2.39, 3.66, 2.29, 2.88];
  const KRUM_MIN = [6.33, 2.68, 3.52, 5.38, 2.60, 3.53, 2.54, 4.75, 3.98, 2.69, 3.34, 3.17];

  function corr(a, b) {
    let ma = 0, mb = 0;
    for (let i = 0; i < 12; i++) { ma += a[i]; mb += b[i]; }
    ma /= 12; mb /= 12;
    let num = 0, da = 0, db = 0;
    for (let i = 0; i < 12; i++) {
      num += (a[i] - ma) * (b[i] - mb);
      da += (a[i] - ma) ** 2; db += (b[i] - mb) ** 2;
    }
    return (da <= 0 || db <= 0) ? -2 : num / Math.sqrt(da * db);
  }

  function analyzeBuffer(buffer) {
    const sr = buffer.sampleRate;
    const dur = buffer.duration;
    const ch0 = buffer.getChannelData(0);
    const ch1 = buffer.numberOfChannels > 1 ? buffer.getChannelData(1) : null;

    // take up to 90s starting at ~15% to skip long intros
    const start = dur > 40 ? Math.floor(ch0.length * 0.15) : 0;
    const maxLen = Math.min(ch0.length - start, sr * 90);
    const mono = new Float32Array(maxLen);
    for (let i = 0; i < maxLen; i++) {
      mono[i] = ch1 ? (ch0[start + i] + ch1[start + i]) / 2 : ch0[start + i];
    }

    const N = 2048, HOP = 1024;
    const frames = Math.max(1, 1 + Math.floor((mono.length - N) / HOP));
    const win = new Float32Array(N);
    for (let i = 0; i < N; i++) win[i] = 0.5 - 0.5 * Math.cos(2 * Math.PI * i / (N - 1));

    const onset = new Float32Array(frames);
    const chroma = new Float64Array(12);
    let prevMag = null, centroidNum = 0, magSum = 0, bassE = 0, allE = 0, sumSq = 0;
    const binHz = sr / N;
    const re = new Float64Array(N), im = new Float64Array(N);

    for (let f = 0; f < frames; f++) {
      const off = f * HOP;
      for (let i = 0; i < N; i++) { re[i] = mono[off + i] * win[i]; im[i] = 0; }
      fft(re, im);
      const half = N / 2;
      const mag = new Float64Array(half);
      for (let k = 0; k < half; k++) mag[k] = Math.hypot(re[k], im[k]);
      if (prevMag) {
        let s = 0;
        for (let k = 1; k < half; k++) { const d = mag[k] - prevMag[k]; if (d > 0) s += d; }
        onset[f] = s;
      }
      prevMag = mag;
      for (let k = 1; k < half; k++) {
        const hz = k * binHz;
        const e = mag[k] * mag[k];
        centroidNum += hz * mag[k]; magSum += mag[k];
        allE += e; if (hz < 200) bassE += e;
        if (hz >= 65 && hz <= 2000) {
          let pc = Math.round(12 * Math.log2(hz / 440)) % 12;
          if (pc < 0) pc += 12;
          chroma[pc] += mag[k];
        }
      }
      if (f % 4 === 0) {
        for (let i = 0; i < N && off + i < mono.length; i++) sumSq += mono[off + i] * mono[off + i];
      }
    }

    const centroid = magSum > 0 ? centroidNum / magSum : 2000;
    const bassRatio = allE > 0 ? bassE / allE : 0.4;
    const rms = Math.sqrt(sumSq / Math.max(1, mono.length / 4));
    const energyDb = 20 * Math.log10(Math.max(rms, 1e-6));

    // tempo
    const fps = sr / HOP;
    let mean = 0;
    for (let i = 0; i < frames; i++) mean += onset[i];
    mean /= frames;
    const o = new Float32Array(frames);
    for (let i = 0; i < frames; i++) o[i] = onset[i] - mean;
    const minLag = Math.floor(fps * 60 / 200), maxLag = Math.ceil(fps * 60 / 60);
    let best = -1, bestLag = 0;
    const ac = new Float64Array(maxLag + 2);
    for (let lag = minLag; lag <= Math.min(maxLag, frames - 2); lag++) {
      let s = 0;
      for (let i = 0; i + lag < frames; i++) s += o[i] * o[i + lag];
      ac[lag] = s / frames;
      if (ac[lag] > best) { best = ac[lag]; bestLag = lag; }
    }
    let refined = bestLag;
    if (bestLag > minLag && bestLag < maxLag) {
      const y0 = ac[bestLag - 1], y1 = ac[bestLag], y2 = ac[bestLag + 1];
      const den = y0 - 2 * y1 + y2;
      if (Math.abs(den) > 1e-9) refined = bestLag + 0.5 * (y0 - y2) / den;
    }
    // اختيار الأوكتاف الصح: لو نص المدة أو ضعفها بنفس القوة، فضّل المدى ٨٥–١٦٥
    let bpm = 100;
    if (bestLag) {
      const cands = [refined, refined / 2, refined * 2].filter((l) => l >= minLag && l <= maxLag);
      let bestScore = -1, bestL = refined;
      cands.forEach((l) => {
        const v = ac[Math.round(l)] || 0;
        const b = 60 * fps / l;
        const w = (b >= 70 && b <= 180) ? 1 : 0.8;
        if (v * w > bestScore) { bestScore = v * w; bestL = l; }
      });
      bpm = Math.round(60 * fps / bestL);
    }

    // key
    let total = 0;
    for (let i = 0; i < 12; i++) total += chroma[i];
    let bestKey = -2, root = 0, minor = true;
    if (total > 0) {
      const c = Array.from(chroma, (v) => v / total);
      for (let r = 0; r < 12; r++) {
        const rot = c.map((_, i) => c[(i + r) % 12]);
        const cm = corr(rot, KRUM_MAJ), cn = corr(rot, KRUM_MIN);
        if (cm > bestKey) { bestKey = cm; root = r; minor = false; }
        if (cn > bestKey) { bestKey = cn; root = r; minor = true; }
      }
    }

    // descriptors
    const tags = [], ar = [];
    if (bassRatio > 0.55) { tags.push("deep 808-style low end"); ar.push("باص تقيل جداً"); }
    else if (bassRatio > 0.35) { tags.push("warm low end"); ar.push("باص دافي"); }
    else { tags.push("balanced low end"); ar.push("باص متوازن"); }

    if (centroid < 1200) { tags.push("dark warm mix"); ar.push("مزيج داكن"); }
    else if (centroid > 2800) { tags.push("bright airy mix"); ar.push("مزيج ساطع"); }
    else { tags.push("natural mix"); ar.push("مزيج طبيعي"); }

    if (energyDb > -14) { tags.push("loud punchy master"); ar.push("ماستر عالي"); }
    else if (energyDb < -24) { tags.push("soft dynamic master"); ar.push("ماستر هادي"); }

    tags.push(minor ? "minor key" : "major key");

    const prompt = ["Arabic pop", bpm + " BPM", NOTES[root] + (minor ? " minor" : " major")]
      .concat(tags).concat(["male vocal"]).join(", ");

    return { bpm, key: NOTES[root], minor, duration: dur, energyDb, centroid, bassRatio, prompt, character: ar.join(" · ") };
  }

  function handleFile(file) {
    const status = $("analyzeStatus");
    status.textContent = "بيحلل… (" + file.name + ")";
    const reader = new FileReader();
    reader.onload = () => {
      const AC = window.AudioContext || window.webkitAudioContext;
      const ctx = new AC();
      ctx.decodeAudioData(reader.result).then((buf) => {
        setTimeout(() => {
          try {
            const r = analyzeBuffer(buf);
            $("stBpm").textContent = r.bpm + " BPM";
            $("stDur").textContent = Math.floor(r.duration / 60) + ":" + String(Math.round(r.duration % 60)).padStart(2, "0");
            $("stEnergy").textContent = r.energyDb.toFixed(1) + " dB";
            $("stBright").textContent = Math.round(r.centroid) + " Hz";
            $("analyzePrompt").value = r.prompt;
            $("analyzeStats").style.display = "block";
            status.textContent = r.character + " · " + r.key + (r.minor ? " minor" : " major");
            window._lastAnalysis = r;
            ctx.close();
          } catch (e) {
            status.textContent = "مش عارف أحلل الملف ده";
          }
        }, 30);
      }).catch(() => { status.textContent = "مش عارف أقرأ الملف ده (جرّب MP3 أو M4A)"; });
    };
    reader.readAsArrayBuffer(file);
  }

  /* ---------------- تنقّل ---------------- */
  const TITLES = {
    build: ["استوديو الأغاني", "جهّز أغنيتك كاملة… والصقها في Suno أو Udio"],
    result: ["أغنية جاهزة", "انسخ البرومبت والكلمات وافتح الموقع"],
    presets: ["بريسِتات الستايل", "ستايلات جاهزة تبدأ منها"],
    library: ["مكتبتي", "الأغاني المحفوظة على جهازك"],
    analyze: ["تحليل أغنية", "من ملف صوتي على جهازك أو لينك"]
  };

  function go(view) {
    document.querySelectorAll(".view").forEach((v) => v.classList.remove("on"));
    $("view-" + view).classList.add("on");
    document.querySelectorAll(".nav button").forEach((b) => b.classList.toggle("on", b.dataset.view === view));
    $("hdrTitle").textContent = TITLES[view][0];
    $("hdrSub").textContent = TITLES[view][1];
    window.scrollTo({ top: 0, behavior: "instant" });
    if (view === "library") renderLibrary();
    if (view === "presets") renderPresets();
    if (view === "result") renderResult();
  }

  /* ---------------- ربط الأحداث ---------------- */
  function bind() {
    $("songTitle").oninput = (e) => { state.title = e.target.value; };
    $("bpm").oninput = (e) => {
      state.bpm = +e.target.value;
      $("tempoLabel").textContent = state.bpm + " BPM";
    };
    $("lyrics").oninput = (e) => { state.lyrics = e.target.value; updateLyrCounter(); };

    TAGS.forEach((t) => {
      const b = document.createElement("button");
      b.className = "tag"; b.textContent = t;
      b.onclick = () => {
        const ta = $("lyrics");
        const start = ta.selectionStart || ta.value.length;
        const before = ta.value.slice(0, start);
        const after = ta.value.slice(start);
        const ins = (before === "" || before.endsWith("\n") ? "" : "\n") + t + "\n";
        ta.value = before + ins + after;
        ta.focus();
        ta.selectionStart = ta.selectionEnd = (before + ins).length;
        state.lyrics = ta.value;
        updateLyrCounter();
      };
      $("tagBar").appendChild(b);
    });

    $("btnScaffold").onclick = () => {
      $("lyrics").value = scaffold(state.structure);
      state.lyrics = $("lyrics").value;
      updateLyrCounter();
    };
    $("btnApply").onclick = () => {
      $("lyrics").value = applyStructure($("lyrics").value, state.structure);
      state.lyrics = $("lyrics").value;
      updateLyrCounter();
    };
    $("btnClean").onclick = () => {
      $("lyrics").value = cleanTags($("lyrics").value);
      state.lyrics = $("lyrics").value;
      updateLyrCounter();
    };
    $("btnSuggest").onclick = () => {
      const base = ["intro", "verse", "prechorus", "chorus"];
      if (state.durationMin >= 3) base.push("verse2", "chorus");
      if (state.durationMin >= 4) base.push("bridge", "chorus2");
      base.push("outro");
      state.structure = base;
      renderBuild();
    };
    $("btnAddSect").onclick = () => {
      const keys = Object.keys(SECTIONS);
      const pick = prompt("اكتب اسم المقطع: " + keys.map((k) => SECTION_LABELS[k]).join(" / "));
      if (!pick) return;
      const found = keys.find((k) => SECTION_LABELS[k] === pick.trim());
      if (found) { state.structure.push(found); renderBuild(); }
      else toast("مش لاقي المقطع ده");
    };

    $("btnResult").onclick = () => {
      if (!state.title.trim()) state.title = $("songTitle").value.trim() || "بدون اسم";
      renderResult();
      go("result");
    };
    $("btnBackBuild").onclick = () => go("build");
    $("btnCopyStyle").onclick = () => copy(state._style || "");
    $("btnCopyLyrics").onclick = () => copy(state._lyrics || "");
    $("btnEditStyle").onclick = () => {
      const v = prompt("عدّل البرومبت:", state._style || "");
      if (v !== null) { state.styleOverride = v.trim(); renderResult(); }
    };
    $("btnSuno").onclick = () => window.open("https://suno.com/create", "_blank", "noopener");
    $("btnUdio").onclick = () => window.open("https://www.udio.com/create", "_blank", "noopener");
    $("btnSave").onclick = saveSong;

    document.querySelectorAll(".nav button").forEach((b) => {
      b.onclick = () => go(b.dataset.view);
    });

    $("themeBtn").onclick = () => {
      const cur = document.documentElement.getAttribute("data-theme");
      const next = cur === "dark" ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", next);
      LS.set("theme", next);
      document.querySelector('meta[name=theme-color]').setAttribute("content", next === "dark" ? "#0d0a16" : "#f5f3fb");
    };

    $("btnPick").onclick = () => $("audioFile").click();
    $("audioFile").onchange = (e) => { if (e.target.files[0]) handleFile(e.target.files[0]); };
    $("btnCopyAn").onclick = () => copy($("analyzePrompt").value);

    const saveAn = (text, label) => {
      if (!text || !text.trim()) { toast("مفيش وصف"); return; }
      const name = prompt("اسم البريسِت:", label || "ستايل مخصص");
      if (!name) return;
      addPreset({ name: name, desc: "بريسِت من تحليل", prompt: text.trim() });
      renderPresets();
      toast("اتضاف للستايلات ✓");
    };
    $("btnSaveAn").onclick = () => {
      const r = window._lastAnalysis;
      saveAn($("analyzePrompt").value, r ? "ستايل " + r.bpm + " BPM" : "ستايل مخصص");
    };
    $("btnSavePasted").onclick = () => saveAn($("pastePrompt").value, "ستايل من لينك");

    $("linkInput").value = LS.get("link", "");
    $("btnSaveLink").onclick = () => { LS.set("link", $("linkInput").value.trim()); toast("اللينك اتحفظ ✓"); };
    $("btnAsk").onclick = () => {
      const link = $("linkInput").value.trim();
      if (link) LS.set("link", link);
      copy("حلّل الأغنية دي واديني وصف الستايل بالإنجليزي: " + link, "اللينك اتنسخ — الزقه في الشات");
      window.open("https://t.me/instinct_telegram_bot", "_blank", "noopener");
    };
  }

  /* ---------------- بدء ---------------- */
  const qs = new URLSearchParams(location.search);
  const savedTheme = qs.get("theme") || LS.get("theme", "dark");
  document.documentElement.setAttribute("data-theme", savedTheme);

  bind();
  renderBuild();

  const initial = (location.hash || "").replace("#", "");
  if (initial === "result") { renderResult(); go("result"); }
  else if (TITLES[initial]) go(initial);

  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("sw.js").catch(() => {});
    });
  }
})();
