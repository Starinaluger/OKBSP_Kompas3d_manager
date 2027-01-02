"""Model/drawing links in the structure. No files or KOMPAS required."""
import json
from pathlib import Path
import subprocess
import unittest

UI = (Path(__file__).resolve().parents[1] / 'src/ui/js/94-model-docs200.js').read_text('utf8')


def check_js(code):
    script = UI + """
function addEventListener(){}
const document={hidden:false},$=()=>({open:false})
let snapshot={project:'A',stamp:'1'},data=[],renders=0
const unchecked113=()=>false,off130=()=>false,ruleOff190=()=>false,skipOn200=()=>false
const inFolder111=()=>false,render=()=>renders++
""" + code
    run = subprocess.run(['node', '-'], input=script, capture_output=True, timeout=10,
                         text=True, encoding='utf8')
    if run.returncode:
        raise AssertionError(run.stderr)
    return json.loads(run.stdout)


class ModelLinksUI(unittest.TestCase):
    def test_distinct_drawings_of_repeated_model(self):
        result = check_js("""
modelTake200({stamp:'1',models:{part:[{key:'linked'}],other:[]}})
data=['a','b','a','linked'].map(k=>({file:'part',docs:[k]}))
data.push({file:'other',docs:['a']})
const rows=modelRows200()
rows.forEach(x=>x.checked=true)
const before=modelJobs200(rows)
rows[1].key='a'
console.log(JSON.stringify([before,modelJobs200(rows),modelRows200({file:'part'})[0].key]))
""")
        a = dict(model='part', drawing='a')
        b = dict(model='part', drawing='b')
        other = dict(model='other', drawing='a')
        self.assertEqual(result, [[a, b, other], [a, other], ''])

    def test_late_response_cannot_replace_current_links(self):
        result = check_js("""
const waiting=[]
function request(){return new Promise(resolve=>waiting.push(resolve))}
;(async()=>{
 const a=modelAsk200()
 snapshot={project:'B',stamp:'2'}
 const b=modelAsk200()
 await modelAsk200()
 waiting[1]({stamp:'2',models:{part:[]}})
 await b
 waiting[0]({stamp:'1',models:{wrong:[]}})
 await a
 modelTake200({stamp:'1',models:{stale:[]}})
 console.log(JSON.stringify([waiting.length,modelDocs200.project,modelDocs200.models,renders]))
})()
""")
        self.assertEqual(result, [2, 'B', {'part': []}, 1])

    def test_no_save_after_project_change(self):
        self.assertEqual(check_js("""
let writes=0
function task(label,run){return run()}
function request(){writes++}
function noteStatus(){}
const prev=snapshot
snapshot={project:'B',stamp:'1'}
modelBind200([{model:'part',drawing:'a'}],prev,'1')
modelBind200([{model:'part',drawing:'a'}],snapshot,'0')
console.log(JSON.stringify(writes))
"""), 0)
