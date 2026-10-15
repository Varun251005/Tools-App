import * as WebBrowser from 'expo-web-browser';
import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView, TextInput, ScrollView, Alert, Dimensions } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as Haptics from 'expo-haptics';
import * as Clipboard from 'expo-clipboard';
import * as Sharing from 'expo-sharing';
import * as FileSystem from 'expo-file-system/legacy';
import QRCode from 'react-native-qrcode-svg';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from 'expo-router';
import { addQrHistory, getQrHistory, loadQrHistoryAsync, deleteQrHistory, clearQrHistory, QrHistoryItem } from '../../services/storage/db';

const { width } = Dimensions.get('window');

export default function QRScreen() {
  const [activeTab, setActiveTab] = useState<'scan' | 'generate' | 'history'>('scan');
  const navigation = useNavigation();

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.headerIconBtn}>
          <Ionicons name="chevron-back" size={28} color="#091031" />
        </TouchableOpacity>
        <Text style={styles.title}>QR Tools</Text>
        <View style={{ width: 28 }} />
      </View>

      <View style={styles.tabContainer}>
        {(['scan', 'generate', 'history'] as const).map(tab => (
          <TouchableOpacity 
            key={tab} 
            style={[styles.tab, activeTab === tab && styles.activeTab]}
            onPress={() => setActiveTab(tab)}
          >
            <Text style={[styles.tabText, activeTab === tab && styles.activeTabText]}>
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
      
      <View style={styles.content}>
        {activeTab === 'scan' && <ScannerView />}
        {activeTab === 'generate' && <GeneratorView />}
        {activeTab === 'history' && <HistoryView />}
      </View>
    </SafeAreaView>
  );
}

// --- SCANNER COMPONENT ---
function ScannerView() {
  const [permission, requestPermission] = useCameraPermissions();
  const [scanned, setScanned] = useState(false);
  const [flash, setFlash] = useState(false);

  if (!permission) return <View style={styles.centered}><Text>Requesting permission...</Text></View>;
  if (!permission.granted) {
    return (
      <View style={styles.centered}>
        <Text style={styles.errorText}>Camera permission is required to scan QR codes.</Text>
        <TouchableOpacity style={styles.btnPrimary} onPress={requestPermission}>
          <Text style={styles.btnPrimaryText}>Grant Permission</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const handleBarCodeScanned = async ({ type, data }: { type: string, data: string }) => {
    if (scanned) return;
    setScanned(true);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    addQrHistory('scanned', data);
    
    const isUrl = /^(https?:\/\/)/i.test(data.trim());

    if (isUrl) {
      Alert.alert('Link Scanned', data, [
        { text: 'Open Link', onPress: async () => {
            await WebBrowser.openBrowserAsync(data);
            setScanned(false);
        }},
        { text: 'Copy', onPress: () => { Clipboard.setStringAsync(data); setScanned(false); } },
        { text: 'Cancel', onPress: () => setScanned(false), style: 'cancel' }
      ]);
    } else {
      Alert.alert('Scanned Successfully', data, [
        { text: 'Copy', onPress: () => { Clipboard.setStringAsync(data); setScanned(false); } },
        { text: 'Scan Again', onPress: () => setScanned(false) },
      ]);
    }
  };

  return (
    <View style={styles.flex1}>
      <CameraView
        style={styles.camera}
        facing="back"
        enableTorch={flash}
        onBarcodeScanned={scanned ? undefined : handleBarCodeScanned}
        barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
      >
        <View style={styles.overlay}>
          <View style={styles.scanFrame} />
        </View>
        <View style={styles.cameraControls}>
          <TouchableOpacity style={styles.iconBtn} onPress={() => setFlash(!flash)}>
            <Ionicons name={flash ? "flash" : "flash-off"} size={28} color="#fff" />
          </TouchableOpacity>
        </View>
      </CameraView>
    </View>
  );
}

// --- GENERATOR COMPONENT ---
function GeneratorView() {
  const [text, setText] = useState('');
  const qrRef = useRef<any>(null);

  const saveQR = async () => {
    if (!text || !qrRef.current) return;
    try {
      qrRef.current.toDataURL(async (data: string) => {
        const fileUri = (FileSystem.documentDirectory || '') + 'qr_generated.png';
        await FileSystem.writeAsStringAsync(fileUri, data, { encoding: FileSystem.EncodingType.Base64 });
        
        if (await Sharing.isAvailableAsync()) {
          await Sharing.shareAsync(fileUri);
          addQrHistory('generated', text);
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        } else {
          Alert.alert('Error', 'Sharing is not available on this device.');
        }
      });
    } catch (e) {
      console.error(e);
      Alert.alert('Error', 'Could not save QR code.');
    }
  };

  return (
    <View style={styles.generatorContainer}>
      <Text style={styles.label}>Enter text or URL:</Text>
      <TextInput
        style={styles.input}
        value={text}
        onChangeText={setText}
        placeholder="https://example.com"
        placeholderTextColor="#a0a5ba"
      />
      <View style={styles.qrPreviewBox}>
        {text ? (
          <QRCode
            value={text}
            size={200}
            getRef={(c) => (qrRef.current = c)}
            backgroundColor="#fff"
            color="#091031"
          />
        ) : (
          <Text style={styles.emptyText}>Preview will appear here</Text>
        )}
      </View>
      <TouchableOpacity style={[styles.btnPrimary, !text && styles.btnDisabled]} disabled={!text} onPress={saveQR}>
        <Ionicons name="share-outline" size={20} color="#fff" style={{marginRight: 8}} />
        <Text style={styles.btnPrimaryText}>Share QR Code</Text>
      </TouchableOpacity>
    </View>
  );
}

// --- HISTORY COMPONENT ---
function HistoryView() {
  const [history, setHistory] = useState<QrHistoryItem[]>([]);

  useEffect(() => {
    loadQrHistoryAsync().then(items => setHistory(items));
  }, []);

  const handleDelete = (id: number) => {
    deleteQrHistory(id);
    setHistory(getQrHistory());
  };

  return (
    <View style={styles.flex1}>
      <View style={styles.historyHeader}>
        <Text style={styles.historyCount}>{history.length} items</Text>
        {history.length > 0 && (
          <TouchableOpacity onPress={() => { clearQrHistory(); setHistory([]); }}>
            <Text style={styles.clearText}>Clear All</Text>
          </TouchableOpacity>
        )}
      </View>
      <ScrollView>
        {history.length === 0 ? (
          <Text style={styles.emptyText}>No history yet.</Text>
        ) : (
          history.map(item => (
            <View key={item.id} style={styles.historyItem}>
              <View style={styles.historyIcon}>
                <Ionicons name={item.type === 'scanned' ? 'scan' : 'qr-code'} size={24} color="#2f80ed" />
              </View>
              <View style={styles.historyDetails}>
                <Text style={styles.historyContent} numberOfLines={1}>{item.content}</Text>
                <Text style={styles.historyTime}>{new Date(item.timestamp).toLocaleString()}</Text>
              </View>
              <TouchableOpacity onPress={() => handleDelete(item.id)} style={styles.deleteBtn}>
                <Ionicons name="trash-outline" size={20} color="#ff3b30" />
              </TouchableOpacity>
            </View>
          ))
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#f8f9fb' },
  header: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 20, paddingTop: 10, paddingBottom: 10, alignItems: 'center' },
  headerIconBtn: { padding: 5, marginLeft: -5 },
  title: { fontSize: 18, fontWeight: 'bold', color: '#091031' },
  tabContainer: { flexDirection: 'row', padding: 15, backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#eee' },
  tab: { flex: 1, paddingVertical: 10, alignItems: 'center', borderRadius: 10 },
  activeTab: { backgroundColor: '#eef4ff' },
  tabText: { fontSize: 16, color: '#7a829e', fontWeight: '600' },
  activeTabText: { color: '#2f80ed' },
  content: { flex: 1 },
  flex1: { flex: 1 },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
  camera: { flex: 1 },
  overlay: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, justifyContent: 'center', alignItems: 'center', backgroundColor: 'rgba(0,0,0,0.5)' },
  scanFrame: { width: width * 0.7, height: width * 0.7, borderWidth: 2, borderColor: '#fff', backgroundColor: 'transparent', borderRadius: 20 },
  cameraControls: { position: 'absolute', bottom: 40, right: 40 },
  iconBtn: { width: 60, height: 60, borderRadius: 30, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'center', alignItems: 'center' },
  errorText: { fontSize: 16, color: '#ff3b30', marginBottom: 20, textAlign: 'center' },
  btnPrimary: { flexDirection: 'row', backgroundColor: '#2f80ed', paddingVertical: 15, paddingHorizontal: 30, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  btnDisabled: { backgroundColor: '#a0a5ba' },
  btnPrimaryText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  generatorContainer: { flex: 1, padding: 20 },
  label: { fontSize: 16, fontWeight: 'bold', color: '#091031', marginBottom: 10 },
  input: { backgroundColor: '#fff', padding: 15, borderRadius: 12, fontSize: 16, color: '#091031', marginBottom: 30, borderWidth: 1, borderColor: '#eee' },
  qrPreviewBox: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#fff', borderRadius: 20, marginBottom: 30, padding: 20, borderWidth: 1, borderColor: '#eee' },
  emptyText: { color: '#a0a5ba', fontSize: 16 },
  historyHeader: { flexDirection: 'row', justifyContent: 'space-between', padding: 20, borderBottomWidth: 1, borderBottomColor: '#eee' },
  historyCount: { fontSize: 16, color: '#7a829e' },
  clearText: { fontSize: 16, color: '#ff3b30' },
  historyItem: { flexDirection: 'row', backgroundColor: '#fff', padding: 15, marginHorizontal: 20, marginTop: 15, borderRadius: 12, alignItems: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.03, shadowRadius: 5, elevation: 1 },
  historyIcon: { width: 40, height: 40, borderRadius: 10, backgroundColor: '#eef4ff', justifyContent: 'center', alignItems: 'center', marginRight: 15 },
  historyDetails: { flex: 1 },
  historyContent: { fontSize: 16, fontWeight: 'bold', color: '#091031', marginBottom: 4 },
  historyTime: { fontSize: 12, color: '#7a829e' },
  deleteBtn: { padding: 10 },
});
