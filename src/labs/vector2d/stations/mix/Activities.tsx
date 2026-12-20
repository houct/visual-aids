import {useState} from 'react';
import {ArrowLeft,ChevronRight,Flag,Hand,Lightbulb} from 'lucide-react';
import {stationHref} from '../../../../data/labs';
import {cardIds,cards,parameters,type Book,type Card,type Play,type Route} from './activity';
import {coords,endpoint,equal,initial,movement,origin,reached,reachText,same,type FactorKey,type MixState} from './model';

export function destination(play:Play,card?:Card,current=false){
  const route:Route=play==='challenge'?{play,back:card,current}:{play,card,current};
  const query=parameters(route,new URLSearchParams(location.hash.split('?')[1]).get('preview')==='all');
  return stationHref('mix')+(query?'?'+query:'');
}

export function Modes({route}:{route:Route}){
  return <nav aria-label="玩法" className="mc-modes">
    {(['free','try','challenge'] as const).map((mode,i)=>{
      const Icon=[Hand,Lightbulb,Flag][i];
      const href=mode==='challenge'?destination(mode,route.card??route.back,route.current):destination(mode);
      return <a key={mode} href={href} aria-current={mode===route.play?'page':undefined}>
        <Icon/>{['自由玩','試試看','挑戰'][i]}</a>;
    })}
  </nav>;
}

export function ChooseCard({book}:{book:Book}){
  const [choice,pick]=useState<Card>();
  const doc=choice&&book[choice].doc;
  const resume=doc&&!!(doc.past.length||doc.future.length);
  if(choice)return <div className="mc-editor">
    <button className="mc-back" onClick={()=>pick(undefined)}><ArrowLeft/>換問題</button>
    <h2>{cards[choice].question}</h2>
    <p>{choice==='collapse'?'這個例子會打開斜格紙，讓你改變綠箭頭的高度。':'沿用原圖時，改動會留在自由玩。'} 題目的例子會另外開一張圖。</p>
    <div className="mc-options">
      {choice!=='collapse'&&<a href={destination('try',choice,true)}>用我的圖</a>}
      <a className="mc-primary" href={destination('try',choice)}>{resume?'接續上次的例子':'用題目的例子'}</a>
    </div>
    <a className="mc-back" href={destination('free')}>保留我的圖，回自由玩</a>
  </div>;
  return <div className="mc-editor mc-cards">
    <h2>挑一個問題試試</h2>
    {cardIds.map((id,i)=><button key={id} onClick={()=>pick(id)}>
      <span>0{i+1}</span><div><b>{cards[id].title}</b><p>{cards[id].question}</p></div><ChevronRight/>
    </button>)}
  </div>;
}

export function Prompt({data,previous,axis,target}:{data:MixState;previous?:MixState;axis:FactorKey;target:boolean}){
  const q=endpoint(data),before=previous&&endpoint(previous);
  const vector=data[axis==='t'?'v':'u'];
  const first=same(initial,data)&&axis==='t'&&!before;
  const diff=before&&movement(before,q);
  let title=axis==='t'?'綠色多走一次，終點怎麼變？':'拉動藍色滑桿，終點怎麼變？';
  let detail=equal(origin,vector)?'這是一支零向量。試試「改方向」。':'每多一次，'+movement(origin,vector)+'。';
  if(first&&!target){
    title='再走一次綠箭頭，會到圈裡嗎？';
    detail='把綠色滑桿從 1 拉到 2，也可以直接點 2。';
  }else if(target){
    title='把目標放到別的地方。';
    detail='拖動粉紅圈或點格點，再調整箭頭走到 P。';
  }else if(reached(data)){
    title='到了！換個目標試試看。';
    detail='按「移動目標」換一個 P，或拖 Q 改走法。';
  }else if(data[axis]===0&&!data.box&&!equal(origin,vector)){
    title='走 0 次，這一段就消失了。';
    detail='往左拉到負數，看看箭頭會朝哪裡。';
  }else if(data[axis]<0&&!equal(origin,vector)){
    title='倍數變負，箭頭反過來了。';
    detail='長度跟著倍數的絕對值改變。';
  }
  const limited=data.box||data.u[0]*data.v[1]===data.u[1]*data.v[0];
  if(!target&&same(data,{...initial,t:2})&&previous&&same(previous,initial)){
    title='到了！綠色多走一次，藍色沒變。';
    detail='終點從 '+coords(endpoint(previous))+' 移到 '+coords(q)+'。';
  }
  if(limited&&!target){
    title=reached(data)?'到了！換個目標試試看。':data.box?'兩支箭頭各取 0 到 1 份':'試著改變兩支箭頭的方向。';
    detail=reachText(data)+'。用滑桿改走法。';
  }
  return <div className="mc-prompt">
    <div role="status"><h2>{title}</h2><p>{detail}</p></div>
    {before&&diff&&!target&&!first&&<div className="mc-delta"><span>虛線到實線</span> {diff}</div>}
  </div>;
}

export function Hints({list,count,next}:{list:string[];count:number;next:()=>void}){
  return <button className="mc-hint" disabled={count===list.length} onClick={next} aria-label="提示">
    <Lightbulb/>{count?'提示 '+count+'/3':'提示'}</button>;
}
