'use strict';
// All coordinates use the same 440-unit paper width. Keep the markers local to each copy.
function umlChart(id,prefix,title){
 const ink='#23375e',blue='#dfedff',teal='#c8f4e8',gold='#fff0be',violet='#ebe4ff',white='#ffffff';
 const marker=(name,d,fill=ink)=>'<marker id="'+prefix+name+'" viewBox="0 0 12 12" refX="11" refY="6" markerWidth="8" markerHeight="8" orient="auto"><path d="'+d+'" fill="'+fill+'" stroke="'+ink+'" stroke-width="1.35"/></marker>';
 const defs='<defs>'+marker('a','M1 1L11 6L1 11Z')+marker('o','M1 1L11 6L1 11','none')+marker('h','M1 1L11 6L1 11Z',white)+'</defs>';
 const path=(d,end='',dash='',fill='none',stroke=ink,w=2)=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${w}" ${dash?'stroke-dasharray="'+dash+'"':''} ${end?'marker-end="url(#'+prefix+end+')"':''}/>`;
 const rect=(x,y,w,h,fill=white,r=0,stroke=ink)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" rx="${r}" stroke="${stroke}" stroke-width="2"/>`;
 const label=(x,y,str,size=17,weight=600,extra='')=>`<text x="${x}" y="${y}" font-size="${size}" fill="${ink}" font-weight="${weight}" text-anchor="middle" ${extra}>${str}</text>`;
 const node=(x,y,w,h,str,fill=blue,r=0,size=17)=>rect(x,y,w,h,fill,r)+label(x+w/2,y+h/2+size*.35,str,size);
 const circle=(x,y,r,fill=ink)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${ink}" stroke-width="2"/>`;
 const start=(x,y)=>circle(x,y,8),finish=(x,y)=>circle(x,y,12,white)+circle(x,y,7);
 const diamond=(x,y)=>path('M'+x+' '+(y-16)+'l22 16-22 16-22-16Z','','',gold);
 const record=(x,y,w,name,attr,fill=blue,object=false)=>rect(x,y,w,74,white)+rect(x,y,w,37,fill)+label(x+w/2,y+25,name,17,700,object?'text-decoration="underline"':'')+label(x+w/2,y+62,attr,16,500);
 const stereo=(x,y,w,type,name,fill=blue)=>rect(x,y,w,62,fill)+label(x+w/2,y+23,'«'+type+'»',15,500)+label(x+w/2,y+48,name,18);
 const pkg=(x,y,w,name,fill)=>rect(x,y,w*.43,16,fill)+node(x,y+16,w,49,name,fill);
 const machine=(x,y,w,place,version)=>path('M'+x+' '+y+'l14 -12h'+w+'v99l-14 12V'+y+'l14 -12h-'+w+'Z','','','#bdcff0')+rect(x,y,w,99,white)+label(x+w/2,y+24,place)+stereo(x+8,y+30,w-16,'artifact',version,teal);
 const actor=(x,y,name)=>circle(x,y,10,gold)+path('M'+x+' '+(y+10)+'v28m-18 -17h36m-31 38l13 -21l13 21')+label(x,y+82,name,16);
 const oval=(x,y,str,fill)=>`<ellipse cx="${x}" cy="${y}" rx="92" ry="26" fill="${fill}" stroke="${ink}" stroke-width="2"/>`+label(x,y+6,str);
 const ref=(x,y,w,name,fill)=>rect(x,y,w,63,fill)+path('M'+x+' '+y+'h47v13l-10 10h-37Z','','',white)+label(x+20,y+17,'ref',15)+label(x+w/2,y+46,name);
 const arrow=d=>path(d,'a');
 let g='',height=300;
 switch(id){
 case 0:
  height=190;
  g=record(10,57,146,'冒険者','会員番号',teal)+record(284,57,146,'依頼','件名',blue)+path('M156 95H284')+label(180,83,'0..1')+label(261,83,'0..*')+label(220,122,'受ける',16);
  break;
 case 1:
  height=244;
  g=record(12,24,165,'ミナ：冒険者','会員番号 = 12',teal,true)+record(264,24,164,'Q17：依頼','件名 = 月光草の採取',blue,true)+path('M177 62H264')+label(220,51,'受ける',16)+record(12,145,165,'ソラ：冒険者','会員番号 = 23',gold,true);
  break;
 case 2:
  height=240;
  g=pkg(139,12,162,'受付',blue)+pkg(22,154,164,'会員',teal)+pkg(254,154,164,'依頼管理',violet)+path('M174 77L86 154','o','7 4')+path('M265 77L360 170','o','7 4');
  break;
 case 3:
  height=276;
  g=stereo(116,14,208,'component','受付',blue)+stereo(116,107,208,'interface','完了通知',gold)+stereo(116,200,208,'component','通知サービス',teal)+path('M220 76V106','o','5 4')+label(280,96,'«use»',15)+path('M220 200V170','h','5 4');
  break;
 case 4:
  height=314;
  g=path('M179 122L104 182M260 122L337 182')+machine(129,23,168,'ギルド端末','受付画面')+machine(14,194,178,'東塔サーバー','受付 第2版')+machine(232,194,178,'西塔サーバー','受付 第1版');
  break;
 case 5:
  height=270;
  g=rect(22,49,396,199,white)+label(220,77,'受付アプリ',19)+node(49,112,151,82,'判定役：空き判定',blue,0,16)+node(244,112,151,82,'記録役：台帳記録',teal,0,16)+path('M22 153H49M200 153H244')+rect(14,145,16,16,gold)+label(65,101,'受付口',15);
  break;
 case 6:
  height=306;
  g=rect(65,15,310,163,violet)+label(220,43,'«profile» ギルド',18)+rect(98,59,244,101,white)+label(220,82,'«stereotype»',16)+label(220,108,'要承認',19)+path('M98 120H342')+label(220,146,'承認者の役職：String',16,500)+stereo(128,228,184,'metaclass','Class',teal)+path('M220 160V215')+path('M210 211H230L220 228Z','','',ink);
  break;
 case 7:
  height=274;
  g=rect(109,12,222,248,white)+label(220,39,'受付アプリ',18)+path('M44 118L128 80M44 118L128 144M394 167L312 144M394 167L312 213')+actor(44,97,'冒険者')+actor(394,146,'受付係')+oval(220,80,'依頼を受ける',teal)+oval(220,144,'空きを確認する',blue)+oval(220,213,'代理で申し込む',gold);
  break;
 case 8:
  height=332;
  g=start(220,15)+arrow('M220 23V44')+node(131,45,178,42,'空きを確認する',blue,14)+arrow('M220 87V110')+diamond(220,127)+arrow('M198 127H106V180')+arrow('M242 127H334V180')+label(150,116,'[空きあり]',15)+label(291,116,'[満員]',15)+node(16,181,180,45,'受注を登録する',teal,15)+node(244,181,180,45,'満員を案内する',gold,15)+arrow('M106 226V258H197')+arrow('M334 226V258H243')+diamond(220,258)+arrow('M220 274V296')+finish(220,309);
  break;
 case 9:
  height=302;
  g=start(220,14)+arrow('M220 22V38')+node(144,39,152,50,'募集中',teal,16)+node(144,127,152,50,'仮押さえ中',gold,16)+node(144,230,152,50,'受注済み',blue,16)+arrow('M220 89V126')+label(278,113,'電話で確保',16)+arrow('M144 152H70V64H143')+label(70,177,'時間切れ',16)+arrow('M220 177V229')+label(250,209,'確定',16)+arrow('M296 64H371V255H297')+label(369,279,'アプリで受注',15);
  break;
 case 10:
  height=302;
  g=[['ミナ',teal],['受付',blue],['台帳',gold]].map(([name,c],n)=>node(8+n*158,15,108,42,name,c)+path('M'+(62+n*158)+' 57V289','','6 5')).join('')+arrow('M62 103H219')+label(141,94,'申し込む')+arrow('M220 157H377')+label(299,148,'登録する')+path('M378 211H221','o','6 4')+label(299,202,'登録済み')+path('M220 265H63','o','6 4')+label(141,256,'受注完了');
  break;
 case 11:
  height=274;
  g=node(12,47,138,46,'ミナの端末',teal)+node(302,47,126,46,'受付',blue)+node(140,205,160,45,'通知係',gold)+path('M150 70H302M80 93L190 205M365 93L252 205')+path('M161 52H289','o')+label(225,39,'1：申込',16)+path('M385 101L319 167','o')+label(354,189,'1.1：通知依頼',16)+path('M125 171L57 103','o')+label(81,194,'1.1.1：完了通知',16);
  break;
 case 12:
  height=282;
  g=rect(15,14,410,254,white)+rect(198,15,88,210,gold,0,'none')+path('M15 118H425M15 225H425M110 14V225')+[0,1,2,3].map((n)=>path('M'+(110+n*88)+' 14V233','','4 4','none','#849cc2',1.4)+label(110+n*88,253,n?(n*.2).toFixed(1):'0',16)).join('')+label(405,253,'秒',15)+label(41,71,'ミナ',15)+label(41,175,'ソラ',15)+[0,105].map(y=>label(84,51+y,'空き',15)+label(84,96+y,'満員',15)).join('')+path('M110 46H286V91H424','','','none','#1861b5',4)+path('M110 196H198V151H374V196H424','','','none','#007764',4)+label(242,76,'0.2秒',17);
  break;
 case 13:
  height=365;
  g=start(220,17)+arrow('M220 25V46')+diamond(220,63)+arrow('M198 63H107V99')+arrow('M242 63H333V99')+label(148,51,'[アプリ]',15)+label(290,51,'[電話]',15)+ref(13,100,188,'アプリ受付',blue)+ref(239,100,188,'代理受付',violet)+arrow('M107 163V197H197')+arrow('M333 163V197H243')+diamond(220,197)+arrow('M220 213V235')+ref(130,236,180,'完了通知',teal)+arrow('M220 299V329')+finish(220,342);
  break;
 }
 return `<svg class="class-diagram" viewBox="0 0 440 ${height}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${title}" style="font-family:var(--read);letter-spacing:0"><title>${title}</title>${defs}${g}</svg>`;
}
