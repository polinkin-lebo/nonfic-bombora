'use strict';
const listeningScreen=document.createElement('section');listeningScreen.id='listening';listeningScreen.hidden=true;listeningScreen.setAttribute('aria-label','Аудиоплеер');
const audioImage=file=>'<img src="'+asset(file)+'" alt="" draggable="false">';
listeningScreen.innerHTML='<div class="listening-cover-area"><div class="listening-cover-stack"><div class="listening-cover"><img src="'+asset('ariely-yandex-audio.jpg')+'" alt="Предсказуемая иррациональность. Скрытые силы, определяющие наши решения — аудиокнига" draggable="false"></div><div id="listeningRemaining">5 ч 56 мин до конца книги</div></div></div>'+
 '<div class="listening-actions"><button id="listeningSpeed" aria-label="Скорость воспроизведения">1.2x</button><button id="listeningRewind" class="listening-skip backward" aria-label="Назад на 15 секунд">'+audioImage('c51c7.svg')+'<span>15</span></button><button id="listeningPause" aria-label="Пауза">'+audioImage('6089f.svg')+'<img class="listening-play" src="'+asset('listening-play.svg')+'" alt="" draggable="false" hidden></button><button id="listeningForward" class="listening-skip" aria-label="Вперёд на 30 секунд">'+audioImage('c51c7.svg')+'<span>30</span></button><button id="listeningTimer" class="listening-tool" aria-label="Таймер сна">'+audioImage('3eae9.svg')+'</button></div>'+
 '<button id="listeningChapter" class="listening-chapter" aria-label="Главы аудиокниги">'+audioImage('cfa10.svg')+'<span>Глава 12</span></button>'+
 '<div class="listening-progress-area"><div id="listeningProgress"><i></i><input id="listeningSeek" type="range" min="0" max="10000" value="6971" aria-label="Прогресс прослушивания"></div><div class="listening-times"><span id="listeningElapsed">01:01:54</span><span id="listeningLeft">-01:43</span></div></div>'+
 '<nav class="listening-toolbar" aria-label="Режим слушания"><button id="listeningNotes" class="listening-tool" aria-label="Создать заметку в плеере">'+audioImage('88e80.svg')+'</button><button id="listeningBookmark" class="listening-tool" aria-label="Добавить закладку в плеере" aria-pressed="false">'+audioImage('7c779.svg')+'</button><button id="returnToReading" class="primary">Читать</button><button id="listeningDevice" class="listening-tool" aria-label="Устройство воспроизведения">'+audioImage('audio-device-book.svg')+'</button><button id="listeningAi" class="listening-tool" aria-label="Настройки конспекта аудиокниги">'+audioImage('4e764.svg')+'</button></nav>';
