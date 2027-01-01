/* Only local, explicit clipboard operations; no generation or submissions. */
document.addEventListener('click',async e=>{
 const b=e.target.closest('button');if(!b||b.disabled)return;
 const t=b.textContent.trim();
 if(!/コピー|共有/.test(t))return;
 const container=b.closest('.site-share')||b.closest('.edu-copy-wrap')||b.parentElement;
 const a=container?.querySelector('a[href*="intent/tweet"]');
 let url=location.href, intro=document.title;
 try{
  if(a){const p=new URL(a.href);url=p.searchParams.get('url')||url;intro=p.searchParams.get('text')||intro;}
  if(/AIに渡す/.test(t)){
   const original=new URL(url);
   const match=original.hostname.match(/^([a-z0-9-]+)\.harmoniets\.chatgpt\.site$/);
   if(!match||!original.pathname.endsWith('.txt'))throw Error('教材の参照元を特定できません');
   const local='/gpt-novel-line/'+match[1]+original.pathname;
   const r=await fetch(local);if(!r.ok)throw Error('教材ファイルを取得できません');
   const text=await r.text();await navigator.clipboard.writeText(text);
  }else {
   const original=new URL(url,location.href);
   const match=original.hostname.match(/^([a-z0-9-]+)\.harmoniets\.chatgpt\.site$/);
   if(match){const suffix=original.pathname.endsWith('/')||/\.[^/]+$/.test(original.pathname)?'':'/';url=location.origin+'/gpt-novel-line/'+match[1]+original.pathname+suffix+original.search+original.hash;}
   if(/端末/.test(t)&&navigator.share){await navigator.share({title:intro,url});}
  else if(/紹介文/.test(t)){await navigator.clipboard.writeText(intro+'\n'+url);}
  else await navigator.clipboard.writeText(url);
  }
  const old=b.innerHTML;b.textContent='コピー済み';setTimeout(()=>{b.innerHTML=old;},1500);
 }catch(err){alert('操作できませんでした。資料索引から直接開いてください。\n'+err.message);}
});
