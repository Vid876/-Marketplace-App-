import React, { ReactNode } from 'react';
import { StyleSheet, View, ViewStyle } from 'react-native';

export default function Card({
  children,
  style,
}: {
  children: ReactNode;
  style?: ViewStyle;
}): JSX.Element {
  return <View style={[styles.card, style]}>{children}</View>;
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 14,
    marginHorizontal: 12,
    marginVertical: 6,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 3,
    shadowOffset: { width: 0, height: 1 },
    elevation: 1,
  },
});
