import type { Item } from "./dataService";

// Logos are self-hosted in src/assets/logos/<code>.<ext> (128px max).
// The Google Sheet URLs kept breaking: hotlink protection, rate limits
// (Wikimedia 429), hashed Next.js asset paths that change on every deploy.
// A local file wins; the sheet URL remains the fallback for newly added apps.
const localLogos: Record<string, string> = Object.fromEntries(
  Object.entries(
    import.meta.glob<string>("../assets/logos/*.{png,svg}", {
      eager: true,
      query: "?url",
      import: "default",
    })
  ).map(([path, url]) => [path.split("/").pop()!.replace(/\.\w+$/, ""), url])
);

export const withLocalLogo = (item: Item): Item => {
  const logo = localLogos[item.code];
  return logo ? { ...item, logo } : item;
};
