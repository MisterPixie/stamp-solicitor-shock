import JSZip from "jszip";
import type { SpreadsheetSection } from "./export-sections";
import { workbookBufferFromSection } from "./export-xlsx";

export type BuyerExportArchive = {
  zipBuffer: Buffer;
  fileName: string;
  sectionCount: number;
};

/** Pack each section into its own .xlsx inside a ZIP archive. */
export async function zipExportSections(
  sections: SpreadsheetSection[],
  fileName: string,
): Promise<BuyerExportArchive> {
  const zip = new JSZip();

  for (const section of sections) {
    const xlsx = await workbookBufferFromSection(section);
    zip.file(section.fileName, xlsx);
  }

  const zipBuffer = await zip.generateAsync({
    type: "nodebuffer",
    compression: "DEFLATE",
  });

  return {
    zipBuffer,
    fileName,
    sectionCount: sections.length,
  };
}
