'use strict';
// The audio deck shares interactive state with the reading feed, not a second copy of the data.
const audioDeck=document.createElement('div');audioDeck.id='audioSummaryDeck';audioDeck.hidden=true;audioDeck.setAttribute('role','region');audioDeck.setAttribute('aria-label','Интерактивные блоки конспекта');audioDeck.tabIndex=0;
$('.listening-cover-area').append(audioDeck);
const audioFullscreen=document.createElement('section');audioFullscreen.id='audioFullscreen';audioFullscreen.hidden=true;audioFullscreen.setAttribute('role','dialog');audioFullscreen.setAttribute('aria-modal','true');audioFullscreen.setAttribute('aria-label','Блоки конспекта на весь экран');
audioFullscreen.innerHTML='<div class="audio-full-status"><span>05:13</span><img src="'+asset('f3b08.svg')+'" alt="Сеть, Wi-Fi, батарея"></div><div id="audioFullPages" role="region" aria-label="Полноэкранные блоки конспекта" tabindex="0"></div><button id="audioFullClose" aria-label="Закрыть полноэкранный блок"><span class="note-glyph" aria-hidden="true" style="--note-glyph:url('+asset('note-close.svg')+')"></span></button><div id="audioFullSaveBar"><button id="audioFullSave" class="primary" aria-pressed="false">Сохранить конспект</button><p>Соберем эту главу в конспект со всеми заметками,<br>цитатами и личными дополнениями</p></div>';
phone.append(audioFullscreen);
const audioFullPages=$('#audioFullPages');
const audioDeckEntries=[];
const audioSeedNotes=[
 {text:'Заметил, что ищу выгодный тариф раньше, чем понимаю, нужен ли мне сам продукт. Сначала определю задачу.\n\nНапример, для чтения в дороге мне важнее удобный электронный формат, чем количество возможностей в комплекте. В следующий раз запишу свой критерий до того, как открою сравнение тарифов.'},
 {text:'Если убрать средний вариант, мой выбор останется прежним? Проверю это перед следующей покупкой.\n\nПопробую мысленно закрыть предложение, которое использую как мерку, и заново описать оставшиеся варианты. Интересно, сохранится ли причина, по которой один из них казался очевидным.'},
 {text:'«Больше за те же деньги» ещё не значит «лучше для меня». Ненужные возможности тоже могут отвлекать.\n\nЕсли я не пользуюсь дополнительной функцией, её наличие не обязательно решает мою задачу. Хочу научиться отличать привлекательное сравнение от того, чем действительно буду пользоваться.'},
 {text:'Перед оформлением подписки запишу два критерия: какой формат я действительно использую и сколько готов за него платить.\n\nПосле выбора вернусь к записи и проверю, опирался ли я на эти критерии. Если решение изменилось, попробую назвать конкретную причину, а не ограничиваться ощущением выгоды.'}
];
audioSeedNotes.forEach((note,i)=>note.id='seed-note-'+i);
let audioDeckIndex=0,audioDeckBuilt=false,audioFullFocus=null,audioFullInert=[];
const audioSourceObservers=[];let audioPreviewObserver=null;
const audioNotes=()=>[...audioSeedNotes,...noteRecords.values()];
function appendAudioExample(container,label){const extra=AUDIO_EXAMPLES[label];if(!extra)return;const section=document.createElement('section');section.className='audio-example-copy';const title=document.createElement('h3');title.textContent=extra.title;section.append(title);for(const text of extra.paragraphs){const p=document.createElement('p');p.textContent=text;section.append(p);}container.append(section);}
function cloneAudioBlock(entry,fullscreen){
 const source=entry.source,clone=source.cloneNode(true),originals=[source,...source.querySelectorAll('*')],copies=[clone,...clone.querySelectorAll('*')];
 copies.forEach((copy,i)=>{
  const original=originals[i];copy.removeAttribute('id');copy.removeAttribute('tabindex');
  if(original.matches('button,a'))copy.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();original.click();if(original.matches('a[href^="#original"]'))returnToReading({keepReadingPosition:true});});
 });
 if(entry.kind==='quotes'||entry.kind==='memos'){
  const list=clone.querySelector('.carousel');if(list){list.className='audio-grouped-items';list.removeAttribute('tabindex');}
 }
 if(entry.kind==='save'){
  const title=document.createElement('h2');title.textContent='Сохранить конспект';clone.prepend(title);
  const caption=clone.querySelector('p');if(caption){caption.textContent='Соберем эту главу в конспект со всеми заметками, цитатами и личными дополнениями';title.after(caption);}
  clone.querySelector('[data-save]').textContent='Сохранить';
 }
 if(!fullscreen&&entry.kind==='illusion'){
  clone.querySelector('.circles-asset').src=asset('audio-preview-circles.svg');clone.querySelectorAll('.circle-dot').forEach(dot=>dot.remove());
 }
 if(fullscreen&&entry.kind!=='memos')appendAudioExample(clone,entry.kind==='quotes'?'Цитата автора':entry.label);
 clone.classList.add('card');
 if(entry.kind==='comparison')clone.classList.add('audio-comparison');
 if(entry.kind==='quote')clone.classList.add('audio-quote-card');
 if(entry.kind==='memo')clone.classList.add('audio-memo-card');
 if(entry.kind==='save')clone.classList.add('audio-save-card');
 const sync=()=>copies.forEach((copy,i)=>{
  const original=originals[i];for(const attr of ['aria-checked','aria-pressed','disabled']){const value=original.getAttribute(attr);if(value===null)copy.removeAttribute(attr);else copy.setAttribute(attr,value);}
  for(const name of ['revealed','saved'])copy.classList.toggle(name,original.classList.contains(name));
  if(original.matches('.circle-dot'))copy.style.opacity=original.style.opacity;
  if(original.matches('.note-copy'))copy.textContent=original.textContent;
  if(original.matches('.editable-note-slide'))copy.hidden=!original.isConnected;
 });
 const observer=new MutationObserver(sync);observer.observe(source,{attributes:true,subtree:true,childList:true,characterData:true,attributeFilter:['aria-checked','aria-pressed','disabled','class','style']});audioSourceObservers.push({observer,fullscreen});sync();
 return clone;
}
function renderAudioNote(container,entry,fullscreen){
 const original=entry.note;
 container.innerHTML='<div class="audio-note-front"><div class="note-label">Моя заметка</div><p class="note-copy"></p><button class="note-action note-edit" aria-label="Редактировать заметку в плеере">'+noteIcon('pen')+'</button><button class="note-action note-delete" aria-label="Удалить заметку в плеере">'+noteIcon('trash')+'</button></div>';
 const front=container.querySelector('.audio-note-front');front.querySelector('.note-copy').textContent=original.text;
 front.querySelector('.note-edit').onclick=e=>{
  e.stopPropagation();const record={text:original.text,block:front,context:'audio',focusAfterSave:e.currentTarget};
  record.onSave=value=>{original.text=value;if(original.block)original.block.querySelector('.note-copy').textContent=value;refreshAudioNotes();record.focusAfterSave=(fullscreen?audioFullPages:audioDeck).querySelector('[data-note-key="'+entry.noteKey+'"] .note-edit');};openNote(record);
 };
 front.querySelector('.note-delete').onclick=e=>{e.stopPropagation();const index=audioSeedNotes.indexOf(original);if(index>=0){audioSeedNotes.splice(index,1);refreshAudioNotes();notifyNoteDeleted(()=>{audioSeedNotes.splice(index,0,original);refreshAudioNotes();});}else deleteReaderNote(original);};
}
function refreshAudioPreviews(){
 audioDeck.querySelectorAll('.audio-summary-card').forEach(page=>{
  if(page.dataset.kind==='cover')return;
  const content=page.querySelector('.audio-card-content'),body=page.dataset.kind==='notes'?page.querySelector('.audio-note-front'):content.firstElementChild;
  const clipped=!!body&&(page.dataset.kind==='notes'?body.scrollHeight>body.clientHeight+2:body.scrollHeight>content.clientHeight+2);
  page.classList.toggle('preview-clipped',clipped);
  if(['notes','audio-note'].includes(page.dataset.kind)){const overlay=page.querySelector('.audio-preview-overlay');if(overlay)overlay.hidden=!clipped;}
 });
}
function refreshAudioNotes(){if(audioDeckBuilt)refreshCreatedAudioNotes();}
function audioPage(entry,index,fullscreen){
 const page=document.createElement('article');page.className=fullscreen?'audio-full-page':'audio-summary-card';page.dataset.audioCard=index;page.dataset.kind=entry.kind;page.setAttribute('aria-label',entry.label);
 const content=document.createElement('div');content.className='audio-card-content';page.append(content);
 if(entry.kind==='cover'){page.classList.add('audio-cover-card');page.removeChild(content);const cover=document.createElement('div');cover.className='listening-cover';cover.innerHTML='<img src="'+asset('ariely-yandex-audio.jpg')+'" alt="Предсказуемая иррациональность — обложка аудиокниги" draggable="false">';page.append(cover);return page;}
 if(entry.kind==='audio-note'){renderCreatedAudioNote(content,entry.record,fullscreen);}
 else if(entry.kind==='notes'){page.dataset.noteKey=entry.noteKey;content.classList.add('audio-note-stack');renderAudioNote(content,entry,fullscreen);}
 else {page.tabIndex=0;page.setAttribute('aria-haspopup','dialog');content.append(cloneAudioBlock(entry,fullscreen));if(!fullscreen){page.addEventListener('click',e=>{if(e.target.closest('button,a,input,textarea'))return;openAudioFullscreen(index);});page.addEventListener('keydown',e=>{if(e.target===page&&(e.key==='Enter'||e.key===' ')){e.preventDefault();openAudioFullscreen(index);}});}}
 if(entry.kind==='save'){page.removeAttribute('aria-haspopup');page.removeAttribute('tabindex');return page;}
 if(!fullscreen){
  page.tabIndex=0;page.setAttribute('aria-haspopup','dialog');
  page.addEventListener('click',e=>{e.preventDefault();e.stopImmediatePropagation();openAudioFullscreen(index);},true);
  page.addEventListener('keydown',e=>{if(e.target===page&&(e.key==='Enter'||e.key===' ')){e.preventDefault();e.stopImmediatePropagation();openAudioFullscreen(index);}},true);
  if(['comparison','video','coffee','quotes','memos','notes','audio-note'].includes(entry.kind)){
   const overlay=document.createElement('div');overlay.className='audio-preview-overlay';if(['notes','audio-note'].includes(entry.kind))overlay.hidden=true;
   const expand=document.createElement('button');expand.className='audio-preview-open';expand.textContent='Смотреть полностью';expand.setAttribute('aria-label','Смотреть полностью: '+entry.label);overlay.append(expand);page.append(overlay);
  }
 }

 return page;
}
function buildAudioDeck(){
 if(audioDeckBuilt)return;audioDeckBuilt=true;
 audioDeckEntries.push({kind:'cover',label:'Обложка аудиокниги'});
 const add=(id,label,kind='block')=>audioDeckEntries.push({source:document.getElementById('s-'+id).querySelector('.card'),label,kind});
 add('4698:7123','Что бы ты выбрал?','choice');add('4698:7135','Как меняется выбор','comparison');add('4698:7175','Одинаковый размер — разное впечатление','illusion');audioNotes().forEach(note=>audioDeckEntries.push({kind:'notes',note,noteKey:note.id,label:'Моя заметка'}));
 add('4698:7197','Автор показывает на примерах','video');add('4698:7211','Почему большой кофе так выгоден?','coffee');
 add('4698:7240','Цитаты из главы','quotes');add('4698:7248','Интересно запомнить','memos');
 add('4698:7277','Три главные мысли','takeaways');audioDeckEntries.push({source:document.getElementById('s-4698:7290'),label:'Сохранить главу в Конспект',kind:'save'});

 if(typeof addAudioNoteEntries==='function')addAudioNoteEntries();
 audioDeckEntries.forEach((entry,i)=>audioDeck.append(audioPage(entry,i,false)));
 if(audioPreviewObserver)audioPreviewObserver.disconnect();const previews=audioPreviewObserver=new ResizeObserver(refreshAudioPreviews);audioDeck.querySelectorAll('.audio-card-content,.audio-card-content>.card').forEach(card=>previews.observe(card));document.fonts.ready.then(refreshAudioPreviews);requestAnimationFrame(refreshAudioPreviews);
 if(!audioDeck.dataset.pagingAttached){attachAudioPaging(audioDeck,false);audioDeck.dataset.pagingAttached='true';}
}
function audioPagingStep(view,fullscreen){return fullscreen?363:312;}
function audioPagingOffset(view,index){const page=view.children[index];return page&&page.dataset.kind!=='cover'?Math.max(0,page.offsetLeft-parseFloat(getComputedStyle(view).scrollPaddingLeft||0)):0;}
function audioPagingIndex(view,left){let nearest=0,distance=Infinity;Array.from(view.children).forEach((page,i)=>{const delta=Math.abs(Math.min(view.scrollWidth-view.clientWidth,audioPagingOffset(view,i))-left);if(delta<distance){nearest=i;distance=delta;}});return nearest;}
function audioDeckOffset(index){return audioPagingOffset(audioDeck,index);}
function attachAudioPaging(view,fullscreen){
 let gesture=null,lastDrag=0,wheelTimer=null,settleTimer=null,wheelStart=null;
 const step=()=>audioPagingStep(view,fullscreen);
 const clearSettling=()=>{clearTimeout(settleTimer);view.classList.remove('audio-settling');};
 const setIndex=index=>{
  index=Math.max(0,Math.min(view.children.length-1,index));audioDeckIndex=Number(view.children[index]?.dataset.audioCard||0);
  clearSettling();view.classList.add('audio-settling');
  view.scrollTo({left:audioPagingOffset(view,index),behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'});
  settleTimer=setTimeout(clearSettling,450);
 };
 const targetAfterMove=(start,left)=>{const distance=left-start,nearest=audioPagingIndex(view,left),initial=audioPagingIndex(view,start);return Math.abs(distance)>=48&&nearest===initial?initial+Math.sign(distance):nearest;};
 // Touch uses native overflow scrolling. Custom pointer capture is only for mouse/pen dragging.
 view.addEventListener('pointerdown',e=>{
  if(e.pointerType==='touch'){clearTimeout(wheelTimer);wheelStart=null;clearSettling();view.classList.remove('audio-wheeling');return;}
  if(e.button!==0||e.target.closest('textarea,input,[contenteditable]'))return;
  clearTimeout(wheelTimer);wheelStart=null;clearSettling();e.preventDefault();
  gesture={id:e.pointerId,x:e.clientX,y:e.clientY,left:view.scrollLeft,zoom:phone.getBoundingClientRect().height/812,moved:false};
 });
 view.addEventListener('pointermove',e=>{
  if(!gesture||e.pointerId!==gesture.id)return;const dx=e.clientX-gesture.x,dy=e.clientY-gesture.y;
  if(!gesture.moved&&Math.abs(dy)>16&&Math.abs(dy)>Math.abs(dx)){gesture=null;return;}
  if(!gesture.moved&&Math.abs(dx)>12&&Math.abs(dx)>Math.abs(dy)*1.6){gesture.moved=true;view.classList.add('audio-dragging');view.setPointerCapture(e.pointerId);}
  if(gesture.moved){e.preventDefault();view.scrollLeft=gesture.left-dx/gesture.zoom;}
 });
 const finish=()=>{
  const current=gesture;gesture=null;if(!current?.moved)return;
  const target=targetAfterMove(current.left,view.scrollLeft);lastDrag=Date.now();
  // Disable snapping through the settling animation, so it cannot undo the drag before scrollTo.
  view.classList.add('audio-settling');view.classList.remove('audio-dragging');setIndex(target);
 };
 for(const event of ['pointerup','pointercancel','lostpointercapture'])view.addEventListener(event,finish);
 view.addEventListener('dragstart',e=>e.preventDefault());
 view.addEventListener('click',e=>{if(Date.now()-lastDrag<300){e.preventDefault();e.stopImmediatePropagation();}},true);
 view.addEventListener('scroll',()=>{audioDeckIndex=Number(view.children[audioPagingIndex(view,view.scrollLeft)]?.dataset.audioCard||0);},{passive:true});
 view.addEventListener('keydown',e=>{if(!e.target.matches('article')&&e.target!==view)return;if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();setIndex(audioPagingIndex(view,view.scrollLeft)+(e.key==='ArrowRight'?1:-1));}});
 view.addEventListener('wheel',e=>{
  if(e.ctrlKey)return;
  const horizontal=Math.abs(e.deltaX)>Math.abs(e.deltaY)||e.shiftKey;
  if(fullscreen&&!horizontal)return;
  let delta=horizontal?(e.shiftKey&&Math.abs(e.deltaY)>Math.abs(e.deltaX)?e.deltaY:e.deltaX):e.deltaY;
  if(!delta)return;if(e.deltaMode===1)delta*=16;else if(e.deltaMode===2)delta*=step();
  e.preventDefault();if(wheelStart===null)wheelStart=view.scrollLeft;
  clearSettling();view.classList.add('audio-wheeling');view.scrollLeft+=delta*.7;
  clearTimeout(wheelTimer);wheelTimer=setTimeout(()=>{const start=wheelStart;wheelStart=null;const target=targetAfterMove(start,view.scrollLeft);view.classList.add('audio-settling');view.classList.remove('audio-wheeling');setIndex(target);},140);
 },{passive:false});
}

attachAudioPaging(audioFullPages,true);
function openAudioFullscreen(index){
 if(!recap||!listeningMode||['cover','save'].includes(audioDeckEntries[index]?.kind))return;audioDeckIndex=index;audioFullFocus=document.activeElement;
 audioFullInert=[$('#header'),$('#status'),listeningScreen].map(element=>({element,previous:element.inert}));audioFullInert.forEach(({element})=>element.inert=true);
 audioDeckEntries.forEach((entry,i)=>{if(!['cover','save'].includes(entry.kind))audioFullPages.append(audioPage(entry,i,true));});audioFullscreen.hidden=false;phone.classList.add('audio-full-open');audioFullPages.scrollLeft=audioPagingOffset(audioFullPages,Array.from(audioFullPages.children).findIndex(page=>Number(page.dataset.audioCard)===index));$('#audioFullClose').focus({preventScroll:true});
}
function closeAudioFullscreen(){
 if(audioFullscreen.hidden)return;audioFullscreen.hidden=true;phone.classList.remove('audio-full-open');audioFullInert.forEach(({element,previous})=>element.inert=previous);
 for(let i=audioSourceObservers.length-1;i>=0;i--)if(audioSourceObservers[i].fullscreen){audioSourceObservers[i].observer.disconnect();audioSourceObservers.splice(i,1);}
 audioFullPages.replaceChildren();audioDeck.scrollLeft=audioDeckOffset(audioDeckIndex);if(audioFullFocus?.isConnected)audioFullFocus.focus({preventScroll:true});
}
$('#audioFullClose').onclick=closeAudioFullscreen;
const fullSaveSource=document.querySelector('[data-save="chapter"]');
function syncAudioFullSave(){const saved=fullSaveSource.getAttribute('aria-pressed')==='true';$('#audioFullSave').setAttribute('aria-pressed',String(saved));$('#audioFullSave').classList.toggle('saved',saved);}
$('#audioFullSave').onclick=()=>{fullSaveSource.click();syncAudioFullSave();};
new MutationObserver(syncAudioFullSave).observe(fullSaveSource,{attributes:true,attributeFilter:['aria-pressed']});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!audioFullscreen.hidden&&$('#sheet').hidden){e.preventDefault();closeAudioFullscreen();}});
const updateAudioPlayer=updateListening;
updateListening=function(){updateAudioPlayer();listeningScreen.classList.toggle('summary-audio',recap);$('.listening-cover-stack').hidden=recap;audioDeck.hidden=!recap;if(recap&&listeningMode){buildAudioDeck();}else if(!recap)closeAudioFullscreen();};
const leaveAudioPlayer=returnToReading;
returnToReading=function(options){closeAudioFullscreen();leaveAudioPlayer(options);};$('#returnToReading').onclick=returnToReading;

const enterAudioPlayer=openListening;openListening=function(){enterAudioPlayer();refreshAudioNotes();};$('#listen').onclick=openListening;
