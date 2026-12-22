"""Create source coverage reports from the authoritative reviewed master, without PDF text."""
from pathlib import Path
from contextlib import closing
import argparse,csv,html,json,sqlite3,sys
local=Path(__file__).resolve().parents[1]/'work/pdf-deps'
if local.exists():sys.path.insert(0,str(local))
def report(database,output):
 output.mkdir(parents=True,exist_ok=True)
 with closing(sqlite3.connect(database.resolve().as_uri()+'?mode=ro',uri=True)) as db:
  import fot_pdf_review
  fot_pdf_review.validate(db)
  version=db.execute('PRAGMA user_version').fetchone()[0]
  fully=set(db.execute('SELECT source_id,page FROM pdf_page_review WHERE fully_reviewed=1')) if version>=11 else set()
  next_page=max([p for sid,p in fully if sid==1],default=2)+1
  full_count=len(fully)
  pending_count=787-full_count
  rows=db.execute("SELECT s.id,s.filename,s.title,s.author,s.page_count,(SELECT count(*) FROM pdf_page_review p WHERE p.source_id=s.id AND p.status='screened') FROM pdf_source s ORDER BY s.id").fetchall()
  with (output/'PDF-page-coverage.csv').open('w',newline='',encoding='utf-8-sig') as stream:
   writer=csv.writer(stream);writer.writerow(['PDF filename','Original title','Author','PDF page (1-based)','Status','Disposition','Enriched existing notes'])
   for sid,page,status,disposition in db.execute('SELECT source_id,page,status,disposition FROM pdf_page_review ORDER BY source_id,page'):
    _,filename,title,author,_,_=rows[sid-1]
    ids=[x[0] for x in db.execute('SELECT note_id FROM pdf_enrichment_source WHERE source_id=? AND ? BETWEEN first_page AND last_page ORDER BY note_id',(sid,page))]
    effective='fully reviewed' if (sid,page) in fully else status
    writer.writerow([filename,title,author or 'Not established',page,effective,disposition,'; '.join(ids)])
  enrich=db.execute('SELECT note_id,target_ordinal FROM pdf_note_enrichment ORDER BY target_ordinal').fetchall()
  details=[]
  for ident,ordinal in enrich:
   note=json.loads(db.execute("SELECT payload FROM dataset_record WHERE asset_path='data/passage-notes.js' AND dataset_name='PASSAGE_NOTES' AND ordinal=?",(ordinal,)).fetchone()[0]);details.append((ident,note['primary'],'; '.join(s['title']+' (PDF pp. '+s['pages']+')' for s in note['sources'])))
 sections=[('Status',f'All four owner files are available. Every page was extracted. {full_count} pages have individual full-review assessments in this continuation; 65 pages retain their earlier screened status. {pending_count} pages remain pending. Screened pages are not counted as fully reviewed. Only specifically linked enrichments were approved against their KJV contexts. No duplicate lessons were created.'),('Privacy and automation',r'Permanent private folder: C:\Projects\FOT-Private-Sources\PDF. Originals and extracted page text stay outside the public repository. The private .fot-review ledger discovers added or changed PDFs; a changed file receives a new pending review record. The running 30-second watcher inventories only and does not approve content. It must be restarted after Windows restarts.'),('Citation convention','Page numbers in lesson citations are one-based PDF page positions. The 13-page scanned booklet contains two printed pages on most sheets; printed book numbering must not be confused with PDF page numbering. Bible Notes has no established author in its inspected opening pages; the metadata value Admin is not treated as authorship.'),('Screening decisions','Speculative blood biology and etymology, unsupported historical allegations, personal rules presented as universal commands, and unverified statements about other denominations were not imported. KJV Scripture remains unchanged. Source excerpts are not copied into the public app.'),('Remaining work',f'Read Bible Notes PDF pages {next_page}-789 in full, verify each usable doctrine and historical claim, resolve authorship if evidence becomes available, review candidate Scripture references including OCR and typographical errors, and map topics against the existing 285 theology lessons, 102 general lessons and 228 passage notes. Enrich matching entries first. Create new lessons only for verified gaps, using backed-up versioned SQLite migrations and normal export/regression checks.')]
 lines=['# Phase 14 PDF source coverage','']
 for h,text in sections:lines+=['## '+h,'',text,'']
 lines+=['| Source | Author | Pages | Fully reviewed | Screened | Pending |','|---|---|---:|---:|---:|---:|']
 for source_id,filename,title,author,pages,seen in rows:lines.append(f'| {filename} | {author or "Not established"} | {pages} | {sum(1 for sid,p in fully if sid==source_id)} | {seen} | {pages-seen-sum(1 for sid,p in fully if sid==source_id)} |')
 lines+=['','## Existing notes enriched','']+[f'- `{ident}` - {ref}; {citations}' for ident,ref,citations in details]
 (output/'PDF-coverage-report.md').write_text('\n'.join(lines)+'\n',encoding='utf-8')
 from reportlab.platypus import SimpleDocTemplate,Paragraph,Spacer,Table,TableStyle,PageBreak,KeepTogether
 from reportlab.lib.styles import getSampleStyleSheet
 from reportlab.lib import colors
 from reportlab.lib.pagesizes import A4
 from reportlab.pdfbase import pdfmetrics
 from reportlab.pdfbase.ttfonts import TTFont
 font=Path('C:/Windows/Fonts/arial.ttf')
 if font.exists():pdfmetrics.registerFont(TTFont('Coverage',str(font)));fontname='Coverage'
 else:fontname='Helvetica'
 styles=getSampleStyleSheet()
 for style in styles.byName.values():style.fontName=fontname
 styles['BodyText'].fontSize=9.5;styles['BodyText'].leading=13
 styles['Heading2'].fontSize=12;styles['Heading2'].leading=15;styles['Heading2'].spaceBefore=8;styles['Heading2'].spaceAfter=4
 def para(text,style='BodyText'):return Paragraph(html.escape(str(text)).replace('\n','<br/>'),styles[style])
 story=[para('Foundation of Truth','Title'),para('Phase 14 - PDF source coverage','Heading1')]
 for h,text in sections[:4]:story +=[para(h,'Heading2'),para(text),Spacer(1,8)]
 data=[[para(c) for c in ['Source','Pages','Full review','Screened','Pending']]]
 for source_id,filename,title,author,pages,seen in rows:data.append([para(filename+'\nAuthor: '+(author or 'not established')),para(pages),para(sum(1 for sid,p in fully if sid==source_id)),para(seen),para(pages-seen-sum(1 for sid,p in fully if sid==source_id))])
 table=Table(data,colWidths=[270,42,56,54,54],repeatRows=1);table.setStyle(TableStyle([('VALIGN',(0,0),(-1,-1),'TOP'),('BACKGROUND',(0,0),(-1,0),colors.HexColor('#e8e6df')),('BOTTOMPADDING',(0,0),(-1,-1),9),('TOPPADDING',(0,0),(-1,-1),9),('LINEBELOW',(0,0),(-1,-1),.4,colors.HexColor('#cccccc'))]));story +=[table,PageBreak(),para(str(len(enrich))+' existing notes enriched','Heading1')]
 for ident,ref,citations in details:story +=[KeepTogether([para(ident+' - '+ref,'Heading2'),para(citations),Spacer(1,5)])]
 story +=[KeepTogether([para(sections[-1][0],'Heading1'),para(sections[-1][1])])]
 def footer(canvas,doc):canvas.setFont(fontname,8);canvas.drawString(42,24,'FOT source coverage - no private source text included');canvas.drawRightString(A4[0]-42,24,str(doc.page))
 SimpleDocTemplate(str(output/'PDF-coverage-report.pdf'),pagesize=A4,rightMargin=42,leftMargin=42,topMargin=40,bottomMargin=42).build(story,onFirstPage=footer,onLaterPages=footer)
if __name__=='__main__':
 p=argparse.ArgumentParser(description=__doc__);p.add_argument('--master',type=Path,required=True);p.add_argument('--output',type=Path,required=True);a=p.parse_args();report(a.master,a.output)
