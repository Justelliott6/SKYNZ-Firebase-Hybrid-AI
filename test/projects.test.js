import {test} from 'node:test';
import assert from 'node:assert/strict';
import {loadDesign,saveDesign,projectTitles,parseProject} from '../src/projects.js';
const page={title:'First',tagline:'Release week',about:'New single',action:'Listen now',palette:'violet'};
function fixture(){
  const entries = new Map();
  return {get length(){return entries.size;},key:i=>[...entries.keys()][i],
    getItem:k=>entries.get(k)??null,setItem:(k,v)=>entries.set(k,v)};
}
test('different titles coexist and the last saved one opens after restart',()=>{
  const data=fixture();
  saveDesign(data,page);
  const next=saveDesign(data,{...page,title:'Ștefan'});
  assert.deepEqual(new Set(projectTitles(data)),new Set(['First','Ștefan']));
  assert.deepEqual(loadDesign(data),next);
  assert.equal(loadDesign(data,'First').title,'First');
  assert.deepEqual(parseProject(JSON.stringify(next)),next);
});
test('legacy recovery and invalid imports leave storage unchanged',()=>{
  const data=fixture();
  data.setItem('skynz-launch-canvas:v1',JSON.stringify(page));
  assert.equal(loadDesign(data).title,'First');
  assert.throws(()=>parseProject('{'));
  assert.throws(()=>parseProject('x'.repeat(1000001)));
  assert.equal(loadDesign(data).title,'First');
});

test('empty optional media controls do not block the editor form',async()=>{
  const {readFile}=await import('node:fs/promises');
  const html=await readFile(new URL('../index.html',import.meta.url),'utf8');
  for (const id of ['media-label','media-url']) {
    const tag=html.match(new RegExp('<input[^>]*id="'+id+'"[^>]*>'))[0];
    assert.doesNotMatch(tag,/\brequired\b/);
  }
});
