import { getEnvironmentInfo } from './constants/env';
import { getApiStatus } from './services/geminiService';
console.log('=== Environment Setup Test ===');
const envInfo = getEnvironmentInfo();
console.log('Environment Info:', envInfo);
const apiStatus = getApiStatus();
console.log('API Status:', apiStatus);
if (apiStatus.hasApiKey) {
  console.log('✅ API key is configured and ready to use!');
} else {
  console.log('❌ API key is not configured. Please check your setup.');
}
console.log('=== Test Complete ===');