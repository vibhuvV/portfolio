import {
  getBlogMetadataAndBody,
  readPost,
  readPostsName,
} from "~/lib/utils.server";

export const getBlogsMetadataList = async (limit?: number) => {
  const files = await readPostsName();
  const posts = await Promise.all(
    files.map(async (name) => {
      const { attributes } = getBlogMetadataAndBody(await readPost(name));
      return { name, attributes };
    })
  );

  return posts
    .sort(
      (a, b) =>
        (Date.parse(b.attributes.datetime) || 0) -
        (Date.parse(a.attributes.datetime) || 0) ||
        a.name.localeCompare(b.name)
    )
    .slice(0, limit);
};
