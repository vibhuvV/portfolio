import pages from "../../pages.config.json" with { type: "json" };

export function publicUrl(path = "") {
  return new URL(`/${path.replace(/^\//, "")}`, pages.siteOrigin).href;
}

export function canonicalUrl(path = "") {
  return publicUrl(`${path.replace(/\/$/, "")}/`);
}
