'use strict';
const audioNoteRecords=new Map();let audioNoteSequence=0;
const audioBookDeck=document.createElement('div');audioBookDeck.id='audioBookDeck';audioBookDeck.setAttribute('role','region');audioBookDeck.setAttribute('aria-label','Обложка и заметки аудиокниги');audioBookDeck.tabIndex=0;
const audioCoverStack=$('.listening-cover-stack'),audioRemaining=$('#listeningRemaining');
$('.listening-cover-area').prepend(audioBookDeck);audioBookDeck.append(audioCoverStack);listeningScreen.insertBefore(audioRemaining,$('.listening-actions'));
function audioEntryKey(entry){return entry?.kind==='cover'?'audio-cover':entry?.kind==='notes'?entry.noteKey:entry?.kind==='audio-note'?entry.record.id:entry?.source?.closest('section')?.id+':'+entry?.kind;}
function addAudioNoteEntries(){for(const record of audioNoteRecords.values()){const index=audioDeckEntries.findIndex(entry=>audioEntryKey(entry)===record.afterEntry);const last=audioDeckEntries.findIndex(entry=>entry.kind==='save');const position=Math.max(0,index)+1;audioDeckEntries.splice(last<0?position:Math.min(position,last),0,{kind:'audio-note',record,label:'Моя заметка'});}}
function renderCreatedAudioNote(container,record,fullscreen=false){
 const card=document.createElement('div');card.className='note-card audio-created-note';card.dataset.audioNote=record.id;
 card.innerHTML='<div class="note-label">Моя заметка</div><p class="note-copy"></p><button class="note-action note-edit" aria-label="Редактировать аудиозаметку">'+noteIcon('pen')+'</button><button class="note-action note-delete" aria-label="Удалить аудиозаметку">'+noteIcon('trash')+'</button>';
 card.querySelector('.note-copy').textContent=record.text;card.querySelector('.note-edit').onclick=e=>{e.stopPropagation();record.focusAfterSave=e.currentTarget;openNote(record,null,{context:'audio'});};card.querySelector('.note-delete').onclick=e=>{e.stopPropagation();deleteAudioNote(record);};container.append(card);
 if(fullscreen)card.classList.add('full-audio-note');
}
function renderBookAudioNotes(){
 audioBookDeck.querySelectorAll('.audio-book-note').forEach(node=>node.remove());
 for(const record of audioNoteRecords.values()){const page=document.createElement('article');page.className='audio-book-note';page.dataset.audioNotePage=record.id;page.setAttribute('aria-label','Моя аудиозаметка');renderCreatedAudioNote(page,record);audioBookDeck.append(page);}
}
function refreshCreatedAudioNotes(id=null,reveal=false){
 const wasFull=!audioFullscreen.hidden,previousIndex=audioDeckIndex;
 if(wasFull)closeAudioFullscreen();
 for(const item of audioSourceObservers)item.observer.disconnect();audioSourceObservers.length=0;
 audioDeckBuilt=false;audioDeckEntries.length=0;audioDeck.replaceChildren();buildAudioDeck();renderBookAudioNotes();
 const index=id?audioDeckEntries.findIndex(entry=>entry.record?.id===id):-1;audioDeckIndex=index>=0?index:Math.min(previousIndex,audioDeckEntries.length-1);
 if(wasFull)openAudioFullscreen(audioDeckIndex);
 if(reveal&&id){
  if(recap&&!wasFull)audioDeck.scrollTo({left:audioDeckOffset(audioDeckIndex),behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'});
  else if(!recap){const page=audioBookDeck.querySelector('[data-audio-note-page="'+id+'"]');if(page)audioBookDeck.scrollTo({left:page.offsetLeft-16,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'});}
 }else if(!wasFull)audioDeck.scrollLeft=audioDeckOffset(audioDeckIndex);
 const record=audioNoteRecords.get(id),root=wasFull?audioFullPages:recap?audioDeck:audioBookDeck;
 if(record)record.focusAfterSave=root.querySelector('[data-audio-note="'+id+'"] .note-edit');
 requestAnimationFrame(refreshAudioPreviews);
}
function createAudioNoteRecord(session,text){
 const record={id:'audio-note-'+(++audioNoteSequence),text,context:'audio',afterEntry:session.afterEntry};
 record.onSave=()=>refreshCreatedAudioNotes(record.id,true);audioNoteRecords.set(record.id,record);refreshCreatedAudioNotes(record.id,true);return record;
}
function deleteAudioNote(record){
 const entries=[...audioNoteRecords],index=entries.findIndex(([id])=>id===record.id);audioNoteRecords.delete(record.id);refreshCreatedAudioNotes();
 notifyNoteDeleted(()=>{const restored=[...audioNoteRecords];restored.splice(Math.max(0,index),0,[record.id,record]);audioNoteRecords.clear();for(const [id,value]of restored)audioNoteRecords.set(id,value);refreshCreatedAudioNotes(record.id,true);});
}
$('#listeningNotes').onclick=()=>{buildAudioDeck();openNote(null,null,{context:'audio',audioMode:recap,afterEntry:audioEntryKey(audioDeckEntries[audioDeckIndex])});};
$('#listeningBookmark').onclick=()=>{$('#bookmark').click();$('#listeningBookmark').setAttribute('aria-pressed',$('#bookmark').getAttribute('aria-pressed'));};
const updateListeningBeforeNotes=updateListening;
updateListening=function(){updateListeningBeforeNotes();audioBookDeck.hidden=recap;audioRemaining.hidden=false;$('#listeningBookmark').setAttribute('aria-pressed',$('#bookmark').getAttribute('aria-pressed'));};
// Horizontal native touch scrolling plus mouse dragging; vertical note text stays scrollable.
let bookNoteDrag=null,bookNoteLastDrag=0;
audioBookDeck.addEventListener('pointerdown',e=>{if(e.pointerType==='touch'||e.button!==0||e.target.closest('button:not(.audio-info-choice):not(.audio-info-circle-pair):not(.audio-info-cups):not(.audio-info-video)'))return;bookNoteDrag={id:e.pointerId,x:e.clientX,y:e.clientY,left:audioBookDeck.scrollLeft,moved:false,zoom:phone.getBoundingClientRect().height/812};});
audioBookDeck.addEventListener('pointermove',e=>{const g=bookNoteDrag;if(!g||g.id!==e.pointerId)return;const dx=e.clientX-g.x,dy=e.clientY-g.y;if(!g.moved&&Math.abs(dy)>16&&Math.abs(dy)>Math.abs(dx)){bookNoteDrag=null;return;}if(!g.moved&&Math.abs(dx)>12&&Math.abs(dx)>Math.abs(dy)*1.6){g.moved=true;audioBookDeck.classList.add('dragging');audioBookDeck.setPointerCapture(e.pointerId);}if(g.moved){e.preventDefault();audioBookDeck.scrollLeft=g.left-dx/g.zoom;}});
for(const event of ['pointerup','pointercancel','lostpointercapture'])audioBookDeck.addEventListener(event,()=>{if(bookNoteDrag?.moved){bookNoteLastDrag=Date.now();audioBookDeck.classList.remove('dragging');}bookNoteDrag=null;});
audioBookDeck.addEventListener('click',e=>{if(Date.now()-bookNoteLastDrag<300){e.preventDefault();e.stopImmediatePropagation();}},true);
audioBookDeck.addEventListener('dragstart',e=>e.preventDefault());
updateListening();
