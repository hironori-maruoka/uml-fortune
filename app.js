'use strict';
const $ = (s, root = document) => root.querySelector(s);
const bar = $('#bar'), screenEl = $('#screen');
const HOME_TITLE = 'UMLタイプ占い｜あなたはどのタイプ？';
const slugIndex = slug => TYPES.findIndex(t => t.slug === slug);
const art = (i, attrs='') => '<span aria-hidden="true" class="sprite m'+i+'" style="--x:'+((i%5)*25)+'%;--y:'+(Math.floor(i/5)*50)+'%" '+attrs+'></span>';
const icons = {
 book:'<path fill="#ffb64a" d="M1 4h3v-2h5v1h2v1h2v-1h2v-1h5v2h3v15h-8v2H9v-2H1z"/><path fill="#fff1b3" d="M3 4h5v1h3v12H8v-1H3zm10 1h3V4h5v12h-5v1h-3z"/><path fill="#a75b3e" d="M4 7h4v2H4zm0 4h5v2H4zm11-4h5v2h-5zm0 4h4v2h-4zM11 5h2v14h-2z"/>',
 off:'<path fill="currentColor" d="M1 9h4V7h2V5h2V3h3v18H9v-2H7v-2H5v-2H1zM15 8h2v2h3V8h2v3h-2v2h2v3h-2v-2h-3v2h-2v-3h2v-2h-2z"/>',
 on:'<path fill="currentColor" d="M1 9h4V7h2V5h2V3h3v18H9v-2H7v-2H5v-2H1zM14 8h2v2h2v4h-2v2h-2v-2h1v-4h-1zM18 4h2v2h2v3h1v6h-1v3h-2v2h-2v-3h2V7h-2z"/>',
 arrow:'<path fill="currentColor" d="M5 3h3v2h3v2h3v2h3v2h3v2h-3v2h-3v2h-3v2H8v2H5z"/>',
 back:'<path fill="currentColor" d="M10 2h3v4h-3v2H8v2h14v4H8v2h2v2h3v4h-3v-2H7v-2H5v-2H3v-2H1v-4h2V8h2V6h2V4h3z"/>',
 close:'<path fill="currentColor" d="M4 2h3v3h3v3h4V5h3V2h3v5h-3v3h-3v4h3v3h3v5h-3v-3h-3v-3h-4v3H7v3H4v-5h3v-3h3v-4H7V7H4z"/>',
 star:'<path fill="currentColor" d="M10 1h4v6h3v3h6v4h-6v3h-3v6h-4v-6H7v-3H1v-4h6V7h3z"/>'
};
function icon(name){return '<svg aria-hidden="true" viewBox="0 0 24 24" shape-rendering="crispEdges" class="ico">'+icons[name]+'</svg>';}
let sound=false, ctx, messageTimer;
function play(kind='pick') {
 if(!sound || !window.AudioContext) return;
 try{
  ctx ??= new AudioContext();
  if(ctx.state==='suspended')ctx.resume();
  const notes = {pick:[554,831],back:[554,370],start:[523,659,784,1047],result:[523,659,784,988,1047,1319]}[kind];
  notes.forEach((f,i)=>{const o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime+i*(notes.length===2?.045:.085);
   o.type='square';o.frequency.value=f;g.gain.setValueAtTime(.022,t);g.gain.exponentialRampToValueAtTime(.0001,t+.17);o.connect(g);g.connect(ctx.destination);o.start(t);o.stop(t+.18)});
 }catch{/* Sound is optional. */}
}
function notify(msg) {
 clearTimeout(messageTimer); $('#message').textContent=msg;
 messageTimer=setTimeout(()=>{$('#message').textContent=''},3000);
}
function soundButton(){return icon(sound?'on':'off')+'<span>音 '+(sound?'ON':'OFF')+'</span>'}
function topBar(page){
 bar.innerHTML='<a class="brand" href="#home" aria-label="AI三分クッキング 占いトップ"><img src="assets/star.svg" width="29" height="29" alt="">AI三分クッキング</a>'+
 '<nav aria-label="メインメニュー">'+(page==='book'?'<a href="#home" class="navbutton">'+icon('back')+'トップ</a>':'<a href="#book" class="navbutton">'+icon('book')+'魔術師図鑑</a>')+
 '<button id="sound" class="navbutton" aria-label="音 '+(sound?'ON':'OFF')+'（効果音）" aria-pressed="'+sound+'">'+soundButton()+'</button></nav>';
 if(page==='home' && location.hash==='#home')$('.brand').onclick=e=>{
  if(e.button===0&&!e.metaKey&&!e.ctrlKey&&!e.shiftKey&&!e.altKey){e.preventDefault();home()}
 };
 $('#sound').onclick=()=>{sound=!sound; $('#sound').innerHTML=soundButton();$('#sound').setAttribute('aria-pressed',String(sound));$('#sound').setAttribute('aria-label','音 '+(sound?'ON':'OFF')+'（効果音）');play('pick')};
}
function showPage(page,content,title=HOME_TITLE){
 document.body.dataset.page=page;
 document.title=title;
 topBar(page);
 screenEl.innerHTML=content;
 screenEl.focus({preventScroll:true});window.scrollTo(0,0);
}
function makeSky(){
 let seed=681;
 const rand=()=>{seed=(seed*16807)%2147483647;return seed/2147483647;};
 $('#sparkles').innerHTML=Array.from({length:54},(_,i)=>'<i style="left:'+rand()*100+'%;top:'+rand()*42+'%;--delay:-'+(rand()*6).toFixed(1)+'s;--size:'+(i%8===0?3:1)+'px"></i>').join('');
}
// Only the title screen is random. Sampling from a copy keeps the result IDs stable.
let previousParty=[];
function drawParty(){
 const pool=TYPES.map((_,i)=>i);
 const party=Array.from({length:7},()=>pool.splice(Math.floor(Math.random()*pool.length),1)[0]);
 if(party[3]===previousParty[3])[party[3],party[1]]=[party[1],party[3]];
 previousParty=party;
 return party;
}
function placeHint(hero){
 const hint=$('.hint',hero);
 const box=hero.getBoundingClientRect(),center=box.left+box.width/2;
 const half=hint.offsetWidth/2+10;
 const x=Math.max(half,Math.min(document.documentElement.clientWidth-half,center));
 hint.style.setProperty('--shift',(x-center)+'px');
}
function home(){
 const party=drawParty();
 showPage('home',`
 <section class="splash" aria-label="占いの入口">
  <div class="title-block">
   <h1><img src="assets/crest.svg" class="crest" alt="UML"><span class="wordmark">タイプ<span>占い</span></span></h1>
   <p class="catch">あなたの頭の中は、どんな図？</p>
  </div>
  <div class="party" aria-label="魔術師を選んでタイプを見る">
    ${party.map((id,i)=>`<a class="hero hero-${i}" style="--i:${i}" href="#type/${TYPES[id].slug}" aria-label="${TYPES[id].name}・${TYPES[id].title}を見る">${art(id)}<span class="hint">${TYPES[id].character}・${TYPES[id].name}</span></a>`).join('')}
  </div>
  <div class="menu">
    <button class="primary" id="start">${icon('arrow')}${inProgress?'占いを続ける':'占いをはじめる'}</button>
    <p class="meta">エンジニアあるある <i></i> 二択5問 <i></i> 全14タイプ</p>
    <div class="under"><a class="subtle" href="#about">この占いについて</a></div>
  </div>
 </section>`);
 for(const hero of document.querySelectorAll('.party .hero')){
  hero.onpointerenter=hero.onfocus=()=>placeHint(hero);
 }
 $('#start').onclick=inProgress?()=>routeTo('quiz'):startQuiz;
}

