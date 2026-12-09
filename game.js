(() => {
  const levels = window.MAISY_LEVELS;
  const state = {
    index: 0,
    completed: new Set(JSON.parse(localStorage.getItem("maisyDone") || "[]")),
    placed: new Set(),
    dragging: null
  };

  const $ = (id) => document.getElementById(id);
  const home = $("home");
  const sceneImg = $("sceneImg");
  const stage = $("stage");
  const placedLayer = $("placedLayer");
  const tray = $("tray");
  const toast = $("toast");
  const modal = $("successModal");
  const successGif = $("successGif");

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

  function updateChrome() {
    const lv = levels[state.index];
    $("levelTitle").textContent = "第 " + (state.index + 1) + " 关";
    $("promptEn").textContent = lv.en;
    $("promptZh").textContent = lv.zh;
    $("btnPrev").disabled = state.index === 0;
    $("btnNext").disabled = state.index === levels.length - 1;
    $("progress").innerHTML = levels.map((_, i) =>
      '<span class="' + (state.completed.has(levels[i].id) ? "done-dot" : "todo-dot") + '"></span>'
    ).join("");
  }

  function renderLevel() {
    const lv = levels[state.index];
    state.placed = new Set();
    placedLayer.innerHTML = "";
    tray.innerHTML = "";
    modal.hidden = true;
    sceneImg.src = lv.scene;
    stage.classList.toggle("landscape", !!lv.landscape);
    updateChrome();

    const choices = shuffle(lv.choices.filter((c) => c.endsWith(".png")));
    for (const name of choices) {
      const el = document.createElement("div");
      el.className = "sticker";
      el.dataset.item = name;
      el.setAttribute("role", "button");
      el.setAttribute("aria-label", name.replace(".png", ""));
      const img = document.createElement("img");
      img.src = "assets/stickers/" + name;
      img.alt = name;
      img.draggable = false;
      el.appendChild(img);
      bindDrag(el);
      tray.appendChild(el);
    }
  }

  function markUsed(item) {
    tray.querySelectorAll('.sticker[data-item="' + item + '"]').forEach((el) => el.classList.add("used"));
  }

  function placeItem(target, item) {
    const img = document.createElement("img");
    img.className = "placed-item";
    img.src = "assets/stickers/" + item;
    img.style.left = (target.x * 100) + "%";
    img.style.top = (target.y * 100) + "%";
    const scale = target.placeScale || 0.7;
    img.style.width = (28 * scale) + "%";
    img.style.height = "auto";
    placedLayer.appendChild(img);
    state.placed.add(target.id);
    markUsed(item);
  }

  function checkComplete() {
    const lv = levels[state.index];
    if (lv.targets.every((t) => state.placed.has(t.id))) {
      state.completed.add(lv.id);
      saveDone();
      updateChrome();
      successGif.src = lv.gif + "?t=" + Date.now();
      $("successText").textContent = "这一关完成啦！看看 Maisy 动起来～";
      modal.hidden = false;
    }
  }

  function hitTarget(clientX, clientY, item) {
    const lv = levels[state.index];
    const rect = stage.getBoundingClientRect();
    const x = (clientX - rect.left) / rect.width;
    const y = (clientY - rect.top) / rect.height;
    // Must drop roughly on stage
    if (x < 0 || x > 1 || y < 0 || y > 1) return null;
    for (const t of lv.targets) {
      if (state.placed.has(t.id)) continue;
      if (t.item !== item) continue;
      const hw = t.w / 2, hh = t.h / 2;
      // generous hit box for kids
      if (Math.abs(x - t.x) <= hw * 1.35 && Math.abs(y - t.y) <= hh * 1.45) return t;
    }
    // Wrong item near some target?
    for (const t of lv.targets) {
      if (state.placed.has(t.id)) continue;
      const hw = t.w / 2, hh = t.h / 2;
      if (Math.abs(x - t.x) <= hw * 1.2 && Math.abs(y - t.y) <= hh * 1.3) {
        return { wrong: true, expected: t.item };
      }
    }
    return { miss: true };
  }

  function bindDrag(el) {
    el.addEventListener("pointerdown", (e) => {
      if (el.classList.contains("used")) return;
      e.preventDefault();
      el.setPointerCapture(e.pointerId);
      const ghost = document.createElement("div");
      ghost.className = "drag-ghost";
      const gimg = document.createElement("img");
      gimg.src = el.querySelector("img").src;
      ghost.appendChild(gimg);
      document.body.appendChild(ghost);
      ghost.style.left = e.clientX + "px";
      ghost.style.top = e.clientY + "px";
      el.classList.add("dragging");
      state.dragging = { el, item: el.dataset.item, ghost, pointerId: e.pointerId };
    });

    el.addEventListener("pointermove", (e) => {
      const d = state.dragging;
      if (!d || d.el !== el) return;
      d.ghost.style.left = e.clientX + "px";
      d.ghost.style.top = e.clientY + "px";
    });

    function endDrag(e) {
      const d = state.dragging;
      if (!d || d.el !== el) return;
      const result = hitTarget(e.clientX, e.clientY, d.item);
      d.ghost.remove();
      el.classList.remove("dragging");
      state.dragging = null;
      if (result && result.id) {
        placeItem(result, d.item);
        showToast("贴好啦！");
        checkComplete();
      } else if (result && result.wrong) {
        showToast("好像不是这个哦，再试试别的～");
      } else {
        showToast("拖到图画里对应的位置吧～");
      }
    }
    el.addEventListener("pointerup", endDrag);
    el.addEventListener("pointercancel", endDrag);
  }

  $("btnStart").addEventListener("click", () => {
    home.hidden = true;
    state.index = 0;
    renderLevel();
  });
  $("btnPrev").addEventListener("click", () => {
    if (state.index > 0) { state.index--; renderLevel(); }
  });
  $("btnNext").addEventListener("click", () => {
    if (state.index < levels.length - 1) { state.index++; renderLevel(); }
  });
  $("btnContinue").addEventListener("click", () => {
    modal.hidden = true;
    if (state.index < levels.length - 1) {
      state.index++;
      renderLevel();
    } else {
      showToast("全部关卡都完成啦！太厉害了！");
    }
  });
  $("btnReplay").addEventListener("click", () => {
    const lv = levels[state.index];
    successGif.src = lv.gif + "?t=" + Date.now();
  });

  // Prevent scroll while dragging on iOS
  document.addEventListener("touchmove", (e) => {
    if (state.dragging) e.preventDefault();
  }, { passive: false });
})();
