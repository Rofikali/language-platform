// Research-only exact-match and code-point error metrics; no model, file or network access.
const MAX_ROWS=256, MAX_ALTERNATIVES=5, MAX_UNITS=128;
function scriptWord(s){
 if(typeof s!=='string'||s.length===0||s.length>MAX_UNITS||!/^\p{Script=Bengali}+(?:[\u200c\u200d]\p{Script=Bengali}+)*$/u.test(s))throw new Error('Invalid bounded script word');
 return s;
}
function words(a,min){
 if(!Array.isArray(a)||a.length<min||a.length>MAX_ALTERNATIVES)throw new Error('Invalid alternatives');
 const out=Array.from(a,scriptWord);
 if(new Set(out).size!==out.length)throw new Error('Duplicate alternative');
 return out;
}
function distance(a,b){
 const x=Array.from(a),y=Array.from(b);let prev=Array.from({length:y.length+1},(_,i)=>i);
 for(let i=1;i<=x.length;i++){const row=[i];for(let j=1;j<=y.length;j++)row[j]=Math.min(prev[j]+1,row[j-1]+1,prev[j-1]+Number(x[i-1]!==y[j-1]));prev=row;}
 return prev[y.length];
}
export function scoreRows(rows){
 if(!Array.isArray(rows)||rows.length<1||rows.length>MAX_ROWS)throw new Error('Invalid row count');
 const seen=new Set(),hits=[0,0,0];let errors=0,referenceUnits=0,missing=0;
 for(const row of rows){
  if(!row||typeof row.roman!=='string'||!/^[A-Za-z]{1,32}$/.test(row.roman))throw new Error('Invalid Roman key');
  const key=row.roman.toLowerCase();if(seen.has(key))throw new Error('Duplicate Roman key');seen.add(key);
  const refs=words(row.references,1),preds=words(row.candidates,0);
  if(!preds.length)missing++;
  for(const [i,k] of [1,3,5].entries())if(preds.slice(0,k).some(p=>refs.includes(p)))hits[i]++;
  // Select reference minimizing edit distance, tie by declared reference order.
  let best=Infinity,len=0;for(const ref of refs){const d=distance(preds[0]??'',ref);if(d<best){best=d;len=Array.from(ref).length;}}
  errors+=best;referenceUnits+=len;
 }
 return Object.freeze({rows:rows.length,missing,top1:hits[0]/rows.length,top3:hits[1]/rows.length,top5:hits[2]/rows.length,errors,referenceUnits,cer:errors/referenceUnits});
}
