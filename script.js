'use strict';
function sendQuote(e){
 e.preventDefault();const f=document.getElementById('quote-form');const d=new FormData(f);
 function showStatus(text){
  let status=document.getElementById('quote-status');if(!status){status=document.createElement('p');status.id='quote-status';status.setAttribute('role','status');f.append(status);}
  status.textContent=text;
 }
 function openMail(){
   const lines=['Name: '+d.get('name'),'Company: '+(d.get('company')||''),'Email: '+d.get('email'),'WhatsApp: '+(d.get('whatsapp')||''),'Target market: '+d.get('market'),'Model of interest: '+d.get('model'),'','Message:',String(d.get('message')||'')];
   const address=document.querySelector('[data-cms="contact.email"]')?.href||'mailto:info@ropureoem.com';
   window.location.href=address+'?subject='+encodeURIComponent('Quote request — '+d.get('model')+' — '+d.get('market'))+'&body='+encodeURIComponent(lines.join('\n'));
  showStatus(document.documentElement.lang==='zh'?'您的邮件应用将打开并填好需求。请在邮件应用中点击发送。':'Your email app will open with your request. Press Send there to complete your request.');
 }
 fetch('https://website-admin.ropureoem.workers.dev/api/inquiry',{
  method:'POST',
  headers:{'Content-Type':'application/json'},
  body:JSON.stringify({
   site:'ropure',name:d.get('name'),company:d.get('company')||'',email:d.get('email'),
   whatsapp:d.get('whatsapp')||'',country:d.get('market'),
   message:'Model of interest: '+d.get('model')+'\n\n'+(d.get('message')||''),website:''
  })
 }).then(response=>{
  if(!response.ok)return openMail();
  showStatus(document.documentElement.lang==='zh'?'已收到您的询盘，我们会尽快回复。':'Thank you — your inquiry has been received. We will reply soon.');
  f.reset();
 },openMail);
 return false;
}
(function(){
 document.querySelectorAll('[data-language]').forEach(a=>{const u=new URL(a.href,location.href);u.search=location.search;u.hash=location.hash;a.href=u.href;a.addEventListener('click',()=>{const target=new URL(a.href,location.href);target.search=location.search;target.hash=location.hash;a.href=target.href;});});
 const params=new URLSearchParams(location.search);const model=params.get('model');const select=document.querySelector('select[name=model]');if(model&&select)select.value=model;
 const nav=document.querySelector('.nav-menu');if(!nav)return;const media=matchMedia('(min-width:1100px)');
 function closeMenu(){nav.open=false;nav.querySelectorAll('.products-menu[open]').forEach(d=>d.open=false);}
 function navState(){if(media.matches)nav.open=true;else closeMenu();}
 navState();media.addEventListener('change',navState);
 window.addEventListener('pageshow',e=>{if(e.persisted)navState();});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'){document.querySelectorAll('.products-menu').forEach(d=>d.open=false);if(!media.matches)closeMenu();}});
 document.addEventListener('click',e=>{document.querySelectorAll('.products-menu[open]').forEach(d=>{if(!d.contains(e.target))d.open=false;});if(!media.matches&&(!nav.contains(e.target)||e.target.closest('a[href]')))closeMenu();});
 document.querySelectorAll('nav a').forEach(a=>{const u=new URL(a.href,location.href);if(u.pathname===location.pathname&&!u.search&&!u.hash)a.setAttribute('aria-current','page');});
 const helpWidget=document.querySelector('.help-widget');
 if(helpWidget){
  helpWidget.open=false;
  helpWidget.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{helpWidget.open=false;}));
  document.addEventListener('click',e=>{if(!helpWidget.contains(e.target))helpWidget.open=false;});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&helpWidget.open){helpWidget.open=false;helpWidget.querySelector('summary').focus();}});
  window.addEventListener('pageshow',e=>{if(e.persisted)helpWidget.open=false;});
 }
 const form=document.querySelector('.catalogue-filters');if(!form)return;
 const input=form.querySelector('[name=q]'),range=form.querySelector('[name=range]');input.value=params.get('q')||'';range.value=params.get('range')||'';
 function filterProducts(update){
  const query=input.value.trim().toLowerCase(),selected=range.value;let count=0;
  document.querySelectorAll('.grid[data-cat]').forEach(grid=>{
   let visible=0;const category=grid.dataset.cat;const alias={ 'under-sink':'Under-Sink RO Systems','countertop':'Countertop','softener':'Water Softening','shower':'Shower Filters','faucet':'Faucet Filters'}[category];
   grid.querySelectorAll('.card').forEach(card=>{const match=(!query||(card.textContent+' '+alias).toLowerCase().includes(query))&&(!selected||(selected==='hot-cold-ice'?card.dataset.thermal==='true':selected===category));card.hidden=!match;if(match){count++;visible++;}});
   grid.hidden=!visible;const heading=grid.previousElementSibling;if(heading&&heading.tagName==='H2')heading.hidden=!visible;
  });
  document.getElementById('result-count').textContent=document.documentElement.lang==='zh'?count+' 款型号':count+' '+(count===1?'model':'models');document.getElementById('empty-state').hidden=count>0;
  if(update){const u=new URL(location.href);u.search='';u.hash='';if(input.value.trim())u.searchParams.set('q',input.value.trim());if(selected)u.searchParams.set('range',selected);history.replaceState(null,'',u);}
 }
 form.addEventListener('submit',e=>{e.preventDefault();filterProducts(true);});input.addEventListener('input',()=>filterProducts(true));range.addEventListener('change',()=>filterProducts(true));filterProducts(false);
})();
/* 2026-11-06 product-image fix: every "Product image pending" placeholder is replaced with the real catalogue photograph (assets/img/<SKU>.jpg). The shared stylesheet shows every product photo in the same 4:3 frame with one saturation/contrast treatment, so the restored photos match the 45 photos that were already published. */
(function restoreProductPhotos(){
  document.querySelectorAll('.image-pending').forEach(function(pending){
    var skuSpan=pending.querySelector('span');
    if(!skuSpan) return;
    var sku=skuSpan.textContent.trim();
    if(!/^RP-[A-Z]\d{2}$/.test(sku)) return;
    var img=document.createElement('img');
    img.src='/assets/img/'+sku+'.jpg';
    img.alt=sku+' product photograph';
    img.width=1200; img.height=900; img.loading='lazy'; img.decoding='async';
    pending.replaceWith(img);
  });
})();
/* 2026-11-06 catalogue merge: 62 SKUs remain orderable, but the split-tank softeners (RP-W01/W02/W03) and the sparkling-water series (RP-C05/C06/C14) are each shown as one entry, so the catalogue lists 58 entries. The header still said "62 models" on every page; relabel it instead of editing the nav in 150 files. */
(function relabelModelCount(){
  var map={'All 62 models':'All models','View all 62 models \u2192':'View all models \u2192','\u5168\u90e8 62 \u6b3e\u578b\u53f7':'\u5168\u90e8\u578b\u53f7','\u67e5\u770b\u5168\u90e8 62 \u6b3e\u578b\u53f7 \u2192':'\u67e5\u770b\u5168\u90e8\u578b\u53f7 \u2192'};
  document.querySelectorAll('a').forEach(function(a){
    var t=a.textContent.trim();
    if(map[t]) a.textContent=map[t];
  });
})();
/* Floating WhatsApp button (2026-11-07): one-tap WhatsApp contact on every page. */
(function addWhatsAppFloat(){
  if(document.querySelector('.wa-float')) return;
  var a=document.createElement('a');
  a.className='wa-float';
  a.href='https://wa.me/8618928823858';
  a.target='_blank';
  a.rel='noopener noreferrer';
  a.setAttribute('aria-label',document.documentElement.lang==='zh'?'WhatsApp 联系我们':'Chat on WhatsApp');
  a.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.263.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>';
  document.body.appendChild(a);
})();
/* 2026-11-07 mobile header: search becomes an icon button that expands the
   search form as a dropdown; EN/ZH moves into the hamburger menu (clone). */
