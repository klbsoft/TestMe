import { jsPDF } from "jspdf";

export type StudentPassword = { code: string; password: string };

/**
 * Render a printable credentials sheet for a group.
 * Layout: purple header, table of Code | Password in two centered columns
 * with a vertical divider, footer on every page.
 */
export function generateGroupPasswordsPdf(
  group: string,
  rows: StudentPassword[],
  options?: { teacherName?: string }
) {
  const doc = new jsPDF({ unit: "pt", format: "letter" });

  const PURPLE: [number, number, number] = [170, 59, 255];
  const CLEAR_PURPLE: [number, number, number] = [192, 132, 252];
  const FADED_PURPLE: [number, number, number] = [240, 227, 255];
  const WHITE: [number, number, number] = [255, 255, 255];
  const DARK: [number, number, number] = [40, 20, 60];

  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();
  const marginX = 48;
  const marginTop = 48;
  const marginBottom = 48;

  const contentW = pageW - marginX * 2;
  const centerX = pageW / 2;
  const colLeftCenterX = marginX + contentW / 4;
  const colRightCenterX = marginX + (contentW * 3) / 4;

  doc.setFillColor(...PURPLE);
  doc.rect(0, 0, pageW, 110, "F");

  doc.setTextColor(...WHITE);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(24);
  doc.text("TestMe", marginX, 50);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(11);
  doc.text("Group Credentials", marginX, 70);

  if (options?.teacherName) {
    doc.setFontSize(10);
    doc.text(`Teacher: ${options.teacherName}`, marginX, 86);
  }

  doc.setFont("helvetica", "bold");
  doc.setFontSize(62);
  doc.text(group, pageW - marginX, 72, { align: "right" });

  let y = 140;
  doc.setTextColor(...DARK);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  const generated = new Date().toLocaleString();
  doc.text(`Generated: ${generated}`, marginX, y);
  doc.text(`Total students: ${rows.length}`, pageW - marginX, y, { align: "right" });

  y += 22;
  const rowH = 24;

  doc.setFillColor(...FADED_PURPLE);
  doc.rect(marginX, y, contentW, rowH, "F");

  doc.setTextColor(...PURPLE);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.text("Code", colLeftCenterX, y + 16, { align: "center" });
  doc.text("Password", colRightCenterX, y + 16, { align: "center" });

  doc.setDrawColor(...CLEAR_PURPLE);
  doc.setLineWidth(0.75);
  doc.line(centerX, y, centerX, y + rowH);

  y += rowH;

  for (let i = 0; i < rows.length; i++) {
    if (y + rowH > pageH - marginBottom - 20) {
      doc.addPage();
      y = marginTop;
    }

    if (i % 2 === 1) {
      doc.setFillColor(...FADED_PURPLE);
      doc.rect(marginX, y, contentW, rowH, "F");
    }

    doc.setDrawColor(...CLEAR_PURPLE);
    doc.setLineWidth(0.4);
    doc.line(marginX, y + rowH, pageW - marginX, y + rowH);
    doc.line(centerX, y, centerX, y + rowH);

    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.setTextColor(...PURPLE);
    doc.text(rows[i].code, colLeftCenterX, y + 16, { align: "center" });

    doc.setFont("courier", "bold");
    doc.setFontSize(11);
    doc.setTextColor(...DARK);
    doc.text(rows[i].password, colRightCenterX, y + 16, { align: "center" });

    y += rowH;
  }

  if (rows.length === 0) {
    doc.setFont("helvetica", "italic");
    doc.setTextColor(...PURPLE);
    doc.text("No students in this group.", centerX, y + 16, { align: "center" });
    y += rowH;
  }

  const pageCount = doc.getNumberOfPages();
  for (let p = 1; p <= pageCount; p++) {
    doc.setPage(p);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(...PURPLE);
    doc.text(
      `Page ${p} of ${pageCount}`,
      pageW - marginX,
      pageH - 24,
      { align: "right" }
    );
  }

  doc.save(`TestME Group (${group}) Passwords.pdf`);
}