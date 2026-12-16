import { type Scene, blue, red, grey, Plot, tag, box } from '../model';

export default {
  title:"只算剛好命中，會漏掉什麼？",
  ask:"獨立猜四題是非題，每題猜中的機率都是一半。事先只懷疑猜得太準，結果中三題。請把觀察到與更極端的情形一起圈入。",
  start:0, goal:1,
  choices:["剛好3次","至少3次","只有4次"],
  draw:n=><Plot label={'納入 '+[4,5,1][n]+' 種序列，共十六種'}>
    {[1,4,6,4,1].map((v,k)=>{
      const on=n===0?k===3:n===1?k>=3:k===4;
      return <g key={k}>{box(18+k*56,115-15*v,36,v*15,on?red:grey)}
        {tag(36+k*56,108-15*v,v,on?red:blue)}{tag(36+k*56,139,k+' 次')}</g>;
    })}
  </Plot>,
  explain:n=>['剛好中三次有四種序列。若全中，難道更不值得檢查嗎？','中三次有四種，全中有一種。這條右尾的機率是 $5/16$，要把實際觀察值也算進去。','只剩比觀察值更極端的情形，還漏了這次真的發生的結果。'][n],
} satisfies Scene;
