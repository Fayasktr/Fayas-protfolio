// Run with node tools/check.mjs. The mocks make no network requests.
import {readFileSync, readdirSync} from "node:fs";
import {dirname, join, relative, sep} from "node:path";
import {fileURLToPath} from "node:url";

function verify(files, existing) {
  const assert = (v,msg) => { if(!v) throw new Error(msg); };
  const pages = ["index.html","about.html","resume.html","contact.html","Projects.html","Skills.html","portfolio-detailss.html","starter-page.html"];
  const attrs = (html,key) => Array.from(html.matchAll(new RegExp('\\b'+key+'="([^"]+)"','g')),m=>m[1]);
  const c = JSON.parse(files["content.json"]);
  const needed = [...pages.slice(0,6),...Object.values(c.social).map(url=>url.replace(/&/g,"&amp;"))];
  let checked = 0;
  for (const path of pages) {
    const html=files[path];
    assert(html, "Missing page "+path);
    assert(/portfolio\.css\?v=[0-9a-f]{8}/.test(html) && /portfolio\.js\?v=[0-9a-f]{8}/.test(html),"Missing asset version on "+path);
    const ids = attrs(html,"id");
    assert(new Set(ids).size===ids.length, "Duplicate IDs on "+path);
    assert((html.match(/<h1[ >]/g)||[]).length===1,"H1 "+path);
    for(const url of needed) assert(attrs(html,"href").includes(url), path + " missing "+url);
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
    for (const page of p.featured ? ["Projects.html","resume.html","index.html"] : ["Projects.html"]) {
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
  const style=files["assets/css/portfolio.css"];
  assert(style.includes("prefers-reduced-motion") && style.includes("focus-visible"),"Reduced motion or focus state missing");
  assert(style.split("{").length===style.split("}").length,"CSS braces");
  return `${pages.length} pages, ${checked} internal links and assets, ${c.projects.length} projects and PDF structure verified.`;
}

async function testContact(script) {
  const assert=(value,msg)=>{if(!value)throw Error(msg)};
  let listener, sendCount=0,resetCount=0, focused, reject=false;
  const fields=["name","email","subject","message"].map(id=>({
    id,name:id,value:"",validity:{valid:true},addEventListener(){},
    focus(){focused=id},setAttribute(k,v){this[k]=v}
  }));
  const status={},button={disabled:true},errors={};
  const form={querySelector:()=>button,querySelectorAll:()=>fields,
    addEventListener:(type,fn)=>{if(type==="submit")listener=fn},reset:()=>resetCount++};
  const document={querySelector:id=>id==="#contact-form"?form:status,getElementById:id=>errors[id]??={}};
  const window={emailjs:{send:async(service,template,params,options)=>{
    sendCount++;
    assert(service&&template&&options.publicKey,"service parameters");
    assert(params.from_name==="Test User"&&params.from_email==="sample@example.org","email template mapping");
    if(reject)throw Error("Simulated service failure");
  }}};
  new Function("document","window",script)(document,window);
  const submit=()=>listener({preventDefault(){}});
  await submit();
  assert(focused==="name"&&sendCount===0,"blank form blocked");
  ["Test User","sample@example.org","Testing","Example message"].forEach((s,i)=>fields[i].value=s);
  fields[1].validity.valid=false;
  await submit();
  assert(focused==="email"&&sendCount===0,"invalid email blocked");
  fields[1].validity.valid=true;
  reject=true;
  await submit();
  assert(!button.disabled && resetCount===0 && status.className==="error","failure keeps input");
  reject=false;
  const pending=submit();
  assert(button.disabled&&fields.every(f=>f.readOnly),"in-flight state");
  await submit();
  await pending;
  assert(sendCount===2 && resetCount===1 && status.className==="success" && !button.disabled,"duplicate prevention and success");
  delete window.emailjs;
  await submit();
  assert(!button.disabled&&status.className==="error"&&resetCount===1,"offline failure");
  return "Contact validation, simulated success, duplicate prevention, failure and offline handling passed.";
}

async function testInteractions(script, projects, motion=false) {
  const assert=(v,s)=>{if(!v) throw Error(s)};
  const el=(obj={})=>({
    hidden:false,dataset:{},events:{},children:[],selectors:{},
    addEventListener(k,fn){this.events[k]=fn},
    setAttribute(k,v){this[k]=v},getAttribute(k){return this[k]},
    querySelector(k){return this.selectors[k]},
    classList:{toggle(){},add(){},remove(){}},
    getBoundingClientRect(){return {left:20,top:80,bottom:300,width:340,height:220}},
    animate(keyframes,options){
      this.lastAnimation={keyframes,options,cancel(){}};
      return this.lastAnimation;
    },
    cloneNode(){return el({hidden:this.hidden})},
    append(...nodes){this.children.push(...nodes)},replaceChildren(...nodes){this.children=nodes},
    focus(){this.focused=true},click(){return this.events.click?.({target:this})},...obj
  });
  const nav=el(),menu=el(),clipboard=el({dataset:{email:"sample@example.org"},nextElementSibling:el()});
  const gallery=el(),dialog=el({showModal(){this.open=true},close(){this.open=false;this.events.close()}});
  const kinds=projects.map(p=>p.type);
  const cards=kinds.map((kind,i)=>el({
    id:"project-"+i,dataset:{kind},selectors:{".expand":el(),".cover":el(),".case":el(),h3:el({textContent:"Project "+i})}
  }));
  const tabs=["All",...new Set(kinds)].map(filter=>el({dataset:{filter}}));
  const body=el();
  const items={"#menu":menu,"#navmenu":nav,"#header":el(),".filters":gallery,"#count":el(),"#detail":dialog,"#detail-body":body};
  const lists={".copy-email":[clipboard],".project":cards,"[data-filter]":tabs};
  const doc=el({selectors:items,querySelectorAll:k=>lists[k],createElement:()=>el()});
  const win=el({scrollY:0,innerHeight:820});
  let copied;
  const loc={hash:""};
  new Function("document","window","location","matchMedia","navigator",script)(
    doc,win,loc,()=>el({matches:motion}),{clipboard:{writeText:s=>{copied=s}}}
  );
  menu.click();
  assert(menu["aria-expanded"]==="true","Menu did not open");
  doc.events.keydown({key:"Escape"});
  assert(menu.focused&&menu["aria-expanded"]==="false","Escape focus return");
  tabs.forEach((t,i)=>{
    t.click();
    const count=i===0 ? kinds.length : kinds.filter(k=>k===t.dataset.filter).length;
    assert(cards.filter(c=>!c.hidden).length===count,"filter "+i);
    assert(t["aria-pressed"]==="true","active filter");
  });
  loc.hash="#project-0";
  win.events.hashchange();
  assert(dialog.open&&!cards[0].hidden,"deep link");
  dialog.close();
  for (const [index,card] of cards.entries()) {
    const trigger=card.querySelector(".expand");
    trigger.click();
    assert(dialog.open && !body.children[1].children[1].hidden,"Project details");
    assert(!!dialog.lastAnimation===motion,"Motion preference ignored on open");
    const action=["cancel","submit","click"][index%3];
    let stopped=false;
    dialog.events[action]({target:dialog,clientX:-5,clientY:-5,preventDefault(){stopped=true}});
    assert(stopped,"Expected controlled dismissal via "+action);
    if (motion) {
      assert(dialog.open && dialog.lastAnimation.onfinish,"Missing return animation");
      dialog.lastAnimation.onfinish();
    }
    assert(!dialog.open && trigger.focused,"Focus return");
  }
  await clipboard.click();
  assert(copied===clipboard.dataset.email,"copy address");
  return "Menu, filters, project dialogs, deep links, focus and clipboard passed with motion "+(motion?"on.":"off.");
}

// Simulate scroll entry separately from the gallery so non-project pages are covered too.
function testMotion(script) {
  const assert=(ok,msg)=>{ if(!ok) throw Error(msg); };
  function setup(allowed,supported=true) {
    const targets=[false,true,false].map(skip=>({
      matches:()=>skip, classes:new Set(),
      get classList(){ return {add:k=>this.classes.add(k),remove:k=>this.classes.delete(k)}; }
    }));
    const active=new Set();
    let enter,change;
    const media={matches:allowed,addEventListener(type,fn){change=fn}};
    const stub={addEventListener(){},classList:{toggle(){}}};
    const doc={
      addEventListener(){},
      querySelector:s=>["#menu","#navmenu","#header"].includes(s)?stub:null,
      querySelectorAll:s=>s===".copy-email"?[]:targets
    };
    const win={scrollY:0,addEventListener(){}};
    if (supported) win.IntersectionObserver=class {
      constructor(fn){ enter=fn; }
      observe(target){ active.add(target); }
      unobserve(target){ active.delete(target); }
      disconnect(){ active.clear(); }
    };
    new Function("document","window","matchMedia",script)(doc,win,q=>q.includes("prefers-reduced-motion")?media:stub);
    return {targets,active,enter,change};
  }
  function checkReplay(enabled) {
    const events=[],properties=new Map();
    const replay={addEventListener(k,f){this[k]=f}};
    const stage={
      addEventListener(k,f){this[k]=f},querySelector:()=>replay,
      getBoundingClientRect:()=>({left:0,top:0,width:300,height:300}),
      style:{setProperty(k,v){properties.set(k,v)}}
    };
    const hero={classList:{add:k=>events.push("+"+k),remove:k=>events.push("-"+k)}};
    const stub={addEventListener(){},classList:{toggle(){}}};
    const doc={addEventListener(){}, querySelectorAll:()=>[], querySelector:s=>
      ({".stage":stage,"#hero":hero,"#header":stub,"#navmenu":stub,"#menu":stub})[s]};
    const win={scrollY:0,addEventListener(){},requestAnimationFrame(fn){this.frame=fn;return 1}};
    new Function("document","window","matchMedia",script)(doc,win,()=>({matches:enabled,addEventListener(){}}));
    assert(replay.hidden===!enabled,"Intro control preference");
    stage.pointermove({clientX:270,clientY:30,pointerType:"touch"});
    assert(!win.frame,"Touch should not start pointer effects");
    stage.pointermove({clientX:270,clientY:30,pointerType:"mouse"});
    assert(!!win.frame===enabled,"Pointer motion preference");
    if (enabled) {
      replay.click();
      assert(events.join(",")==="+restarting,-restarting","Replay must restart and reset");
      win.frame();
      assert(parseFloat(properties.get("--x"))>0 && parseFloat(properties.get("--y"))<0,"Portrait depth direction");
      stage.pointerleave();
      assert(properties.get("--x")==="0px" && properties.get("--y")==="0px","Portrait should return to rest");
    }
  }
  checkReplay(true);
  checkReplay(false);
  assert(!setup(false).enter,"Reduced motion started an observer");
  assert(!setup(true,false).enter,"Unsupported observer fallback failed");
  const {targets,active,enter,change}=setup(true);
  assert(active.size===3 && targets.every(t=>!t.classes.size),"Content changed before entry");
  enter(targets.map((target,i)=>({target,isIntersecting:i<2})));
  assert(targets[0].classes.has("in-view"),"Section did not animate");
  assert(!targets[1].classes.size && !targets[2].classes.size,"Animated a focused or off-screen section");
  assert(active.size===1 && active.has(targets[2]),"Already visible sections still observed");
  change();
  assert(!active.size && targets.every(t=>!t.classes.size),"Preference change left motion enabled");
  return "Scroll entry, focus, reduced motion and observer fallback passed.";
}

const base = dirname(dirname(fileURLToPath(import.meta.url)));
const files = {};
const names = new Set();
function collect(dir) {
  for (const entry of readdirSync(dir,{withFileTypes:true})) {
    if (entry.name.startsWith(".") || entry.name === "node_modules") continue;
    const path = join(dir,entry.name);
    if (entry.isDirectory()) {
      collect(path);
      continue;
    }
    const key = relative(base,path).split(sep).join("/");
    names.add(key);
    if (/\.html$/.test(key) || ["content.json","assets/resume.pdf","assets/css/portfolio.css","assets/js/contact.js","assets/js/portfolio.js"].includes(key)) {
      files[key]=readFileSync(path,"utf8");
    }
  }
}
collect(base);
console.log(verify(files,names));
console.log(testMotion(files["assets/js/portfolio.js"]));
console.log(await testContact(files["assets/js/contact.js"]));
const projects = JSON.parse(files["content.json"]).projects;
console.log(await testInteractions(files["assets/js/portfolio.js"],projects,true));
console.log(await testInteractions(files["assets/js/portfolio.js"],projects.filter(p=>p.featured)));
