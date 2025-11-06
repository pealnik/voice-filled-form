# Voice Input Implementation

## Overview

The voice input feature uses OpenAI's Whisper API to transcribe speech to text, and Google's Gemini API to extract structured atmospheric data from the transcription. Users can click a microphone button to start recording, speak their atmospheric readings, and the system automatically populates the form fields.

## Implementation Details

### Frontend (`src/app/voice-input.tsx`)

- Uses MediaRecorder API to capture audio from the user's microphone
- Records audio in webm format
- When user stops recording, sends the audio blob to `/api/transcribe`
- After transcription, sends the text to `/api/extract-data` 
- Receives structured data and calls `onDataExtracted` callback
- Displays transcribed text with timestamps
- Shows processing state while waiting for transcription and extraction

### Backend API Routes

#### Transcription (`src/app/api/transcribe/route.ts`)
- Receives audio file via FormData
- Uses OpenAI's Whisper API (`whisper-1` model) for transcription
- Returns the transcribed text to the frontend

#### Data Extraction (`src/app/api/extract-data/route.ts`)
- Receives transcribed text
- Uses Google Gemini API (`gemini-pro` model) to parse atmospheric readings
- Extracts structured data in field name format (e.g., `w_o2_pre`, `ad1_co_1`)
- Returns JSON object with field names as keys and measurements as values

### Form Integration (`src/components/atmosphere-status.tsx`)

- Receives extracted data via `onDataExtracted` callback
- Automatically updates form fields using `form.setValue()`
- Only updates atmospheric fields (prefixed with `w_`, `ad1_`, `ad2_`)

## Field Name Format

Fields are named as: `{area}_{measurement}_{time}`

**Areas:**
- `w` - Working Area
- `ad1` - Adjoining Area 1
- `ad2` - Adjoining Area 2

**Measurements:**
- `t` - Time of check (HH:MM:SS format)
- `o2` - Oxygen percentage
- `lel` - Lower Explosive Limit percentage
- `co` - Carbon monoxide (ppm)
- `h2s` - Hydrogen sulfide (ppm)
- `others` - Other readings

**Time Periods:**
- `pre` - Pre-entry reading
- `1` - First reading
- `2` - Second reading
- `3` - Third reading

**Examples:**
- `w_o2_pre` - Working Area, Oxygen, Pre-entry
- `ad1_co_1` - Adjoining Area 1, Carbon Monoxide, First reading
- `ad2_h2s_2` - Adjoining Area 2, Hydrogen Sulfide, Second reading

## Setup

1. Install required packages (already done):
   ```bash
   npm install openai @google/generative-ai
   ```

2. Add your API keys to `.env.local`:
   ```bash
   OPENAI_API_KEY=your_openai_api_key_here
   GEMINI_API_KEY=your_gemini_api_key_here
   ```

3. Get your API keys from:
   - OpenAI: https://platform.openai.com/api-keys
   - Gemini: https://makersuite.google.com/app/apikey

## Usage

The VoiceInput component is integrated into the AtmosphereStatus component. Users can:

1. Click the microphone button to start recording
2. Speak atmospheric readings naturally, for example:
   - "Oxygen level is 20.9 percent in working area pre-entry"
   - "Carbon monoxide is 2 ppm in working area"
   - "First reading for adjoining area 1 oxygen is 20.8"
3. Click the microphone button again to stop recording
4. Wait for processing (transcription + data extraction)
5. View the transcribed text in the list
6. Form fields are automatically populated with extracted values

## Example Voice Input

"The pre-entry oxygen reading in the working area is 20.9 percent. Carbon monoxide is at 2 ppm. LEL is zero percent. Hydrogen sulfide is nil. The time is 10:30 AM."

This would extract and populate:
```json
{
  "w_o2_pre": "20.9",
  "w_co_pre": "2",
  "w_lel_pre": "0",
  "w_h2s_pre": "0",
  "w_t_pre": "10:30:00"
}
```

## Browser Compatibility

- Requires HTTPS or localhost (for microphone access)
- Supported in modern browsers (Chrome, Edge, Firefox, Safari)
- Requires microphone permissions

## Error Handling

- Shows alert if microphone access is denied
- Shows alert if transcription fails
- Disables UI during processing
- Handles network errors gracefully

