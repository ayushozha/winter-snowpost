import {arrange,bounds} from './card.mjs'

const serif='Georgia, "Times New Roman", serif'
function face(size,kind){
  return kind==='title'?'bold '+size+'px '+serif:kind==='sign'?'italic '+size+'px '+serif:'500 '+size+'px Arial,sans-serif'
}
// The atlas contains three independent illustrations. The preview, controls,
// image and printed copy all take their image from the same original panel.
export function scene(ctx,atlas,index,x,y,w,h){
  const slice=atlas.naturalHeight/3
  const sh=slice-6,sw=sh*w/h
  const left=(atlas.naturalWidth-sw)/2
  ctx.drawImage(atlas,left,index*slice+3,sw,sh,x,y,w,h)
}
function diamond(ctx,x,y){
  ctx.save()
  ctx.translate(x,y)
  ctx.beginPath()
  ctx.moveTo(0,-22)
  ctx.quadraticCurveTo(2,-2,22,0)
  ctx.quadraticCurveTo(2,2,0,22)
  ctx.quadraticCurveTo(-2,2,-22,0)
  ctx.quadraticCurveTo(-2,-2,0,-22)
  ctx.fillStyle='#bb2817'
  ctx.fill()
  ctx.restore()
}
export function draw(target,atlas,index,card){
  const ctx=target.getContext('2d',{alpha:false})
  const {width:w,height:h}=bounds
  const rows=arrange(card,(text,size,kind)=>{
    const font=face(size,kind)
    if(ctx.font!==font)ctx.font=font
    return ctx.measureText(text).width
  })
  ctx.fillStyle='#fff2d9'
  ctx.fillRect(0,0,w,h)
  ctx.lineJoin='miter'
  ctx.strokeStyle='#bb2817'
  for(const [inset,width] of [[29,5],[44,3]]){
    ctx.lineWidth=width
    ctx.strokeRect(inset,inset,w-2*inset,h-2*inset)
  }
  ctx.save()
  ctx.beginPath()
  ctx.moveTo(133,70)
  ctx.lineTo(w-133,70)
  ctx.quadraticCurveTo(w-126,122,w-70,133)
  ctx.lineTo(w-70,640)
  ctx.lineTo(70,640)
  ctx.lineTo(70,133)
  ctx.quadraticCurveTo(126,122,133,70)
  ctx.closePath()
  ctx.clip()
  ctx.imageSmoothingEnabled=true
  ctx.imageSmoothingQuality='high'
  scene(ctx,atlas,index,70,70,w-140,570)
  ctx.restore()
  for(const x of [76,w-76])for(const y of [76,h-76])diamond(ctx,x,y)
  ctx.fillStyle='#0b3331'
  ctx.textAlign='center'
  ctx.textBaseline='alphabetic'
  if(!rows){
    ctx.font=face(58,'note')
    ctx.fillText('Shorten the note to fit it here.',w/2,886)
    return false
  }
  for(const row of rows){
    ctx.font=face(row.size,row.kind)
    const m=ctx.measureText(row.text)
    const top=m.actualBoundingBoxAscent
    const bottom=m.actualBoundingBoxDescent
    const y=Math.round(row.center+(top-bottom)/2)
    ctx.fillText(row.text,w/2,y)
  }
  return true
}
