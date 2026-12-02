'use strict';
// Horizontally scrollable audio cards from Figma 4866:34886.
// The audiobook cover is supplied by the selected book; personal notes share their existing records.
function audioInfoCard(key,label,html){
 const card=document.createElement('article');card.className='audio-info-card audio-info-'+key;
 card.setAttribute('aria-label',label);card.innerHTML=html;return card;
}
const audioInfoLabel=copy=>'<p class="audio-info-label">'+copy+'</p>';
const audioInfoTitle=copy=>'<h2>'+copy+'</h2>';
const audioCarouselCards=[
 audioInfoCard('choice','Что бы ты выбрал?',audioInfoLabel('ТВОЙ ВЫБОР')+audioInfoTitle('Что бы ты выбрал?')+'<p>Выбери до того, как узнаешь результат</p><div class="audio-info-options">'+[['Электронная подписка','$59'],['Печатная подписка','$125'],['Печатная + электронная','$125']].map(([label,price])=>'<button class="audio-info-choice" type="button" aria-pressed="false"><span>'+label+'</span><b>'+price+'</b></button>').join('')+'</div>'),
 audioInfoCard('candy','Эксперимент с конфетами','<div class="audio-info-emoji">🍬</div>'+audioInfoLabel('ИНТЕРЕСНО ЗАПОМНИТЬ')+audioInfoTitle('Эксперимент с конфетами')+'<div class="audio-info-copy">В среднем человек брал:<br><strong>За 1 цент → 3,5 конфеты<br>Бесплатно → 1,1 конфеты</strong><br><br>Бесплатная раздача привлекала больше людей, но каждый брал меньше.</div>'),
 audioInfoCard('cookie','Бесплатное может делать нас щедрее','<div class="audio-info-emoji">🍪</div>'+audioInfoLabel('ИНТЕРЕСНО ЗАПОМНИТЬ')+audioInfoTitle('Бесплатное может делать<br>нас щедрее')+'<p>Когда угощение общее, мы учитываем других: «Возьму немного, чтобы всем хватило». Бесплатность может включать чувство справедливости и сдерживать потребление.</p>'),
 audioInfoCard('circles','Одинаковый размер — разное впечатление',audioInfoLabel('СХЕМА К ГЛАВЕ')+'<div class="audio-info-heading">'+audioInfoTitle('Одинаковый размер — разное впечатление')+'<p>Сравнение меняет не только выбор — оно может менять само восприятие</p></div><button class="audio-info-circle-pair" type="button" aria-label="Убрать окружение и сравнить круги" aria-pressed="false"><img src="'+asset('3114a.svg')+'" alt="Круг среди маленьких соседей"><img src="'+asset('b05f8.svg')+'" alt="Такой же круг среди больших соседей"></button><p class="audio-info-caption">Оба цветных круга одинаковые</p>'),
 audioInfoCard('coffee','Почему большой кофе так выгоден?',audioInfoLabel('СХЕМА К ГЛАВЕ')+audioInfoTitle('Почему большой кофе так выгоден?')+'<button class="audio-info-cups" type="button" aria-label="Посмотреть пример с кофе">'+[['96ff5.svg',38,50,'200 ₽'],['df06e.svg',45,67,'300 ₽'],['6f4b7.svg',50,84,'300 ₽']].map(([file,w,h,price])=>'<div class="audio-info-cup"><div class="cup-art" style="width:'+w+'px;height:'+h+'px"><img src="'+asset(file)+'" alt="Стакан кофе"></div><span>'+price+'</span></div>').join('')+'</button><p class="audio-info-caption">Оба цветных круга одинаковые.<br>Попробуй мысленно убрать соседей</p>'),
 audioInfoCard('video','Автор показывает на примерах',audioInfoLabel('ВИДЕО ПО ТЕМЕ ≈10 МИН')+audioInfoTitle('Автор показывает на примерах')+'<button class="audio-info-video" type="button" aria-label="Воспроизвести выступление автора"><img src="'+asset('fe746.png')+'" alt="Дэн Ариели — выступление TED"><span class="audio-info-video-play" aria-hidden="true"><img src="'+asset('16b6c.svg')+'" alt=""></span></button><div class="audio-info-video-meta"><h3>Are we in control of our decisions?</h3><p>Дэн Ариели · TED · YouTube</p></div>'),
 audioInfoCard('quote','Цитата автора',audioInfoLabel('ЦИТАТА АВТОРА')+'<blockquote>«Внутри нас нет встроенного инструмента, измеряющего абсолютную ценность той или иной вещи»</blockquote><p class="audio-info-author">Дэн Ариели · глава 1</p>')
];
// Keep interaction inside the controls; the card itself does not open a fullscreen view.
const audioChoice=audioCarouselCards[0];
audioChoice.querySelectorAll('.audio-info-choice').forEach(button=>button.onclick=()=>{
 const selected=button.getAttribute('aria-pressed')!=='true';
 audioChoice.querySelectorAll('.audio-info-choice').forEach(other=>other.setAttribute('aria-pressed','false'));
 button.setAttribute('aria-pressed',String(selected));
});
const audioCircles=audioCarouselCards[3].querySelector('.audio-info-circle-pair');
audioCircles.onclick=()=>{
 const revealed=audioCircles.getAttribute('aria-pressed')!=='true';
 audioCircles.setAttribute('aria-pressed',String(revealed));audioCircles.classList.toggle('revealed',revealed);
};
audioCarouselCards[4].querySelector('.audio-info-cups').onclick=()=>$('#coffeeExample').click();
audioCarouselCards[5].querySelector('.audio-info-video').onclick=()=>$('#videoCover').click();
const renderNotesBeforeCarousel=renderBookAudioNotes;
renderBookAudioNotes=function(){
 const left=audioBookDeck.scrollLeft;renderNotesBeforeCarousel();
 for(const card of audioCarouselCards)audioBookDeck.append(card);
 audioBookDeck.scrollLeft=left;
};
audioBookDeck.setAttribute('aria-label','Обложка, заметки и карточки к аудиокниге');
audioBookDeck.addEventListener('wheel',event=>{
 if(Math.abs(event.deltaX)>Math.abs(event.deltaY)||!event.deltaY)return;
 const note=event.target.closest('.audio-book-note');
 if(note&&note.scrollHeight>note.clientHeight)return;
 event.preventDefault();const unit=event.deltaMode===1?16:event.deltaMode===2?audioBookDeck.clientWidth:1;
 audioBookDeck.scrollLeft+=event.deltaY*unit;
},{passive:false});
renderBookAudioNotes();