phone.insertBefore(listeningScreen,$('#homeIndicator'));
let listeningMode=false,audioPosition=0,audioRate=1.2,sleepUntil=null;
const audioBookDuration=39033;
// Summary length is an estimate at 160 words/minute; the full-book duration comes from Yandex Books.
const summaryWords=FEED.filter(s=>s.name.startsWith('Чтение')).flatMap(s=>s.children).map(p=>p.characters||'').join(' ').trim().split(/\s+/).length;
const audioSummaryDuration=240; // Estimated four-minute v2 chapter synopsis, including interactive examples.
const activeAudioDuration=()=>recap?audioSummaryDuration:audioBookDuration;
const switchReadingRecap=switchRecap;
switchRecap=function(on,options={}){const fraction=audioPosition/activeAudioDuration(),previous=recap;switchReadingRecap(on,options);if(previous!==recap){audioPosition=(listeningMode?fraction:readingProgressFraction())*activeAudioDuration();updateListening();}};
let savedCollapseHandler,savedMoreHandler,savedHeaderIcons,audioEntryReading=null;
const timeString=(seconds,hours=false)=>{const n=Math.max(0,Math.floor(seconds)),h=Math.floor(n/3600),m=Math.floor(n/60)%60,s=n%60;return(hours?String(h).padStart(2,'0')+':':'')+String(hours?m:Math.floor(n/60)).padStart(2,'0')+':'+String(s).padStart(2,'0');};
function updateListening(){
 const fraction=audioPosition/activeAudioDuration();
 $('#listeningProgress').style.setProperty('--audio-progress',(fraction*100)+'%');$('#listeningSeek').value=Math.round(fraction*10000);
 $('#listeningElapsed').textContent=timeString(audioPosition,!recap);$('#listeningLeft').textContent='-'+timeString(Math.ceil(activeAudioDuration()-audioPosition),!recap);
 const minutes=Math.max(0,Math.ceil((activeAudioDuration()-audioPosition)/60));$('#listeningRemaining').textContent=recap?'≈ '+minutes+' мин до конца конспекта':Math.floor(minutes/60)+' ч '+minutes%60+' мин до конца книги';
 $('#listeningSpeed').textContent=audioRate+'x';$('#listeningPause').setAttribute('aria-label',playing?'Пауза':'Воспроизвести');$('#listeningPause img').hidden=!playing;$('.listening-play').hidden=playing;
 $('#listeningRewind').disabled=audioPosition<=0;$('#listeningForward').disabled=audioPosition>=activeAudioDuration();
}
function openListening(){
 if(listeningMode)return;
 audioEntryReading={mode:recap,scroll:sc.scrollTop,fraction:readingProgressFraction()};audioPosition=audioEntryReading.fraction*activeAudioDuration();
 listeningMode=true;playing=true;paused=false;
 savedCollapseHandler=$('#collapse').onclick;savedMoreHandler=$('#more').onclick;savedHeaderIcons=[$('#collapse img').getAttribute('src'),$('#more img').getAttribute('src')];
 $('#collapse').onclick=returnToReading;$('#collapse img').src=asset('991b4.svg');$('#more img').src=asset('b5b59.svg');$('#more').onclick=listeningMenu;
 phone.classList.add('listening-mode');listeningScreen.hidden=false;sc.setAttribute('aria-hidden','true');$('#status').setAttribute('aria-hidden','false');updateAudio();updateListening();
}
function returnToReading({keepReadingPosition=false}={}){
 if(!listeningMode)return;
 const targetScroll=sc.scrollTop,fraction=audioPosition/activeAudioDuration(),samePlace=audioEntryReading?.mode===recap&&Math.round(audioEntryReading.fraction*10000)===Math.round(fraction*10000);
 listeningMode=false;playing=false;paused=false;listeningScreen.hidden=true;phone.classList.remove('listening-mode');sc.removeAttribute('aria-hidden');$('#status').setAttribute('aria-hidden',String(phone.classList.contains('hidden-controls')));
 $('#collapse').onclick=savedCollapseHandler;$('#more').onclick=savedMoreHandler;$('#collapse img').src=savedHeaderIcons[0];$('#more img').src=savedHeaderIcons[1];updateAudio();if(keepReadingPosition){resumedReadingProgress=null;programScroll(targetScroll);}else if(samePlace){programScroll(audioEntryReading.scroll);resumedReadingProgress={fraction,mode:recap,distance:position().distance};updateProgress();}else resumeReadingProgress(fraction);
}
$('#listen').onclick=openListening;$('#returnToReading').onclick=returnToReading;
$('#listeningPause').onclick=()=>{playing=!playing;updateListening();};
function seekListening(seconds){audioPosition=Math.max(0,Math.min(activeAudioDuration(),seconds));if(audioPosition===activeAudioDuration())playing=false;updateListening();}
$('#listeningSeek').oninput=e=>seekListening(Number(e.target.value)/10000*activeAudioDuration());$('#listeningRewind').onclick=()=>seekListening(audioPosition-15);$('#listeningForward').onclick=()=>seekListening(audioPosition+30);
function listeningSpeed(){sheet('<h2>Скорость воспроизведения</h2><div class="listening-options">'+[.75,1,1.2,1.5,2].map(rate=>'<button class="chapter-item" data-audio-rate="'+rate+'" aria-pressed="'+(rate===audioRate)+'">'+rate+'x</button>').join('')+'</div>');document.querySelectorAll('[data-audio-rate]').forEach(b=>b.onclick=()=>{audioRate=Number(b.dataset.audioRate);updateListening();closeSheet();});}
$('#listeningSpeed').onclick=listeningSpeed;
function listeningTimer(){sheet('<h2>Таймер сна</h2>'+[[0,'Выключен'],[5,'5 минут'],[15,'15 минут'],[30,'30 минут'],[60,'1 час']].map(([minutes,label])=>'<button class="chapter-item" data-sleep-minutes="'+minutes+'">'+label+'</button>').join('')+'<button class="chapter-item" id="sleepChapterEnd">До конца главы</button>');document.querySelectorAll('[data-sleep-minutes]').forEach(b=>b.onclick=()=>{const minutes=Number(b.dataset.sleepMinutes);sleepUntil=minutes?Date.now()+minutes*60000:null;closeSheet();toast(minutes?'Таймер: '+minutes+' мин':'Таймер выключен');});$('#sleepChapterEnd').onclick=()=>{sleepUntil=Date.now()+(activeAudioDuration()-audioPosition)/audioRate*1000;closeSheet();toast('Таймер: до конца главы');};}
$('#listeningTimer').onclick=listeningTimer;
function listeningChapters(){sheet('<h2>Главы аудиокниги</h2><p>Глава 12</p><button class="chapter-item" id="listeningChapterStart">К началу главы</button>');$('#listeningChapterStart').onclick=()=>{seekListening(0);closeSheet();};}
$('#listeningChapter').onclick=listeningChapters;
$('#listeningDevice').onclick=()=>{sheet('<h2>Где слушать</h2><button class="chapter-item" id="thisAudioDevice" aria-pressed="true">Это устройство</button>');$('#thisAudioDevice').onclick=closeSheet;};
$('#listeningAi').onclick=()=>$('#aiSettings').click();
function listeningMenu(){sheet('<h2>Предсказуемая иррациональность</h2><p>Скрытые силы, определяющие наши решения · Дэн Ариели</p><button class="chapter-item" id="audioContents">Главы</button><button class="chapter-item" id="audioSpeedMenu">Скорость воспроизведения</button><button class="chapter-item" id="audioTimerMenu">Таймер сна</button><button class="chapter-item" id="audioReadMenu">Перейти к чтению</button>');$('#audioContents').onclick=listeningChapters;$('#audioSpeedMenu').onclick=listeningSpeed;$('#audioTimerMenu').onclick=listeningTimer;$('#audioReadMenu').onclick=()=>{closeSheet();returnToReading();};}
let lastListeningTick=Date.now();setInterval(()=>{const now=Date.now(),elapsed=Math.min(2,(now-lastListeningTick)/1000);lastListeningTick=now;if(!listeningMode||!playing)return;if(sleepUntil&&now>=sleepUntil){playing=false;sleepUntil=null;updateListening();return;}seekListening(audioPosition+elapsed*audioRate);},1000);
