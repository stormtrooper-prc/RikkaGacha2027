const SPOOL_BODY_COLOR = '#8f433e';
const rarityNames = {N:"STANDARD COLOR",R:"COLOR SELECTION",SR:"SPECIAL COLOR",SSR:"RARE MULTICOLOR"};
const rarityRates = {N:41,R:35,SR:20,SSR:4};
// Color-name readings are interpretive notes, not manufacturer naming claims.
const colorNotes = [
  "Black｜黒。光を吸い込むような、深く落ち着いた色。",
  "Brown｜茶色。木や土を思わせる、温かみのある色。",
  "Toffee Crunch｜砂糖とバターを煮詰めた、香ばしくカリッとしたお菓子。",
  "Gentleman｜紳士。上品で落ち着いた装いを思わせる言葉。",
  "Beige｜ベージュ。染めていない羊毛のような、淡い黄褐色。",
  "Whitest White｜いちばん白い白。澄んだ明るい白を強調する表現。",
  "Maya｜マヤ。人名やマヤ文明などを指すことがある名前。ここでは響きも楽しんで。",
  "Sweet Lychee｜甘いライチ。みずみずしい果実を思わせる名前。",
  "Rockin’ Red｜弾けるような赤。ロックの勢いを感じさせる表現。",
  "Cherry Pie｜熟したさくらんぼを詰めた焼き菓子。",
  "Pink Tutu｜バレエ衣装のふんわりしたスカート。",
  "Ballerina｜バレエを踊る女性。軽やかな舞台姿を連想させる名前。",
  "Doll House｜人形の家。小さな家具を置いたミニチュアの世界。",
  "Pink Pearl｜ピンク色の真珠。柔らかな光沢を思わせる名前。",
  "Dragon Fire｜ドラゴンの炎。空想の生き物が吐く炎をイメージした言葉。",
  "Orange Zest｜オレンジの皮の香り。zest は柑橘の皮の表面も指す。",
  "Sunny Side Up｜片面焼きの目玉焼き。黄身を太陽に見立てた呼び名。",
  "Light Bulb｜電球。ぱっと灯る明かりを思わせる名前。",
  "Dandelion Wine｜たんぽぽの黄色い花を発酵させて造る、花のお酒。",
  "Lemon Tart｜レモンのタルト。甘酸っぱい柑橘の焼き菓子。",
  "Lights Out｜消灯。明かりが消えたあとの暗さを連想させる表現。",
  "Sapphire｜サファイア。青い宝石の名としてよく知られる言葉。",
  "Truce / Truth｜トゥルースには「休戦」「真実」など、似た響きの英語がある。",
  "Midnight Sky｜真夜中の空。深い夜空を思わせる名前。",
  "Amalfi Coast｜アマルフィ海岸。イタリア南部の海沿いの地域。",
  "Bluebird｜青い鳥。幸せの象徴としても親しまれる名前。",
  "Peacock Green｜孔雀の緑。羽の光沢を思わせる色の呼び名。",
  "Turquoise｜トルコ石。青と緑の間にある鮮やかな色の呼び名。",
  "Marooned｜置き去りにされた、孤立した。maroon は暗い赤褐色の名でもある。",
  "Bagpiper｜バグパイプの奏者。袋から空気を送り込む楽器を演奏する人。",
  "Avocado｜アボカド。緑の皮と柔らかな果肉を持つ果実。",
  "Cactus｜サボテン。乾いた土地に育つ植物の名。",
  "Granny Smith｜青りんごの品種。きりっとした酸味で知られる。",
  "Dwarf｜小人、あるいは小型のもの。小さな姿を連想させる言葉。",
  "Weeping Willow｜しだれ柳。枝が地面へ向かって垂れる木。",
  "Sleeping Beauty｜眠れる森の美女。長い眠りにつく姫の物語。",
  "Maleficent｜邪悪な、害をなす。幻想的な響きの英語。",
  "Grape｜ぶどう。房になった熟した果実を思わせる名前。",
  "Thistle｜あざみ。赤紫色の花を咲かせる植物。",
  "Lilac｜ライラック。淡い紫の花を咲かせる低木。",
  "Amethyst｜アメジスト。紫色の水晶の一種。",
  "Darling Lilac｜愛しいライラック。淡い紫の花を思わせる、柔らかな色合い。",
  "Winter Mist｜冬の霧。冷たい朝の淡いかすみを思わせる名前。",
  "Grey Ghost｜灰色の幽霊。淡く静かな気配を連想させる名前。",
  "Ironwood｜鉄木。硬い木材を持つさまざまな樹木の呼び名。",
  "Silver Fox｜銀狐。銀色を帯びた毛並みのキツネ。",
  "Kaleidoscope｜万華鏡。鏡と色片が織りなす模様が、回すたびに変化する。",
  "Cardigans｜前開きのニット衣料。柔らかな色が幾重にも重なる、多彩な糸の表情。"
];
const STORAGE_KEY = 'rikkagacha.save.v1';
let products = [];
let state = {version:1,owned:{},plays:0,sound:true,shortFX:false};
let currentProduct = null, busy = false, toastTimer;
let audioCtx = null, three = null, activeModel = null;
const $ = id => document.getElementById(id);
const byRarity = {N:[],R:[],SR:[],SSR:[]};

