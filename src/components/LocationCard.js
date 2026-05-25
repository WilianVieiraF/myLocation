import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useTheme } from '../contexts/ThemeContext';

function formatDate(isoString) {
  const date = new Date(isoString);
  return date.toLocaleString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

export default function LocationCard({ location, onDelete }) {
  const { colors } = useTheme();

  return (
    <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
      <View style={styles.header}>
        <View style={[styles.pin, { backgroundColor: colors.primary }]}>
          <Text style={styles.pinText}>📍</Text>
        </View>
        <View style={styles.info}>
          <Text style={[styles.coords, { color: colors.text }]}>
            {location.latitude.toFixed(6)}, {location.longitude.toFixed(6)}
          </Text>
          {location.address ? (
            <Text style={[styles.address, { color: colors.textSecondary }]} numberOfLines={2}>
              {location.address}
            </Text>
          ) : null}
          <Text style={[styles.date, { color: colors.textSecondary }]}>
            🕐 {formatDate(location.created_at)}
          </Text>
        </View>
      </View>
      <TouchableOpacity
        style={[styles.deleteBtn, { borderColor: colors.danger }]}
        onPress={() => onDelete(location.id)}
        activeOpacity={0.7}
      >
        <Text style={[styles.deleteBtnText, { color: colors.danger }]}>Remover</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  pin: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
    flexShrink: 0,
  },
  pinText: {
    fontSize: 18,
  },
  info: {
    flex: 1,
  },
  coords: {
    fontSize: 14,
    fontWeight: '700',
    fontFamily: 'monospace',
    marginBottom: 4,
  },
  address: {
    fontSize: 13,
    marginBottom: 4,
    lineHeight: 18,
  },
  date: {
    fontSize: 12,
  },
  deleteBtn: {
    borderWidth: 1,
    borderRadius: 8,
    paddingVertical: 6,
    paddingHorizontal: 14,
    alignSelf: 'flex-end',
  },
  deleteBtnText: {
    fontSize: 13,
    fontWeight: '600',
  },
});
