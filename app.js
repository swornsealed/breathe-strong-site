const $=q=>document.querySelector(q), all=q=>[...document.querySelectorAll(q)]
const menu=$('#menu')
function openNav(open){menu.setAttribute('aria-expanded',open);$('#nav').classList.toggle('show',open);menu.textContent=open?'Close':'Menu'}
menu.onclick=()=>openNav(menu.getAttribute('aria-expanded')==='false')
document.addEventListener('click',e=>{if(!menu.contains(e.target))openNav(false)})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('#nav').classList.contains('show')){openNav(false);menu.focus()}})
if($('#how')){
function select(q,n){all(q).forEach((b,i)=>b.setAttribute('aria-pressed',i===n))}
all('.switch button').forEach((b,i)=>b.onclick=()=>{
 select('.switch button',i)
 const view=$('#how .diagram img')
 view.src=i?'img/airway-narrow-v4.webp':'img/airway-open-v4.webp'
 view.alt=i?'Narrower airway with less space behind the soft palate and tongue base.':'Open airway with the tongue base and soft palate farther forward and a wider space behind them.'
 $('#airInfo').textContent=i?'As air moves through that smaller space, soft tissues can vibrate. That’s the sound of snoring.':'With more room behind your tongue, air can pass through with less vibration.'
})
// fetch the second illustration once the page has settled, so the switch is instant without slowing the first screen
addEventListener('load',()=>setTimeout(()=>{new Image().src='img/airway-open-v4.webp'},600))
const cues=['Close your lips and relax your jaw. Breathe through your nose.','Press your whole tongue against the roof of your mouth.','Release the pressure and let your tongue rest.']
const play=$('#play')
let timer
function pose(i){
 select('.steps button',i)
 $('#press').classList.toggle('lift',i===1)
 $('#cue').textContent=cues[i]
}
function stop(){clearTimeout(timer);timer=null;play.textContent='▶ Play demonstration'}
function run(i){
 if(i===3){stop();return}
 pose(i);play.textContent='■ Stop demonstration'
 timer=setTimeout(()=>run(i+1),[2600,5000,2000][i])
}
play.onclick=()=>{if(timer){stop();pose(0)}else run(0)}
all('.steps button').forEach((b,i)=>b.onclick=()=>{stop();pose(i)})
pose(1)
const screens=['sleep','airway','airway','train','evening2','progress']
all('.times button').forEach((b,i)=>b.onclick=()=>{
 select('.times button',i)
 const shot=$('#day .screen')
 shot.src='img/app2-'+screens[i]+'.webp'
 $('#day').classList.toggle('wrist',i===2)
 shot.alt=['Overnight snore score','Airway routine exercise with a timer','Airway routine on the phone, with an Apple Watch showing Cliff on the breathing screen and a round watch counting down a hold','Daily training list','Evening wind-down checklist','Snore score trend since the start'][i]+' with example data'
})
$('.times button').click()
const slider=$('#slider')
function week(){
 const w=Number(slider.value),i=Math.floor((w-1)/13),name=all('.stages b')[i].textContent
 select('.stages button',i)
 $('#weekLabel').textContent='Week '+w+' · '+name
 slider.setAttribute('aria-valuetext',$('#weekLabel').textContent)
 all('#weekInfo span').forEach((v,j)=>v.hidden=i!==j)
}
slider.oninput=week
all('.stages button').forEach((b,i)=>b.onclick=()=>{slider.value=i*13+1;week()})
week()
function platform(){
 const p=$('input[name=platform]:checked').value
 $('#request').href='mailto:hello@breathestrong.com.au?subject='+encodeURIComponent('Breathe Strong tester ('+p+')')+'&body='+encodeURIComponent('Hi Craig,\n\nI’d like to test Breathe Strong on '+p+'. Please send me an invitation.\n')
 $('#instructions').textContent='Opens your email app. Send the draft to request an invite through '+(p==='iPhone'?'Apple TestFlight.':'Google Play.')
}
all('input[name=platform]').forEach(r=>r.onchange=platform)
platform()
function expand(){if(location.hash==='#membership')$('#membership').open=true}
addEventListener('hashchange',expand);expand()
$('a[href="#membership"]').onclick=()=>$('#membership').open=true
}
