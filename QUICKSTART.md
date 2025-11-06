# Quick Start Guide

## 🚀 Get Started in 3 Steps

### Step 1: Install Dependencies
```bash
npm install
```

### Step 2: Add API Keys

Create a `.env.local` file in the project root:

```bash
# OpenAI API Key for Whisper transcription
OPENAI_API_KEY=sk-...your-key-here

# Google Gemini API Key for data extraction  
GEMINI_API_KEY=AI...your-key-here
```

**Get your API keys:**
- OpenAI: https://platform.openai.com/api-keys
- Gemini: https://makersuite.google.com/app/apikey

### Step 3: Run the App
```bash
npm run dev
```

Open http://localhost:3000

## 🎤 Using Voice Input

1. **Click the green microphone button** in the Atmosphere Status section
2. **Speak your readings**, for example:
   - "The oxygen level in working area pre-entry is 20.9 percent"
   - "Carbon monoxide is 2 ppm"
   - "First reading for adjoining area 1, oxygen is 20.8 percent"
3. **Click the red microphone button** to stop recording
4. **Wait a few seconds** for processing
5. **Watch the form fields auto-fill** with your readings!

## 📝 What to Say

Be specific about:
- **Area**: "working area", "adjoining area 1", "adjoining area 2"
- **Time**: "pre-entry", "first reading", "second reading", "third reading"
- **Measurement**: "oxygen", "carbon monoxide", "LEL", "hydrogen sulfide"
- **Value**: Include the number and unit (percent, ppm)

### ✅ Good Examples

```
"Working area pre-entry readings: oxygen 20.9 percent, carbon monoxide 2 ppm, LEL zero percent"

"Adjoining area 1 first reading: oxygen level is 20.8 percent"

"Second reading for working area: CO is 3 ppm, H2S is nil"

"At 10:30 AM, working area oxygen is 20.9 percent"
```

### ❌ Avoid

```
"It's like 20.9" (which measurement? which area?)
"The level is good" (not specific)
"I checked and it's fine" (no values)
```

## 🔧 Troubleshooting

### Microphone not working?
- Check browser permissions (click the icon in the address bar)
- Must use HTTPS or localhost
- Try refreshing the page

### Fields not auto-filling?
- Check browser console for errors
- Verify API keys in `.env.local`
- Restart server after adding API keys
- Be more specific in your speech

### Processing takes too long?
- Normal processing: 3-8 seconds
- Check your internet connection
- Large audio files take longer

## 📚 More Documentation

- [VOICE_TRANSCRIPTION.md](./VOICE_TRANSCRIPTION.md) - Technical implementation details
- [DATA_FLOW.md](./DATA_FLOW.md) - Architecture and data flow
- [TESTING.md](./TESTING.md) - Test scenarios and troubleshooting

## 🎯 What's Next?

The voice input feature is now fully functional! Here's what you can do:

1. **Test it out** - Try the voice input with different readings
2. **Generate documents** - Fill the form and click "Generate Document"
3. **Customize the AI prompt** - Edit `/api/extract-data/route.ts` to improve extraction
4. **Add more features** - Batch processing, confidence scores, etc.

Enjoy! 🎉

