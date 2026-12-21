"""Copy the approved defaults for a build, or prepare them explicitly from a profile."""
import argparse
import json
import re
from pathlib import Path

FACTORY = Path(__file__).resolve().parent / 'src' / 'Настройки.json'
GRID = {'autoWidth','order','width','hidden','parentMode','fullFile'}
ORDER = {'order','native','nameTypes'}
LOOK = set("""
dwKeys dwWidths hoverPdf bold italic font size fontColumns38 rows rowSpeed43 pan format46
pdfSheets diffRa hover3 hidePki38 hideOther38 pair41 thumbStyle ra rowH islands48 dwRow38
panelSide42 align38 dock36 columns33 preview26 autoWidth29 initial45 layers42 rules33 geo36
orientation39 hoverCol panelWidth39 drawZoom drawField45 foldedCols38 barRight42 barCenter46
mainField45 showSpecs42 viewerColumns55 typeLabels60 decimal60 internalName63 decimalName63
sharedToolSide59 centerSearch65 viewerNav dwGrouped dwOwnerMode drawDecimal69 specWidths36
drawFull70 layerRules71 bars72 outside75 tableSide75 fillSet76 specCols specDocs77 fileIndex77
marks98 rowsOpen80 matColor78 specOwnerMode77 wheel107 fold107 docOrder110 mainGap36 folder111
openH111 asmOpen111 dwOpen111 brackets111 dwQuickOff111 sharpSpw111 sbSep33 dwOrder111 dwAfter111
nameSep77 outSep77 outName77 excel122 indexExamples122 checks130 decimal130 typo130
""".split())
PRIVATE = {'skip111','path','paths','undefined'}
PATH = re.compile(r'(?:[A-Za-z]:[\\/]|\\\\|file:)',re.I)

def clean(value):
    if isinstance(value, dict):
        return {k:clean(v) for k,v in value.items() if k not in PRIVATE and not PATH.search(k)
                and not (isinstance(v,str) and PATH.search(v))}
    if isinstance(value,list):
        return [clean(v) for v in value if not (isinstance(v,str) and PATH.search(v))]
    return value

def profile_defaults(profile):
    groups={'okbsp3':GRID,'okbspLook':LOOK,'okbsp.tree.order':ORDER}
    return {key:clean({k:v for k,v in profile.get(key,{}).items() if k in allowed})
            for key,allowed in groups.items()}

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('target',type=Path)
    parser.add_argument('--from-profile',type=Path)
    args=parser.parse_args()
    if args.from_profile:
        source=json.loads(args.from_profile.read_text(encoding='utf-8-sig'))
        defaults=profile_defaults(source)
    else:
        defaults=json.loads(FACTORY.read_text(encoding='utf8'))
    if not defaults.get('okbspLook'):parser.error('Нет общих настроек')
    args.target.parent.mkdir(parents=True,exist_ok=True)
    args.target.write_text(json.dumps(defaults,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
    print('Подготовлены стандартные настройки')

if __name__=='__main__':
    main()
