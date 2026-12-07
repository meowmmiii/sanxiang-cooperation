(() => {
  const records = [
    { id: "home", title: "发现课程", series: "三向合作", label: "COURSE DISCOVERY", ink: "#f8f1d9", color: "#263faf", accent: "#d4ed99", description: "从学生首页浏览课程和培训机构，找到想进一步了解的学习方向。" },
    { id: "eye", title: "凝视", color: "#708798", accent: "#e9f2ef", ink: "#15272c" },
    { id: "study", title: "我的学习", series: "三向合作", label: "STUDY JOURNAL", color: "#efba59", ink: "#32240f", accent: "#89521b", description: "学生在学习页找到所在班级，查看学习安排和课程资料。" },
    { id: "lilies", title: "蓝百合", color: "#6b86b6", ink: "#fff5de", accent: "#c9d9ef" },
    { id: "faculty", title: "名师团队", series: "三向合作", label: "FACULTY", color: "#792c36", ink: "#fbecdb", accent: "#e5a3ae", description: "从教师列表了解各位教师的教学方向，在选课前认识授课人。" },
    { id: "maple", title: "水中秋色", color: "#aa5123", ink: "#fff2d9", accent: "#eaa34c" },
    { id: "euroya", title: "精选课程", series: "欧珞雅", label: "COURSE SELECTION", color: "#b5c3a1", ink: "#223628", accent: "#426c51", description: "欧珞雅的课程首页，将精品课程、服务内容和价格放在一起展示。" },
    { id: "night", title: "夜樱", color: "#303584", ink: "#f2efd9", accent: "#99a8e3" },
    { id: "courses", title: "课程分类", series: "欧珞雅", label: "COURSE CATALOGUE", color: "#e9a399", ink: "#442326", accent: "#964747", description: "在课程目录中按类别查看项目，比较课程内容并进入详情。" },
    { id: "branches", title: "枝间晴空", color: "#568499", ink: "#fff6da", accent: "#a5d5dd" },
    { id: "mentors", title: "名师展示", series: "欧珞雅", label: "MEET THE MENTORS", color: "#ede4c7", ink: "#35392c", accent: "#97a280", description: "通过图文卡片了解教师的专业方向和个人介绍。" },
    { id: "reflection", title: "绿意倒影", color: "#606747", ink: "#f7eecf", accent: "#c5d1ad" },
    { id: "ziran", title: "紫然首页", series: "紫然", label: "BEAUTY PROGRAMMES", color: "#bda2be", ink: "#36233c", accent: "#774679", description: "紫然小程序的课程入口，展示美容护理、形象设计等培训方向。" },
    { id: "garden", title: "庭院花影", color: "#b6bc87", ink: "#303a27", accent: "#526444" },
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
  let centerIndex = homeIndex;
  let folded = false;
  let lastHover = null;
  let lastOpener = null;
  let hoverTimer = 0;
  let hoverCandidate = null;
  function cancelHover() {
    clearTimeout(hoverTimer);
    hoverCandidate = null;
  }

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
    const button = element("button", "record-sleeve");
    palette(button, record);
    button.setAttribute("aria-label", "第 " + (i + 1) + " 张，" + category(record) + "，" + record.title);
    button.append(face(record, i));
    for (const side of ["left", "right"]) {
      const spine = element("span", "spine " + side);
      spine.setAttribute("aria-hidden", "true");
      spine.append(element("b", "", record.title), element("small", "", "SX " + number(i)));
      button.append(spine);
    }
    button.addEventListener("click", () => {
      if (performance.now() < suppressClickUntil) return;
      if (i === selected || i === homeIndex) openDetail(i, button);
      else select(i);
    });
    $("record-shelf").append(button);
    return button;
  });
  const ticks = records.map((record, i) => {
    const button = element("button", "record-tick", number(i));
    button.setAttribute("aria-label", "选择 " + record.title);
    button.addEventListener("click", () => select(i));
    $("record-index").append(button);
    return button;
  });
  function layout() {
    const width = stage.clientWidth;
    const size = sleeves[0].offsetWidth;
    const spacing = Math.max(size * .126, (width * .52 - size * .50) / 7);
    // Hover opens a jacket in the existing row. Other controls bring it to the center.
    const slotOf = i => wrap(i - centerIndex + n / 2) - n / 2;
    const openSlot = slotOf(selected);
    const edge = Math.max(0, (width - size) / 2);
    const slotX = openSlot * spacing;
    const pointerX = lastHover ? lastHover.x - stage.getBoundingClientRect().left - width / 2 : slotX;
    const halfFace = size * .46;
    const anchoredX = Math.max(pointerX - halfFace, Math.min(pointerX + halfFace, slotX));
    const openX = openSlot === 0 && selected === homeIndex ? 0 : Math.max(-edge, Math.min(edge, anchoredX));
    const closedSpacing = Math.max(size * .126, width / (n + 1));
    sleeves.forEach((button, i) => {
      const slot = slotOf(i);
      const d = folded ? slot : slot - openSlot;
      const distance = Math.abs(d);
      const sign = Math.sign(d);
      const x = folded ? d * closedSpacing : openX + sign * (size * .50 + spacing * (distance - .5));
      const y = Math.min(8, distance) ** 1.55 * -.85;
      // When the row closes, the spine of the home record faces the viewer at its center.
      const angle = folded && d === 0 ? -90 : -sign * (distance === 1 ? 70 : Math.min(85, 76 + distance * 1.2));
      const wrapped = button.dataset.slot !== undefined && Math.abs(slot - Number(button.dataset.slot)) > n / 2;
      const changedSide = angle * Number(button.dataset.angle) < 0;
      // A closed sleeve changing sides must not rotate through a face-on pose.
      button.style.transitionProperty = wrapped ? "none" : changedSide ? "translate" : "";
      button.dataset.slot = String(slot);
      button.dataset.angle = String(angle);
      button.style.zIndex = String(20 - distance);
      button.style.translate = x + "px " + y + "px";
      button.style.transform = "perspective(2200px) rotateY(" + angle + "deg)";
      button.setAttribute("aria-pressed", String(!folded && i === selected));
      button.tabIndex = i === selected ? 0 : -1;
      ticks[i].setAttribute("aria-pressed", String(i === selected));
    });
  }
  function select(i, center = i, hover = null) {
    cancelHover();
    folded = false;
    lastHover = hover;
    selected = wrap(i);
    centerIndex = wrap(center);
    const record = records[selected];
    $("record-category").textContent = "SX—" + number(selected) + "  /  " + category(record);
    $("record-title").textContent = record.title;
    layout();
  }
  let suppressClickUntil = 0;
  let drag = null;
  function foldHover() {
    cancelHover();
    if (!lastHover) return;
    lastHover = null;
    folded = true;
    centerIndex = homeIndex;
    layout();
  }
  stage.addEventListener("pointerleave", e => {
    if (e.pointerType === "mouse" && !drag) foldHover();
  });
  window.addEventListener("blur", () => { drag = null; foldHover(); });
  stage.addEventListener("pointerdown", e => {
    if (e.button !== 0 || !e.isPrimary) return;
    cancelHover();
    if (e.pointerType !== "mouse") lastHover = null;
    drag = { x: e.clientX, y: e.clientY, start: selected, moved: false, steps: 0, browsed: false };
  });
  stage.addEventListener("pointermove", e => {
    if (!e.isPrimary) return;
    if (!drag) {
      if (e.pointerType !== "mouse" || e.buttons || dialog.open || performance.now() < suppressClickUntil) return;
      const sleeve = e.target.closest(".record-sleeve");
      const index = sleeve ? sleeves.indexOf(sleeve) : -1;
      if (index === selected && !folded) {
        cancelHover();
        lastHover = { x: e.clientX, y: e.clientY };
        return;
      }
      if (hoverCandidate?.index === index) {
        hoverCandidate.x = e.clientX;
        hoverCandidate.y = e.clientY;
        return;
      }
      cancelHover();
      hoverCandidate = { index, x: e.clientX, y: e.clientY };
      // Ignore sleeves and narrow gaps that the pointer only crosses in passing.
      hoverTimer = setTimeout(() => {
        const point = hoverCandidate;
        if (index < 0) foldHover();
        else select(index, centerIndex, point);
      }, index < 0 ? 95 : 55);
      return;
    }
    const dx = e.clientX - drag.x;
    if (!drag.moved && Math.abs(e.clientY - drag.y) > Math.abs(dx) + 6) { drag = null; return; }
    if (!drag.moved && Math.abs(dx) < 14) return;
    lastHover = null;
    drag.moved = true;
    stage.setPointerCapture(e.pointerId);
    const travel = dx / Math.max(43, stage.clientWidth * .057);
    if (Math.abs(travel - drag.steps) < .62) return;
    drag.steps = Math.round(travel);
    drag.browsed = true;
    const next = wrap(drag.start - drag.steps);
    if (next !== selected) select(next);
  });
  function endDrag(e) {
    if (drag?.moved) {
      const dx = e.clientX - drag.x;
      if (!drag.browsed && Math.abs(dx) > 24 && e.type === "pointerup") select(selected - Math.sign(dx));
      suppressClickUntil = performance.now() + 320;
    }
    drag = null;
    if (e.pointerType === "mouse" && !stage.contains(e.target)) foldHover();
  }
  stage.addEventListener("pointercancel", endDrag);
  window.addEventListener("pointerup", endDrag);
  let nextWheel = 0;
  stage.addEventListener("wheel", e => {
    if (!e.shiftKey && Math.abs(e.deltaX) < Math.max(4, Math.abs(e.deltaY))) return;
    e.preventDefault();
    if (performance.now() < nextWheel) return;
    nextWheel = performance.now() + 250;
    select(selected + Math.sign(e.deltaX || e.deltaY));
  }, { passive: false });
  function navigateRecords(event) {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const step = event.key === "ArrowLeft" ? -1 : event.key === "ArrowRight" ? 1 : 0;
    if (!step) return;
    event.preventDefault();
    event.stopPropagation();
    const insideCover = document.activeElement?.classList.contains("record-sleeve");
    select(selected + step);
    if (insideCover) sleeves[selected].focus({ preventScroll: true });
  }
  stage.addEventListener("keydown", navigateRecords);
  document.querySelector(".player").addEventListener("keydown", navigateRecords);
  $("record-prev").onclick = () => select(selected - 1);
  $("record-next").onclick = () => select(selected + 1);
  $("record-open").onclick = () => openDetail(selected, $("record-open"));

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
      original.querySelector("img").src = window.recordImages[records[selected].id];
      original.querySelector("img").alt = records[selected].title + "原图";
      original.scrollTop = 0;
      $("original-close").focus();
    } else if (dialog.open) $("detail-zoom").focus({ preventScroll: true });
  }
  function showDetail(i) {
    if (selected !== wrap(i)) select(i);
    const r = records[selected];
    palette(dialog, r);
    $("detail-count").textContent = "SX—" + number(selected) + " / " + n;
    $("detail-category").textContent = category(r) + (r.series ? "  /  小程序界面" : "  /  摄影封面");
    $("detail-title").textContent = r.title;
    $("detail-description").textContent = r.description || "";
    $("detail-face").replaceChildren(face(r, selected));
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
    foldHover();
    $("detail-close").textContent = opener.classList.contains("gallery-card") ? "← 返回画廊" : "← 返回唱片架";
    $("detail-close").focus({ preventScroll: true });
  }
  async function fileRecord() {
    if (filing || !dialog.open || !original.hidden) return;
    filing = true;
    const i = selected, target = galleryCards[i];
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
  $("detail-prev").onclick = () => showDetail(selected - 1);
  $("detail-next").onclick = () => showDetail(selected + 1);
  dialog.addEventListener("close", () => {
    document.body.classList.remove("detail-open");
    dialog.classList.remove("unpacked");
    const target = lastOpener?.classList.contains("record-sleeve") ? sleeves[selected] : lastOpener;
    target?.focus({ preventScroll: true });
    queueGallery();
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
      showDetail(selected + (e.key === "ArrowLeft" ? -1 : 1));
    }
  });
  select(homeIndex);
  requestAnimationFrame(() => stage.classList.add("ready"));
  queueGallery();
})();
