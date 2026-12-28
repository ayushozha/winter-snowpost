import {start,change,message,cues,textVersion,offers} from './card.mjs'
import {draw,scene} from './print.mjs'

const $=id=>document.getElementById(id)
const atlas=new Image()
const options=[...document.querySelectorAll('input[name=scene]')]
let s=start(),loaded=false,canExport=false,revision=0
function display(){
  revision++
  const card=message(s)
  const suggestion=cues(card)
  let fitted=true
  if(loaded){
    fitted=draw($('card'),atlas,s.scene,card)
    $('card').setAttribute('aria-label',textVersion(card))
    $('state').textContent=''
  }
  $('help').textContent=fitted?suggestion.text:'Please shorten your note. Some letters do not fit on this card.'
  canExport=loaded&&fitted&&!suggestion.required
  $('save').disabled=!canExport
  $('print').disabled=!canExport
  $('expand').disabled=!canExport
}
function sync(){
  $('offer').value=s.offer
  $('note').value=s.drafts[s.offer]
  $('gentle').checked=s.gentle
  $('name').value=s.name
  options.forEach((el,i)=>el.checked=i===s.scene)
  display()
}
function update(field,value){
  try{s=change(s,field,value)}catch(e){sync();$('help').textContent=e.message;return}
  if(field==='offer'){
    $('note').value=s.drafts[s.offer]
    if(!$('note').value)$('note').focus()
  }
  display()
}
function download(blob,name){
  const url=URL.createObjectURL(blob)
  const a=document.createElement('a')
  a.href=url
  a.download=name
  document.body.append(a)
  a.click()
  a.remove()
  setTimeout(()=>URL.revokeObjectURL(url),3000)
}
function print(){
  if(!canExport)return
  if($('large').open)$('large').close()
  window.print()
}
for(const {id,name} of offers)$('offer').add(new Option(name,id))
for(const [i,input] of options.entries())input.addEventListener('change',()=>{if(input.checked)update('scene',i)})
$('offer').onchange=()=>update('offer',$('offer').value)
$('name').oninput=()=>update('name',$('name').value)
$('note').oninput=()=>update('note',$('note').value)
$('gentle').onchange=()=>update('gentle',$('gentle').checked)
$('reset').onclick=()=>$('confirm').showModal()
$('clear').onclick=()=>{
  s=start()
  $('confirm').close()
  sync()
  $('state').textContent='The example card is back.'
}
$('keep').onclick=()=>$('confirm').close()
$('print').onclick=$('printBig').onclick=print
$('expand').onclick=()=>{
  if(!canExport)return
  $('big').getContext('2d').drawImage($('card'),0,0)
  $('equivalent').textContent=textVersion(message(s))
  $('large').showModal()
}
$('done').onclick=()=>$('large').close()
$('text').onclick=()=>{
  if(!canExport)return
  download(new Blob([textVersion(message(s))],{type:'text/plain;charset=utf-8'}),'snowpost-note.txt')
  $('large').close()
  $('state').textContent='Text download requested.'
}
$('save').onclick=()=>{
  if(!canExport)return
  const current=revision
  $('save').disabled=true
  $('card').toBlob(blob=>{
    if(current!==revision)return
    $('save').disabled=false
    if(!blob){$('state').textContent='Image export failed. You can still print or save the text version.';return}
    download(blob,'snowpost-card.png')
    $('state').textContent='Image download requested · 1800 × 1200 PNG.'
  },'image/png')
}
sync()
atlas.onload=()=>{
  const thumbs=[...document.querySelectorAll('.scenes canvas')]
  thumbs.forEach((el,i)=>scene(el.getContext('2d'),atlas,i,0,0,el.width,el.height))
  loaded=true
  display()
}
atlas.onerror=()=>{
  $('state').textContent='The winter art could not load. Reload when the illustration is available.'
}
atlas.src='assets/winter.png'
