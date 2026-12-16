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

export function contactText(contact,note,transcript,media,base){
  const first=(contact.includes("@")?"Escribe a ":"Llama a ")+contact;
  if(!transcript.length) return first+"\n\n"+note.trim();
  const lines=[first];
  if(note.trim()) lines.push("Mensaje para Lluc\n"+note.trim());
  const shown=new Map();
  const dialogue=transcript.map(({role,text,examples})=>{
    const refs=examples.map(src=>{
      if(!shown.has(src)) shown.set(src,shown.size+1);
      return "["+shown.get(src)+"] "+media[src].title;
    });
    return speaker(role)+"\n"+text+(refs.length?"\n→ "+refs.join(" · "):"");
  });
  if(shown.size){
    lines.push("Ejemplos mostrados\n"+Array.from(shown,([src,n])=>
      "["+n+"] "+media[src].title+" · "+(media[src].type==="video"?"Vídeo":"Imagen")+"\n"+new URL(src,base).href
    ).join("\n"));
  }
  lines.push("Conversación completa",...dialogue);
  return lines.join("\n\n");
}
