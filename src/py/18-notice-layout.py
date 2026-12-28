# The text of a notice laid out exactly as КОМПАС v23 lays it out: the editor, the review PDF and the CDW share these rules.
# 88-notice-layout200.js repeats notice_layout200 in the page. Change both, tests/test_notice_layout.py holds the sample.
# All distances are millimetres. y grows down from the upper border of the cell, x to the right of its left border.
NOTICE_BOX200=(20,60,202,125)            # the cell «Содержание изменения» on the A4 sheet: left, top, width, height
NOTICE_CORNER200=(17,6)                  # the number of the change stands in the upper left corner of the cell
NOTICE_FONT200='GOST type A'
# Widths of the letters for the height 1 mm, measured in КОМПАС: IDrawingText.Width of twenty equal letters.
NOTICE_WIDTHS200=[(0.1852,'.'),
 (0.2117,"!',:Iij|·²³"),
 (0.291,'()[]'),
 (0.3175,';{}'),
 (0.344,'"l\xa0'),
 (0.3969,'°'),
 (0.4233,'1ft„ '),
 (0.5027,'+=JL^r•'),
 (0.5292,'з'),
 (0.5556,'-35<>CEF_abcdeghknopqsuvxyzГЕСабвгдеийклнопрсухчьэяЁё‑±§÷'),
 (0.6085,'?«»'),
 (0.635,'$*0246789BDGHKNOPRSTUZ~БВЗИЙКНОПРТУЧЬЭЯмцыю×…'),
 (0.6615,'⌀∅'),
 (0.7144,'AQVXYАДЛХЦЫЮжъ'),
 (0.7937,'&/M\\mЖМШЪтфшØ'),
 (0.8202,'#'),
 (0.8467,'wЩщ'),
 (0.926,'Ф'),
 (1.0054,'W`—–№≤≥≈≠′″µΩ√∠⊥→←“”’‘'),
 (1.1377,'@'),
 (1.2171,'%')]
NOTICE_BOLD200=[(-0.0265,'%'),
 (-0.0264,'&/@MW\\`mЖМШЪтфш—–№Ø≤≥≈≠′″µΩ√∠⊥→←“”’‘'),
 (0.0,'#$()*+.0246789=?ABDGHJKLNOPQRSTUVXYZ[]^rw~АБВДЗИЙКЛНОПРТУФХЦЧЩЫЬЭЮЯжзмцщъыю«»°×⌀•…∅'),
 (0.0264,'!"\',:Iijl|·²³\xa0'),
 (0.0265,'-135;<>CEF_abcdefghknopqstuvxyz{}ГЕСабвгдеийклнопрсухчьэяЁё‑±„§÷ ')]
NOTICE_LETTER200={c:w for w,s in NOTICE_WIDTHS200 for c in s}
NOTICE_THICK200={c:round(NOTICE_LETTER200[c]+d,4) for d,s in NOTICE_BOLD200 for c in s}
NOTICE_UNKNOWN200=1.0054                 # a letter the font does not have
NOTICE_SLANT200=.364                     # what italics add to the width of a line
NOTICE_UP200,NOTICE_DOWN200=1.1215,.3056 # above and below the baseline
NOTICE_FRACTION200=(1.552,.552,.102,2/3) # above, below, extra width, height of the figures
NOTICE_TAB200=10
NOTICE_LIST200={'1':'{}','1.':'{}.','1)':'{})','-':'•'}
# Paragraph: indents left, right, first line; space before, after; step of lines. n: kind of the list, z: 1 from one, 2 goes on.
NOTICE_PARA200=dict(l=(0,0,190),r=(0,0,190),i=(0,-60,150),b=(0,0,110),e=(0,0,110),s=(7,2,40))
NOTICE_PLACE200=dict(x=(19,0,195),t=(5,0,120),w=(173,10,202))

