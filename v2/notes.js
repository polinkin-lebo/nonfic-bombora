'use strict';
// Notes live in the reading flow; composing never rewrites the book's text.
const noteWorkspace=document.createElement('section');
noteWorkspace.id='noteWorkspace';noteWorkspace.hidden=true;noteWorkspace.setAttribute('role','dialog');noteWorkspace.setAttribute('aria-modal','true');noteWorkspace.setAttribute('aria-label','Создание заметки');
const noteIcon=name=>['pen','trash'].includes(name)?'<span class="note-glyph" aria-hidden="true" style="--note-glyph:url('+asset('note-'+name+'.svg')+')"></span>':'<img src="'+asset('note-'+name+'.svg')+'" alt="" draggable="false">';
noteWorkspace.innerHTML='<div id="noteComposer"><div class="note-card"><div class="note-label">Моя заметка</div><textarea id="noteText" rows="1" placeholder="напиши пару строк" aria-label="Текст заметки" lang="ru" inputmode="none" spellcheck="false"></textarea><button id="noteCancel" class="note-action note-cancel" aria-label="Отменить заметку">'+noteIcon('close')+'</button><button id="noteConfirm" class="note-action note-confirm" aria-label="Сохранить заметку">'+noteIcon('check')+'</button></div></div><div id="noteKeyboard" role="group" aria-label="Русская клавиатура"><div id="noteKeyRows"></div><div class="note-keyboard-tools"><button id="noteEmoji" aria-label="Эмодзи">'+noteIcon('emoji')+'</button><span aria-hidden="true">'+noteIcon('dictation')+'</span></div><i class="note-keyboard-indicator" aria-hidden="true"></i></div>';
phone.append(noteWorkspace);
const noteField=$('#noteText');
let activeNote=null,noteSequence=0,noteShift=false,noteKeyLayout='letters';
const noteRecords=new Map();

function noteKey(value,label=value,classes=''){
 return '<button type="button" class="note-key '+classes+'" data-key="'+esc(value)+'" aria-label="'+esc(label)+'">'+esc(label)+'</button>';
}
function renderNoteKeyboard(){
 const letters=['йцукенгшщзх','фывапролджэ','ячсмитьбю'];
 const numbers=[['1','2','3','4','5','6','7','8','9','0'],['-','/',':',';','(',')','₽','&','@','"'],['.',',','?','!','\'','ё']];
 const emoji=[['😀','😊','😍','🤔','😂','👍','❤️','✨'],['📚','💡','✍️','🎯','🙌','👌','🔥','💭'],['😌','😎','🤝','✅','🌟','👀']];
 const rows=noteKeyLayout==='letters'?letters.map(row=>[...row].map(c=>noteShift?c.toUpperCase():c)):noteKeyLayout==='numbers'?numbers:emoji;
 $('#noteKeyRows').innerHTML=rows.map((row,i)=>'<div class="note-key-row note-row-'+i+'">'+(i===2?'<button type="button" class="note-key note-icon-key" data-key="shift" aria-label="'+(noteKeyLayout==='letters'?'Заглавные буквы':'Русские буквы')+'" aria-pressed="'+noteShift+'">'+noteIcon('shift')+'</button>':'')+row.map(c=>noteKey(c)).join('')+(i===2?'<button type="button" class="note-key note-icon-key" data-key="delete" aria-label="Удалить символ">'+noteIcon('delete')+'</button>':'')+'</div>').join('')+'<div class="note-key-row note-bottom-row">'+noteKey('layout',noteKeyLayout==='numbers'?'АБВ':'123','note-layout')+noteKey('space','пробел','note-space')+noteKey('return','ввод','note-return')+'</div>';
}
function resizeNoteField(){
 noteField.style.height='0px';noteField.style.height=Math.min(145,Math.max(29,noteField.scrollHeight))+'px';
 $('#noteConfirm').disabled=!noteField.value.trim();
}
function enterNoteText(value){
 let start=noteField.selectionStart,end=noteField.selectionEnd;
 if(value==='delete'){
  if(start===end&&start>0){const before=noteField.value.slice(0,start);const segments=typeof Intl.Segmenter==='function'?[...new Intl.Segmenter('ru',{granularity:'grapheme'}).segment(before)]:null;start=segments?segments.at(-1).index:before.length-[...before].at(-1).length;}
  noteField.setRangeText('',start,end,'end');
 }else noteField.setRangeText(value,start,end,'end');
 resizeNoteField();noteField.focus({preventScroll:true});noteField.scrollTop=noteField.scrollHeight;
}
$('#noteKeyRows').addEventListener('pointerdown',e=>{if(e.target.closest('button'))e.preventDefault();});
$('#noteKeyRows').addEventListener('click',e=>{
 const button=e.target.closest('[data-key]');if(!button)return;
 const key=button.dataset.key;
 if(key==='shift'){if(noteKeyLayout!=='letters'){noteKeyLayout='letters';noteShift=false;}else noteShift=!noteShift;renderNoteKeyboard();}
 else if(key==='layout'){noteKeyLayout=noteKeyLayout==='numbers'?'letters':'numbers';noteShift=false;renderNoteKeyboard();}
 else if(key==='return')saveNote();
 else {enterNoteText(key==='space'?' ':key);if(noteShift){noteShift=false;renderNoteKeyboard();}}
});
$('#noteEmoji').onpointerdown=e=>e.preventDefault();$('#noteEmoji').onclick=()=>{noteKeyLayout=noteKeyLayout==='emoji'?'letters':'emoji';renderNoteKeyboard();noteField.focus({preventScroll:true});};
noteField.addEventListener('input',resizeNoteField);

