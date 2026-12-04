import ExcelJS from "exceljs";
import { SITE_NAME } from "@/lib/site";
import type { SpreadsheetSection } from "./export-sections";

/** Build a single .xlsx buffer for one logical DSAR section. */
export async function workbookBufferFromSection(
  section: SpreadsheetSection,
): Promise<Buffer> {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = SITE_NAME;
  workbook.created = new Date();

  const sheet = workbook.addWorksheet(section.sheetName, {
    views: [{ state: "frozen", ySplit: 1 }],
  });

  sheet.addRow([...section.headers]);
  const header = sheet.getRow(1);
  header.font = { bold: true };
  header.alignment = { vertical: "middle" };

  for (const row of section.rows) {
    sheet.addRow(row);
  }

  for (let i = 1; i <= section.headers.length; i++) {
    const column = sheet.getColumn(i);
    let max = String(section.headers[i - 1] ?? "").length;
    for (const row of section.rows) {
      const len = String(row[i - 1] ?? "").length;
      if (len > max) max = len;
    }
    column.width = Math.min(48, Math.max(12, max + 2));
  }

  const arrayBuffer = await workbook.xlsx.writeBuffer();
  return Buffer.from(arrayBuffer);
}
