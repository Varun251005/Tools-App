import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView, Dimensions, ScrollView, Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from 'expo-router';

const { width } = Dimensions.get('window');
const padding = 20;
const gap = 15;
const btnSize = (width - padding * 2 - gap * 3) / 4;

const BUTTONS = [
  ['AC', '±', '%', '÷'],
  ['7', '8', '9', '×'],
  ['4', '5', '6', '−'],
  ['1', '2', '3', '+'],
  ['0', '.', '=']
];

interface HistoryItem {
  id: string;
  expression: string;
  result: string;
}

export default function CalculatorScreen() {
  const [input, setInput] = useState('0');
  const [previousInput, setPreviousInput] = useState('');
  const [operation, setOperation] = useState('');
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [showHistory, setShowHistory] = useState(false);
  const navigation = useNavigation();

  useEffect(() => {
    loadHistory();
  }, []);

  const loadHistory = async () => {
    try {
      const savedHistory = await AsyncStorage.getItem('@calc_history');
      if (savedHistory) setHistory(JSON.parse(savedHistory));
    } catch (e) {
      console.error(e);
    }
  };

  const saveHistory = async (newHistory: HistoryItem[]) => {
    try {
      setHistory(newHistory);
      await AsyncStorage.setItem('@calc_history', JSON.stringify(newHistory));
    } catch (e) {
      console.error(e);
    }
  };

  const addToHistory = (expression: string, result: string) => {
    const newItem = { id: Date.now().toString(), expression, result };
    saveHistory([newItem, ...history]);
  };

  const deleteHistoryItem = (id: string) => {
    const updated = history.filter(item => item.id !== id);
    saveHistory(updated);
  };

  const clearAllHistory = () => {
    Alert.alert('Clear History', 'Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Clear', onPress: () => saveHistory([]) },
    ]);
  };

  const handlePress = (val: string) => {
    if (val === 'AC') {
      setInput('0');
      setPreviousInput('');
      setOperation('');
      return;
    }
    if (val === '⌫') {
      setInput(input.length > 1 ? input.slice(0, -1) : '0');
      return;
    }
    if (val === '±') {
      if (input !== '0') {
        setInput(input.startsWith('-') ? input.slice(1) : '-' + input);
      }
      return;
    }
    if (val === '%') {
      setInput((parseFloat(input) / 100).toString());
      return;
    }
    if (['+', '−', '×', '÷'].includes(val)) {
      if (operation && previousInput && input) {
        calculateResult(val);
      } else {
        setOperation(val);
        setPreviousInput(input);
        setInput('0');
      }
      return;
    }
    if (val === '=') {
      if (operation && previousInput) {
        calculateResult();
      }
      return;
    }
    
    if (val === '.' && input.includes('.')) return;
    setInput(input === '0' && val !== '.' ? val : input + val);
  };

  const calculateResult = (nextOperation = '') => {
    const prev = parseFloat(previousInput);
    const curr = parseFloat(input);
    if (isNaN(prev) || isNaN(curr)) return;

    let res = 0;
    switch (operation) {
      case '+': res = prev + curr; break;
      case '−': res = prev - curr; break;
      case '×': res = prev * curr; break;
      case '÷':
        if (curr === 0) {
          Alert.alert('Error', 'Cannot divide by zero');
          setInput('0');
          setPreviousInput('');
          setOperation('');
          return;
        }
        res = prev / curr; 
        break;
    }

    const expression = `${prev} ${operation} ${curr}`;
    const resultString = parseFloat(res.toFixed(10)).toString();
    
    setInput(resultString);
    setPreviousInput(nextOperation ? resultString : '');
    setOperation(nextOperation);
    addToHistory(expression, resultString);
  };

  // Replace multiplication/division symbols for display
  const displayOperation = operation.replace('×', '×').replace('÷', '÷');

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.headerIconBtn}>
          <Ionicons name="chevron-back" size={28} color="#091031" />
        </TouchableOpacity>
        <Text style={styles.title}>Calculator</Text>
        <TouchableOpacity onPress={() => setShowHistory(!showHistory)} style={styles.headerIconBtn}>
          <Ionicons name="time-outline" size={28} color="#091031" />
        </TouchableOpacity>
      </View>

      {showHistory ? (
        <View style={styles.historyContainer}>
          <View style={styles.historyHeader}>
            <Text style={styles.historyTitle}>History</Text>
            {history.length > 0 && (
              <TouchableOpacity onPress={clearAllHistory}>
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
                  <View style={styles.historyTextContainer}>
                    <Text style={styles.historyExp}>{item.expression}</Text>
                    <Text style={styles.historyRes}>= {item.result}</Text>
                  </View>
                  <TouchableOpacity onPress={() => deleteHistoryItem(item.id)} style={styles.deleteBtn}>
                    <Ionicons name="trash-outline" size={24} color="#ff4f7b" />
                  </TouchableOpacity>
                </View>
              ))
            )}
          </ScrollView>
        </View>
      ) : (
        <View style={styles.content}>
          <View style={styles.displayContainer}>
            <View style={styles.displayBox}>
              <Text style={styles.previousText}>{previousInput} {displayOperation}</Text>
              <Text style={styles.inputText} adjustsFontSizeToFit numberOfLines={1}>{input}</Text>
            </View>
          </View>
          
          <View style={styles.keypad}>
            {BUTTONS.map((row, i) => (
              <View key={i} style={styles.row}>
                {row.map(btn => {
                  const isOperator = ['+', '−', '×', '÷', '='].includes(btn);
                  const isAC = btn === 'AC';
                  const isZero = btn === '0';
                  
                  return (
                    <TouchableOpacity 
                      key={btn} 
                      style={[
                        styles.button,
                        isOperator && styles.btnOperator,
                        isAC && styles.btnAC,
                        isZero && { width: btnSize * 2 + gap, alignItems: 'center' }
                      ]}
                      onPress={() => handlePress(btn)}
                    >
                      <Text style={[
                        styles.btnText,
                        isOperator && styles.txtOperator,
                        isAC && styles.txtAC
                      ]}>{btn}</Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            ))}
          </View>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#fcf3f6' }, // Light pinkish background matching image
  header: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 20, paddingTop: 10, paddingBottom: 10, alignItems: 'center' },
  headerIconBtn: { padding: 5 },
  title: { fontSize: 18, fontWeight: 'bold', color: '#091031' },
  content: { flex: 1, justifyContent: 'flex-end', paddingBottom: 20 },
  displayContainer: { paddingHorizontal: padding, marginBottom: 20 },
  displayBox: { 
    backgroundColor: '#ffeaf0', // Slightly darker pink for the display box
    borderRadius: 30, 
    padding: 25,
    minHeight: 140,
    justifyContent: 'flex-end',
    alignItems: 'flex-end'
  },
  previousText: { fontSize: 20, color: '#a3989c', marginBottom: 5 },
  inputText: { fontSize: 54, fontWeight: 'bold', color: '#091031' },
  
  keypad: { paddingHorizontal: padding },
  row: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: gap },
  button: { 
    width: btnSize, 
    height: btnSize, 
    borderRadius: btnSize / 2, 
    backgroundColor: '#ffffff', // White for numbers
    justifyContent: 'center', 
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.02,
    shadowRadius: 5,
    elevation: 1
  },
  btnOperator: { backgroundColor: '#ff4f7b' }, // Bright pink/red for operators
  btnAC: { backgroundColor: '#ffeaf0' }, // Very light pink for AC
  
  btnText: { fontSize: 32, fontWeight: '600', color: '#091031' },
  txtOperator: { color: '#ffffff' }, // White text for operators
  txtAC: { color: '#ff4f7b' }, // Red text for AC
  
  // History UI
  historyContainer: { flex: 1, backgroundColor: '#fff', borderTopLeftRadius: 30, borderTopRightRadius: 30, padding: 20 },
  historyHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  historyTitle: { fontSize: 18, fontWeight: 'bold', color: '#091031' },
  clearText: { color: '#ff4f7b', fontSize: 16 },
  historyItem: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 15, borderBottomWidth: 1, borderBottomColor: '#f0f2f5' },
  historyTextContainer: { flex: 1 },
  historyExp: { fontSize: 16, color: '#7a829e', marginBottom: 4 },
  historyRes: { fontSize: 20, fontWeight: 'bold', color: '#091031' },
  deleteBtn: { padding: 10 },
  emptyText: { textAlign: 'center', color: '#7a829e', marginTop: 40, fontSize: 16 }
});
