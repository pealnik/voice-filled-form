This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Features

- **Voice Input with Whisper AI**: Record your voice and automatically transcribe it using OpenAI's Whisper API
- **Smart Data Extraction**: Uses Google Gemini AI to automatically extract atmospheric readings from your speech and populate form fields
- **Document Generation**: Generate both DOCX and PDF files from form data
- **Atmosphere Status Table**: Track atmosphere measurements for confined space entry permits

### How Voice Input Works

1. Click the microphone button and speak your atmospheric readings naturally
2. The audio is transcribed using OpenAI's Whisper
3. Gemini AI extracts structured data (O2 levels, CO, LEL, H2S, time, area)
4. Form fields are automatically populated with the extracted values

Example: Say "The oxygen level in working area pre-entry is 20.9 percent" and it will automatically fill the corresponding field!

## Setup

1. Clone the repository and install dependencies:

```bash
npm install
```

2. Create a `.env.local` file in the root directory and add your API keys:

```bash
OPENAI_API_KEY=your_openai_api_key_here
GEMINI_API_KEY=your_gemini_api_key_here
```

Get your API keys from:
- OpenAI: [https://platform.openai.com/api-keys](https://platform.openai.com/api-keys)
- Gemini: [https://makersuite.google.com/app/apikey](https://makersuite.google.com/app/apikey)

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
