
import { NextRequest, NextResponse } from 'next/server';
import PizZip from 'pizzip';
import Docxtemplater from 'docxtemplater';
import fs from 'fs';
import path from 'path';

export async function POST(req: NextRequest) {
  try {
    // Get data from the request body
    const body = await req.json();
    console.log('Received data:', JSON.stringify(body, null, 2));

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

    // Set headers to trigger download
    const headers = new Headers();
    headers.set('Content-Disposition', 'attachment; filename=output.docx');
    headers.set('Content-Type', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document');

    return new NextResponse(new Uint8Array(buf), { headers });

  } catch (error) {
    console.error('Error generating document:', error);
    return NextResponse.json({ error: 'Error generating document' }, { status: 500 });
  }
}
