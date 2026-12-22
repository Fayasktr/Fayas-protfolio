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

  const stage = one(".stage");
  if (stage) {
    const motion = matchMedia("(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)");
    const offset = (x,y) => {
      stage.style.setProperty("--x", x + "px");
      stage.style.setProperty("--y", y + "px");
    };
    let frame;
    stage.addEventListener("pointermove", event => {
      if (!motion.matches || frame) return;
      frame = requestAnimationFrame(() => {
        const rect = stage.getBoundingClientRect();
        offset(14 * ((event.clientX-rect.left)/rect.width - .5),
               14 * ((event.clientY-rect.top)/rect.height - .5));
        frame = null;
      });
    }, { passive:true });
    stage.addEventListener("pointerleave", () => {
      cancelAnimationFrame(frame);
      frame = null;
      offset(0,0);
    });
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
  function filter(kind) {
    let count = 0;
    for (const button of tabs) {
      button.setAttribute("aria-pressed", String(button.dataset.filter === kind));
    }
    for (const card of items) {
      card.hidden = kind !== "All" && card.dataset.kind !== kind;
      if (!card.hidden) count++;
    }
    one("#count").textContent = count + (count === 1 ? " project" : " projects") + " shown.";
  }
  tabs.forEach(button => button.addEventListener("click", () => filter(button.dataset.filter)));
  filters.hidden = false;

  const dialog = one("#detail");
  if (!dialog || typeof dialog.showModal !== "function") return;
  let opener;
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
  }
  for (const card of items) {
    const button = one(".expand",card);
    one(".case",card).hidden = true;
    button.hidden = false;
    button.addEventListener("click", () => inspect(card));
  }
  dialog.addEventListener("close", () => opener?.focus({preventScroll:true}));
  dialog.addEventListener("click", event => {
    if (event.target !== dialog) return;
    const box = dialog.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right ||
        event.clientY < box.top || event.clientY > box.bottom) dialog.close();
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
