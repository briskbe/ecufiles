import PDFDocument from "pdfkit";
import fs from "fs";
import path from "path";
import type { Invoice } from "@shared/schema";
import { Readable } from "stream";
import { objectStorageService } from "./objectStorage";

const COMPANY_DETAILS = {
  name: "ECU Group BV",
  vatNumber: "BE1021559062",
  address: "Jan Habexlaan 17/17",
  city: "3600 Genk",
  email: "info@hp-chiptuningfiles.com",
};

const LOGO_PATH = path.join(process.cwd(), "client", "public", "logo-invoice.png");
const LOGO_PATH_DIST = path.join(process.cwd(), "dist", "public", "logo-invoice.png");

const FONT_REGULAR = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf";
const FONT_BOLD = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf";

function setupFonts(doc: typeof PDFDocument.prototype): { regular: string; bold: string } {
  const regularExists = fs.existsSync(FONT_REGULAR);
  const boldExists = fs.existsSync(FONT_BOLD);
  
  if (regularExists && boldExists) {
    try {
      doc.registerFont("Regular", FONT_REGULAR);
      doc.registerFont("Bold", FONT_BOLD);
      console.log("[PDF] Using DejaVu fonts");
      return { regular: "Regular", bold: "Bold" };
    } catch (err) {
      console.log("[PDF] Failed to register DejaVu fonts, using Helvetica fallback:", err);
      return { regular: "Helvetica", bold: "Helvetica-Bold" };
    }
  } else {
    console.log("[PDF] DejaVu fonts not found, using Helvetica fallback");
    return { regular: "Helvetica", bold: "Helvetica-Bold" };
  }
}

function getLogoPath(): string | null {
  if (fs.existsSync(LOGO_PATH)) return LOGO_PATH;
  if (fs.existsSync(LOGO_PATH_DIST)) return LOGO_PATH_DIST;
  console.log("[PDF] Logo not found at", LOGO_PATH, "or", LOGO_PATH_DIST);
  return null;
}

