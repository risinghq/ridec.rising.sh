import { portableTextToMarkdown } from "emdash/client";
import { stringify } from "yaml";
import type { ArticleMatter, Picture } from "./published";

type Block = Parameters<typeof portableTextToMarkdown>[0][number];

type Image = {
  alt?: string;
  asset: { url?: string };
};

/** Names each picture after its article and the end of its key in the store. */
export function pictureOf(slug: string, url: string): Picture {
  const file = url.split("/").at(-1)!;
  const [key, extension] = file.split(".");

  return { name: `${slug}-${key.slice(-6).toLowerCase()}.${extension}`, url };
}

export function pictureLine(picture: Picture, alt: string): string {
  return `![${alt.replace(/[[\]]/g, "\\$&")}](./slides/${picture.name})`;
}

function imagesIn(block: Block | undefined): Image[] {
  if (block?._type === "image") return [block as unknown as Image];
  if (block?._type === "gallery") return block.images as Image[];
  return [];
}

/** A line that is all in italics. */
function isCaption(block: Block | undefined): boolean {
  const spans = block?.children?.filter((span) => span.text?.trim()) ?? [];

  return !block?.listItem && spans.length > 0 && spans.every((span) => span.marks?.includes("em"));
}

/** One pair of underscores around the whole line, links included. */
function captionLine(block: Block): string {
  const children = block.children?.map((span) => ({
    ...span,
    marks: span.marks?.filter((mark) => mark !== "em"),
  }));

  return `_${portableTextToMarkdown([{ ...block, children }]).trim()}_\n\n`;
}

/** An address in the text is a link only while it has no backslashes. */
function repairAddresses(markdown: string): string {
  return markdown.replace(/https?:\/\/[^\s)]+/g, (address) => address.replaceAll("\\", ""));
}

/** The site draws pictures and the caption in their paragraph as one figure. */
function toMarkdown(blocks: Block[], slug: string, pictures: Picture[]): string {
  let markdown = "";
  let text: Block[] = [];

  const flush = () => {
    if (text.length > 0) markdown += `${portableTextToMarkdown(text)}\n`;
    text = [];
  };

  blocks.forEach((block, index) => {
    const images = imagesIn(block);

    if (images.length > 0) {
      flush();
      for (const { alt, asset } of images) {
        const picture = pictureOf(slug, asset.url ?? "");
        pictures.push(picture);
        markdown += `${pictureLine(picture, alt ?? "")}\n`;
      }
      if (!isCaption(blocks[index + 1])) markdown += "\n";
    } else if (imagesIn(blocks[index - 1]).length > 0 && isCaption(block)) {
      markdown += captionLine(block);
    } else {
      text.push(block);
    }
  });
  flush();

  return repairAddresses(markdown);
}

export function writeArticle(slug: string, matter: ArticleMatter, body: Block[]) {
  const pictures: Picture[] = [];
  const text = toMarkdown(body, slug, pictures);

  return {
    markdown: `---\n${stringify(matter, { lineWidth: 0 })}---\n\n${text.trimEnd()}\n`,
    pictures,
  };
}
