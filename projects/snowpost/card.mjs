// Snowpost's editor and typography model. It has no access to the DOM or network.
export const offers=[
  {id:'grocery',name:'Grocery drop-off',title:'A little less to carry.',note:'I can leave groceries by your door on Saturday.'},
  {id:'snow',name:'Clear a path',title:'A path through the snow.',note:'With your okay, I can clear the front walk after the next snowfall.'},
  {id:'pet',name:'Walk the dog',title:'One less winter chore.',note:'If it helps, I can take the dog for a walk on Thursday afternoon.'},
  {id:'library',name:'Pick up books',title:'A few good stories.',note:'I can pick up your library books on Friday and leave them by your door.'},
  {id:'custom',name:'My own words',title:'Thinking of you.',note:''}
]
export const scenes=[
  {name:'Winter fox',alt:'A red fox curls beneath a snowy fir and moon.'},
  {name:'Red cardinal',alt:'A red cardinal perches on a winterberry branch.'},
  {name:'Cabin light',alt:'A star shines over a cabin with glowing windows in the snow.'}
]
export const reply='No need to write back.'
export function start(){
  return {scene:0,offer:'grocery',drafts:Object.fromEntries(offers.map(o=>[o.id,o.note])),name:'Sam',gentle:true}
}
export function change(state,field,value){
  const s={...state}
  switch(field){
    case 'offer':
      if(!offers.some(o=>o.id===value))throw Error('Choose one of the listed offers.')
      s.offer=value
      break
    case 'scene':
      if(!Number.isInteger(value)||!scenes[value])throw Error('Choose an illustrated scene.')
      s.scene=value
      break
    case 'gentle':s.gentle=Boolean(value);break
    case 'name':
    case 'note':{
      if(typeof value!=='string')throw Error('Enter text.')
      const max=field==='note'?180:32
      if(value.length>max)throw Error('Please use at most '+max+' characters.')
      if(field==='note')s.drafts={...state.drafts,[state.offer]:value}
      else s.name=value
      break
    }
    default:throw Error('Unknown card field.')
  }
  return s
}
const tidy=value=>value.normalize('NFC').replace(/[\u0000-\u001f\u007f-\u009f\u200b\u202a-\u202e\u2066-\u2069]/gu,' ').replace(/\s+/gu,' ').trim()
export function message(s){
  const note=tidy(s.drafts[s.offer]),name=tidy(s.name)
  const heading=offers.find(o=>o.id===s.offer).title
  const line=s.gentle&&!/\bno need to write back\b/iu.test(note)?reply:''
  const sign=name?'With care, '+name:''
  const description=scenes[s.scene].alt
  return {heading,note,line,sign,description}
}
export function textVersion(card){
  return [card.heading,card.note,card.line,card.sign,'Illustration — '+card.description].filter(Boolean).join('\n\n')+'\n'
}
export function cues(card){
  if(!card.note)return {required:true,text:'Write a short note to finish this card.'}
  if(card.line&&(/\?/.test(card.note)||/\b(?:please (?:text|call|reply|respond)|let me know|write (?:me )?back|reply (?:by|soon|today))\b/iu.test(card.note))){
    return {required:false,text:'This note may ask for a reply. Consider a simple offer or turn off the extra line.'}
  }
  return {required:false,text:''}
}
const segmenter=typeof Intl.Segmenter==='function'?new Intl.Segmenter(undefined,{granularity:'grapheme'}):null
function glyphs(word){
  return segmenter?Array.from(segmenter.segment(word),p=>p.segment):Array.from(word)
}
// Balance widths across whole lines. Split only tokens that cannot fit on one line.
export function balance(input,limit,measure){
  const words=tidy(input).split(' ').filter(Boolean)
  const parts=[]
  for(const word of words){
    if(measure(word)<=limit){parts.push({text:word,space:true});continue}
    let chunk=''
    for(const glyph of glyphs(word)){
      if(measure(glyph)>limit)return null
      if(measure(chunk+glyph)>limit){
        parts.push({text:chunk,space:false})
        chunk=''
      }
      chunk+=glyph
    }
    if(chunk)parts.push({text:chunk,space:true})
  }
  const n=parts.length
  const cost=new Array(n+1).fill(Infinity)
  const next=new Array(n)
  cost[n]=0
  for(let i=n-1;i>=0;i--){
    let line=''
    for(let j=i;j<n;j++){
      line+=(j>i&&parts[j-1].space?' ':'')+parts[j].text
      const w=measure(line)
      if(w>limit)break
      const penalty=cost[j+1]+limit**2+(limit-w)**2
      if(penalty<cost[i]){
        cost[i]=penalty
        next[i]={line,end:j+1}
      }
    }
  }
  const lines=[]
  for(let i=0;i<n;i=next[i].end){
    if(!next[i])return null
    lines.push(next[i].line)
  }
  return lines
}
export const bounds={width:1800,height:1200,top:651,bottom:1118,max:1540}
// A dynamic type scale keeps the optional text inside its own printable area.
export function arrange(card,measure){
  const {top,bottom,max}=bounds
  for(const factor of [1,.94,.88,.82,.76,.71,.67]){
    const rows=[]
    const put=(kind,text,size,leading)=>{
      if(!text)return true
      if(measure(text,size,kind)>max)return false
      rows.push({kind,text,size,height:Math.round(size*leading)})
      return true
    }
    let title=Math.round(151*factor)
    while(title>85&&measure(card.heading,title,'title')>max)title-=2
    if(!put('title',card.heading,title,1.1))continue
    const body=Math.round(54*factor)
    const lines=balance(card.note,max,text=>measure(text,body,'note'))
    if(!lines||!lines.every(text=>put('note',text,body,1.27)))continue
    if(!put('note',card.line,body,1.27))continue
    let sign=Math.round(67*factor)
    while(sign>34&&measure(card.sign,sign,'sign')>max)sign--
    if(!put('sign',card.sign,sign,1.41))continue
    const total=rows.reduce((sum,row)=>sum+row.height,0)
    if(total>bottom-top)continue
    let y=top+(bottom-top-total)/2
    for(const row of rows){
      row.center=y+row.height/2
      y+=row.height
    }
    return rows
  }
  return null
}
