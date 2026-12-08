/**
 * Builds a lightweight blog index (no article bodies) so the /blog listing
 * page can render without pulling ~500 KB of post content into the bundle.
 */
import fs from "fs";
import path from "path";
import { blogPosts } from "../src/data/blogPosts";

const summaries = blogPosts.map((p) => ({
  id: p.id,
  slug: p.slug,
  title: p.title,
  excerpt: p.excerpt,
  category: p.category,
  readTime: p.readTime,
  publishedAt: p.publishedAt,
  image: p.image,
}));

const outDir = path.resolve("src/data/generated");
fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(
  path.join(outDir, "blog-index.json"),
  JSON.stringify({ posts: summaries }, null, 2)
);

console.log(`blog-index.json written: ${summaries.length} posts`);