(function mobileHeader(){
  var headerIn=document.querySelector('.header-in');
  var form=document.querySelector('.header-search');
  var langs=document.querySelector('.header-tools .language-switch');
  var nav=document.querySelector('.nav-menu nav');
  if(!headerIn||!form) return;
  var btn=document.createElement('button');
  btn.type='button';
  btn.className='search-toggle';
  btn.setAttribute('aria-expanded','false');
  btn.setAttribute('aria-label','Search');
  btn.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>';
  var quote=headerIn.querySelector('.quote');
  if(quote) headerIn.insertBefore(btn,quote); else headerIn.appendChild(btn);
  btn.addEventListener('click',function(){
    var open=form.classList.toggle('open');
    btn.setAttribute('aria-expanded',open?'true':'false');
    if(open){var input=form.querySelector('input');if(input)input.focus();}
  });
  document.addEventListener('keydown',function(e){
    if(e.key==='Escape'&&form.classList.contains('open')){form.classList.remove('open');btn.setAttribute('aria-expanded','false');btn.focus();}
  });
  if(langs&&nav&&!nav.querySelector('.language-switch')){
    nav.appendChild(langs.cloneNode(true));
  }
})();

/* 2026-11-08 mobile comparison: a .specs table with 3+ variant columns is
   unreadable on phones — the Specification column takes ~35% and each variant
   gets ~10%, so long names stack one character per line. On narrow screens
   show a two-variant picker instead: two dropdowns, only the two chosen
   variant columns stay visible. Desktop keeps the full table. */
