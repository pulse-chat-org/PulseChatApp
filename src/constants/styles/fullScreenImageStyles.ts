import { StyleSheet } from 'react-native';

export const fullScreenImageStyles = StyleSheet.create({
  background: {
    flex: 1,
  },
  image: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    width: '100%',
    height: '100%',
  },
  container: {
    flex: 1,
  },
});
