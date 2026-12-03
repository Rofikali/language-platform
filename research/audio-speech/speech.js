// No remote fallback. Capability checks are not proof of linguistic accuracy.
export async function localRecognition(Recognition,lang){
 if(typeof Recognition!=='function'||typeof Recognition.available!=='function')throw Error('Local speech unavailable in this browser.');
 const instance=new Recognition();
 if(!('processLocally' in instance))throw Error('Browser cannot require on-device speech.');
 const status=await Recognition.available({langs:[lang],processLocally:true});
 if(status!=='available')throw Error('Installed local language pack unavailable.');
 instance.processLocally=true;instance.lang=lang;instance.continuous=false;instance.interimResults=false;
 requireLocalProcessing(instance);
 return instance;
}

// A capability flag and readback are admission checks, not proof of browser privacy.
function requireLocalProcessing(instance){
 if(instance?.processLocally!==true)throw Error('Browser did not accept local speech processing.');
}
export function startLocalRecognition(instance){
 requireLocalProcessing(instance);
 instance.start();
}
