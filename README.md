# Snap AI 👻

A food analysis web application that uses AI to analyze food images and provide nutritional breakdowns with clean menu recommendations.

## Features

- **Image Analysis**: Upload or capture food photos for instant nutritional analysis
- **Nutritional Breakdown**: Get detailed information on calories, protein, carbs, and fat
- **Ingredient Detection**: Identify raw materials and ingredients in your meal
- **Clean Menu Recommendations**: Receive 2 diverse, creative healthy alternative menus
- **Bilingual Support**: Available in English and Thai
- **Daily Inspiration**: Random clean food recipes refreshed daily

## Tech Stack

- **Framework**: Next.js 16.2.11 (App Router)
- **Styling**: Tailwind CSS
- **Icons**: Lucide React
- **AI**: Google Gemini 3.5 Flash Lite API
- **Language**: JavaScript

## Getting Started

### Prerequisites

- Node.js 18+ installed
- A Google Gemini API key (get one at [Google AI Studio](https://makersuite.google.com/))

### Installation

1. Clone the repository
2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
Create a `.env.local` file in the root directory:
```
GEMINI_API_KEY=your_api_key_here
```

4. Run the development server:
```bash
npm run dev
```

5. Open [http://localhost:3000](http://localhost:3000) in your browser

## Project Structure

```
src/
├── app/
│   ├── api/
│   │   └── menus/
│   │       └── route.js       # API endpoint for image analysis & menu generation
│   ├── layout.js              # Root layout with metadata
│   ├── page.js                # Main application component
│   └── globals.css            # Global styles
└── public/                    # Static assets
```

## API Endpoints

### POST /api/menus

Handles both image analysis and random menu generation based on the request body:

**For Image Analysis:**
```json
{
  "imageBase64": "base64_encoded_image",
  "mimeType": "image/jpeg",
  "lang": "en"
}
```

**For Random Menu Generation:**
```json
{
  "lang": "en"
}
```

## Usage

1. **Analyze Food**: Click "Take Photo" or "Upload Image" to analyze your meal
2. **View Results**: See nutritional breakdown and ingredient list
3. **Get Recommendations**: Browse 2 clean menu alternatives with full recipes
4. **Daily Inspiration**: View random clean food recipes on the home page
5. **Switch Language**: Toggle between English and Thai using the language button

## Deployment

The easiest way to deploy is using [Vercel](https://vercel.com/new):

1. Push your code to GitHub
2. Import your repository on Vercel
3. Add your `GEMINI_API_KEY` as an environment variable
4. Deploy

## License

This project is open source and available under the MIT License.
