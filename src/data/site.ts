export const site = {
  name: "RIdeC",
  fullName: "Red Interuniversitaria de Ciencias",

  /** Keeps search engines out until RIdeC approves the site. */
  isDraft: true,
};

export const channels = [
  { name: "Instagram", url: "https://www.instagram.com/ridecperu/" },
  { name: "Facebook", url: "https://www.facebook.com/RIDECPERUOFICIAL" },
  { name: "YouTube", url: "https://www.youtube.com/channel/UCK3tRQHPUYkB6C_D35J-FtA" },
  { name: "Spotify", url: "https://open.spotify.com/show/5QTwQVlBz6FKKmBYBFxqB1" },
];

/** The full address of a page or a file, for readers outside the site. */
export function fullAddress(path: string): string {
  return new URL(path, import.meta.env.SITE).href;
}
