import test from 'node:test'
import assert from 'node:assert/strict'
import {start,change,textVersion,message,cues,offers,scenes,reply,balance,bounds,arrange} from './card.mjs'
const measure=(text,size)=>Array.from(text).length*size*.53

test('Default note is a specific offer, signed and free of service details',()=>{
  const s=start(),card=message(s)
  assert.equal(card.note,'I can leave groceries by your door on Saturday.')
  assert.equal(card.sign,'With care, Sam')
  assert.equal(card.line,reply)
  assert.match(textVersion(card),/Illustration — A red fox/)
  assert.doesNotMatch(textVersion(card),/caregiver|cancer|appointment|Snowpost/)
})
test('Switching among offers keeps separate unsent drafts in memory',()=>{
  const s=start(),b=change(s,'note','I can leave apples by the door.')
  const snow=change(b,'offer','snow')
  const d=change(change(snow,'note','I can shovel Friday.'),'offer','grocery')
  assert.equal(message(d).note,'I can leave apples by the door.')
  assert.equal(message(change(d,'offer','snow')).note,'I can shovel Friday.')
  assert.equal(message(s).note,offers[0].note)
  assert.deepEqual(start(),s)
})
test('A custom card needs words but no signature',()=>{
  const blank=change(change(start(),'name','  '),'offer','custom')
  assert.equal(cues(message(blank)).required,true)
  const s=change(blank,'note',' A little \n\tsunshine ☀️ ')
  assert.equal(message(s).note,'A little sunshine ☀️')
  assert.equal(message(s).sign,'')
  assert.doesNotMatch(textVersion(message(s)),/With care/)
})
test('Prompts about a reply are gentle and never block a personal choice',()=>{
  for(const note of ['Could I come on Monday?','Please text me on Friday.','Let me know when to walk the dog.']){
    const s=change(start(),'note',note)
    assert.equal(cues(message(s)).required,false)
    assert.match(cues(message(s)).text,/reply/)
    const free=message(change(s,'gentle',false))
    assert.equal(cues(free).text,'')
    assert.equal(free.line,'')
    assert.equal(free.note,note)
  }
})
test('Already included sign-off stays in the text once',()=>{
  const s=change(start(),'note','No need to write back. Take your time.')
  assert.equal(message(s).line,'')
  assert.equal(textVersion(message(s)).split(reply).length,2)
})
test('Unknown offers, invalid scenes and overlong fields are rejected',()=>{
  for(const [field,value] of [['offer','__proto__'],['scene',3],['scene',-1],['scene','1'],['note','W'.repeat(181)],['name','b'.repeat(33)],['x','s']])assert.throws(()=>change(start(),field,value))
  assert.equal(message(change(start(),'note','\u202e\u200b')).note,'')
})
test('Balancing avoids a stranded final word',()=>{
  const lines=balance('A red fox on a hill',13,x=>x.length)
  assert.deepEqual(lines,['A red fox','on a hill'])
  assert.deepEqual(balance('   ',9,x=>x.length),[])
})
test('Long words and combined glyphs survive wrapping',()=>{
  const s='A'.repeat(35)
  assert.deepEqual(balance(s,14,x=>x.length),['A'.repeat(14),'A'.repeat(14),'A'.repeat(7)])
  assert.deepEqual(balance('👩‍🎨👩‍🎨',5,x=>x.length),['👩‍🎨','👩‍🎨'])
  assert.equal(balance('👩‍🎨',4,x=>x.length),null)
})
test('Printed rows stay between the frame margins with all options',()=>{
  for(const offer of offers)for(const [scene,illustration] of scenes.entries())for(const gentle of [false,true]){
    let s=change(change(change(start(),'offer',offer.id),'scene',scene),'gentle',gentle)
    if(offer.id==='custom')s=change(s,'note','I would love to share a story. '.repeat(5))
    const card=message(s),rows=arrange(card,measure)
    assert.equal(card.description,illustration.alt)
    assert.ok(rows)
    let y=bounds.top
    for(const r of rows){
      assert.ok(measure(r.text,r.size)<=bounds.max)
      assert.ok(r.center-r.height/2>=y)
      y=r.center+r.height/2
      assert.ok(y<=bounds.bottom)
    }
  }
})
test('Unprintable glyphs have an explicit failure path',()=>{
  assert.equal(arrange(message(start()),()=>1e6),null)
})
