// The generated HTML and PDF are committed so GitHub Pages needs no build step.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";

const root = new URL("../", import.meta.url);
const data = JSON.parse(readFileSync(new URL("content.json",root),"utf8"));

function render(c) {
  const pages = {};
  const esc = s => String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
  const paths = {
    mail:'<rect x="2" y="4.5" width="20" height="15" rx="3"/><path d="m3 6 7.6 6a2.3 2.3 0 0 0 2.8 0L21 6"/>',
    grid: [3,14].flatMap(x=>[3,14].map(y=>`<rect x="${x}" y="${y}" width="7" height="7" rx="1.6"/>`)).join(""),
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
  const projectLinks = p => `<div class="actions">${external(p.demo,"Live demo","btn dark")}${p.source?external(p.source,"Source code","btn line"):""}</div>`;
  const copyButton = `<button hidden class="btn line copy-email" type="button" data-email="${esc(c.email)}">${icon("copy")}Copy email</button><span class="copy-result" role="status"></span>`;
  const contactBlock = `<section class="connect"><div class="wrap split"><div>${h2("Let’s talk")}<p>${email}</p></div>
      <div class="actions"><a href="contact.html" class="btn primary">${icon("mail")}Get in touch</a>${copyButton}</div></div></section>`;
  const download = `<a class="btn dark" href="assets/resume.pdf" download="Fayas-KP-Resume.pdf">${icon("file")}Download PDF résumé</a>`;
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
  <link rel="stylesheet" href="assets/css/portfolio.css">
  <script defer src="assets/js/portfolio.js"></script>
  ${extra}
</head>
<body id="top">
  <a class="skip" href="#main">Skip to content</a>
  <div id="preloader" aria-hidden="true"></div>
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
    const items = home ? c.projects.slice(0,3) : c.projects;
    const filters = home ? ["All",...new Set(items.map(p=>p.type))] : ["All",...new Set(c.projects.map(p=>p.type))];
    const cards = items.map(p=>`<article class="project" id="${esc(p.id)}" data-kind="${esc(p.type)}">
        <div class="cover"><img loading="lazy" width="800" height="530" src="assets/img/work/${esc(p.id)}.svg" alt=""></div>
        <div class="caption"><div><h3>${esc(p.title)}</h3><p>${esc(p.subtitle)}</p></div>
          <button class="expand" aria-label="View ${esc(p.title)} details" aria-haspopup="dialog" hidden>${icon("plus")}</button>
        </div>
        <div class="case">
          <p>${esc(p.summary)}</p>
          <ul class="features">${p.features.map(line=>`<li>${esc(line)}</li>`).join("")}</ul>
          ${tags(p.tools)}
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
  const hero = `<section class="hero" id="hero">
    <div class="wrap intro">
      <div class="copy">
        <p class="hello">Hi, I’m <span aria-hidden="true" class="hand">👋</span></p>
        <h1>${esc(c.name)}${dot}</h1>
        <p class="role">${esc(c.role)}</p>
        <p class="blurb">${esc(c.intro)}</p>
        <div class="actions">
          <a class="btn primary" href="Projects.html">${icon("grid")}View projects</a>
          ${linkedin}
        </div>
      </div>
      <div class="stage">
        <div class="disc" aria-hidden="true"></div>
        <div class="dots" aria-hidden="true"></div>
        <svg class="sketch code" viewBox="0 0 99 69" aria-hidden="true"><path d="M26 11 5 32l20 19m36-46L38 63m36-48 20 19-22 18"/></svg>
        <svg class="sketch braces" viewBox="0 0 75 63" aria-hidden="true"><path d="M24 4C5 2 24 28 4 31c20 3 1 29 20 28M51 4c19-2 0 24 20 27-20 3-1 29-20 28"/></svg>
        <img src="${esc(c.portrait)}" width="1254" height="1254" fetchpriority="high" alt="${esc(c.name)} speaking into a microphone">
      </div>
    </div>
    </section>`;
  const bio = `<div class="wrap bio section">
      <section id="skills">${h2("Skills")}${tags(c.skills.flatMap(s=>s.tools.slice(0,2)))}<a class="text-link" href="Skills.html">Explore all skills</a></section>
      <section id="about">${h2("About me")}<p>${esc(c.about[0])}</p><p>${esc(c.about[2])}</p><div class="actions"><a href="about.html" class="text-link">About me</a><a href="resume.html" class="text-link">View résumé</a></div></section>
    </div>`;
  page("index.html","Home",c.focus+" in "+c.city+". "+c.intro,[hero,gallery(true),bio,contactBlock].join("\n    "));
  page("Projects.html","Projects","Explore ZiGo, Zoho Notes, Hot Potato and two front-end practice builds by "+c.name+".",gallery(false)+contactBlock);
  const skills = c.skills.map(s=>`<div class="skill-row"><div><h2>${esc(s.title)}</h2><p>${esc(s.description)}</p></div>${tags(s.tools)}</div>`).join("\n        ");
  page("Skills.html","Skills","Backend, databases, frontend, Flutter, infrastructure and problem solving.",`<section class="wrap section" id="skills">
      ${title("Technical skills","The tools I use to build, test and run web and mobile apps.")}
      <div class="skill-list">${skills}</div>
      <div class="practice split"><div><h2>Data structures &amp; algorithms</h2><p>250+ problems solved through daily practice on LeetCode.</p></div>${external(c.social.LeetCode,"LeetCode · fayas_ktr","btn dark")}</div>
    </section>${contactBlock}`);
  const facts = rows => `<dl class="facts">${rows.map(([k,v])=>`<div><dt>${esc(k)}</dt><dd>${v}</dd></div>`).join("")}</dl>`;
  page("about.html","About",c.about[0],`<section class="wrap section about" id="about">
      <div><img class="about-img" src="${esc(c.aboutPhoto)}" alt="Portrait of ${esc(c.name)}">
        ${facts([["Based in",esc(c.city)],["Degree","B.A. English"],["Email",email],["Phone",tel],["LeetCode","250+ problems solved"]])}
      </div>
      <div>${title("About me")}<h2 class="sub">${esc(c.focus)}</h2>
        ${c.about.map(t=>`<p>${esc(t)}</p>`).join("\n        ")}
        <p>My backend work covers REST API design, JWT and OAuth authentication, payment gateways and MVC architecture.</p>
        <div class="actions"><a class="btn dark" href="resume.html">View résumé</a>${linkedin}</div>
      </div>
    </section>${contactBlock}`);
  const education = c.education.map(e=>`<div class="entry"><span>${esc(e.period)}</span><h3>${esc(e.degree)}</h3><p>${esc(e.place)}</p>${e.detail?`<p>${esc(e.detail)}</p>`:""}</div>`).join("\n");
  const history = c.projects.map(p=>`<div class="entry"><span>${esc(p.date)}</span><h3>${esc(p.title)} · ${esc(p.subtitle)}</h3><p>${esc(p.summary)}</p><p>${p.tools.map(esc).join(" · ")}</p>${projectLinks(p)}</div>`).join("\n");
  page("resume.html","Résumé",c.name+" — education, projects and technical experience.",`<section class="wrap section resume" id="resume">
      <div class="split">${title("Résumé")}${download}</div>
      <div class="summary"><h2>${esc(c.name)}</h2><p>${esc(c.focus)}. I build web apps with Node.js, Express, MongoDB and React. My work includes REST APIs, JWT and OAuth authentication, payment integrations and MVC architecture.</p>
      <div class="social"><span>${esc(c.city)}</span>${tel}${email}</div></div>
      <div class="resume-cols">
        <div>${h2("Education")}${education}
        ${h2("Additional information")}<div class="entry"><h3>Competitive programming</h3><p>${external(c.social.LeetCode,"LeetCode · fayas_ktr")} · 250+ problems solved with daily practice.</p></div>
        <div class="entry"><h3>Spoken languages</h3><p>${c.languages.map(esc).join(", ")}</p></div></div>
        <div>${h2("Projects")}${history}</div>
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
    <text x="27" y="46" font-size="24" font-weight="bold" fill="#faf9ff">Zoho Notes</text>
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
  return {zigo, notes, potato, amazon, classmate};
}

function resumePDF(c) {
  // Minimal, selectable one-page résumé, using the PDF standard Helvetica faces.
  const text = s => s.normalize("NFKD").replace(/[\u0300-\u036f]/g,"").replace(/[–—]/g,"-").replace(/[’]/g,"'").replace(/[^\x20-\x7e]/g,"").replace(/[()\\]/g,"\\$&");
  const ops = [];
  const links = [];
  const ink = ".09 .11 .12", muted = ".23 .26 .27", accent = ".66 .21 .06";
  function line(s,y,size=10.5,bold=false,x=42,color=ink) {
    ops.push(`BT ${color} rg /F${bold?2:1} ${size} Tf ${x} ${y} Td (${text(s)}) Tj ET`);
  }
  function link(label,url,x,y,width) {
    line(label,y,10,true,x,accent);
    links.push(`<< /Type /Annot /Subtype /Link /Rect [${x} ${y-3} ${x+width} ${y+11}] /Border [0 0 0] /A << /S /URI /URI (${text(url)}) >> >>`);
  }
  function heading(s,y) {
    line(s,y,11,true,42,accent);
    ops.push(`.82 .83 .81 RG .7 w 42 ${y-7} m 553 ${y-7} l S`);
  }
  line(c.name,780,26,true);
  line("Backend-focused MERN Stack Developer",756,14,true);
  line([c.city,c.phone,c.email].join("   |   "),735,10.5,false,42,muted);
  link("LinkedIn",c.social.LinkedIn,42,716,47);
  link("GitHub",c.social.GitHub,103,716,40);
  link("LeetCode",c.social.LeetCode,157,716,50);
  heading("PROFILE",685);
  line("Full-stack developer focused on backend systems, REST APIs, payment integrations and responsive",660);
  line("web applications. Built e-commerce, coding practice and student engagement tools with JavaScript.",645);
  heading("TECHNICAL SKILLS",614);
  [
    ["Backend","Node.js, Express, MVC, REST APIs, JWT, OAuth, Socket.io, Sharp"],
    ["Data","MongoDB, Mongoose, aggregation pipelines, indexing, PostgreSQL"],
    ["Web and mobile","JavaScript, React, HTML, CSS, EJS, Bootstrap, Tailwind CSS, Flutter, Dart"],
    ["Tools","Git, GitHub, AWS, Docker, Linux, Firebase, Cloudinary, Postman, Figma, Jira"]
  ].forEach(([key,value],i)=>{
    line(key,587-i*17,10.5,true);
    line(value,587-i*17,10.5,false,141);
  });
  heading("PROJECTS",504);
  const entries = [
    ["ZiGo - Gadget e-commerce platform", "Integrated Google OAuth, Razorpay payments, wallet refunds and admin reports with Node.js and MongoDB.", "Built the product image pipeline with Cropper.js, Sharp and Cloudinary, and generated invoices with EJS."],
    ["Zoho Notes - JavaScript compiler and notes", "Built a live JavaScript runner and notes workspace for testing snippets and practising algorithms.", "Combined code execution and structured notes in a single browser interface using Node.js and Express."],
    ["Hot Potato - Student engagement platform", "Developed dashboards for students, coordinators and admins to track English-speaking practice by batch.", "Automated email summaries with Nodemailer and built a live leaderboard with Chart.js."],
    ["Amazon and Classmate - Frontend UI practice", "Recreated shopping and stationery interfaces using responsive grids, navigation and product catalogues.", "Built with HTML, CSS and JavaScript."]
  ];
  entries.forEach(([title,a,b],i)=>{
    const y=477-i*62;
    const project=c.projects[i];
    line(title,y,11.5,true);
    line(project.date,y,10,false,503,muted);
    line(a,y-17,10.3);
    line(b,y-31,10.3);
    link(i===3?"Amazon":"Live demo",project.demo,42,y-45,53);
    if (!i) link("Source code",project.source,107,y-45,64);
    if (i===3) link("Classmate",c.projects[4].demo,107,y-45,58);
  });
  heading("EDUCATION",222);
  c.education.forEach((item,i)=>{
    line(item.degree,195-i*36,11,true);
    line(item.period,195-i*36,10,false,474,muted);
    line(item.place+(i===0?"  |  "+item.detail:""),181-i*36,10.4,false,42,muted);
  });
  heading("ADDITIONAL INFORMATION",82);
  line("Languages: "+c.languages.join(", ")+"     |     LeetCode: 250+ problems solved through daily practice",56);
  const stream=ops.join("\n")+"\n";
  const objects=[
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Count 1 /Kids [3 0 R] >>",
    `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R /Annots [${links.map((_,i)=>`${7+i} 0 R`).join(" ")}] >>`,
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>",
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
  return result+`trailer\n<< /Size ${objects.length+1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
}

for (const [file, markup] of Object.entries(render(data))) {
  writeFileSync(new URL(file,root),markup);
}
mkdirSync(new URL("assets/img/work/",root),{recursive:true});
for (const [name,svg] of Object.entries(art())) {
  writeFileSync(new URL("assets/img/work/"+name+".svg",root),svg);
}
writeFileSync(new URL("assets/resume.pdf",root),resumePDF(data));
