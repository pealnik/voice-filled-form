# Testing the Voice Input Feature

## Prerequisites

1. Make sure you have added both API keys to `.env.local`:
   ```
   OPENAI_API_KEY=your_openai_api_key
   GEMINI_API_KEY=your_gemini_api_key
   ```

2. Start the development server:
   ```bash
   npm run dev
   ```

3. Open http://localhost:3000 in your browser

## Test Scenarios

### Test 1: Simple Oxygen Reading

**Say:** "The oxygen level in working area pre-entry is 20.9 percent"

**Expected Result:**
- Field `w_o2_pre` should be filled with "20.9"

### Test 2: Multiple Readings

**Say:** "Working area pre-entry readings: oxygen is 20.9 percent, carbon monoxide is 2 ppm, LEL is zero percent, hydrogen sulfide is nil"

**Expected Result:**
- `w_o2_pre` = "20.9"
- `w_co_pre` = "2"
- `w_lel_pre` = "0"
- `w_h2s_pre` = "0"

### Test 3: With Time

**Say:** "At 10:30 AM, the working area oxygen reading is 20.8 percent"

**Expected Result:**
- `w_o2_pre` (or appropriate time slot) = "20.8"
- `w_t_pre` = "10:30:00"

### Test 4: Adjoining Area

**Say:** "Adjoining area 1 first reading: oxygen 20.8 percent, CO is 1 ppm"

**Expected Result:**
- `ad1_o2_1` = "20.8"
- `ad1_co_1` = "1"

### Test 5: Natural Language

**Say:** "In the working area, I checked the atmosphere before entry. The oxygen was at twenty point nine percent, which is good. Carbon monoxide read two parts per million."

**Expected Result:**
- `w_o2_pre` = "20.9"
- `w_co_pre` = "2"

## Troubleshooting

### No fields are being populated

1. Check browser console for errors
2. Verify both API keys are correct in `.env.local`
3. Restart the development server after adding API keys
4. Check that you're speaking clearly and mentioning the area (working area, adjoining area)

### Transcription works but extraction fails

1. Check the browser console for the transcribed text
2. Verify the Gemini API key is correct
3. Check the Network tab for the `/api/extract-data` response
4. The AI might need more context - try being more specific about which area and which reading

### Wrong fields are being populated

1. Be more specific about:
   - Which area (working area, adjoining area 1, or adjoining area 2)
   - Which reading time (pre-entry, first reading, second reading, third reading)
   - Which measurement (oxygen, carbon monoxide, LEL, hydrogen sulfide)

## Tips for Better Recognition

1. **Be specific about the area:**
   - Say "working area" or "main area"
   - Say "adjoining area one" or "adjoining area 1"
   - Say "adjoining area two" or "adjoining area 2"

2. **Be clear about the reading time:**
   - Say "pre-entry" or "before entry"
   - Say "first reading" or "reading number one"
   - Say "second reading" or "reading number two"
   - Say "third reading" or "reading number three"

3. **Use clear measurement terms:**
   - "oxygen level is X percent" or "O2 is X percent"
   - "carbon monoxide is X ppm" or "CO is X ppm"
   - "LEL is X percent"
   - "hydrogen sulfide is X ppm" or "H2S is X ppm"

4. **Speak in a structured way:**
   Good: "Working area pre-entry readings: oxygen 20.9 percent, carbon monoxide 2 ppm"
   Better than: "So, uh, I checked the working area and the oxygen was like 20.9"

## Browser Compatibility

- **Chrome/Edge**: ✅ Full support
- **Firefox**: ✅ Full support
- **Safari**: ✅ Full support (iOS 14.3+)
- **Requires HTTPS or localhost** for microphone access

