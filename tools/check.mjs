import {readFileSync, readdirSync} from "node:fs";
import {join} from "node:path";

function verify(files, existing) {
  const assert = (v,msg) => { if(!v) throw new Error(msg); };
  const pages = ["index.html","about.html","resume.html","contact.html","Projects.html","Skills.html","portfolio-detailss.html","starter-page.html"];
  const attrs = (html,key) => Array.from(html.matchAll(new RegExp('\\b'+key+'="([^"]+)"','g')),m=>m[1]);
  const c = JSON.parse(files["content.json"]);
  const social = Object.values(c.social).map(url=>url.replace(/&/g,"&amp;"));
  let checked = 0;
  for (const path of pages) {
    const html=files[path]?.replaceAll('<!-- -->','').replaceAll('&#x27;', "'");
    files[path]=html;
    assert(html, "Missing page "+path);
    assert(/portfolio\.css\?v=[0-9a-f]{8}/.test(html) && /assets\/portfolio-[\w-]+\.js/.test(html),"Missing asset version on "+path);
    const ids = attrs(html,"id");
    assert(new Set(ids).size===ids.length, "Duplicate IDs on "+path);
    assert((html.match(/<h1[ >]/g)||[]).length===1,"H1 "+path);
    const links = path === 'index.html' ? ['#hero','#projects','#skills','#about','#resume','#contact'] : pages.slice(0,6);
    for(const url of [...links,...social]) assert(attrs(html,"href").includes(url), path + " missing "+url);
    for (const url of attrs(html,"src").concat(attrs(html,"href"))) {
      if (/^(https:|tel:|mailto:)/.test(url)) continue;
      if (url.startsWith("#")) assert(ids.includes(url.slice(1)),path+" missing anchor "+url);
      else assert(existing.has(decodeURIComponent(url.split("?")[0])),"Missing asset "+url);
      checked++;
    }
    for (const ref of ["for","aria-controls","aria-describedby"]) {
      for (const id of attrs(html,ref)) assert(ids.includes(id),path+" missing "+id);
    }
    for (const img of html.match(/<img [^>]+>/g)||[]) assert(img.includes("alt="),"Missing image alt");
    const stack=[];
    for(const [,close,t] of html.matchAll(/<(\/?)([a-z0-9]+)(?:\s[^>]*?)?(\/?)>/gi)){
      if (["meta","img","input","link","br","path","rect","hr","circle"].includes(t)) continue;
      if(close) assert(stack.pop()===t,"Tag mismatch on "+path+": "+t);
      else stack.push(t);
    }
    assert(!stack.length,"Unclosed tag in "+path);
  }
  for(const p of c.projects) {
    for (const page of p.featured ? ["Projects.html","resume.html","index.html"] : ["Projects.html","index.html"]) {
      assert(files[page].includes(p.title),page+" missing "+p.title);
      if (p.teamStack) {
        const html=files[page];
        const escape=s=>s.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
        const overview=html.indexOf("<p>"+escape(p.summary)+"</p>");
        const heading=html.indexOf(">My contributions</strong>",overview);
        const list=html.indexOf('<ul class="features">',heading);
        assert(overview>=0 && heading>overview && list>heading,page+" missing team overview or contributions for "+p.id);
        const bullets=html.slice(list,html.indexOf("</ul>",list));
        for(const item of p.features) assert(bullets.includes("<li>"+escape(item)+"</li>"),page+" missing contribution for "+p.id);
        if (page!=="resume.html") {
          const card=html.slice(html.lastIndexOf("<article ",overview),html.indexOf("</article>",overview));
          assert(card.includes(escape(p.role)),page+" missing role for "+p.id);
          for(const [name,value] of p.teamStack) assert(card.includes("<dt>"+escape(name)+"</dt><dd>"+escape(value)+"</dd>"),page+" missing "+name+" for "+p.id);
        }
      }
      for(const url of [p.demo,p.source].filter(Boolean)) assert(files[page].includes(url),page+" missing "+p.id);
    }
  }
  assert(files["index.html"].includes('<p class="hello">Hi, I’m</p>'),"Check the homepage greeting");
  assert(files["index.html"].includes('href="#projects"') && files["index.html"].includes('class="replay"'),"Missing work jump or replay button");
  const contact=files["contact.html"];
  assert(contact.includes('id="contact-form"') && contact.includes("<iframe"),"Contact form and map");
  for (const id of ["name","subject","message","email"]) assert(contact.includes(`id="${id}-error"`),"Field "+id);
  const pdf=files["assets/resume.pdf"];
  const start=+pdf.match(/startxref\n(\d+)/)[1];
  assert(pdf.slice(start,start+4)==="xref","Bad PDF cross-reference");
  const table=pdf.slice(start).split("\n");
  for (let i=1;i<Number(table[1].split(" ")[1]);i++) {
    assert(pdf.slice(+table[i+2].slice(0,10)).startsWith(i+" 0 obj"),"PDF offset "+i);
  }
  assert(pdf.match(/stream\n([\s\S]*?)endstream/)[1].length===Number(pdf.match(/\/Length (\d+)/)[1]),"PDF content length");
  assert(pdf.includes("/Count 1 "), "Expected a single-page résumé");
  const projectLinks=c.projects.filter(p=>p.featured)
    .flatMap(p=>[p.demo,p.resumeSource && p.source]).filter(Boolean);
  for (const url of [c.portfolio,c.social.LinkedIn,c.social.GitHub,...projectLinks]) {
    assert(pdf.includes("/URI ("+url+")"),"Missing link in PDF: "+url);
    assert(attrs(files["resume.html"],"href").includes(url.replace(/&/g,"&amp;")),"Missing link on résumé: "+url);
  }
  assert(/href="assets\/resume\.pdf\?v=[0-9a-f]{8}" download=/.test(files["resume.html"]),"Missing versioned résumé download");
  const normalize=s=>s.replace(/\s+/g," ").trim();
  const pdfText=normalize(Array.from(pdf.matchAll(/ Td \((.*)\) Tj ET/g),m=>m[1]
    .replace(/\\225/g,"•").replace(/\\222/g,"’").replace(/\\226/g,"–").replace(/\\([()\\])/g,"$1")).join(" "));
  const expected=[c.name,c.role,c.email,c.phone,c.summary,c.training.program,c.training.period,
    ...c.training.highlights,...c.skills.flatMap(s=>s.tools),...c.languages,
    ...c.projects.filter(p=>p.featured).flatMap(p=>[p.title,...p.features]),
    ...c.education.flatMap(e=>[e.degree,e.place,e.period])];
  for (const s of expected) {
    assert(pdfText.includes(normalize(s)), "PDF missing "+s);
    assert(files["resume.html"].includes(s.replace(/&/g,"&amp;")),"Online résumé missing "+s);
  }
  const sitemap = readFileSync('dist/sitemap.xml','utf8');
  const root = 'https://www.fayaskp.com/';
  assert(readFileSync('dist/robots.txt','utf8').includes('Sitemap: '+root+'sitemap.xml'), 'Missing sitemap directive');
  for (const file of pages) {
    const html = files[file];
    const url = file === 'index.html' ? root : root + file;
    assert(html.includes('<link rel="canonical" href="'+url+'"'), file+' canonical');
    const listed = sitemap.includes('<loc>'+url+'</loc>');
    assert(listed === pages.slice(0,6).includes(file), file+' sitemap inclusion');
    assert(listed !== html.includes('content="noindex,follow"'), file+' indexing directive');
  }
  for (const file of ['index.html','about.html']) {
    const html = readFileSync(join('dist',file),'utf8');
    const json = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
    assert(json, file+' missing structured data');
    const graph = JSON.parse(json[1])['@graph'];
    const person = graph.find(item => item['@type'] === 'Person');
    assert(person?.name === c.name && Object.values(c.social).every(link => person.sameAs.includes(link.split('?')[0])), file+' profile identity');
    const handle = new URL(c.social.Instagram).pathname.split('/')[1];
    assert(person.alternateName.includes(c.name.split(' ')[0]) && person.alternateName.includes(handle), file+' missing name or handle');
    assert(html.includes('@'+handle) && person.sameAs.includes(c.social.Instagram), file+' Instagram identity');
    for (const url of person.image) {
      const image = graph.find(item => item['@type'] === 'ImageObject' && item.contentUrl === url);
      assert(image?.about['@id'] === person['@id'] && image.name.includes(c.name), file+' missing named photo');
    }
    if (file === 'about.html') assert(graph.some(item => item['@type'] === 'ProfilePage' && item.mainEntity['@id'] === person['@id']), 'About profile');
    else for (const image of [c.aboutPhoto,c.portrait]) {
      assert(person.image.includes(root+image) && sitemap.includes('<image:loc>'+root+image+'</image:loc>'), 'Missing portrait '+image);
    }
  }
  const style=files["assets/css/portfolio.css"];
  assert(style.includes("prefers-reduced-motion") && style.includes("focus-visible"),"Reduced motion or focus state missing");
  assert(style.split("{").length===style.split("}").length,"CSS braces");
  return `${pages.length} pages, ${checked} internal links and assets, ${c.projects.length} projects and PDF structure verified.`;
}

const names = new Set(readdirSync('dist', {recursive:true}).map(p => p.replaceAll('\\','/')))
const files = { 'content.json': readFileSync('content.json','utf8') }
for (const path of names) {
  if (/\.(html|css|pdf)$/.test(path)) files[path]=readFileSync(join('dist', path),'utf8')
}
for (const asset of ['assets/css/portfolio.css','assets/resume.pdf']) {
  if (!readFileSync(asset).equals(readFileSync(join('dist', asset)))) throw Error('Modified asset ' + asset)
}
console.log(verify(files,names))
