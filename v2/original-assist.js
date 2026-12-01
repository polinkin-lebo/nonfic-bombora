'use strict';
// The original book keeps its insertion control when the reading chrome is hidden.
const originalAssist=document.createElement('section');originalAssist.id='originalAssist';originalAssist.setAttribute('aria-label','Настройки вставок в оригинале');originalAssist.hidden=true;
const originalTickMarks=[1,28,54,80,107,133,160,186,212,239].map(x=>'<i style="left:'+x+'px"></i>').join('');
originalAssist.innerHTML='<div class="original-assist-wash" aria-hidden="true"></div><button id="originalLumen" class="original-glass" aria-label="Настроить количество ИИ-вставок" aria-expanded="false" aria-controls="originalDensity"><img src="'+asset('1ee7c.png')+'" alt=""></button><div id="originalDensity" class="original-glass" hidden><div class="original-density-track" aria-hidden="true"><i id="originalDensityFill"></i><span class="original-density-ticks">'+originalTickMarks+'</span><span id="originalDensityFilledTicks" class="original-density-ticks">'+originalTickMarks+'</span><span id="originalDensityThumb"></span></div><input id="originalDensityInput" type="range" min="0" max="100" step="1" value="'+density+'" aria-label="Количество ИИ-вставок в книге"></div><p id="originalDensityCaption" hidden aria-live="polite"></p>';
phone.append(originalAssist);let originalDensityOpen=false;
function updateOriginalDensityUI(){
 $('#originalDensityInput').value=density;const edge=12+259*density/100;
 $('#originalDensityFill').style.width=(density===0?0:edge)+'px';$('#originalDensityFilledTicks').style.clipPath='inset(0 '+Math.max(0,262-(density===0?0:edge))+'px 0 0)';$('#originalDensityThumb').style.left=(edge-12)+'px';
 $('#originalDensityCaption').textContent=densityCaption();
 $('#originalDensity').hidden=!originalDensityOpen;$('#originalDensityCaption').hidden=!originalDensityOpen;originalAssist.classList.toggle('expanded',originalDensityOpen);if(phone.classList.contains('original-density-open')!==originalDensityOpen)phone.classList.toggle('original-density-open',originalDensityOpen);$('#originalLumen').setAttribute('aria-expanded',String(originalDensityOpen));
}
function closeOriginalDensity(){if(!originalDensityOpen)return;originalDensityOpen=false;updateOriginalDensityUI();}
function updateOriginalAssist(){
 const visible=!recap&&phone.classList.contains('hidden-controls')&&!phone.classList.contains('listening-mode')&&!phone.classList.contains('note-editing')&&$('#sheet').hidden;
 if(originalAssist.hidden===visible)originalAssist.hidden=!visible;
 if(!visible)closeOriginalDensity();
}
$('#originalLumen').onclick=()=>{originalDensityOpen=!originalDensityOpen;updateOriginalDensityUI();};
$('#originalDensityInput').oninput=e=>setInsertionDensity(Number(e.target.value));
const showControlsBeforeOriginalAssist=showControls;
showControls=function(show){closeOriginalDensity();showControlsBeforeOriginalAssist(show);updateOriginalAssist();};
new MutationObserver(updateOriginalAssist).observe(phone,{attributes:true,attributeFilter:['class']});
new MutationObserver(updateOriginalAssist).observe($('#sheet'),{attributes:true,attributeFilter:['hidden']});
sc.addEventListener('scroll',()=>{if(Date.now()>lock)closeOriginalDensity();},{passive:true});
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeOriginalDensity();});
updateOriginalDensityUI();updateOriginalAssist();