function textPoint(paragraph,offset){
 const walker=document.createTreeWalker(paragraph,NodeFilter.SHOW_TEXT);let node;
 while((node=walker.nextNode())){if(offset<=node.length)return{node,offset};offset-=node.length;}
 return{node:paragraph,offset:paragraph.childNodes.length};
}
function noteInsertionAnchor(){
 const root=recap?$('#feed'):$('#original'),bounds=phone.getBoundingClientRect(),zoom=bounds.height/812,targetY=bounds.top+330*zoom;
 const paragraphs=[...root.querySelectorAll('.reader-section p')];
 const distance=p=>{const r=p.getBoundingClientRect();return targetY<r.top?r.top-targetY:targetY>r.bottom?targetY-r.bottom:0;};
 const paragraph=paragraphs.reduce((best,p)=>!best||distance(p)<distance(best)?p:best,null);
 if(!paragraph)return null;
 const value=paragraph.textContent;
 const sentences=typeof Intl.Segmenter==='function'?[...new Intl.Segmenter('ru',{granularity:'sentence'}).segment(value)]:[...value.matchAll(/[^.!?…]+[.!?…]+[»”"\)]*\s*|.+$/gu)].map(m=>({index:m.index,segment:m[0]}));
 let bestOffset=value.length,bestDistance=Infinity;
 for(const sentence of sentences){
  const offset=sentence.index+sentence.segment.length,point=textPoint(paragraph,Math.max(0,offset-1)),range=document.createRange();
  range.setStart(point.node,point.offset);range.setEnd(point.node,Math.min(point.offset+1,point.node.length??point.node.childNodes.length));
  const r=range.getBoundingClientRect(),delta=Math.abs(r.bottom-targetY);
  if(delta<bestDistance){bestDistance=delta;bestOffset=offset;}
 }
 return{paragraph,offset:bestOffset};
}
function noteViewState(){return{controls,initial,scroll:sc.scrollTop,inset:phone.style.getPropertyValue('--reading-inset'),readingInset:parseFloat(getComputedStyle(recap?$('#feed'):$('#original')).paddingTop),hidden:phone.classList.contains('hidden-controls')};}
function restoreNoteView(state){
 controls=state.controls;initial=state.initial;phone.classList.toggle('initial-state',initial);phone.classList.toggle('hidden-controls',state.hidden);
 if(state.inset)phone.style.setProperty('--reading-inset',state.inset);else phone.style.removeProperty('--reading-inset');
 $('#status').setAttribute('aria-hidden',String(state.hidden));programScroll(state.scroll);updateAudio();
}
function openNote(record=null,selection=null,options={}){
 if(activeNote)return;
 const context=options.context||record?.context,anchor=record||context==='audio'?null:selection?.anchor||noteInsertionAnchor();if(!record&&!anchor&&context!=='audio')return;
 const view=noteViewState();closeSheet();if(context!=='audio')showControls(true);
 activeNote={record,anchor,selection,context,audioMode:options.audioMode,afterEntry:options.afterEntry,view,openedScroll:sc.scrollTop,inert:[$('#header'),$('#footer'),$('#audioDock'),$('#summaryMiniPlayer'),$('#listening'),$('#audioFullscreen')].filter(Boolean).map(element=>({element,previous:element.inert}))};noteField.value=record?record.text:'';noteKeyLayout='letters';noteShift=false;
 noteWorkspace.setAttribute('aria-label',record?'Редактирование заметки':'Создание заметки');noteWorkspace.hidden=false;phone.classList.add('note-editing');
 for(const {element} of activeNote.inert)element.inert=true;
 if(typeof refreshNoteHighlights==='function')refreshNoteHighlights();
 renderNoteKeyboard();resizeNoteField();noteField.focus({preventScroll:true});noteField.setSelectionRange(noteField.value.length,noteField.value.length);
}
function closeNote(){
 const session=activeNote;if(!session)return null;
 if(session.context!=='audio'&&Math.abs(sc.scrollTop-session.openedScroll)>1){const inset=parseFloat(getComputedStyle(recap?$('#feed'):$('#original')).paddingTop);session.view.scroll=Math.max(0,sc.scrollTop+session.view.readingInset-inset);if(!session.record&&!session.selection&&!session.freezeAudioAnchor)session.anchor=noteInsertionAnchor();}
 activeNote=null;noteField.blur();noteWorkspace.hidden=true;phone.classList.remove('note-editing');
 for(const {element,previous} of session.inert)element.inert=previous;
 restoreNoteView(session.view);if(typeof refreshNoteHighlights==='function')refreshNoteHighlights();return session;
}
function insertNoteBlock(anchor,block){
 const {paragraph,offset}=anchor,section=paragraph.closest('.reader-section');
 const tail=document.createElement('section');tail.className=section.className;tail.dataset.noteContinuation='true';
 if(offset<paragraph.textContent.length){
  const point=textPoint(paragraph,offset),range=document.createRange();range.setStart(point.node,point.offset);range.setEnd(paragraph,paragraph.childNodes.length);
  const remainder=paragraph.cloneNode(false);remainder.removeAttribute('id');remainder.removeAttribute('data-text-id');remainder.dataset.noteJoinsPrevious='true';remainder.append(range.extractContents());tail.append(remainder);
 }
 while(paragraph.nextSibling)tail.append(paragraph.nextSibling);
 section.after(block);if(tail.textContent.trim())block.after(tail);
}
function makeNoteBlock(record){
 const block=document.createElement('section');block.className='user-note-section';block.id=record.id;block.dataset.readingMode=recap?'summary':'original';block.setAttribute('aria-label','Моя заметка');
 block.innerHTML='<div class="note-card"><div class="note-label">Моя заметка</div><p class="note-copy"></p><button class="note-action note-edit" aria-label="Редактировать заметку">'+noteIcon('pen')+'</button><button class="note-action note-delete" aria-label="Удалить заметку">'+noteIcon('trash')+'</button></div>';
 block.querySelector('.note-copy').textContent=record.text;block.querySelector('.note-edit').onclick=()=>openNote(record);block.querySelector('.note-delete').onclick=()=>deleteReaderNote(record);record.block=block;return block;
}
function deleteReaderNote(record){
 const block=record.block;if(!block?.isConnected)return;
 const parent=block.parentElement,previous=block.previousElementSibling,next=block.nextElementSibling,anchor=next?.querySelector('p'),zoom=phone.getBoundingClientRect().height/812,top=anchor?.getBoundingClientRect().top;
 const join=previous?.matches('.reader-section')&&next?.matches('.reader-section[data-note-continuation]')?{paragraph:previous.lastElementChild,offset:previous.lastElementChild.textContent.length}:null;
 const recordIndex=[...noteRecords.keys()].indexOf(record.id);
 block.remove();if(record.id)noteRecords.delete(record.id);
 if(previous?.matches('.reader-section')&&next?.matches('.reader-section[data-note-continuation]')){
  const first=next.firstElementChild;
  if(first?.dataset.noteJoinsPrevious==='true'&&previous.lastElementChild?.matches('p')){previous.lastElementChild.append(...first.childNodes);first.remove();}
  previous.append(...next.childNodes);next.remove();
 }
 if(anchor?.isConnected)programScroll(sc.scrollTop+(anchor.getBoundingClientRect().top-top)/zoom);else updateProgress();
 if(typeof refreshNoteHighlights==='function')refreshNoteHighlights();
 if(typeof refreshAudioNotes==='function')refreshAudioNotes();
 notifyNoteDeleted(()=>{
  if(join?.paragraph.isConnected){join.offset=Math.min(join.offset,join.paragraph.textContent.length);insertNoteBlock(join,block);}else parent.insertBefore(block,next?.parentElement===parent?next:null);
  if(record.id){const entries=[...noteRecords.entries()];entries.splice(Math.max(0,recordIndex),0,[record.id,record]);noteRecords.clear();for(const [id,value] of entries)noteRecords.set(id,value);}
  if(typeof refreshNoteHighlights==='function')refreshNoteHighlights();updateProgress();if(typeof refreshAudioNotes==='function')refreshAudioNotes();
 });
}
function saveNote({keepView=false}={}){
 const value=noteField.value.trim();if(!activeNote||!value)return;
 const session=closeNote();let record=session.record;
 if(record){record.text=value;if(record.onSave)record.onSave(value);else record.block.querySelector('.note-copy').textContent=value;}
 else if(session.context==='audio'){record=createAudioNoteRecord(session,value);}
 else {record={id:'reader-note-'+(++noteSequence),text:value,mode:recap,anchors:session.sharedAnchors??(typeof sharedNoteAnchors==='function'?sharedNoteAnchors(session.anchor,recap?$('#feed'):$('#original')):null),selection:session.selection?{mode:session.selection.mode,start:session.selection.start,end:session.selection.end}:null};noteRecords.set(record.id,record);insertNoteBlock(session.anchor,makeNoteBlock(record));}
 if(typeof refreshNoteHighlights==='function')refreshNoteHighlights();
 noteSaved=true;updateProgress();if(keepView)return;if(record.context==='audio'){record.focusAfterSave?.focus({preventScroll:true});return;}
 const zoom=phone.getBoundingClientRect().height/812,top=record.block.getBoundingClientRect().top;
 programScroll(sc.scrollTop+(top-phone.getBoundingClientRect().top)/zoom-300);
 record.block.querySelector('.note-edit').focus({preventScroll:true});
}
$('#noteConfirm').onclick=saveNote;$('#noteCancel').onclick=()=>{const session=closeNote();if(session)(session.record?.focusAfterSave||(session.context==='audio'?$('#listeningNotes'):$('#notes'))).focus({preventScroll:true});};
$('#notes').setAttribute('aria-label','Создать заметку');$('#notes').onclick=()=>openNote();
// A background tap finishes editing; dragging or scrolling the book keeps it open.
let outsideNoteGesture=null;
const insideNoteEditor=target=>target.closest('#noteComposer,#noteKeyboard');
document.addEventListener('pointerdown',e=>{outsideNoteGesture=activeNote&&!insideNoteEditor(e.target)?{x:e.clientX,y:e.clientY,scroll:sc.scrollTop,moved:false}:null;},true);
document.addEventListener('pointermove',e=>{if(outsideNoteGesture&&Math.hypot(e.clientX-outsideNoteGesture.x,e.clientY-outsideNoteGesture.y)>12)outsideNoteGesture.moved=true;},true);
document.addEventListener('pointercancel',()=>outsideNoteGesture=null,true);
document.addEventListener('click',e=>{
 const gesture=outsideNoteGesture;outsideNoteGesture=null;
 if(!activeNote||!gesture||gesture.moved||insideNoteEditor(e.target)||e.target.closest('#deletionNotice')||Math.abs(sc.scrollTop-gesture.scroll)>2)return;
 e.preventDefault();e.stopImmediatePropagation();
 if(noteField.value.trim())saveNote({keepView:true});else closeNote();
},true);
document.addEventListener('keydown',e=>{if(!activeNote||e.isComposing)return;if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();$('#noteCancel').click();}else if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();e.stopImmediatePropagation();saveNote();}},true);
// The existing example note uses the same editor rather than a second input scenario.
const exampleNote=$('#personalNote');exampleNote.removeAttribute('contenteditable');exampleNote.removeAttribute('role');exampleNote.removeAttribute('aria-label');
const exampleRecord={text:exampleNote.textContent,block:exampleNote.parentElement};exampleNote.classList.add('note-copy');
exampleRecord.block.style.position='relative';const exampleEdit=document.createElement('button');exampleEdit.className='note-action note-edit';exampleEdit.setAttribute('aria-label','Редактировать заметку для себя');exampleEdit.innerHTML=noteIcon('pen');exampleEdit.onclick=()=>openNote(exampleRecord);exampleRecord.block.append(exampleEdit);
exampleRecord.block.classList.add('editable-note-slide');const exampleDelete=document.createElement('button');exampleDelete.className='note-action note-delete';exampleDelete.setAttribute('aria-label','Удалить заметку для себя');exampleDelete.innerHTML=noteIcon('trash');exampleDelete.onclick=()=>deleteReaderNote(exampleRecord);exampleRecord.block.append(exampleDelete);
