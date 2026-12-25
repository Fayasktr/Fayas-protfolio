// Rebuild the same one-page PDF and SVG covers from the portfolio data.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";

const root = new URL("../", import.meta.url);
const data = JSON.parse(readFileSync(new URL("content.json",root),"utf8"));

const display=url=>url.replace(/^https:\/\/(www\.)?/,"");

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
mkdirSync(new URL("assets/img/work/",root),{recursive:true});
for (const [name,svg] of Object.entries(art())) {
  writeFileSync(new URL("assets/img/work/"+name+".svg",root),svg);
}
writeFileSync(new URL("assets/resume.pdf",root),pdf);
