import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

export async function POST(req: NextRequest) {
  try {
    const { text } = await req.json();

    if (!text) {
      return NextResponse.json({ error: 'No text provided' }, { status: 400 });
    }

    const model = genAI.getGenerativeModel({ model: 'gemini-flash-lite-latest' });

    const prompt = `Extract atmospheric readings from text and return JSON.

AREAS:
- "w" = working area
- "ad1" = adjoining area 1  
- "ad2" = adjoining area 2

TIME PERIODS - IMPORTANT VARIATIONS:
- "pre" = pre-entry, before entry, "free entry", "tree entry"
- "1" = first reading, 1st reading, "past reading"
- "2" = second reading, 2nd reading
- "3" = third reading, 3rd reading

MEASUREMENTS:
- "t" = time (convert to HH:MM:SS, e.g. "10:54:35 PM" → "22:54:35")
- "o2" = oxygen
- "lel" = LEL (also "LAL" is mistranscribed LEL)
- "co" = carbon monoxide
- "h2s" = H2S, hydrogen sulfide
- "others" = any other gas (helium, nitrogen, NaCl, etc.)

FIELD FORMAT: {area}_{measurement}_{time}

IMPORTANT RULES:
- Treat "free entry" as "pre" (pre-entry)
- Treat "past reading" as "1" (first reading)
- Put non-standard gases in "others" field
- Multiple readings without explicit time belong to same time period

Text: "${text}"

Return ONLY valid JSON:
{
  "w_o2_pre": "20.9",
  "w_co_1": "2",
  "w_others_pre": "Helium 6.7"
}

JSON:`;

    const result = await model.generateContent(prompt);
    const response = result.response;
    const responseText = response.text();

    // Extract JSON from the response (in case the model includes extra text)
    let extractedData: Record<string, string> = {};

    try {
      // Try to find JSON in the response - match opening brace to closing brace
      const jsonStart = responseText.indexOf('{');
      const jsonEnd = responseText.lastIndexOf('}');

      if (jsonStart !== -1 && jsonEnd !== -1 && jsonEnd > jsonStart) {
        const jsonStr = responseText.substring(jsonStart, jsonEnd + 1);
        extractedData = JSON.parse(jsonStr);
      } else {
        extractedData = JSON.parse(responseText);
      }
    } catch (parseError) {
      console.error('Error parsing Gemini response:', parseError);
      console.log('Gemini response:', responseText);
      return NextResponse.json({
        error: 'Failed to parse AI response',
        rawResponse: responseText
      }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      data: extractedData,
      originalText: text
    });

  } catch (error) {
    console.error('Error extracting data:', error);
    return NextResponse.json({
      error: 'Error extracting data',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}