(function mobileCompare(){
  var mq=matchMedia('(max-width: 699px)');
  var zh=document.documentElement.lang==='zh';
  var tables=[];
  document.querySelectorAll('table.specs').forEach(function(table){
    var headRow=table.querySelector('tr');
    if(!headRow) return;
    var variantCells=headRow.querySelectorAll('td');
    if(variantCells.length<2) return;
    var names=[];
    variantCells.forEach(function(td){
      var strong=td.querySelector('strong');
      names.push((strong?strong.textContent:td.textContent).trim());
    });
    var picker=document.createElement('div');
    picker.className='spec-compare-picker';
    picker.innerHTML='<label>'+(zh?'对比 A':'Compare A')+' <select data-pick="0"></select></label>'+
      '<label>'+(zh?'对比 B':'Compare B')+' <select data-pick="1"></select></label>';
    var selects=picker.querySelectorAll('select');
    selects.forEach(function(sel,k){
      names.forEach(function(name,i){
        var opt=document.createElement('option');
        opt.value=i; opt.textContent=name;
        sel.appendChild(opt);
      });
      sel.value=k===0?0:1;
    });
    table.parentNode.insertBefore(picker,table);
    tables.push({table:table,picker:picker,selects:selects,count:names.length});
  });
  function apply(){
    tables.forEach(function(t){
      var show=mq.matches;
      t.picker.style.display=show?'flex':'none';
      var a=parseInt(t.selects[0].value,10), b=parseInt(t.selects[1].value,10);
      t.table.querySelectorAll('tr').forEach(function(row){
        row.querySelectorAll('td').forEach(function(td,i){
          td.style.display=(!show||i===a||i===b)?'':'none';
        });
      });
      t.table.classList.toggle('compare-two',show);
    });
  }
  tables.forEach(function(t){
    t.selects.forEach(function(sel,k){
      sel.addEventListener('change',function(){
        var other=t.selects[1-k];
        if(sel.value===other.value) other.value=(parseInt(sel.value,10)+1)%t.count;
        apply();
      });
    });
  });
  mq.addEventListener('change',apply);
  apply();
})();

(function(){
 const src='https://website-admin.ropureoem.workers.dev/beacon.js';
 if(document.querySelector('script[src="'+src+'"]'))return;
 const script=document.createElement('script');
 script.src=src;
 script.defer=true;
 document.head.appendChild(script);
})();

