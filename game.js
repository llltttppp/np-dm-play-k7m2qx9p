(() => {
  const levels = window.MAISY_LEVELS;
  const state = { index: 0, completed: new Set(JSON.parse(localStorage.getItem("maisyDone") || "[]")), placed: new Set(), dragging: null };
  const $ = (id) => document.getElementById(id);
  const home = $("home"), sceneImg = $("sceneImg"), stage = $("stage"), placedLayer = $("placedLayer");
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

  function saveDone() { localStorage.setItem("maisyDone", JSON.stringify([...state.completed])); }

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }

  function showToast(msg) {
    toast.hidden = false; toast.textContent = msg;
    clearTimeout(showToast._t); showToast._t = setTimeout(() => { toast.hidden = true; }, 1600);
  }

  /** Visible content box of the scene image inside the stage (object-fit: contain). */
  function contentBox() {
    const sr = stage.getBoundingClientRect();
    const nw = sceneImg.naturalWidth || 1;
    const nh = sceneImg.naturalHeight || 1;
    const sw = sr.width, sh = sr.height;
    const scale = Math.min(sw / nw, sh / nh);
    const cw = nw * scale, ch = nh * scale;
    const left = sr.left + (sw - cw) / 2;
    const top = sr.top + (sh - ch) / 2;
    return { left, top, width: cw, height: ch, right: left + cw, bottom: top + ch };
  }

  function updateChrome() {
    const lv = levels[state.index];
    $("levelTitle").textContent = "第 " + (state.index + 1) + " 关";
    $("promptEn").textContent = lv.en; $("promptZh").textContent = lv.zh;
    $("btnPrev").disabled = state.index === 0;
    $("btnNext").disabled = state.index === levels.length - 1;
    $("progress").innerHTML = levels.map((L) => '<span class="' + (state.completed.has(L.id) ? "done-dot" : "todo-dot") + '"></span>').join("");
  }

  function renderLevel() {
    clearGhosts();
    clearPlaced();
    modal.hidden = true;
    const lv = levels[state.index];
    stage.classList.toggle("landscape", !!lv.landscape);
    stage.classList.toggle("portrait", !lv.landscape);
    sceneImg.onload = () => { /* content box ready */ };
    sceneImg.src = lv.scene;
    tray.innerHTML = "";
    updateChrome();
    for (const name of shuffle(lv.choices.filter((c) => c.endsWith(".png")))) {
      const el = document.createElement("div");
      el.className = "sticker"; el.dataset.item = name;
      const img = document.createElement("img"); img.src = "assets/stickers/" + name; img.alt = name; img.draggable = false;
      el.appendChild(img); bindDrag(el); tray.appendChild(el);
    }
  }

  function markUsed(item) {
    tray.querySelectorAll('.sticker[data-item="' + item + '"]').forEach((el) => el.classList.add("used"));
  }

  function placeItem(target) {
    const img = document.createElement("img");
    img.className = "placed-item";
    img.src = "assets/stickers/" + target.item;
    // Position relative to stage using content-box mapping
    const box = contentBox();
    const sr = stage.getBoundingClientRect();
    const px = (box.left - sr.left) + target.x * box.width;
    const py = (box.top - sr.top) + target.y * box.height;
    img.style.left = px + "px";
    img.style.top = py + "px";
    img.style.width = (target.placeW * box.width) + "px";
    placedLayer.appendChild(img);
    state.placed.add(target.id);
    markUsed(target.item);
  }

  function checkComplete() {
    const lv = levels[state.index];
    if (!lv.targets.every((t) => state.placed.has(t.id))) return;
    state.completed.add(lv.id); saveDone(); updateChrome();
    clearGhosts();
    // Show completed art + animated gif
    const still = $("successStill");
    if (still) still.src = lv.completed + "?t=" + Date.now();
    successGif.src = lv.gif + "?t=" + Date.now();
    $("successText").textContent = "这一关完成啦！看看 Maisy 动起来～";
    modal.hidden = false;
  }

  function hitTarget(clientX, clientY, item) {
    const lv = levels[state.index];
    const box = contentBox();
    if (clientX < box.left || clientX > box.right || clientY < box.top || clientY > box.bottom) {
      return { miss: true };
    }
    const x = (clientX - box.left) / box.width;
    const y = (clientY - box.top) / box.height;
    for (const t of lv.targets) {
      if (state.placed.has(t.id)) continue;
      if (t.item !== item) continue;
      const hw = t.w / 2, hh = t.h / 2;
      if (Math.abs(x - t.x) <= hw * 1.25 && Math.abs(y - t.y) <= hh * 1.35) return t;
    }
    // wrong item or wrong place — never place
    return { miss: true };
  }

  function bindDrag(el) {
    el.addEventListener("pointerdown", (e) => {
      if (el.classList.contains("used")) return;
      e.preventDefault();
      clearGhosts();
      try { el.setPointerCapture(e.pointerId); } catch (_) {}
      const ghost = document.createElement("div");
      ghost.className = "drag-ghost";
      const gimg = document.createElement("img"); gimg.src = el.querySelector("img").src; ghost.appendChild(gimg);
      document.body.appendChild(ghost);
      ghost.style.left = e.clientX + "px"; ghost.style.top = e.clientY + "px";
      el.classList.add("dragging");
      state.dragging = { el, item: el.dataset.item, ghost, pointerId: e.pointerId };
    });
    el.addEventListener("pointermove", (e) => {
      const d = state.dragging; if (!d || d.el !== el) return;
      d.ghost.style.left = e.clientX + "px"; d.ghost.style.top = e.clientY + "px";
    });
    function endDrag(e) {
      const d = state.dragging; if (!d || d.el !== el) { clearGhosts(); return; }
      const result = hitTarget(e.clientX, e.clientY, d.item);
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
    el.addEventListener("lostpointercapture", () => {
      // if drag ended abruptly, ensure ghost gone
      if (state.dragging && state.dragging.el === el) clearGhosts();
    });
  }

  $("btnStart").addEventListener("click", () => { home.hidden = true; state.index = 0; renderLevel(); });
  $("btnPrev").addEventListener("click", () => {
    if (state.index > 0) { clearGhosts(); clearPlaced(); state.index--; renderLevel(); }
  });
  $("btnNext").addEventListener("click", () => {
    if (state.index < levels.length - 1) { clearGhosts(); clearPlaced(); state.index++; renderLevel(); }
  });
  $("btnContinue").addEventListener("click", () => {
    modal.hidden = true; clearGhosts(); clearPlaced();
    if (state.index < levels.length - 1) { state.index++; renderLevel(); }
    else showToast("全部关卡都完成啦！太厉害了！");
  });
  $("btnReplay").addEventListener("click", () => {
    const lv = levels[state.index]; successGif.src = lv.gif + "?t=" + Date.now();
  });

  document.addEventListener("visibilitychange", () => { if (document.hidden) clearGhosts(); });
  window.addEventListener("blur", clearGhosts);
  document.addEventListener("touchmove", (e) => { if (state.dragging) e.preventDefault(); }, { passive: false });
})();
