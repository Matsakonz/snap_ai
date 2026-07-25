// src/app/api/menus/route.js
import { NextResponse } from 'next/server';

export async function POST(request) {
  try {
    const body = await request.json();
    const { lang, imageBase64, mimeType } = body;

    // Use API Key from Server Environment (secure)
    const apiKey = process.env.GEMINI_API_KEY; 

    if (!apiKey) {
        return NextResponse.json({ error: 'API Key is missing on server' }, { status: 500 });
    }

    const promptLanguage = lang === 'th' ? "Thai language (ภาษาไทย)" : "English language";

    // If image data is provided, analyze the image
    if (imageBase64 && mimeType) {
      const prompt = `Analyze this food image and reply ONLY in ${promptLanguage}. Provide:
        1. The specific name of the dish.
        2. Estimated total calories based on STANDARD nutritional databases for a standard portion. Be precise and consistent.
        3. Estimated macronutrients (protein, carbs, fat) with units.
        4. A list of raw materials / ingredients used to make it, along with estimated quantities.
        5. IMPORTANT: Recommend 2 COMPLETELY DIFFERENT, DIVERSE, and RANDOM "Clean Food" alternative menus. Do NOT just repeat the same type of food. Be creative! For each clean menu, provide:
           - A brief description.
           - Estimated calories.
           - A list of raw materials/ingredients (and amounts) needed to make this clean menu.
      `;

      const payload = {
        contents: [
          {
            role: "user",
            parts: [
              { text: prompt },
              {
                inlineData: {
                  mimeType: mimeType,
                  data: imageBase64
                }
              }
            ]
          }
        ],
        generationConfig: {
          temperature: 0.1, 
          responseMimeType: "application/json",
          responseSchema: {
            type: "OBJECT",
            properties: {
              dishName: { type: "STRING" },
              calories: { type: "NUMBER" },
              protein: { type: "STRING" },
              carbs: { type: "STRING" },
              fat: { type: "STRING" },
              rawMaterials: {
                type: "ARRAY",
                items: {
                  type: "OBJECT",
                  properties: {
                    ingredient: { type: "STRING" },
                    amount: { type: "STRING" }
                  },
                  required: ["ingredient", "amount"]
                }
              },
              cleanMenus: {
                type: "ARRAY",
                items: {
                  type: "OBJECT",
                  properties: {
                    name: { type: "STRING" },
                    description: { type: "STRING" },
                    calories: { type: "NUMBER" },
                    materials: {
                      type: "ARRAY",
                      items: {
                        type: "OBJECT",
                        properties: {
                          ingredient: { type: "STRING" },
                          amount: { type: "STRING" }
                        },
                        required: ["ingredient", "amount"]
                      }
                    }
                  },
                  required: ["name", "description", "calories", "materials"]
                }
              }
            },
            required: ["dishName", "calories", "protein", "carbs", "fat", "rawMaterials", "cleanMenus"]
          }
        }
      };

      const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${apiKey}`;
      
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
          const errorBody = await response.json();
          console.error("DEBUG: Gemini API Full Error Response:", JSON.stringify(errorBody, null, 2));
          throw new Error(`Gemini API Error! status: ${response.status}`);
      }

      const data = await response.json();
      const responseText = data.candidates?.[0]?.content?.parts?.[0]?.text;
      
      if (responseText) {
        return NextResponse.json(JSON.parse(responseText));
      } else {
        throw new Error("Invalid response format from AI");
      }
    } 
    // Otherwise, generate random clean menus
    else {
      const prompt = `Act as an expert nutritionist and chef. Generate 2 COMPLETELY RANDOM, creative, and delicious "Clean Food" / Healthy recipes.
      Do NOT use the same recipes. Be diverse (e.g., one salad, one hot dish, or different cuisines).
      Reply ONLY in ${promptLanguage} as a JSON array containing 2 objects.

      For each object, provide:
      - "name": Recipe name
      - "cal": Estimated calories (number)
      - "desc": Brief description (why it's healthy)
      - "macros": Object with "protein", "carbs", "fat" (strings with units, e.g. "20g")
      - "ingredients": Array of string (main ingredients)
      - "imageKeyword": 1 or 2 ENGLISH words describing the main dish to use for image search (e.g., "salmon", "salad", "tofu_stir_fry"). MUST BE ENGLISH.
      - "fallbackColor": A tailwind background color string (e.g. "bg-orange-200", "bg-green-200", "bg-red-200", "bg-blue-200")
      
      IMPORTANT: Return the array directly. DO NOT wrap it in a parent object.`;

      const payload = {
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.2, 
          responseMimeType: "application/json",
          responseSchema: {
            type: "ARRAY",
            items: {
              type: "OBJECT",
              properties: {
                name: { type: "STRING" },
                cal: { type: "NUMBER" },
                desc: { type: "STRING" },
                macros: {
                  type: "OBJECT",
                  properties: {
                    protein: { type: "STRING" },
                    carbs: { type: "STRING" },
                    fat: { type: "STRING" }
                  }
                },
                ingredients: {
                  type: "ARRAY",
                  items: { type: "STRING" }
                },
                imageKeyword: { type: "STRING" },
                fallbackColor: { type: "STRING" }
              },
              required: ["name", "cal", "desc", "macros", "ingredients", "imageKeyword", "fallbackColor"]
            }
          }
        }
      };

      const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${apiKey}`;
      
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
          const errorBody = await response.json();
          console.error("DEBUG: Gemini API Full Error Response:", JSON.stringify(errorBody, null, 2));
          throw new Error(`Gemini API Error! status: ${response.status}`);
      }

      const data = await response.json();
      const responseText = data.candidates?.[0]?.content?.parts?.[0]?.text;
      
      if (responseText) {
        return NextResponse.json(JSON.parse(responseText));
      } else {
        throw new Error("Invalid response format from AI");
      }
    }

  } catch (error) {
    console.error('Error:', error);
    return NextResponse.json({ error: 'Failed to process request' }, { status: 500 });
  }
}