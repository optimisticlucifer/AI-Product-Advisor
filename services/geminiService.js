import { API_CONFIG } from '../constants/config';
import { buildRecommendationPrompt, optimizePromptLength, validatePrompt } from './promptBuilder';
import { isValidRecommendation } from '../utils/helpers';
import { GEMINI_API_KEY, getEnvironmentInfo } from '../constants/env';
export const generateRecommendations = async (
  userQuery,
  productCatalog,
  conversationHistory = []
) => {
  try {
    if (!userQuery || typeof userQuery !== 'string') {
      throw new Error('User query is required');
    }
    if (!GEMINI_API_KEY || GEMINI_API_KEY === 'YOUR_GEMINI_API_KEY_HERE') {
      throw new Error('Gemini API key is not configured. Please set EXPO_PUBLIC_GEMINI_API_KEY in your environment.');
    }
    const prompt = buildRecommendationPrompt(userQuery, productCatalog, conversationHistory);
    const optimizedPrompt = optimizePromptLength(prompt);
    const validation = validatePrompt(optimizedPrompt);
    if (!validation.isValid) {
      throw new Error(`Invalid prompt: ${validation.error}`);
    }
    const response = await makeGeminiRequest(optimizedPrompt);
    const recommendations = parseGeminiResponse(response);
    return {
      success: true,
      recommendations: recommendations.recommendations || [],
      conversationContext: recommendations.conversationContext || '',
      rawResponse: response
    };
  } catch (error) {
    console.error('Error generating recommendations:', error);
    return {
      success: false,
      error: error.message || 'Failed to generate recommendations',
      recommendations: [],
      conversationContext: ''
    };
  }
};
const makeGeminiRequest = async (prompt, retryCount = 0) => {
  const requestBody = {
    contents: [
      {
        parts: [
          {
            text: prompt
          }
        ]
      }
    ],
    generationConfig: {
      temperature: 0.7,
      topK: 40,
      topP: 0.95,
      maxOutputTokens: 2048,
    },
    safetySettings: [
      {
        category: "HARM_CATEGORY_HARASSMENT",
        threshold: "BLOCK_MEDIUM_AND_ABOVE"
      },
      {
        category: "HARM_CATEGORY_HATE_SPEECH",
        threshold: "BLOCK_MEDIUM_AND_ABOVE"
      },
      {
        category: "HARM_CATEGORY_SEXUALLY_EXPLICIT",
        threshold: "BLOCK_MEDIUM_AND_ABOVE"
      },
      {
        category: "HARM_CATEGORY_DANGEROUS_CONTENT",
        threshold: "BLOCK_MEDIUM_AND_ABOVE"
      }
    ]
  };
  const requestOptions = {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-goog-api-key': GEMINI_API_KEY,
    },
    body: JSON.stringify(requestBody),
  };
  try {
    const timeoutPromise = new Promise((_, reject) => {
      setTimeout(() => reject(new Error('Request timeout')), API_CONFIG.REQUEST_TIMEOUT);
    });
    const fetchPromise = fetch(API_CONFIG.GEMINI_API_URL, requestOptions);
    const response = await Promise.race([fetchPromise, timeoutPromise]);
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      if (response.status === 401) {
        throw new Error('Invalid API key. Please check your Gemini API configuration.');
      } else if (response.status === 429) {
        throw new Error('Rate limit exceeded. Please wait a moment before trying again.');
      } else if (response.status >= 500) {
        throw new Error('Gemini service is temporarily unavailable. Please try again later.');
      } else {
        throw new Error(errorData.error?.message || `API request failed with status ${response.status}`);
      }
    }
    const data = await response.json();
    return data;
  } catch (error) {
    if (retryCount < API_CONFIG.MAX_RETRIES && shouldRetry(error)) {
      const delay = API_CONFIG.RETRY_DELAY * Math.pow(2, retryCount);
      console.log(`Retrying request in ${delay}ms (attempt ${retryCount + 1}/${API_CONFIG.MAX_RETRIES})`);
      await new Promise(resolve => setTimeout(resolve, delay));
      return makeGeminiRequest(prompt, retryCount + 1);
    }
    throw error;
  }
};
const shouldRetry = (error) => {
  const retryableErrors = [
    'timeout',
    'network',
    'ECONNRESET',
    'ENOTFOUND',
    'service unavailable',
    'temporarily unavailable'
  ];
  const errorMessage = error.message.toLowerCase();
  return retryableErrors.some(retryableError => errorMessage.includes(retryableError));
};
const parseGeminiResponse = (response) => {
  try {
    if (!response.candidates || !Array.isArray(response.candidates) || response.candidates.length === 0) {
      throw new Error('No response candidates found');
    }
    const candidate = response.candidates[0];
    if (!candidate.content || !candidate.content.parts || !Array.isArray(candidate.content.parts)) {
      throw new Error('Invalid response structure');
    }
    const textContent = candidate.content.parts[0]?.text;
    if (!textContent) {
      throw new Error('No text content in response');
    }
    let parsedResponse;
    try {
      const cleanedText = textContent.replace(/```json\n?|\n?```/g, '').trim();
      parsedResponse = JSON.parse(cleanedText);
    } catch (parseError) {
      console.error('JSON parsing error:', parseError);
      console.error('Response text:', textContent);
      throw new Error('Failed to parse AI response as JSON');
    }
    if (!parsedResponse.recommendations || !Array.isArray(parsedResponse.recommendations)) {
      throw new Error('Invalid response format: missing or invalid recommendations array');
    }
    const validRecommendations = parsedResponse.recommendations.filter(rec => {
      const isValid = isValidRecommendation(rec);
      if (!isValid) {
        console.warn('Invalid recommendation filtered out:', rec);
      }
      return isValid;
    });
    if (validRecommendations.length === 0) {
      throw new Error('No valid recommendations found in response');
    }
    return {
      recommendations: validRecommendations,
      conversationContext: parsedResponse.conversationContext || '',
      originalResponse: parsedResponse
    };
  } catch (error) {
    console.error('Error parsing Gemini response:', error);
    throw new Error(`Failed to parse AI response: ${error.message}`);
  }
};
export const testGeminiConnection = async () => {
  try {
    const testQuery = "Hello, can you help me find products?";
    const testCatalog = [
      {
        brand: "Test Brand",
        product_name: "Test Product",
        price: 100,
        category: "Test Category",
        description: "Test description"
      }
    ];
    const result = await generateRecommendations(testQuery, testCatalog, []);
    return {
      success: result.success,
      message: result.success ? 'Gemini API connection successful' : result.error,
      details: result
    };
  } catch (error) {
    return {
      success: false,
      message: `Gemini API connection failed: ${error.message}`,
      error: error.message
    };
  }
};
export const getApiStatus = () => {
  const envInfo = getEnvironmentInfo();
  return {
    hasApiKey: envInfo.hasApiKey,
    apiUrl: API_CONFIG.GEMINI_API_URL,
    timeout: API_CONFIG.REQUEST_TIMEOUT,
    maxRetries: API_CONFIG.MAX_RETRIES,
    retryDelay: API_CONFIG.RETRY_DELAY,
    environmentInfo: envInfo
  };
};