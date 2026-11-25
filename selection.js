'use strict';
// Offsets count only the author's/summary reading text, never inserted cards or notes.
const selectionMenu=document.createElement('div');selectionMenu.id='selectionMenu';selectionMenu.hidden=true;selectionMenu.setAttribute('role','toolbar');selectionMenu.setAttribute('aria-label','Действия с выделенным текстом');
const selectionActions=[['quote','Цитата','selection-quote.svg'],['explain','Объяснить','selection-lumen.png'],['note','Заметка','selection-pen.svg'],['translate','Перевод','selection-translate.svg'],['dictionary','Словарь','selection-search.svg'],['share','Поделиться','selection-share.svg'],['copy','Скопировать','selection-copy.svg'],['report','Пожаловаться','selection-report.svg']];
selectionMenu.innerHTML=selectionActions.map(([action,label,icon])=>'<button type="button" data-selection-action="'+action+'"><img src="'+asset(icon)+'" alt=""><span>'+label+'</span></button>').join('');phone.append(selectionMenu);
let selectedExcerpt=null,selectionFrame=0,selectionGesture=false;
const readingParagraphs=mode=>[...document.querySelectorAll((mode?'#feed':'#original')+' .reader-section p')];
function paragraphOffset(paragraph,node,offset){const range=document.createRange();range.selectNodeContents(paragraph);range.setEnd(node,offset);return range.toString().length;}
function captureReadingSelection(){
 const selection=window.getSelection();if(!selection||selection.isCollapsed||!selection.rangeCount||activeNote||phone.classList.contains('listening-mode'))return null;
 const range=selection.getRangeAt(0),element=node=>node.nodeType===Node.ELEMENT_NODE?node:node.parentElement;
 const startP=element(range.startContainer)?.closest('.reader-section p'),endP=element(range.endContainer)?.closest('.reader-section p'),paragraphs=readingParagraphs(recap);
 if(!startP||!endP||!paragraphs.includes(startP)||!paragraphs.includes(endP)||!selection.toString().trim())return null;
 let offset=0,start=0,end=0;for(const p of paragraphs){if(p===startP)start=offset+paragraphOffset(p,range.startContainer,range.startOffset);if(p===endP)end=offset+paragraphOffset(p,range.endContainer,range.endOffset);offset+=p.textContent.length;}
 return{mode:recap,start,end,text:selection.toString(),range:range.cloneRange()};
}
function excerptInsertionAnchor(excerpt){
 let left=excerpt.end;for(const paragraph of readingParagraphs(excerpt.mode)){const value=paragraph.textContent;if(left<=value.length){const sentences=typeof Intl.Segmenter==='function'?[...new Intl.Segmenter('ru',{granularity:'sentence'}).segment(value)]:[...value.matchAll(/[^.!?…]+[.!?…]+[»”"\)]*\s*|.+$/gu)].map(m=>({index:m.index,segment:m[0]}));const sentence=sentences.find(s=>s.index+s.segment.length>=left);return{paragraph,offset:sentence?sentence.index+sentence.segment.length:value.length};}left-=value.length;}return null;
}
function refreshNoteHighlights(){
 for(const mark of document.querySelectorAll('mark.note-selection'))mark.replaceWith(...mark.childNodes);
 const excerpts=[...noteRecords.values()].filter(r=>r.selection).map(r=>({id:r.id,...r.selection}));if(activeNote?.selection&&!activeNote.record)excerpts.push({id:'draft',...activeNote.selection});
 for(const excerpt of excerpts){let offset=0;for(const p of readingParagraphs(excerpt.mode)){const length=p.textContent.length,start=Math.max(0,excerpt.start-offset),end=Math.min(length,excerpt.end-offset);offset+=length;if(end<=start)continue;const from=textPoint(p,start),to=textPoint(p,end),range=document.createRange();range.setStart(from.node,from.offset);range.setEnd(to.node,to.offset);const mark=document.createElement('mark');mark.className='note-selection';mark.dataset.noteHighlight=excerpt.id;mark.append(range.extractContents());range.insertNode(mark);}}
}
function hideSelectionMenu(clear=false){selectionMenu.hidden=true;selectedExcerpt=null;if(clear)window.getSelection()?.removeAllRanges();}
function positionSelectionMenu(){
 if(selectionMenu.hidden||!selectedExcerpt)return;const bounds=phone.getBoundingClientRect(),zoom=bounds.height/812,rects=[...selectedExcerpt.range.getClientRects()].filter(r=>r.bottom>bounds.top+12*zoom&&r.top<bounds.bottom-20*zoom);if(!rects.length){selectionMenu.hidden=true;return;}
 const first=rects[0],last=rects.at(-1),height=selectionMenu.offsetHeight;let top=(first.top-bounds.top)/zoom-height-8;
 const minTop=phone.classList.contains('hidden-controls')?42:($('#header').getBoundingClientRect().bottom-bounds.top)/zoom+8;
 if(top<minTop)top=(last.bottom-bounds.top)/zoom+8;
 selectionMenu.style.top=Math.max(12,Math.min(792-height,top))+'px';
}
function updateSelectionMenu(){
 if(activeNote)return;const excerpt=captureReadingSelection();if(!excerpt){hideSelectionMenu();return;}selectedExcerpt=excerpt;selectionMenu.hidden=false;positionSelectionMenu();
}
function queueSelectionMenu(){cancelAnimationFrame(selectionFrame);selectionFrame=requestAnimationFrame(()=>{if(!selectionGesture)updateSelectionMenu();});}
selectionMenu.addEventListener('pointerdown',e=>e.preventDefault());
selectionMenu.addEventListener('click',async e=>{
 const button=e.target.closest('[data-selection-action]'),excerpt=selectedExcerpt;if(!button||!excerpt)return;e.stopPropagation();
 if(button.dataset.selectionAction==='note'){const anchor=excerptInsertionAnchor(excerpt);hideSelectionMenu(true);if(anchor)openNote(null,{mode:excerpt.mode,start:excerpt.start,end:excerpt.end,text:excerpt.text,anchor});return;}
 const action=button.dataset.selectionAction;
 if(['copy','quote','share'].includes(action)){try{await navigator.clipboard.writeText(excerpt.text);toast(action==='quote'?'Цитата скопирована':'Текст скопирован');}catch{toast('Выделенный текст: '+excerpt.text);}hideSelectionMenu(true);return;}
 hideSelectionMenu(true);sheet('<h2>'+esc(button.textContent)+'</h2><p>'+esc(excerpt.text)+'</p><p>Демонстрационный прототип</p>');
});
document.addEventListener('selectionchange',queueSelectionMenu);
sc.addEventListener('pointerdown',()=>{selectionGesture=true;});
document.addEventListener('pointerup',()=>{selectionGesture=false;queueSelectionMenu();});
document.addEventListener('pointercancel',()=>{selectionGesture=false;queueSelectionMenu();});
sc.addEventListener('scroll',()=>{if(!selectionMenu.hidden)positionSelectionMenu();},{passive:true});
sc.addEventListener('contextmenu',e=>{if(captureReadingSelection()){e.preventDefault();updateSelectionMenu();}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!selectionMenu.hidden){e.preventDefault();hideSelectionMenu(true);}});
document.addEventListener('pointerdown',e=>{if(!e.target.closest('#selectionMenu,#scroll'))hideSelectionMenu(true);},true);
