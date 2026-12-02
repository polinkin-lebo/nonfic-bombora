'use strict';
// V2 is a separate route; the original prototype and its source text stay intact.
const V2_CHAPTERS=[
 {number:1,title:'Правда об относительности',time:'2 мин'},
 {number:2,title:'Ошибочность спроса и предложения',time:'1 мин'},
 {number:3,title:'Сила бесплатного',time:'1 мин'}
];
let summaryPlayback=false,currentSummaryChapter=1;
const feed=$('#feed');
function chapterHeading(chapter){const section=document.createElement('section');section.className='summary-chapter-heading';section.id='summary-chapter-'+chapter.number;section.dataset.chapter=chapter.number;section.innerHTML='<span class="eyebrow">Глава '+chapter.number+'</span><h1>'+esc(chapter.title)+'</h1>';return section;}
// Keep existing card instances and handlers for the enriched book.
const sourceCards=new Map([...feed.children].filter(n=>n.dataset.node).map(n=>[n.dataset.node,n]));
const unusedCards=document.createElement('div');unusedCards.hidden=true;unusedCards.id='legacyCards';phone.append(unusedCards);
for(const n of [...feed.children])unusedCards.append(n);
// V2 inserts use the current Figma layout, retaining the existing interactive nodes.
function insertEyebrow(value){const p=document.createElement('p');p.className='eyebrow';p.textContent=value;return p;}
const bookChoice=sourceCards.get('4698:7123').querySelector('.card');
bookChoice.classList.add('v2-insert-card','v2-choice-card');bookChoice.prepend(insertEyebrow('ТВОЙ ВЫБОР'));
bookChoice.querySelector('.description').textContent='Представь, что тебе нужна подписка. Выбери до того, как узнаешь результат';bookChoice.querySelector('.small')?.remove();
const bookIllustration=sourceCards.get('4698:7175').querySelector('.card');
bookIllustration.classList.add('v2-insert-card','v2-illustration-card');bookIllustration.prepend(insertEyebrow('СХЕМА К ГЛАВЕ'));
bookIllustration.querySelector('.description').textContent='Сравнение меняет не только выбор — оно может менять само восприятие';
const illusion=bookIllustration.querySelector('#illusion');illusion.classList.add('book-illusion');
illusion.innerHTML='<img src="'+asset('2dbf0.svg')+'" width="99" height="88" alt="Круг среди маленьких соседей"><img src="'+asset('51444.svg')+'" width="117" height="106" alt="Такой же круг среди больших соседей">';
bookIllustration.querySelector('.illustration-note').innerHTML='Оба цветных круга одинаковые.<br>Попробуй мысленно убрать соседей';bookIllustration.querySelector('.small')?.remove();
const bookVideo=sourceCards.get('4698:7197').querySelector('.card');bookVideo.classList.add('v2-insert-card','v2-video-card');bookVideo.prepend(insertEyebrow('ВИДЕО ПО ТЕМЕ'));
bookVideo.querySelector('.video-play img').src=asset('b63c9.svg');
bookVideo.querySelector('.video-description').textContent='Оптические иллюзии, решения и знакомый пример с подпиской';
for(const extra of bookVideo.querySelectorAll('.primary,.source-link'))unusedCards.append(extra);
const bookCoffee=sourceCards.get('4698:7211').querySelector('.card');bookCoffee.classList.add('v2-insert-card','v2-coffee-card');
const coffeeTrigger=bookCoffee.querySelector('#coffeeExample'),cups=coffeeTrigger.querySelector('.cups'),coffeeDescription=bookCoffee.querySelector('.coffee-description');
coffeeTrigger.replaceChildren(cups);const coffeeHeading=document.createElement('h2');coffeeHeading.textContent='Почему большой кофе так выгоден?';
bookCoffee.replaceChildren(insertEyebrow('СХЕМА К ГЛАВЕ'),coffeeHeading,coffeeTrigger,coffeeDescription);

