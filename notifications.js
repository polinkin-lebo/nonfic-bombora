'use strict';
// Timed, reversible note deletion. Figma snackbar 4719:14222.
const deletionNotice=document.createElement('div');deletionNotice.id='deletionNotice';deletionNotice.hidden=true;deletionNotice.setAttribute('role','status');deletionNotice.setAttribute('aria-live','polite');
deletionNotice.innerHTML='<span class="deletion-countdown" aria-hidden="true"><i></i><img src="'+asset('delete-timer.svg')+'" alt=""><b>4</b></span><span class="deletion-message">Ваша заметка удалена</span><button id="undoNoteDeletion">Отмена</button>';
phone.append(deletionNotice);
let deletionFrame=0,deletionHideTimer=0,deletionRestore=null,deletionStarted=0;
const deletionDuration=4000;
function positionDeletionNotice(){
 const frame=phone.getBoundingClientRect(),zoom=frame.height/812;let edge=frame.bottom;
 const use=element=>{if(!element||element.hidden)return;const r=element.getBoundingClientRect();if(r.height>0&&r.top>=frame.top&&r.top<edge)edge=r.top;};
 use($('#sheet'));
 if(!$('#originalAssist')?.hidden&&phone.classList.contains('original-density-open'))use($('#originalDensity'));
 if(!$('#noteWorkspace')?.hidden)use($('#noteKeyboard'));
 if(phone.classList.contains('listening-mode')){if($('#audioFullscreen')?.hidden)use($('.listening-actions'));}
 else if(!phone.classList.contains('hidden-controls')&&!phone.classList.contains('initial-state'))use($('#footer'));
 deletionNotice.style.bottom=((frame.bottom-edge)/zoom+20)+'px';
}
function hideDeletionNotice(){
 cancelAnimationFrame(deletionFrame);clearTimeout(deletionHideTimer);deletionRestore=null;deletionNotice.classList.remove('on');deletionNotice.style.pointerEvents='none';
 deletionHideTimer=setTimeout(()=>{deletionNotice.hidden=true;},180);
}
function updateDeletionTimer(now){
 const progress=Math.min(1,(now-deletionStarted)/deletionDuration);
 deletionNotice.style.setProperty('--timer-fill',(progress*360)+'deg');
 const counter=String(Math.max(1,Math.ceil((1-progress)*deletionDuration/1000)));if(deletionNotice.querySelector('b').textContent!==counter)deletionNotice.querySelector('b').textContent=counter;
 positionDeletionNotice();
 if(progress>=1){hideDeletionNotice();return;}deletionFrame=requestAnimationFrame(updateDeletionTimer);
}
function notifyNoteDeleted(restore){
 cancelAnimationFrame(deletionFrame);clearTimeout(deletionHideTimer);deletionRestore=restore;deletionStarted=performance.now();
 clearTimeout(toast.timer);$('#toast').classList.remove('on');
 deletionNotice.hidden=false;deletionNotice.style.pointerEvents='auto';deletionNotice.style.setProperty('--timer-fill','0deg');deletionNotice.querySelector('b').textContent='4';positionDeletionNotice();deletionNotice.classList.add('on');
 deletionFrame=requestAnimationFrame(updateDeletionTimer);
}
$('#undoNoteDeletion').onclick=()=>{const restore=deletionRestore;hideDeletionNotice();restore?.();};
