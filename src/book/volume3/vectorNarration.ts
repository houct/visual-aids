import { complete, finished, pq, solved, stage, transfer, type VectorState } from './vectorModel';
import { vectorClips } from './vectorClips';

export const passages = [
  [1,'認識向量','.vn-intro'],
  [3,'有向線段','.vi-plane'],
  [4,'平移與比較向量','.vi-plane'],
  [10,'位置與位移','#investigation > p'],
  [11,'水平與鉛直分量','.vi-given'],
  [13,'向量的坐標','#reason'],
  [14,'路程與位移','.vi-distance'],
  [16,'坐標與長度','.vi-rules'],
  [17,'移到原點','.vi-origin-plot'],
  [18,'位置向量','.vi-position'],
  [19,'縮短箭頭','[data-panel=variant]'],
  [21,'零向量','[data-panel=variant]'],
  [22,'反向量','[data-panel=variant]'],
  [24,'去程與回程','.vi-return-check'],
  [26,'練習一','[data-practice="1"]'],
  [29,'練習二','[data-practice="2"]'],
  [31,'練習三','[data-practice="3"]'],
  [35,'重點整理','.vi-summary'],
] as const;

export function passage(beat:number){
  let result:typeof passages[number]=passages[0];
  for(const item of passages){
    if(item[0]>beat)break;
    result=item;
  }
  return result;
}

export const clipAt=(beat:number)=>vectorClips.findIndex(c=>c.beat===beat);
export const thoughts:Record<string,string>={
  '01':'兩人的位移相同嗎？',
  '14':'走了 7 格，位移的大小也是 7 嗎？',
};

// Each entry protects the start of an explanation, never the end of a timer.
// Return the actual activity to revisit, including the two checks inside each calculation.
export function beforeClip(file:string,s:VectorState,teacher:boolean,exploring:boolean){
  if(teacher)return;
  const stop=(hint:string,target:string)=>({hint,target});
  const {reached:r}=s;
  switch(file){
    case '04': if(r<stage.compare)return stop('按圖 1 下方的「試試平移」。','.vi-plane .vi-actions .c3-next');break;
    case '06': if(exploring)return stop(s.building?'按「回到作圖」。':'拖動綠箭頭看看，再按「從 C 畫箭頭」。','.vi-plane .vi-actions .c3-next');break;
    case '07':
      if(exploring)return stop('按「回到作圖」，從 C 畫箭頭。','.vi-plane .vi-actions .c3-next');
      if(!s.built){
        if(s.compared)return stop('直接移動 D，再試一次。','.vi-plane > svg');
        if(!s.d)return stop('從 C 出發，在圖上點出終點 D。','.vi-plane > svg');
        return stop('選好終點後，按「核對箭頭」。','.vi-plane .vi-actions .c3-next');
      }
      break;
    case '10': if(!s.built&&s.legacy<2)return stop('先在圖 1 完成作圖。','.vi-plane');break;
    case '13': if(!complete(s))return stop(s.example?'看看箭頭的方向，再選一次。':'選出鉛直分量的算式。','.vi-turn .vi-actions');break;
    case '14': if(r<stage.length)return stop('讀完兩個分量的表示法，再看長度。','.vi-derive .vi-marker');break;
    case '17': if(r<stage.origin)return stop('先讀完坐標和長度的公式。','.c3-rule .vi-marker');break;
    case '18': if(r<stage.position)return stop('按「把 A 移到原點」。','.vi-origin-plot .c3-choice');break;
    case '19': if(r<stage.zero)return stop('先讀完位置向量的說明。','.vi-origin + .vi-marker');break;
    case '21': if(r<stage.returnTrip)return stop('把 B 拖到 A，或按「讓 B 與 A 重合」。','[data-panel=variant] svg[role=group]');break;
    case '22': if(r<stage.reverse)return s.scale===0?
      stop('先按「讓 B 回到原位」。','[data-panel=variant] .vi-actions .c3-choice'):
      stop('選「回程 B 到 A」。','.vi-trips button:last-child');break;
    case '25': if(s.returnChoice!==1&&r<stage.practice)return stop('選出回程的位移。','.vi-return-check');break;
    case '26': if(r<stage.practice)return stop('讀完回程的說明，再試第一題。','.vi-return-check .vi-marker');break;
    case '27': if(!solved(s.first,pq))return stop('點選數字列出兩個分量，再按「核對列式」。','[data-practice="1"] .vi-builder');break;
    case '28': if(!s.firstLength)return stop('選出計算 PQ 長度的算式。','[data-practice="1"] .vi-length');break;
    case '30': if(!s.identified)return stop('選出所有相等的向量，再核對選取。','[data-panel=identify]');break;
    case '31b': if(!solved(s.last,transfer))return stop('從 A 到 B，各改變多少？列式後按「核對列式」。','[data-practice="3"] .vi-builder');break;
    case '33a': if(!s.placed)return s.endpoint?
      stop('可拖動 D 修改，選好後按「核對終點」。','.vi-endpoint .vi-confirm'):
      stop('在圖上點出終點 D。','.vi-endpoint svg[role=img]');break;
    case '33b': if(!s.lastLength)return stop('選出求 CD 長度的算式。','[data-practice="3"] .vi-length');break;
    case '35': if(!finished(s))return stop('請先完成練習。','#apply');break;
  }
}
