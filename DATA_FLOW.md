# Voice Input Data Flow

## Architecture Overview

```
User Speech
    ↓
[Browser MediaRecorder]
    ↓
Audio Blob (webm)
    ↓
[POST /api/transcribe]
    ↓
OpenAI Whisper API
    ↓
Transcribed Text
    ↓
[POST /api/extract-data]
    ↓
Google Gemini API
    ↓
Structured JSON Data
    ↓
[React Hook Form]
    ↓
Form Fields Updated
```

## Detailed Flow

### 1. User Interaction
- User clicks microphone button
- Browser requests microphone permission
- MediaRecorder starts capturing audio

### 2. Audio Recording
- Audio chunks are collected in memory
- When user clicks stop, chunks are combined into a Blob
- Format: audio/webm

### 3. Transcription API Call
**Request:**
```
POST /api/transcribe
Content-Type: multipart/form-data

FormData:
  - audio: Blob (webm file)
```

**Response:**
```json
{
  "text": "The oxygen level in working area pre-entry is 20.9 percent",
  "success": true
}
```

### 4. Data Extraction API Call
**Request:**
```
POST /api/extract-data
Content-Type: application/json

{
  "text": "The oxygen level in working area pre-entry is 20.9 percent"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "w_o2_pre": "20.9"
  },
  "originalText": "The oxygen level in working area pre-entry is 20.9 percent"
}
```

### 5. Form Update
- VoiceInput component receives extracted data
- Calls `onDataExtracted(data)` callback
- AtmosphereStatus component receives the data
- For each field in the data:
  - Checks if field name starts with `w_`, `ad1_`, or `ad2_`
  - Calls `form.setValue(fieldName, value)`
- React Hook Form updates the corresponding input fields

## Field Mapping Logic

The Gemini API is prompted to return field names in this format:

```
{area}_{measurement}_{time}
```

Where:
- **area**: `w`, `ad1`, `ad2`
- **measurement**: `t`, `o2`, `lel`, `co`, `h2s`, `others`
- **time**: `pre`, `1`, `2`, `3`

### Example Mappings

| User Says | Extracted Field | Value |
|-----------|----------------|-------|
| "Working area oxygen is 20.9" | `w_o2_pre` | "20.9" |
| "Adjoining area 1 first CO reading is 2 ppm" | `ad1_co_1` | "2" |
| "Second reading for working area LEL is 0.5 percent" | `w_lel_2` | "0.5" |
| "Pre-entry H2S in adjoining area 2 is nil" | `ad2_h2s_pre` | "0" |

## Error Handling

### Microphone Access Denied
- Alert shown to user
- Recording doesn't start

### Transcription Failed
- Alert shown: "Failed to transcribe audio"
- Entry not added to list

### Extraction Failed
- Silently fails (doesn't block transcription display)
- Form fields not updated
- Error logged to console

### Invalid Field Names
- AtmosphereStatus filters out non-atmospheric fields
- Only updates fields starting with `w_`, `ad1_`, `ad2_`

## State Management

### VoiceInput Component State
- `recording`: boolean - Is currently recording
- `processing`: boolean - Is processing (transcription + extraction)
- `finalEntries`: array - List of transcribed entries with timestamps

### Form State (React Hook Form)
- Managed by `useForm` hook in page.tsx
- Passed down to AtmosphereStatus component
- Updated via `form.setValue(fieldName, value)`

## API Keys Required

1. **OPENAI_API_KEY** - For Whisper transcription
2. **GEMINI_API_KEY** - For data extraction

Both must be set in `.env.local` file.

## Performance Considerations

- Audio recording: Minimal overhead, uses native browser API
- Transcription: ~2-5 seconds depending on audio length
- Extraction: ~1-3 seconds depending on text length
- Total processing time: ~3-8 seconds per recording

## Future Enhancements

1. **Batch Processing**: Extract multiple readings from one voice input
2. **Confidence Scores**: Show AI confidence for extracted values
3. **Voice Commands**: "Clear all readings", "Repeat last entry"
4. **Offline Mode**: Use browser Speech Recognition as fallback
5. **Multi-language**: Support for other languages besides English
6. **Custom Prompts**: Allow users to customize Gemini prompt for better extraction

