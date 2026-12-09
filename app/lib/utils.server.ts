import parseFrontMatter from "front-matter";
import fs from "fs/promises";
import path from "path";

export async function readPost(fileName: string): Promise<string> {
  const filePath = path.resolve(`./app/blogs/${fileName}.md`);
  const file = await fs.readFile(filePath, { encoding: "utf8" });

  return file.toString();
}

export const readPostsName = async () => {
  const dirPath = path.resolve("./app/blogs");
  const files = await fs.readdir(dirPath);

  return files
    .filter((file) => file.endsWith(".md"))
    .map((file) => file.replace(/\.md$/, ""));
};

export const getBlogMetadataAndBody = (content: string) => {
  const { attributes, body } = parseFrontMatter<{
    title: string;
    description: string;
    datetime: string;
  }>(content);

  return { attributes, body };
};
