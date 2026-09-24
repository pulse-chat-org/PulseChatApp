import { StyleSheet } from 'react-native';
import { colors } from '../../theme';

export const authFormStyles = StyleSheet.create({
  form: { width: '100%' },
  input: {
    minHeight: 48,
    borderWidth: 1,
    borderColor: colors.inputBorder,
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 10,
    marginBottom: 12,
    backgroundColor: colors.surface,
    color: colors.text,
    fontSize: 16,
  },
  errorText: {
    color: colors.error,
    fontSize: 12,
    marginTop: -6,
    marginBottom: 10,
  },
  submitButton: { marginTop: 8 },
});
