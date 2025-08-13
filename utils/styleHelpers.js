import { UI_CONFIG } from '../constants/config';
export const createButtonStyle = (variant = 'primary', size = 'medium') => {
  const baseStyle = {
    borderRadius: UI_CONFIG.BORDER_RADIUS.SM,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
  };
  const sizeStyles = {
    small: {
      paddingHorizontal: UI_CONFIG.SPACING.SM,
      paddingVertical: UI_CONFIG.SPACING.XS,
      minHeight: 32,
    },
    medium: {
      paddingHorizontal: UI_CONFIG.SPACING.MD,
      paddingVertical: UI_CONFIG.SPACING.SM,
      minHeight: 44,
    },
    large: {
      paddingHorizontal: UI_CONFIG.SPACING.LG,
      paddingVertical: UI_CONFIG.SPACING.MD,
      minHeight: 56,
    },
  };
  const variantStyles = {
    primary: {
      backgroundColor: UI_CONFIG.COLORS.PRIMARY,
      ...UI_CONFIG.SHADOWS.SMALL,
    },
    secondary: {
      backgroundColor: UI_CONFIG.COLORS.SECONDARY,
      ...UI_CONFIG.SHADOWS.SMALL,
    },
    outline: {
      backgroundColor: 'transparent',
      borderWidth: 1,
      borderColor: UI_CONFIG.COLORS.PRIMARY,
    },
    ghost: {
      backgroundColor: 'transparent',
    },
    success: {
      backgroundColor: UI_CONFIG.COLORS.SUCCESS,
      ...UI_CONFIG.SHADOWS.SMALL,
    },
    warning: {
      backgroundColor: UI_CONFIG.COLORS.WARNING,
      ...UI_CONFIG.SHADOWS.SMALL,
    },
    error: {
      backgroundColor: UI_CONFIG.COLORS.ERROR,
      ...UI_CONFIG.SHADOWS.SMALL,
    },
  };
  return {
    ...baseStyle,
    ...sizeStyles[size],
    ...variantStyles[variant],
  };
};
export const createTextStyle = (variant = 'body', options = {}) => {
  const { color, weight, align, lineHeight } = options;
  const variantStyles = {
    heading1: {
      fontSize: UI_CONFIG.FONT_SIZES.XXL,
      fontWeight: UI_CONFIG.FONT_WEIGHTS.BOLD,
      lineHeight: UI_CONFIG.FONT_SIZES.XXL * UI_CONFIG.LINE_HEIGHTS.TIGHT,
    },
    heading2: {
      fontSize: UI_CONFIG.FONT_SIZES.XL,
      fontWeight: UI_CONFIG.FONT_WEIGHTS.SEMIBOLD,
      lineHeight: UI_CONFIG.FONT_SIZES.XL * UI_CONFIG.LINE_HEIGHTS.TIGHT,
    },
    heading3: {
      fontSize: UI_CONFIG.FONT_SIZES.LG,
      fontWeight: UI_CONFIG.FONT_WEIGHTS.SEMIBOLD,
      lineHeight: UI_CONFIG.FONT_SIZES.LG * UI_CONFIG.LINE_HEIGHTS.NORMAL,
    },
    body: {
      fontSize: UI_CONFIG.FONT_SIZES.MD,
      fontWeight: UI_CONFIG.FONT_WEIGHTS.REGULAR,
      lineHeight: UI_CONFIG.FONT_SIZES.MD * UI_CONFIG.LINE_HEIGHTS.NORMAL,
    },
    bodySmall: {
      fontSize: UI_CONFIG.FONT_SIZES.SM,
      fontWeight: UI_CONFIG.FONT_WEIGHTS.REGULAR,
      lineHeight: UI_CONFIG.FONT_SIZES.SM * UI_CONFIG.LINE_HEIGHTS.NORMAL,
    },
    caption: {
      fontSize: UI_CONFIG.FONT_SIZES.XS,
      fontWeight: UI_CONFIG.FONT_WEIGHTS.REGULAR,
      lineHeight: UI_CONFIG.FONT_SIZES.XS * UI_CONFIG.LINE_HEIGHTS.NORMAL,
    },
    button: {
      fontSize: UI_CONFIG.FONT_SIZES.MD,
      fontWeight: UI_CONFIG.FONT_WEIGHTS.SEMIBOLD,
      lineHeight: UI_CONFIG.FONT_SIZES.MD * UI_CONFIG.LINE_HEIGHTS.TIGHT,
    },
  };
  const baseStyle = variantStyles[variant] || variantStyles.body;
  return {
    ...baseStyle,
    color: color || UI_CONFIG.COLORS.TEXT_PRIMARY,
    fontWeight: weight || baseStyle.fontWeight,
    textAlign: align || 'left',
    lineHeight: lineHeight || baseStyle.lineHeight,
  };
};
export const createCardStyle = (options = {}) => {
  const { 
    padding = UI_CONFIG.SPACING.MD,
    margin = 0,
    shadow = 'medium',
    borderRadius = UI_CONFIG.BORDER_RADIUS.MD,
    backgroundColor = UI_CONFIG.COLORS.SURFACE
  } = options;
  return {
    backgroundColor,
    borderRadius,
    padding,
    margin,
    ...UI_CONFIG.SHADOWS[shadow.toUpperCase()],
  };
};
export const createInputStyle = (options = {}) => {
  const {
    hasError = false,
    isFocused = false,
    isDisabled = false,
    size = 'medium'
  } = options;
  const sizeStyles = {
    small: {
      paddingHorizontal: UI_CONFIG.SPACING.SM,
      paddingVertical: UI_CONFIG.SPACING.XS,
      fontSize: UI_CONFIG.FONT_SIZES.SM,
      minHeight: 36,
    },
    medium: {
      paddingHorizontal: UI_CONFIG.SPACING.MD,
      paddingVertical: UI_CONFIG.SPACING.SM,
      fontSize: UI_CONFIG.FONT_SIZES.MD,
      minHeight: 44,
    },
    large: {
      paddingHorizontal: UI_CONFIG.SPACING.LG,
      paddingVertical: UI_CONFIG.SPACING.MD,
      fontSize: UI_CONFIG.FONT_SIZES.LG,
      minHeight: 56,
    },
  };
  let borderColor = UI_CONFIG.COLORS.BORDER;
  let backgroundColor = UI_CONFIG.COLORS.SURFACE;
  if (hasError) {
    borderColor = UI_CONFIG.COLORS.ERROR;
  } else if (isFocused) {
    borderColor = UI_CONFIG.COLORS.PRIMARY;
  }
  if (isDisabled) {
    backgroundColor = UI_CONFIG.COLORS.BACKGROUND_SECONDARY;
    borderColor = UI_CONFIG.COLORS.BORDER_LIGHT;
  }
  return {
    ...sizeStyles[size],
    backgroundColor,
    borderWidth: 1,
    borderColor,
    borderRadius: UI_CONFIG.BORDER_RADIUS.SM,
    color: isDisabled ? UI_CONFIG.COLORS.TEXT_SECONDARY : UI_CONFIG.COLORS.TEXT_PRIMARY,
  };
};
export const getSpacing = (spacing) => {
  if (typeof spacing === 'number') {
    return spacing;
  }
  return UI_CONFIG.SPACING[spacing.toUpperCase()] || UI_CONFIG.SPACING.MD;
};
export const getResponsiveSpacing = (screenDimensions, baseSpacing = 'MD') => {
  const { width } = screenDimensions;
  const baseValue = getSpacing(baseSpacing);
  if (width < 375) {
    return Math.max(baseValue * 0.75, UI_CONFIG.SPACING.XS);
  } else if (width > 768) {
    return baseValue * 1.25;
  }
  return baseValue;
};
export const getContrastColor = (
  backgroundColor,
  lightColor = UI_CONFIG.COLORS.SURFACE,
  darkColor = UI_CONFIG.COLORS.TEXT_PRIMARY
) => {
  const darkBackgrounds = [
    UI_CONFIG.COLORS.PRIMARY,
    UI_CONFIG.COLORS.SECONDARY,
    UI_CONFIG.COLORS.SUCCESS,
    UI_CONFIG.COLORS.WARNING,
    UI_CONFIG.COLORS.ERROR,
  ];
  return darkBackgrounds.includes(backgroundColor) ? lightColor : darkColor;
};
export const createLayoutStyle = (options = {}) => {
  const {
    direction = 'column',
    justify = 'flex-start',
    align = 'stretch',
    wrap = 'nowrap',
    gap = 0
  } = options;
  return {
    flexDirection: direction,
    justifyContent: justify,
    alignItems: align,
    flexWrap: wrap,
    gap: typeof gap === 'string' ? getSpacing(gap) : gap,
  };
};