function chapterParagraph(value){const s=document.createElement('section');s.className='reader-section';s.innerHTML='<p>'+esc(value)+'</p>';return s;}
function compactInsert(html){const s=document.createElement('section');s.className='inset-section compact-insert';s.innerHTML='<div class="card">'+html+'</div>';return s;}
V2_CHAPTERS[1].title='Недостатки модели спроса и предложения';
V2_CHAPTERS[2].title='Чего стоят нулевые издержки — почему, не платя ничего, мы платим слишком много';
const summaryChoice=compactInsert('<span class="eyebrow">ТВОЙ ВЫБОР</span><h2>Что бы ты выбрал?</h2><p>Представь, что тебе нужна подписка. Выбери до того, как узнаешь результат</p><div class="options">'+[['Электронная','$59'],['Печатная','$125'],['Печатная + электронная','$125']].map(([label,price])=>'<button class="choice" aria-pressed="false"><span>'+label+'</span><b>'+price+'</b></button>').join('')+'</div>');
summaryChoice.querySelectorAll('.choice').forEach(button=>button.onclick=()=>{const selected=button.getAttribute('aria-pressed')!=='true';summaryChoice.querySelectorAll('.choice').forEach(b=>b.setAttribute('aria-pressed','false'));button.setAttribute('aria-pressed',String(selected));});
const anchorCard=compactInsert('<span class="eyebrow">КАК РАБОТАЕТ ЯКОРЬ</span><h2>Первая цена задаёт мерку</h2><p>А без старой цены ты купил бы эту вещь?</p><div class="price-tags"><div><del>9 990 ₽</del><b>4 990 ₽</b></div><div><b>4 990 ₽</b></div></div>');
anchorCard.classList.add('anchor-insert');
const deliveryCard=compactInsert('<div class="delivery-question"><span class="eyebrow">МИНИ-ОПЫТ</span><h2>Доставка бесплатная.<br>Покупка тоже?</h2><p>В корзине 1 200 ₽. До бесплатной доставки не хватает 400 ₽. Что ты сделаешь?</p><div class="options"><button class="choice"><span>Добавить товар</span><b>400 ₽</b></button><button class="choice"><span>Оплатить доставку</span><b>150 ₽</b></button></div></div><div class="delivery-result" hidden><span class="eyebrow">ПОЛНАЯ СТОИМОСТЬ</span><h2>Бесплатно — на 250 ₽ дороже</h2><p>С товаром: 1 200 + 400 = 1 600 ₽<br>С доставкой: 1 200 + 150 = 1 350 ₽</p><p>Лишняя покупка обходится дороже доставки</p><button class="primary delivery-reset">Посчитать ещё раз</button></div>');
deliveryCard.classList.add('delivery-insert');
deliveryCard.querySelectorAll('.delivery-question button').forEach(b=>b.onclick=()=>{deliveryCard.querySelector('.delivery-question').hidden=true;deliveryCard.querySelector('.delivery-result').hidden=false;});
deliveryCard.querySelector('.delivery-reset').onclick=()=>{deliveryCard.querySelector('.delivery-question').hidden=false;deliveryCard.querySelector('.delivery-result').hidden=true;};
feed.append(chapterHeading(V2_CHAPTERS[0]),chapterParagraph('Мы выбираем относительно соседних вариантов. Печатная подписка Economist за $125 делает комплект за те же деньги привлекательнее, хотя человеку могла быть нужна только электронная версия за $59.'),summaryChoice,
 chapterHeading(V2_CHAPTERS[1]),chapterParagraph('Даже случайный ориентир может стать якорем цены. Потом мы сравниваем с ним новые предложения и повторяем прошлый выбор, принимая привычку за собственное предпочтение.'),anchorCard,
 chapterHeading(V2_CHAPTERS[2]),chapterParagraph('Слово «бесплатно» заставляет забыть об издержках. Мы можем выбрать ненужную вещь или потратить больше ради нулевой цены — поэтому важно считать полную стоимость решения.'),deliveryCard,
 chapterParagraph('Дополнительные примеры с угощением показывают ещё одну сторону контекста: цена может менять то, как мы понимаем сам обмен. В одном случае человек думает о покупке, в другом — о совместном угощении и о том, сколько останется другим.'));
