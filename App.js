import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  StyleSheet,
  View,
  SafeAreaView,
  StatusBar,
  KeyboardAvoidingView,
  Platform,
  Alert,
  Dimensions,
} from 'react-native';
import SearchInput from './components/SearchInput';
import ProductRecommendations from './components/ProductRecommendations';
import LoadingIndicator from './components/LoadingIndicator';
import ErrorDisplay from './components/ErrorDisplay';
import ErrorBoundary from './components/ErrorBoundary';
import { PRODUCT_CATALOG, validateCatalog } from './data/productCatalog';
import { UI_CONFIG } from './constants/config';
import { generateRecommendations, getApiStatus } from './services/geminiService';
import { 
  conversationManager, 
  processQueryWithContext, 
  processResponseWithContext 
} from './services/conversationContext';
import { debounce } from './utils/helpers';
import { testEnvVariables } from './utils/envTest';
export default function App() {
  const [recommendations, setRecommendations] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [currentQuery, setCurrentQuery] = useState('');
  const [isInitialized, setIsInitialized] = useState(false);
  const [apiConfigured, setApiConfigured] = useState(false);
  const mountedRef = useRef(true);
  const lastQueryRef = useRef('');
  const [screenData, setScreenData] = useState(Dimensions.get('window'));
  useEffect(() => {
    initializeApp();
    const subscription = Dimensions.addEventListener('change', ({ window }) => {
      setScreenData(window);
    });
    return () => {
      mountedRef.current = false;
      subscription?.remove();
    };
  }, []);
  const initializeApp = async () => {
    try {
      const envTest = testEnvVariables();
      console.log('Environment variables test:', envTest);
      const catalogValidation = validateCatalog();
      if (!catalogValidation.isValid) {
        throw new Error('Product catalog validation failed');
      }
      console.log('Product catalog loaded:', catalogValidation);
      const apiStatus = getApiStatus();
      setApiConfigured(apiStatus.hasApiKey);
      if (!apiStatus.hasApiKey) {
        console.warn('Gemini API key not configured');
        console.log('Environment test result:', envTest);
        setError('API key not configured. Please set EXPO_PUBLIC_GEMINI_API_KEY in your environment.');
      }
      setIsInitialized(true);
    } catch (error) {
      console.error('App initialization error:', error);
      setError(`Initialization failed: ${error.message}`);
      setIsInitialized(true);
    }
  };
  const handleQuerySubmit = useCallback(
    debounce(async (query) => {
      if (!mountedRef.current) return;
      try {
        if (query === lastQueryRef.current && isLoading) {
          return;
        }
        lastQueryRef.current = query;
        setCurrentQuery(query);
        setIsLoading(true);
        setError(null);
        setRecommendations([]);
        if (!apiConfigured) {
          throw new Error('API key not configured. Please set EXPO_PUBLIC_GEMINI_API_KEY in your environment.');
        }
        const queryContext = processQueryWithContext(query, conversationManager);
        console.log('Processing query with context:', queryContext);
        const result = await generateRecommendations(
          query,
          PRODUCT_CATALOG,
          queryContext.history
        );
        if (!mountedRef.current) return;
        if (result.success) {
          const responseContext = processResponseWithContext(
            result.recommendations,
            result.conversationContext,
            conversationManager
          );
          setRecommendations(result.recommendations);
          setError(null);
          console.log('Recommendations generated:', {
            count: result.recommendations.length,
            context: responseContext
          });
        } else {
          throw new Error(result.error || 'Failed to generate recommendations');
        }
      } catch (error) {
        console.error('Query processing error:', error);
        if (!mountedRef.current) return;
        setError(error.message);
        setRecommendations([]);
        Alert.alert(
          'Error',
          error.message,
          [{ text: 'OK', style: 'default' }]
        );
      } finally {
        if (mountedRef.current) {
          setIsLoading(false);
        }
      }
    }, 500), // 500ms debounce
    [apiConfigured, isLoading]
  );
  const handleRetry = useCallback(() => {
    if (currentQuery && !isLoading) {
      handleQuerySubmit(currentQuery);
    }
  }, [currentQuery, isLoading, handleQuerySubmit]);
  const handleProductPress = useCallback((recommendation, index) => {
    console.log('Product pressed:', recommendation.product.product_name, 'at index:', index);
    Alert.alert(
      recommendation.product.product_name,
      recommendation.explanation,
      [
        { text: 'Close', style: 'cancel' },
        { text: 'Learn More', style: 'default' }
      ]
    );
  }, []);
  const handleClearConversation = useCallback(() => {
    conversationManager.clearHistory();
    setRecommendations([]);
    setError(null);
    setCurrentQuery('');
    lastQueryRef.current = '';
  }, []);
  if (!isInitialized) {
    return (
      <ErrorBoundary>
        <SafeAreaView style={styles.container}>
          <LoadingIndicator 
            message="Initializing AI Product Advisor..."
            fullScreen={true}
          />
        </SafeAreaView>
      </ErrorBoundary>
    );
  }
  const isSmallScreen = screenData.width < 375;
  const isTablet = screenData.width > 768;
  return (
    <ErrorBoundary>
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="dark-content" backgroundColor={UI_CONFIG.COLORS.BACKGROUND} />
        <KeyboardAvoidingView 
          style={styles.keyboardAvoidingView}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
          <View style={styles.content}>
            <View style={styles.searchSection}>
              <SearchInput
                onSubmit={handleQuerySubmit}
                isLoading={isLoading}
                disabled={!apiConfigured}
                placeholder={
                  apiConfigured 
                    ? "Describe what you're looking for..." 
                    : "API key required to search..."
                }
              />
            </View>
            <View style={styles.resultsSection}>
              <ProductRecommendations
                recommendations={recommendations}
                isLoading={isLoading}
                error={error}
                onRetry={handleRetry}
                onProductPress={handleProductPress}
                title="Recommended for you"
                emptyMessage={
                  apiConfigured
                    ? "No recommendations yet. Try describing what you're looking for!"
                    : "Please configure your Gemini API key to get started."
                }
              />
            </View>
          </View>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </ErrorBoundary>
  );
}
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: UI_CONFIG.COLORS.BACKGROUND,
  },
  keyboardAvoidingView: {
    flex: 1,
  },
  content: {
    flex: 1,
    padding: UI_CONFIG.SPACING.MD,
    maxWidth: 1200, // Max width for tablet/desktop
    alignSelf: 'center',
    width: '100%',
  },
  searchSection: {
    marginBottom: UI_CONFIG.SPACING.LG,
    zIndex: 1, // Ensure search input stays above other elements
  },
  resultsSection: {
    flex: 1,
    minHeight: 200, // Ensure minimum height for content
  },
});