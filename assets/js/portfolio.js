// Enable optional controls only after the static page is usable.
(() => {
  "use strict";
  const one = (selector, root = document) => root.querySelector(selector);
  const all = selector => Array.from(document.querySelectorAll(selector));
  const menu = one("#menu");
  const nav = one("#navmenu");
  const header = one("#header");
  const mobile = matchMedia("(max-width:49rem)");
  const opened = () => menu.getAttribute("aria-expanded") === "true";
  const toggle = open => menu.setAttribute("aria-expanded", String(open));

  menu.hidden = false;
  menu.addEventListener("click", () => toggle(!opened()));
  nav.addEventListener("click", () => toggle(false));
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && opened()) {
      toggle(false);
      menu.focus();
    }
  });
  for (const type of ["focusin", "click"]) {
    document.addEventListener(type, event => {
      if (opened() && !menu.contains(event.target) && !nav.contains(event.target)) toggle(false);
    });
  }
  mobile.addEventListener("change", () => toggle(false));
  const markScroll = () => header.classList.toggle("scrolled", window.scrollY > 6);
  window.addEventListener("scroll", markScroll, { passive: true });
  markScroll();

  // Only add motion on entry. Content stays visible if JavaScript or observation is unavailable.
  const motionAllowed = matchMedia("(prefers-reduced-motion:no-preference)");
  if (motionAllowed.matches && window.IntersectionObserver) {
    const sections = [
      ".project-head > h2", ".filters", ".project", ".bio > section",
      ".skill-row", ".practice", ".about-img", ".about .sub", ".about > div > p", ".about .actions",
      ".summary", ".resume-cols h2", ".entry", ".resume-skills > div",
      ".facts > div", ".contact-grid .actions", ".contact-grid iframe", "#contact-form",
      ".legacy > .btn", ".connect .split > *", ".footer-top", ".foot"
    ];
    const observer = new window.IntersectionObserver(entries => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) continue;
        observer.unobserve(target);
        // Never fade out the destination of a keyboard jump or direct link.
        if (motionAllowed.matches && !target.matches(":focus-within, :target")) {
          target.classList.add("in-view");
        }
      }
    });
    all(sections.join(", ")).forEach(section => observer.observe(section));
    motionAllowed.addEventListener("change", () => {
      observer.disconnect();
      all(".in-view").forEach(section => section.classList.remove("in-view"));
    }, { once: true });
  }

  // Read the stationary parent, then transform only its decorative children.
  const finePointer = matchMedia("(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)");
  function trackPointer(element, paint) {
    let frame, x, y;
    const reset = () => {
      if (frame) window.cancelAnimationFrame(frame);
      frame = null;
      paint(element.style,0,0);
    };
    element.addEventListener("pointermove", event => {
      if (!finePointer.matches || event.pointerType==="touch") return;
      x = event.clientX;
      y = event.clientY;
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        frame = null;
        const rect = element.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        const unit = v => Math.max(-1,Math.min(1,2*v-1));
        paint(element.style, unit((x-rect.left)/rect.width), unit((y-rect.top)/rect.height));
      });
    }, { passive:true });
    element.addEventListener("pointerleave", reset);
    element.addEventListener("pointercancel", reset);
    finePointer.addEventListener("change", reset);
  }

  const stage = one(".stage");
  if (stage) {
    trackPointer(stage, (style,x,y) => {
      style.setProperty("--x", x*16+"px");
      style.setProperty("--y", y*13+"px");
    });
    const replay = one(".replay",stage);
    const hero = one("#hero");
    const updateReplay = () => { replay.hidden = !motionAllowed.matches; };
    if (hero && replay) {
      updateReplay();
      motionAllowed.addEventListener("change",updateReplay);
      replay.addEventListener("click", () => {
        hero.classList.add("restarting");
        void hero.offsetWidth; // Commit the reset before starting the intro again.
        hero.classList.remove("restarting");
      });
    }
  }

  all(".copy-email").forEach(button => {
    button.hidden = false;
    const output = button.nextElementSibling;
    button.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(button.dataset.email);
        output.textContent = "Email address copied.";
      } catch {
        output.textContent = button.dataset.email;
        const range = document.createRange();
        range.selectNodeContents(output);
        const selection = window.getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
      }
    });
  });

  const filters = one(".filters");
  if (!filters) return;
  const items = all(".project");
  const tabs = all("[data-filter]");
  for (const card of items) {
    trackPointer(card, (style,x,y) => {
      style.setProperty("--rx", -y*5+"deg");
      style.setProperty("--ry", x*7+"deg");
      style.setProperty("--light-x", 50+x*50+"%");
      style.setProperty("--light-y", 50+y*50+"%");
    });
  }

  // Animate only the cards that move when their neighbours are filtered out.
  function filter(kind) {
    const before = new Map();
    if (motionAllowed.matches) {
      for (const card of items) {
        if (!card.hidden && card.animate) before.set(card,card.getBoundingClientRect());
      }
    }
    let count = 0;
    for (const button of tabs) {
      button.setAttribute("aria-pressed", String(button.dataset.filter === kind));
    }
    for (const card of items) {
      card.hidden = kind !== "All" && card.dataset.kind !== kind;
      if (!card.hidden) count++;
    }
    for (const [card, old] of before) {
      if (card.hidden) continue;
      const now = card.getBoundingClientRect();
      const dx = old.left-now.left, dy = old.top-now.top;
      if (dx || dy) card.animate([
        { translate:dx+"px "+dy+"px" }, { translate:"0px 0px" }
      ], {duration:430,easing:"cubic-bezier(.18,.78,.2,1)"});
    }
    one("#count").textContent = count + (count === 1 ? " project" : " projects") + " shown.";
  }
  tabs.forEach(button => button.addEventListener("click", () => filter(button.dataset.filter)));
  filters.hidden = false;

  const dialog = one("#detail");
  if (!dialog || typeof dialog.showModal !== "function") return;
  let opener, opening, closing;
  const canAnimate = () => motionAllowed.matches && typeof dialog.animate==="function";
  const startPose = card => {
    const source = one(".cover",card).getBoundingClientRect();
    const end = dialog.getBoundingClientRect();
    if (source.bottom<=0 || source.top>=window.innerHeight) return "translateY(32px) scale(.92)";
    const x = source.left+source.width/2-end.left-end.width/2;
    const y = source.top+source.height/2-end.top-end.height/2;
    return "translate("+x*.65+"px,"+y*.65+"px) scale(.59)";
  };
  let origin;
  function inspect(card) {
    opener = one(".expand", card);
    const title = document.createElement("h2");
    title.id = "project-name";
    title.textContent = one("h3", card).textContent;
    const info = document.createElement("div");
    info.className = "detail-info";
    const content = one(".case",card).cloneNode(true);
    content.hidden = false;
    info.append(title,content);
    one("#detail-body").replaceChildren(one(".cover",card).cloneNode(true),info);
    dialog.showModal();
    dialog.scrollTop = 0;
    if (canAnimate()) {
      origin = startPose(card);
      opening = dialog.animate([
        { opacity:.15, transform:origin },
        { opacity:1, transform:"scale(1.015)", offset:.76 },
        { opacity:1, transform:"none" }
      ], {duration:460,easing:"cubic-bezier(.2,.76,.25,1)"});
    }
  }
  function dismiss(event) {
    event.preventDefault();
    if (closing) return;
    if (!canAnimate()) { dialog.close(); return; }
    opening?.cancel();
    dialog.classList.add("leaving");
    closing = dialog.animate([
      { opacity:1, transform:"none" },
      { opacity:0, transform:origin || "translateY(22px) scale(.88)" }
    ], {duration:220,easing:"cubic-bezier(.5,0,.85,.45)"});
    closing.onfinish = () => dialog.close();
  }
  dialog.addEventListener("cancel",dismiss);
  dialog.addEventListener("submit",dismiss);
  motionAllowed.addEventListener("change", () => {
    opening?.cancel();
    if (closing) dialog.close();
  });
  for (const card of items) {
    const button = one(".expand",card);
    one(".case",card).hidden = true;
    button.hidden = false;
    button.addEventListener("click", () => inspect(card));
  }
  dialog.addEventListener("close", () => {
    opening?.cancel();
    closing?.cancel();
    if (closing) dialog.classList.remove("leaving");
    opening = closing = origin = null;
    opener?.focus({preventScroll:true});
  });
  dialog.addEventListener("click", event => {
    if (event.target !== dialog) return;
    const box = dialog.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right ||
        event.clientY < box.top || event.clientY > box.bottom) dismiss(event);
  });
  const fromHash = () => {
    const project = items.find(item => "#" + item.id === location.hash);
    if (project && !dialog.open) {
      if (project.hidden) filter("All");
      inspect(project);
    }
  };
  window.addEventListener("hashchange",fromHash);
  fromHash();
})();
