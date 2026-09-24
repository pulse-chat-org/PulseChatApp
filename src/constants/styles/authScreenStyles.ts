import { StyleSheet } from 'react-native';
import { colors } from '../../theme';

export const authScreenStyles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingVertical: 32,
  },
  heading: {
    marginBottom: 24,
    color: colors.text,
    fontSize: 30,
    fontWeight: '800',
  },
});
