import { MY_DETAILS } from "./constants";
import { canonicalUrl, publicUrl } from "./public-url.mjs";

const homeUrl = canonicalUrl();
const personId = `${homeUrl}#vaibhav-verma`;
const websiteId = `${homeUrl}#website`;
const shareImage = publicUrl("og-image.png");
const shareImageAlt = "Vaibhav Verma, Senior Software Engineer";

export const profileDescription =
  `${MY_DETAILS.name} is a full-stack developer in Gurugram, India. ` +
  `He builds AI workflows at ${MY_DETAILS.currentWork.company} and writes about React, web performance, and building for the web.`;

interface BuildMetaArgs {
  title: string;
  description: string;
  path?: string;
  published?: string;
}

export function buildMeta({ title, description, path, published }: BuildMetaArgs) {
  const url = canonicalUrl(path);

  return [
    { title },
    { name: "description", content: description },
    { tagName: "link", rel: "canonical", href: url },
    { property: "og:title", content: title },
    { property: "og:description", content: description },
    { property: "og:type", content: published ? "article" : "website" },
    { property: "og:site_name", content: MY_DETAILS.name },
    { property: "og:url", content: url },
    { property: "og:image", content: shareImage },
    { property: "og:image:width", content: "1200" },
    { property: "og:image:height", content: "630" },
    { property: "og:image:alt", content: shareImageAlt },
    { name: "twitter:card", content: "summary_large_image" },
    { name: "twitter:title", content: title },
    { name: "twitter:description", content: description },
    { name: "twitter:image", content: shareImage },
    { name: "twitter:image:alt", content: shareImageAlt },
    ...(published ? [{ property: "article:published_time", content: published }] : []),
  ];
}

export const websiteJsonLd = {
  "@context": "https://schema.org",
  "@id": websiteId,
  "@type": "WebSite",
  name: MY_DETAILS.name,
  url: homeUrl,
};

export const profileJsonLd = {
  "@context": "https://schema.org",
  "@type": "ProfilePage",
  url: homeUrl,
  isPartOf: { "@id": websiteId },
  mainEntity: {
    "@id": personId,
    "@type": "Person",
    name: MY_DETAILS.name,
    alternateName: MY_DETAILS.social.github.username,
    description: profileDescription,
    jobTitle: MY_DETAILS.designation,
    url: homeUrl,
    worksFor: { "@type": "Organization", name: MY_DETAILS.currentWork.company },
    sameAs: [MY_DETAILS.social.github.link, MY_DETAILS.social.linkedIn.link],
    knowsAbout: ["React", "TypeScript", "Web accessibility", "Web performance"],
  },
};

export function articleJsonLd({ title, description, path, published }: Required<BuildMetaArgs>) {
  const url = canonicalUrl(path);
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: title,
    description,
    url,
    mainEntityOfPage: url,
    datePublished: published,
    author: { "@type": "Person", "@id": personId, name: MY_DETAILS.name, url: homeUrl },
  };
}
