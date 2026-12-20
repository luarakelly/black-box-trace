// Turns the article blocks written in plain Markdown into article components.
//
// Articles stay content only: a block is written as a directive (remark-directive syntax),
//
//   ::::compare
//   :::side[The Problem]{tone="problem" subtitle="Starting from scratch"}
//   - Responsive layout
//   :::
//   ::::
//
// (a block holding other blocks gets more colons than they have), and this plugin turns each
// directive into a component (here <Compare> and <CompareSide>) that the
// article page supplies, so how a block looks lives in src/components/article, not in the article.
// The list of blocks, their options and examples: docs/writing-articles.md.

import { visit } from "unist-util-visit";

/** directive name → component name. Containers (:::) hold Markdown; leaves (::) are one line. */
const CONTAINERS = {
  compare: "Compare",
  side: "CompareSide",
  layers: "Layers",
  pipeline: "Pipeline",
  cards: "Cards",
  quote: "PullQuote",
  note: "Callout",
  tip: "Callout",
  warning: "Callout",
  figure: "Figure",
  takeaways: "Takeaways",
};
const LEAVES = {
  layer: "Layer",
  step: "Layer",
  card: "Card",
};
/** blocks whose directive name is passed on as their tone */
const TONED = new Set(["note", "tip", "warning"]);

const attr = (name, value) => ({ type: "mdxJsxAttribute", name, value: String(value) });

/** The [label] of a directive, as plain text. */
function labelText(node) {
  if (node.type === "containerDirective") {
    const first = node.children[0];
    if (first?.data?.directiveLabel) {
      node.children.shift();
      return toText(first);
    }
    return undefined;
  }
  const text = toText(node);
  node.children = [];
  return text || undefined;
}

function toText(node) {
  if (node.type === "text" || node.type === "inlineCode") return node.value;
  return (node.children ?? []).map(toText).join("");
}

export default function remarkArticleBlocks() {
  return (tree, file) => {
    visit(tree, (node, index, parent) => {
      if (node.type === "textDirective") {
        // ":word" in running text is not a block: put it back as it was written
        const label = node.children?.length ? `[${toText(node)}]` : "";
        parent.children.splice(index, 1, { type: "text", value: `:${node.name}${label}` });
        return;
      }
      if (node.type !== "containerDirective" && node.type !== "leafDirective") return;

      const table = node.type === "containerDirective" ? CONTAINERS : LEAVES;
      const component = table[node.name];
      if (!component) {
        file.fail(`Unknown article block "${node.type === "containerDirective" ? ":::" : "::"}${node.name}"`, node);
      }

      const attributes = Object.entries(node.attributes ?? {}).map(([k, v]) => attr(k, v));
      const title = labelText(node);
      if (title) attributes.push(attr("title", title));
      if (TONED.has(node.name)) attributes.push(attr("tone", node.name));

      // diagram steps are numbered for the reader: layers count down from the top (the highest layer
      // is listed first), a pipeline counts up from the start
      if (node.name === "layers" || node.name === "pipeline") {
        const steps = node.children.filter((c) => c.type === "leafDirective" && LEAVES[c.name] === "Layer");
        steps.forEach((step, i) => {
          step.attributes = node.name === "layers"
            ? { ...step.attributes, n: String(steps.length - i), label: "Layer" }
            : { ...step.attributes, n: String(i + 1), label: "Step" };
        });
        attributes.push(attr("count", steps.length));
      }

      parent.children.splice(index, 1, {
        type: "mdxJsxFlowElement",
        name: component,
        attributes,
        children: node.children,
        position: node.position,
      });
    });
  };
}
