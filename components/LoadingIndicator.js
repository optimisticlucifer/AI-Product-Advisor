import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  ActivityIndicator,
  StyleSheet,
  Animated,
} from 'react-native';
import { UI_CONFIG } from '../constants/config';
const LoadingIndicator = ({ 
  message = "Finding the perfect products for you...",
  size = "large",
  color = UI_CONFIG.COLORS.PRIMARY,
  showMessage = true,
  style = {},
  fullScreen = false
}) => {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 300,
      useNativeDriver: true,
    }).start();
    const pulseAnimation = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 0.7,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
      ])
    );
    pulseAnimation.start();
    return () => {
      pulseAnimation.stop();
    };
  }, [fadeAnim, pulseAnim]);
  const containerStyle = fullScreen 
    ? [styles.fullScreenContainer, style]
    : [styles.container, style];
  return (
    <Animated.View 
      style={[
        containerStyle,
        { opacity: fadeAnim }
      ]}
    >
      <View style={styles.content}>
        <ActivityIndicator 
          size={size} 
          color={color}
          style={styles.spinner}
        />
        {showMessage && (
          <Animated.View 
            style={[
              styles.messageContainer,
              { opacity: pulseAnim }
            ]}
          >
            <Text style={styles.message}>{message}</Text>
          </Animated.View>
        )}
        <View style={styles.dotsContainer}>
          <LoadingDots />
        </View>
      </View>
    </Animated.View>
  );
};
const LoadingDots = () => {
  const dot1Anim = useRef(new Animated.Value(0)).current;
  const dot2Anim = useRef(new Animated.Value(0)).current;
  const dot3Anim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const animateDots = () => {
      const dotAnimation = (anim, delay) => 
        Animated.loop(
          Animated.sequence([
            Animated.delay(delay),
            Animated.timing(anim, {
              toValue: 1,
              duration: 400,
              useNativeDriver: true,
            }),
            Animated.timing(anim, {
              toValue: 0,
              duration: 400,
              useNativeDriver: true,
            }),
            Animated.delay(800),
          ])
        );
      Animated.parallel([
        dotAnimation(dot1Anim, 0),
        dotAnimation(dot2Anim, 200),
        dotAnimation(dot3Anim, 400),
      ]).start();
    };
    animateDots();
  }, [dot1Anim, dot2Anim, dot3Anim]);
  return (
    <View style={styles.dots}>
      <Animated.View 
        style={[
          styles.dot,
          { opacity: dot1Anim }
        ]} 
      />
      <Animated.View 
        style={[
          styles.dot,
          { opacity: dot2Anim }
        ]} 
      />
      <Animated.View 
        style={[
          styles.dot,
          { opacity: dot3Anim }
        ]} 
      />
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
  },
  content: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  spinner: {
    marginBottom: UI_CONFIG.SPACING.MD,
  },
  messageContainer: {
    marginBottom: UI_CONFIG.SPACING.SM,
    paddingHorizontal: UI_CONFIG.SPACING.MD,
  },
  message: {
    fontSize: UI_CONFIG.FONT_SIZES.MD,
    color: UI_CONFIG.COLORS.TEXT_PRIMARY,
    textAlign: 'center',
    fontWeight: '500',
    lineHeight: 22,
  },
  dotsContainer: {
    marginTop: UI_CONFIG.SPACING.SM,
  },
  dots: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: UI_CONFIG.COLORS.PRIMARY,
    marginHorizontal: 3,
  },
});
export default LoadingIndicator;