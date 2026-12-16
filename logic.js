'use strict';
// A path is private to the current tab and never appears in a link.
function pathKey(answers){
 if(!Array.isArray(answers)||answers.length>STEPS)throw new RangeError('回答の数を確認してください');
 let key='';
 for(const choice of answers){
  if(choice!==0&&choice!==1)throw new RangeError('二択のどちらかを選んでください');
  key+=choice===0?'A':'B';
 }
 return key;
}
function stepAt(answers){
 const key=pathKey(answers),branch=BRANCHES[key];
 if(!branch)throw new RangeError('すでに最終結果が出ています');
 return {...PROMPTS[branch.question],choices:branch.choices};
}
function outcome(answers){
 const key=pathKey(answers);
 if(key.length!==STEPS)throw new RangeError('全問に回答してください');
 const node=BRANCHES[key.slice(0,-1)];
 const slug=node.results[answers[STEPS-1]];
 const winner=TYPES.findIndex(t=>t.slug===slug);
 if(winner<0)throw new Error('未定義のタイプです');
 return winner;
}
function candidates(answers){
 if(answers.length===STEPS)return [outcome(answers)];
 return Array.from(new Set([0,1].flatMap(choice=>candidates([...answers,choice]))));
}
function makeSharedURL(source,slug){
 const url=new URL(source);url.search='';url.hash='type/'+slug;
 if(url.pathname.endsWith('/index.html'))url.pathname=url.pathname.slice(0,-10);
 if(url.protocol!=='https:'||['localhost','127.0.0.1','[::1]'].includes(url.hostname))return '';
 return url.href;
}
function shareIntent(type,url,isMine=true){
 const target=new URL('https://twitter.com/intent/tweet');
 target.searchParams.set('text',(isMine?'私のタイプは':'気になる魔術師は')+'「'+type.name+'」！\n'+type.title+'／'+type.character+'\n#UMLタイプ占い');
 if(url)target.searchParams.set('url',url);
 return target.href;
}
