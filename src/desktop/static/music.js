'use strict';
(() => {
 const tracks=[['01','咏叹调'],['08','第 7 变奏 · 吉格舞曲'],['14','第 13 变奏'],['20','第 19 变奏']];
 const audio=new Audio();
 const [initial,volume,enabled,repeat]=window.deskPrefs||[0,14,1,0];
 let index=initial, playing=!!enabled;
 audio.loop=!!repeat; audio.volume=volume/100;
 const bar=document.createElement('div'); bar.className='bgm';
 bar.innerHTML='<button id="toggle" title="播放或暂停" aria-label="播放或暂停"></button><select title="巴赫 · 哥德堡变奏曲 / 石坂公子" aria-label="选择乐曲">'+tracks.map((t,i)=>'<option value="'+i+'">'+t[1]+'</option>').join('')+'</select><button id="next" title="下一首">▶|</button><button id="repeat" title="切换循环方式"></button><input title="音乐音量" aria-label="音乐音量" type="range" min="0" max="100">';
 const pick=bar.querySelector('select'),slider=bar.querySelector('input'),toggle=bar.querySelector('#toggle'),mode=bar.querySelector('#repeat');
 slider.value=volume;
 function update(save=true){
   toggle.textContent=playing?'Ⅱ':'▶';pick.value=index;
   mode.textContent=audio.loop?'单曲':'列表';
   if(save)hostMsg('music:'+ [index,slider.value,+playing,+audio.loop].join(','));
 }
 let attempt=0;
 function play(){
   let n=++attempt;
   audio.play().catch(err=>{if(n!==attempt)return;
     playing=false;update(false);
     if(err.name!=='NotAllowedError')toast('音乐未能播放，请切换曲目');
   });
 }
 function choose(i,save=true){
   index=i;audio.src='/static/music/'+tracks[i][0]+'.mp3';
   if(playing)play();update(save);
 }
 toggle.onclick=()=>{playing=!playing;if(playing)play();else{attempt++;audio.pause()}update()};
 pick.onchange=()=>{playing=true;choose(+pick.value)};
 bar.querySelector('#next').onclick=()=>{playing=true;choose((index+1)%tracks.length)};
 audio.onended=()=>{if(!audio.loop)choose((index+1)%tracks.length)};
 mode.onclick=()=>{audio.loop=!audio.loop;update()};
 let duck=false;
 window.duckMusic=active=>{duck=active;audio.volume=slider.value/100*(duck?.27:1)};
 slider.oninput=()=>{window.duckMusic(duck);update()};
 const draw=render;
 render=function(){draw();document.querySelector('.topbar .turn-pill')?.after(bar);fitBoard()};
 if(window.musicTest)audio.muted=true;
 choose(index,false);
 if(window.musicTest)window.testPlayer={audio,bar,choose};
})();