export async function generateInvoicePdf(invoice: Invoice): Promise<string> {
  console.log(`[PDF] Starting invoice PDF generation for ${invoice.invoiceNumber}`);
  
  return new Promise((resolve, reject) => {
    try {
      const uploadsDir = path.join(process.cwd(), "uploads", "invoices");
      if (!fs.existsSync(uploadsDir)) {
        fs.mkdirSync(uploadsDir, { recursive: true });
        console.log(`[PDF] Created uploads directory: ${uploadsDir}`);
      }

      const filename = `invoice-${invoice.invoiceNumber}.pdf`;
      const filepath = path.join(uploadsDir, filename);
      const doc = new PDFDocument({ size: "A4", margin: 50 });
      const writeStream = fs.createWriteStream(filepath);

      doc.pipe(writeStream);

      const primaryColor = "#D4AF37";
      const textColor = "#333333";
      const lightGray = "#666666";

      const fonts = setupFonts(doc);

      const logoPath = getLogoPath();
      if (logoPath) {
        try {
          doc.image(logoPath, 50, 40, { width: 180 });
        } catch (logoErr) {
          console.log("[PDF] Failed to add logo:", logoErr);
        }
      }

      doc.fontSize(10).fillColor(lightGray).font(fonts.regular);
      doc.text(COMPANY_DETAILS.name, 50, 75);
      doc.text(COMPANY_DETAILS.address, 50, 87);
      doc.text(COMPANY_DETAILS.city, 50, 99);
      doc.text(`VAT: ${COMPANY_DETAILS.vatNumber}`, 50, 111);
      doc.text(COMPANY_DETAILS.email, 50, 123);

      doc.fontSize(28).fillColor(textColor).font(fonts.bold);
      doc.text("INVOICE", 400, 50, { align: "right" });

      doc.fontSize(10).fillColor(lightGray).font(fonts.regular);
      doc.text(`Invoice Number: ${invoice.invoiceNumber}`, 350, 90, { align: "right" });
      doc.text(`Date: ${new Date(invoice.createdAt).toLocaleDateString("en-GB")}`, 350, 104, { align: "right" });
      doc.text(`Status: ${invoice.status.toUpperCase()}`, 350, 118, { align: "right" });

      doc.moveTo(50, 150).lineTo(545, 150).strokeColor(primaryColor).lineWidth(2).stroke();

      doc.fontSize(12).fillColor(textColor).font(fonts.bold);
      doc.text("Bill To:", 50, 170);

      doc.fontSize(10).fillColor(textColor).font(fonts.regular);
      doc.text(invoice.customerName, 50, 188);
      const addressLines = invoice.customerAddress.split("\n");
      let yPos = 200;
      for (const line of addressLines) {
        doc.text(line, 50, yPos);
        yPos += 12;
      }
      doc.text(invoice.customerCountry, 50, yPos);
      yPos += 12;
      doc.text(invoice.customerEmail, 50, yPos);
      if (invoice.customerVatNumber) {
        yPos += 12;
        doc.text(`VAT: ${invoice.customerVatNumber}`, 50, yPos);
      }

      const tableTop = 280;
      doc.rect(50, tableTop, 495, 25).fillColor("#f5f5f5").fill();

      doc.fontSize(10).fillColor(textColor).font(fonts.bold);
      doc.text("Description", 60, tableTop + 8);
      doc.text("Qty", 300, tableTop + 8, { width: 50, align: "center" });
      doc.text("Unit Price", 360, tableTop + 8, { width: 80, align: "right" });
      doc.text("Amount", 460, tableTop + 8, { width: 80, align: "right" });

      const itemY = tableTop + 35;
      doc.font(fonts.regular).fillColor(textColor);
      const itemDescription = invoice.description || `HP Chiptuningfiles Credits`;
      doc.text(itemDescription, 60, itemY);
      const creditsNum = parseFloat(String(invoice.credits)) || 0;
      const creditsDisplay = Number.isInteger(creditsNum) ? creditsNum.toString() : creditsNum.toFixed(2);
      doc.text(creditsDisplay, 300, itemY, { width: 50, align: "center" });

      const subtotal = parseFloat(invoice.subtotalAmount) || 0;
      const vatAmount = parseFloat(invoice.vatAmount) || 0;
      const total = parseFloat(invoice.totalAmount) || 0;
      const pricePerCredit = creditsNum > 0 ? subtotal / creditsNum : 0;

      doc.text(`EUR ${pricePerCredit.toFixed(2)}`, 360, itemY, { width: 80, align: "right" });
      doc.text(`EUR ${subtotal.toFixed(2)}`, 460, itemY, { width: 80, align: "right" });

      doc.moveTo(50, itemY + 30).lineTo(545, itemY + 30).strokeColor("#e0e0e0").lineWidth(1).stroke();

      const summaryY = itemY + 50;
      doc.fontSize(10).font(fonts.regular);
      doc.text("Subtotal:", 360, summaryY, { width: 80, align: "right" });
      doc.text(`EUR ${subtotal.toFixed(2)}`, 460, summaryY, { width: 80, align: "right" });

      if (invoice.vatExempted) {
        doc.text("VAT:", 360, summaryY + 18, { width: 80, align: "right" });
        doc.fillColor("#666666").text("Exempted", 460, summaryY + 18, { width: 80, align: "right" });
      } else {
        doc.text(`VAT (${parseFloat(invoice.vatPercentage)}%):`, 360, summaryY + 18, { width: 80, align: "right" });
        doc.text(`EUR ${vatAmount.toFixed(2)}`, 460, summaryY + 18, { width: 80, align: "right" });
      }

      doc.moveTo(360, summaryY + 38).lineTo(545, summaryY + 38).strokeColor(primaryColor).lineWidth(2).stroke();

      doc.fontSize(12).font(fonts.bold).fillColor(textColor);
      doc.text("Total:", 360, summaryY + 48, { width: 80, align: "right" });
      doc.fillColor(primaryColor).text(`EUR ${total.toFixed(2)}`, 460, summaryY + 48, { width: 80, align: "right" });

      const footerY = 700;
      doc.moveTo(50, footerY).lineTo(545, footerY).strokeColor("#e0e0e0").lineWidth(1).stroke();

      doc.fontSize(9).fillColor(lightGray).font(fonts.regular);
      doc.text("Thank you for your business!", 50, footerY + 15, { align: "center", width: 495 });
      doc.text(`${COMPANY_DETAILS.name} | ${COMPANY_DETAILS.address}, ${COMPANY_DETAILS.city}`, 50, footerY + 30, { align: "center", width: 495 });
      doc.text(`VAT: ${COMPANY_DETAILS.vatNumber} | ${COMPANY_DETAILS.email}`, 50, footerY + 42, { align: "center", width: 495 });

      if (invoice.vatExempted) {
        doc.fontSize(8).fillColor("#999999");
        doc.text("VAT exempted according to applicable regulations.", 50, footerY + 60, { align: "center", width: 495 });
      }

    doc.end();
    console.log(`[PDF] Invoice ${invoice.invoiceNumber} PDF generation completed`);

    writeStream.on("finish", () => {
      resolve(`/uploads/invoices/${filename}`);
    });

    writeStream.on("error", (error) => {
      console.error(`[PDF] Write stream error for ${invoice.invoiceNumber}:`, error);
      reject(error);
    });
    } catch (err) {
      console.error(`[PDF] Error generating invoice PDF for ${invoice.invoiceNumber}:`, err);
      reject(err);
    }
  });
}

