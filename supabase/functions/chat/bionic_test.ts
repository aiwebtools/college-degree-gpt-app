// Opt in explicitly: this integration check makes a live provider call.
Deno.test({name:'Bionic visual capabilities',ignore:Deno.env.get('RUN_BIONIC_TEST') !== 'true',async fn(){
 const base=Deno.env.get('BIONIC_BASE_URL')?.trim().replace(/\/+$/,'');
 const key=Deno.env.get('BIONIC_API_KEY')?.trim();
 if(!base || !key) throw Error('Provider not available to test runtime');
 const headers={Authorization:`Bearer ${key}`,'Content-Type':'application/json'};
 const models=await fetch(`${base}/models`,{headers});
 if(models.ok){
 const data=await models.json();
 console.log('Visual model identifiers',data.data?.map((m:{id:string})=>m.id).filter((id:string)=>/image|flux|dall-e|seedream|imagen|cogview|diffusion/i.test(id)));
 } else {console.log('catalog status',models.status);await models.body?.cancel();}
 const res=await fetch(`${base}/chat/completions`,{method:'POST',headers,body:JSON.stringify({model:Deno.env.get('BIONIC_MODEL_ID')?.trim()||'GLM-5.3 Flash',messages:[{role:'user',content:'Draw a circle and square in a single fenced svg block with viewBox. No prose.'}]})});
 if(!res.ok)throw Error(`Bionic status ${res.status}`);
 const reply=(await res.json()).choices[0].message.content;
 if(!/```svg[\s\S]*<circle[\s\S]*<\/svg>/i.test(reply)) throw Error('No SVG illustration');
}});
