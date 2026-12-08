import parseFrontMatter from "front-matter";
import fs from "fs/promises";
import path from "path";

export async function readPost(fileName: string): Promise<string> {
  const filePath = path.resolve(`./app/blogs/${fileName}.md`);
  const file = await fs.readFile(filePath, { encoding: "utf8" });

  return file.toString();
}

async function getPostDate(fileName: string): Promise<number> {
  try {
    const content = await readPost(fileName);
    const { attributes } = parseFrontMatter<{
      datetime?: string;
    }>(content);
    const time = attributes.datetime
      ? new Date(`${attributes.datetime}T00:00:00Z`).getTime()
      : NaN;
    return Number.isNaN(time) ? 0 : time;
  } catch {
    return 0;
  }
}

export const readPostsName = async (limit?: number) => {
  const dirPath = path.resolve("./app/blogs");
  const files = await fs.readdir(dirPath);

  const posts = files
    .filter((file) => file.endsWith(".md"))
    .map((file) => file.replace(/\.md$/, ""));

  // Sort by front-matter datetime, latest first, so callers slicing a
  // limit get the truly newest posts. Undated/invalid dates sort last.
  const withDates = await Promise.all(
    posts.map(async (name) => ({
      name,
      time: await getPostDate(name),
    }))
  );
  withDates.sort((a, b) => b.time - a.time);

  return withDates.map((post) => post.name).slice(0, limit);
};

export const getBlogMetadataAndBody = async (content: string) => {
  const { attributes, body } = parseFrontMatter<{
    title: string;
    description: string;
    datetime: string;
  }>(content);

  return { attributes, body };
};
