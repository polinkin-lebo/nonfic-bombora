'use strict';
// V2 is a separate route; the original prototype and its source text stay intact.
const V2_CHAPTERS=[
 {number:1,title:'Правда об относительности',time:'2 мин'},
 {number:2,title:'Ошибочность спроса и предложения',time:'1 мин'},
 {number:3,title:'Сила бесплатного',time:'1 мин'}
];
let summaryPlayback=false,currentSummaryChapter=1;
const feed=$('#feed');
function chapterHeading(chapter){const section=document.createElement('section');section.className='summary-chapter-heading';section.id='summary-chapter-'+chapter.number;section.dataset.chapter=chapter.number;section.innerHTML='<span class="eyebrow">Глава '+chapter.number+' · '+chapter.time+'</span><h1>'+esc(chapter.title)+'</h1>';return section;}
feed.prepend(chapterHeading(V2_CHAPTERS[0]));
function chapterParagraph(value){const s=document.createElement('section');s.className='reader-section';s.innerHTML='<p>'+esc(value)+'</p>';return s;}
function chapterInsert(title,copy,question){const s=document.createElement('section');s.className='inset-section';s.innerHTML='<div class="card v2-reflection"><h2>'+esc(title)+'</h2><p>'+esc(copy)+'</p><button class="primary v2-note-prompt">'+esc(question)+'</button></div>';s.querySelector('button').onclick=()=>openNote();return s;}
feed.append(chapterHeading(V2_CHAPTERS[1]),
 chapterParagraph('Первая увиденная цена становится якорем. Последующие предложения мы оцениваем относительно неё, даже если исходный ориентир выбран случайно.'),
 chapterInsert('Откуда взялась твоя цена?','Две похожие вещи стоят 900 и 1900 ₽. Какая из них кажется обычной, зависит и от того, какую цену ты увидел первой.','Записать свой пример'),
 chapterParagraph('Однажды принятое решение тоже становится ориентиром. Следующую покупку легко оправдать прошлой, не проверяя заново, нужна ли она тебе сейчас.'),
 chapterParagraph('Практический шаг: до просмотра цен задай свой бюджет. Сравни предложение с альтернативами и полезностью для себя, а не только с зачёркнутой ценой.'));
feed.append(chapterHeading(V2_CHAPTERS[2]),
 chapterParagraph('Нулевая цена меняет выбор сильнее, чем обычная скидка. Слово «бесплатно» притягивает внимание и помогает забыть о времени, усилиях и ненужных покупках.'),
 chapterInsert('Бесплатно — но какой ценой?','До бесплатной доставки не хватает 400 ₽. Добавишь ненужную вещь или заплатишь 150 ₽ за доставку? Сравни итоговую трату.','Записать свой выбор'),
 chapterParagraph('Проверь решение простым вопросом: выбрал бы ты это, если бы предложение стоило совсем немного? Если ответ меняется, возможно, тобой управляет сама нулевая цена.'),
 chapterParagraph('Считай всю стоимость: деньги, внимание и обязательства. Бесплатное предложение полезно, когда решает твою задачу.'));
