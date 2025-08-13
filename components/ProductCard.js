import React, { useState } from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { UI_CONFIG } from '../constants/config';
import { formatPrice, getProductImageWithFallback } from '../utils/helpers';
const { width: screenWidth } = Dimensions.get('window');
const CARD_WIDTH = screenWidth * 0.75; // 75% of screen width
const IMAGE_HEIGHT = 150;
const ProductCard = ({ 
  product, 
  explanation = "",
  onPress,
  style = {},
  showExplanation = true
}) => {
  const [imageError, setImageError] = useState(false);
  const [imageLoading, setImageLoading] = useState(true);
  if (!product) {
    return null;
  }
  const handleImageError = () => {
    setImageError(true);
    setImageLoading(false);
  };
  const handleImageLoad = () => {
    setImageLoading(false);
  };
  const imageSource = imageError 
    ? { uri: getProductImageWithFallback(product) }
    : { uri: getProductImageWithFallback(product) };
  const truncateText = (text, maxLength) => {
    if (!text || text.length <= maxLength) return text;
    return text.substring(0, maxLength).trim() + '...';
  };
  return (
    <TouchableOpacity
      style={[styles.container, style]}
      onPress={onPress}
      activeOpacity={0.8}
    >
      <View style={styles.card}>
        {}
        <View style={styles.imageContainer}>
          <Image
            source={imageSource}
            style={styles.image}
            onError={handleImageError}
            onLoad={handleImageLoad}
            resizeMode="cover"
          />
          {imageLoading && (
            <View style={styles.imagePlaceholder}>
              <Text style={styles.imagePlaceholderText}>Loading...</Text>
            </View>
          )}
        </View>
        {}
        <View style={styles.infoContainer}>
          {}
          <Text style={styles.brand} numberOfLines={1}>
            {product.brand}
          </Text>
          {}
          <Text style={styles.productName} numberOfLines={2}>
            {product.product_name}
          </Text>
          {}
          <View style={styles.priceContainer}>
            <Text style={styles.price}>
              {formatPrice(product.price)}
            </Text>
            <Text style={styles.category} numberOfLines={1}>
              {product.category}
            </Text>
          </View>
          {}
          <Text style={styles.description} numberOfLines={3}>
            {truncateText(product.description, 120)}
          </Text>
          {}
          {showExplanation && explanation && (
            <View style={styles.explanationContainer}>
              <View style={styles.explanationHeader}>
                <Text style={styles.explanationLabel}>🤖 Why this fits:</Text>
              </View>
              <Text style={styles.explanation} numberOfLines={4}>
                {truncateText(explanation, 150)}
              </Text>
            </View>
          )}
        </View>
        {}
        {showExplanation && explanation && (
          <View style={styles.recommendationBadge}>
            <Text style={styles.recommendationBadgeText}>AI Pick</Text>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
};
const styles = StyleSheet.create({
  container: {
    width: CARD_WIDTH,
    marginRight: UI_CONFIG.SPACING.MD,
  },
  card: {
    backgroundColor: UI_CONFIG.COLORS.SURFACE,
    borderRadius: UI_CONFIG.BORDER_RADIUS.MD,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 3,
    },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 4,
    overflow: 'hidden',
    position: 'relative',
  },
  imageContainer: {
    height: IMAGE_HEIGHT,
    backgroundColor: UI_CONFIG.COLORS.BACKGROUND,
    position: 'relative',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  imagePlaceholder: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: UI_CONFIG.COLORS.BACKGROUND,
  },
  imagePlaceholderText: {
    color: UI_CONFIG.COLORS.TEXT_SECONDARY,
    fontSize: UI_CONFIG.FONT_SIZES.SM,
  },
  infoContainer: {
    padding: UI_CONFIG.SPACING.MD,
  },
  brand: {
    fontSize: UI_CONFIG.FONT_SIZES.SM,
    color: UI_CONFIG.COLORS.PRIMARY,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: UI_CONFIG.SPACING.XS,
  },
  productName: {
    fontSize: UI_CONFIG.FONT_SIZES.LG,
    fontWeight: '700',
    color: UI_CONFIG.COLORS.TEXT_PRIMARY,
    lineHeight: 24,
    marginBottom: UI_CONFIG.SPACING.SM,
  },
  priceContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: UI_CONFIG.SPACING.SM,
  },
  price: {
    fontSize: UI_CONFIG.FONT_SIZES.LG,
    fontWeight: '700',
    color: UI_CONFIG.COLORS.SUCCESS,
  },
  category: {
    fontSize: UI_CONFIG.FONT_SIZES.SM,
    color: UI_CONFIG.COLORS.TEXT_SECONDARY,
    fontStyle: 'italic',
    flex: 1,
    textAlign: 'right',
    marginLeft: UI_CONFIG.SPACING.SM,
  },
  description: {
    fontSize: UI_CONFIG.FONT_SIZES.SM,
    color: UI_CONFIG.COLORS.TEXT_SECONDARY,
    lineHeight: 18,
    marginBottom: UI_CONFIG.SPACING.MD,
  },
  explanationContainer: {
    backgroundColor: UI_CONFIG.COLORS.BACKGROUND,
    padding: UI_CONFIG.SPACING.SM,
    borderRadius: UI_CONFIG.BORDER_RADIUS.SM,
    borderLeftWidth: 3,
    borderLeftColor: UI_CONFIG.COLORS.PRIMARY,
  },
  explanationHeader: {
    marginBottom: UI_CONFIG.SPACING.XS,
  },
  explanationLabel: {
    fontSize: UI_CONFIG.FONT_SIZES.SM,
    fontWeight: '600',
    color: UI_CONFIG.COLORS.PRIMARY,
  },
  explanation: {
    fontSize: UI_CONFIG.FONT_SIZES.SM,
    color: UI_CONFIG.COLORS.TEXT_PRIMARY,
    lineHeight: 18,
    fontStyle: 'italic',
  },
  recommendationBadge: {
    position: 'absolute',
    top: UI_CONFIG.SPACING.SM,
    right: UI_CONFIG.SPACING.SM,
    backgroundColor: UI_CONFIG.COLORS.PRIMARY,
    paddingHorizontal: UI_CONFIG.SPACING.SM,
    paddingVertical: UI_CONFIG.SPACING.XS,
    borderRadius: UI_CONFIG.BORDER_RADIUS.SM,
  },
  recommendationBadgeText: {
    color: UI_CONFIG.COLORS.SURFACE,
    fontSize: UI_CONFIG.FONT_SIZES.SM - 2,
    fontWeight: '600',
  },
});
export default ProductCard;