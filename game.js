(() => {
  const levels = window.MAISY_LEVELS;
  const state = {
    index: 0,
    completed: new Set(JSON.parse(localStorage.getItem("maisyDone") || "[]")),
    placed: new Set(),
    dragging: null
  };
  const $ = (id) => document.getElementById(id);
  const home = $("home"), sceneImg = $("sceneImg"), stage = $("stage");
  const placedLayer = $("placedLayer"), hintLayer = $("hintLayer");
  const tray = $("tray"), toast = $("toast"), modal = $("successModal"), successGif = $("successGif");

  function clearGhosts() {
    document.querySelectorAll(".drag-ghost").forEach((n) => n.remove());
    if (state.dragging && state.dragging.el) state.dragging.el.classList.remove("dragging");
    state.dragging = null;
  }

  function clearPlaced() {
    placedLayer.innerHTML = "";
    state.placed = new Set();
  }

  let narrator = null;

  function stopNarration() {
    if (!narrator) return;
    narrator.pause();
    try { narrator.currentTime = 0; } catch (_) {}
    narrator = null;
  }

  function playNarration() {
    stopNarration();
    const lv = levels[state.index];
    const src = "assets/audio/level-" + String(lv.id).padStart(2, "0") + ".mp3";
    const audio = new Audio(src);
    narrator = audio;
    const playPromise = audio.play();
    if (playPromise && playPromise.catch) {
      playPromise.catch(() => {});
    }
  }

  function saveDone() {
    localStorage.setItem("maisyDone", JSON.stringify([...state.completed]));
  }

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function showToast(msg) {
    toast.hidden = false;
    toast.textContent = msg;
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => { toast.hidden = true; }, 1600);
  }

  /** Visible rectangle of the scene image itself (not the stage chrome). */
  function contentBox() {
    const r = sceneImg.getBoundingClientRect();
    return {
      left: r.left,
      top: r.top,
      width: r.width,
      height: r.height,
      right: r.right,
      bottom: r.bottom
    };
  }

  function updateChrome() {
    const lv = levels[state.index];
    $("levelTitle").textContent = "第 " + (state.index + 1) + " 关";
    $("promptEn").textContent = lv.en;
    $("promptZh").textContent = lv.zh;
    $("btnPrev").disabled = state.index === 0;
    $("btnNext").disabled = state.index === levels.length - 1;
    $("progress").innerHTML = levels.map((L) =>
      '<span class="' + (state.completed.has(L.id) ? "done-dot" : "todo-dot") + '"></span>'
    ).join("");
  }

  function targetBoxPx(t, box) {
    const w = t.w * box.width;
    const h = t.h * box.height;
    const cx = t.x * box.width;
    const cy = t.y * box.height;
    return {
      left: cx - w / 2,
      top: cy - h / 2,
      width: w,
      height: h,
      right: cx + w / 2,
      bottom: cy + h / 2,
      cx, cy
    };
  }

  function renderHints() {
    hintLayer.innerHTML = "";
    const lv = levels[state.index];
    const box = contentBox();
    const sr = stage.getBoundingClientRect();
    if (!box.width || !box.height) return;
    for (const t of lv.targets) {
      if (state.placed.has(t.id)) continue;
      const tb = targetBoxPx(t, box);
      const el = document.createElement("div");
      el.className = "target-hint";
      el.dataset.target = t.id;
      el.style.left = (box.left - sr.left + tb.left) + "px";
      el.style.top = (box.top - sr.top + tb.top) + "px";
      el.style.width = tb.width + "px";
      el.style.height = tb.height + "px";
      hintLayer.appendChild(el);
    }
  }

  function renderLevel() {
    clearGhosts();
    clearPlaced();
    stopNarration();
    modal.hidden = true;
    const lv = levels[state.index];
    stage.classList.toggle("landscape", !!lv.landscape);
    stage.classList.toggle("portrait", !lv.landscape);
    sceneImg.onload = () => {
      renderHints();
      layoutPlaced();
    };
    sceneImg.src = lv.scene;
    if (sceneImg.complete) {
      renderHints();
    }
    tray.innerHTML = "";
    updateChrome();
    for (const name of shuffle(lv.choices.filter((c) => c.endsWith(".png")))) {
      const el = document.createElement("div");
      el.className = "sticker";
      el.dataset.item = name;
      const img = document.createElement("img");
      img.src = "assets/stickers/" + name;
      img.alt = name;
      img.draggable = false;
      el.appendChild(img);
      bindDrag(el);
      tray.appendChild(el);
    }
  }

  function layoutPlaced() {
    const lv = levels[state.index];
    const box = contentBox();
    const sr = stage.getBoundingClientRect();
    if (!box.width) return;
    placedLayer.querySelectorAll(".placed-item").forEach((img) => {
      const id = img.dataset.target;
      const t = lv.targets.find((x) => x.id === id);
      if (!t) return;
      const tb = targetBoxPx(t, box);
      img.style.left = (box.left - sr.left + tb.cx) + "px";
      img.style.top = (box.top - sr.top + tb.cy) + "px";
      img.style.width = tb.width + "px";
      img.style.height = tb.height + "px";
    });
  }

  function markUsed(item) {
    tray.querySelectorAll('.sticker[data-item="' + item + '"]').forEach((el) => el.classList.add("used"));
  }

  function placeItem(target) {
    const img = document.createElement("img");
    img.className = "placed-item";
    img.dataset.target = target.id;
    img.src = "assets/stickers/" + target.item;
    placedLayer.appendChild(img);
    state.placed.add(target.id);
    markUsed(target.item);
    layoutPlaced();
    renderHints();
  }

  function checkComplete() {
    const lv = levels[state.index];
    if (!lv.targets.every((t) => state.placed.has(t.id))) return;
    state.completed.add(lv.id);
    saveDone();
    updateChrome();
    clearGhosts();
    successGif.src = lv.gif + "?t=" + Date.now();
    $("successText").textContent = "这一关完成啦！Maisy 打扮好啦～";
    modal.hidden = false;
  }

  function overlapRatio(a, b) {
    const ix = Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left));
    const iy = Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top));
    const inter = ix * iy;
    if (inter <= 0) return 0;
    const areaA = Math.max(1, a.width * a.height);
    const areaB = Math.max(1, b.width * b.height);
    return inter / Math.min(areaA, areaB);
  }

  function hitTarget(ghostRect, item) {
    const lv = levels[state.index];
    const box = contentBox();
    if (!box.width) return { miss: true };
    for (const t of lv.targets) {
      if (state.placed.has(t.id)) continue;
      if (t.item !== item) continue;
      const tb = targetBoxPx(t, box);
      const targetRect = {
        left: box.left + tb.left,
        top: box.top + tb.top,
        right: box.left + tb.right,
        bottom: box.top + tb.bottom,
        width: tb.width,
        height: tb.height
      };
      if (overlapRatio(ghostRect, targetRect) >= 0.35) return t;
    }
    return { miss: true };
  }

  function findTargetForItem(item) {
    const lv = levels[state.index];
    return lv.targets.find((t) => t.item === item && !state.placed.has(t.id)) || null;
  }

  function sizeGhostToTarget(ghost, item) {
    const t = findTargetForItem(item);
    const box = contentBox();
    if (!t || !box.width) {
      ghost.style.width = "110px";
      ghost.style.height = "110px";
      return;
    }
    const tb = targetBoxPx(t, box);
    ghost.style.width = Math.max(40, tb.width) + "px";
    ghost.style.height = Math.max(40, tb.height) + "px";
  }

  function bindDrag(el) {
    el.addEventListener("pointerdown", (e) => {
      if (el.classList.contains("used")) return;
      e.preventDefault();
      clearGhosts();
      try { el.setPointerCapture(e.pointerId); } catch (_) {}
      const ghost = document.createElement("div");
      ghost.className = "drag-ghost";
      const gimg = document.createElement("img");
      gimg.src = el.querySelector("img").src;
      ghost.appendChild(gimg);
      document.body.appendChild(ghost);
      sizeGhostToTarget(ghost, el.dataset.item);
      ghost.style.left = e.clientX + "px";
      ghost.style.top = e.clientY + "px";
      el.classList.add("dragging");
      state.dragging = {
        el,
        item: el.dataset.item,
        ghost,
        pointerId: e.pointerId,
        lastX: e.clientX,
        lastY: e.clientY
      };
    });
    el.addEventListener("pointermove", (e) => {
      const d = state.dragging;
      if (!d || d.el !== el) return;
      d.lastX = e.clientX;
      d.lastY = e.clientY;
      d.ghost.style.left = e.clientX + "px";
      d.ghost.style.top = e.clientY + "px";
    });
    function endDrag(e) {
      const d = state.dragging;
      if (!d || d.el !== el) return;
      const x = e.clientX || d.lastX;
      const y = e.clientY || d.lastY;
      const gr = d.ghost.getBoundingClientRect();
      const ghostRect = {
        left: gr.left,
        top: gr.top,
        right: gr.right,
        bottom: gr.bottom,
        width: gr.width,
        height: gr.height
      };
      // Fallback if ghost not laid out yet
      if (!ghostRect.width) {
        ghostRect.left = x - 40; ghostRect.top = y - 40;
        ghostRect.right = x + 40; ghostRect.bottom = y + 40;
        ghostRect.width = 80; ghostRect.height = 80;
      }
      const result = hitTarget(ghostRect, d.item);
      clearGhosts();
      if (result && result.id) {
        placeItem(result);
        showToast("贴好啦！");
        checkComplete();
      } else {
        showToast("放到正确的位置才行哦，再试试～");
      }
    }
    el.addEventListener("pointerup", endDrag);
    el.addEventListener("pointercancel", () => { clearGhosts(); });
    // Do NOT clear dragging on lostpointercapture — on some phones it fires
    // before pointerup and would cancel a valid drop.
  }

  $("btnRead").addEventListener("click", () => {
    playNarration();
  });

  $("btnStart").addEventListener("click", () => {
    home.hidden = true;
    state.index = 0;
    renderLevel();
  });
  $("btnPrev").addEventListener("click", () => {
    if (state.index > 0) {
      clearGhosts();
      clearPlaced();
      state.index--;
      renderLevel();
    }
  });
  $("btnNext").addEventListener("click", () => {
    if (state.index < levels.length - 1) {
      clearGhosts();
      clearPlaced();
      state.index++;
      renderLevel();
    }
  });
  $("btnContinue").addEventListener("click", () => {
    modal.hidden = true;
    clearGhosts();
    clearPlaced();
    if (state.index < levels.length - 1) {
      state.index++;
      renderLevel();
    } else showToast("全部关卡都完成啦！太厉害了！");
  });
  $("btnReplay").addEventListener("click", () => {
    const lv = levels[state.index];
    successGif.src = lv.gif + "?t=" + Date.now();
  });

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) clearGhosts();
  });
  window.addEventListener("blur", clearGhosts);
  window.addEventListener("resize", () => {
    renderHints();
    layoutPlaced();
  });
  document.addEventListener("touchmove", (e) => {
    if (state.dragging) e.preventDefault();
  }, { passive: false });
})();