def notice_paras200(values,count):
    """Checked settings of the paragraphs and of the whole block. An old draft has neither: it stays where it was."""
    require(isinstance(values.get('paras',[]),list) and len(values.get('paras',[]))<=count,'Проверьте настройки абзацев')
    def number(v,low,high):
        require(isinstance(v,(int,float)) and not isinstance(v,bool) and low<=v<=high,'Проверьте отступы и интервалы')
        return round(v,2)
    paras=[]
    for p in values.get('paras',[]):
        p=p or {};require(isinstance(p,dict),'Проверьте настройки абзацев')
        one={k:number(p[k],a,b) for k,(d,a,b) in NOTICE_PARA200.items() if p.get(k,d)!=d}
        if p.get('n'):require(p['n'] in NOTICE_LIST200,'Неизвестный вид списка');one['n']=p['n']
        if p.get('z'):require(p['z'] in (1,2),'Проверьте нумерацию');one['z']=p['z']
        if p.get('c'):require(isinstance(p['c'],str) and len(p['c'])<=20,'Неизвестный стиль');one['c']=p['c']
        paras.append(one)
    block=values.get('block')
    if block:
        require(isinstance(block,dict),'Проверьте положение текста')
        block={k:number(block.get(k,d),a,b) for k,(d,a,b) in NOTICE_PLACE200.items()}
        require(block['x']+block['w']<=NOTICE_BOX200[2]+.01,'Текст шире графы. Уменьшите ширину блока.')
    return paras,block

