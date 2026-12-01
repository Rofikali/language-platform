// Generic greedy CTC collapse. Tokenizer-specific detokenization intentionally separate.
export const MAX_FRAMES=20000,MAX_CLASSES=4096,MAX_CELLS=8000000;
export function collapseCtc(ids,blank,vocabSize){
 if(!Number.isInteger(vocabSize)||vocabSize<2||vocabSize>MAX_CLASSES||!Number.isInteger(blank)||blank<0||blank>=vocabSize)throw new RangeError('Invalid vocabulary or blank index');
 if(!(ids instanceof Int32Array)||ids.length>MAX_FRAMES)throw new RangeError('Bounded Int32Array required');
 const output=[];let previous=-1;for(const id of ids){if(id<0||id>=vocabSize)throw new Error('Token out of range');if(id!==blank&&id!==previous)output.push(id);previous=id;}return output;
}
export function greedyCtc(logits,frames,classes,blank){
 if(!Number.isInteger(frames)||frames<0||frames>MAX_FRAMES||!Number.isInteger(classes)||classes<2||classes>MAX_CLASSES||frames*classes>MAX_CELLS||!(logits instanceof Float32Array)||logits.length!==frames*classes)throw new RangeError('Invalid bounded frame-major logits');
 const ids=new Int32Array(frames);
 for(let i=0;i<frames;i++){let best=-1,max=-Infinity;for(let j=0;j<classes;j++){const value=logits[i*classes+j];if(!Number.isFinite(value))throw new Error('Nonfinite CTC logit');if(value>max){max=value;best=j;}}ids[i]=best;}
 return collapseCtc(ids,blank,classes);
}
