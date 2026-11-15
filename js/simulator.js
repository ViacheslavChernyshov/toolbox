/**
 * Toolbox Interactive Bot Simulator
 * Simulates real-time link extraction, Whisper AI transcription, format conversion & compression
 */
(function () {
  const PRESETS = {
    tiktok: {
      type: "url",
      input: "https://www.tiktok.com/@tech_guru/video/738291048201",
      title: "TikTok: AI Tech Trends in 2026",
      uploader: "@tech_guru",
      duration: "0:45",
      filesize: "14.2 MB",
      badge: "No Watermark • 1080p 60fps",
      actions: [
        { label: "📥 Video (Clean)", action: "dl_clean" },
        { label: "🎵 Audio Track (MP3)", action: "audio_mp3" },
        { label: "🖼️ Photos / Slides", action: "photos" },
        { label: "🎙️ Transcribe AI", action: "transcribe" }
      ]
    },
    youtube: {
      type: "url",
      input: "https://www.youtube.com/watch?v=k38F9b7W8aM",
      title: "Cyberpunk City 8K HDR 60FPS Showcase",
      uploader: "Future Vision Labs",
      duration: "14:20",
      filesize: "482 MB (4K) / 24 MB (1080p)",
      badge: "YouTube 4K / 8K Master",
      actions: [
        { label: "📥 4K Ultra", action: "dl_4k" },
        { label: "📥 1080p (Fast)", action: "dl_1080" },
        { label: "🎵 MP3 320kbps", action: "mp3_320" },
        { label: "📝 Subtitles / Text", action: "subtitles" }
      ]
    },
    insta: {
      type: "url",
      input: "https://www.instagram.com/reel/C-82kL90pQx/",
      title: "Instagram Reel: Cinematic Drone Shots",
      uploader: "@travel.lens",
      duration: "0:30",
      filesize: "9.8 MB",
      badge: "Instagram Reels • Full HD",
      actions: [
        { label: "📥 Download Video", action: "dl_video" },
        { label: "🎵 Audio Only", action: "audio_only" },
        { label: "🖼️ Cover Photo", action: "thumbnail" },
        { label: "☁️ Save to Cloud", action: "cloud" }
      ]
    },
    voice: {
      type: "audio",
      input: "voice_note_memo_2026.ogg (0:48)",
      title: "Voice Memo: Project Architecture Brief",
      uploader: "Telegram Voice Message",
      duration: "0:48",
      filesize: "840 KB",
      badge: "Groq Whisper Large-v3 • Cloud AI",
      actions: [
        { label: "📝 Full Transcription", action: "transcribe" },
        { label: "🔄 Convert Audio", action: "convert_audio" },
        { label: "🗜️ Compress Audio", action: "compress_audio" },
        { label: "🔣 Audio Hash", action: "hash" }
      ]
    },
    compress: {
      type: "compress",
      input: "drone_footage_raw_4k.mp4 (84.6 MB)",
      title: "Raw 4K Drone Footage (Uncompressed)",
      uploader: "Local Video File",
      duration: "1:15",
      filesize: "84.6 MB ➔ 12.8 MB (-85%)",
      badge: "FFmpeg H.264 CRF • 3 Presets",
      actions: [
        { label: "🗜️ Compress (High/Med/Low)", action: "compress" },
        { label: "🔄 Convert to WebM", action: "to_webm" },
        { label: "🎵 Extract Audio", action: "extract_audio" },
        { label: "☁️ Cloud Upload (>50MB)", action: "cloud" }
      ]
    }
  };

  let isProcessing = false;

  function initSimulator() {
    const inputEl = document.querySelector("#sim-input");
    const runBtn = document.querySelector("#sim-run-btn");
    const terminalLogs = document.querySelector("#sim-logs");
    const previewContainer = document.querySelector("#sim-preview");
    const presetButtons = document.querySelectorAll(".sim-preset-btn");
    const tabButtons = document.querySelectorAll(".sim-tab");

    if (!inputEl || !runBtn) return;

    // Preset button clicks
    presetButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const presetKey = btn.getAttribute("data-preset");
        if (PRESETS[presetKey]) {
          presetButtons.forEach((b) => b.classList.remove("active"));
          btn.classList.add("active");
          inputEl.value = PRESETS[presetKey].input;
          runSimulation(PRESETS[presetKey]);
        }
      });
    });

    // Tab buttons
    tabButtons.forEach((tab) => {
      tab.addEventListener("click", () => {
        tabButtons.forEach((t) => t.classList.remove("active"));
        tab.classList.add("active");
        const tabType = tab.getAttribute("data-tab");
        if (tabType === "audio") {
          inputEl.value = "audio_memo_whisper_sample.ogg";
          runSimulation(PRESETS.voice);
        } else if (tabType === "compress") {
          inputEl.value = "video_sample_84mb.mp4";
          runSimulation(PRESETS.compress);
        } else if (tabType === "convert") {
          inputEl.value = "scanned_contract_page.jpg";
          runSimulation({
            type: "convert",
            input: "scanned_contract_page.jpg",
            title: "High-Res Photo / Document Scan",
            uploader: "Image & PDF Studio",
            duration: "Single Page",
            filesize: "4.2 MB",
            badge: "Pillow PDF / WebP / Resize",
            actions: [
              { label: "📄 Convert to PDF", action: "to_pdf" },
              { label: "🔄 Convert to WebP", action: "to_webp" },
              { label: "🗜️ Compress Image", action: "compress_img" },
              { label: "🔑 SHA-256 Hash", action: "sha256" }
            ]
          });
        } else {
          inputEl.value = PRESETS.tiktok.input;
          runSimulation(PRESETS.tiktok);
        }
      });
    });

    // Run Button click
    runBtn.addEventListener("click", () => {
      const val = inputEl.value.trim();
      if (!val) {
        inputEl.focus();
        return;
      }

      // Check if matches preset, otherwise treat as general link
      let matched = Object.values(PRESETS).find((p) => p.input === val);
      if (!matched) {
        matched = {
          type: "url",
          input: val,
          title: "Extracted Media Stream: " + (val.length > 35 ? val.substring(0, 32) + "..." : val),
          uploader: "Universal Web Extractor",
          duration: "Auto-detected",
          filesize: "Optimal Stream",
          badge: "yt-dlp 1700+ Cluster Verified",
          actions: [
            { label: "📥 Download Best Quality", action: "dl_best" },
            { label: "🎵 Extract Audio (MP3)", action: "audio_mp3" },
            { label: "📱 QR Code", action: "qr" },
            { label: "🎙️ Transcribe AI", action: "transcribe" }
          ]
        };
      }
      runSimulation(matched);
    });

    // Run default preset on load
    setTimeout(() => {
      runSimulation(PRESETS.tiktok);
    }, 600);
  }

  function runSimulation(data) {
    if (isProcessing) return;
    isProcessing = true;

    const runBtn = document.querySelector("#sim-run-btn");
    const terminalLogs = document.querySelector("#sim-logs");
    const previewContainer = document.querySelector("#sim-preview");
    const statusText = document.querySelector("#sim-status-badge");

    if (runBtn) runBtn.classList.add("loading");
    if (previewContainer) {
      previewContainer.classList.remove("show");
      previewContainer.innerHTML = "";
    }

    if (statusText) {
      statusText.innerHTML = `<span class="pulse-dot active"></span> <span>[PROCESSING] Initializing Pipeline...</span>`;
    }

    const logLines = [
      `[SYS_INIT] Request payload received: ${data.input.substring(0, 45)}...`,
      `[CONTENT_PROBE] Handshake confirmed. Identified extractor: ${data.badge}`,
      `[STREAM_RESOLVER] Fetching adaptive manifests & video/audio bitrates...`,
      `[PIPELINE_ROUTING] Worker assigned: TaskCluster-EU-04 | Mode: Instant Bypass`,
      `[DISPATCH_READY] Media prepared in 0.42s with zero compression artifacts.`
    ];

    if (terminalLogs) {
      terminalLogs.innerHTML = "";
      let step = 0;

      const logInterval = setInterval(() => {
        if (step < logLines.length) {
          const p = document.createElement("div");
          p.className = "log-line glow-text";
          p.textContent = logLines[step];
          terminalLogs.appendChild(p);
          terminalLogs.scrollTop = terminalLogs.scrollHeight;
          step++;
        } else {
          clearInterval(logInterval);
          finishSimulation(data);
        }
      }, 220);
    }
  }

  function finishSimulation(data) {
    isProcessing = false;
    const runBtn = document.querySelector("#sim-run-btn");
    const previewContainer = document.querySelector("#sim-preview");
    const statusText = document.querySelector("#sim-status-badge");

    if (runBtn) runBtn.classList.remove("loading");
    if (statusText) {
      statusText.innerHTML = `<span class="pulse-dot done"></span> <span>[STATUS: READY FOR TELEGRAM]</span>`;
    }

    if (previewContainer) {
      previewContainer.replaceChildren();

      const card = document.createElement("div");
      card.className = "sim-card";

      const header = document.createElement("div");
      header.className = "sim-card-header";

      const mediaType = document.createElement("div");
      mediaType.className = "sim-media-type";

      const typeIcon = document.createElement("span");
      typeIcon.className = "type-icon";
      typeIcon.textContent = data.type === "audio" ? "🎙️" : data.type === "compress" ? "🗜️" : "🎬";

      const typeBadge = document.createElement("span");
      typeBadge.className = "type-badge";
      typeBadge.textContent = String(data.badge || "");

      mediaType.append(typeIcon, typeBadge);

      const metaTime = document.createElement("span");
      metaTime.className = "sim-meta-time";
      metaTime.textContent = "⚡ 0.42s";

      header.append(mediaType, metaTime);

      const body = document.createElement("div");
      body.className = "sim-card-body";

      const titleEl = document.createElement("h4");
      titleEl.className = "sim-media-title";
      titleEl.textContent = String(data.title || "");

      const metaRow = document.createElement("div");
      metaRow.className = "sim-meta-row";
      for (const [icon, val] of [
        ["👤", data.uploader],
        ["⏱️", data.duration],
        ["💾", data.filesize]
      ]) {
        const item = document.createElement("span");
        item.className = "meta-item";
        item.append(document.createTextNode(`${icon} `));
        const strong = document.createElement("strong");
        strong.textContent = String(val || "");
        item.append(strong);
        metaRow.append(item);
      }

      body.append(titleEl, metaRow);

      if (data.type === "audio") {
        const waveBox = document.createElement("div");
        waveBox.className = "sim-waveform-box";

        const waveBars = document.createElement("div");
        waveBars.className = "sim-wave-bars";
        for (let i = 0; i < 28; i++) {
          const bar = document.createElement("span");
          bar.className = "wave-bar";
          bar.style.height = `${Math.max(15, Math.sin(i * 0.4) * 80 + Math.random() * 20)}%`;
          waveBars.append(bar);
        }

        const transcriptPreview = document.createElement("p");
        transcriptPreview.className = "sim-transcription-preview";
        transcriptPreview.textContent =
          '"Hey! Just confirming that all 1,700 extractors are active and Whisper AI transcription is running smoothly..."';

        waveBox.append(waveBars, transcriptPreview);
        body.append(waveBox);
      } else {
        const videoBox = document.createElement("div");
        videoBox.className = "sim-preview-video-box";

        const mockPlayer = document.createElement("div");
        mockPlayer.className = "sim-mock-player";

        const playPulse = document.createElement("div");
        playPulse.className = "sim-play-pulse";
        playPulse.textContent = "▶";

        const tagFloating = document.createElement("div");
        tagFloating.className = "sim-tag-floating";
        tagFloating.textContent = "NO WATERMARK";

        mockPlayer.append(playPulse, tagFloating);
        videoBox.append(mockPlayer);
        body.append(videoBox);
      }

      const actionGrid = document.createElement("div");
      actionGrid.className = "sim-action-grid";
      (data.actions || []).forEach((act, idx) => {
        const actionLabel = typeof act === "object" && act !== null ? String(act.label || "") : String(act);
        const actionSlug = normalizeActionSlug(
          typeof act === "object" && act !== null && act.action ? act.action : actionLabel
        );
        const btn = document.createElement("a");
        btn.href = buildSimActionUrl(actionSlug);
        btn.target = "_blank";
        btn.rel = "noopener noreferrer";
        btn.className = `sim-action-btn ${idx === 0 ? "primary" : ""}`;
        btn.setAttribute("data-placement", `w_sim_${actionSlug}`);
        btn.textContent = actionLabel;
        btn.addEventListener("click", () => showActionToast(actionLabel));
        actionGrid.append(btn);
      });

      const tgCta = document.createElement("div");
      tgCta.className = "sim-telegram-cta";

      const tgLink = document.createElement("a");
      tgLink.href =
        typeof window.ToolboxGetBotUrl === "function"
          ? window.ToolboxGetBotUrl("w_sim")
          : "https://t.me/ToolBoxMultiBot?start=w_sim";
      tgLink.target = "_blank";
      tgLink.rel = "noopener noreferrer";
      tgLink.className = "sim-tg-btn";
      tgLink.setAttribute("data-placement", "w_sim");

      const linkLabel = document.createElement("span");
      linkLabel.textContent = "🚀 Execute in Telegram Bot";
      const linkArrow = document.createElement("span");
      linkArrow.className = "tg-arrow";
      linkArrow.textContent = "→";

      tgLink.append(linkLabel, linkArrow);
      tgCta.append(tgLink);

      body.append(actionGrid, tgCta);
      card.append(header, body);
      previewContainer.append(card);
      previewContainer.classList.add("show");
    }
  }

  function normalizeActionSlug(raw) {
    return (
      String(raw || "")
        .toLowerCase()
        .replace(/[^a-z0-9_]+/g, "_")
        .replace(/^_+|_+$/g, "")
        .slice(0, 32) || "run"
    );
  }

  function buildSimActionUrl(actionSlug) {
    const placement = `w_sim_${normalizeActionSlug(actionSlug)}`.slice(0, 64);
    if (typeof window.ToolboxGetBotUrl === "function") {
      return window.ToolboxGetBotUrl(placement);
    }
    return `https://t.me/ToolBoxMultiBot?start=${placement}`;
  }

  function showActionToast(actionName) {
    const toast = document.createElement("div");
    toast.className = "cyber-toast";

    const line1 = document.createElement("span");
    line1.append(document.createTextNode("⚡ Action selected: "));
    const strong = document.createElement("strong");
    strong.textContent = String(actionName || "");
    line1.append(strong);

    const line2 = document.createElement("small");
    line2.textContent = "Opening @ToolBoxMultiBot in Telegram...";

    toast.append(line1, document.createElement("br"), line2);
    document.body.appendChild(toast);
    setTimeout(() => toast.classList.add("visible"), 10);
    setTimeout(() => {
      toast.classList.remove("visible");
      setTimeout(() => toast.remove(), 400);
    }, 2800);
  }

  function handleActionClick(actionName, actionSlug) {
    const url = buildSimActionUrl(actionSlug || actionName);
    showActionToast(actionName);
    window.open(url, "_blank", "noopener,noreferrer");
  }

  window.ToolboxSimulator = {
    init: initSimulator,
    run: runSimulation,
    handleActionClick: handleActionClick
  };
})();
