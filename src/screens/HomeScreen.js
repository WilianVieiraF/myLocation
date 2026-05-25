import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
  SafeAreaView,
  Switch,
} from 'react-native';
import * as Location from 'expo-location';
import { useTheme } from '../contexts/ThemeContext';
import { insertLocation, getAllLocations, deleteLocation, clearAllLocations } from '../database/database';
import LocationCard from '../components/LocationCard';

export default function HomeScreen() {
  const { colors, isDarkMode, toggleTheme } = useTheme();
  const [locations, setLocations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [capturing, setCapturing] = useState(false);
  const [permissionStatus, setPermissionStatus] = useState(null);

  // Carrega localizações do banco ao iniciar
  useEffect(() => {
    loadLocations();
  }, []);

  async function loadLocations() {
    setLoading(true);
    try {
      const data = await getAllLocations();
      setLocations(data);
    } catch (error) {
      Alert.alert('Erro', 'Não foi possível carregar as localizações.');
    } finally {
      setLoading(false);
    }
  }

  async function requestPermissions() {
    const { status } = await Location.requestForegroundPermissionsAsync();
    setPermissionStatus(status);
    return status === 'granted';
  }

  async function captureLocation() {
    setCapturing(true);
    try {
      // Verifica / solicita permissão
      let granted = permissionStatus === 'granted';
      if (!granted) {
        granted = await requestPermissions();
      }

      if (!granted) {
        Alert.alert(
          'Permissão negada',
          'É necessário permitir o acesso à localização para usar este app.',
          [{ text: 'OK' }]
        );
        return;
      }

      // Obtém a posição atual
      const position = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });

      const { latitude, longitude } = position.coords;

      // Tenta obter endereço reverso
      let address = null;
      try {
        const geocode = await Location.reverseGeocodeAsync({ latitude, longitude });
        if (geocode && geocode.length > 0) {
          const g = geocode[0];
          const parts = [g.street, g.streetNumber, g.district, g.city, g.region]
            .filter(Boolean);
          address = parts.join(', ');
        }
      } catch (_) {
        // Endereço é opcional
      }

      // Salva no banco de dados
      const id = await insertLocation({ latitude, longitude, address });

      // Atualiza a lista na tela
      const newLocation = {
        id,
        latitude,
        longitude,
        address,
        created_at: new Date().toISOString(),
      };
      setLocations(prev => [newLocation, ...prev]);

      Alert.alert('✅ Sucesso', 'Localização capturada e salva!');
    } catch (error) {
      Alert.alert('Erro', 'Não foi possível capturar a localização: ' + error.message);
    } finally {
      setCapturing(false);
    }
  }

  async function handleDelete(id) {
    Alert.alert('Remover', 'Deseja remover esta localização?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Remover',
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteLocation(id);
            setLocations(prev => prev.filter(l => l.id !== id));
          } catch {
            Alert.alert('Erro', 'Não foi possível remover a localização.');
          }
        },
      },
    ]);
  }

  async function handleClearAll() {
    if (locations.length === 0) return;
    Alert.alert('Limpar tudo', 'Deseja remover todas as localizações?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Limpar',
        style: 'destructive',
        onPress: async () => {
          try {
            await clearAllLocations();
            setLocations([]);
          } catch {
            Alert.alert('Erro', 'Não foi possível limpar as localizações.');
          }
        },
      },
    ]);
  }

  function renderHeader() {
    return (
      <View>
        {/* Botão principal de captura */}
        <TouchableOpacity
          style={[
            styles.captureBtn,
            { backgroundColor: capturing ? colors.primaryDark : colors.primary },
          ]}
          onPress={captureLocation}
          disabled={capturing}
          activeOpacity={0.85}
        >
          {capturing ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.captureBtnText}>📍  Capturar Localização Atual</Text>
          )}
        </TouchableOpacity>

        {/* Cabeçalho da lista */}
        <View style={styles.listHeader}>
          <Text style={[styles.listTitle, { color: colors.text }]}>
            Localizações salvas ({locations.length})
          </Text>
          {locations.length > 0 && (
            <TouchableOpacity onPress={handleClearAll}>
              <Text style={[styles.clearText, { color: colors.danger }]}>Limpar tudo</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    );
  }

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      {/* Barra de título */}
      <View style={[styles.topBar, { backgroundColor: colors.headerBg }]}>
        <Text style={styles.topBarTitle}>📍 My Location</Text>
        <View style={styles.themeToggle}>
          <Text style={styles.themeIcon}>{isDarkMode ? '🌙' : '☀️'}</Text>
          <Switch
            value={isDarkMode}
            onValueChange={toggleTheme}
            trackColor={{ false: '#93c5fd', true: '#1e40af' }}
            thumbColor={isDarkMode ? '#38bdf8' : '#ffffff'}
          />
        </View>
      </View>

      {/* Lista de localizações */}
      {loading ? (
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={[styles.loadingText, { color: colors.textSecondary }]}>
            Carregando...
          </Text>
        </View>
      ) : (
        <FlatList
          data={locations}
          keyExtractor={item => String(item.id)}
          contentContainerStyle={styles.listContent}
          ListHeaderComponent={renderHeader}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Text style={styles.emptyIcon}>🗺️</Text>
              <Text style={[styles.emptyTitle, { color: colors.text }]}>
                Nenhuma localização salva
              </Text>
              <Text style={[styles.emptySubtitle, { color: colors.textSecondary }]}>
                Pressione o botão acima para capturar sua localização atual
              </Text>
            </View>
          }
          renderItem={({ item }) => (
            <LocationCard location={item} onDelete={handleDelete} />
          )}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 4,
  },
  topBarTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#ffffff',
    letterSpacing: 0.5,
  },
  themeToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  themeIcon: {
    fontSize: 16,
  },
  listContent: {
    padding: 16,
    paddingBottom: 40,
  },
  captureBtn: {
    borderRadius: 16,
    paddingVertical: 18,
    alignItems: 'center',
    marginBottom: 24,
    shadowColor: '#0284c7',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 10,
    elevation: 6,
  },
  captureBtnText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  listHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  listTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  clearText: {
    fontSize: 13,
    fontWeight: '600',
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  loadingText: {
    fontSize: 14,
  },
  empty: {
    alignItems: 'center',
    paddingTop: 60,
    paddingHorizontal: 32,
  },
  emptyIcon: {
    fontSize: 56,
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 8,
    textAlign: 'center',
  },
  emptySubtitle: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
  },
});
