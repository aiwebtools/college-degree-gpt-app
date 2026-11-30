/** Prepare lesson text for device speech without reading Markdown or URLs. */
export function cleanForSpeech(text: string): string {
  return text
    .replace(/```[\s\S]*?(?:```|$)/g, " ")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/https?:\/\/\S+/g, " ")
    .replace(/[#*_`>|~]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** Consume complete thought-sized chunks, preserving the unfinished streaming tail. */
export function takeSpeechChunks(text: string, finished: boolean) {
  const chunks: string[] = [];
  let consumed = 0;
  let fenceOpen = false;
  for (let i = 0; i < text.length; i++) {
    if (text.slice(i, i + 3) === "```") {
      fenceOpen = !fenceOpen;
      i += 2;
      continue;
    }
    if (fenceOpen) continue;
    const sentenceEnd = /[.!?]/.test(text[i]) && /\s/.test(text[i + 1] ?? "");
    const paragraphEnd = text[i] === "\n";
    const chunkEnd = i - consumed >= 260 && /\s/.test(text[i]);
    if (sentenceEnd || paragraphEnd || chunkEnd) {
      const chunk = cleanForSpeech(text.slice(consumed, i + 1));
      if (chunk) chunks.push(chunk);
      consumed = i + 1;
    }
  }
  if (finished) {
    const chunk = cleanForSpeech(text.slice(consumed));
    if (chunk) chunks.push(chunk);
    consumed = text.length;
  }
  return { chunks, consumed };
}