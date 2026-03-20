import React from 'react';
import { ActivityIndicator, Pressable, Text, type ViewStyle } from 'react-native';
import { font, palette, radius, useTheme } from '../../lib/theme';

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger' | 'outline';
  size?:    'sm' | 'md' | 'lg';
  loading?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
  icon?: React.ReactNode;
  style?: ViewStyle;
}

export function Button({
  title, onPress, variant = 'primary', size = 'md',
  loading = false, disabled = false, fullWidth = false,
  icon, style,
}: ButtonProps) {
  const theme = useTheme();
  const isDisabled = disabled || loading;

  const heights    = { sm: 36, md: 48, lg: 56 };
  const fontSizes  = { sm: 13, md: 15, lg: 16 };
  const paddings   = { sm: 14, md: 22, lg: 26 };

  const bg: Record<string, string> = {
    primary:   isDisabled ? theme.colors.primaryLight : theme.colors.primary,
    secondary: theme.colors.surfaceAlt,
    ghost:     'transparent',
    danger:    isDisabled ? '#FECACA' : theme.colors.danger,
    outline:   'transparent',
  };
  const fg: Record<string, string> = {
    primary:   palette.white,
    secondary: theme.colors.text,
    ghost:     theme.colors.primary,
    danger:    palette.white,
    outline:   theme.colors.primary,
  };

  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      style={({ pressed }) => [
        {
          height:           heights[size],
          paddingHorizontal: paddings[size],
          backgroundColor:  bg[variant],
          borderRadius:     radius.md,
          flexDirection:    'row' as const,
          alignItems:       'center' as const,
          justifyContent:   'center' as const,
          gap: 8,
          opacity: pressed ? 0.75 : 1,
          ...(variant === 'secondary' && { borderWidth: 1, borderColor: theme.colors.border }),
          ...(variant === 'outline'   && { borderWidth: 1.5, borderColor: theme.colors.primary }),
          ...(fullWidth && { width: '100%' as any }),
        },
        style,
      ]}
    >
      {loading
        ? <ActivityIndicator color={fg[variant]} size="small" />
        : <>
            {icon}
            <Text style={{
              color:      fg[variant],
              fontSize:   fontSizes[size],
              fontFamily: font.semibold,
            }}>
              {title}
            </Text>
          </>
      }
    </Pressable>
  );
}
