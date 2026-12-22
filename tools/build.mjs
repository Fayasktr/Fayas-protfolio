// The generated HTML and PDF are committed so GitHub Pages needs no build step.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";

const root = new URL("../", import.meta.url);
const data = JSON.parse(readFileSync(new URL("content.json",root),"utf8"));

const display=url=>url.replace(/^https:\/\/(www\.)?/,"");

// Give changed assets fresh URLs without invalidating unchanged downloads.
function versioned(path, text) {
  let value = 2166136261;
  for (let i=0; i<text.length; i++) value=Math.imul(value ^ text.charCodeAt(i),16777619);
  return path+"?v="+(value>>>0).toString(16).padStart(8,"0");
}

function render(c, css, js, pdf) {
  const pages = {};
  const esc = s => String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
  const paths = {
    mail:'<rect x="2" y="4.5" width="20" height="15" rx="3"/><path d="m3 6 7.6 6a2.3 2.3 0 0 0 2.8 0L21 6"/>',
    down:'<path d="M12 4v16m-7-7 7 7 7-7"/>',
    replay:'<path d="M3 4v6h6M3.3 10a9 9 0 1 1 1.9 8"/>',
    linkedin:'<path stroke="none" fill="currentColor" fill-rule="evenodd" d="M4 2h16a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Zm1.1 7.4h3v9.5h-3zm1.5-4.8a1.75 1.75 0 1 0 0 3.5 1.75 1.75 0 0 0 0-3.5Zm3.5 4.8h2.85v1.3h.05c.4-.8 1.4-1.6 2.83-1.6 3 0 3.57 1.98 3.57 4.56v5.24h-3v-4.64c0-1.1 0-2.54-1.55-2.54-1.57 0-1.77 1.21-1.77 2.46v4.72H10.1Z"/>',
    copy:'<rect x="8" y="8" width="13" height="13" rx="3"/><path d="M5 16q-2 0-2-2V6q0-3 3-3h8q2 0 2 2"/>',
    x:'<path d="m6 6 12 12M6 18 18 6"/>',
    plus:'<path d="M4 12h16M12 4v16"/>',
    file:'<path d="M5 2h9l5 5v15H5zM14 2v6h5M9 12h6M9 16h6"/>'
  };
  const icon = key => `<svg viewBox="0 0 24 24" class="icon" aria-hidden="true">${paths[key]}</svg>`;
  const external = (href, label, cls="") => `<a class="${cls}" href="${esc(href)}" rel="noopener noreferrer" target="_blank">${label}<span class="sr"> (new tab)</span></a>`;
  const linkedin = external(c.social.LinkedIn,icon("linkedin")+"LinkedIn","btn line");
  const email = `<a href="mailto:${esc(c.email)}">${esc(c.email)}</a>`;
  const tel = `<a href="tel:${esc(c.phone.replace(/\s/g,""))}">${esc(c.phone)}</a>`;
  const profiles = Object.entries(c.social).map(([name,url])=>external(url,esc(name))).join("\n        ");
  const nav = [["index.html","Home"],["Projects.html","Projects"],["Skills.html","Skills"],["about.html","About"],["resume.html","Résumé"]];
  const link = (file,label,current) => `<a href="${file}"${current===file?' aria-current="page"':""}>${label}</a>`;
  const dot = '<span class="period" aria-hidden="true">.</span>';
  const h2 = title => `<h2>${esc(title)}${dot}</h2>`;
  const title = (name,desc="") => `<div class="page-intro"><h1>${esc(name)}${dot}</h1>${desc?`<p>${esc(desc)}</p>`:""}</div>`;
  const tags = tools => `<ul class="tags">${tools.map(t=>`<li>${esc(t)}</li>`).join("")}</ul>`;
  const projectLinks = p => {
    const demo = p.demo ? external(p.demo,esc(p.demoLabel || "Live demo"),"btn dark") : "";
    const code = p.source ? external(p.source,"Source code","btn line") : "";
    return demo || code ? `<div class="actions">${demo}${code}</div>` : "";
  };
  const featured = c.projects.filter(p=>p.featured);
  const bullets = lines => `<ul class="features">${lines.map(item=>`<li>${esc(item)}</li>`).join("")}</ul>`;
  const contributions = p => `<p>${esc(p.summary)}</p>
          <strong class="project-label">My contributions</strong>
          ${bullets(p.features)}`;
  const stack = groups => `<strong class="project-label">Team technology</strong>
          <dl class="project-stack">${groups.map(([name,tools])=>`<div><dt>${esc(name)}</dt><dd>${esc(tools)}</dd></div>`).join("")}</dl>`;
  const copyButton = `<button hidden class="btn line copy-email" type="button" data-email="${esc(c.email)}">${icon("copy")}Copy email</button><span class="copy-result" role="status"></span>`;
  const contactBlock = `<section class="connect"><div class="wrap split"><div>${h2("Let’s talk")}<p>${email}</p></div>
      <div class="actions"><a href="contact.html" class="btn primary">${icon("mail")}Get in touch</a>${copyButton}</div></div></section>`;
  const download = `<a class="btn dark" href="${versioned("assets/resume.pdf",pdf)}" download="Fayas-KP-Resume.pdf">${icon("file")}Download PDF résumé</a>`;
  function page(file, name, desc, body, extra="") {
    const home = file === "index.html";
    const current = file === "portfolio-detailss.html" ? "contact.html" : file;
    pages[file] = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#fcfcfa">
  <title>${esc(home?c.name+" | "+c.role:name+" | "+c.name)}</title>
  <meta name="description" content="${esc(desc)}">
  <link rel="icon" href="assets/img/fk.svg" type="image/svg+xml">
  <link rel="preload" href="assets/fonts/jakarta.ttf" as="font" type="font/ttf" crossorigin>
  <link rel="stylesheet" href="${versioned("assets/css/portfolio.css",css)}">
  <script defer src="${versioned("assets/js/portfolio.js",js)}"></script>
  ${extra}
</head>
<body id="top">
  <a class="skip" href="#main">Skip to content</a>
  <header class="mast" id="header">
    <div class="wrap bar">
      <a class="logo" href="index.html" aria-label="${esc(c.name)} home">${esc(c.initials)}${dot}</a>
      <button hidden id="menu" type="button" aria-label="Navigation menu" aria-controls="navmenu" aria-expanded="false"><span></span><span></span></button>
      <nav id="navmenu" aria-label="Main">
        ${nav.map(([f,l])=>link(f,l,current)).join("\n        ")}
      </nav>
      <a class="btn dark talk" href="contact.html"${current==="contact.html"?' aria-current="page"':""}>${icon("mail")}Let’s talk</a>
    </div>
  </header>
  <main id="main">
    ${body}
  </main>
  <footer id="footer">
    <div class="wrap footer-top">
      <div><strong>${esc(c.name)}</strong><p>${esc(c.focus)}</p></div>
      <nav class="social" aria-label="Social profiles">${profiles}</nav>
    </div>
    <div class="wrap foot">
      <span>© ${esc(c.name)}. All rights reserved.</span>
      <a id="scroll-top" href="#top">Back to top</a>
    </div>
    ${file==="starter-page.html"?'<p class="wrap credits">Original Kelly template by <a href="https://bootstrapmade.com/">BootstrapMade</a> · Distributed by <a href="https://themewagon.com/">ThemeWagon</a></p>':""}
  </footer>
</body>
</html>
`;
  }
  function gallery(home) {
    const items = home ? featured : c.projects;
    const filters = ["All",...new Set(items.map(p=>p.type))];
    const cards = items.map(p=>`<article class="project" id="${esc(p.id)}" data-kind="${esc(p.type)}">
        <div class="cover"><img loading="lazy" width="800" height="530" src="assets/img/work/${esc(p.id)}.svg" alt=""></div>
        <div class="caption"><div><h3>${esc(p.title)}</h3><p>${esc(p.subtitle)}</p>${p.role?`<p class="project-role">${esc(p.role)}</p>`:""}</div>
          <button class="expand" aria-label="View ${esc(p.title)} details" aria-haspopup="dialog" hidden>${icon("plus")}</button>
        </div>
        <div class="case">
          ${p.context ? `<strong class="context">${esc(p.context)}</strong>` : ""}
          ${p.teamStack ? contributions(p) : `<p>${esc(p.summary)}</p>
          ${bullets(p.features)}`}
          ${p.teamStack ? stack(p.teamStack) : tags(p.tools)}
          ${projectLinks(p)}
        </div>
      </article>`).join("\n      ");
    return `<section class="work ${home?'band':''}" id="projects" aria-label="Projects">
    <div class="wrap">
      <div class="project-head">${home?h2("Selected projects"):title("Projects")}
        <div class="filters" role="group" aria-label="Filter projects" hidden>
          ${filters.map((k,i)=>`<button type="button" aria-pressed="${i===0}" data-filter="${esc(k)}">${esc(k)}</button>`).join("\n          ")}
        </div>
      </div>
      <p id="count" class="sr" role="status"></p>
      <div class="cards">
      ${cards}
      </div>
      ${home?'<a class="btn line more" href="Projects.html">All projects</a>':""}
    </div>
    <dialog id="detail" aria-labelledby="project-name">
      <form method="dialog"><button class="close" type="submit" aria-label="Close project" autofocus>${icon("x")}</button></form>
      <div id="detail-body"></div>
    </dialog>
    </section>`;
  }
  const name = c.name.split(" ").map(word=>`<span class="name-word">${esc(word)}</span>`).join(" ");
  const hero = `<section class="hero" id="hero">
    <div class="wrap intro">
      <div class="copy">
        <p class="hello">Hi, I’m</p>
        <h1 aria-label="${esc(c.name)}">${name}${dot}</h1>
        <p class="role">${esc(c.role)}</p>
        <p class="blurb">${esc(c.intro)}</p>
        <div class="actions">
          <a class="btn primary to-work" href="#projects">View projects${icon("down")}</a>
          ${linkedin}
        </div>
      </div>
      <div class="stage">
        <div class="disc" aria-hidden="true">
          <div class="orbit"><i></i><i></i></div>
        </div>
        <div class="dots" aria-hidden="true"></div>
        <div class="badge frontend" aria-hidden="true">
          <svg class="sketch code" viewBox="0 0 99 69" aria-hidden="true"><path pathLength="1" d="M26 11 5 32l20 19m36-46L38 63m36-48 20 19-22 18"/></svg>React
        </div>
        <div class="badge backend" aria-hidden="true">
          <svg class="sketch braces" viewBox="0 0 75 63" aria-hidden="true"><path pathLength="1" d="M24 4C5 2 24 28 4 31c20 3 1 29 20 28M51 4c19-2 0 24 20 27-20 3-1 29-20 28"/></svg>Node.js
        </div>
        <button class="replay" type="button" hidden>${icon("replay")}Replay intro</button>
        <img src="${esc(c.portrait)}" width="1254" height="1254" fetchpriority="high" alt="${esc(c.name)} speaking into a microphone">
      </div>
    </div>
    </section>`;
  const bio = `<div class="wrap bio section">
      <section id="skills">${h2("Skills")}${tags(c.headlineSkills)}<a class="text-link" href="Skills.html">Explore all skills</a></section>
      <section id="about">${h2("About me")}<p>${esc(c.about[0])}</p><p>${esc(c.about[1])}</p><div class="actions"><a href="about.html" class="text-link">About me</a><a href="resume.html" class="text-link">View résumé</a></div></section>
    </div>`;
  page("index.html","Home",c.name+" · "+c.role+". "+c.intro,[hero,gallery(true),bio,contactBlock].join("\n    "));
  page("Projects.html","Projects","Explore "+featured.map(p=>p.title).join(", ")+" and other work by "+c.name+".",gallery(false)+contactBlock);
  const skills = c.skills.map(s=>`<div class="skill-row"><div><h2>${esc(s.title)}</h2><p>${esc(s.description)}</p></div>${tags(s.tools)}</div>`).join("\n        ");
  page("Skills.html","Skills","Languages, frontend, backend, databases, cloud hosting, DevOps, testing and system design.",`<section class="wrap section" id="skills">
      ${title("Technical skills","The tools I use to build, test and run web and mobile apps.")}
      <div class="skill-list">${skills}</div>
      <div class="practice split"><div><h2>Data structures &amp; algorithms</h2><p>Follow my problem-solving practice on LeetCode.</p></div>${external(c.social.LeetCode,"LeetCode · fayas_ktr","btn dark")}</div>
    </section>${contactBlock}`);
  const facts = rows => `<dl class="facts">${rows.map(([k,v])=>`<div><dt>${esc(k)}</dt><dd>${v}</dd></div>`).join("")}</dl>`;
  page("about.html","About",c.about[0],`<section class="wrap section about" id="about">
      <div><img class="about-img" src="${esc(c.aboutPhoto)}" alt="Portrait of ${esc(c.name)}">
        ${facts([["Based in",esc(c.city)],["Education",c.education.map(e=>esc(e.degree)).join(" · ")],["Email",email],["Phone",tel],["Languages",c.languages.map(esc).join(", ")]])}
      </div>
      <div>${title("About me")}<h2 class="sub">${esc(c.focus)}</h2>
        ${c.about.map(t=>`<p>${esc(t)}</p>`).join("\n        ")}
        <p>I’m a ${esc(c.training.role)} at ${esc(c.training.organisation)} in Kochi. I write and test Node.js services and review teammates’ code during Scrum sprints.</p>
        <div class="actions"><a class="btn dark" href="resume.html">View résumé</a>${linkedin}</div>
      </div>
    </section>${contactBlock}`);
  const education = c.education.map(e=>`<div class="entry"><span>${esc(e.period)}</span><h3>${esc(e.degree)}</h3><p>${esc(e.place)}</p>${e.detail?`<p>${esc(e.detail)}</p>`:""}</div>`).join("\n");
  const training = c.training;
  const history = featured.map(p=>`<div class="entry">
          ${p.context ? `<span>${esc(p.context)}</span>` : ""}
          <h3>${esc(p.title)} · ${esc(p.subtitle)}</h3>
          ${p.teamStack ? contributions(p) : bullets(p.features)}
          ${projectLinks(p)}
        </div>`).join("\n");
  page("resume.html","Résumé",c.summary,`<section class="wrap section resume" id="resume">
      <div class="split">${title("Résumé")}${download}</div>
      <div class="summary"><h2>${esc(c.name)} · ${esc(c.role)}</h2><p>${esc(c.summary)}</p>
        <div class="social"><span>${esc(c.city)}</span>${tel}${email}${external(c.portfolio,esc(display(c.portfolio)))}${external(c.social.GitHub,"GitHub")}${external(c.social.LinkedIn,"LinkedIn")}</div>
      </div>
      <div class="resume-cols">
        <div>
          ${h2("Experience and training")}
          <div class="entry">
            <span>${esc(training.period)}</span>
            <h3>${esc(training.role)}, ${esc(training.organisation)}</h3>
            <p>${esc(training.program)}</p>
            ${bullets(training.highlights)}
          </div>
          ${h2("Technical skills")}
          <dl class="resume-skills">${c.skills.map(group=>`<div><dt>${esc(group.title)}</dt><dd>${group.tools.map(esc).join(", ")}</dd></div>`).join("")}</dl>
          ${h2("Education")}${education}
          <div class="entry"><h3>Languages</h3><p>${c.languages.map(esc).join(", ")}</p></div>
        </div>
        <div>${h2("Projects")}${history}
          <a class="text-link" href="Projects.html">See all projects</a>
        </div>
      </div>
    </section>${contactBlock}`);
  const input = (key,label,type,autocomplete) => `<div class="field"><label for="${key}">${label}</label>
          ${type==="textarea"?`<textarea name="${key}" id="${key}" rows="6" required aria-describedby="${key}-error"></textarea>`:`<input type="${type}" id="${key}" name="${key}"${autocomplete?` autocomplete="${autocomplete}"`:""} required aria-describedby="${key}-error">`}
          <small id="${key}-error"></small></div>`;
  page("contact.html","Contact","Contact "+c.name+" for engineering work or project collaborations.",`<section class="wrap section" id="contact">
      ${title("Let’s talk","Have a project in mind? Tell me what you’d like to build.")}
      <div class="contact-grid">
        <div>
          ${facts([["Email",email],["Phone",tel],["Address",esc(c.address)]])}
          <div class="actions">${linkedin}${copyButton}</div>
          <iframe title="Map of Karathur, Kerala" src="${esc(c.map)}" width="480" height="280" loading="lazy" allowfullscreen referrerpolicy="no-referrer-when-downgrade"></iframe>
        </div>
        <form id="contact-form" method="post">
          ${input("name","Your name","text","name")}
          ${input("email","Your email","email","email")}
          ${input("subject","Subject","text")}
          ${input("message","Message","textarea")}
          <button class="btn primary" type="submit" disabled>${icon("mail")}Send message</button>
          <p id="status" role="status"></p>
          <noscript>To get in touch, email ${email}.</noscript>
        </form>
      </div>
    </section>`, `<script defer src="https://cdn.jsdelivr.net/npm/@emailjs/browser@4/dist/email.min.js"></script>
  <script defer src="assets/js/contact.js"></script>`);
  page("portfolio-detailss.html","Contact "+c.name,"Location and contact information for "+c.name+".",`<section class="wrap section legacy">
      ${title("Contact "+c.name,"For backend collaboration, full-stack projects and software engineering enquiries.")}
      ${facts([["Location",esc(c.city)],["Phone",tel],["Email",email]])}
      <a href="contact.html" class="btn primary">Open contact form</a>
    </section>`);
  page("starter-page.html","Starter page","A reusable starter page for this portfolio.",`<section class="wrap section legacy">
      ${title("Starter section","Use this page as a starting point for a new portfolio section.")}
      <a class="btn dark" href="index.html">Back home</a>
    </section>`);
  return pages;
}

function art() {
  // Small original illustrations of the projects. No external image dependencies.
  const headphones=`<circle cx="467" cy="229" r="130" fill="#ff753a"/>
    <g transform="translate(336 83) rotate(18 138 145)" filter="url(#shadow)">
      <path d="M35 189C-46-51 311-60 236 185" fill="none" stroke="url(#band)" stroke-width="29" stroke-linecap="round"/>
      <path d="M32 184C-46-55 311-63 239 182" fill="none" stroke="#87817a" opacity=".55" stroke-width="3"/>
      <g transform="rotate(-10 53 205)"><rect x="17" y="147" width="63" height="116" rx="30" fill="#0f0e0f"/><rect x="40" y="144" width="60" height="124" rx="29" fill="url(#shell)"/><ellipse cx="79" cy="206" rx="18" ry="41" fill="black"/></g>
      <g transform="rotate(9 211 205)"><rect x="154" y="144" width="81" height="128" rx="38" fill="url(#band)"/><rect x="182" y="149" width="80" height="120" rx="36" fill="url(#shell)" stroke="#403d3c" stroke-width="2"/><path d="M229 108v68q0 13-10 16" fill="none" stroke="#151414" stroke-width="14" stroke-linecap="round"/><ellipse cx="226" cy="207" rx="22" ry="27" fill="url(#shell)"/></g>
    </g>`;
  const screen=(colors,angle,bg,body)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 530">
  <defs>
    <linearGradient id="bg" x2="1" y2="1"><stop stop-color="${colors[0]}"/><stop offset="1" stop-color="${colors[1]}"/></linearGradient>
    <linearGradient id="shell" x1=".1" y1=".1" x2="1" y2="1"><stop stop-color="#595758"/><stop offset=".23" stop-color="#302d2c"/><stop offset=".7" stop-color="#090809"/><stop offset=".92" stop-color="#282425"/><stop offset="1" stop-color="#0d0c0c"/></linearGradient>
    <linearGradient id="band"><stop stop-color="#050405"/><stop offset=".2" stop-color="#4f4b4c"/><stop offset=".56" stop-color="#111011"/><stop offset=".89" stop-color="#423e40"/><stop offset="1" stop-color="#070607"/></linearGradient>
    <filter id="shadow" x="-30%" y="-35%" width="160%" height="200%"><feDropShadow dx="1" dy="17" stdDeviation="18" flood-color="#221524" flood-opacity=".3"/></filter>
  </defs>
  <path fill="url(#bg)" d="M0 0H800V530H0z"/>
  <g transform="translate(72 65) rotate(${angle} 328 200)" font-family="Arial,sans-serif" fill="#191919">
    <rect width="656" height="400" rx="17" fill="${bg}" filter="url(#shadow)"/>
    ${body}
  </g>
</svg>\n`;
  const zigo = screen(["#ffdcc0","#f5905b"],-5,"#fff8ef",`
    <text x="31" y="44" font-size="30" font-weight="bold" letter-spacing="-1.5">ZiGo</text>
    <text x="239" y="39" font-size="14" word-spacing="22">Shop Audio Offers</text>
    <text x="577" y="39" font-size="13">Bag (0)</text>
    <path d="M26 66H630" stroke="#e3d8cf"/>
    ${headphones}
    <text x="34" y="126" font-size="12" letter-spacing="2" font-weight="bold">WIRELESS AUDIO</text>
    <g font-size="62" letter-spacing="-3.5" font-weight="bold"><text x="31" y="194">Sound in</text><text x="31" y="253">its purest</text><text x="31" y="312">form.</text></g>
    <rect x="33" y="334" width="109" height="34" rx="17" fill="#131313"/><text x="53" y="356" font-size="14" fill="white">Shop now</text>`);
  const notes=screen(["#e2dcff","#9989da"],4,"#1b1a29",`
    <text x="27" y="46" font-size="24" font-weight="bold" fill="#faf9ff">Zoho Notes Pro</text>
    <rect x="548" y="19" width="83" height="35" rx="12" fill="#c7ff9c"/><text x="577" y="42" font-weight="bold" font-size="16">Run</text>
    <path d="M0 73H656M405 74V400M0 310H405" stroke="#454359" stroke-width="2"/>
    <text x="25" y="108" fill="#a39bc1" font-size="14">main.js</text>
    <g font-family="monospace" font-size="20" fill="#eeeaf7">
      <text x="25" y="162"><tspan fill="#c797ff">const</tspan> sum = (a, b) =&gt; {</text>
      <text x="54" y="196"><tspan fill="#c797ff">return</tspan> a + b</text>
      <text x="24" y="230">}</text>
      <text x="24" y="272" fill="#bceee3">console.log(sum(3, 5))</text>
      <text x="26" y="345" fill="#a39bc1" font-size="15">Output</text><text x="26" y="377" fill="#c7ff9c">8</text>
    </g>
    <text x="429" y="110" fill="#e8e7f9" font-size="17" font-weight="bold">My notes</text>
    <rect x="426" y="131" width="209" height="111" rx="13" fill="#ccbafa"/>
    <text x="443" y="165" font-size="18" font-weight="bold">Functions</text>
    <path d="M446 188h147m-147 20h96" stroke="#8a76b7" stroke-linecap="round" stroke-width="7"/>
    <rect x="426" y="258" width="209" height="113" rx="13" fill="#353343"/>
    <text x="443" y="291" fill="white" font-size="17">Algorithms</text>
    <path d="M446 316h147m-147 20h115" stroke="#66617c" stroke-linecap="round" stroke-width="7"/>`);
  const potato = screen(["#c5e9d7","#599582"],-4,"#f7faf5",`
    <path d="M17 0H150V400H17Q0 400 0 383V17Q0 0 17 0" fill="#10392f"/>
    <g fill="#fff"><text x="19" y="44" font-size="20" font-weight="bold">Hot Potato</text>
    <rect x="11" y="78" width="128" height="36" rx="9" fill="#c5f594"/><text x="24" y="101" fill="#102d29" font-size="15">Leaderboard</text>
    <text x="24" y="151" font-size="15">Batches</text><text x="24" y="195" font-size="15">Reports</text></g>
    <text x="178" y="50" font-weight="bold" font-size="28" fill="#112f24">Leaderboard</text>
    <rect x="177" y="78" width="453" height="145" rx="15" fill="#dcf4c9"/>
    <text x="198" y="113" font-size="16">Participation</text><text x="195" y="174" font-size="48" font-weight="bold">86%</text>
    ${[42,62,52,69,89,65,104].map((height,i)=>`<rect x="${335+i*40}" y="${201-height}" width="26" height="${height}" rx="6" fill="${i===6?'#194b3d':'#79b994'}"/>`).join("")}
    ${["Batch A","Batch B","Batch C"].map((s,i)=>`<g transform="translate(179 ${249+i*47})"><circle cx="15" cy="8" r="15" fill="#bce4cf"/><text x="10" y="14" font-size="15">${i+1}</text><text x="44" y="14" font-size="16">${s}</text><path d="M157 8h${226-i*38}" stroke="#62a187" stroke-width="12" stroke-linecap="round"/><text x="407" y="14" font-size="16">${96-i*7}%</text></g>`).join("")}`);
  const amazon = screen(["#ffe8a5","#e9a842"],5,"#fafaf7",`
    <rect width="656" height="68" rx="15" fill="#192330"/><text x="28" y="43" fill="#fff" font-weight="bold" font-size="23">Storefront</text>
    <rect x="187" y="15" width="387" height="38" rx="7" fill="#fff"/><text x="202" y="40" font-size="16">Search products</text>
    <text x="27" y="132" font-size="34" font-weight="bold">Today’s picks</text>
    ${["#f9e7c6","#b1dbd9","#e1d8ff"].map((color,i)=>`<g transform="translate(${25+i*206} 158)"><rect width="188" height="167" rx="12" fill="${color}"/><g transform="translate(37 21) rotate(${10*i-10} 58 67)"><rect x="9" width="97" height="127" rx="7" fill="url(#band)"/><rect x="16" y="4" width="85" height="118" rx="4" fill="${['#ec9d33','#345466','#8150ba'][i]}"/><path d="M30 24h43m-43 10h33" stroke="#fff" stroke-width="5"/></g><path d="M3 188h135m-135 17h83" stroke="#abb3b8" stroke-width="7" stroke-linecap="round"/></g>`).join("")}`);
  const classmate = screen(["#bcdafe","#7491d8"],-5,"#e7f2ff",`
    <text x="30" y="48" font-size="26" font-weight="bold" fill="#243f93">Classmate</text>
    <g fill="#122e65" font-weight="bold" font-size="55" letter-spacing="-2"><text x="28" y="176">Make</text><text x="28" y="237">your mark.</text></g>
    <rect x="32" y="280" width="151" height="39" rx="19" fill="#244ba4"/><text x="50" y="305" fill="white" font-size="16">Explore books</text>
    ${["#ef875c","#213b8d"].map((color,i)=>`<g transform="translate(${333+i*62} 68) rotate(${i*26-13} 90 133)" filter="url(#shadow)"><rect width="185" height="268" rx="5" fill="${color}"/><path d="M13 0v268" stroke="#fff" stroke-width="3"/><circle cx="99" cy="130" r="65" fill="${i?"#f1ab45":"#fee3bd"}"/><path d="m30 194 56-89 31 49 21-20 35 60z" fill="#7caaff"/><text x="51" y="240" font-size="17" fill="white">classmate</text></g>`).join("")}`);
  const spotq = screen(["#ffe1ba","#ef915a"],-4,"#fffaf2",`
    <text x="32" y="49" font-size="32" font-weight="bold" letter-spacing="-1.6">spot<tspan fill="#d74f17">Q</tspan></text>
    <text x="188" y="45" font-size="15" fill="#57433b" word-spacing="18">Queue Takeaway Menu</text>
    <rect x="517" y="21" width="109" height="35" rx="17" fill="#ffe7b6"/>
    <circle cx="538" cy="38" r="9" fill="#f5a52d"/><text x="555" y="43" font-size="14" font-weight="bold">In line</text>
    <rect x="29" y="82" width="598" height="178" rx="19" fill="#242e27"/>
    <text x="55" y="125" font-size="17" fill="#fff0cc">Estimated wait</text>
    <text x="51" y="192" font-size="62" letter-spacing="-3" font-weight="bold" fill="white">12 min</text>
    <text x="55" y="231" font-size="17" fill="#fff0cc">3 tables ahead of you</text>
    <circle cx="491" cy="170" r="72" fill="none" stroke="#50584a" stroke-width="13"/>
    <circle cx="491" cy="170" r="72" fill="none" stroke="#ff9a5b" stroke-linecap="round" stroke-dasharray="292 490" stroke-width="13" transform="rotate(-90 491 170)"/>
    <text x="491" y="160" text-anchor="middle" font-size="14" fill="#fff0cc">Ticket</text>
    <text x="491" y="197" text-anchor="middle" font-size="35" font-weight="bold" fill="white">Q24</text>
    <rect x="29" y="281" width="598" height="94" rx="15" fill="#f7e8cf"/>
    <g transform="translate(50 297)"><rect width="62" height="62" rx="14" fill="#ff7941"/>
      <path d="M13 38a18 18 0 0 1 36 0zM10 43h42M31 15v6" stroke="white" stroke-width="3" fill="none" stroke-linecap="round"/></g>
    <text x="133" y="321" font-size="21" font-weight="bold">Takeaway orders</text>
    <text x="133" y="348" font-size="16" fill="#604937">Choose dishes for pickup</text>
    <rect x="484" y="307" width="119" height="41" rx="20" fill="#252f28"/>
    <text x="544" y="333" text-anchor="middle" font-size="16" fill="white">See menu</text>`);
  const hired = screen(["#c8e5ff","#668ec2"],4,"#f4f7fc",`
    <path d="M17 0H125V400H17Q0 400 0 383V17Q0 0 17 0" fill="#142941"/>
    <text x="21" y="49" font-size="28" font-weight="bold" fill="white">Hire<tspan fill="#84d2fc">D</tspan></text>
    <rect x="12" y="85" width="102" height="37" rx="8" fill="#34557c"/>
    <g fill="white" font-size="15"><text x="26" y="109">Reports</text><text x="26" y="160">Trips</text><text x="26" y="209">Drivers</text><text x="26" y="258">Invoices</text></g>
    <text x="150" y="53" font-weight="bold" font-size="28" fill="#142941">Fleet overview</text>
    <rect x="510" y="25" width="121" height="34" rx="9" fill="white" stroke="#d9e2ec"/>
    <text x="532" y="47" font-size="14">This month</text>
    <rect x="149" y="85" width="231" height="95" rx="13" fill="#cde8ff"/>
    <rect x="393" y="85" width="238" height="95" rx="13" fill="#cfeee1"/>
    <g fill="#203750" font-size="16"><text x="167" y="115">Trip revenue</text><text x="413" y="115">Driver earnings</text></g>
    <g fill="#142941" font-size="29" font-weight="bold"><text x="167" y="155">1,86,400</text><text x="413" y="155">74,200</text></g>
    <rect x="149" y="198" width="482" height="178" rx="14" fill="white"/>
    <text x="170" y="230" font-size="17" font-weight="bold" fill="#142941">Revenue by week</text>
    <path d="M173 260h430m-430 38h430m-430 38h430" fill="none" stroke="#d7e0ed" stroke-dasharray="4 5"/>
    <path d="M173 333C226 305 242 322 291 299S356 317 400 286S470 305 521 271S571 268 602 249V350H173Z" fill="#dcecff"/>
    <path d="M173 333C226 305 242 322 291 299S356 317 400 286S470 305 521 271S571 268 602 249" fill="none" stroke="#3067cf" stroke-width="5" stroke-linecap="round"/>
    <circle cx="602" cy="249" r="6" fill="#3067cf" stroke="#fff" stroke-width="2"/>`);
  return {spotq, hired, zigo, notes, potato, amazon, classmate};
}

function resumePDF(c) {
  // One searchable page, with standard PDF fonts and active contact links.
  const widths = [278,278,355,556,556,889,667,191,333,333,389,584,278,333,278,278,
    556,556,556,556,556,556,556,556,556,556,278,278,584,584,584,556,1015,
    667,667,722,722,667,611,778,722,278,500,667,556,833,722,778,667,778,722,667,611,722,667,944,667,667,611,
    278,278,278,469,556,333,556,556,500,556,556,278,556,556,222,222,500,222,833,556,556,556,556,333,500,278,556,500,722,500,500,500,334,260,334,584];
  const width=(s,size)=>[...s].reduce((total,ch)=>total+(widths[ch.charCodeAt(0)-32]??556),0)*size/1000;
  const encode=s=>s.replace(/[()\\]/g,"\\$&").replace(/’/g,"\\222").replace(/•/g,"\\225").replace(/–/g,"\\226");
  const ink=".08 .11 .15", muted=".23 .27 .32", accent=".60 .19 .04";
  const ops=[], links=[];
  const left=34,right=561;
  let y=803;
  const round=v=>Math.round(v*100)/100;
  function line(s,x=left,size=10,bold=false,color=ink,link="") {
    if (width(s,size)+x>right+1) throw Error("PDF row too wide: "+s);
    ops.push(`BT ${color} rg /F${bold?2:1} ${size} Tf ${round(x)} ${round(y)} Td (${encode(s)}) Tj ET`);
    if (link) links.push(`<< /Type /Annot /Subtype /Link /Rect [${round(x)} ${round(y-2)} ${round(x+width(s,size))} ${round(y+size)}] /Border [0 0 0] /A << /S /URI /URI (${encode(link)}) >> >>`);
  }
  function heading(label) {
    y-=11;
    line(label,left,12,true,accent);
    ops.push(`.8 .82 .85 RG .6 w ${left} ${round(y-4.8)} m ${right} ${round(y-4.8)} l S`);
    y-=19;
  }
  function pair(label,details,bold=true) {
    const gap=12;
    let x=right-details.reduce((w,[text])=>w+width(text,9.4),0)-gap*Math.max(0,details.length-1);
    if (left+width(label,10.4)*1.1+5>x) throw Error("PDF title too long: "+label);
    line(label,left,10.4,bold);
    for (const [text,url] of details) {
      line(text,x,9.4,false,url?accent:muted,url);
      x+=width(text,9.4)+gap;
    }
    y-=14.5;
  }
  function paragraph(s,bullet=false) {
    const x=left+(bullet?12:0);
    if (bullet) line("•",left+1);
    let row="";
    for(const word of s.split(/\s+/)) {
      const next=row?row+" "+word:word;
      if (width(next,10.5)>right-x && row) {
        line(row,x,10.5);
        y-=13.6;
        row=word;
      } else row=next;
    }
    line(row,x,10.5);
    y-=14.6;
  }
  line(c.name,left,23,true);
  line(c.role,right-width(c.role,13),13,false,muted);
  y-=18;
  line(c.city);
  line(c.phone,147,10,false,ink,"tel:"+c.phone.replace(/\s/g,""));
  line(c.email,271,10,false,ink,"mailto:"+c.email);
  y-=14.5;
  line("Portfolio: "+display(c.portfolio),left,10,false,accent,c.portfolio);
  line(display(c.social.GitHub),147,10,false,accent,c.social.GitHub);
  line(display(c.social.LinkedIn),271,10,false,accent,c.social.LinkedIn);
  y-=14.5;
  heading("Summary");
  paragraph(c.summary);
  heading("Technical Skills");
  for (const group of c.skills) {
    const key=group.title+":";
    line(key,left,9.8,true);
    line(group.tools.join(", "),left+width(key,9.8)*1.11+5,9.8);
    y-=14;
  }
  heading("Experience and Training");
  const t=c.training;
  pair(t.role+", "+t.organisation,[[t.period]]);
  line(t.program,left,10,false,muted);
  y-=14.5;
  for(const item of t.highlights) paragraph(item,true);
  heading("Projects");
  const featured=c.projects.filter(p=>p.featured);
  for(const [i,p] of featured.entries()) {
    if (i) y-=7;
    const details=[];
    if (p.context) details.push([p.context]);
    if (p.demo) details.push([display(p.demo),p.demo]);
    if (p.resumeSource) details.push([p.demo?"GitHub":display(p.source),p.source]);
    pair(p.title+" | "+p.subtitle,details);
    for(const item of p.features) paragraph(item,true);
  }
  heading("Education");
  for(const e of c.education) pair(e.degree+", "+e.place,[[e.period]],false);
  line("Languages: "+c.languages.join(", "));
  if (y<28) throw Error("Résumé exceeds one page");
  const stream=ops.join("\n")+"\n";
  const objects=[
    "<< /Type /Catalog /Pages 2 0 R /Lang (en) >>",
    "<< /Type /Pages /Count 1 /Kids [3 0 R] >>",
    `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R /Annots [${links.map((_,i)=>`${7+i} 0 R`).join(" ")}] >>`,
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>",
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>",
    `<< /Length ${stream.length} >>\nstream\n${stream}endstream`,...links
  ];
  let result="%PDF-1.4\n";
  const offsets=[];
  objects.forEach((obj,i)=>{
    offsets.push(result.length);
    result+=`${i+1} 0 obj\n${obj}\nendobj\n`;
  });
  const xref=result.length;
  result+=`xref\n0 ${objects.length+1}\n0000000000 65535 f \n`;
  for (const pos of offsets) result+=String(pos).padStart(10,"0")+" 00000 n \n";
  if (/[^\x00-\x7f]/.test(result)) throw Error("Unsupported PDF character");
  return result+`trailer\n<< /Size ${objects.length+1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
}

const pdf = resumePDF(data);
const css = readFileSync(new URL("assets/css/portfolio.css",root),"utf8");
const js = readFileSync(new URL("assets/js/portfolio.js",root),"utf8");
for (const [file, markup] of Object.entries(render(data,css,js,pdf))) {
  writeFileSync(new URL(file,root),markup);
}
mkdirSync(new URL("assets/img/work/",root),{recursive:true});
for (const [name,svg] of Object.entries(art())) {
  writeFileSync(new URL("assets/img/work/"+name+".svg",root),svg);
}
writeFileSync(new URL("assets/resume.pdf",root),pdf);