const endSave=$('#s-4698\\:7290');if(endSave)feed.append(endSave);
function activeSummaryChapter(){const zoom=phone.getBoundingClientRect().height/812,line=phone.getBoundingClientRect().top+200*zoom;let selected=1;for(const h of feed.querySelectorAll('.summary-chapter-heading'))if(h.getBoundingClientRect().top<=line)selected=Number(h.dataset.chapter);return selected;}
function v2ChapterMenu(){sheet('<h2>Главы</h2>'+V2_CHAPTERS.map(c=>'<button class="chapter-item" data-summary-chapter="'+c.number+'" aria-current="'+(currentSummaryChapter===c.number?'true':'false')+'"><small>Глава '+c.number+' · '+c.time+'</small><strong>'+esc(c.title)+'</strong></button>').join(''));document.querySelectorAll('[data-summary-chapter]').forEach(b=>b.onclick=()=>{const n=Number(b.dataset.summaryChapter);closeSheet();if(!recap)switchRecap(true);jumpSummaryChapter(n);});}
chapters=v2ChapterMenu;listeningChapters=v2ChapterMenu;$('#chapter').onclick=v2ChapterMenu;$('#listeningChapter').onclick=v2ChapterMenu;
function jumpSummaryChapter(number){const h=$('#summary-chapter-'+number);if(!h)return;currentSummaryChapter=number;const zoom=phone.getBoundingClientRect().height/812,inset=parseFloat(getComputedStyle(feed).paddingTop);programScroll(sc.scrollTop+(h.getBoundingClientRect().top-phone.getBoundingClientRect().top)/zoom-inset);if(summaryPlayback){audioPosition=readingProgressFraction()*activeAudioDuration();updateMiniPlayer();}}
const oldReadingFraction=readingProgressFraction;
readingProgressFraction=function(){if(!recap)return oldReadingFraction();const p=position();if(resumedReadingProgress?.mode===recap&&Math.abs(p.distance-resumedReadingProgress.distance)<.5)return resumedReadingProgress.fraction;return Math.max(0,Math.min(1,p.distance/Math.max(1,p.total)));};
const oldResumeReading=resumeReadingProgress;
resumeReadingProgress=function(fraction){if(!recap)return oldResumeReading(fraction);seek(fraction*position().total);resumedReadingProgress={fraction,mode:recap,distance:position().distance};updateProgress();};
const baseProgress=updateProgress;
updateProgress=function(){baseProgress();currentSummaryChapter=recap?activeSummaryChapter():1;$('#chapter span:first-child').innerHTML=audioImage('dc7e6.svg')+'Глава '+currentSummaryChapter;$('#listeningChapter span').textContent='Глава '+currentSummaryChapter;if(recap)$('#percent').textContent=Math.round(readingProgressFraction()*100)+'% конспекта';};
$('#seek').oninput=e=>resumeReadingProgress(Number(e.target.value)/10000);
// A fixed paragraph player, matching Figma 4770:28576.
const mini=document.createElement('section');mini.id='summaryMiniPlayer';mini.hidden=true;mini.setAttribute('aria-label','Воспроизведение конспекта');
mini.innerHTML='<div class="mini-surface"><div class="mini-progress"><i></i><input id="miniSeek" type="range" min="0" max="10000" value="0" aria-label="Прогресс воспроизведения конспекта"></div><img class="mini-cover" src="'+asset('ariely-yandex-audio.jpg')+'" alt="Обложка книги"><button id="miniChapter" class="mini-title"><b></b><span></span></button><button id="miniPrevious" aria-label="Предыдущий абзац">'+audioImage('mini-previous.svg')+'</button><button id="miniPause" aria-label="Пауза"><span class="mini-pause-glyph">Ⅱ</span><img src="'+asset('mini-play.svg')+'" hidden alt=""></button><button id="miniNext" aria-label="Следующий абзац">'+audioImage('mini-next.svg')+'</button><button id="miniClose" aria-label="Закрыть воспроизведение">'+audioImage('mini-close.svg')+'</button></div>';
phone.append(mini);
function updateMiniPlayer(){mini.hidden=!summaryPlayback;phone.classList.toggle('summary-playing',summaryPlayback);if(!summaryPlayback)return;const chapter=V2_CHAPTERS[currentSummaryChapter-1];$('#miniChapter b').textContent='Глава '+chapter.number;$('#miniChapter span').textContent=chapter.title;const fraction=Math.max(0,Math.min(1,audioPosition/activeAudioDuration()));$('#miniSeek').value=Math.round(fraction*10000);mini.style.setProperty('--mini-progress',fraction*100+'%');$('#miniPause').setAttribute('aria-label',playing?'Пауза':'Воспроизвести');$('#miniPause .mini-pause-glyph').hidden=!playing;$('#miniPause img').hidden=playing;$('#miniPrevious').disabled=fraction<=0;$('#miniNext').disabled=fraction>=1;}
function startSummaryPlayback(){if(listeningMode)returnToReading({keepReadingPosition:true});summaryPlayback=true;playing=true;paused=false;audioPosition=readingProgressFraction()*activeAudioDuration();updateAudio();updateMiniPlayer();}
function stopSummaryPlayback(){summaryPlayback=false;playing=false;paused=false;updateAudio();updateMiniPlayer();}
const openFullAudio=openListening;
openListening=function(){if(recap){startSummaryPlayback();return;}stopSummaryPlayback();syncSharedNotes();openFullAudio();renderBookAudioNotes();};$('#listen').onclick=openListening;
const switchBeforeV2=switchRecap;
switchRecap=function(on,options={}){const wasAudio=listeningMode;const oldMode=recap;if(summaryPlayback&&!on)stopSummaryPlayback();switchBeforeV2(on,options);if(wasAudio&&on&&oldMode!==on){returnToReading();startSummaryPlayback();}updateProgress();syncSharedNotes();};
$('#miniPause').onclick=()=>{playing=!playing;updateMiniPlayer();};$('#miniClose').onclick=stopSummaryPlayback;$('#miniChapter').onclick=v2ChapterMenu;
function stepSummaryParagraph(direction){const p=position(),at=audioPosition/activeAudioDuration()*p.total;let sum=0;const points=[0];for(const s of p.segments){sum+=s.length;points.push(sum);}const target=direction>0?points.find(n=>n>at+2)??p.total:[...points].reverse().find(n=>n<at-2)??0;audioPosition=target/Math.max(1,p.total)*activeAudioDuration();resumeReadingProgress(target/Math.max(1,p.total));updateMiniPlayer();}
$('#miniPrevious').onclick=()=>stepSummaryParagraph(-1);$('#miniNext').onclick=()=>stepSummaryParagraph(1);$('#miniSeek').oninput=e=>{const fraction=Number(e.target.value)/10000;audioPosition=fraction*activeAudioDuration();resumeReadingProgress(fraction);updateMiniPlayer();};
let lastMiniTick=Date.now();setInterval(()=>{const now=Date.now(),elapsed=Math.min(2,(now-lastMiniTick)/1000);lastMiniTick=now;if(!summaryPlayback||!playing)return;if(sleepUntil&&now>=sleepUntil){playing=false;sleepUntil=null;}else audioPosition=Math.min(activeAudioDuration(),audioPosition+elapsed*audioRate);if(audioPosition>=activeAudioDuration())playing=false;updateMiniPlayer();},1000);
sc.addEventListener('scroll',()=>{updateProgress();if(summaryPlayback)updateMiniPlayer();},{passive:true});
// One note record owns every rendering, including its mirror in the other reading mode.
function allUserNotes(){return [...noteRecords.values(),...audioNoteRecords.values()];}
function readerTarget(record){const target=record.mode===false?feed:$('#original');return target;}
function appendMirroredNote(record,target){const paragraphs=[...target.querySelectorAll('.reader-section')];if(!paragraphs.length)return;const fraction=record.anchorFraction??0,index=Math.min(paragraphs.length-1,Math.floor(fraction*paragraphs.length));const primary=record.block;const block=makeNoteBlock(record);record.block=primary;block.id=record.id+'-mirror-'+target.id;block.classList.add('shared-note-mirror');block.dataset.sharedNote=record.id;paragraphs[index].after(block);record.mirrors.push(block);}
function syncSharedNotes(){
 const records=allUserNotes(),alive=new Set(records.map(r=>r.id));document.querySelectorAll('.shared-note-mirror').forEach(el=>{if(!alive.has(el.dataset.sharedNote))el.remove();});
 for(const record of records){record.mirrors=(record.mirrors||[]).filter(n=>n.isConnected);if(!record.mirrors.length){if(record.context==='audio'){appendMirroredNote(record,feed);appendMirroredNote(record,$('#original'));}else appendMirroredNote(record,readerTarget(record));}for(const block of record.mirrors)block.querySelector('.note-copy').textContent=record.text;}
 if(typeof renderBookAudioNotes==='function')renderBookAudioNotes();
}
const saveBeforeV2=saveNote;
saveNote=function(options={}){const session=activeNote,ratio=readingProgressFraction();saveBeforeV2(options);if(session&&!activeNote){for(const record of allUserNotes())if(record.anchorFraction===undefined)record.anchorFraction=ratio;syncSharedNotes();}};$('#noteConfirm').onclick=saveNote;
const deleteBeforeV2=deleteReaderNote;
deleteReaderNote=function(record){if(record.context==='audio'){for(const block of record.mirrors||[])block.remove();record.mirrors=[];deleteAudioNote(record);return;}for(const block of record.mirrors||[])block.remove();record.mirrors=[];deleteBeforeV2(record);};
const refreshBeforeV2=refreshAudioNotes;
refreshAudioNotes=function(){syncSharedNotes();refreshBeforeV2();};
const refreshCreatedBeforeV2=refreshCreatedAudioNotes;
refreshCreatedAudioNotes=function(id,reveal){syncSharedNotes();refreshCreatedBeforeV2(id,reveal);};
renderBookAudioNotes=function(){audioBookDeck.querySelectorAll('.audio-book-note').forEach(n=>n.remove());for(const record of allUserNotes()){const page=document.createElement('article');page.className='audio-book-note';page.dataset.audioNotePage=record.id;renderCreatedAudioNote(page,record);const card=page.querySelector('.note-card');card.querySelector('.note-edit').onclick=e=>{e.stopPropagation();openNote({text:record.text,context:'audio',onSave:value=>{record.text=value;if(record.block)record.block.querySelector('.note-copy').textContent=value;syncSharedNotes();},focusAfterSave:e.currentTarget},null,{context:'audio'});};card.querySelector('.note-delete').onclick=e=>{e.stopPropagation();deleteReaderNote(record);};audioBookDeck.append(page);}};
// No demo notes in the personal audiobook lane: only the reader's saved notes.
showControls(true);updateProgress();document.fonts.ready.then(updateProgress);
