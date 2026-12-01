// One live session, owned by Factorford. No second storage key.
export function createSession({getRecord,render,save}) {
 let resolveReady,rejectReady;
 const ready=new Promise((resolve,reject)=>{resolveReady=resolve;rejectReady=reject});
 ready.catch(()=>{});
 const clone=v=>JSON.parse(JSON.stringify(v));
 const cache=new Map();
 const api=Object.freeze({
  ready:()=>ready,
  async read(){await ready;return clone(getRecord().state)},
  async sprites(){await ready;const a=getRecord().state.player.appearance,key=JSON.stringify(a);if(!cache.has(key)){cache.set(key,(async()=>{const result={},errors={};for(const angle of ['side','front','back']){try{const v=await render(a,angle);result[angle]={url:v.c.toDataURL(),b:v.b,race:v.race}}catch(e){errors[angle]=String(e.message||e)}}if(!result.side)throw Error(errors.side||'Side sprite unavailable');return {...result,errors}})().catch(e=>{cache.delete(key);throw e}));}return clone(await cache.get(key))},
  async save(){await ready;return save()}
 });
 return {api,start:resolveReady,fail:rejectReady};
}
