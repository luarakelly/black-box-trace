// The article blocks, by the component names the article plugin gives them
// (src/lib/article/remark-article-blocks.mjs). Passed to an article's <Content components={…} />.
import Callout from "./Callout.astro";
import Card from "./Card.astro";
import Cards from "./Cards.astro";
import Compare from "./Compare.astro";
import CompareSide from "./CompareSide.astro";
import Figure from "./Figure.astro";
import Layer from "./Layer.astro";
import Layers from "./Layers.astro";
import Pipeline from "./Pipeline.astro";
import PullQuote from "./PullQuote.astro";
import Takeaways from "./Takeaways.astro";

export const articleBlocks = {
  Callout,
  Card,
  Cards,
  Compare,
  CompareSide,
  Figure,
  Layer,
  Layers,
  Pipeline,
  PullQuote,
  Takeaways,
};