const updatedBookText=["Но я абсолютно точно знал, что вариант двойной подписки за 125 долларов был гораздо лучше, чем вариант только бумажной подписки за те же 125 долларов.", "Фактически, анализируя только эти два варианта, вы можете прийти к заключению, что подписка на электронную версию становится для вас бесплатной. Мне даже показалось, что они кричат мне с берегов Темзы: «Отличная сделка! Давай, не мешкай! Вперед!» Должен признаться, что, если бы вопрос подписки был для меня актуальным, я выбрал бы вариант с подпиской на оба типа издания. Позднее, когда я протестировал эффект этого объявления на достаточно большой группе, подавляющее большинство участников выбирало этот же вариант.", "Так что же произошло? Давайте для начала сделаем важное заключение: большинство людей не знают, что им нужно на самом деле, пока не увидят вещи в определенном контексте. Мы не знаем, какой велосипед выбрать, — но лишь пока не увидим чемпиона Tour de France, крутящего педали определенной модели. Мы не знаем, какие наушники стоит приобрести, — пока не заметим, что некие наушники звучат лучше, чем предыдущие. Часто мы даже не знаем, каким путем пойти в жизни, — но только пока не увидим, что наш родственник или друг делает что-то, чем, по нашему мнению, стоит заняться и нам самим. Все относительно, и в этом вся соль. Подобно пилоту приземляющегося в темноте самолета, мы хотим видеть огни посадочной полосы, указывающие нам место, где шасси должны коснуться земли.", "В случае с Economist выбор между вариантом электронной или печатной подписки мог бы занять некоторое время. Мышление — сложный и не всегда приятный процесс. Поэтому маркетологи из Economist предложили нам вариант, позволяющий не задумываться: вариант печатной и электронной подписки в одном пакете выглядит заведомо лучше, чем только печатная подписка.", "Гении из Economist — не единственные люди, понимающие важность относительности. Давайте рассмотрим историю Сэма, продавца телевизоров. Когда он выставляет несколько моделей телевизоров на полку рядом друг с другом, то играет с нами в ту же игру.", "Panasonic с диагональю 36 дюймов за 690 долларов.", "Toshiba с диагональю 42 дюйма за 850 долларов.", "Philips с диагональю 50 дюймов за 1480 долларов."];
// Split the existing paragraph at the insertion boundary without changing the author's text.
updatedBookText.splice(2,1,...updatedBookText[2].split(/ (?=Часто мы даже)/));
updatedBookText.unshift(...["Но каким же образом они пытались мной манипулировать? Подозреваю, что маркетинговые гении из Economist знали кое-что важное о человеческом поведении: люди редко делают свой выбор, руководствуясь абсолютными категориями. Внутри нас нет встроенного инструмента, измеряющего абсолютную ценность той или иной вещи. Мы концентрируемся на преимуществах одного варианта над другим и в соответствии с ними сравниваем ценность каждого из вариантов (к примеру, мы не знаем истинной ценности шестицилиндрового мотора, однако можем предположить, что он стоит дороже четырехцилиндрового).", "В случае с Economist мне было бы сложно понять, насколько ценность варианта с электронной подпиской за 59 долларов выше ценности варианта с бумажной подпиской за 125."]);
$('#original').replaceChildren();
const insertAfter=new Map([[2,['4698:7123',20]],[3,['4698:7175',40]],[4,['4698:7197',65]],[5,['4698:7211',85]]]);
updatedBookText.forEach((value,i)=>{const prose=chapterParagraph(value);prose.classList.add('original-section');prose.querySelector('p').id=i?'original-p-'+i:'original-start';$('#original').append(prose);const insert=insertAfter.get(i);if(insert){const block=sourceCards.get(insert[0]);block.classList.add('original-insert');block.dataset.level=insert[1];$('#original').append(block);}});
function activeSummaryChapter(){const zoom=phone.getBoundingClientRect().height/812,line=phone.getBoundingClientRect().top+200*zoom;let selected=1;for(const h of feed.querySelectorAll('.summary-chapter-heading'))if(h.getBoundingClientRect().top<=line)selected=Number(h.dataset.chapter);return selected;}
function v2ChapterMenu(){sheet('<h2>Главы</h2>'+V2_CHAPTERS.map(c=>'<button class="chapter-item" data-summary-chapter="'+c.number+'" aria-current="'+(currentSummaryChapter===c.number?'true':'false')+'"><small>Глава '+c.number+' · '+c.time+'</small><strong>'+esc(c.title)+'</strong></button>').join(''));document.querySelectorAll('[data-summary-chapter]').forEach(b=>b.onclick=()=>{const n=Number(b.dataset.summaryChapter);closeSheet();if(!recap)switchRecap(true);jumpSummaryChapter(n);});}
chapters=v2ChapterMenu;listeningChapters=v2ChapterMenu;$('#chapter').onclick=v2ChapterMenu;$('#listeningChapter').onclick=v2ChapterMenu;
function jumpSummaryChapter(number){const h=$('#summary-chapter-'+number);if(!h)return;currentSummaryChapter=number;const zoom=phone.getBoundingClientRect().height/812,inset=parseFloat(getComputedStyle(feed).paddingTop);programScroll(sc.scrollTop+(h.getBoundingClientRect().top-phone.getBoundingClientRect().top)/zoom-inset);if(summaryPlayback){audioPosition=readingProgressFraction()*activeAudioDuration();updateMiniPlayer();}}
// Every progress bar uses the same location in the active feed, including its inserts.
// Exclude the movable header inset so showing/hiding the panels does not shift progress.
function readingScrollRange(){
 const root=recap?feed:$('#original'),inset=parseFloat(getComputedStyle(root).paddingTop);
 return{inset,extent:Math.max(0,sc.scrollHeight-sc.clientHeight-inset)};
}
function sharedChapterTimings(){
 const weights=V2_CHAPTERS.map(c=>Number.parseFloat(c.time)||1),total=weights.reduce((a,b)=>a+b,0);let start=0;
 return V2_CHAPTERS.map((chapter,i)=>{const entry={number:chapter.number,start,end:start+weights[i]/total};start=entry.end;return entry;});
}
function sharedChapterPosition(value){
 const fraction=Math.max(0,Math.min(1,value)),chapters=sharedChapterTimings();
 const chapter=chapters.find(c=>fraction<c.end)||chapters.at(-1);
 return{...chapter,local:Math.max(0,Math.min(1,(fraction-chapter.start)/(chapter.end-chapter.start)))};
}
function summaryScrollChapters(range){
 const zoom=phone.getBoundingClientRect().height/812,top=phone.getBoundingClientRect().top;
 const rows=sharedChapterTimings().map(c=>{const heading=$('#summary-chapter-'+c.number);return{...c,scroll:Math.max(0,Math.min(range.extent,sc.scrollTop+(heading.getBoundingClientRect().top-top)/zoom-range.inset-200))};});
 rows[0].scroll=0;return rows.map((row,i)=>({...row,scrollEnd:rows[i+1]?.scroll??range.extent}));
}
readingProgressFraction=function(){
 const range=readingScrollRange();if(!range.extent)return 0;
 const at=Math.max(0,Math.min(range.extent,sc.scrollTop-range.inset));
 if(!recap)return at/range.extent;
 const rows=summaryScrollChapters(range),chapter=[...rows].reverse().find(c=>at>=c.scroll)||rows[0];
 const local=(at-chapter.scroll)/Math.max(1,chapter.scrollEnd-chapter.scroll);
 return Math.max(0,Math.min(1,chapter.start+local*(chapter.end-chapter.start)));
};
resumeReadingProgress=function(value){
 const fraction=Math.max(0,Math.min(1,Number(value))),range=readingScrollRange();let offset=fraction*range.extent;
 if(recap){const chapter=sharedChapterPosition(fraction),row=summaryScrollChapters(range).find(c=>c.number===chapter.number);offset=row.scroll+chapter.local*(row.scrollEnd-row.scroll);}
 resumedReadingProgress=null;
 programScroll(fraction>0?range.inset+offset:0);updateProgress();
};
seekListening=function(seconds){
 const duration=activeAudioDuration(),fraction=Math.max(0,Math.min(1,seconds/duration));
 if(fraction===1)playing=false;
 resumeReadingProgress(fraction);audioPosition=fraction*duration;
 updateListening();updateMiniPlayer();
};
const baseProgress=updateProgress;
updateProgress=function(){
 baseProgress();const fraction=readingProgressFraction();
 currentSummaryChapter=sharedChapterPosition(fraction).number;
 $('#chapter span:first-child').innerHTML=audioImage('dc7e6.svg')+'Глава '+currentSummaryChapter;
 $('#listeningChapter span').textContent='Глава '+currentSummaryChapter;
 $('#seek').value=Math.round(fraction*10000);$('#progress').style.setProperty('--value',fraction*100+'%');
 $('#percent').textContent=Math.round(fraction*100)+(recap?'% конспекта':'% книги');
 $('#pagesLeft').textContent='ещё '+Math.max(0,Math.ceil(8*(1-fraction)))+' стр';
 if(!listeningMode)audioPosition=fraction*activeAudioDuration();
 updateListening();updateMiniPlayer();
};
$('#seek').oninput=e=>resumeReadingProgress(Number(e.target.value)/10000);
// Summary audio stays in the text, with the paragraph player from 4846:33804.
const mini=document.createElement('section');mini.id='summaryMiniPlayer';mini.hidden=true;mini.setAttribute('aria-label','Воспроизведение конспекта');
mini.innerHTML='<div class="mini-seek"><input id="miniSeek" type="range" min="0" max="10000" step="1" value="0" aria-label="Прогресс аудиоконспекта"></div><button id="miniClose" aria-label="Закрыть воспроизведение">'+audioImage('c75cc.svg')+'</button><div class="mini-surface"><div class="mini-progress" aria-hidden="true"><i></i></div><div class="mini-controls"><button id="miniNotes" aria-label="Создать заметку">'+audioImage('88e80.svg')+'</button><span class="mini-speed">1.2x</span><span class="mini-inactive">'+audioImage('mini-previous.svg')+'</span><button id="miniPause" aria-label="Пауза"></button><span class="mini-inactive">'+audioImage('mini-next.svg')+'</span><span class="mini-inactive">'+audioImage('92fcb.svg')+'</span><span class="mini-inactive">'+audioImage('bd4a4.svg')+'</span></div></div>';
phone.append(mini);
let miniSeeking=false;
const miniSeek=$('#miniSeek');
miniSeek.oninput=()=>{
 seekListening(Number(miniSeek.value)/10000*activeAudioDuration());
};
miniSeek.addEventListener('pointerdown',()=>{miniSeeking=true;mini.classList.add('seeking');});
function finishMiniSeek(){miniSeeking=false;mini.classList.remove('seeking');}
window.addEventListener('pointerup',finishMiniSeek);
window.addEventListener('pointercancel',finishMiniSeek);
function updateMiniPlayer(){mini.hidden=!summaryPlayback;phone.classList.toggle('summary-playing',summaryPlayback);if(!summaryPlayback)return;const fraction=Math.max(0,Math.min(1,audioPosition/activeAudioDuration()));mini.style.setProperty('--mini-progress',fraction*100+'%');miniSeek.value=Math.round(fraction*10000);miniSeek.setAttribute('aria-valuetext',Math.round(fraction*100)+'%');$('#miniPause').setAttribute('aria-label',playing?'Пауза':'Воспроизвести');$('#miniPause').innerHTML=audioImage(playing?'63b76.svg':'a23fc.svg');}
function startSummaryPlayback(){const fraction=listeningMode?audioPosition/activeAudioDuration():readingProgressFraction();if(listeningMode)returnToReading({keepReadingPosition:true});const starting=!summaryPlayback;summaryPlayback=true;playing=true;paused=false;updateMiniPlayer();if(starting)seekListening(fraction*activeAudioDuration());updateAudio();updateProgress();}
function stopSummaryPlayback(){summaryPlayback=false;playing=false;paused=false;updateAudio();updateMiniPlayer();updateProgress();updateOriginalAssist();}
const openFullAudio=openListening;
openListening=function(){if(recap){startSummaryPlayback();return;}const entering=!listeningMode;if(summaryPlayback)stopSummaryPlayback();syncSharedNotes();openFullAudio();renderBookAudioNotes();if(entering)audioBookDeck.scrollLeft=0;};$('#listen').onclick=openListening;
const switchBeforeV2=switchRecap;
switchRecap=function(on,options={}){selectReadingMode(on?'summary':bookMode,options);};
$('#miniPause').onclick=()=>{playing=!playing;updateMiniPlayer();};$('#miniClose').onclick=stopSummaryPlayback;$('#miniNotes').onclick=()=>openNote(null,null,{audioSnapshot:true});
let lastMiniTick=Date.now();setInterval(()=>{const now=Date.now(),elapsed=Math.min(2,(now-lastMiniTick)/1000);lastMiniTick=now;if(!summaryPlayback||!playing||miniSeeking)return;if(sleepUntil&&now>=sleepUntil){playing=false;sleepUntil=null;}else seekListening(audioPosition+elapsed*audioRate);if(audioPosition>=activeAudioDuration())playing=false;updateMiniPlayer();},1000);
sc.addEventListener('scroll',()=>{updateProgress();if(summaryPlayback)updateMiniPlayer();},{passive:true});
// One note record owns every rendering, including its mirror in the other reading mode.
function allUserNotes(){return [...noteRecords.values(),...audioNoteRecords.values()];}
function sharedNoteParagraphs(root){return [...root.querySelectorAll('.reader-section p')];}
function sharedNoteTextOffset(paragraphs,anchor){
 let offset=0;for(const p of paragraphs){if(p===anchor.paragraph)return offset+Math.min(p.textContent.length,anchor.offset);offset+=p.textContent.length;}
 return offset;
}
function sentenceAnchorAt(paragraphs,value){
 let remaining=Math.max(0,value);
 for(let i=0;i<paragraphs.length;i++){
  const paragraph=paragraphs[i],copy=paragraph.textContent;
  if(remaining>copy.length&&i<paragraphs.length-1){remaining-=copy.length;continue;}
  const at=Math.min(copy.length,remaining);
  const sentences=typeof Intl.Segmenter==='function'?[...new Intl.Segmenter('ru',{granularity:'sentence'}).segment(copy)]:[...copy.matchAll(/[^.!?…]+[.!?…]+[»”"\)]*\s*|.+$/gu)].map(m=>({index:m.index,segment:m[0]}));
  const sentence=sentences.find(part=>part.index+part.segment.length>=at);
  return{paragraph,offset:sentence?sentence.index+sentence.segment.length:copy.length};
 }
 return null;
}
function chapterParagraphs(chapter){
 let current=1;const result=[];
 for(const section of feed.children){if(section.matches('.summary-chapter-heading'))current=Number(section.dataset.chapter);else if(current===chapter&&section.matches('.reader-section'))result.push(...section.querySelectorAll('p'));}
 return result;
}
function summaryParagraphChapter(paragraph){
 for(const c of V2_CHAPTERS)if(chapterParagraphs(c.number).includes(paragraph))return c.number;
 return sharedChapterPosition(readingProgressFraction()).number;
}
function sharedNoteAnchors(anchor,source,progress=readingProgressFraction()){
 if(!anchor)return null;
 const sourceParagraphs=sharedNoteParagraphs(source),sourceOffset=sharedNoteTextOffset(sourceParagraphs,anchor);
 const target=source===feed?$('#original'):feed;
 let chapter=sharedChapterPosition(progress);
 if(source===feed){
  const number=summaryParagraphChapter(anchor.paragraph),timing=sharedChapterTimings().find(c=>c.number===number),paragraphs=chapterParagraphs(number);
  const local=sharedNoteTextOffset(paragraphs,anchor)/Math.max(1,paragraphs.reduce((sum,p)=>sum+p.textContent.length,0));
  chapter={...timing,local};
 }
 const targetParagraphs=source===feed?sharedNoteParagraphs(target):chapterParagraphs(chapter.number);
 const targetLength=targetParagraphs.reduce((sum,p)=>sum+p.textContent.length,0);
 const targetFraction=source===feed?chapter.start+chapter.local*(chapter.end-chapter.start):chapter.local;
 const targetAnchor=sentenceAnchorAt(targetParagraphs,targetFraction*targetLength);
 return{[source.id]:sourceOffset,[target.id]:targetAnchor?sharedNoteTextOffset(sharedNoteParagraphs(target),targetAnchor):0,chapter:chapter.number};
}
function removeSharedNoteBlock(block){
 const previous=block.previousElementSibling,next=block.nextElementSibling;block.remove();
 if(previous?.matches('.reader-section')&&next?.matches('.reader-section[data-note-continuation]')){
  const first=next.firstElementChild;
  if(first?.dataset.noteJoinsPrevious==='true'&&previous.lastElementChild?.matches('p')){previous.lastElementChild.append(...first.childNodes);first.remove();}
  previous.append(...next.childNodes);next.remove();
 }
}
function appendMirroredNote(record,target){
 const paragraphs=sharedNoteParagraphs(target);if(!paragraphs.length)return;
 const length=paragraphs.reduce((sum,p)=>sum+p.textContent.length,0);
 const offset=record.anchors?.[target.id]??(record.anchorFraction??0)*length;
 const anchor=sentenceAnchorAt(paragraphs,offset);if(!anchor)return;
 const primary=record.block,block=makeNoteBlock(record);record.block=primary;
 block.id=record.id+'-mirror-'+target.id;block.classList.add('shared-note-mirror');
 block.dataset.sharedNote=record.id;block.dataset.readingMode=target===feed?'summary':'original';
 insertNoteBlock(anchor,block);record.mirrors.push(block);
}
// Freeze an audio note's location when the editor opens, while playback may continue.
const openNoteBeforeSharedAnchors=openNote;
openNote=function(record=null,selection=null,options={}){
 const audio=!record&&(options.context==='audio'||options.audioSnapshot),fraction=audioPosition/activeAudioDuration();
 let anchor=null;
 if(audio){if(recap){const chapter=sharedChapterPosition(fraction),paragraphs=chapterParagraphs(chapter.number),length=paragraphs.reduce((sum,p)=>sum+p.textContent.length,0);anchor=sentenceAnchorAt(paragraphs,chapter.local*length);}else anchor=noteInsertionAnchor();}
 const anchors=audio?sharedNoteAnchors(anchor,recap?feed:$('#original'),fraction):null;
 openNoteBeforeSharedAnchors(record,selection,options);
 if(audio&&activeNote){activeNote.sharedAnchors=anchors;activeNote.audioFraction=fraction;activeNote.freezeAudioAnchor=true;if(options.audioSnapshot)activeNote.anchor=anchor;}
};
function syncSharedNotes(){
 const records=allUserNotes(),alive=new Set(records.map(r=>r.id));
 document.querySelectorAll('.shared-note-mirror').forEach(el=>{if(!alive.has(el.dataset.sharedNote))removeSharedNoteBlock(el);});
 for(const record of records){
  record.mirrors=(record.mirrors||[]).filter(n=>n.isConnected);
  for(const root of [feed,$('#original')]){
   if(record.block?.parentElement!==root&&!record.mirrors.some(n=>n.parentElement===root))appendMirroredNote(record,root);
  }
  for(const block of [record.block,...record.mirrors]){const copy=block?.querySelector('.note-copy');if(copy)copy.textContent=record.text;}
 }
 renderBookAudioNotes();
}
// Set the source location before the first render, so audio notes do not default to the beginning.
createAudioNoteRecord=function(session,value){
 const record={id:'audio-note-'+(++audioNoteSequence),text:value,context:'audio',afterEntry:session.afterEntry,anchorFraction:Math.max(0,Math.min(1,session.audioFraction??audioPosition/activeAudioDuration())),anchors:session.sharedAnchors??sharedNoteAnchors(noteInsertionAnchor(),recap?feed:$('#original'))};
 record.onSave=()=>refreshCreatedAudioNotes(record.id,true);
 audioNoteRecords.set(record.id,record);refreshCreatedAudioNotes(record.id,true);return record;
};
const saveBeforeV2=saveNote;
saveNote=function(options={}){const session=activeNote,ratio=readingProgressFraction();saveBeforeV2(options);if(session&&!activeNote){for(const record of allUserNotes())if(record.anchorFraction===undefined)record.anchorFraction=session.audioFraction??ratio;syncSharedNotes();}};$('#noteConfirm').onclick=saveNote;
const deleteBeforeV2=deleteReaderNote;
deleteReaderNote=function(record){if(record.context==='audio'){for(const block of record.mirrors||[])removeSharedNoteBlock(block);record.mirrors=[];deleteAudioNote(record);return;}for(const block of record.mirrors||[])removeSharedNoteBlock(block);record.mirrors=[];deleteBeforeV2(record);};
const refreshBeforeV2=refreshAudioNotes;
refreshAudioNotes=function(){syncSharedNotes();renderBookAudioNotes();};
const refreshCreatedBeforeV2=refreshCreatedAudioNotes;
refreshCreatedAudioNotes=function(id,reveal){syncSharedNotes();renderBookAudioNotes();if(reveal&&id){const page=audioBookDeck.querySelector('[data-audio-note-page="'+id+'"]');if(page)audioBookDeck.scrollTo({left:page.offsetLeft-20,behavior:"smooth"});}};
renderBookAudioNotes=function(){audioBookDeck.querySelectorAll('.audio-book-note').forEach(n=>n.remove());for(const record of allUserNotes()){const page=document.createElement('article');page.className='audio-book-note';page.dataset.audioNotePage=record.id;renderCreatedAudioNote(page,record);const card=page.querySelector('.note-card');card.querySelector('.note-edit').onclick=e=>{e.stopPropagation();openNote({text:record.text,context:'audio',onSave:value=>{record.text=value;if(record.block)record.block.querySelector('.note-copy').textContent=value;syncSharedNotes();},focusAfterSave:e.currentTarget},null,{context:'audio'});};card.querySelector('.note-delete').onclick=e=>{e.stopPropagation();deleteReaderNote(record);};audioBookDeck.append(page);}};
// The full audiobook contains only the cover and shared personal notes.
buildAudioDeck=function(){};
$('#listeningNotes').onclick=()=>openNote(null,null,{context:'audio'});
const updateBeforeModes=updateListening;
updateListening=function(){updateBeforeModes();audioDeck.hidden=true;listeningScreen.classList.remove('summary-audio');audioCoverStack.hidden=false;audioBookDeck.hidden=false;};
let bookMode='enriched',lastInsertionDensity=100;
// Each feed owns a reading place, even though the two book modes share their DOM.
const modeReadingPlaces=new Map();
const densityBeforeModes=setInsertionDensity;
function currentReadingMode(){return recap?'summary':bookMode;}
function captureReadingPlace(){
 const root=recap?feed:$('#original'),zoom=phone.getBoundingClientRect().height/812;
 const inset=parseFloat(getComputedStyle(root).paddingTop),top=phone.getBoundingClientRect().top;
 const anchor=[...root.children].find(el=>!el.hidden&&el.getBoundingClientRect().bottom>top+inset*zoom);
 return{scroll:sc.scrollTop,inset,anchor,offset:anchor?(anchor.getBoundingClientRect().top-top)/zoom:0};
}
function restoreReadingPlace(place){
 if(!place||place.scroll===0){programScroll(0);return;}
 const root=recap?feed:$('#original'),inset=parseFloat(getComputedStyle(root).paddingTop);
 if(place.anchor?.isConnected&&!place.anchor.hidden){
  const zoom=phone.getBoundingClientRect().height/812,top=(place.anchor.getBoundingClientRect().top-phone.getBoundingClientRect().top)/zoom;
  programScroll(sc.scrollTop+top-place.offset);
 }else programScroll(place.scroll+inset-place.inset);
}
function selectReadingMode(mode,options={}){
 const previous=currentReadingMode(),changed=previous!==mode,wasAudio=listeningMode,audioFraction=audioPosition/activeAudioDuration();
 if(changed)modeReadingPlaces.set(previous,captureReadingPlace());
 if(mode!=='summary'){
  if(summaryPlayback)stopSummaryPlayback();
  bookMode=mode;
 }
 switchBeforeV2(mode==='summary',options);
 if(mode!=='summary'){
  densityBeforeModes(options.densityValue??(mode==='original'?0:lastInsertionDensity));
  if(density>0)lastInsertionDensity=density;
 }
 syncSharedNotes();
 if(changed&&!options.target){resumedReadingProgress=null;restoreReadingPlace(modeReadingPlaces.get(mode));}
 if(wasAudio&&changed){resumeReadingProgress(audioFraction);audioPosition=audioFraction*activeAudioDuration();updateListening();if(mode==='summary')startSummaryPlayback();}
 updateProgress();updateOriginalAssist();
}
setInsertionDensity=function(value){
 const next=Math.max(0,Math.min(100,Number(value))),mode=next===0?'original':'enriched';
 if(currentReadingMode()!==mode){selectReadingMode(mode,{densityValue:next});return;}
 densityBeforeModes(next);if(next>0)lastInsertionDensity=next;
};
$('#aiSettings').onclick=()=>{sheet('<h2>Вид ленты</h2>'+[['original','Оригинальная книга'],['enriched','Книга со вставками'],['summary','Конспект']].map(([mode,label])=>'<button class="chapter-item" data-feed-mode="'+mode+'" aria-pressed="'+((recap?'summary':bookMode)===mode)+'">'+label+'</button>').join('')+'<h3>Количество вставок в книге</h3><input id="density" aria-label="Количество вставок" type="range" min="0" max="100" value="'+density+'"><p id="densityCaption">'+densityCaption()+'</p>');document.querySelectorAll('[data-feed-mode]').forEach(b=>b.onclick=()=>{closeSheet();selectReadingMode(b.dataset.feedMode);});$('#density').oninput=e=>setInsertionDensity(e.target.value);};
$('#originalLumen img').src=asset('9bd74.svg');
updateOriginalDensityUI=function(){
 $('#originalDensityInput').value=density;const edge=12+259*density/100;
 $('#originalDensityFill').style.width=(density===0?0:edge)+'px';$('#originalDensityFilledTicks').style.clipPath='inset(0 '+Math.max(0,Math.min(240,262-(density===0?0:edge)))+'px 0 0)';$('#originalDensityThumb').style.left=(edge-12)+'px';
 $('#originalDensityCaption').textContent=densityCaption();$('#originalDensity').hidden=!originalDensityOpen;$('#originalDensityCaption').hidden=!originalDensityOpen;originalAssist.classList.toggle('expanded',originalDensityOpen);phone.classList.toggle('original-density-open',originalDensityOpen);$('#originalLumen').setAttribute('aria-expanded',String(originalDensityOpen));
};
// The bottom action row is a prototype: only notes and the read/listen switch are interactive.
for(const id of ['collapse','more','bookmark','typeSettings','aiSettings','listeningBookmark','listeningDevice','listeningAi']){const button=$('#'+id);button.disabled=true;button.onclick=null;}
applyDensity();updateMiniPlayer();updateOriginalDensityUI();updateListening();
// No demo notes in the personal audiobook lane: only the reader's saved notes.
selectReadingMode('enriched');showControls(true);programScroll(0);document.fonts.ready.then(updateProgress);
