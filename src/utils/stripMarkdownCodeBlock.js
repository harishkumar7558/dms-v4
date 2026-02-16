// export function stripMarkdownCodeBlock(raw) {
//   const cleaned = raw.replace(/```json|```/g, "").trim();
//   try {
//     return JSON.parse(cleaned);
//   } catch (error) {
//     console.error("Failed to parse JSON:", error);
//     return null;
//   }
// }

export function stripMarkdownCodeBlock(raw) {
  if (!raw) return null;
  
  try {
    // Remove markdown code blocks and clean control characters
    const cleaned = raw
      .replace(/```json|```/g, "")
      .replace(/[\x00-\x1F\x7F]/g, '') // Remove control characters
      .trim();
    
    return JSON.parse(cleaned);
  } catch (error) {
    console.error("Failed to parse JSON:", error);
    
    // Try to extract JSON from malformed response using regex
    try {
      const jsonMatch = raw.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const extracted = jsonMatch[0]
          .replace(/[\x00-\x1F\x7F]/g, '')
          .trim();
        return JSON.parse(extracted);
      }
    } catch (fallbackError) {
      console.error("Fallback parsing also failed:", fallbackError);
    }
    
    return null;
  }
}