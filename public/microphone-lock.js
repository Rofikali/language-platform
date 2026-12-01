// One microphone admission per page across capture and browser recognition.
// A lease is held until a pending permission request settles or active tracks end.
export function createMicrophoneLock(){
 let owner=null;
 return Object.freeze({acquire(){if(owner)return null;const token={};owner=token;return ()=>{if(owner===token)owner=null;};},busy:()=>owner!==null});
}
export const microphoneLock=createMicrophoneLock();
