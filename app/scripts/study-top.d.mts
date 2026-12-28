export interface TocItem { id: string; text: string; level: number }
export function trimTop(study: { html: string; toc: TocItem[] }, day: number): { html: string; toc: TocItem[]; left: string[] };
