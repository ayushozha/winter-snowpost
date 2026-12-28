"""Print dimensions, draft isolation, artwork states and two real local downloads."""
from playwright.sync_api import expect
import struct

def run(p,narrow,snap,out):
    el=p.locator
    click=lambda q:el(q).click()
    def shot(name,elements=None):
        p.evaluate('scrollTo(0,0)')
        snap(name,elements or {})
    def capture():
        return el('#card').evaluate("""c=>{
          const ctx=c.getContext('2d'),a=ctx.getImageData(350,200,1000,410).data
          let light=0,dark=0,red=0
          for(let i=0;i<a.length;i+=100){
            if(a[i]>212&&a[i+1]>212&&a[i+2]>185)light++
            if(a[i]<65&&a[i+1]<110)dark++
            if(a[i]>151&&a[i+1]<104)red++
          }
          return [light,dark,red]
        }""")
    before=p.evaluate('[localStorage.length,sessionStorage.length]')
    expect(p).to_have_title('Snowpost · Winter card studio')
    expect(el('#save')).to_be_enabled(timeout=18000)
    assert el('.brand img').evaluate('im=>im.complete&&im.naturalWidth>0')
    assert el('#card').evaluate('c=>[c.width,c.height]')==[1800,1200]
    expect(el('#offer')).to_have_value('grocery')
    expect(el('#note')).to_have_value('I can leave groceries by your door on Saturday.')
    expect(el('#name')).to_have_value('Sam')
    shot('home',{'card':'#card','offer':'#offer','scene':'input[value="1"]','print':'#print','view':'#expand','save':'#save'})
    fox=capture()
    assert all(v>100 for v in fox)
    el('input[value="0"]').focus()
    p.keyboard.press('ArrowRight')
    expect(el('input[value="1"]')).to_be_checked()
    assert 'red cardinal' in el('#card').get_attribute('aria-label')
    bird=capture()
    assert bird!=fox and all(v>100 for v in bird)
    shot('bird',{'scene':'input[value="1"]','offer':'#offer','note':'#note'})
    el('#offer').select_option('snow')
    assert 'snowfall' in el('#note').input_value()
    shot('snow',{'heading':'#card','note':'#note','name':'#name'})
    el('#note').fill('Should I clear your front walk on Friday?')
    expect(el('#help')).to_contain_text('may ask for a reply')
    expect(el('#save')).to_be_enabled()
    shot('reply',{'help':'#help','toggle':'#gentle'})
    el('#gentle').uncheck()
    expect(el('#help')).to_be_empty()
    assert 'No need' not in el('#card').get_attribute('aria-label')
    shot('direct',{'note':'#note','name':'#name','toggle':'#gentle'})
    note='I can clear your walk on Friday if you’d like.'
    el('#note').fill(note)
    el('#gentle').check()
    el('#name').fill('Lee')
    shot('personal',{'offer':'#offer','name':'#name','view':'#expand'})
    el('#offer').select_option('library')
    expect(el('#note')).to_have_value('I can pick up your library books on Friday and leave them by your door.')
    shot('books',{'offer':'#offer','note':'#note'})
    el('#offer').select_option('snow')
    expect(el('#note')).to_have_value(note)
    click('input[value="2"]')
    home=capture()
    assert home!=fox and home!=bird and home[0]>100 and home[1]>100
    shot('cabin',{'card':'#card','view':'#expand','save':'#save','print':'#print'})
    click('#expand')
    expect(el('#large')).to_be_visible()
    expect(el('#equivalent')).to_contain_text(note)
    expect(el('#equivalent')).to_contain_text('glowing windows')
    expect(el('#equivalent')).to_contain_text('With care, Lee')
    shot('large',{'dialog':'#large','image':'#big','text':'#text','close':'#done'})
    with p.expect_download() as event:
        click('#text')
    d=event.value
    assert d.suggested_filename=='snowpost-note.txt'
    text=d.path().read_text(encoding='utf-8')
    assert note in text and 'No need to write back.' in text and 'With care, Lee' in text
    assert 'Illustration' in text and 'Sam' not in text and 'cancer' not in text
    expect(el('#large')).to_be_hidden()
    # Allow the browser to finish encoding the 1800 × 1200 PNG on a busy renderer.
    with p.expect_download(timeout=30000) as event:
        click('#save')
    d=event.value
    assert d.suggested_filename=='snowpost-card.png'
    png=d.path().read_bytes()
    assert png.startswith(b'\x89PNG\r\n\x1a\n') and len(png)>120000
    assert struct.unpack('>II',png[16:24])==(1800,1200)
    expect(el('#state')).to_contain_text('1800 × 1200')
    shot('saved',{'save':'#save','state':'#state','card':'#card'})
    p.emulate_media(media='print')
    expect(el('header')).to_be_hidden()
    expect(el('figcaption')).to_be_hidden()
    expect(el('.inspector')).to_be_hidden()
    rect=el('#card').bounding_box()
    assert rect['width']==576 and rect['height']==384
    if not narrow and p.context.browser.browser_type.name=='chromium':
        snap('print',{'card':'#card'})
        # Verify one actual letter-size page with the print layout active.
        document=p.pdf(format='Letter',print_background=True)
        assert document.startswith(b'%PDF-') and len(document)>100000
        (out/'sample-card.pdf').write_bytes(document)
    p.emulate_media(media='screen')
    # Only check that the handler requests print, without opening a native dialog.
    p.evaluate('()=>{window.__requested=0; window.print=()=>{window.__requested++}}')
    assert p.evaluate('window.__requested')==0
    click('#print')
    assert p.evaluate('window.__requested')==1
    click('#expand')
    click('#printBig')
    assert p.evaluate('window.__requested')==2, p.evaluate('window.__requested')
    expect(el('#large')).to_be_hidden()
    el('#offer').select_option('custom')
    expect(el('#save')).to_be_disabled()
    expect(el('#expand')).to_be_disabled()
    expect(el('#print')).to_be_disabled()
    expect(el('#help')).to_contain_text('Write a short note')
    el('#note').fill('I can bring over a book and leave it on the porch when I pass by tomorrow morning. I’m thinking of you this week. 📚')
    el('#name').fill('Ana María')
    expect(el('#save')).to_be_enabled()
    shot('custom',{'card':'#card','note':'#note'})
    click('#reset')
    expect(el('#keep')).to_be_focused()
    shot('reset',{'dialog':'#confirm','keep':'#keep','clear':'#clear'})
    p.keyboard.press('Escape')
    expect(el('#name')).to_have_value('Ana María')
    click('#reset')
    click('#clear')
    expect(el('#offer')).to_have_value('grocery')
    expect(el('#name')).to_have_value('Sam')
    expect(el('input[value="0"]')).to_be_checked()
    assert capture()==fox
    assert p.evaluate('[localStorage.length,sessionStorage.length]')==before
