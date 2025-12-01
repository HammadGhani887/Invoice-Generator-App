import React from 'react';
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  ActivityIndicator,
  ViewStyle,
  TextStyle,
} from 'react-native';
import { useSettings } from '@/contexts/SettingsContext';

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'small' | 'medium' | 'large';
  disabled?: boolean;
  loading?: boolean;
  style?: ViewStyle;
  testID?: string;
}

export default function Button({
  title,
  onPress,
  variant = 'primary',
  size = 'medium',
  disabled = false,
  loading = false,
  style,
  testID,
}: ButtonProps) {
  const { isDark } = useSettings();

  const buttonStyles: ViewStyle[] = [
    styles.button,
    styles[size],
    styles[variant],
  ];

  if (isDark) {
    buttonStyles.push(styles[`${variant}Dark` as keyof typeof styles] as ViewStyle);
  }

  if (disabled || loading) {
    buttonStyles.push(styles.disabled);
  }

  if (style) {
    buttonStyles.push(style);
  }

  const textStyles: TextStyle[] = [
    styles.text,
    styles[`${size}Text` as keyof typeof styles] as TextStyle,
    styles[`${variant}Text` as keyof typeof styles] as TextStyle,
  ];

  if (isDark) {
    textStyles.push(styles[`${variant}TextDark` as keyof typeof styles] as TextStyle);
  }

  return (
    <TouchableOpacity
      style={buttonStyles}
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.7}
      testID={testID}
    >
      {loading ? (
        <ActivityIndicator
          color={variant === 'primary' ? '#fff' : isDark ? '#fff' : '#2563eb'}
        />
      ) : (
        <Text style={textStyles}>{title}</Text>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
  },
  small: {
    paddingVertical: 8,
    paddingHorizontal: 16,
  },
  medium: {
    paddingVertical: 14,
    paddingHorizontal: 24,
  },
  large: {
    paddingVertical: 18,
    paddingHorizontal: 32,
  },
  primary: {
    backgroundColor: '#2563eb',
  },
  primaryDark: {
    backgroundColor: '#3b82f6',
  },
  secondary: {
    backgroundColor: '#f3f4f6',
  },
  secondaryDark: {
    backgroundColor: '#374151',
  },
  outline: {
    backgroundColor: 'transparent',
    borderWidth: 2,
    borderColor: '#2563eb',
  },
  outlineDark: {
    borderColor: '#3b82f6',
  },
  ghost: {
    backgroundColor: 'transparent',
  },
  ghostDark: {
    backgroundColor: 'transparent',
  },
  danger: {
    backgroundColor: '#ef4444',
  },
  dangerDark: {
    backgroundColor: '#dc2626',
  },
  disabled: {
    opacity: 0.5,
  },
  text: {
    fontWeight: '600' as const,
  },
  smallText: {
    fontSize: 14,
  },
  mediumText: {
    fontSize: 16,
  },
  largeText: {
    fontSize: 18,
  },
  primaryText: {
    color: '#fff',
  },
  primaryTextDark: {
    color: '#fff',
  },
  secondaryText: {
    color: '#1f2937',
  },
  secondaryTextDark: {
    color: '#f9fafb',
  },
  outlineText: {
    color: '#2563eb',
  },
  outlineTextDark: {
    color: '#3b82f6',
  },
  ghostText: {
    color: '#2563eb',
  },
  ghostTextDark: {
    color: '#3b82f6',
  },
  dangerText: {
    color: '#fff',
  },
  dangerTextDark: {
    color: '#fff',
  },
});
