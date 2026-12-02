// Research resource ownership: attempt every distinct cleanup; preserve primary failure.
export async function withOwnedResources(task,cleanup){
 let value,failed=false,primary;
 try{value=await task();}catch(error){failed=true;primary=error;}
 const errors=[];
 try{await cleanup(errors);}catch(error){errors.push(error);}
 if(failed&&errors.length)throw new AggregateError([primary,...errors],'Research operation and cleanup failed',{cause:primary});
 if(failed)throw primary;
 if(errors.length===1)throw errors[0];
 if(errors.length)throw new AggregateError(errors,'Research cleanup failed');
 return value;
}
export async function disposeOwned(tensors,errors){
 for(const tensor of new Set(tensors)){try{await tensor?.dispose?.();}catch(error){errors.push(error);}}
}
export async function releaseSessions(sessions,errors){
 for(const session of new Set(sessions)){try{await session?.release?.();}catch(error){errors.push(error);}}
}
