import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import sharp from 'sharp';
const root = new URL('../',import.meta.url), c=JSON.parse(await readFile(new URL('config.json',import.meta.url)));
let data; try {data=JSON.parse(await readFile(new URL('data/github.json',import.meta.url)));} catch {}
const out=new URL('cards/',import.meta.url); await mkdir(out,{recursive:true});
// Sample the professional headshot as square cells, retaining the blazer and tie.
const portraitSize=64;
const portraitSource=await readFile(new URL('../assets/professional-portrait.png',import.meta.url));
const rgb=await sharp(portraitSource).resize(portraitSize,portraitSize,{fit:'contain',background:'#dddddd'}).removeAlpha().raw().toBuffer();
// Remove only edge-connected neutral studio background, preserving facial highlights.
const background=new Set(),queue=[];
const visit=i=>{if(i<0||i>=portraitSize*portraitSize||background.has(i))return;const colors=[rgb[i*3],rgb[i*3+1],rgb[i*3+2]];if(Math.max(...colors)-Math.min(...colors)>18||Math.min(...colors)<140)return;background.add(i);queue.push(i);};
for(let i=0;i<portraitSize;i++){visit(i);visit((portraitSize-1)*portraitSize+i);visit(i*portraitSize);visit(i*portraitSize+portraitSize-1);}
for(let k=0;k<queue.length;k++){const i=queue[k],x=i%portraitSize;if(x>0)visit(i-1);if(x<portraitSize-1)visit(i+1);visit(i-portraitSize);visit(i+portraitSize);}
const portrait=await sharp(rgb,{raw:{width:portraitSize,height:portraitSize,channels:3}}).grayscale().normalise({lower:2,upper:98}).raw().toBuffer();
const glyphs={V:['10001','10001','10001','10001','10001','01010','00100'],I:['11111','00100','00100','00100','00100','00100','11111'],S:['01111','10000','10000','01110','00001','00001','11110'],H:['10001','10001','10001','11111','10001','10001','10001'],E:['11111','10000','10000','11110','10000','10000','11111'],G:['01111','10000','10000','10111','10001','10001','01110'],U:['10001','10001','10001','10001','10001','10001','01110'],P:['11110','10001','10001','11110','10000','10000','10000'],T:['11111','00100','00100','00100','00100','00100','00100'],A:['01110','10001','10001','11111','10001','10001','10001']};
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
const names=[];
function card(name,w,h,draw){ names.push(name); for(const theme of ['dark','light']){const dark=theme==='dark',p={bg:dark?'#140a0b':'#fbf3ec',fg:dark?'#fbf3ec':'#1e0b0c',muted:dark?'#ba9f9b':'#765650',line:dark?'#49262b':'#ead3cc',empty:dark?'#2c1519':'#f1e2dd',accent:dark?'#ff5a5e':'#b51620'};
 const text=(x,y,t,size=20,color=p.fg)=>`<text x="${x}" y="${y}" fill="${color}" font-size="${size}">${esc(t)}</text>`;
 const sq=(x,y,size,active,i=0)=>`<rect class="pixel" style="animation-delay:${(i%40)*.018}s" x="${x}" y="${y}" width="${size}" height="${size}" rx="2" fill="${active?p.accent:p.empty}"/>`;
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(name)}"><style>text{font-family:ui-monospace,Consolas,monospace}.pixel{animation:build 12s infinite;transform-box:fill-box;transform-origin:center}@keyframes build{0%,4%{opacity:.2;transform:scale(.3)}12%,92%{opacity:1;transform:scale(1)}100%{opacity:.2;transform:scale(.3)}}@media(prefers-reduced-motion:reduce){.pixel{animation:none}}</style><rect x="1" y="1" width="${w-2}" height="${h-2}" rx="18" fill="${p.bg}" stroke="${p.line}"/>${draw({p,text,sq})}</svg>`;
 awaitWrite.push(writeFile(new URL(`${name}-${theme}.svg`,out),svg));}}
