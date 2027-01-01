"""Make PNG social cards from the existing top-of-page illustrations.
No generated artwork or reinterpretation of source assets."""
from pathlib import Path
import re, subprocess, tempfile
from PIL import Image, ImageDraw, ImageFont

ROOT=Path(__file__).resolve().parent.parent
JP="/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc"
BOLD="/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc"
def font(size,bold=False):
 return ImageFont.truetype(BOLD if bold else JP,size,index=0)
def rr(draw,xy,r,fill,outline=None,width=2):
 draw.rounded_rectangle(xy,r,fill=fill,outline=outline,width=width)
def text(draw,x,y,s,size,fill,bold=False):
 draw.text((x,y),s,font=font(size,bold),fill=fill,anchor="lt")
def base(bg,accent,name,kicker,lines,sub,extra,primary):
 im=Image.new("RGB",(1200,630),bg);d=ImageDraw.Draw(im)
 d.rectangle((0,0,1200,14),fill=accent)
 text(d,64,68,name,24,primary,True);rr(d,(64,127,540,175),24,"#FDFCF5")
 text(d,81,137,kicker,21,accent,True)
 for i,(line,tone) in enumerate(lines):text(d,64,223+i*73,line,52,tone,True)
 text(d,65,486,sub,23,primary,True)
 text(d,65,534,extra,19,primary)
 return im,d

def ops():
 primary="#183541";accent="#196F87"
 im,d=base("#EEF6F5",accent,"AIエージェント運用設計","AIの仕事を、続けられる形に。",[("チャットAIに、",primary),("役割と工程を載せて",accent),("運用する。",primary)],"Chat AI Runtime Overlay","AIエージェント運用設計 / 総合玄関",primary)
 # Existing WorkflowMap as displayed in the hero, including concept label.
 rr(d,(642,94,1148,553),22,"#CFE2E5")
 rr(d,(634,84,1140,543),22,"#FFFFFF","#C1D9DE")
 rr(d,(656,109,669,122),3,"#5B9CA9")
 text(d,683,101,"仕事の環境を組み立てる",21,primary,True);text(d,1062,105,"概念図",16,"#647980")
 d.line((656,138,1118,138),fill="#D7E4E7",width=2)
 rr(d,(656,153,1118,230),13,"#E9F5F3","#CCE0DE")
 rr(d,(672,165,721,216),10,"#FFFFFF")
 # Document icon matching the current map
 d.line([(686,175),(703,175),(710,182),(710,205),(686,205),(686,175)],fill=accent,width=2)
 d.line([(703,175),(703,183),(710,183)],fill=accent,width=2)
 for y in (185,191,197):d.line((691,y,704,y),fill=accent,width=2)
 text(d,736,164,"仕事の条件",22,primary,True);text(d,737,194,"目的・正本・任せる範囲",17,"#526B73")
 d.line((885,230,885,258),fill="#8EBFC2",width=2);text(d,898,235,"必要な条件を渡す",15,"#526B73")
 rr(d,(656,260,1118,337),13,"#24758B")
 rr(d,(672,273,721,325),10,"#FFFFFF")
 rr(d,(683,283,711,307),4,"#FFFFFF",accent,2);d.line([(688,307),(688,313),(694,307)],fill=accent,width=2)
 for x in (690,697,704):d.ellipse((x,294,x+3,297),fill=accent)
 text(d,736,271,"チャットAI",22,"#FFFFFF",True);text(d,737,301,"判断・生成・実行",17,"#DCEFF1")
 rr(d,(1015,283,1104,316),6,"#24758B","#90BDC7");text(d,1021,289,"役割と工程",15,"#FFFFFF",True)
 d.line((885,337,885,365),fill="#8EBFC2",width=2);text(d,898,342,"条件と結果を照合",15,"#526B73")
 rr(d,(656,367,880,440),13,"#E7F2E7","#C9E2D0")
 rr(d,(894,367,1118,440),13,"#FCF0D5","#EAD9B4")
 text(d,671,378,"✓",24,"#275F49",True);text(d,702,380,"成果・引継ぎ",20,"#275F49",True);text(d,702,407,"次の仕事へ",16,"#526B73")
 text(d,909,378,"Ⅱ",24,"#875C32",True);text(d,940,380,"不足・矛盾",20,"#875C32",True);text(d,940,407,"一度確認する",16,"#6F624C")
 text(d,657,457,"必要な運用層を外から重ねる考え方。",16,"#526B73");text(d,657,480,"強制実行や動作保証を示すものではありません。",16,"#526B73")
 return im

def education():
 primary="#224A45";accent="#B4553A"
 im,d=base("#E4F0E8","#246C61","AIと仕事をつくる / 教育特設","AIも、人も、一緒に上手くなる。",[("AIとの仕事、",primary),("「あれ？」",accent),("から。",primary)],"気づく・わかる・使ってみる","いっしょに学ぶ場所",primary)
 # Exactly reuse the top's WellIllustration SVG path data, JSX attribute syntax normalized.
 jsx=(ROOT/"app/education/well-illustration.tsx").read_text()
 svg=re.search(r"<svg\b[\s\S]*?</svg>",jsx).group()
 for a,b in {"className":"class","strokeWidth":"stroke-width","strokeLinecap":"stroke-linecap","strokeLinejoin":"stroke-linejoin"}.items():svg=svg.replace(a+"=",b+"=")
 with tempfile.TemporaryDirectory() as tmp:
  p=Path(tmp);(p/"well.svg").write_text(svg)
  subprocess.run(["inkscape",str(p/"well.svg"),"--export-type=png","--export-filename="+str(p/"well.png"),"--export-width=560"],check=True,capture_output=True)
  art=Image.open(p/"well.png").convert("RGBA")
  im.paste(art,(596,99),art)
 rr(d,(784,532,1074,577),22,"#FFF8E1");text(d,802,540,"水がちゃんと届いたかな？",20,primary,True)
 return im

for kind,im in [("operations",ops()),("education",education())]:
 out=ROOT/"public/social"/(kind+"-og.png");im.save(out,optimize=True)
 assert Image.open(out).size==(1200,630)
 print(out)
