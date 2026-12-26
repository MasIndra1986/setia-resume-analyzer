'use strict';
const {analyzeResume}=require('./src/analyzer');
const sample=require('./data/sample.json');
console.log(JSON.stringify(analyzeResume(sample.resume,sample.job),null,2));