const awaitWrite=[];
card('header',1280,340,({p,text,sq})=>{
 const dark=p.bg==='#140a0b', shades=dark?['#24100f','#41151a','#621b24','#82242e','#a3323d','#bf4851','#d96369','#ed8285','#f7a3a2','#ffc2ba','#ffdbce','#fff0e4']:['#f1e2dd','#ead4cd','#dfbeb6','#d2a59d','#c28a83','#ad6e69','#965552','#803e40','#692e34','#54232c','#401a25','#2b111b'].reverse();
 const pitch=280/portraitSize;
 let s='';for(let y=0;y<portraitSize;y++)for(let x=0;x<portraitSize;x++){const index=y*portraitSize+x,level=Math.min(shades.length-1,Math.floor((.16+.84*portrait[index]/256)*shades.length));s+=`<rect class="pixel" style="animation-delay:${((x+y)/(portraitSize*2)).toFixed(3)}s" x="${(28+x*pitch).toFixed(2)}" y="${(28+y*pitch).toFixed(2)}" width="${(pitch-.55).toFixed(2)}" height="${(pitch-.55).toFixed(2)}" rx=".55" fill="${background.has(index)?p.empty:shades[level]}"/>`;}
 let cursor=0;for(const char of c.name.toUpperCase()){if(char===' '){cursor+=4;continue;}const rows=glyphs[char];if(!rows)throw new Error(`Missing square glyph: ${char}`);rows.forEach((row,y)=>[...row].forEach((bit,x)=>{s+=sq(350+(cursor+x)*11,49+y*11,8,bit==='1',cursor+x);}));cursor+=6;}
 for(let x=0;x<73;x++)s+=sq(350+x*11,157,5,x%7===0,x);
 return s+text(350,201,c.role,19,p.muted)+text(350,245,'Building useful software. Learning through projects.',21)+text(350,286,'[ code ]  [ build ]  [ learn ]  [ repeat ]',18,p.accent);
});
card('about',1280,236,({p,text,sq})=>text(35,42,'git log --graph  /  about',22,p.accent)+c.about.map((s,i)=>sq(36,75+i*48,10,true,i)+text(67,86+i*48,`${createHash('sha1').update(s).digest('hex').slice(0,7)} ${i===0?'(HEAD → main) ':''}${s}`,21)).join(''));
card('stack',1280,240,({p,text,sq})=>text(35,40,'toolkit / selected technologies',22,p.accent)+c.stack.map((s,i)=>{const x=30+(i%8)*156,y=68+Math.floor(i/8)*78;return sq(x,y,10,true,i)+text(x,y+39,s,17);}).join(''));
card('projects',1280,80,({text,p})=>text(35,49,'selected projects / explore the code',24,p.accent));
c.projects.forEach((project,i)=>card(`project-${i}`,630,226,({text,p,sq})=>sq(30,30,12,true,i)+text(55,43,project.name,27)+text(30,94,project.description,18)+text(30,124,project.detail,18)+text(30,183,project.tags,16,p.accent)));
c.links.forEach(([label],i)=>card(`link-${i}`,300,68,({text,sq})=>sq(22,27,10,true,i)+text(48,43,label,22)));
if(data){const co=data.contributionsCollection, cal=co.contributionCalendar;
const languages={};for(const repo of data.repositories.nodes)for(const edge of repo.languages.edges)languages[edge.node.name]=(languages[edge.node.name]||0)+edge.size;
const top=Object.entries(languages).sort((a,b)=>b[1]-a[1]).slice(0,5),total=Object.values(languages).reduce((a,b)=>a+b,0);
card('languages',630,300,({text,p,sq})=>text(30,40,'languages / public original repos',21,p.accent)+top.map(([name,size],i)=>text(30,85+i*40,`${name.padEnd(14)} ${(100*size/total).toFixed(1)}%`,19)+Array.from({length:Math.max(1,Math.round(15*size/total))},(_,x)=>sq(380+x*13,70+i*40,9,true,x+i)).join('')).join(''));
const metrics=[['Commits',co.totalCommitContributions],['PRs',co.totalPullRequestContributions],['Issues',co.totalIssueContributions],['Stars',data.repositories.nodes.reduce((n,r)=>n+r.stargazerCount,0)],['Repos',data.repositories.totalCount]];
card('stats',630,300,({text,p,sq})=>text(30,40,'activity / last year · stars now',21,p.accent)+metrics.map(([label,value],i)=>{const blocks=value?Math.max(1,Math.round(Math.log10(value+1)*5)):0;return Array.from({length:blocks},(_,j)=>sq(40+i*117,220-j*11,9,true,j+i)).join('')+text(34+i*117,250,label,16)+text(34+i*117,278,value,19);}).join(''));
card('activity',1280,290,({text,p,sq})=>{let s=text(35,40,`public activity / ${cal.totalContributions} contributions in the last year`,22,p.accent);cal.weeks.forEach((week,x)=>week.contributionDays.forEach((d,y)=>s+=sq(35+x*22,70+y*22,16,d.contributionCount>0,x*7+y)));return s+text(35,260,`Commits ${co.totalCommitContributions} · PRs ${co.totalPullRequestContributions} · Issues ${co.totalIssueContributions} · Public original repos ${data.repositories.totalCount}`,18,p.muted);});
}
card('footer',1280,88,({text,p,sq})=>text(35,52,'git push origin main',22,p.accent)+Array.from({length:16},(_,i)=>sq(490+i*17,33,11,true,i)).join('')+text(830,52,'Everything up-to-date',20,p.muted));
await Promise.all(awaitWrite);
const pic=(n,width='100%',alt=n)=>`<picture><source media="(prefers-color-scheme: dark)" srcset="profile/cards/${n}-dark.svg"><img src="profile/cards/${n}-light.svg" width="${width}" alt="${esc(alt)}"></picture>`;
let md=`<!-- Generated by profile/render.mjs. Edit profile/config.json. -->\n\n${pic('header','100%',`${c.name} — ${c.role}`)}\n\n${pic('about')}\n\n${pic('stack')}\n\n`;
md+='<details>\n<summary>Full toolkit & supporting libraries</summary>\n\n'+await readFile(new URL('toolkit.md',import.meta.url),'utf8')+'\n</details>\n\n';
if(data)md+=pic('stats','49%','Last-year commits, PRs and issues; current public repository stars and count')+'\n'+pic('languages','49%','Language byte shares across public non-fork repositories')+'\n\n'+pic('activity','100%','GitHub contribution calendar and public activity totals')+'\n\n';
md+=pic('projects')+'\n\n';
c.projects.forEach((p,i)=>{md+=`<a href="${p.url}">${pic(`project-${i}`,'49%',`${p.name}: ${p.description} ${p.detail}`)}</a>${i%2?'\n\n':'\n'}`;});
md+='\n'+c.projects.filter(p=>p.live).map(p=>`[${p.name} live ↗](${p.live})`).join(' · ')+'\n\n';
md+=c.links.map(([label,url],i)=>`<a href="${url}">${pic(`link-${i}`,'24%',label)}</a>`).join('\n')+'\n\n'+pic('footer')+'\n';
await writeFile(new URL('README.md',root),md);
await writeFile(new URL('preview.html',import.meta.url),`<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Profile cards preview</title><style>body{margin:0;font-family:monospace}.theme{padding:24px}.dark{background:#0d1117}.light{background:#fff}main{max-width:1012px;margin:auto}img{max-width:100%;margin:6px 0}</style>${['dark','light'].map(t=>`<section class="theme ${t}"><main>${names.map(n=>`<img src="cards/${n}-${t}.svg" alt="${n}" width="${n.startsWith('project-')?'49%':n.startsWith('link-')?'24%':'100%'}">`).join('')}</main></section>`).join('')}`);
