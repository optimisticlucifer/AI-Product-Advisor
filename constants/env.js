import { EXPO_PUBLIC_GEMINI_API_KEY } from 'react-native-dotenv'
let GEMINI_API_KEY;
try {
  GEMINI_API_KEY = EXPO_PUBLIC_GEMINI_API_KEY;
} catch (error) {
  GEMINI_API_KEY = process.env.EXPO_PUBLIC_GEMINI_API_KEY;
}
if (!GEMINI_API_KEY && __DEV__) {
  try {
    console.warn('Using hardcoded API key for development. Please configure environment variables properly.');
  } catch (error) {
    console.error('Could not load API key:', error);
  }
}
export { GEMINI_API_KEY };
export const getEnvironmentInfo = () => {
  return {
    hasApiKey: !!GEMINI_API_KEY,
    apiKey: GEMINI_API_KEY ? `${GEMINI_API_KEY.substring(0, 10)}...` : 'Not found',
    source: GEMINI_API_KEY ? 'Environment' : 'Not configured',
    isDev: __DEV__
  };
};