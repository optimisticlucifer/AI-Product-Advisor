import React, { useRef, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  Dimensions,
  TouchableOpacity,
} from 'react-native';
import ProductCard from './ProductCard';
import LoadingIndicator from './LoadingIndicator';
import ErrorDisplay from './ErrorDisplay';
import { UI_CONFIG } from '../constants/config';
const { width: screenWidth } = Dimensions.get('window');
const ProductRecommendations = ({
  recommendations = [],
  isLoading = false,
  error = null,
  onRetry,
  onProductPress,
  title = "Recommended for you",
  emptyMessage = "No recommendations yet. Try describing what you're looking for!",
  style = {}
}) => {
  const flatListRef = useRef(null);
  useEffect(() => {
    if (recommendations.length > 0 && flatListRef.current) {
      flatListRef.current.scrollToOffset({ offset: 0, animated: true });
    }
  }, [recommendations]);
  const renderProductCard = ({ item, index }) => {
    const recommendation = item;
    return (
      <ProductCard
        product={recommendation.product}
        explanation={recommendation.explanation}
        onPress={() => onProductPress && onProductPress(recommendation, index)}
        showExplanation={true}
      />
    );
  };
  const renderEmptyState = () => {
    if (isLoading) {
      return (
        <LoadingIndicator 
          message="Analyzing your needs and finding perfect matches..."
          showMessage={true}
        />
      );
    }
    if (error) {
      return (
        <ErrorDisplay
          error={error}
          onRetry={onRetry}
          showRetry={!!onRetry}
        />
      );
    }
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyIcon}>🔍</Text>
        <Text style={styles.emptyTitle}>Ready to help you find products</Text>
        <Text style={styles.emptyMessage}>{emptyMessage}</Text>
        <View style={styles.exampleContainer}>
          <Text style={styles.exampleTitle}>Try asking:</Text>
          <Text style={styles.exampleText}>• "I need something for back pain relief"</Text>
          <Text style={styles.exampleText}>• "Looking for affordable wellness devices"</Text>
          <Text style={styles.exampleText}>• "What's good for stress and relaxation?"</Text>
        </View>
      </View>
    );
  };
  const getItemLayout = (data, index) => ({
    length: screenWidth * 0.75 + UI_CONFIG.SPACING.MD,
    offset: (screenWidth * 0.75 + UI_CONFIG.SPACING.MD) * index,
    index,
  });
  const keyExtractor = (item, index) => {
    return `${item.product?.brand}-${item.product?.product_name}-${index}`;
  };
  const handleScrollToEnd = () => {
    console.log('User scrolled to end of recommendations');
  };
  if (isLoading || error || recommendations.length === 0) {
    return (
      <View style={[styles.container, style]}>
        {renderEmptyState()}
      </View>
    );
  }
  return (
    <View style={[styles.container, style]}>
      {}
      <View style={styles.header}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.subtitle}>
          {recommendations.length} recommendation{recommendations.length !== 1 ? 's' : ''} found
        </Text>
      </View>
      {}
      <FlatList
        ref={flatListRef}
        data={recommendations}
        renderItem={renderProductCard}
        keyExtractor={keyExtractor}
        horizontal={true}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.listContainer}
        getItemLayout={getItemLayout}
        initialNumToRender={2}
        maxToRenderPerBatch={3}
        windowSize={5}
        removeClippedSubviews={true}
        onEndReached={handleScrollToEnd}
        onEndReachedThreshold={0.5}
        decelerationRate="fast"
        snapToInterval={screenWidth * 0.75 + UI_CONFIG.SPACING.MD}
        snapToAlignment="start"
        bounces={true}
        bouncesZoom={false}
      />
      {}
      {recommendations.length > 1 && (
        <View style={styles.scrollIndicator}>
          <Text style={styles.scrollIndicatorText}>
            Swipe to see more →
          </Text>
        </View>
      )}
    </View>
  );
};
const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: UI_CONFIG.SPACING.MD,
    marginBottom: UI_CONFIG.SPACING.MD,
  },
  title: {
    fontSize: UI_CONFIG.FONT_SIZES.XL,
    fontWeight: '700',
    color: UI_CONFIG.COLORS.TEXT_PRIMARY,
    marginBottom: UI_CONFIG.SPACING.XS,
  },
  subtitle: {
    fontSize: UI_CONFIG.FONT_SIZES.MD,
    color: UI_CONFIG.COLORS.TEXT_SECONDARY,
    fontWeight: '500',
  },
  listContainer: {
    paddingHorizontal: UI_CONFIG.SPACING.MD,
    paddingBottom: UI_CONFIG.SPACING.MD,
  },
  scrollIndicator: {
    alignItems: 'center',
    paddingVertical: UI_CONFIG.SPACING.SM,
  },
  scrollIndicatorText: {
    fontSize: UI_CONFIG.FONT_SIZES.SM,
    color: UI_CONFIG.COLORS.TEXT_SECONDARY,
    fontStyle: 'italic',
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: UI_CONFIG.SPACING.LG,
    paddingVertical: UI_CONFIG.SPACING.XL,
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: UI_CONFIG.SPACING.LG,
  },
  emptyTitle: {
    fontSize: UI_CONFIG.FONT_SIZES.LG,
    fontWeight: '600',
    color: UI_CONFIG.COLORS.TEXT_PRIMARY,
    textAlign: 'center',
    marginBottom: UI_CONFIG.SPACING.SM,
  },
  emptyMessage: {
    fontSize: UI_CONFIG.FONT_SIZES.MD,
    color: UI_CONFIG.COLORS.TEXT_SECONDARY,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: UI_CONFIG.SPACING.LG,
  },
  exampleContainer: {
    backgroundColor: UI_CONFIG.COLORS.SURFACE,
    padding: UI_CONFIG.SPACING.MD,
    borderRadius: UI_CONFIG.BORDER_RADIUS.MD,
    borderWidth: 1,
    borderColor: UI_CONFIG.COLORS.BORDER,
    width: '100%',
    maxWidth: 300,
  },
  exampleTitle: {
    fontSize: UI_CONFIG.FONT_SIZES.MD,
    fontWeight: '600',
    color: UI_CONFIG.COLORS.TEXT_PRIMARY,
    marginBottom: UI_CONFIG.SPACING.SM,
    textAlign: 'center',
  },
  exampleText: {
    fontSize: UI_CONFIG.FONT_SIZES.SM,
    color: UI_CONFIG.COLORS.TEXT_SECONDARY,
    lineHeight: 20,
    marginBottom: UI_CONFIG.SPACING.XS,
  },
});
export default ProductRecommendations;