type Turn = {id: string; role: string; parts: {type: string; text?: string}[]};

// Keep enrollment, curriculum and recent dialogue without resending artwork or reasoning.
export function lessonContext(messages: Turn[]) {
  const turns = messages.flatMap(m => {
    if (!['assistant','user'].includes(m.role) || !Array.isArray(m.parts)) return [];
    const text = m.parts.filter(p => p?.type === 'text' && typeof p.text === 'string')
      .map(p => p.text).join('\n\n').replace(/```svg[\s\S]*?```/gi,'[lesson visual]').trim();
    return text ? [{id:m.id,role:m.role,text}] : [];
  });
  const selected = new Map<number, number>();
  let remaining = 96000;
  function keep(i:number, max:number) {
    if(i<0 || i>=turns.length || selected.has(i) || remaining<200) return;
    const size = Math.min(remaining,max,turns[i].text.length);
    selected.set(i,size);
    remaining -= size + 80;
  }
  keep(turns.length-1,24000);
  for(let i=0;i<6;i++) keep(i,4000);
  for(let i=turns.length-2;i>=0 && remaining>12000;i--) keep(i,10000);
  for(let i=turns.length-2;i>=0 && remaining>200;i--) {
    if(turns[i].role==='user' || /semester|module|outline|lesson \d/i.test(turns[i].text)) keep(i,600);
  }
  return [...selected.keys()].sort((a,b)=>a-b).map(i => {
    const {id,role,text} = turns[i];
    const n = selected.get(i) ?? 0;
    const excerpt = text.length<=n ? text : `${text.slice(0,Math.floor(n/2))}\n[…excerpt…]\n${text.slice(-Math.ceil(n/2))}`;
    return {id,role,parts:[{type:'text' as const,text:excerpt}]};
  });
}