// Site navigation. Only the type slug can be shared. Answers stay in this tab's memory.

let answers=[],position=0,inProgress=false,mine=-1,bookFilter='all';
const routeTo=path=>{if(location.hash==='#'+path)render();else location.hash=path};
const typeURL=i=>'#type/'+TYPES[i].slug;
const two=n=>String(n).padStart(2,'0');
const classOf=i=>i<7?'構造図':'振る舞い図';
const colors=['#79f5cf','#ccadff','#ffc665','#62e6ce','#9aacf9','#ffae79','#75d5ff','#ffd99b','#ffa3db','#c4f079','#ffe274','#89bcff','#ffa75e','#ffb3a2','#c6aaff','#a7ef91','#80e7e4','#ffb77e','#7ddcff','#a5e6ff','#ffce59','#f7a784','#eea4ff'];
function track(action,id=-1){
 const detail={event:action};
 if(TYPES[id])detail.type=TYPES[id].slug;
 window.dispatchEvent(new CustomEvent('uml:metric',{detail}));
}
function startQuiz(){
 position=0;answers=[];inProgress=true;mine=-1;
 track('quiz_start');play('start');routeTo('quiz');
}
function question(){
 if(!inProgress){
  if(mine>=0){position=STEPS-1;inProgress=true;mine=-1}
  else{startQuiz();return}
 }
 const path=answers.slice(0,position),q=stepAt(path),num=position+1,left=candidates(path).length;
 showPage('quiz',`
 <section class="quest-wrap">
   <div class="quest window">
    <div class="status-line">
     <span class="counter">第 <b>${num}</b> 問 <span>/ 全${STEPS}問</span></span>
     <span class="step-bars" role="progressbar" aria-label="現在の質問" aria-valuemin="1" aria-valuenow="${num}" aria-valuemax="${STEPS}">${Array.from({length:STEPS},(_,i)=>'<i class="'+(i<position?'done':i===position?'now':'')+'"></i>').join('')}</span>
     <span class="remaining">${icon('book')} 候補 <b>${left}</b>人</span>
    </div>
    <div class="riddle">${art(14)}<h1 id="question-title"><span>${q.scene}</span><span>${q.ask}</span></h1></div>
    <div class="choices" role="group" aria-labelledby="question-title">${q.choices.map((label,i)=>`<button class="choice" data-answer="${i}" aria-pressed="${answers[position]===i}"><span class="letter">${'AB'[i]}</span><span>${label.split(/(?<=[、。])/u).map(part=>'<span class="phrase">'+part+'</span>').join('')}</span>${icon('arrow')}</button>`).join('')}</div>
    <div class="question-actions"><button id="prev">${icon('back')}${position===0?'トップに戻る':'ひとつ戻る'}</button><span>${num===STEPS?'次は占い結果！':'自分に近いほうを選んでね'}</span></div>
   </div>
 </section>`, '第'+num+'問｜UMLタイプ占い');
 $('#prev').onclick=()=>{play('back');if(position>0){position--;question()}else routeTo('home')};
 for(const button of document.querySelectorAll('.choice')){
  button.onclick=()=>{
   if(!button.isConnected)return;
   const nextChoice=Number(button.dataset.answer);
   if(answers[position]!==nextChoice)answers=path.concat(nextChoice);
   if(num===STEPS){
     mine=outcome(answers);inProgress=false;play('result');
     track('quiz_complete',mine);routeTo('type/'+TYPES[mine].slug);
   }else{
     position++;play();question();
   }
  };
 }
}
function trail(){
 const steps=answers.map((a,i)=>{
   const path=answers.slice(0,i),q=stepAt(path);
   return `<li><span class="turn">${i+1}</span><div><span>${q.scene}${q.ask}</span><b>${q.choices[a]}</b></div><button class="revise" data-revise="${i}" aria-label="第${i+1}問に戻って答え直す">変更</button></li>`;
 });
 return `<details class="trail"><summary>${icon('star')} 選んだ5つの答えを振り返る</summary><ol>${steps.join('')}</ol><p>この記録はあなたの画面だけに表示されます。</p></details>`;
}
function resumeLink(){
 return inProgress?'<a class="return" href="#quiz">'+icon('back')+'第'+(position+1)+'問に戻る</a>':mine>=0?'<a class="return" href="'+typeURL(mine)+'">'+icon('back')+'自分の結果に戻る</a>':'';
}
function book(){
 const groups=[['all','すべて',14],['構造図','構造図',7],['振る舞い図','振る舞い図',7]];
 const items=TYPES.map((t,i)=>({t,i})).filter(({i})=>bookFilter==='all'||classOf(i)===bookFilter);
 showPage('book',`
  <section class="book-wrap">
   <h1 class="section-title">${icon('book')} 魔術師図鑑</h1>
   <p class="section-sub">気になる魔術師を選ぶと、性格と図が見られます。</p>
   ${resumeLink()}
   <div class="groups" role="group" aria-label="UMLの分類">${groups.map(([id,label,n])=>`<button data-group="${id}" aria-pressed="${id===bookFilter}">${label} <small>${n}</small></button>`).join('')}</div>
   <div class="index-grid">${items.map(({t,i})=>`<a href="${typeURL(i)}" class="tile" style="--tone:${colors[i]}"><small>No.${two(i+1)}</small>${art(i)}<span class="t-name">${t.name}</span><span class="t-title">${t.character}</span><span class="trait">${t.title}</span></a>`).join('')}</div>
   <div class="bottom-links">${resumeLink()||'<a href="#home" class="return">'+icon('back')+'トップへ</a>'}<a href="#about" class="return">この占いについて</a></div>
  </section>`,'魔術師図鑑｜UMLタイプ占い');
 for(const el of document.querySelectorAll('[data-group]'))el.onclick=()=>{const focus=el.matches(':focus-visible');bookFilter=el.dataset.group;play('pick');book();if(focus)$('[data-group="'+bookFilter+'"]').focus({preventScroll:true})};
}
function diagramBlock(i){
 const t=TYPES[i],title=t.name+'　'+t.exampleTitle;
 return `<div class="diagram-box">
  <div class="diagram-title"><h3>月光草の依頼</h3><button id="zoom" aria-haspopup="dialog">拡大する ＋</button></div>
  <figure class="diagram-content">
   <div class="diagram-paper">
    ${umlChart(i,'inline',title)}
    <div class="uml-key">${classOf(i)}　／　${t.name}</div>
   </div>
   <figcaption>
    <h4>${t.exampleTitle}</h4>
    <p class="prose">${t.example}</p>
    <details class="symbols"><summary>図の記号の読み方</summary>
     <p>${t.key}</p></details>
   </figcaption>
  </figure>
 </div>
 <dialog class="large-chart" id="diagram-dialog" aria-labelledby="dialog-title">
  <div class="large-heading"><strong id="dialog-title">${t.name}</strong><form method="dialog"><button class="close" aria-label="図を閉じる">${icon('close')}</button></form></div>
  <div class="zoom-tools"><button id="zoom-out" aria-label="縮小">−</button><button id="fit" aria-label="元のサイズに戻す">100%</button><button id="zoom-in" aria-label="拡大">＋</button></div>
  <div class="chart-scroll" tabindex="0" aria-label="拡大図の表示範囲">${umlChart(i,'enlarged',title)}</div>
  <div class="uml-key">${classOf(i)}　／　${t.name}</div>
 </dialog>`;
}
function diagramActions(){
 const panel=$('#diagram-dialog'),drawing=$('.class-diagram',panel),scroll=$('.chart-scroll',panel);
 let scale=1;
 function applyScale(n){
  scale=Math.min(2.5,Math.max(1,n));drawing.style.width=(scale*100)+'%';
  $('#fit').textContent=Math.round(scale*100)+'%';
  $('#zoom-out').disabled=scale===1;$('#zoom-in').disabled=scale===2.5;
  scroll.scrollLeft=(scroll.scrollWidth-scroll.clientWidth)/2;
 }
 $('#zoom').onclick=()=>{panel.showModal();scroll.scrollTop=0;applyScale(1)};
 $('#zoom-out').onclick=()=>applyScale(scale-.25);
 $('#zoom-in').onclick=()=>applyScale(scale+.25);
 $('#fit').onclick=()=>applyScale(1);
 $('#jump').onclick=()=>{const section=$('.technical');section.focus({preventScroll:true});section.scrollIntoView({block:'start'})};
}
function result(i){
 const t=TYPES[i],isMine=i===mine,publicLink=makeSharedURL(location.href,t.slug);
 const shareText=(isMine?'私のタイプは':'気になる魔術師は')+'「'+t.name+'」！\n'+t.title+'／'+t.character+'\n#UMLタイプ占い';
 const intro=isMine?'あなたの占い結果':'魔術師図鑑';


 showPage('type',`
 <article class="result-wrap" style="--tone:${colors[i]}">
   <div class="result-nav">${isMine?'<a href="#book">'+icon('book')+' 魔術師図鑑</a>':resumeLink()||'<a href="#book">'+icon('back')+' 図鑑へ</a>'}<button id="jump">図を見る ↓</button><span>No.${two(i+1)} / 14</span></div>
   <section class="result-main window" aria-label="${intro}" id="result-card">
    <div class="portrait"><div class="aura"></div>${art(i)}<span class="role-name">${t.character}</span></div>
    <div class="result-text">
      <p class="kicker">${icon('star')} ${isMine?'あなたのタイプは':classOf(i)} ${icon('star')}</p>
      <h1 class="${t.name.length>9?'long':t.name.length>6?'medium':''}">${t.name}</h1>
      <p class="jp-title">${t.title}</p>
      <p class="voice">${t.quote}</p><p class="prose">${t.profile}</p>
      <p class="example prose">${t.daily}</p>
    </div>
   </section>
   <div class="actions">
    ${publicLink?`<a id="x-share" href="${shareIntent(t,publicLink,isMine).replaceAll('&','&amp;')}" target="_blank" rel="noopener noreferrer" class="outline">𝕏 でシェア</a>`:'<button id="share-preview" class="outline">𝕏 投稿文を見る</button>'}
    <button id="copy-link" class="outline">${publicLink?'リンクをコピー':'結果をコピー'}</button>
    <button class="outline action-bright" id="retry">${inProgress?'占いに戻る':isMine?'もう一度占う':mine>=0?'自分の結果へ':'自分も占う'}</button>
   </div>
   ${isMine?decision(i)+trail():''}
   <section class="notes window">
    <h2>魔術師のプロフィール</h2>
    <dl>${[['強み',t.strong],['弱みとヒント',t.weak],['仕事での行動',t.work]].map(([n,c])=>`<div><dt>${n}</dt><dd class="prose">${c}</dd></div>`).join('')}</dl>
    <h2>相性のいい仲間</h2>
    <div class="buddies">${t.partners.map(([j,why])=>`<a class="partner" href="${typeURL(j)}">${art(j)}<div><h3>${TYPES[j].name}</h3><span class="partner-role">${TYPES[j].character}</span><p class="prose">${why}</p></div>${icon('arrow')}</a>`).join('')}</div>
   </section>
   <section class="technical window" tabindex="-1">
    <p class="kicker">${classOf(i)}</p>
    <h2>${t.name}で見えるもの</h2>
    <p class="prose">${t.tech}</p>${diagramBlock(i)}
    <div class="episode"><span>同じ依頼を別の図で見る</span><strong>${TYPES[(i+1)%14].exampleTitle}</strong><a class="outline" href="#view/${TYPES[(i+1)%14].slug}">${TYPES[(i+1)%14].name} →</a></div>
    <div class="switcher">${TYPES.map((v,n)=>n===i?'<b>'+v.name+'</b>':'<a href="#view/'+v.slug+'">'+v.name+'</a>').join('')}</div>
   </section>
   <footer><p>性格・相性はエンターテインメントとしてお楽しみください。</p><div class="bottom-links"><a href="#book">${icon('book')} 魔術師図鑑</a><a href="#home">トップへ</a></div></footer>
   <dialog id="share-dialog" class="window"><h2 id="dialog-heading">Xの投稿プレビュー</h2><p id="dialog-text" class="prose"></p><p id="dialog-note">個別の回答は投稿文に含まれません。</p><form method="dialog"><button class="outline">閉じる</button></form></dialog>
 </article>`, t.name+'｜'+t.title+'｜UMLタイプ占い');
 diagramActions();
 for(const el of document.querySelectorAll('.revise'))el.onclick=()=>{inProgress=true;mine=-1;position=Number(el.dataset.revise);play('back');routeTo('quiz')};
 const preview=(text,copy=false)=>{$('#dialog-text').textContent=text;$('#dialog-heading').textContent=copy?'選択してコピー':'Xの投稿プレビュー';$('#dialog-note').hidden=copy;$('#share-dialog').showModal()};
 if($('#share-preview'))$('#share-preview').onclick=()=>preview(shareText);
 if($('#x-share'))$('#x-share').onclick=()=>track('x_click',i);

 $('#retry').onclick=()=>{if(inProgress)routeTo('quiz');else if(!isMine&&mine>=0)routeTo('type/'+TYPES[mine].slug);else startQuiz()};
 $('#copy-link').onclick=async()=>{const value=publicLink||shareText;try{await navigator.clipboard.writeText(value);notify(publicLink?'リンクをコピーしました':'結果をコピーしました')}catch{preview(value,true)}};
}
const focusOf=[
 '冒険者と依頼の間にある、どの例にも通じるルール',
 'その瞬間に、誰の名前がどこに残っていたか',
 '情報をどこにまとめ、どこから参照するか',
 '機能の境目で、お互いに何を受け渡すか',
 '実際にどのマシンで何が動くか',
 '受付の内側で、誰がどの役目を引き受けるか',
 '図に付ける目印の意味と、使ってよい場所',
 '誰がどんな目的でアプリを使うか',
 '現場の人が次に何をするか',
 '何をきっかけに依頼の状態が変わるか',
 '誰が、誰に、何を、どの順で送ったか',
 '送り主と受け手がつくる連絡の経路',
 '2人の画面で、同じ表示が何秒重なったか',
 'いくつものやり取りが分かれたり合流したりする場所'
];
function decision(i){
 const q=stepAt(answers.slice(0,4)),pick=answers[4],other=outcome([...answers.slice(0,4),1-pick]);
 return `<section class="fork"><h2>なぜ、この図？</h2><p class="prose reason">最後にあなたが注目したのは、<b>「${focusOf[i]}」。</b>${TYPES[i].name}を使うと、そこを絵にして伝えられます。</p><p class="prose">${q.scene}${q.ask}</p><div>${[i,other].map((id,n)=>`<a href="${n?typeURL(id):'#view/'+TYPES[i].slug}">${art(id)}<span><small>${n?'もう一方の答え':'あなたの答え'}　${'AB'[n?1-pick:pick]}</small><b>${TYPES[id].name}</b><em>${q.choices[n?1-pick:pick]}</em></span></a>`).join('')}</div><button class="revise" data-revise="4">第5問を選び直す</button></section>`;
}
function about(){
 showPage('about',`
 <section class="about-wrap"><div class="window notes">
  <h1>この占いについて</h1>
  <p class="prose">定員1人の依頼で、2人の画面に「受注完了」。あなたはギルドの受付アプリを担当する開発者です。案内役のフクロウと一緒に、気になるほうを5回選んでください。正解を当てる必要はありません。</p>
  <h2>UMLって何？</h2>
  <p class="prose">UML（統一モデリング言語）は、システムの仕組みを図で伝えるための共通の表現方法です。何がどうつながるかを描く構造図と、何がどう動くかを描く振る舞い図があります。</p>
  <p class="prose">魔術師図鑑では、同じ「月光草の採取」の依頼を14種類の図で見比べられます。図は違いを伝えるための簡略例です。正常時の例や、別の原因を想定した例もあります。</p>
  <h2>結果の決まり方</h2>
  <p class="prose">二択で5問。前の答えで次の問いが変わり、候補は14人から7人、4人、3人、2人、最後の1人に絞られます。同じ道を選べば同じ結果です。トップ画面の魔術師は毎回ランダムに登場します。</p>
  <p class="prose">性格・相性は「AI三分クッキング」の創作です。技術力の評価や心理検査を目的としたものではありません。</p>
  <h2>回答と共有について</h2>
  <p class="prose">回答はこのタブの中で処理し、再読み込みで消えます。共有リンクに含まれるのは結果のタイプだけです。Xで共有するときは、投稿画面で内容を確認してから投稿できます。</p>
  <h2>参考資料とクレジット</h2>
  <p class="prose"><a href="https://www.omg.org/spec/UML/2.5.1/" target="_blank" rel="noreferrer">OMG Unified Modeling Language 2.5.1</a><br><a href="https://www.gliffy.com/blog/uml-2-5-diagram-types-and-templates" target="_blank" rel="noreferrer">Gliffy　14 UML Diagram Types</a><br>フォント　<a href="assets/OFL-DotGothic16.txt" download="OFL-DotGothic16.txt">DotGothic16 / SIL Open Font License</a><br>魔術師と背景　AI三分クッキング（生成AIを使用）</p>
 </div><div class="bottom-links">${resumeLink()||'<a href="#home">トップへ</a>'}<a href="#book">魔術師図鑑</a></div></section>`,'この占いについて｜UMLタイプ占い');
}
function render(){
 const hash=location.hash.slice(1);
 if(hash==='quiz')question();
 else if(hash==='book')book();
 else if(hash==='about')about();
 else if(hash.startsWith('view/')&&slugIndex(hash.slice(5))!==-1){result(slugIndex(hash.slice(5)));$('#jump').click()}
 else if(hash.startsWith('type/')&&slugIndex(hash.slice(5))!==-1)result(slugIndex(hash.slice(5)));
 else home();
}
window.addEventListener('hashchange',render);
window.addEventListener('pageshow',e=>{if(e.persisted&&document.body.dataset.page==='home')home()});
window.addEventListener('resize',()=>{
 const hero=$('.hero:focus-visible, .hero:hover');
 if(hero)placeHint(hero);
});
document.addEventListener('keydown',e=>{
 if(e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey||e.repeat||document.querySelector('dialog[open]'))return;
 if(document.body.dataset.page==='quiz'){
  const n='ab'.indexOf(e.key.toLowerCase());
  if(e.key.length===1&&n>=0&&n<2){e.preventDefault();document.querySelectorAll('.choice')[n]?.click()}
  if(e.key==='ArrowLeft'){e.preventDefault();$('#prev')?.click()}
 }
});
makeSky();render();track('visit');
