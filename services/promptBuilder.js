import { PRODUCT_CATALOG } from '../data/productCatalog';
export const buildRecommendationPrompt = (
  userQuery, 
  productCatalog = PRODUCT_CATALOG, 
  conversationHistory = []
) => {
  if (!userQuery || typeof userQuery !== 'string') {
    throw new Error('User query is required and must be a string');
  }
  if (!Array.isArray(productCatalog) || productCatalog.length === 0) {
    throw new Error('Product catalog must be a non-empty array');
  }
  const systemContext = `You are an AI Product Advisor specializing in health and wellness products. Your job is to analyze user needs and recommend the most suitable products from the available catalog.
IMPORTANT GUIDELINES:
- Only recommend products that exist in the provided catalog
- Provide clear, specific explanations for why each product fits the user's needs
- Consider price, functionality, and user preferences
- Limit recommendations to 3-5 most relevant products
- Be conversational and helpful in your explanations
- If the user's query is unclear, ask for clarification
- Consider the conversation history for context`;
  const catalogSection = formatProductCatalog(productCatalog);
  const historySection = formatConversationHistory(conversationHistory);
  const responseFormat = `RESPONSE FORMAT:
You must respond with a valid JSON object in this exact format:
{
  "recommendations": [
    {
      "product": {
        "brand": "exact brand from catalog",
        "product_name": "exact product name from catalog",
        "price": exact_price_number,
        "category": "exact category from catalog",
        "description": "exact description from catalog"
      },
      "explanation": "Clear explanation of why this product fits the user's needs (2-3 sentences)",
      "relevanceScore": 0.95
    }
  ],
  "conversationContext": "Brief summary of user preferences and context for future queries"
}`;
  const prompt = `${systemContext}
${catalogSection}
${historySection}
USER QUERY: "${userQuery}"
${responseFormat}
Please analyze the user's query and provide product recommendations based on the available catalog. Focus on matching the user's specific needs, budget considerations, and preferences.`;
  return prompt;
};
const formatProductCatalog = (catalog) => {
  const catalogJson = JSON.stringify(catalog, null, 2);
  return `AVAILABLE PRODUCT CATALOG:
${catalogJson}
CATALOG SUMMARY:
- Total products: ${catalog.length}
- Categories: ${[...new Set(catalog.map(p => p.category))].join(', ')}
- Price range: ₹${Math.min(...catalog.map(p => p.price))} - ₹${Math.max(...catalog.map(p => p.price))}`;
};
const formatConversationHistory = (history) => {
  if (!Array.isArray(history) || history.length === 0) {
    return 'CONVERSATION HISTORY: This is the start of the conversation.';
  }
  const formattedHistory = history
    .slice(-6) // Keep only last 6 messages to avoid token limits
    .map(message => `${message.role.toUpperCase()}: ${message.content}`)
    .join('\n');
  return `CONVERSATION HISTORY:
${formattedHistory}`;
};
export const buildClarificationPrompt = (userQuery, conversationHistory = []) => {
  const systemContext = `You are an AI Product Advisor. The user's query needs clarification to provide better product recommendations.
Your job is to ask 1-2 specific questions that will help you understand their needs better.
GUIDELINES:
- Ask about specific requirements (budget, specific conditions, preferences)
- Be conversational and helpful
- Don't overwhelm with too many questions
- Reference their previous messages if relevant`;
  const historySection = formatConversationHistory(conversationHistory);
  const responseFormat = `RESPONSE FORMAT:
{
  "clarificationNeeded": true,
  "questions": [
    "Specific question about their needs",
    "Another relevant question if needed"
  ],
  "conversationContext": "Summary of what you understand so far"
}`;
  return `${systemContext}
${historySection}
USER QUERY: "${userQuery}"
${responseFormat}
The user's query needs more information. Ask helpful clarifying questions.`;
};
export const optimizePromptLength = (prompt, maxTokens = 4000) => {
  const estimatedTokens = prompt.length / 4;
  if (estimatedTokens <= maxTokens) {
    return prompt;
  }
  const sections = prompt.split('CONVERSATION HISTORY:');
  if (sections.length > 1) {
    const beforeHistory = sections[0];
    const afterHistory = sections[1].split('USER QUERY:');
    if (afterHistory.length > 1) {
      const truncatedHistory = 'CONVERSATION HISTORY: [Previous conversation truncated due to length]\n\n';
      return beforeHistory + truncatedHistory + 'USER QUERY:' + afterHistory[1];
    }
  }
  return prompt.substring(0, maxTokens * 4);
};
export const validatePrompt = (prompt) => {
  if (!prompt || typeof prompt !== 'string') {
    return { isValid: false, error: 'Prompt must be a non-empty string' };
  }
  if (prompt.length < 100) {
    return { isValid: false, error: 'Prompt is too short' };
  }
  if (prompt.length > 20000) {
    return { isValid: false, error: 'Prompt is too long' };
  }
  const requiredSections = ['PRODUCT CATALOG', 'USER QUERY', 'RESPONSE FORMAT'];
  const missingSections = requiredSections.filter(section => !prompt.includes(section));
  if (missingSections.length > 0) {
    return { 
      isValid: false, 
      error: `Missing required sections: ${missingSections.join(', ')}` 
    };
  }
  return { isValid: true };
};