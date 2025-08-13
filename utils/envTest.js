import { GEMINI_API_KEY, getEnvironmentInfo } from '../constants/env';
export const testEnvVariables = () => {
  console.log('Testing environment variables...');
  const envInfo = getEnvironmentInfo();
  console.log('Environment info:', envInfo);
  return {
    hasApiKey: envInfo.hasApiKey,
    apiKeyPreview: envInfo.apiKey,
    source: envInfo.source,
    isDev: envInfo.isDev,
    fullInfo: envInfo
  };
};