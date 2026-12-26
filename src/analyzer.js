'use strict';

const SKILL_LEXICON = [
  'ai video','video editing','whatsapp automation','automation','geo','seo','llms.txt',
  'data cleaning','data analysis','python','javascript','node.js','fastapi','rag','llm',
  'prompt engineering','capcut','canva','github','excel','sql','dashboard','crm',
  'content writing','copywriting','social media','customer support','project management',
  'react','typescript','postgresql','n8n','api','testing','documentation'
];

const STOP = new Set('the and for with you your our are will have has from this that into per dan yang untuk dengan dari pada adalah akan memiliki pengalaman kerja tahun'.split(' '));

function normalize(text){ return String(text||'').toLowerCase().replace(/[^a-z0-9+#. ]+/g,' ').replace(/\s+/g,' ').trim(); }
function tokens(text){ return normalize(text).split(' ').filter(w=>w.length>2 && !STOP.has(w)); }
function findSkills(text){ const n=' '+normalize(text)+' '; return SKILL_LEXICON.filter(s=>n.includes(' '+s+' ')||n.includes(' '+s+'.')||n.includes(' '+s+',')); }
function keywordFreq(text){ const m=new Map(); for(const w of tokens(text)) m.set(w,(m.get(w)||0)+1); return m; }

function analyzeResume(resumeText, jobText){
  if(!String(resumeText||'').trim()) throw new Error('resumeText is required');
  if(!String(jobText||'').trim()) throw new Error('jobText is required');
  const resumeSkills=findSkills(resumeText);
  const jobSkills=findSkills(jobText);
  const matchedSkills=jobSkills.filter(s=>resumeSkills.includes(s));
  const missingSkills=jobSkills.filter(s=>!resumeSkills.includes(s));
  const skillScore=jobSkills.length?Math.round(100*matchedSkills.length/jobSkills.length):0;

  const jobWords=[...keywordFreq(jobText).entries()].sort((a,b)=>b[1]-a[1]).slice(0,30).map(([w])=>w);
  const resumeWordSet=new Set(tokens(resumeText));
  const matchedKeywords=jobWords.filter(w=>resumeWordSet.has(w));
  const missingKeywords=jobWords.filter(w=>!resumeWordSet.has(w));
  const keywordScore=jobWords.length?Math.round(100*matchedKeywords.length/jobWords.length):0;

  const overallScore=Math.round(0.7*skillScore+0.3*keywordScore);
  const grade=overallScore>=80?'Strong':overallScore>=60?'Good':overallScore>=40?'Fair':'Weak';

  const suggestions=[];
  if(missingSkills.length) suggestions.push(`Add evidence only if true for missing skills: ${missingSkills.join(', ')}. Do not invent experience.`);
  if(matchedSkills.length) suggestions.push(`Move matched skills near the top with measurable proof: ${matchedSkills.join(', ')}.`);
  if(!/\d/.test(resumeText)) suggestions.push('Add honest measurable results with numbers where available.');
  if(!/(github|linkedin|portfolio|http)/i.test(resumeText)) suggestions.push('Add a portfolio or GitHub link so claims can be verified.');
  if(resumeText.trim().split(/\s+/).length<80) suggestions.push('Resume is very short; expand role scope, tools, and outcomes without padding.');
  suggestions.push('Mirror job wording only where it truthfully describes your work.');

  return {
    schema:'setia-resume-analyzer/report@1',
    overallScore, grade, skillScore, keywordScore,
    resumeSkills, jobSkills, matchedSkills, missingSkills,
    matchedKeywords, missingKeywords:missingKeywords.slice(0,15),
    suggestions,
    honestyNote:'Suggestions never authorize inventing experience, credentials, clients, or results.'
  };
}

module.exports={analyzeResume, findSkills, SKILL_LEXICON};
