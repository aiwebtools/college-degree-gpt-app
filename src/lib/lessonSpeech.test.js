import { describe, expect, test } from "bun:test";
import { cleanForSpeech, takeSpeechChunks } from "./lessonSpeech";

describe("credit-free lesson speech", () => {
  test("reads complete streaming sentences without reading unfinished words", () => {
    const result = takeSpeechChunks("Memory stores information. Learn", false);
    expect(result.chunks).toEqual(["Memory stores information."]);
    expect("Memory stores information. Learn".slice(result.consumed)).toBe(" Learn");
  });
  test("reads the final unfinished sentence when the response completes", () => {
    expect(takeSpeechChunks("Now try this example", true).chunks).toEqual(["Now try this example"]);
  });
  test("does not truncate a long class after twelve chunks", () => {
    const text = Array.from({ length: 40 }, (_, i) => `Lesson ${i + 1}. `).join("");
    expect(takeSpeechChunks(text, true).chunks).toHaveLength(40);
    expect(takeSpeechChunks(text, true).consumed).toBe(text.length);
  });
  test("excludes code and links from the spoken lesson", () => {
    expect(cleanForSpeech("## Memory\nRead [the example](https://example.com). ```js\nconsole.log('hi')\n```"))
      .toBe("Memory Read the example.");
  });
  test("never repeats previously consumed text across streaming updates", () => {
    const first = takeSpeechChunks("First lesson. Sec", false);
    const second = takeSpeechChunks("First lesson. Second lesson.".slice(first.consumed), true);
    expect([...first.chunks, ...second.chunks]).toEqual(["First lesson.", "Second lesson."]);
  });
});