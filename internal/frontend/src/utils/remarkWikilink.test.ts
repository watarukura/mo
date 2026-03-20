import { describe, it, expect } from "vitest";
import { unified } from "unified";
import remarkParse from "remark-parse";
import remarkStringify from "remark-stringify";
import remarkWikilink from "./remarkWikilink";

async function process(md: string): Promise<string> {
  const result = await (unified() as ReturnType<typeof unified>).use(remarkParse).use(remarkWikilink).use(remarkStringify).process(md);
  return String(result).trim();
}

describe("remarkWikilink", () => {
  it("converts [[page]] to a markdown link with .md extension", async () => {
    expect(await process("See [[page]].")).toBe("See [page](page.md).");
  });

  it("converts [[path/to/page]] with nested path", async () => {
    expect(await process("[[docs/guide]]")).toBe("[docs/guide](docs/guide.md)");
  });

  it("supports pipe syntax [[target|label]]", async () => {
    expect(await process("[[page|click here]]")).toBe("[click here](page.md)");
  });

  it("preserves extension if already present", async () => {
    expect(await process("[[readme.md]]")).toBe("[readme.md](readme.md)");
  });

  it("preserves .mdx extension", async () => {
    expect(await process("[[intro.mdx]]")).toBe("[intro.mdx](intro.mdx)");
  });

  it("handles multiple wikilinks in one line", async () => {
    expect(await process("See [[foo]] and [[bar]].")).toBe("See [foo](foo.md) and [bar](bar.md).");
  });

  it("does not affect normal text", async () => {
    expect(await process("Hello world")).toBe("Hello world");
  });

  it("does not affect normal links", async () => {
    expect(await process("[link](url)")).toBe("[link](url)");
  });
});
