(() => {
  const records = [
    { id: "home", title: "发现课程", series: "三向合作", label: "COURSE DISCOVERY", ink: "#f8f1d9", color: "#263faf", accent: "#d4ed99", description: "从学生首页浏览课程和培训机构，找到想进一步了解的学习方向。" },
    { id: "study", title: "我的学习", series: "三向合作", label: "STUDY JOURNAL", color: "#efba59", ink: "#32240f", accent: "#89521b", description: "学生在学习页找到所在班级，查看学习安排和课程资料。" },
    { id: "faculty", title: "名师团队", series: "三向合作", label: "FACULTY", color: "#792c36", ink: "#fbecdb", accent: "#e5a3ae", description: "从教师列表了解各位教师的教学方向，在选课前认识授课人。" },
    { id: "euroya", title: "精选课程", series: "欧珞雅", label: "COURSE SELECTION", color: "#b5c3a1", ink: "#223628", accent: "#426c51", description: "欧珞雅的课程首页，将精品课程、服务内容和价格放在一起展示。" },
    { id: "courses", title: "课程分类", series: "欧珞雅", label: "COURSE CATALOGUE", color: "#e9a399", ink: "#442326", accent: "#964747", description: "在课程目录中按类别查看项目，比较课程内容并进入详情。" },
    { id: "mentors", title: "名师展示", series: "欧珞雅", label: "MEET THE MENTORS", color: "#ede4c7", ink: "#35392c", accent: "#97a280", description: "通过图文卡片了解教师的专业方向和个人介绍。" },
    { id: "ziran", title: "紫然首页", series: "紫然", label: "BEAUTY PROGRAMMES", color: "#bda2be", ink: "#36233c", accent: "#774679", description: "紫然小程序的课程入口，展示美容护理、形象设计等培训方向。" },
    { id: "huxiaopao", title: "狐小跑", series: "狐小跑", label: "HUXIAOPAO", color: "#eea33a", ink: "#302817", accent: "#a9461d", description: "以骑车小狐狸作为首页主视觉，用户可以从这里下单或联系客户服务。" },
    { id: "welcome", title: "身份选择", series: "三向合作", label: "WELCOME", color: "#6e888a", ink: "#ffffeb", accent: "#c8ddc7", description: "进入三向合作时，学员、机构和企业从同一个欢迎页选择各自入口。" }
  ];
  const $ = id => document.getElementById(id);
  const stage = $("record-stage");
  const dialog = $("sleeve-detail");
  const original = $("detail-original");
  const n = records.length;
  const number = i => String(i + 1).padStart(2, "0");
  const wrap = i => (i % n + n) % n;
  const category = record => record.series || "影像插页";
  const homeIndex = records.findIndex(record => record.id === "home");
  let selected = homeIndex;
  let detailIndex = homeIndex;
  let lastOpener = null;
  const motionQuery = matchMedia("(prefers-reduced-motion: reduce)");
  const hero = stage.closest("section");
  const clamp = (value, low, high) => Math.max(low, Math.min(high, value));

  function element(tag, className, value) {
    const result = document.createElement(tag);
    if (className) result.className = className;
    if (value) result.textContent = value;
    return result;
  }
  function palette(node, record) {
    node.style.setProperty("--sleeve", record.color);
    node.style.setProperty("--ink-print", record.ink);
    node.style.setProperty("--accent-print", record.accent);
  }
  function face(record, i) {
    const cover = element("div", "jacket " + (record.series ? "printed" : "photograph"));
    palette(cover, record);
    const img = element("img", "jacket-image");
    img.src = window.recordImages[record.id];
    img.alt = "";
    img.draggable = false;
    if (record.series) {
      const imprint = element("span", "imprint", record.series);
      const title = element("b", "jacket-title", record.title);
      const caption = element("span", "jacket-caption", record.label);
      const edition = element("span", "edition", "SX / " + number(i));
      cover.append(imprint, title, caption, img, edition);
    } else {
      cover.append(img);
    }
    return cover;
  }
  const sleeves = records.map((record, i) => {
    const button = element("button", "glass-tile");
    button.type = "button";
    button.style.setProperty("--layer", n - i);
    button.setAttribute("aria-label", record.series + "，" + record.title + "，查看项目");
    const frame = element("span", "glass-frame");
    const print = element("span", "glass-print");
    const art = element("img", "glass-art");
    art.src = window.recordArtwork[record.id];
    art.alt = "";
    art.draggable = false;
    const title = element("b", "glass-title", record.title);
    print.append(art, element("small", "glass-imprint", record.series), title);
    frame.append(print);
    button.append(frame);
    button.addEventListener("click", () => {
      if (performance.now() >= suppressClickUntil) openDetail(i, button);
    });
    $("record-shelf").append(button);
    return button;
  });

  let introStart = null;
  let spread = motionQuery.matches || location.hash || scrollY > 4 ? 1 : 0;
  let frameId = 0, stageWidth = 0, stageHeight = 0, tileSize = 0, scrollRange = 0;
  let heroTop = 0, hovered = null, drag = null, suppressClickUntil = 0;

  function updateSelection(index) {
    selected = index;
    $("record-count").textContent = number(index) + " / " + number(n - 1);
    $("record-prev").disabled = index === 0;
    $("record-next").disabled = index === n - 1;
    sleeves.forEach((button, i) => { button.tabIndex = i === index ? 0 : -1; });
  }

  function layout() {
    stageWidth = stage.clientWidth;
    stageHeight = stage.clientHeight;
    tileSize = sleeves[0].offsetWidth;
    heroTop = scrollY + hero.getBoundingClientRect().top;
    scrollRange = Math.max(1, hero.offsetHeight - stageHeight);
    queueDraw();
  }

  function draw(now) {
    frameId = 0;
    if (!stageWidth || dialog.open) return;
    const position = clamp((scrollY - heroTop) / scrollRange, 0, 1) * (n - 1);
    const index = Math.round(position);
    if (index !== selected) updateSelection(index);
    if (spread < 1) {
      if (introStart === null) introStart = now;
      const t = clamp((now - introStart - 190) / 1000, 0, 1);
      spread = position > .015 || motionQuery.matches ? 1 : 1 - (1 - t) ** 3;
    }
    const stepX = tileSize * .37, stepY = tileSize * .157;
    const originX = stageWidth * (.50 - .095 * spread);
    const originY = stageHeight * (.53 + .072 * spread);
    sleeves.forEach((button, i) => {
      const d = (i - position) * spread;
      const x = originX + d * stepX - tileSize / 2;
      const y = originY - d * stepY - tileSize / 2;
      const scale = 1 - clamp(d * .012, -.07, .09);
      button.style.transform = 'translate3d(' + x.toFixed(2) + 'px,' + y.toFixed(2) +
        'px,0) skewY(' + (11 * spread) + 'deg) scale(' + (scale * (1 - .13 * spread)) + ',' + scale + ')';
    });
    if (spread < 1) queueDraw();
  }

  function queueDraw() {
    if (!frameId) frameId = requestAnimationFrame(draw);
  }

  function clearHover() {
    if (!hovered) return;
    hovered.classList.remove("is-pulled");
    hovered.style.removeProperty("--follow-x");
    hovered.style.removeProperty("--follow-y");
    hovered = null;
  }

  function goToCover(index, focus = false) {
    const next = clamp(index, 0, n - 1);
    spread = 1;
    clearHover();
    window.scrollTo({top: heroTop + next / (n - 1) * scrollRange,
      behavior: motionQuery.matches || focus ? "instant" : "smooth"});
    if (focus) sleeves[next].focus({preventScroll:true});
    queueDraw();
  }

  $("record-prev").onclick = () => goToCover(selected - 1);
  $("record-next").onclick = () => goToCover(selected + 1);
  stage.addEventListener("keydown", e => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key === "Enter" && e.target === stage) {
      openDetail(selected, stage);
      return;
    }
    if (!["ArrowRight","ArrowLeft","Home","End"].includes(e.key)) return;
    e.preventDefault();
    e.stopPropagation();
    const next = e.key === "Home" ? 0 : e.key === "End" ? n - 1 : selected + (e.key === "ArrowLeft" ? -1 : 1);
    goToCover(next, e.target.classList.contains("glass-tile"));
  });

  stage.addEventListener("pointermove", e => {
    if (!e.isPrimary) return;
    if (drag && e.pointerId === drag.id) {
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (!drag.moved && Math.abs(dy) > Math.abs(dx) + 6) { drag = null; return; }
      if (!drag.moved && Math.abs(dx) <= 9) return;
      if (!drag.moved) {
        drag.moved = true;
        stage.setPointerCapture(e.pointerId);
        clearHover();
      }
      window.scrollTo({top:clamp(drag.scroll - dx * scrollRange / ((n-1) * tileSize * .37),heroTop,heroTop+scrollRange), behavior:"instant"});
      return;
    }
    if (e.pointerType !== "mouse" && e.pointerType !== "pen") return;
    const button = e.target.closest(".glass-tile");
    if (button !== hovered) {
      clearHover();
      if (!button) return;
      hovered = button;
      hovered.classList.add("is-pulled");
    }
    if (!hovered) return;
    const rect = hovered.getBoundingClientRect();
    const rx = clamp((e.clientX - rect.left) / rect.width, 0, 1);
    const ry = clamp((e.clientY - rect.top) / rect.height, 0, 1);
    hovered.style.setProperty("--follow-x", ((rx - .5) * tileSize * .12).toFixed(1) + "px");
    hovered.style.setProperty("--follow-y", ((ry - .5) * tileSize * .1).toFixed(1) + "px");
    hovered.style.setProperty("--shine-x", (rx * 100).toFixed(0) + "%");
    hovered.style.setProperty("--shine-y", (ry * 100).toFixed(0) + "%");
  });
  stage.addEventListener("pointerout", e => {
    if (hovered && !hovered.contains(e.relatedTarget)) clearHover();
  });
  stage.addEventListener("pointerdown", e => {
    if (e.isPrimary && e.button === 0 && !e.target.closest(".glass-controls"))
      drag = {id:e.pointerId, x:e.clientX, y:e.clientY, scroll:scrollY, moved:false};
  });
  function finishDrag(e) {
    if (!drag || e.pointerId !== drag.id) return;
    if (drag.moved) suppressClickUntil = performance.now() + 250;
    drag = null;
  }
  window.addEventListener("pointerup", finishDrag);
  stage.addEventListener("pointercancel", finishDrag);
  stage.addEventListener("lostpointercapture", finishDrag);
  window.addEventListener("blur", () => { drag = null; clearHover(); });
  stage.addEventListener("wheel", e => {
    if (e.ctrlKey || (!e.shiftKey && Math.abs(e.deltaY) >= Math.abs(e.deltaX))) return;
    const units = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? stageHeight : 1;
    e.preventDefault();
    window.scrollBy({top:(e.deltaX || e.deltaY) * units,behavior:"instant"});
  }, {passive:false});
  addEventListener("scroll", () => { clearHover(); queueDraw(); }, {passive:true});
  motionQuery.addEventListener("change", () => { if (motionQuery.matches) spread = 1; queueDraw(); });
  new ResizeObserver(layout).observe(hero);
  updateSelection(homeIndex);

  const gallery = $("gallery-window");
  const galleryCards = records.map((record, i) => {
    const card = element("button", "gallery-card");
    card.setAttribute("aria-label", category(record) + "，" + record.title + "，打开封套");
    card.append(face(record, i));
    card.onclick = () => openDetail(i, card);
    $("gallery-rail").append(card);
    return card;
  });
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");
  let width, height, tile, span, phase, waveTime = 0;
  let galleryFrame = 0, lastFrame = null, inView = false, filing = false;
  function measureGallery() {
    width = gallery.clientWidth;
    height = gallery.clientHeight;
    tile = galleryCards[0].offsetWidth;
    // Wrap beyond the clipped edges, including the entire width of the sleeve.
    span = Math.max(width + tile * 1.2, n * tile * .43);
    if (phase === undefined) phase = (.5 + (tile * .56 - width / 2) / span) * n;
    drawGallery();
  }
  function drawGallery() {
    galleryCards.forEach((card, i) => {
      const slot = wrap(i + phase), x = (slot / n - .5) * span;
      const position = Math.max(-.5, Math.min(.5, x / width));
      const ripple = reduceMotion.matches ? 0 : Math.sin(waveTime + i * .76);
      const y = -position * (height - tile - 20) + ripple * 3;
      card.style.zIndex = String(n - Math.floor(slot));
      card.style.transform = `translate3d(${x}px,${y}px,0) perspective(800px) rotateY(${-26+ripple*1.4}deg) skewY(3deg) rotate(${ripple*.6}deg)`;
    });
  }
  function runGallery(now) {
    galleryFrame = 0;
    if (!inView || document.hidden || dialog.open || filing || reduceMotion.matches ||
        gallery.querySelector(":focus-visible")) { lastFrame = null; return; }
    const dt = lastFrame === null ? 0 : Math.min(80, now - lastFrame);
    lastFrame = now;
    phase = wrap(phase + dt / 4800);
    waveTime += dt / 1150;
    drawGallery();
    galleryFrame = requestAnimationFrame(runGallery);
  }
  function queueGallery() {
    if (!galleryFrame) galleryFrame = requestAnimationFrame(runGallery);
  }
  function revealCard(i) {
    const x = (wrap(phase + i) / n - .5) * span + width / 2;
    if (x < tile * .55 || x > width - tile * .55) {
      phase = wrap((.5 - width * .24 / span) * n - i);
      drawGallery();
    }
  }
  gallery.addEventListener("focusin", e => {
    const i = galleryCards.indexOf(e.target);
    if (i >= 0 && e.target.matches(":focus-visible")) revealCard(i);
  });
  gallery.addEventListener("focusout", queueGallery);
  new IntersectionObserver(([entry]) => { inView = entry.isIntersecting; queueGallery(); }).observe(gallery);
  document.addEventListener("visibilitychange", queueGallery);
  reduceMotion.addEventListener("change", () => { drawGallery(); queueGallery(); });
  measureGallery();
  new ResizeObserver(layout).observe(stage);
  new ResizeObserver(measureGallery).observe(gallery);

  function zoom(on) {
    original.hidden = !on;
    $("detail-zoom").setAttribute("aria-expanded", String(on));
    if (on) {
      original.querySelector("img").src = window.recordImages[records[detailIndex].id];
      original.querySelector("img").alt = records[detailIndex].title + "原图";
      original.scrollTop = 0;
      $("original-close").focus();
    } else if (dialog.open) $("detail-zoom").focus({ preventScroll: true });
  }
  function showDetail(i) {
    detailIndex = wrap(i);
    const r = records[detailIndex];
    palette(dialog, r);
    $("detail-count").textContent = "SX—" + number(detailIndex) + " / " + n;
    $("detail-category").textContent = category(r) + (r.series ? "  /  小程序界面" : "  /  摄影封面");
    $("detail-title").textContent = r.title;
    $("detail-description").textContent = r.description || "";
    $("detail-face").replaceChildren(face(r, detailIndex));
    dialog.classList.remove("unpacked");
    void dialog.offsetWidth;
    dialog.classList.add("unpacked");
  }
  function openDetail(i, opener) {
    lastOpener = opener;
    original.hidden = true;
    $("detail-zoom").setAttribute("aria-expanded", "false");
    dialog.showModal();
    document.body.classList.add("detail-open");
    showDetail(i);
    clearHover();
    $("detail-close").textContent = opener.classList.contains("gallery-card") ? "← 返回画廊" : "← 返回唱片架";
    $("detail-close").focus({ preventScroll: true });
  }
  async function fileRecord() {
    if (filing || !dialog.open || !original.hidden) return;
    filing = true;
    const i = detailIndex, target = galleryCards[i];
    const vinyl = dialog.querySelector(".vinyl");
    const animations = [];
    let flight;
    dialog.setAttribute("aria-busy", "true");
    const play = (node, frames, duration, easing) => {
      if (reduceMotion.matches) return Promise.resolve();
      const animation = node.animate(frames, {duration, easing, fill:"forwards"});
      animations.push(animation);
      return animation.finished;
    };
    try {
      await play(vinyl, [
        {transform:getComputedStyle(vinyl).transform},
        {transform:"translateX(0) rotate(-22deg)"}
      ], 460, "cubic-bezier(.33,.02,.19,1)");

      const source = $("detail-face").getBoundingClientRect();
      document.dispatchEvent(new Event("recordfile"));
      measureGallery();
      revealCard(i);
      const bounds = target.getBoundingClientRect();
      if (bounds.top < document.querySelector(".topbar").offsetHeight || bounds.bottom > innerHeight)
        gallery.scrollIntoView({block:"center", behavior:"instant"});

      lastOpener = target;
      if (reduceMotion.matches) return;
      const rail = gallery.getBoundingClientRect();
      const left = rail.left + (width - tile) / 2, top = rail.top + (height - tile) / 2;
      const x = source.left + source.width / 2 - left - tile / 2;
      const y = source.top + source.height / 2 - top - tile / 2;
      flight = element("div","jacket-flight");
      flight.setAttribute("aria-hidden","true");
      Object.assign(flight.style,{left:left+"px",top:top+"px",width:tile+"px",height:tile+"px"});
      flight.append(target.firstElementChild.cloneNode(true));
      dialog.append(flight);
      target.style.visibility = "hidden";
      const landing = target.style.transform;
      const gap = Math.min(15, tile * .11);
      const neighbors = [-1, 1].map(side => {
        const card = galleryCards[wrap(i + side)];
        card.style.translate = (side * gap) + "px " + (-side * gap * .23) + "px";
        return card;
      });
      dialog.classList.add("filing");
      await play(flight, [
        {transform:`translate(${x}px,${y}px) scale(${source.width/tile})`},
        {transform:"translate(18px,-24px) " + landing}
      ], 650, "cubic-bezier(.38,.02,.21,1)");

      // Finish the slide on the real sleeve so the neighboring covers overlap it.
      target.style.visibility = "";
      flight.remove();
      neighbors.forEach(card => card.style.removeProperty("translate"));
      await play(target, [{translate:"18px -24px"}, {translate:"0px 0px"}], 250, "cubic-bezier(.19,.7,.22,1)");
    } finally {
      flight?.remove();
      target.style.removeProperty("visibility");
      galleryCards.forEach(card => card.style.removeProperty("translate"));
      animations.forEach(animation => animation.cancel());
      dialog.classList.remove("filing");
      dialog.removeAttribute("aria-busy");
      filing = false;
      if (dialog.open) dialog.close();
    }
  }
  $("file-record").onclick = fileRecord;
  dialog.addEventListener("click", e => {
    if (e.target.closest("button, a, .detail-object, #detail-original, #detail-title, #detail-category, #detail-description, #detail-count")) return;
    if (window.getSelection()?.isCollapsed) fileRecord();
  });
  dialog.addEventListener("cancel", e => { if (filing) e.preventDefault(); });
  dialog.addEventListener("click", e => {
    if (filing) { e.preventDefault(); e.stopImmediatePropagation(); }
  }, true);
  $("detail-close").onclick = () => dialog.close();
  $("detail-zoom").onclick = () => zoom(true);
  $("original-close").onclick = () => zoom(false);
  $("detail-prev").onclick = () => showDetail(detailIndex - 1);
  $("detail-next").onclick = () => showDetail(detailIndex + 1);
  dialog.addEventListener("close", () => {
    document.body.classList.remove("detail-open");
    dialog.classList.remove("unpacked");
    lastOpener?.focus({ preventScroll: true });
    queueGallery();
    queueDraw();
  });
  dialog.addEventListener("keydown", e => {
    e.stopPropagation();
    if (filing) { e.preventDefault(); return; }
    if (e.key === "Escape") {
      e.preventDefault();
      if (original.hidden) dialog.close();
      else zoom(false);
    } else if (original.hidden && ["ArrowLeft", "ArrowRight"].includes(e.key)) {
      e.preventDefault();
      showDetail(detailIndex + (e.key === "ArrowLeft" ? -1 : 1));
    }
  });
  layout();
  queueGallery();
})();
