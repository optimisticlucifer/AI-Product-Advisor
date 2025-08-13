import React, { useState } from 'react';
import {
  View,
  TextInput,
  TouchableOpacity,
  Text,
  StyleSheet,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { UI_CONFIG } from '../constants/config';
import { sanitizeInput } from '../utils/helpers';
const SearchInput = ({ 
  onSubmit, 
  isLoading = false, 
  placeholder = "Describe what you're looking for...",
  disabled = false 
}) => {
  const [query, setQuery] = useState('');
  const [error, setError] = useState('');
  const handleInputChange = (text) => {
    setQuery(text);
    if (error) {
      setError('');
    }
  };
  const validateInput = (input) => {
    const sanitized = sanitizeInput(input);
    if (!sanitized || sanitized.length === 0) {
      return { isValid: false, error: 'Please enter your product requirements' };
    }
    if (sanitized.length < 3) {
      return { isValid: false, error: 'Please enter at least 3 characters' };
    }
    if (sanitized.length > 500) {
      return { isValid: false, error: 'Query is too long. Please keep it under 500 characters' };
    }
    return { isValid: true, sanitized };
  };
  const handleSubmit = () => {
    const validation = validateInput(query);
    if (!validation.isValid) {
      setError(validation.error);
      Alert.alert('Invalid Input', validation.error);
      return;
    }
    setError('');
    if (onSubmit) {
      onSubmit(validation.sanitized);
    }
  };
  const handleKeyPress = (event) => {
    if (event.nativeEvent.key === 'Enter') {
      handleSubmit();
    }
  };
  const isSubmitDisabled = isLoading || disabled || query.trim().length === 0;
  return (
    <View style={styles.container}>
      <View style={styles.inputContainer}>
        <TextInput
          style={[
            styles.textInput,
            error ? styles.textInputError : null,
            disabled ? styles.textInputDisabled : null
          ]}
          value={query}
          onChangeText={handleInputChange}
          onSubmitEditing={handleSubmit}
          onKeyPress={handleKeyPress}
          placeholder={placeholder}
          placeholderTextColor={UI_CONFIG.COLORS.TEXT_SECONDARY}
          multiline={true}
          numberOfLines={3}
          maxLength={500}
          editable={!disabled && !isLoading}
          returnKeyType="search"
          blurOnSubmit={false}
          textAlignVertical="top"
        />
        <TouchableOpacity
          style={[
            styles.submitButton,
            isSubmitDisabled ? styles.submitButtonDisabled : null
          ]}
          onPress={handleSubmit}
          disabled={isSubmitDisabled}
          activeOpacity={0.7}
        >
          {isLoading ? (
            <ActivityIndicator 
              size="small" 
              color={UI_CONFIG.COLORS.SURFACE} 
            />
          ) : (
            <Text style={styles.submitButtonText}>Search</Text>
          )}
        </TouchableOpacity>
      </View>
      {error ? (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      ) : null}
      <View style={styles.hintContainer}>
        <Text style={styles.hintText}>
          Try: "I need something for neck pain relief" or "Looking for affordable wellness devices"
        </Text>
      </View>
    </View>
  );
};
const styles = StyleSheet.create({
  container: {
    marginBottom: UI_CONFIG.SPACING.MD,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: UI_CONFIG.COLORS.SURFACE,
    borderRadius: UI_CONFIG.BORDER_RADIUS.MD,
    borderWidth: 1,
    borderColor: UI_CONFIG.COLORS.BORDER,
    padding: UI_CONFIG.SPACING.SM,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  textInput: {
    flex: 1,
    fontSize: UI_CONFIG.FONT_SIZES.MD,
    color: UI_CONFIG.COLORS.TEXT_PRIMARY,
    paddingVertical: UI_CONFIG.SPACING.SM,
    paddingHorizontal: UI_CONFIG.SPACING.SM,
    minHeight: 60,
    maxHeight: 120,
  },
  textInputError: {
    borderColor: UI_CONFIG.COLORS.ERROR,
  },
  textInputDisabled: {
    backgroundColor: UI_CONFIG.COLORS.BACKGROUND,
    color: UI_CONFIG.COLORS.TEXT_SECONDARY,
  },
  submitButton: {
    backgroundColor: UI_CONFIG.COLORS.PRIMARY,
    paddingHorizontal: UI_CONFIG.SPACING.MD,
    paddingVertical: UI_CONFIG.SPACING.SM,
    borderRadius: UI_CONFIG.BORDER_RADIUS.SM,
    marginLeft: UI_CONFIG.SPACING.SM,
    minWidth: 80,
    justifyContent: 'center',
    alignItems: 'center',
    alignSelf: 'flex-start',
    marginTop: UI_CONFIG.SPACING.XS,
  },
  submitButtonDisabled: {
    backgroundColor: UI_CONFIG.COLORS.TEXT_SECONDARY,
    opacity: 0.6,
  },
  submitButtonText: {
    color: UI_CONFIG.COLORS.SURFACE,
    fontSize: UI_CONFIG.FONT_SIZES.MD,
    fontWeight: '600',
  },
  errorContainer: {
    marginTop: UI_CONFIG.SPACING.XS,
    paddingHorizontal: UI_CONFIG.SPACING.SM,
  },
  errorText: {
    color: UI_CONFIG.COLORS.ERROR,
    fontSize: UI_CONFIG.FONT_SIZES.SM,
    fontWeight: '500',
  },
  hintContainer: {
    marginTop: UI_CONFIG.SPACING.XS,
    paddingHorizontal: UI_CONFIG.SPACING.SM,
  },
  hintText: {
    color: UI_CONFIG.COLORS.TEXT_SECONDARY,
    fontSize: UI_CONFIG.FONT_SIZES.SM,
    fontStyle: 'italic',
    lineHeight: 18,
  },
});
export default SearchInput;