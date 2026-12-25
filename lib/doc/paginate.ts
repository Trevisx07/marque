/**
 * Page breaking for both the preview and the PDF.
 *
 * Templates mark unbreakable pieces with `data-block`. Any block that would
 * cross a page edge is pushed to the top of the next page with padding, so
 * nothing is ever cut in half and the preview matches the exported file.
 */

/** A4 at 96dpi. The real height is 1122.52px, rounded down so that a
 * full page never spills into an empty extra one when printing. */
export const A4_WIDTH = 794;
export const A4_HEIGHT = 1122;

const DEFAULT_MARGIN = 44;

export interface Pagination {
  pages: number;
  pads: number[];
}

const blocksOf = (root: HTMLElement) =>
  Array.from(root.querySelectorAll<HTMLElement>("[data-block]"));

/** Measure an unscaled document and return the page count and paddings. */
export function paginate(root: HTMLElement): Pagination {
  const blocks = blocksOf(root);
  const doc = root.querySelector<HTMLElement>("[data-page-margin]");
  const margin = Number(doc?.dataset.pageMargin) || DEFAULT_MARGIN;
  const origin = root.getBoundingClientRect().top;
  const pads: number[] = [];
  let lowest = 0;

  for (const block of blocks) block.style.paddingTop = "";
  for (const block of blocks) {
    const box = block.getBoundingClientRect();
    const top = box.top - origin;
    const page = Math.floor(top / A4_HEIGHT);
    const limit = (page + 1) * A4_HEIGHT - margin;
    const fitsOnOnePage = box.height <= A4_HEIGHT - margin * 2;
    const startsLower = top > page * A4_HEIGHT + margin + 1;
    let pad = 0;
    if (top + box.height > limit && fitsOnOnePage && startsLower) {
      pad = Math.ceil((page + 1) * A4_HEIGHT + margin - top);
      block.style.paddingTop = `${pad}px`;
    }
    pads.push(pad);
    lowest = Math.max(lowest, top + box.height + pad);
  }
  return { pages: Math.max(1, Math.ceil((lowest - 1) / A4_HEIGHT)), pads };
}

/** Apply measured paddings to another copy of the same document. */
export function applyPads(root: HTMLElement, pads: number[]): void {
  blocksOf(root).forEach((block, i) => {
    block.style.paddingTop = pads[i] ? `${pads[i]}px` : "";
  });
}
