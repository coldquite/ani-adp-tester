#!/usr/bin/env python3
"""Generate the six separate question-only A4 papers from the public study bank."""
from pathlib import Path
import json
from xml.sax.saxutils import escape
from reportlab.pdfgen import canvas
from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.platypus import Paragraph, Preformatted
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont

base = Path(__file__).resolve().parents[1]
src = (base / 'data.js').read_text(encoding='utf-8')
payload = src.split('window.ADP_DATA=', 1)[1]
data, _ = json.JSONDecoder().raw_decode(payload)
cards = {c['id']: c for c in data['cards']}
out = base/'pdf'
out.mkdir(exist_ok=True)
font = Path('/usr/share/fonts/truetype/dejavu')
for name, filename in [('ADPSans','DejaVuSans.ttf'),('ADPBold','DejaVuSans-Bold.ttf'),('ADPMono','DejaVuSansMono.ttf')]:
    pdfmetrics.registerFont(TTFont(name, str(font/filename)))
W,H=A4
L,R,B=43,43,50
PW=W-L-R
INK=colors.HexColor('#17263A')
MUTED=colors.HexColor('#4A586A')
BLUE=colors.HexColor('#184A97')
LINE=colors.HexColor('#BFC8D3')
body=ParagraphStyle('Body',fontName='ADPSans',fontSize=10.4,leading=15.0,textColor=INK,spaceAfter=0)
code=ParagraphStyle('Starter',fontName='ADPMono',fontSize=8.5,leading=11.2,textColor=INK)
labels={'principles':'Principy dobrého návrhu','patterns':'Návrhové vzory','architecture':'Architektury a další','practice':'Praktická část'}

def header(c, exam, page):
    c.setFillColor(BLUE); c.rect(L,H-42,PW,4,fill=True,stroke=False)
    c.setFont('ADPBold',10);c.setFillColor(BLUE)
    c.drawString(L,H-57,'ANI-ADP  /  CVIČNÁ PÍSEMNÁ ZKOUŠKA')
    c.setFont('ADPSans',9);c.setFillColor(MUTED)
    c.drawRightString(W-R,H-57,'FIT ČVUT · ZS 2026/27')
    c.setFont('ADPBold',24);c.setFillColor(INK)
    c.drawString(L,H-88,exam['title'])
    c.setFont('ADPSans',10)
    c.drawRightString(W-R,H-87,'Strana %d / 3' % page)
    c.setStrokeColor(LINE);c.line(L,H-100,W-R,H-100)
    y=H-118
    if page==1:
        c.setFont('ADPBold',10);c.drawString(L,y,'MAXIMUM 60 b.  ·  MINIMUM 30 b.')
        c.setFont('ADPSans',9);c.drawRightString(W-R,y,'Jméno: __________________')
        y-=18
        c.setFillColor(MUTED);c.setFont('ADPSans',8.7)
        note='Cvičná rekonstrukce; tréninkové bodování.' if exam['origin']=='reconstructed' else 'Původní cvičný test; tréninkové bodování.'
        c.drawString(L,y,note)
        c.drawRightString(W-R,y,'Datum: __________________')
        y-=22
    else:
        c.setFont('ADPSans',9);c.setFillColor(MUTED)
        c.drawString(L,y,'Jméno: ____________________')
        y-=23
    return y
def footer(c,exam,page):
    c.setStrokeColor(LINE);c.line(L,37,W-R,37)
    c.setFont('ADPSans',8.5);c.setFillColor(MUTED)
    c.drawString(L,24,'ANI-ADP · samostudium · zadání bez řešení')
    c.drawRightString(W-R,24,exam['title']+'  |  '+str(page)+'/3')
def section_header(c,y,section):
    c.setFillColor(colors.HexColor('#EAF1FC'));c.roundRect(L,y-23,PW,23,4,stroke=False,fill=True)
    total=sum(it['points'] for it in section['items'])
    c.setFillColor(BLUE);c.setFont('ADPBold',11)
    c.drawString(L+9,y-15,labels[section['id']])
    c.drawRightString(W-R-9,y-15,str(total)+' b.')
    return y-36
def blocks(q):
    p=Paragraph(escape(q['prompt']).replace('\n','<br/>'),body)
    _,height=p.wrap(PW,10000)
    starter=None;sh=0
    if q.get('questionDiagram'):
        starter=Preformatted(q['questionDiagram'],code,maxLineLength=96)
        _,sh=starter.wrap(PW,10000)
    return p,height,starter,sh
def question(c,y,item,number,lines=0):
    q=cards[item['cardId']]
    p,height,starter,sh=blocks(q)
    c.setFont('ADPBold',11);c.setFillColor(INK)
    c.drawString(L,y,'Úloha '+str(number))
    c.drawRightString(W-R,y,str(item['points'])+' b.')
    y-=9+height;p.drawOn(c,L,y)
    if starter:
        y-=7+sh;starter.drawOn(c,L,y)
    y-=9
    for _ in range(lines):
        c.setStrokeColor(LINE);c.setLineWidth(.5);c.line(L,y,W-R,y);y-=17
    return y-14

for exam in data['exams']:
    sections=exam['sections']
    assert [s['id'] for s in sections] == ['principles','patterns','architecture','practice']
    assert [sum(it['points'] for it in s['items']) for s in sections] == [9,13,18,20]
    path=out/('ani-adp-'+exam['id']+'.pdf')
    c=canvas.Canvas(str(path),pagesize=A4,pageCompression=1)
    c.setTitle('ANI-ADP – '+exam['title']+' – cvičná písemná zkouška')
    c.setAuthor('ANI-ADP Tester')
    n=0
    y=header(c,exam,1)
    items=[it for sec in sections[:2] for it in sec['items']]
    # Leave sufficient handwriting room, without shrinking prompts or fonts.
    heights=sum(blocks(cards[it['cardId']])[1]+blocks(cards[it['cardId']])[3]+37 for it in items)
    available=y-B-2*36-heights
    total_lines=max(5,min(15,int(available/17)))
    basic_lines=max(1,total_lines//len(items))
    extra=total_lines-basic_lines*len(items)
    ix=0
    for sec in sections[:2]:
        y=section_header(c,y,sec)
        for it in sec['items']:
            n+=1
            y=question(c,y,it,n,basic_lines+(1 if ix<extra else 0))
            ix+=1
    assert y>B-6,(exam['id'],1,y)
    footer(c,exam,1);c.showPage()
    # Entire page for architecture, then entire page for the practical design.
    for page,sec in enumerate(sections[2:],2):
        y=section_header(c,header(c,exam,page),sec)
        for it in sec['items']:
            n+=1;y=question(c,y,it,n,0)
        c.setFont('ADPSans',9);c.setFillColor(MUTED)
        c.drawString(L,y,'Prostor pro odpověď / náčrt (lze pokračovat na samostatném papíře):')
        y-=20
        if sec['id']=='practice':
            # Faint graph paper for UML; no hints, role labels or answer fragments.
            c.setFillColor(colors.HexColor('#C8D1DD'))
            j=y
            while j>B+10:
                xx=L
                while xx<=W-R:
                    c.circle(xx,j,.45,fill=1,stroke=0);xx+=15
                j-=15
        else:
            c.setStrokeColor(LINE);c.setLineWidth(.5)
            while y>B+8:
                c.line(L,y,W-R,y);y-=19
        footer(c,exam,page);c.showPage()
    c.save()
    print(path, '3 A4 pages; no answer fields exported')