// Published overrides are optional. Keep the static site usable offline.
(function renderCMS(){
  const site = 'ropure';
  const productFolder = 'products';
  const articleFolder = 'insights';
  const mainPages = ['index','products','oem-odm','about','contact','get-quote'];
  async function read(type,slug){
    const query = new URLSearchParams({site,type,slug});
    const response = await fetch('https://website-admin.ropureoem.workers.dev/api/content?'+query,{credentials:'omit',referrerPolicy:'no-referrer'});
    if(!response.ok) throw Error('Content unavailable');
    return (await response.json())[0];
  }
  function applySeo(item){
    if(item.seo_title) document.title=item.seo_title;
    const meta=document.querySelector('meta[name="description"]');
    if(meta && item.seo_desc) meta.content=item.seo_desc;
  }
  function setText(el,value){ if(el && value) el.textContent=value; }
  function applySite(item,pageOverridesHero){
    const fields={'home.hero_title':pageOverridesHero?'':item.hero_title,'home.hero_subtitle':pageOverridesHero?'':item.hero_subtitle,
      'contact.email':item.email,'contact.phone':item.phone,'seo.title':item.seo_title,'seo.desc':item.seo_desc};
    document.querySelectorAll('[data-cms]').forEach(el=>{
      const key=el.dataset.cms,value=fields[key];
      if(!value)return;
      if(el.tagName==='META'){el.content=value;return;}
      if(el.tagName==='A'){
        const email=key==='contact.email';
        el.href=email?'mailto:'+value:'https://wa.me/'+value.replace(/\D/g,'');
        if(el.hasAttribute('data-link-only'))return;
        el.textContent=el.textContent.replace(email?/[^\s:]+@[^\s]+/:/\+[\d -]+/,()=>value);
      }else el.textContent=value;
    });
    if(item.phone) document.querySelectorAll('.wa-float').forEach(a=>a.href='https://wa.me/'+item.phone.replace(/\D/g,''));
    const form=document.querySelector('form[action^="mailto:"]');
    if(item.email && form)form.action='mailto:'+item.email;
  }
  function applyProduct(item){
    if(!item)return;
    setText(document.querySelector('main h1')||document.querySelector('h1'),item.title);
    const lead=document.querySelector('.lede,.lead');
    setText(lead,item.body);
    if(item.specs){
      let el=document.querySelector('[data-cms-field="specs"], dl.spec, table.specs');
      if(!el && lead){
        const next=lead.nextElementSibling;
        if(next && next.tagName==='P' && !next.querySelector('a,button')) el=next;
        else { el=document.createElement('p'); lead.after(el); }
      }
      if(el){ el.textContent=item.specs; el.style.whiteSpace='pre-wrap'; }
    }
    if(item.image_url && /^https?:\/\//i.test(item.image_url)){
      let img=document.querySelector('.product-img img, .detail img, [data-cms-field="image"]');
      if(!img){
        img=document.createElement('img');
        img.style.maxWidth='100%';
        const h=document.querySelector('h1');
        if(h) h.after(img);
      }
      if(img){ img.src=item.image_url; if(item.title) img.alt=item.title; }
    }
    applySeo(item);
  }
  function applyArticle(item){
    if(!item)return;
    setText(document.querySelector('main h1')||document.querySelector('h1'),item.title);
    setText(document.querySelector('.lede,.lead'),item.body);
    if(item.image_url && /^https?:\/\//i.test(item.image_url)){
      let img=document.querySelector('main img');
      if(!img){
        img=document.createElement('img');
        img.style.maxWidth='100%';
        const h=document.querySelector('h1');
        if(h) h.after(img);
      }
      if(img){ img.src=item.image_url; if(item.title) img.alt=item.title; }
    }
    applySeo(item);
  }
  async function init(){
    const path=location.pathname;
    const slugParam=new URLSearchParams(location.search).get('slug');
    const article=document.querySelector('[data-cms-article]');
    if(article){
      const title=article.querySelector('h1');
      if(!slugParam){title.textContent='Article not found';return;}
      try{
        const item=await read('article',slugParam);
        if(!item){title.textContent='Article not found';return;}
        document.title=title.textContent=item.title;
        applySeo(item);
        article.querySelector('[data-body]').textContent=item.body||'';
      }catch{title.textContent='Unable to load this article. Please try again.';}
      return;
    }
    const productPage=document.querySelector('[data-cms-product-page]');
    if(productPage){
      const title=productPage.querySelector('h1');
      if(!slugParam){title.textContent='Product not found';return;}
      try{
        const item=await read('product',slugParam);
        if(!item){title.textContent='Product not found';return;}
        document.title=title.textContent=item.title;
        applySeo(item);
        const img=productPage.querySelector('[data-img]');
        if(img && item.image_url){img.src=item.image_url;img.alt=item.title;img.hidden=false;}
        productPage.querySelector('[data-body]').textContent=item.body||'';
        productPage.querySelector('[data-specs]').textContent=item.specs||'';
      }catch{title.textContent='Unable to load this product. Please try again.';}
      return;
    }
    const pageMatch=/^\/([a-z-]+)\.html$/.exec(path) || (path==='/'?['','index']:null);
    const pageSlug=pageMatch && mainPages.includes(pageMatch[1]) ? pageMatch[1] : null;
    const prodMatch=new RegExp('^/'+productFolder+'/([^/]+)\\.html$').exec(path);
    const artMatch=new RegExp('^/'+articleFolder+'/([^/]+)\\.html$').exec(path);
    const articleSlug=artMatch?decodeURIComponent(artMatch[1]):(path==='/insights/'?'index':null);
    const [siteItem,pageItem,productItem,articleItem]=await Promise.all([
      document.querySelector('[data-cms]') ? read('page','site').catch(()=>null) : Promise.resolve(null),
      pageSlug ? read('page',pageSlug).catch(()=>null) : Promise.resolve(null),
      prodMatch ? read('product',decodeURIComponent(prodMatch[1])).catch(()=>null) : Promise.resolve(null),
      articleSlug ? read('article',articleSlug).catch(()=>null) : Promise.resolve(null)
    ]);
    if(siteItem) applySite(siteItem, !!(pageItem && (pageItem.title || pageItem.body)));
    if(pageItem){
      setText(document.querySelector('main h1')||document.querySelector('h1'),pageItem.title);
      setText(document.querySelector('.lede,.lead,.sub'),pageItem.body);
      applySeo(pageItem);
    }
    applyProduct(productItem);
    applyArticle(articleItem);
  }
  init().catch(()=>{});
})();
