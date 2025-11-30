import { NextRequest, NextResponse } from 'next/server';
import PizZip from 'pizzip';
import Docxtemplater from 'docxtemplater';
import fs from 'fs';
import path from 'path';
import puppeteer from 'puppeteer';
import mammoth from 'mammoth';

export async function POST(req: NextRequest) {
  try {
    // Get data from the request body
    const body = await req.json();
    console.log('Received data for PDF:', JSON.stringify(body, null, 2));

    // Determine which template to use based on mode
    const mode = body.mode || 'pre-reading';
    const templateFile = mode === 'final' ? 'template-transparent.docx' : 'template.docx';

    // Remove mode from body so it doesn't interfere with template rendering
    const { mode: _, ...templateData } = body;

    // Load the docx file from the public directory
    const templatePath = path.resolve(process.cwd(), 'public', templateFile);

    if (!fs.existsSync(templatePath)) {
      return NextResponse.json({ error: `Template file not found: ${templateFile}` }, { status: 404 });
    }

    const content = fs.readFileSync(templatePath, 'binary');

    const zip = new PizZip(content);
    const doc = new Docxtemplater(zip, {
      paragraphLoop: true,
      linebreaks: true,
    });

    try {
      // Render the document
      doc.render(templateData);
    } catch (error: unknown) {
      console.error('Error rendering document:', error);

      // Check if it's a missing tag error
      const err = error as { properties?: { errors?: Array<{ properties?: { id?: string; explanation?: string } }> }; message?: string };

      if (err?.properties?.errors) {
        const missingTags = err.properties.errors.map((e) => {
          return `Missing tag: ${e.properties?.id || 'unknown'} at ${e.properties?.explanation || 'unknown location'}`;
        }).join(', ');
        return NextResponse.json({
          error: `Template error: ${missingTags}`,
          details: err.properties.errors
        }, { status: 400 });
      }

      const errorMessage = err?.message || 'Error rendering document';
      return NextResponse.json({ error: errorMessage }, { status: 500 });
    }

    const buf = doc.getZip().generate({
      type: 'nodebuffer',
      compression: 'DEFLATE',
    }) as Buffer;

    // Convert DOCX buffer to HTML using mammoth
    const result = await mammoth.convertToHtml({ buffer: buf });
    const html = result.value;

    // Convert HTML to PDF using puppeteer
    const browser = await puppeteer.launch({
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox']
    });

    const page = await browser.newPage();

    // Set HTML content with some basic styling
    await page.setContent(`
      <!DOCTYPE html>
      <html lang="en">
        <head>
          <meta charset="UTF-8">
          <style>
            body {
              font-family: Arial, sans-serif;
              padding: 40px;
              line-height: 1.6;
            }
            table {
              border-collapse: collapse;
              width: 100%;
              margin: 20px 0;
            }
            table, th, td {
              border: 1px solid black;
            }
            th, td {
              padding: 8px;
              text-align: left;
            }
          </style>
        </head>
        <body>
          ${html}
        </body>
      </html>
    `, { waitUntil: 'networkidle0' });

    // Generate PDF
    const pdfBuffer = await page.pdf({
      format: 'A4',
      printBackground: true,
      margin: {
        top: '20mm',
        right: '20mm',
        bottom: '20mm',
        left: '20mm'
      }
    });

    await browser.close();

    // Set headers to trigger download
    const headers = new Headers();
    headers.set('Content-Disposition', 'attachment; filename=output.pdf');
    headers.set('Content-Type', 'application/pdf');

    return new NextResponse(Buffer.from(pdfBuffer), { headers });

  } catch (error) {
    console.error('Error generating PDF:', error);
    return NextResponse.json({
      error: 'Error generating PDF',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}

