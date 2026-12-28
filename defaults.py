"""Copy the approved defaults for a build, or prepare them explicitly from a profile."""
import argparse
import json
import re
from pathlib import Path

FACTORY = Path(__file__).resolve().parent / 'src' / 'Настройки.json'
GRID = {'autoWidth','order','width','hidden','parentMode','fullFile'}
ORDER = {'order','native','nameTypes'}
LOOK = set("""
dimCheck200 verticalHeads200 asmColors200 asmRows200 badges200 codeCol200 colors glyph200 mainH200 miniH200
noGrid200 noRails200 noTicks200 openAll200 partH200 profile200 skin200 structureRow200 subH200
tc200 tcBefore200 tcSlack200 topBar200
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
split200 typeColors64 barShots75 sheetDock150 stripDock190 interactiveDock190 pinCols190 halfViews190 beforeFiles200
chips182 chipsNew200 decimal200 sections200 bracket200 block200 norm200 outFormat200 zones200 docsSpw200
bars200 spaces200 spacesOff200 layers200 sbLook200 strip2200 mouse200 graphKind200 cardMore200 webMore200
specParts200 menus200 stripDark200 buttons200 drawParts200 viewRow200 stripCdw200 stripOne200 halfRow200
""".split())
PRIVATE = {'skip111','path','paths','undefined'}
# The names of the two themes go with the build, light or dark does not: it is taken from Windows.
THEMES = {'light','dark'}
# The ids of projects and rows.
ID = re.compile(r'[0-9a-f]{24}')
PATH = re.compile(r'(?:[A-Za-z]:[\\/]|\\\\|file:)',re.I)

def private(value):
    return isinstance(value,str) and bool(PATH.search(value) or ID.search(value))

def clean(value):
    if isinstance(value, dict):
        return {k:clean(v) for k,v in value.items() if k not in PRIVATE and not private(k) and not private(v)}
    if isinstance(value,list):
        return [clean(v) for v in value if not private(v)]
    return value

def profile_defaults(profile):
    groups={'okbsp3':GRID,'okbspThemes':THEMES,'okbspLook':LOOK,'okbsp.tree.order':ORDER}
    return {key:clean({k:v for k,v in profile.get(key,{}).items() if k in allowed and (k!="colors" or v)})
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
        # Frozen UI snapshot, never read the developer's live profile during a build.
        ui=Path(__file__).with_name('ui-defaults.json')
        if ui.is_file():
            for group, values in profile_defaults(json.loads(ui.read_text(encoding='utf8'))).items():
                defaults.setdefault(group,{}).update(values)
    if not defaults.get('okbspLook'):parser.error('Нет общих настроек')
    args.target.parent.mkdir(parents=True,exist_ok=True)
    args.target.write_text(json.dumps(defaults,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
    print('Подготовлены стандартные настройки')

if __name__=='__main__':
    main()
