import React, { useState } from 'react';
import { Text, TextInput, type ViewStyle, View } from 'react-native';
import { font, radius, useTheme } from '../../lib/theme';

interface InputProps {
  label?: string;
  value: string;
  onChangeText: (v: string) => void;
  placeholder?: string;
  error?: string;
  hint?: string;
  secureTextEntry?: boolean;
  keyboardType?: TextInput['props']['keyboardType'];
  autoFocus?: boolean;
  autoCapitalize?: TextInput['props']['autoCapitalize'];
  returnKeyType?: TextInput['props']['returnKeyType'];
  onSubmitEditing?: () => void;
  editable?: boolean;
  maxLength?: number;
  multiline?: boolean;
  numberOfLines?: number;
  rightElement?: React.ReactNode;
  style?: ViewStyle;
}

export function Input({
  label, value, onChangeText, placeholder, error, hint,
  secureTextEntry, keyboardType, autoFocus, autoCapitalize = 'none',
  returnKeyType, onSubmitEditing, editable = true,
  maxLength, multiline, numberOfLines = 1, rightElement, style,
}: InputProps) {
  const theme   = useTheme();
  const [focused, setFocused] = useState(false);

  return (
    <View style={[{ gap: 6 }, style]}>
      {label && (
        <Text style={{ fontSize: 13, fontFamily: font.medium, color: theme.colors.textSecondary }}>
          {label}
        </Text>
      )}
      <View style={{
        flexDirection: 'row',
        alignItems: 'center',
        height: multiline ? undefined : 48,
        minHeight: multiline ? 100 : undefined,
        backgroundColor: theme.colors.surface,
        borderRadius: radius.md,
        borderWidth: focused ? 1.5 : 1,
        borderColor: error
          ? theme.colors.danger
          : focused
            ? theme.colors.borderFocus
            : theme.colors.border,
        paddingHorizontal: 14,
        paddingVertical: multiline ? 12 : 0,
      }}>
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={theme.colors.textMuted}
          secureTextEntry={secureTextEntry}
          keyboardType={keyboardType}
          autoFocus={autoFocus}
          autoCapitalize={autoCapitalize}
          returnKeyType={returnKeyType}
          onSubmitEditing={onSubmitEditing}
          editable={editable}
          maxLength={maxLength}
          multiline={multiline}
          numberOfLines={numberOfLines}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          style={{
            flex: 1, color: theme.colors.text,
            fontSize: 16, fontFamily: font.regular,
            paddingVertical: 0,
          }}
        />
        {rightElement}
      </View>
      {(error || hint) && (
        <Text style={{
          fontSize: 12, fontFamily: font.regular,
          color: error ? theme.colors.danger : theme.colors.textMuted,
        }}>
          {error ?? hint}
        </Text>
      )}
    </View>
  );
}