function loadSave(){try{const raw=localStorage.getItem(STORAGE_KEY);if(raw){const saved=JSON.parse(raw);state={...state,...saved,owned:saved.owned||{}};}}catch(e){console.warn('セーブデータを読み込めませんでした',e)}}
function save(){try{localStorage.setItem(STORAGE_KEY,JSON.stringify(state))}catch(e){toast('このブラウザでは保存できませんでした')}}
function showToast(message){const node=$('toast');node.textContent=message;node.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>node.classList.remove('show'),2100)}
function ownedCount(){return products.filter(p=>(state.owned[p.id]?.count||0)>0).length}
function updateStats(){const count=ownedCount(),pct=Math.round(count/Math.max(products.length,1)*100);$('header-count').textContent=`${count}/${products.length}`;$('owned-count').textContent=count;$('collection-percent').textContent=pct;$('progress-fill').style.width=`${pct}%`;$('plays-count').textContent=state.plays;$('catalog-progress').textContent=`${count} / ${products.length}`;$('catalog-plays').textContent=`· ${state.plays}回プレイ`;renderGrid()}
// Explicit SVG fills keep catalog colors independent of CSS gradient support.
function spoolThumbnail(p){
  const id='spool-'+p.number;
  const colors=p.multi || [p.hex];
  const bands=Array.from({length:42},(_,i)=>{
    const color=colors[Math.floor(i/2)%colors.length];
    const y=8+i*1.25;
    return `<path d="M 3 ${y} Q 24 ${y+1.5} 45 ${y}" fill="none" stroke="${color}" stroke-width="1.7"/><path d="M 3 ${y+.5} Q 24 ${y+2} 45 ${y+.5}" fill="none" stroke="${i%3===0?'#ffffff':'#201a18'}" stroke-opacity=".20" stroke-width=".35"/>`;
  }).join('');
  const yarn='M 4 7 Q 3 33 4 59 Q 24 63 44 59 Q 45 33 44 7 Z';
  return `<svg class="spool-thumbnail" viewBox="0 0 48 66" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="${id}-shade"><stop stop-color="#171313" stop-opacity=".36"/><stop offset=".23" stop-color="#ffffff" stop-opacity=".15"/><stop offset=".55" stop-color="#ffffff" stop-opacity=".03"/><stop offset="1" stop-color="#170e0d" stop-opacity=".42"/></linearGradient>
      <linearGradient id="${id}-rim" x2="0" y2="1"><stop stop-color="#bd776c"/><stop offset=".5" stop-color="#984c44"/><stop offset="1" stop-color="#68312e"/></linearGradient>
      <clipPath id="${id}-clip"><path d="${yarn}"/></clipPath>
    </defs>
    <!-- The rear of the bottom flange is covered by the wound thread. -->
    <path d="M 2 59 Q 24 54 46 59 L 46 63 Q 24 68 2 63 Z" fill="url(#${id}-rim)" stroke="#713a34" stroke-width=".6"/>
    <path d="${yarn}" fill="${p.hex}"/>
    <g clip-path="url(#${id}-clip)">${bands}<rect x="3" y="7" width="42" height="56" fill="url(#${id}-shade)"/></g>
    <!-- Only the narrow front edge of the flange is visible. -->
    <path d="M 2 59 Q 24 63 46 59 L 46 62.5 Q 24 67 2 62.5 Z" fill="url(#${id}-rim)" stroke="#713a34" stroke-width=".6"/>
    <path d="M 2 4 Q 24 0 46 4 L 46 7 Q 24 12 2 7 Z" fill="url(#${id}-rim)" stroke="#713a34" stroke-width=".6"/>
    <ellipse cx="24" cy="4" rx="22" ry="2.7" fill="#b66f63" stroke="#713a34" stroke-width=".6"/>
    <ellipse cx="24" cy="3.9" rx="17" ry="1.65" fill="#e9dac1"/>
  </svg>`;
}
function makeCapsules(){const bed=$('capsule-bed');bed.innerHTML='';const capsuleColors=['#df3525','#3297c8','#e6d126','#38a54b','#29b9c9','#e99b32','#df5b83','#6c70c8'];for(let i=0;i<49;i++){const el=document.createElement('span');el.className='capsule';const col=i%7,row=Math.floor(i/7);el.style.left=`${-2+col*14.5+(row%2)*1.8}%`;el.style.top=`${2+row*15.8+((col%3)-1)*1.1}%`;el.style.setProperty('--rot',`${(i*31)%65-32}deg`);const bottom=capsuleColors[(i*7+1)%capsuleColors.length],top=capsuleColors[(i*5+3)%capsuleColors.length];el.style.setProperty('--cap-bottom',bottom);el.style.setProperty('--cap-top',top);if(i%3!==0)el.classList.add('clear-lid');el.innerHTML='<i class="capsule-lid"></i><i class="capsule-base"></i><i class="capsule-seam"></i><i class="capsule-glint"></i>';bed.append(el)}for(let i=0;i<48;i+=4){const t=document.createElement('i');t.className='strip-thread';t.style.setProperty('--color',products[i].hex);$('strip-preview').append(t)}}
function renderGrid(){const grid=$('catalog-grid');if(!products.length)return;grid.innerHTML=products.map(p=>{const got=state.owned[p.id];return `<button class="item-card ${got?'':'locked'}" data-id="${p.id}" aria-label="No.${String(p.number).padStart(2,'0')} ${p.name}${got?`, ${got.count}個所持`:', 未獲得'}"><div class="item-head"><span>No.${String(p.number).padStart(2,'0')}</span><span class="item-rarity" data-rarity="${p.rarity}">${p.rarity}</span></div>${spoolThumbnail(p)}<div class="item-name">${got?p.name:'？？？？？'}</div>${got?`<span class="item-count">×${got.count}</span>`:''}</button>`}).join('');grid.querySelectorAll('.item-card').forEach(btn=>btn.addEventListener('click',()=>{const p=products.find(x=>x.id===btn.dataset.id);if(!state.owned[p.id]){showToast('この色はまだ未獲得です');return}showResult(p,true)}))}
function sound(type, rarity='N'){if(!state.sound)return;try{audioCtx ||= new (window.AudioContext||window.webkitAudioContext)();if(audioCtx.state==='suspended')audioCtx.resume();const now=audioCtx.currentTime;const notes={tick:[430,.055,'square'],drop:[180,.24,'sine'],open:[550,.12,'triangle'],win:[740,.28,'sine'],rare:[960,.48,'sine'],complete:[660,.8,'triangle'],'reveal-N':[660,.19,'sine'],'reveal-R':[740,.25,'triangle'],'reveal-SR':[880,.42,'triangle'],'reveal-SSR':[1046,.65,'sine']};if(type==='spin'){[0,.13,.27,.42,.58].forEach((d,i)=>tone(290+i*27,.045,'square',now+d,.045));return}const [hz,dur,wave]=notes[type]||notes.win;if(type.startsWith('reveal-')){
const melodies={
  'reveal-N':[0,4,7], 'reveal-R':[0,4,7,12,7,12],
  'reveal-SR':[0,4,7,12,11,14,19,24],
  'reveal-SSR':[0,4,7,12,7,12,16,19,24,19,24,28]
};
const sequence=melodies[type], step=type==='reveal-SSR' ? .075 : .09;
sequence.forEach((note,i)=>tone(440*Math.pow(2,(note+12)/12),.13,'square',now+i*step,.045));
if(type==='reveal-SR'||type==='reveal-SSR'){
  const duration=sequence.length*step;
  for(let i=0;i<Math.ceil(duration/.15);i++)
    tone(i%2?220:165,.12,'triangle',now+i*.15,.06);
  tone(880,.36,'triangle',now+duration,.05);
  if(type==='reveal-SSR')tone(1320,.4,'square',now+duration,.025);
}
return
}if(type==='rare'||type==='complete'){tone(hz,dur,wave,now,dur*.7);tone(hz*1.25,dur*.65,'sine',now+.1,dur*.5);tone(hz*1.5,dur*.45,'triangle',now+.24,dur*.4)}else tone(hz,dur,wave,now,dur*.7);function tone(freq,duration,oscType,start,level){const o=audioCtx.createOscillator(),g=audioCtx.createGain();o.type=oscType;o.frequency.setValueAtTime(freq,start);if(type==='drop')o.frequency.exponentialRampToValueAtTime(70,start+duration);g.gain.setValueAtTime(.0001,start);g.gain.exponentialRampToValueAtTime(level*.12,start+.012);g.gain.exponentialRampToValueAtTime(.0001,start+duration);o.connect(g).connect(audioCtx.destination);o.start(start);o.stop(start+duration)}}catch(e){}}
function weightedProduct(){const roll=Math.random()*100;let rarity=roll<41?'N':roll<76?'R':roll<96?'SR':'SSR';const group=byRarity[rarity];return group[Math.floor(Math.random()*group.length)]}
const capsuleColors=['#df3525','#3297c8','#e6d126','#38a54b','#df5b83'];
function randomCapsuleColor(){return capsuleColors[Math.floor(Math.random()*capsuleColors.length)];}
async function dispenseCapsule(color, short){
  const stage=document.querySelector('.machine-stage'), outlet=document.querySelector('.prize-window');
  const ball=$('dispensed-capsule'), flap=document.querySelector('.prize-flap');
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let rect=outlet.getBoundingClientRect();
  if(rect.top<0 || rect.bottom>window.innerHeight){
    outlet.scrollIntoView({block:'center',behavior:'instant'});
    rect=outlet.getBoundingClientRect();
  }
  const bounds=stage.getBoundingClientRect();
  const size=Math.min(48,Math.max(34,rect.width*.78));
  const x=rect.left-bounds.left+(rect.width-size)/2;
  const y=rect.top-bounds.top+(rect.height-size)/2;
  ball.style.setProperty('--dispense-color',color);
  ball.style.width=ball.style.height=size+'px';
  ball.style.left=x+'px';ball.style.top=y+'px';
  flap.style.transform='rotateX(74deg)';
  try {
    if(typeof ball.animate!=='function'){await delay(short?100:350);return;}
    const animation=ball.animate(reduced ? [
      {opacity:0,transform:'translate(0,0) scale(.8)'},
      {opacity:1,transform:'translate(12px,16px) scale(1)'}
    ] : [
      {opacity:0,transform:'translate(0,0) scale(.45) rotate(-12deg)',offset:0},
      {opacity:1,transform:'translate(3px,8px) scale(.9) rotate(5deg)',offset:.22},
      {opacity:1,transform:'translate(10px,27px) scale(1.1) rotate(28deg)',offset:.48},
      {opacity:1,transform:'translate(16px,39px) scale(1.04) rotate(42deg)',offset:.66},
      {opacity:1,transform:'translate(20px,35px) scale(1.04) rotate(47deg)',offset:.8},
      {opacity:1,transform:'translate(23px,40px) scale(1.04) rotate(52deg)',offset:1}
    ],{duration:short||reduced?260:850,easing:'cubic-bezier(.2,.55,.35,1)',fill:'forwards'});
    await animation.finished;
    animation.cancel();
  } finally {flap.style.transform='';}
}
async function draw(){
  if(busy||state.pending)return;
  const p=weightedProduct(), color=randomCapsuleColor();
  currentProduct=p;
  state.pending={productId:p.id,color};
  busy=true;state.plays++;save();updateStats();
  $('draw-button').disabled=true;$('handle').disabled=true;
  document.body.classList.add('is-spinning');sound('spin');
  const short=state.shortFX;
  try {
    await delay(short?200:850);
    $('machine').classList.add('shaking');sound('drop');
    await delay(short?100:250);
    $('machine').classList.remove('shaking');document.body.classList.remove('is-spinning');
    await dispenseCapsule(color,short);
    showCapsule(color);
  } finally {
    document.body.classList.remove('is-spinning');$('machine').classList.remove('shaking');
    $('draw-button').disabled=false;$('handle').disabled=false;busy=false;
  }
}
const delay=ms=>new Promise(resolve=>setTimeout(resolve,ms));
function setYarnColor(p){
  $('fallback-spool').innerHTML=spoolThumbnail(p);
}
let previewTrigger=null;
function showResult(p,archive){if(archive){previewTrigger=document.activeElement;$('catalog-modal').inert=true}currentProduct=p;const count=state.owned[p.id]?.count||1;const isNew=!archive&&count===1;$('result-modal').classList.add('open');$('result-modal').setAttribute('aria-hidden','false');const card=document.querySelector('.result-card');card.dataset.rarity=p.rarity;card.classList.toggle('is-archive',archive);
$('color-note').hidden=!archive;
$('color-note-text').textContent=archive?(colorNotes[p.number-1]||'') : '';
card.classList.remove('is-revealing');
const effects=$('reveal-effects');effects.replaceChildren();
if(!archive){
  const amount=state.shortFX?0:({N:8,R:20,SR:36,SSR:60})[p.rarity];
  for(let i=0;i<amount;i++){
    const spark=document.createElement('i');spark.className='reveal-spark';
    const angle=i*2.39996, radius=65+((i*29)%100);
    spark.style.setProperty('--dx',Math.cos(angle)*radius+'px');
    spark.style.setProperty('--dy',Math.sin(angle)*radius+'px');
    spark.style.setProperty('--delay',(i%7)*.035+'s');
    spark.style.setProperty('--size',(5+i%6)+'px');spark.style.setProperty('--spark-color',['#ffcf45','#f34a49','#31c9ec','#ff6bb7','#aaff62'][i%5]);effects.append(spark);
  }
  if(!state.shortFX){void card.offsetWidth;card.classList.add('is-revealing')}
  sound('reveal-'+p.rarity);
  if(ownedCount()===products.length && count===1){
    setTimeout(()=>{sound('complete');showToast('48色コンプリート！ おめでとうございます ✦')},900);
  }
}
$('result-rarity').textContent=p.rarity;$('result-rarity').dataset.rarity=p.rarity;$('result-topline').textContent='COLLECTION PREVIEW';$('result-topline').hidden=!archive;$('new-tag').textContent='NEW!';$('new-tag').hidden=!isNew;$('result-code').textContent=`No.${String(p.number).padStart(2,'0')}`;$('result-title').textContent=p.name;$('result-item-count').textContent=`累計 ${count}個`; $('result-rarity-label').textContent=rarityNames[p.rarity];$('result-rarity-label').hidden=!archive;$('again-button').style.display=archive?'none':'';$('result-catalog').textContent=archive?'閉じる':'図鑑をみる';setYarnColor(p);render3D(p);$('result-close').focus({preventScroll:true})}
function showCapsule(color){
  const card=$('capsule-card');
  // The shell color is independent of the prize rarity.
  delete card.dataset.rarity;
  card.style.setProperty('--capsule-color',color);
  $('capsule-modal').classList.add('open');
  $('capsule-modal').setAttribute('aria-hidden','false');
  $('open-capsule').classList.remove('opened','arrived');
  if(!state.shortFX)requestAnimationFrame(()=>$('open-capsule').classList.add('arrived'));
}
function openCapsule(){
  if(!currentProduct||!state.pending||!$('capsule-modal').classList.contains('open'))return;
  const p=currentProduct, previous=state.owned[p.id]?.count||0;
  state.owned[p.id]={count:previous+1,first:state.owned[p.id]?.first??Date.now()};
  delete state.pending;
  save();updateStats();
  $('open-capsule').classList.add('opened');$('capsule-modal').classList.remove('open');$('capsule-modal').setAttribute('aria-hidden','true');
  sound('open');setTimeout(()=>showResult(p,false),state.shortFX?0:320);
}
function closeResult(){ if(previewTrigger){$('catalog-modal').inert=false;previewTrigger.focus({preventScroll:true});previewTrigger=null} document.querySelector('.result-card').classList.remove('is-revealing');$('result-modal').classList.remove('open');$('result-modal').setAttribute('aria-hidden','true');if(activeModel){activeModel.dispose();activeModel=null}}
function render3D(p){if(!three){$('fallback-spool').style.display='flex';return}if(activeModel){activeModel.dispose();activeModel=null}const mount=$('result-model');mount.querySelectorAll('canvas').forEach(c=>c.remove());$('fallback-spool').style.display='none';const THREE=three;let renderer,scene,camera,spool,frame,texture;
try{renderer=new THREE.WebGLRenderer({antialias:true,alpha:true,powerPreference:'low-power'});renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.6));renderer.setSize(mount.clientWidth,mount.clientHeight);renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.setClearColor(0,0);mount.prepend(renderer.domElement);scene=new THREE.Scene();camera=new THREE.PerspectiveCamera(34,mount.clientWidth/mount.clientHeight,.1,30);camera.position.set(1.65,1.45,3.65);camera.lookAt(0,0,0);scene.add(new THREE.HemisphereLight(0xfff5e6,0x54423b,2.1));const key=new THREE.DirectionalLight(0xffffff,3);key.position.set(-3,4,4);scene.add(key);const rim=new THREE.DirectionalLight(0xffd39b,1.7);rim.position.set(2,2,-3);scene.add(rim);spool=new THREE.Group();scene.add(spool);
// The flange is only slightly wider than the winding, as on the real spool.
const bodyProfile=[[0,-.76],[.51,-.76],[.545,-.748],[.55,-.73],[.55,-.69],[.535,-.678],[.49,-.675],[.36,-.675],[.36,.675],[.49,.675],[.535,.678],[.55,.69],[.55,.73],[.545,.748],[.51,.76],[0,.76]];
const threadProfile=[[0,-.679],[.515,-.679]];
for(let i=0;i<=260;i++){
  const y=-.675+i*1.35/260;
  const r=.526+.0035*Math.cos(i*Math.PI/2.5)-.003*Math.cos(i*.047);
  threadProfile.push([r,y]);
}
threadProfile.push([.515,.679],[0,.679]);
function lathe(points,material,y){const mesh=new THREE.Mesh(new THREE.LatheGeometry(points.map(([x,z])=>new THREE.Vector2(x,z)),64),material);mesh.position.y=y;spool.add(mesh);return mesh}
const spoolBodyMat=new THREE.MeshStandardMaterial({color:SPOOL_BODY_COLOR,roughness:.48,metalness:.08});lathe(bodyProfile,spoolBodyMat,0);
const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=512;const ctx=canvas.getContext('2d');const grad=ctx.createLinearGradient(0,0,0,512);grad.addColorStop(0,p.hex);grad.addColorStop(.5,p.hex);grad.addColorStop(1,p.hex);ctx.fillStyle=grad;ctx.fillRect(0,0,1024,512);if(p.multi){for(let y=0;y<512;y+=11){ctx.fillStyle=p.multi[Math.floor(y/11)%p.multi.length];ctx.fillRect(0,y,1024,6)}}for(let y=0;y<512;y+=7){ctx.fillStyle=y%14?'#ffffff19':'#15120e27';ctx.fillRect(0,y,1024,2);ctx.fillStyle='#ffffff22';ctx.fillRect(0,y+2,1024,1)}for(let x=-600;x<1500;x+=12){ctx.strokeStyle='#ffffff20';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(x,512);ctx.lineTo(x+260,0);ctx.stroke()}texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;texture.wrapS=THREE.RepeatWrapping;texture.wrapT=THREE.ClampToEdgeWrapping;texture.anisotropy=2;const threadMat=new THREE.MeshStandardMaterial({map:texture,roughness:.46,metalness:.05});lathe(threadProfile,threadMat,0);
// A small paper label sits on the upper flange, with product number and the Japanese brand.
const labelCanvas=document.createElement('canvas');labelCanvas.width=512;labelCanvas.height=512;const lc=labelCanvas.getContext('2d');lc.fillStyle='#f3ead9';lc.fillRect(0,0,512,512);lc.strokeStyle='#9c4e49';lc.lineWidth=12;lc.strokeRect(13,13,486,486);lc.fillStyle='#4b4037';lc.textAlign='center';lc.font='bold 76px serif';lc.fillText('六花',256,248);lc.font='32px sans-serif';lc.fillText(`No.${String(p.number).padStart(2,'0')}`,256,311);lc.font='20px sans-serif';lc.fillText('POLYESTER  0.8mm',256,358);const labelTex=new THREE.CanvasTexture(labelCanvas);labelTex.colorSpace=THREE.SRGBColorSpace;const label=new THREE.Mesh(new THREE.CircleGeometry(.41,64),new THREE.MeshStandardMaterial({map:labelTex,roughness:.8}));label.rotation.x=-Math.PI/2;label.position.y=.762;spool.add(label);
const baseY=-.76;const shadow=new THREE.Mesh(new THREE.CircleGeometry(.68,48),new THREE.MeshBasicMaterial({color:0x9b8669,transparent:true,opacity:.11}));shadow.rotation.x=-Math.PI/2;shadow.position.y=baseY-.008;scene.add(shadow);
let dragging=false,lastX=0,lastY=0,auto=true,scale=1;const el=renderer.domElement;el.addEventListener('pointerdown',e=>{dragging=true;auto=false;lastX=e.clientX;lastY=e.clientY;el.setPointerCapture(e.pointerId)});el.addEventListener('pointermove',e=>{if(!dragging)return;spool.rotation.y+=(e.clientX-lastX)*.009;spool.rotation.x+=(e.clientY-lastY)*.006;lastX=e.clientX;lastY=e.clientY});el.addEventListener('pointerup',()=>dragging=false);el.addEventListener('wheel',e=>{e.preventDefault();scale=Math.max(.72,Math.min(1.65,scale-e.deltaY*.001));spool.scale.setScalar(scale)},{passive:false});let startDist=0,startScale=1;el.addEventListener('touchstart',e=>{if(e.touches.length===2){startDist=Math.hypot(e.touches[0].clientX-e.touches[1].clientX,e.touches[0].clientY-e.touches[1].clientY);startScale=scale}},{passive:true});el.addEventListener('touchmove',e=>{if(e.touches.length===2){const d=Math.hypot(e.touches[0].clientX-e.touches[1].clientX,e.touches[0].clientY-e.touches[1].clientY);scale=Math.max(.72,Math.min(1.65,startScale*d/startDist));spool.scale.setScalar(scale)}},{passive:true});let alive=true;const drawFrame=()=>{if(!alive)return;if(auto&&!dragging)spool.rotation.y+=.0035;renderer.render(scene,camera);frame=requestAnimationFrame(drawFrame)};drawFrame();const onResize=()=>{if(!alive)return;camera.aspect=mount.clientWidth/mount.clientHeight;camera.updateProjectionMatrix();renderer.setSize(mount.clientWidth,mount.clientHeight)};window.addEventListener('resize',onResize);activeModel={dispose(){alive=false;cancelAnimationFrame(frame);window.removeEventListener('resize',onResize);texture.dispose();renderer.dispose();renderer.domElement.remove()}};
}catch(e){console.warn('3D表示を利用できません',e);if(renderer)renderer.dispose();$('fallback-spool').style.display='flex'}}
function openCatalog(){updateStats();$('catalog-modal').classList.add('open');$('catalog-modal').setAttribute('aria-hidden','false')}
function closeCatalog(){$('catalog-modal').classList.remove('open');$('catalog-modal').setAttribute('aria-hidden','true')}
function openReset(){$('reset-modal').classList.add('open');$('reset-modal').setAttribute('aria-hidden','false')}
function closeReset(){$('reset-modal').classList.remove('open');$('reset-modal').setAttribute('aria-hidden','true')}
function resetAll(){state={version:1,owned:{},plays:0,sound:true,shortFX:false};save();updateSettings();updateStats();makeCapsules();closeReset();closeCatalog();showToast('セーブデータをリセットしました')}
function updateSettings(){$('sound-toggle').classList.toggle('off',!state.sound);$('sound-toggle').textContent=state.sound?'♪':'♫';$('effects-toggle').classList.toggle('off',state.shortFX);$('effects-toggle').textContent=state.shortFX?'✧':'✦'}
function bind(){ $('draw-button').addEventListener('click',draw);$('handle').addEventListener('click',draw);$('open-capsule').addEventListener('click',openCapsule);$('open-capsule-button').addEventListener('click',openCapsule);let downX=0;const h=$('handle');h.addEventListener('pointerdown',e=>downX=e.clientX);h.addEventListener('pointerup',e=>{if(Math.abs(e.clientX-downX)>20)draw()});$('catalog-open').addEventListener('click',openCatalog);$('catalog-open-bottom').addEventListener('click',openCatalog);$('catalog-close').addEventListener('click',closeCatalog);$('result-close').addEventListener('click',closeResult);$('result-modal').addEventListener('click',e=>{if(e.target===$('result-modal'))closeResult()});$('catalog-modal').addEventListener('click',e=>{if(e.target===$('catalog-modal'))closeCatalog()});$('result-catalog').addEventListener('click',()=>{const archive=document.querySelector('.result-card').classList.contains('is-archive');closeResult();if(!archive)openCatalog()});$('again-button').addEventListener('click',()=>{closeResult();setTimeout(draw,180)});$('sound-toggle').addEventListener('click',()=>{state.sound=!state.sound;save();updateSettings();if(state.sound)sound('tick')});$('effects-toggle').addEventListener('click',()=>{state.shortFX=!state.shortFX;save();updateSettings();showToast(state.shortFX?'演出を短縮しました':'演出を通常に戻しました')});$('reset-open').addEventListener('click',openReset);$('reset-open-catalog').addEventListener('click',openReset);$('reset-cancel').addEventListener('click',closeReset);$('reset-confirm').addEventListener('click',resetAll);$('reset-modal').addEventListener('click',e=>{if(e.target===$('reset-modal'))closeReset()});document.addEventListener('keydown',e=>{if(e.key==='Escape'){if($('reset-modal').classList.contains('open'))closeReset();else if($('result-modal').classList.contains('open'))closeResult();else if($('catalog-modal').classList.contains('open'))closeCatalog()}})}
async function init(){loadSave();try{const res=await fetch('./public/data/products.json');products=await res.json();}catch(e){console.error('商品データが読み込めません',e);return}for(const p of products)byRarity[p.rarity].push(p);makeCapsules();updateStats();updateSettings();bind();
if(state.pending){
  const pendingProduct=products.find(p=>p.id===state.pending.productId);
  if(pendingProduct&&typeof state.pending.color==='string'){
    currentProduct=pendingProduct;showCapsule(state.pending.color);
  }else{delete state.pending;save()}
}
try{const module=await import('https://cdn.jsdelivr.net/npm/three@0.169.0/build/three.module.js');three=module}catch(e){console.warn('Three.jsを読み込めず、軽量表示を使います',e)}}
init();
