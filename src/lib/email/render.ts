import { render } from "react-email";
import type { ReactElement } from "react";

export type RenderedEmail = {
  html: string;
  text: string;
};

/** Render a React Email element to HTML + plain-text fallback. */
export async function renderEmail(
  element: ReactElement,
): Promise<RenderedEmail> {
  const [html, text] = await Promise.all([
    render(element),
    render(element, { plainText: true }),
  ]);
  return { html, text };
}
