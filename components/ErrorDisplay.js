import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { UI_CONFIG } from '../constants/config';
const ErrorDisplay = ({ 
  error,
  onRetry,
  showRetry = true,
  retryText = "Try Again",
  style = {},
  fullScreen = false
}) => {
  const getErrorInfo = (error) => {
    if (!error) {
      return {
        title: "Something went wrong",
        message: "An unexpected error occurred. Please try again.",
        type: "general"
      };
    }
    const errorString = typeof error === 'string' ? error : error.message || error.toString();
    const errorLower = errorString.toLowerCase();
    if (errorLower.includes('network') || errorLower.includes('connection') || errorLower.includes('timeout')) {
      return {
        title: "Connection Problem",
        message: "Please check your internet connection and try again.",
        type: "network"
      };
    }
    if (errorLower.includes('api') || errorLower.includes('server') || errorLower.includes('service')) {
      return {
        title: "Service Unavailable",
        message: "Our AI service is temporarily unavailable. Please try again in a moment.",
        type: "api"
      };
    }
    if (errorLower.includes('auth') || errorLower.includes('key') || errorLower.includes('unauthorized')) {
      return {
        title: "Authentication Error",
        message: "There's an issue with the service configuration. Please contact support.",
        type: "auth"
      };
    }
    if (errorLower.includes('rate') || errorLower.includes('limit') || errorLower.includes('quota')) {
      return {
        title: "Too Many Requests",
        message: "Please wait a moment before trying again.",
        type: "rate_limit"
      };
    }
    if (errorLower.includes('validation') || errorLower.includes('invalid')) {
      return {
        title: "Invalid Request",
        message: "Please check your input and try again.",
        type: "validation"
      };
    }
    return {
      title: "Something went wrong",
      message: errorString.length > 100 ? "An error occurred while processing your request." : errorString,
      type: "general"
    };
  };
  const errorInfo = getErrorInfo(error);
  const getErrorIcon = (type) => {
    switch (type) {
      case 'network':
        return '📡';
      case 'api':
        return '⚠️';
      case 'auth':
        return '🔐';
      case 'rate_limit':
        return '⏱️';
      case 'validation':
        return '❌';
      default:
        return '😕';
    }
  };
  const containerStyle = fullScreen 
    ? [styles.fullScreenContainer, style]
    : [styles.container, style];
  return (
    <View style={containerStyle}>
      <View style={styles.content}>
        <Text style={styles.icon}>
          {getErrorIcon(errorInfo.type)}
        </Text>
        <Text style={styles.title}>
          {errorInfo.title}
        </Text>
        <Text style={styles.message}>
          {errorInfo.message}
        </Text>
        {showRetry && onRetry && (
          <TouchableOpacity
            style={styles.retryButton}
            onPress={onRetry}
            activeOpacity={0.7}
          >
            <Text style={styles.retryButtonText}>
              {retryText}
            </Text>
          </TouchableOpacity>
        )}
        {errorInfo.type === 'network' && (
          <View style={styles.helpContainer}>
            <Text style={styles.helpText}>
              • Check your internet connection{'\n'}
              • Try switching between WiFi and mobile data{'\n'}
              • Make sure you're not in airplane mode
            </Text>
          </View>
        )}
        {errorInfo.type === 'rate_limit' && (
          <View style={styles.helpContainer}>
            <Text style={styles.helpText}>
              Please wait a few moments before making another request.
            </Text>
          </View>
        )}
      </View>
    </View>
  );
};
const styles = StyleSheet.create({
  container: {
    padding: UI_CONFIG.SPACING.LG,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: UI_CONFIG.COLORS.SURFACE,
    borderRadius: UI_CONFIG.BORDER_RADIUS.MD,
    marginVertical: UI_CONFIG.SPACING.MD,
    borderWidth: 1,
    borderColor: UI_CONFIG.COLORS.ERROR,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  fullScreenContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: UI_CONFIG.COLORS.BACKGROUND,
    padding: UI_CONFIG.SPACING.LG,
  },
  content: {
    alignItems: 'center',
    justifyContent: 'center',
    maxWidth: 300,
  },
  icon: {
    fontSize: 48,
    marginBottom: UI_CONFIG.SPACING.MD,
  },
  title: {
    fontSize: UI_CONFIG.FONT_SIZES.LG,
    fontWeight: '600',
    color: UI_CONFIG.COLORS.TEXT_PRIMARY,
    textAlign: 'center',
    marginBottom: UI_CONFIG.SPACING.SM,
  },
  message: {
    fontSize: UI_CONFIG.FONT_SIZES.MD,
    color: UI_CONFIG.COLORS.TEXT_SECONDARY,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: UI_CONFIG.SPACING.LG,
  },
  retryButton: {
    backgroundColor: UI_CONFIG.COLORS.PRIMARY,
    paddingHorizontal: UI_CONFIG.SPACING.LG,
    paddingVertical: UI_CONFIG.SPACING.MD,
    borderRadius: UI_CONFIG.BORDER_RADIUS.SM,
    marginBottom: UI_CONFIG.SPACING.MD,
  },
  retryButtonText: {
    color: UI_CONFIG.COLORS.SURFACE,
    fontSize: UI_CONFIG.FONT_SIZES.MD,
    fontWeight: '600',
  },
  helpContainer: {
    backgroundColor: UI_CONFIG.COLORS.BACKGROUND,
    padding: UI_CONFIG.SPACING.MD,
    borderRadius: UI_CONFIG.BORDER_RADIUS.SM,
    marginTop: UI_CONFIG.SPACING.SM,
  },
  helpText: {
    fontSize: UI_CONFIG.FONT_SIZES.SM,
    color: UI_CONFIG.COLORS.TEXT_SECONDARY,
    textAlign: 'left',
    lineHeight: 18,
  },
});
export default ErrorDisplay;