export async function generateInvoicePdfBuffer(invoice: Invoice): Promise<Buffer> {
  console.log(`[PDF] Starting invoice PDF buffer generation for ${invoice.invoiceNumber}`);
  
  return new Promise((resolve, reject) => {
    try {
    const doc = new PDFDocument({ size: "A4", margin: 50 });
    const chunks: Buffer[] = [];

    doc.on("data", (chunk: Buffer) => chunks.push(chunk));
    doc.on("end", () => {
      console.log(`[PDF] Invoice ${invoice.invoiceNumber} buffer generation completed`);
      resolve(Buffer.concat(chunks));
    });
    doc.on("error", (err) => {
      console.error(`[PDF] Document error for ${invoice.invoiceNumber}:`, err);
      reject(err);
    });

    const primaryColor = "#D4AF37";
    const textColor = "#333333";
    const lightGray = "#666666";

    const fonts = setupFonts(doc);

    const logoPath = getLogoPath();
    if (logoPath) {
      try {
        doc.image(logoPath, 50, 40, { width: 180 });
      } catch (logoErr) {
        console.log("[PDF] Failed to add logo to buffer:", logoErr);
      }
    }

    doc.fontSize(10).fillColor(lightGray).font(fonts.regular);
    doc.text(COMPANY_DETAILS.name, 50, 75);
    doc.text(COMPANY_DETAILS.address, 50, 87);
    doc.text(COMPANY_DETAILS.city, 50, 99);
    doc.text(`VAT: ${COMPANY_DETAILS.vatNumber}`, 50, 111);
    doc.text(COMPANY_DETAILS.email, 50, 123);

    doc.fontSize(28).fillColor(textColor).font(fonts.bold);
    doc.text("INVOICE", 400, 50, { align: "right" });

    doc.fontSize(10).fillColor(lightGray).font(fonts.regular);
    doc.text(`Invoice Number: ${invoice.invoiceNumber}`, 350, 90, { align: "right" });
    doc.text(`Date: ${new Date(invoice.createdAt).toLocaleDateString("en-GB")}`, 350, 104, { align: "right" });
    doc.text(`Status: ${invoice.status.toUpperCase()}`, 350, 118, { align: "right" });

    doc.moveTo(50, 150).lineTo(545, 150).strokeColor(primaryColor).lineWidth(2).stroke();

    doc.fontSize(12).fillColor(textColor).font(fonts.bold);
    doc.text("Bill To:", 50, 170);

    doc.fontSize(10).fillColor(textColor).font(fonts.regular);
    doc.text(invoice.customerName, 50, 188);
    const addressLines = invoice.customerAddress.split("\n");
    let yPos = 200;
    for (const line of addressLines) {
      doc.text(line, 50, yPos);
      yPos += 12;
    }
    doc.text(invoice.customerCountry, 50, yPos);
    yPos += 12;
    doc.text(invoice.customerEmail, 50, yPos);
    if (invoice.customerVatNumber) {
      yPos += 12;
      doc.text(`VAT: ${invoice.customerVatNumber}`, 50, yPos);
    }

    const tableTop = 280;
    doc.rect(50, tableTop, 495, 25).fillColor("#f5f5f5").fill();

    doc.fontSize(10).fillColor(textColor).font(fonts.bold);
    doc.text("Description", 60, tableTop + 8);
    doc.text("Qty", 300, tableTop + 8, { width: 50, align: "center" });
    doc.text("Unit Price", 360, tableTop + 8, { width: 80, align: "right" });
    doc.text("Amount", 460, tableTop + 8, { width: 80, align: "right" });

    const itemY = tableTop + 35;
    doc.font(fonts.regular).fillColor(textColor);
    const itemDescription = invoice.description || `HP Chiptuningfiles Credits`;
    doc.text(itemDescription, 60, itemY);
    const creditsNum = parseFloat(String(invoice.credits)) || 0;
    const creditsDisplay = Number.isInteger(creditsNum) ? creditsNum.toString() : creditsNum.toFixed(2);
    doc.text(creditsDisplay, 300, itemY, { width: 50, align: "center" });

    const subtotal = parseFloat(invoice.subtotalAmount) || 0;
    const vatAmount = parseFloat(invoice.vatAmount) || 0;
    const total = parseFloat(invoice.totalAmount) || 0;
    const pricePerCredit = creditsNum > 0 ? subtotal / creditsNum : 0;

    doc.text(`EUR ${pricePerCredit.toFixed(2)}`, 360, itemY, { width: 80, align: "right" });
    doc.text(`EUR ${subtotal.toFixed(2)}`, 460, itemY, { width: 80, align: "right" });

    doc.moveTo(50, itemY + 30).lineTo(545, itemY + 30).strokeColor("#e0e0e0").lineWidth(1).stroke();

    const summaryY = itemY + 50;
    doc.fontSize(10).font(fonts.regular);
    doc.text("Subtotal:", 360, summaryY, { width: 80, align: "right" });
    doc.text(`EUR ${subtotal.toFixed(2)}`, 460, summaryY, { width: 80, align: "right" });

    if (invoice.vatExempted) {
      doc.text("VAT:", 360, summaryY + 18, { width: 80, align: "right" });
      doc.fillColor("#666666").text("Exempted", 460, summaryY + 18, { width: 80, align: "right" });
    } else {
      doc.text(`VAT (${parseFloat(invoice.vatPercentage)}%):`, 360, summaryY + 18, { width: 80, align: "right" });
      doc.text(`EUR ${vatAmount.toFixed(2)}`, 460, summaryY + 18, { width: 80, align: "right" });
    }

    doc.moveTo(360, summaryY + 38).lineTo(545, summaryY + 38).strokeColor(primaryColor).lineWidth(2).stroke();

    doc.fontSize(12).font(fonts.bold).fillColor(textColor);
    doc.text("Total:", 360, summaryY + 48, { width: 80, align: "right" });
    doc.fillColor(primaryColor).text(`EUR ${total.toFixed(2)}`, 460, summaryY + 48, { width: 80, align: "right" });

    const footerY = 700;
    doc.moveTo(50, footerY).lineTo(545, footerY).strokeColor("#e0e0e0").lineWidth(1).stroke();

    doc.fontSize(9).fillColor(lightGray).font(fonts.regular);
    doc.text("Thank you for your business!", 50, footerY + 15, { align: "center", width: 495 });
    doc.text(`${COMPANY_DETAILS.name} | ${COMPANY_DETAILS.address}, ${COMPANY_DETAILS.city}`, 50, footerY + 30, { align: "center", width: 495 });
    doc.text(`VAT: ${COMPANY_DETAILS.vatNumber} | ${COMPANY_DETAILS.email}`, 50, footerY + 42, { align: "center", width: 495 });

    if (invoice.vatExempted) {
      doc.fontSize(8).fillColor("#999999");
      doc.text("VAT exempted according to applicable regulations.", 50, footerY + 60, { align: "center", width: 495 });
    }

    doc.end();
    } catch (err) {
      console.error(`[PDF] Error generating invoice PDF buffer for ${invoice.invoiceNumber}:`, err);
      reject(err);
    }
  });
}
