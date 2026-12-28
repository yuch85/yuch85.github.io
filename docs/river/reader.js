
(function(){
"use strict";
/* font size */
var sizes=["1.02rem","1.16rem","1.3rem","1.46rem"], cur=1;
try{var s=parseInt(localStorage.getItem("river-font"),10);if(s>=0&&s<sizes.length)cur=s;}catch(e){}
function applyFont(){document.documentElement.style.setProperty("--reader-size",sizes[cur]);
try{localStorage.setItem("river-font",String(cur));}catch(e){}}
applyFont();
var dec=document.getElementById("font-dec"),inc=document.getElementById("font-inc"),rst=document.getElementById("font-reset");
if(dec)dec.onclick=function(){if(cur>0){cur--;applyFont();}};
if(inc)inc.onclick=function(){if(cur<sizes.length-1){cur++;applyFont();}};
if(rst)rst.onclick=function(){cur=1;applyFont();};
/* remember last chapter + keyboard nav */
var body=document.body, n=parseInt(body.getAttribute("data-chapter")||"",10);
if(n){try{localStorage.setItem("river-last",JSON.stringify({n:n,t:body.getAttribute("data-title")||""}));}catch(e){}
document.addEventListener("keydown",function(ev){
if(ev.target&&(ev.target.tagName==="INPUT"||ev.target.tagName==="TEXTAREA"))return;
var prev=document.querySelector("[data-nav=prev]"),next=document.querySelector("[data-nav=next]");
if(ev.key==="ArrowLeft"&&prev)location.href=prev.href;
if(ev.key==="ArrowRight"&&next)location.href=next.href;});}
/* continue reading on landing */
var cont=document.getElementById("continue-btn");
if(cont){try{var last=JSON.parse(localStorage.getItem("river-last")||"null");
if(last&&last.n>1){cont.href="chapter-"+String(last.n).padStart(3,"0")+"/";
cont.textContent="Continue — Chapter "+last.n+(last.t?". "+last.t:"");cont.style.display="";}}catch(e){}}
/* highlight ?q= in chapter */
var q=new URLSearchParams(location.search).get("q");
if(q&&n){var art=document.querySelector("article"),needle=q.toLowerCase(),count=0,first=null;
if(art){var walker=document.createTreeWalker(art,NodeFilter.SHOW_TEXT),nodes=[];
while(walker.nextNode())nodes.push(walker.currentNode);
nodes.forEach(function(node){var hay=node.nodeValue.toLowerCase(),idx=hay.indexOf(needle);
if(idx<0)return;var frag=document.createDocumentFragment(),pos=0;
while(idx>=0){frag.appendChild(document.createTextNode(node.nodeValue.slice(pos,idx)));
var m=document.createElement("mark");m.textContent=node.nodeValue.slice(idx,idx+needle.length);
frag.appendChild(m);count++;if(!first)first=m;pos=idx+needle.length;idx=hay.indexOf(needle,pos);}
frag.appendChild(document.createTextNode(node.nodeValue.slice(pos)));
node.parentNode.replaceChild(frag,node);});
var banner=document.getElementById("match-banner");
if(banner){banner.style.display="block";
banner.innerHTML=count+" match"+(count===1?"":"es")+" for \u201C"+q.replace(/</g,"&lt;")+"\u201D in this chapter. "+
'<a href="./">Clear highlight</a>';}
if(first)first.scrollIntoView({block:"center"});}}
/* search (landing) — index lazy-loaded on first use */
var input=document.getElementById("search-input"),status=document.getElementById("search-status"),
results=document.getElementById("search-results"),form=document.getElementById("search-form");
if(!input)return;
var loading=false;
function ensureIndex(cb){if(window.RIVER_INDEX)return cb();
if(loading)return;loading=true;status.textContent="Loading search index\u2026";
var sc=document.createElement("script");sc.src="search-index.js";
sc.onload=function(){loading=false;cb();};
sc.onerror=function(){loading=false;status.textContent="Search index failed to load.";};
document.head.appendChild(sc);}
function escH(s){return s.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");}
function run(){var query=input.value.trim();results.innerHTML="";
if(query.length<2){status.textContent="Type at least two characters.";return;}
ensureIndex(function(){var needle=query.toLowerCase(),hits=[],total=0;
window.RIVER_INDEX.forEach(function(ch){var hay=(ch.t+"\n"+ch.text).toLowerCase(),idx=hay.indexOf(needle),c=0,first=-1;
while(idx>=0){c++;if(first<0)first=idx;idx=hay.indexOf(needle,idx+needle.length);}
if(c){total+=c;hits.push({ch:ch,c:c,first:first});}});
if(!hits.length){status.textContent="No matches for \u201C"+query+"\u201D.";return;}
status.textContent=total+" match"+(total===1?"":"es")+" in "+hits.length+" chapter"+(hits.length===1?"":"s")+
(hits.length>50?" — showing first 50.":"");
hits.slice(0,50).forEach(function(h){var text=h.ch.t+"\n"+h.ch.text;
var start=Math.max(0,h.first-90),end=Math.min(text.length,h.first+needle.length+110);
var snip=(start>0?"\u2026":"")+text.slice(start,end).replace(/\s+/g," ")+(end<text.length?"\u2026":"");
var li=document.createElement("li");
li.innerHTML='<span class="r-head"><a href="chapter-'+String(h.ch.n).padStart(3,"0")+'/?q='+
encodeURIComponent(query)+'">Chapter '+h.ch.n+". "+escH(h.ch.t)+'</a></span>'+
'<span class="r-count">'+h.c+" match"+(h.c===1?"":"es")+"</span>"+
'<p class="r-snip">'+escH(snip).replace(new RegExp("("+query.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+")","ig"),"<mark>$1</mark>")+"</p>";
results.appendChild(li);});});}
form.addEventListener("submit",function(ev){ev.preventDefault();run();});
input.addEventListener("focus",function(){ensureIndex(function(){if(!status.textContent)status.textContent="";});},{once:true});
var t;input.addEventListener("input",function(){clearTimeout(t);t=setTimeout(run,350);});
})();
