'use strict';
const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)];
const icon=name=>'<svg aria-hidden="true"><use href="#'+name+'"/></svg>';
const menu=$('.mobile'), nav=$('nav');
function setMenu(open){
  nav.classList.toggle('open',open);
  menu.setAttribute('aria-expanded',open);
  menu.setAttribute('aria-label',open?'Close navigation':'Open navigation');
}
menu.onclick=()=>setMenu(!nav.classList.contains('open'));
document.addEventListener('click',e=>{
  if(!menu.contains(e.target)) setMenu(false);
  if(!e.target.closest('#pins,#note')) hideNote();
});
const anchors=all('nav a');
function trackSection(){
  const active=anchors.filter(a=>$(a.hash).getBoundingClientRect().top<=window.innerHeight*.32).pop()||anchors[0];
  const end=window.innerHeight+scrollY>=document.documentElement.scrollHeight-2;
  anchors.forEach(a=>a===(end?anchors.at(-1):active)?a.setAttribute('aria-current','location'):a.removeAttribute('aria-current'));
}
addEventListener('scroll',trackSection,{passive:true});
addEventListener('resize',trackSection);
trackSection();
const parts={
 wafer:['Silicon wafer','The design calls for a 300 mm wafer just 0.75 mm thick. The chuck supports the wafer while the stage moves.'],
 drive:['Rotary drive','An offset stepper drives a 220-tooth pulley with a 20-tooth pulley. The 11:1 reduction allows finer adjustments of the wafer angle.'],
 motor:['Linear drive','A NEMA 17 stepper turns the ball screw. Each revolution moves the carriage 4 mm along its guides.'],
 rail:['Linear guides','Parallel rails carry the weight of the upper stages and resist tipping, leaving the screw to push along one axis.'],
 table:['Rotary chuck','The turntable rotates the wafer about the vertical axis. An encoder measures the angle at the output.'],
 plate:['Carriage plate','The lower carriage supports the second set of rails. Any tilt here can shift the wafer above it.'],
 base:['Base plate','The machined aluminum base establishes the reference plane for both axes.']
};
const models={
 stage:['Assembled XYθ stage with a patterned silicon wafer, stacked linear guides and stepper motors',[['wafer',53,21],['drive',68,30],['motor',30,58],['rail',72,63]]],
 explode:['Exploded illustration of the wafer, chuck, rotary drive, carriages and base plate',[['table',39,25],['drive',62,34],['plate',64,56],['base',45,83]]],
 top:['Top view of the circular wafer and motor locations on the XY stage',[['wafer',47,40],['drive',64,55],['motor',36,75],['base',74,38]]]
};
const note=$('#note');
let focusedPin;
function hideNote(){
  note.hidden=true;
  if(focusedPin)focusedPin.setAttribute('aria-expanded','false');
}
function dismissNote(){hideNote();focusedPin?.focus({preventScroll:true})}
$('#note button').onclick=dismissNote;
document.addEventListener('keydown',e=>{
  if(e.key!=='Escape')return;
  if(!note.hidden)dismissNote();
  if(nav.classList.contains('open')){setMenu(false);menu.focus()}
});
function view(key){
  hideNote();
  const [alt,pins]=models[key];
  $('#model').src='assets/'+key+'.webp';
  $('#model').alt='Concept rendering. '+alt;
  all('[data-model]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.model===key));
  $('#pins').replaceChildren();
  pins.forEach(([part,x,y])=>{
    const button=document.createElement('button');
    button.className='pin';
    button.style.left=x+'%';button.style.top=y+'%';
    button.innerHTML=icon('plus');button.title=parts[part][0];
    button.setAttribute('aria-label',parts[part][0]);
    button.setAttribute('aria-controls','note');
    button.setAttribute('aria-expanded','false');
    button.onclick=()=>{
      const wasOpen=focusedPin===button&&!note.hidden;
      hideNote();
      if(wasOpen)return;
      focusedPin=button;
      $('#note strong').textContent=parts[part][0];
      $('#note span').textContent=parts[part][1];
      note.classList.toggle('high',y>49);
      note.hidden=false;
      button.setAttribute('aria-expanded','true');
    };
    $('#pins').append(button);
  });
}
note.setAttribute('aria-live','polite');
all('[data-model]').forEach(b=>b.onclick=()=>view(b.dataset.model));
view('stage');

const dialog=$('dialog'),large=$('.enlarge'),big=$('.enlarge img');
function showFigure(container,id,caption){
  const holder=$(container);
  holder.innerHTML='<button class="art"><img alt="">'+icon('zoom')+'</button><p class="caption"></p>';
  const img=holder.querySelector('img'),btn=holder.querySelector('button');
  img.src='assets/'+id+'.png';img.alt=caption;
  holder.querySelector('p').textContent=caption;
  btn.setAttribute('aria-label','Enlarge '+caption);
  btn.onclick=()=>{
    large.classList.remove('zoomed');
    $('#figureTitle').textContent=caption;
    big.src=img.src;big.alt=caption;
    dialog.showModal();
    large.scrollTo(0,0);
  };
}
$('.dialogTop button').onclick=()=>dialog.close();
dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
big.onclick=e=>{
  const bounds=big.getBoundingClientRect(),x=(e.clientX-bounds.left)/bounds.width,y=(e.clientY-bounds.top)/bounds.height;
  if(large.classList.toggle('zoomed'))large.scrollTo(big.width*x-large.clientWidth/2,big.height*y-large.clientHeight/2);
};
function choices(holder,entries,callback){
  holder.innerHTML='';
  entries.forEach(([title],i)=>{
    const item=document.createElement('button');
    item.textContent=title;
    item.setAttribute('aria-pressed',i===0);
    item.onclick=()=>{
      [...holder.children].forEach(b=>b.setAttribute('aria-pressed',b===item));
      callback(entries[i]);
    };
    holder.append(item);
  });
  callback(entries[0]);
}
const topics=[
 ['Stacked XY stage','We placed one linear stage at right angles to the other. On each axis, a stepper motor turns a ball screw between two guide rails. The rails carry the weight and resist tipping as the wafer moves off center.',
 [['Exploded CAD',110,'Exploded SolidWorks model showing the stack from the base plate to the wafer.'],['Assembly CAD',107,'The assembled stage with both linear drives and the rotary platform.']]],
 ['Concept selection','The ball screw design scored 154 points in our decision matrix, compared with 112 for integrated linear actuators. We gained stiffness and finer control, but assembly takes more care. A misaligned screw can bind against the guides.',
 [['Ball screw',104,'Early concept for the compact stacked screw drive.'],['Linear actuators',102,'Alternative concept using integrated linear actuators.']]],
 ['Wafer rotation','A 20-tooth pulley drives a 220-tooth pulley through a timing belt. This 11:1 reduction gives the chuck finer angular steps. Placing the motor beside the chuck keeps the wafer closer to the guide rails.',
 [['Turntable',259,'Turntable machining drawing.'],['Chuck',271,'Wafer chuck machining drawing.'],['Bearing housing',250,'Bearing housing for the rotary axis.']]],
 ['Controls and feedback','The proposed Teensy 4.1 controller compares commanded motion with readings from two glass scales and a rotary encoder. In Simulink, we also modeled a camera that tracks a mark on the wafer itself.',
 [['Control model',133,'Simulink model of the X-axis drive, glass scale and camera feedback.'],['Circuit concept',124,'Tinkercad demonstration using substitute components for the proposed hardware.'],['Wiring 1',127,'Prototype wiring layout, sheet 1.'],['Wiring 2',130,'Prototype wiring layout, sheet 2.']]]
];
topics.forEach(([title,body,images],i)=>{
  const row=document.createElement('div');row.className='topic';
  row.innerHTML='<button aria-expanded="false" aria-controls="topic-'+i+'">'+title+icon('plus')+'</button><div hidden id="topic-'+i+'"><p>'+body+'</p><div class="options"></div></div>';
  $('#topics').append(row);
  const b=row.querySelector('button'),detail=row.lastElementChild;
  b.onclick=()=>{
    const closed=detail.hidden;
    all('.topic').forEach(r=>{r.lastElementChild.hidden=true;r.firstElementChild.setAttribute('aria-expanded','false')});
    if(!closed)return;
    detail.hidden=false;b.setAttribute('aria-expanded','true');
    choices(row.querySelector('.options'),images,([name,id,caption])=>showFigure('#mechanism',id,caption));
    if(b.getBoundingClientRect().top<$('header').offsetHeight)b.scrollIntoView({block:'start'});
  };
});
$('.topic button').click();

const tests=[
 ['Carriage plate','How much does the plate bend?','Under a 248 N distributed load and gravity, the X carriage reached 4.025 MPa of peak stress and deflected 0.011 mm. The stress is well below the 275 MPa yield strength used in the analysis. We still need to measure how plate deflection affects positioning at the wafer.',30,
 [['Stress',162,'X carriage stress under 248 N and gravity. Peak von Mises stress was 4.025 MPa.'],['Displacement',163,'The largest modeled displacement was 0.011 mm. The plot exaggerates the deformation.']]],
 ['Rail riser','How much load reaches each riser?','Two rails share the 248 N load. We modeled one riser under 124 N and gravity. Peak stress reached 0.640 MPa, and maximum displacement was 0.000082 mm. The carriage plate accounted for much more of the modeled flex.',31,
 [['Stress',167,'Rail riser stress under 124 N and gravity.'],['Displacement',168,'Rail riser displacement with the deformation shown at an exaggerated scale.']]],
 ['Vibration','Where could resonance occur?','The first three natural frequencies of the X carriage plate were 264.81, 297.33 and 524.06 Hz. The third falls within the 400–1,000 Hz motor full-step range discussed in our report. A prototype speed sweep can check whether the drive excites that mode.',32,
 [['Mode 1',171,'First vibration mode at 264.81 Hz.'],['Mode 2',172,'Second vibration mode at 297.33 Hz.'],['Mode 3',173,'Third vibration mode at 524.06 Hz.']]],
 ['Lead error','Can feedback correct screw error?','A 0.1% screw lead error left the simulated carriage 100 µm from its target after a 100 mm move. With glass-scale feedback, the final error fell to 2.4 µm in magnitude. The glass scale measures actual travel, so the controller can correct the drift.',23,
 [['Closed loop',141,'With feedback, the simulated position error settled at −2.4 µm.'],['Open loop',140,'Without feedback, the error accumulated to −100 µm.']]],
 ['Disturbance','What happens after a missed step?','We applied a 0.5 N·m torque pulse for 5 ms after the move. Without feedback, the carriage remained 1.46 mm off target. With feedback, the controller recovered in about 0.9 s, with a brief overshoot of roughly 0.6 mm.',23,
 [['Closed loop',143,'Simulated correction after a torque pulse at 4.5 s.'],['Open loop',142,'With no feedback the position error persisted after the pulse.']]],
 ['Camera alignment','What if the wafer starts off center?','We placed the simulated wafer 0.35 mm off center. The glass scale could locate the carriage but could not detect the wafer offset. Once the camera tracked an alignment mark, the mark error fell from 352 µm to within ±3 µm in about 1.3 seconds.',24,
 [['Camera on',147,'The camera loop began correcting the wafer position at 4.3 s.'],['Camera off',146,'The wafer mark remained offset even when the carriage reached its target.']]]
];
choices($('#tests'),tests,([name,title,body,page,images])=>{
  $('#findings').innerHTML='<h3>'+title+'</h3><p>'+body+'</p><div class="options"></div><button class="inline" id="expandPlot">Enlarge plot</button>';
  $('#expandPlot').onclick=()=>$('#plot .art').click();
  choices($('#findings .options'),images,([label,id,caption])=>showFigure('#plot',id,caption));
});

const sheets=[
 ['Stage assembly',197,36],['Base plate',200,37],['Rail riser',208,40],['Nut bracket',214,42],['Motor mount',220,44],['Read-head bracket',226,46],['Switch flag',232,48],['X carriage plate',238,50],['Y carriage plate',244,52],['Rotary bearing housing',250,54],['Motor bracket',253,55],['Turntable',259,57],['Bearing clamp washer',262,58],['Tension block',265,59],['Wafer chuck',271,61],['Support pin',277,63],['Edge pin',280,64],['Flanged ball nut',283,65],['Ball screw',286,66]
];
const select=$('#sheet');
sheets.forEach(([name],i)=>select.add(new Option(name,i)));
function draw(i){
  i=(i+sheets.length)%sheets.length;
  const [name,id,page]=sheets[i];
  select.selectedIndex=i;
  $('#count').textContent=(i+1)+' of '+sheets.length;
  showFigure('#drawing',id,name+' · Engineering drawing');
}
select.onchange=()=>draw(select.selectedIndex);
$('#prev').onclick=()=>draw(select.selectedIndex-1);
$('#next').onclick=()=>draw(select.selectedIndex+1);
draw(0);

$('#expandSheet').onclick=()=>$('#drawing .art').click();
const brief=$('#brief');
all('[data-brief]').forEach(b=>b.onclick=()=>{brief.showModal();brief.scrollTop=0;});
$('#brief button').onclick=()=>brief.close();
brief.onclick=e=>{if(e.target===brief)brief.close()};
