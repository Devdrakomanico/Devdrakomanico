import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
const html=readFileSync(new URL("../index.html",import.meta.url),"utf8");
const js=readFileSync(new URL("../assets/sanctuary-29.js",import.meta.url),"utf8");
const css=readFileSync(new URL("../assets/sanctuary-29.css",import.meta.url),"utf8");
class Element {
  constructor(){this.dataset={};this.attrs={};this.children=[];this.listeners={};this.classes=new Set();this.style={setProperty:(k,v)=>this.style[k]=v};this.classList={add:k=>this.classes.add(k),toggle:(k,on)=>on?this.classes.add(k):this.classes.delete(k)};this.textContent="";this.value="";this.disabled=false;this.hidden=false;this.focused=false;}
  setAttribute(k,v){this.attrs[k]=String(v)} getAttribute(k){return this.attrs[k]}
  addEventListener(k,fn){(this.listeners[k]??=[]).push(fn)}
  fire(k,extra={}){for(const fn of this.listeners[k]??[])fn({currentTarget:this,preventDefault(){},...extra})}
  click(){if(!this.disabled)this.fire("click")} replaceChildren(...a){this.children=a} append(...a){this.children.push(...a)}
  get firstElementChild(){return this.children[0]} querySelector(){return this.children[0]??null}
  focus(){this.focused=true} select(){this.selected=true} getBoundingClientRect(){return {height:80}}
}
const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(x=>x[1]);
const elements=Object.fromEntries(ids.map(id=>[id,new Element()]));
const $=id=>elements[id];
const arr=(key,values)=>values.map(v=>{const e=new Element();e.dataset[key]=v;return e});
const filters=arr("filter",["all","web","game"]),cards=arr("category",["web","game","game","game","web"]);
const commands=arr("command",["help","about","skills","projects","status","clear"]),arch=arr("arch",["client","api","service","data"]),topics=arr("dragonTopic",["skills","projects","labs","secret"]);
const root=new Element(),body=new Element(),head=new Element(),areas=[new Element(),new Element()];
root.lang="pt-BR";for(const id of ["sim-progress","dragon-meter"])$(id).append(new Element());
$("api-quantity").value="2";$("share-url").value="https://devdrakomanico.github.io/Devdrakomanico/";
const selectors={"[data-filter]":filters,"[data-category]":cards,"[data-command]":commands,"[data-arch]":arch,"[data-dragon-topic]":topics,".sigil,.guardian-portrait":areas};
const document=new Element();Object.assign(document,{documentElement:root,body,hidden:false,getElementById:$,querySelectorAll:s=>selectors[s]??[],querySelector:s=>s==="header"?head:null,createElement:()=>new Element()});
const window=new Element(),media=new Element();media.matches=false;
vm.runInNewContext(js,{document,window,navigator:{},matchMedia:()=>media});
let count=0;function check(name,condition){assert.ok(condition,name);count++;}
check("initial terminal",$("core-console").textContent.includes("help"));check("initial achievement",$("dragon-count").textContent==="0 / 5");check("initial count",$("filter-count").textContent==="5 projetos");
filters[1].click();check("web filter",cards.filter(x=>!x.hidden).length===2);check("forge seal",$("dragon-count").textContent==="1 / 5");
topics[0].click();check("guardian route",$("dragon-route").href==="#arsenal");check("guide seal",$("dragon-count").textContent==="2 / 5");
$("api-quantity").value="0";$("api-run").click();check("invalid API",$("api-result").textContent.startsWith("400"));check("invalid no seal",$("dragon-count").textContent==="2 / 5");
$("api-quantity").value="2";$("api-run").click();check("valid API",$("api-result").textContent.startsWith("200"));check("valid seal",$("dragon-count").textContent==="3 / 5");
for(let i=0;i<3;i++){$("sim-choices").children[i].click();check("quiz correct "+i,$("sim-feedback").textContent.startsWith("Correto"));check("quiz focus "+i,$("sim-next").focused);$("sim-next").click()}
check("quiz score",$("sim-feedback").textContent==="Resultado: 3/3");check("quiz seal",$("dragon-count").textContent==="4 / 5");
$("core-command").value="dragon";$("core-command").fire("keydown",{key:"Enter"});check("secret seal",$("dragon-count").textContent==="5 / 5");
$("language").click();check("language",root.lang==="en");check("count translation",$("filter-count").textContent==="2 projects");check("score preserved",$("sim-feedback").textContent==="Score: 3/3");check("seals preserved",$("dragon-count").textContent==="5 / 5");
arch[3].click();check("architecture",$("arch-output").textContent.startsWith("Data:"));$("dragon-cinema").click();check("cinema on",body.classes.has("cinematic"));$("dragon-cinema").click();check("cinema off",!body.classes.has("cinematic"));
$("motion-toggle").click();check("pause",!body.classes.has("motion-active"));$("motion-toggle").click();check("resume",body.classes.has("motion-active"));document.hidden=true;document.fire("visibilitychange");check("hidden tab pauses",!body.classes.has("motion-active"));
$("dragon-reset").click();check("reset seals",$("dragon-count").textContent==="0 / 5");$("sim-reset").click();check("reset quiz",$("sim-question").textContent.startsWith("1/3"));
$("core-command").value="constructor";$("core-run").click();check("reject unknown command",$("core-console").textContent.includes("Unknown command"));
check("unique IDs",new Set(ids).size===ids.length);check("anchors",[...html.matchAll(/href="#([^"]+)"/g)].every(m=>ids.includes(m[1])));
check("CSP",html.includes("connect-src 'none'"));check("no inline executable script",!/<script>/.test(html));check("no dynamic HTML or network",!/\binnerHTML\b|\beval\s*\(|\bfetch\s*\(|XMLHttpRequest|WebSocket/.test(js));check("mobile CSS",css.includes("@media(max-width:360px)"));check("reduced motion CSS",css.includes("prefers-reduced-motion:reduce"));
console.log(count+" checks passed in a simulated DOM. Real browser validation remains separate.");
