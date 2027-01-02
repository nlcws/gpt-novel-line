import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const renderer=readFileSync(new URL('./gateway.py',import.meta.url),'utf8');
assert(!renderer.includes('data-primary='));
assert(!renderer.includes('gateway.js'));
assert(renderer.includes('href="{e(fallback)}"'));
assert.equal(JSON.parse(readFileSync(new URL('./portable-hosts.json',import.meta.url),'utf8')).display_preference,'github-pages-only');
console.log('Gateway: direct GitHub Pages routing; no live origin probe PASS');
const shareScript=readFileSync(new URL('./gateway-share.js',import.meta.url),'utf8');
function element() {
  return {listeners:{},textContent:"",hidden:true,disabled:true,value:"",open:false,addEventListener(type,fn){this.listeners[type]=fn},focus(){this.focused=true},select(){this.selected=true}};
}
function setupShare(navigator) {
  const panel=element(),native=element(),intro=element(),link=element(),notice=element(),manual=element(),nav=element();
  panel.dataset={title:"GPT Novel Line｜総合玄関",url:"https://nlcws.github.io/gpt-novel-line/"};
  panel.querySelector=s=>({'[data-share="native"]':native,'[data-share="intro"]':intro,'[data-share="link"]':link}[s]);
  const document={getElementById:id=>({'gateway-share':panel,'share-notice':notice,'share-manual':manual}[id]),querySelector:()=>nav,addEventListener(){}};
  vm.runInNewContext(shareScript,{document,navigator});
  return {panel,native,intro,link,notice,manual,nav};
}
let copied=[],shared=[];
let s=setupShare({clipboard:{writeText:async t=>copied.push(t)},share:async x=>shared.push(x)});
assert.equal(s.native.disabled,false);
await s.link.listeners.click();
await s.intro.listeners.click();
await s.native.listeners.click();
assert.deepEqual(copied,["https://nlcws.github.io/gpt-novel-line/","GPT Novel Line｜総合玄関\nhttps://nlcws.github.io/gpt-novel-line/"]);
assert.equal(shared[0].url,"https://nlcws.github.io/gpt-novel-line/");
s=setupShare({});
assert.equal(s.native.disabled,true);
await s.intro.listeners.click();
assert.equal(s.manual.hidden,false);
assert.equal(s.manual.selected,true);
assert.equal(s.manual.value,"GPT Novel Line｜総合玄関\nhttps://nlcws.github.io/gpt-novel-line/");
console.log('Gateway share: canonical URL, copy, intro, native, manual fallback PASS');
