import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, ActivityIndicator } from 'react-native';
import NetInfo from '@react-native-community/netinfo';
import { config } from '../../config/environment';
import { FontAwesome5 } from '@expo/vector-icons';

interface DiagnosticResult {
  test: string;
  status: 'success' | 'error' | 'warning' | 'info';
  message: string;
}

export const NetworkDiagnostics: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const [results, setResults] = useState<DiagnosticResult[]>([]);
  const [testing, setTesting] = useState(false);

  const runDiagnostics = async () => {
    setTesting(true);
    const diagnostics: DiagnosticResult[] = [];

    // Test 1: Check network connection
    try {
      const netInfo = await NetInfo.fetch();
      diagnostics.push({
        test: 'Network Connection',
        status: netInfo.isConnected ? 'success' : 'error',
        message: `Type: ${netInfo.type} | Connected: ${netInfo.isConnected}`,
      });

      if (netInfo.type === 'cellular') {
        diagnostics.push({
          test: 'Network Type Warning',
          status: 'warning',
          message: '⚠️ You are on cellular data. Switch to WiFi to connect to local backend.',
        });
      }
    } catch (error) {
      diagnostics.push({
        test: 'Network Connection',
        status: 'error',
        message: 'Failed to check network status',
      });
    }

    // Test 2: Check backend URL
    diagnostics.push({
      test: 'Backend URL',
      status: 'info',
      message: config.API_BASE_URL,
    });

    // Test 3: Try to reach backend
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000);

      const response = await fetch(`${config.API_BASE_URL}/`, {
        method: 'GET',
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (response.ok) {
        const data = await response.json();
        diagnostics.push({
          test: 'Backend Reachability',
          status: 'success',
          message: `✅ Backend is reachable: ${data.message}`,
        });
      } else {
        diagnostics.push({
          test: 'Backend Reachability',
          status: 'error',
          message: `❌ Backend returned status ${response.status}`,
        });
      }
    } catch (error: any) {
      if (error.name === 'AbortError') {
        diagnostics.push({
          test: 'Backend Reachability',
          status: 'error',
          message: '❌ Connection timeout (>5s)',
        });
      } else {
        diagnostics.push({
          test: 'Backend Reachability',
          status: 'error',
          message: `❌ ${error.message}`,
        });
      }
    }

    setResults(diagnostics);
    setTesting(false);
  };

  useEffect(() => {
    runDiagnostics();
  }, []);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'success':
        return <FontAwesome5 name="check-circle" size={20} color="#4ade80" />;
      case 'error':
        return <FontAwesome5 name="times-circle" size={20} color="#f87171" />;
      case 'warning':
        return <FontAwesome5 name="exclamation-triangle" size={20} color="#fbbf24" />;
      default:
        return <FontAwesome5 name="info-circle" size={20} color="#60a5fa" />;
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Network Diagnostics</Text>
        <TouchableOpacity onPress={onClose}>
          <FontAwesome5 name="times" size={24} color="#fff" />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content}>
        {testing ? (
          <View style={styles.loading}>
            <ActivityIndicator size="large" color="#667eea" />
            <Text style={styles.loadingText}>Running diagnostics...</Text>
          </View>
        ) : (
          <>
            {results.map((result, index) => (
              <View key={index} style={styles.resultCard}>
                <View style={styles.resultHeader}>
                  {getStatusIcon(result.status)}
                  <Text style={styles.resultTest}>{result.test}</Text>
                </View>
                <Text style={styles.resultMessage}>{result.message}</Text>
              </View>
            ))}

            <View style={styles.helpCard}>
              <Text style={styles.helpTitle}>Common Issues:</Text>
              <Text style={styles.helpText}>
                • Phone must be on WiFi (not cellular){'\n'}
                • Phone and computer on same network{'\n'}
                • Backend must be running{'\n'}
                • Firewall must allow port 8000
              </Text>
            </View>
          </>
        )}
      </ScrollView>

      <TouchableOpacity style={styles.retryButton} onPress={runDiagnostics} disabled={testing}>
        <FontAwesome5 name="redo" size={16} color="#fff" />
        <Text style={styles.retryText}>Run Again</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0a0a0a',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  title: {
    fontSize: 20,
    fontWeight: '600',
    color: '#fff',
  },
  content: {
    flex: 1,
    padding: 20,
  },
  loading: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
  },
  loadingText: {
    color: 'rgba(255, 255, 255, 0.7)',
    marginTop: 16,
  },
  resultCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  resultHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  resultTest: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 12,
  },
  resultMessage: {
    color: 'rgba(255, 255, 255, 0.7)',
    fontSize: 14,
    marginLeft: 32,
  },
  helpCard: {
    backgroundColor: 'rgba(102, 126, 234, 0.1)',
    borderRadius: 12,
    padding: 16,
    marginTop: 8,
    borderWidth: 1,
    borderColor: 'rgba(102, 126, 234, 0.3)',
  },
  helpTitle: {
    color: '#667eea',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  helpText: {
    color: 'rgba(255, 255, 255, 0.7)',
    fontSize: 14,
    lineHeight: 20,
  },
  retryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#667eea',
    margin: 20,
    padding: 16,
    borderRadius: 12,
  },
  retryText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
});
