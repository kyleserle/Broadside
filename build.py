import json
import os
B=os.path.join(os.path.dirname(os.path.abspath(__file__)),'src')+'/'
w=open(B+'w3.js').read()
judge=open(B+'judge.js').read().replace('if(typeof module!=="undefined")module.exports=JUDGE;','')+'\n'+open(B+'warship.js').read()+'\n'+open(B+'ships.js').read()
qs=[]
for l in open(B+'bank.txt').read().strip().split('\n'):
    p=l.split('|');assert len(p)==5 and p[4] in '123',l;p[4]=int(p[4]);qs.append(p)
# Flags: one question per country in flags_list.txt; the [flag:xx] tag tells the page which picture to show
for l in open(B+'flags_list.txt').read().strip().split('\n'):
    if not l or l[0]=='#': continue
    c,cont,ans,d=l.split('|');qs.append(['Flags',cont,"Which country's flag is this? [flag:%s]"%c,'!'+ans,int(d)])
j=json.dumps(qs,ensure_ascii=False).replace('<','\\u003c')
parts=[open(B+f).read() for f in['part_head.html','part_pre.js','part_engine.js','part_arena.js','part_kraken.js','part_ffa.js','part_logic.js','part_dither.js']]
g=parts[0]+'\n'.join(parts[1:])+'\n}\n</script>\n</body></html>\n'
g=g.replace('/*QS*/[]',j,1).replace('/*JUDGE*/',judge,1).replace('/*W3*/',w,1).replace('/*FLAGS*/',open(B+'flags_data.js').read(),1).replace('/*NET*/',open(B+'vendor_realtime.js').read().strip()+'\n'+open(B+'net_sb.js').read(),1)
open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'index.html'),'w').write(g)
print(len(g),len(qs))
