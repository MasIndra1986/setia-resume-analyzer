'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {analyzeResume}=require('../src/analyzer');
const sample=require('../data/sample.json');

test('sample produces bounded score and gaps',()=>{
  const r=analyzeResume(sample.resume,sample.job);
  assert.ok(r.overallScore>=0&&r.overallScore<=100);
  assert.ok(r.matchedSkills.includes('ai video'));
  assert.ok(r.missingSkills.includes('python'));
  assert.ok(r.suggestions.some(s=>/Do not invent/.test(s)));
});
test('perfect skill match scores high',()=>{
  const r=analyzeResume('Python FastAPI RAG dashboard CRM portfolio github 11 tests','Python FastAPI RAG dashboard CRM');
  assert.equal(r.skillScore,100);
  assert.ok(r.overallScore>=70);
});
test('empty inputs rejected',()=>{
  assert.throws(()=>analyzeResume('','job'),/resumeText/);
  assert.throws(()=>analyzeResume('resume',''),/jobText/);
});
test('no numbers triggers measurable suggestion',()=>{
  const r=analyzeResume('AI video CapCut portfolio github','AI video CapCut');
  assert.ok(r.suggestions.some(s=>/measurable/.test(s)));
});
test('honesty note present',()=>{
  const r=analyzeResume(sample.resume,sample.job);
  assert.match(r.honestyNote,/never authorize inventing/);
});
