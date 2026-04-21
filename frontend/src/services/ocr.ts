import OpenAI from "openai";

const openai = new OpenAI({
  apiKey: import.meta.env.VITE_OPENAI_API_KEY,
  dangerouslyAllowBrowser: true, // Only for demo - use backend in production
});

export interface ReceiptData {
  amount: number;
  merchant: string;
  date: string;
  category: string;
  description: string;
}

export async function extractReceiptData(imageBase64: string): Promise<ReceiptData> {
  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "user",
          content: [
            {
              type: "text",
              text: `Extract the following information from this receipt image and return ONLY a JSON object with these exact fields:
{
  "amount": number (total amount),
  "merchant": string (store/restaurant name),
  "date": string (YYYY-MM-DD format),
  "category": string (one of: "Food & Dining", "Transportation", "Shopping", "Entertainment", "Health & Medical", "Housing", "Education", "Travel", "Utilities", "Other"),
  "description": string (brief description of purchase)
}

If you can't find a field, use reasonable defaults. For category, choose the most appropriate one based on the merchant/items.`,
            },
            {
              type: "image_url",
              image_url: {
                url: `data:image/jpeg;base64,${imageBase64}`,
              },
            },
          ],
        },
      ],
      max_tokens: 500,
    });

    const content = response.choices[0]?.message?.content;
    if (!content) throw new Error("No response from OpenAI");

    // Extract JSON from response (handle markdown code blocks)
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error("No JSON found in response");

    const data = JSON.parse(jsonMatch[0]) as ReceiptData;
    
    // Validate and sanitize
    return {
      amount: Number(data.amount) || 0,
      merchant: data.merchant || "Unknown",
      date: data.date || new Date().toISOString().split("T")[0],
      category: data.category || "Other",
      description: data.description || "",
    };
  } catch (error) {
    console.error("OCR Error:", error);
    throw new Error("Failed to extract receipt data. Please try again.");
  }
}