def notice_text200(fields):
    """The content by letters: text, flags of every letter, settings of every paragraph. The old field «Листы и зоны» goes first."""
    text=fields['content']
    # The editor counts UTF-16 code units. Keep a surrogate pair in the same run.
    style=[2]*(len(text.encode('utf-16-le'))//2)
    for start,end,flags in fields.get('runs',[]):style[start:end]=[flags]*(end-start)
    at=0;chars=[]
    for c in text:
        chars.append(style[at]);at+=1+(ord(c)>65535)
    count=text.count('\n')+1
    paras=[dict(p) for p in fields.get('paras',[])]+[{}]*count
    for i,a in enumerate(fields.get('align',[])):paras[i]=dict(paras[i],a=a)
    paras=paras[:count]
    if fields.get('sheets'):
        head='Листы и зоны: '+fields['sheets']+'\n'
        text=head+text;chars=[2]*len(head)+chars;paras=[{}]*head.count('\n')+paras
    return text,chars,paras

def notice_numbers200(paras):
    """The label of every paragraph. The list goes on while its paragraphs stand together; an ordinary paragraph ends it."""
    out=[];n=0;kind=''
    for p in paras:
        k=p.get('n','')
        if not k:
            out.append('');kind=''
            continue
        n=1 if p.get('z')==1 or (kind!=k and p.get('z')!=2) else n+1
        out.append(NOTICE_LIST200[k].format(n));kind=k
    return out

def notice_units200(text,flags):
    """[text, flags, width, above, below]: a letter or a whole fraction, which is never broken."""
    out=[];i=0
    letter=lambda c,f,h:(NOTICE_THICK200 if f&1 else NOTICE_LETTER200).get(c,NOTICE_UNKNOWN200)*h
    while i<len(text):
        f=flags[i];h=NOTICE_HEIGHT200[f>>3&3]
        if f&32:
            j=i
            while j<len(text) and flags[j]==f:j+=1
            m=re.fullmatch(r'([^/\s]{1,12})/([^/\s]{1,12})',text[i:j])
            if m:
                up,down,more,small=NOTICE_FRACTION200
                out.append((text[i:j],f,max(sum(letter(c,f,h*small) for c in s) for s in m.groups())+more*h,up*h,down*h))
                i=j;continue
        out.append((text[i],f&31,letter(text[i],f,h),NOTICE_UP200*h,NOTICE_DOWN200*h));i+=1
    return out

def notice_layout200(fields):
    """Lines of the content: x, y of the baseline, runs [text, flags]. label: text, flags, x. soft: the paragraph goes on in this line."""
    text,chars,paras=notice_text200(fields)
    block=fields.get('block') or {k:v[0] for k,v in NOTICE_PLACE200.items()}
    lines=[];at=0;down=step=0;after=0
    for n,(paragraph,p,label) in enumerate(zip(text.split('\n'),paras,notice_numbers200(paras))):
        get=lambda k:p.get(k,NOTICE_PARA200[k][0])
        start=at
        # An empty paragraph has the height of the letters before it.
        spare=chars[start] if start<len(chars) else chars[-1] if chars else 2
        for part,piece in enumerate(paragraph.split('\u2028')):
            units=notice_units200(piece,chars[at:at+len(piece)])
            at+=len(piece)+1
            left=get('l');right=block['w']-get('r');x=left+(get('i') if not part else 0);mark=None
            if label and not part:
                flags=(chars[start] if paragraph else spare)&27
                size=NOTICE_HEIGHT200[flags>>3&3]
                wide=sum((NOTICE_THICK200 if flags&1 else NOTICE_LETTER200).get(c,NOTICE_UNKNOWN200) for c in label)*size
                mark=(label,flags,x)
                end=x+wide
                x=left if left>=end else (int(end//NOTICE_TAB200)+1)*NOTICE_TAB200
            i=0;first=True
            while first or i<len(units):
                room=right-x;w=0;j=i;space=-1
                while j<len(units):
                    s,f,wide,*_=units[j]
                    if s==' ':space=j
                    elif j>i and w+wide+(NOTICE_SLANT200*NOTICE_HEIGHT200[f>>3&3] if f&2 else 0)>room+.005:
                        if space>=i:j=space+1
                        break
                    w+=wide;j+=1
                row=units[i:j];i=j
                bare=row[:]
                while bare and bare[-1][0]==' ':bare.pop()
                tail=bare or row
                lean=NOTICE_SLANT200*NOTICE_HEIGHT200[tail[-1][1]>>3&3] if tail and tail[-1][1]&2 else 0
                w=sum(u[2] for u in bare)+lean
                size=NOTICE_HEIGHT200[spare>>3&3]
                above=max((u[3] for u in row),default=NOTICE_UP200*size);below=max((u[4] for u in row),default=NOTICE_DOWN200*size)
                if mark and first:
                    size=NOTICE_HEIGHT200[mark[1]>>3&3];above=max(above,NOTICE_UP200*size);below=max(below,NOTICE_DOWN200*size)
                if lines:y+=max(step+after+(get('b') if first and not part else 0),down+above)
                else:y=block['t']+(max((NOTICE_HEIGHT200[u[1]>>3&3] for u in row),default=size))
                after=0;down=below;step=get('s')
                runs=[]
                for s,f,*_ in row:
                    if runs and runs[-1][1]==f and not f&32:runs[-1][0]+=s
                    else:runs.append([s,f])
                shift={1:(room-w)/2,2:room-w}.get(p.get('a',0),0)
                lines.append(dict(p=n,part=part,first=first,align=p.get('a',0),label=mark if first else None,x=block['x']+x+(shift if not (mark and first) else 0),y=y,w=w,
                    below=below,runs=runs,spare=spare&31,text=''.join(u[0] for u in row)))
                x=left;first=False
        after=get('e')
    return dict(lines=lines,paras=paras,block=block,bottom=max((l['y']+l['below'] for l in lines),default=0),right=max((l['x']+l['w'] for l in lines),default=0))

def notice_fits200(plan):
    """What does not fit into the cell of the sheet, or an empty string."""
    if plan['bottom']>NOTICE_BOX200[3]+.05:
        return 'Текст ниже границы графы на {:.1f} мм. Уменьшите интервалы или высоту букв либо разделите извещение.'.format(plan['bottom']-NOTICE_BOX200[3])
    if any(l['x']+l['w']>NOTICE_BOX200[2]+.05 or l['x']<-.05 or (l['label'] or (0,0,0))[2]+plan['block']['x']<-.05 for l in plan['lines']):
        return 'Текст выходит за боковую границу графы. Проверьте отступы и ширину блока.'
    for l in plan['lines']:
        x=plan['block']['x']+l['label'][2] if l['label'] else l['x']
        if l['text'].strip() and x<NOTICE_CORNER200[0] and l['y']-NOTICE_UP200*2.5<NOTICE_CORNER200[1]:
            return 'Текст попадает на номер изменения. Сдвиньте его вниз или вправо.'
    return ''
