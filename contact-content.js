// The visible log is independent of the assistant's bounded model context.
// Copy only message bubbles, never UI controls, hidden prompts or draft inputs.
export function transcriptFromLog(log,examples){
  return Array.from(log.querySelectorAll(":scope > p"),bubble=>({
    role:bubble.classList.contains("chat-user")?"visitor":"assistant",
    text:bubble.textContent,
    examples:examples.get(bubble)||[]
  }));
}

export const speaker=role=>role==="visitor"?"Visitante":"Asistente de Lluc";

export function contactText(contact,note,transcript,media,base,lang="es",translate=s=>s){
  const en=lang==="en";
  const title=src=>translate(media[src].title,lang);
  const first=(contact.includes("@")?(en?"Email ":"Escribe a "):(en?"Call ":"Llama a "))+contact;
  if(!transcript.length) return first+"\n\n"+note.trim();
  const lines=[first];
  if(note.trim()) lines.push((en?"Message for Lluc\n":"Mensaje para Lluc\n")+note.trim());
  const shown=new Map();
  const dialogue=transcript.map(({role,text,examples})=>{
    const refs=examples.map(src=>{
      if(!shown.has(src)) shown.set(src,shown.size+1);
      return "["+shown.get(src)+"] "+title(src);
    });
    return (en?(role==="visitor"?"Visitor":"Lluc’s assistant"):speaker(role))+"\n"+text+(refs.length?"\n→ "+refs.join(" · "):"");
  });
  if(shown.size){
    lines.push((en?"Work shown\n":"Ejemplos mostrados\n")+Array.from(shown,([src,n])=>
      "["+n+"] "+title(src)+" · "+(media[src].type==="video"?(en?"Video":"Vídeo"):(en?"Image":"Imagen"))+"\n"+new URL(src,base).href
    ).join("\n"));
  }
  lines.push(en?"Full conversation":"Conversación completa",...dialogue);
  return lines.join("\n\n");
}
