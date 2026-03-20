import type { Plugin } from "unified";

interface TextNode {
  type: "text";
  value: string;
}

interface LinkNode {
  type: "link";
  url: string;
  children: TextNode[];
}

interface ParentNode {
  type: string;
  children?: (TextNode | LinkNode | ParentNode)[];
  [key: string]: unknown;
}

const wikilinkRegex = /\[\[([^\]]+)\]\]/g;

const remarkWikilink: Plugin = () => {
  return (tree) => {
    visit(tree as ParentNode);
  };
};

function visit(node: ParentNode): void {
  if (!node.children || !Array.isArray(node.children)) return;

  const newChildren: ParentNode["children"] = [];

  for (const child of node.children) {
    if (child.type === "text" && "value" in child) {
      const parts = splitWikilinks(child as TextNode);
      newChildren.push(...parts);
    } else {
      visit(child as ParentNode);
      newChildren.push(child);
    }
  }

  node.children = newChildren;
}

function splitWikilinks(node: TextNode): (TextNode | LinkNode)[] {
  const results: (TextNode | LinkNode)[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  wikilinkRegex.lastIndex = 0;
  while ((match = wikilinkRegex.exec(node.value)) !== null) {
    if (match.index > lastIndex) {
      results.push({ type: "text", value: node.value.slice(lastIndex, match.index) });
    }

    const raw = match[1];
    const pipeIndex = raw.indexOf("|");
    let target: string;
    let label: string;
    if (pipeIndex >= 0) {
      target = raw.slice(0, pipeIndex).trim();
      label = raw.slice(pipeIndex + 1).trim();
    } else {
      target = raw.trim();
      label = target;
    }

    // Add .md if no extension
    const href = /\.[a-zA-Z0-9]+$/.test(target) ? target : `${target}.md`;

    results.push({
      type: "link",
      url: href,
      children: [{ type: "text", value: label }],
    });

    lastIndex = wikilinkRegex.lastIndex;
  }

  if (lastIndex < node.value.length) {
    results.push({ type: "text", value: node.value.slice(lastIndex) });
  }

  return results.length > 0 ? results : [node];
}

export default remarkWikilink;
