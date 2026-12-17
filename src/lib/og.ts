import ogImageAsset from "@/assets/og-image.jpg.asset.json";

/** Branded 1200x630 share card shown as the link preview image on every page. */
export const OG_IMAGE_PATH = ogImageAsset.url;

/**
 * og:image / twitter:image tags for a page. Crawlers only accept absolute
 * URLs, so the origin comes from the request rather than a hardcoded host.
 */
export const ogImageTags = (origin?: string) => {
  if (!origin) return [];
  const url = `${origin}${OG_IMAGE_PATH}`;
  return [
    { property: "og:image", content: url },
    { name: "twitter:image", content: url },
  ];
};
