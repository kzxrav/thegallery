let A,enabled=true,motion=false,neutral=null,timer;
function notify(s){$('hint').textContent=s;$('hint').style.opacity=1;clearTimeout(timer);timer=setTimeout(()=>$('hint').style.opacity=0,2300)}
function audio(){if(!enabled||!window.AudioContext)return;A??=new AudioContext();A.resume()}
function fx(i,back=false){
 audio();if(!A||!enabled)return;
 let pan=A.createStereoPanner();pan.pan.value=clamp(gifts[i].left/W*2-1,-1,1);pan.connect(A.destination)
 function play(src,start,len,vol){let g=A.createGain(),t=A.currentTime+start;g.gain.setValueAtTime(.00001,t);g.gain.exponentialRampToValueAtTime(vol,t+(i<4?.006:.054));g.gain.exponentialRampToValueAtTime(.00001,t+len);src.connect(g);g.connect(pan)}
 if(i<4){for(let n=0;n<(i===1?1:4);n++)for(let part of [1,1.48,2.21,3.19]){
 let o=A.createOscillator(),t=.015+n*.064+Math.random()*.027,f=[1230,1970,1520,1640][i]*(1+Math.random()*.086)*part;o.frequency.value=f;let len=.56/part;play(o,t,len,.019/part);o.start(A.currentTime+t);o.stop(A.currentTime+t+len)}}
 else for(let n=0;n<5;n++){let buf=A.createBuffer(1,A.sampleRate*.5,A.sampleRate),data=buf.getChannelData(0);for(let k=0;k<data.length;k++)data[k]=(Math.random()-.5)*(.6+.4*sin(k*.018));let s=A.createBufferSource();s.buffer=buf;let f=A.createBiquadFilter();f.type='bandpass';f.frequency.value=680+Math.random()*1950;f.Q.value=.8;s.connect(f);play(f,n*.115,.49,.12);s.start(A.currentTime+n*.115)}
}
$('sound').onclick=()=>{enabled=!enabled;$('sound').setAttribute('aria-pressed',enabled);if(enabled){audio();fx(1)}else A?.suspend()}
const tilt=$('tilt');tilt.hidden=!('DeviceOrientationEvent'in window&&navigator.maxTouchPoints);
function sensor(e){if(!motion||e.gamma==null)return;neutral??=[e.gamma,e.beta];mx=clamp((e.gamma-neutral[0])/23,-1,1);my=clamp((e.beta-neutral[1])/23,-1,1)}
tilt.onclick=async()=>{try{if(!motion&&DeviceOrientationEvent.requestPermission&&await DeviceOrientationEvent.requestPermission()!=='granted')throw Error();motion=!motion;neutral=null;mx=my=0;tilt.setAttribute('aria-pressed',motion);window[motion?'addEventListener':'removeEventListener']('deviceorientation',sensor);if(motion)setTimeout(()=>{if(motion&&!neutral){tilt.click();notify('Motion unavailable. Drag to rotate.')}},2200)}catch{notify('Motion unavailable. Drag to rotate.')}}
