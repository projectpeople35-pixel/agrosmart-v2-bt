import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import {
  Sprout,
  LayoutDashboard,
  Leaf,
  Activity,
  Droplets,
  Terminal,
  FileBarChart2,
  Bot,
  GraduationCap,
  Info,
  Bluetooth,
  BluetoothConnected,
  BluetoothOff,
  Sun,
  Moon,
  Cpu,
  Menu,
  X,
  Search,
  Plus,
  CheckCircle2,
  AlertTriangle,
  Sliders,
  RotateCcw,
  Zap,
  Globe,
  Thermometer,
  Wind,
  FlaskConical,
  Check,
} from 'lucide-react';
import {
  INITIAL_PLANTS,
  INSPIRATIONAL_MENTORS,
  LANGUAGES,
  PLANT_CATEGORIES,
  formatTime,
  getGrade,
  scoreParameter,
  shuffleTeamMembers,
} from './data/agrosmart';
import type {
  BleDevice,
  BleGattCharacteristic,
  DiagnosticItem,
  PlantCategory,
  PlantProfile,
  SensorReadings,
  TerminalLogEntry,
  WaterSourceKey,
  WebBluetoothNavigator,
} from './types/agrosmart';
import { AddCustomPlantModal, HardwareWiringModal } from './components/WiringAndPlantModals';
import {
  AboutProjectView,
  BluetoothTerminalView,
  HealthReportView,
  IrrigationView,
  LearnToGrowView,
  PlantCareAssistantView,
} from './components/SecondaryViews';

type NavTabId =
  | 'dashboard'
  | 'plants'
  | 'detector'
  | 'irrigation'
  | 'terminal'
  | 'report'
  | 'assistant'
  | 'learn'
  | 'about';

const NORDIC_UART_SERVICE = '6e400001-b5a3-f393-e0a9-e50e24dcca9e';
const NORDIC_UART_TX = '6e400002-b5a3-f393-e0a9-e50e24dcca9e';
const NORDIC_UART_RX = '6e400003-b5a3-f393-e0a9-e50e24dcca9e';
const HM10_SERVICE = '0000ffe0-0000-1000-8000-00805f9b34fb';
const HM10_CHAR = '0000ffe1-0000-1000-8000-00805f9b34fb';

export default function App() {
  const [darkMode, setDarkMode] = useState(true);
  const [activeTab, setActiveTab] = useState<NavTabId>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showWiringModal, setShowWiringModal] = useState(false);
  const [showAddPlantModal, setShowAddPlantModal] = useState(false);

  const [langCode, setLangCode] = useState('en-IN');
  const [appMode, setAppMode] = useState<'demo' | 'live'>('demo');

  const [plants, setPlants] = useState<PlantProfile[]>(INITIAL_PLANTS);
  const [shuffledStudents, setShuffledStudents] = useState<string[]>(() => shuffleTeamMembers());
  const [selectedPlantId, setSelectedPlantId] = useState('tomato');
  const [plantSearch, setPlantSearch] = useState('');
  const [plantCategory, setPlantCategory] = useState<PlantCategory>('All');

  const [sensors, setSensors] = useState<SensorReadings>({
    moisture: 64,
    temp: 24.2,
    humidity: 62,
    lux: 36558,
    ph: 6.5,
    ec: 1.8,
  });

  const [simEnabled, setSimEnabled] = useState(false);
  const [simSensors, setSimSensors] = useState<SensorReadings>({
    moisture: 64,
    temp: 24.2,
    humidity: 62,
    lux: 36558,
    ph: 6.5,
    ec: 1.8,
  });
  const [completedAdvice, setCompletedAdvice] = useState<Record<string, boolean>>({});

  const [irrigationMode, setIrrigationMode] = useState<'auto' | 'manual'>('auto');
  const [reservoirLiters, setReservoirLiters] = useState(164);
  const [waterSource, setWaterSource] = useState<WaterSourceKey>('Rainwater');
  const [pumpActive, setPumpActive] = useState(false);
  const [pulseSecondsLeft, setPulseSecondsLeft] = useState(0);
  const [litersSaved, setLitersSaved] = useState(42.5);

  const [btStatus, setBtStatus] = useState<'disconnected' | 'connecting' | 'connected'>('disconnected');
  const [btDeviceName, setBtDeviceName] = useState('');
  const [terminalLogs, setTerminalLogs] = useState<TerminalLogEntry[]>([
    { id: 'sys-init', time: formatTime(), dir: 'SYS', text: 'AGROSMART V2.5 BLE UART Terminal Ready.' },
    { id: 'rx-init', time: formatTime(), dir: 'RX', text: 'MOIST:64,TEMP:24.2,HUM:62,LUX:36558,PH:6.5,EC:1.8' },
  ]);

  const bleDeviceRef = useRef<BleDevice | null>(null);
  const bleWriteCharRef = useRef<BleGattCharacteristic | null>(null);
  const rxBufferRef = useRef('');

  // Sync dark mode class on <html>
  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
  }, [darkMode]);

  const currentLang = useMemo(
    () => LANGUAGES.find((l) => l.code === langCode) || LANGUAGES[0],
    [langCode]
  );

  const activePlant = useMemo(
    () => plants.find((p) => p.id === selectedPlantId) || plants[0],
    [plants, selectedPlantId]
  );

  const effectiveSensors = activeTab === 'detector' && simEnabled ? simSensors : sensors;

  const healthMetrics = useMemo(() => {
    const moisture = scoreParameter(effectiveSensors.moisture, activePlant.moisture);
    const lux = scoreParameter(effectiveSensors.lux, activePlant.lux);
    const temp = scoreParameter(effectiveSensors.temp, activePlant.temp);
    const humidity = scoreParameter(effectiveSensors.humidity, activePlant.humidity);
    const ph = scoreParameter(effectiveSensors.ph, activePlant.ph);
    const ec = scoreParameter(effectiveSensors.ec, activePlant.ec);
    const total = Math.round(moisture * 0.3 + lux * 0.25 + temp * 0.2 + humidity * 0.15 + ph * 0.1);
    return { total, moisture, lux, temp, humidity, ph, ec };
  }, [effectiveSensors, activePlant]);

  const grade = getGrade(healthMetrics.total);

  const diagnostics = useMemo<DiagnosticItem[]>(() => {
    const checks = [
      {
        key: 'moisture' as const,
        label: 'Soil Moisture',
        value: `${effectiveSensors.moisture.toFixed(1)}%`,
        target: `${activePlant.moisture[0]}–${activePlant.moisture[1]}%`,
        low: effectiveSensors.moisture < activePlant.moisture[0],
        high: effectiveSensors.moisture > activePlant.moisture[1],
        lowTip: `Soil is too dry for ${activePlant.name}. Trigger a 15s Smart Water Pulse or inspect drip line.`,
        highTip: 'Over-saturation detected. Pause watering and verify container drainage holes.',
      },
      {
        key: 'temp' as const,
        label: 'Temperature',
        value: `${effectiveSensors.temp.toFixed(1)}°C`,
        target: `${activePlant.temp[0]}–${activePlant.temp[1]}°C`,
        low: effectiveSensors.temp < activePlant.temp[0],
        high: effectiveSensors.temp > activePlant.temp[1],
        lowTip: 'Ambient temperature is below optimal range. Shield plant from cold drafts.',
        highTip: 'Heat stress risk. Provide afternoon shade cloth and increase airflow.',
      },
      {
        key: 'humidity' as const,
        label: 'Air Humidity',
        value: `${effectiveSensors.humidity.toFixed(0)}%`,
        target: `${activePlant.humidity[0]}–${activePlant.humidity[1]}%`,
        low: effectiveSensors.humidity < activePlant.humidity[0],
        high: effectiveSensors.humidity > activePlant.humidity[1],
        lowTip: 'Air is dry. Mist foliage lightly in the morning or add a pebble water tray.',
        highTip: 'High humidity increases fungal risk. Increase spacing and air circulation.',
      },
      {
        key: 'lux' as const,
        label: 'Sunlight Intensity',
        value: `${Math.round(effectiveSensors.lux).toLocaleString()} Lux`,
        target: `${activePlant.lux[0].toLocaleString()}–${activePlant.lux[1].toLocaleString()} Lux`,
        low: effectiveSensors.lux < activePlant.lux[0],
        high: effectiveSensors.lux > activePlant.lux[1],
        lowTip: 'Light level is below target for photosynthesis. Move to a brighter spot or enable grow light.',
        highTip: 'Intense sunlight may scorch leaves. Filter harsh midday sun with 30% shade netting.',
      },
      {
        key: 'ph' as const,
        label: 'Soil pH',
        value: effectiveSensors.ph.toFixed(1),
        target: `${activePlant.ph[0]}–${activePlant.ph[1]}`,
        low: effectiveSensors.ph < activePlant.ph[0],
        high: effectiveSensors.ph > activePlant.ph[1],
        lowTip: 'Acidic soil restricts calcium and magnesium uptake. Amend gradually with garden lime.',
        highTip: 'Alkaline soil blocks iron uptake (leaf yellowing). Add organic compost or elemental sulfur.',
      },
      {
        key: 'ec' as const,
        label: 'Soil EC',
        value: `${effectiveSensors.ec.toFixed(1)} mS/cm`,
        target: `${activePlant.ec[0]}–${activePlant.ec[1]} mS/cm`,
        low: effectiveSensors.ec < activePlant.ec[0],
        high: effectiveSensors.ec > activePlant.ec[1],
        lowTip: 'Low nutrient conductivity. Feed balanced organic NPK or vermicompost tea.',
        highTip: 'Excess dissolved salts detected. Flush root zone gently with Rainwater (45 PPM).',
      },
    ];

    return checks.map((c) => {
      const ok = !c.low && !c.high;
      return {
        ...c,
        ok,
        advice: c.low ? c.lowTip : c.high ? c.highTip : `${c.label} is within optimal ${activePlant.name} range.`,
      };
    });
  }, [effectiveSensors, activePlant]);

  const issueList = diagnostics.filter((d) => !d.ok);
  const overallNormal = issueList.length === 0;

  const appendLog = useCallback((dir: TerminalLogEntry['dir'], text: string) => {
    setTerminalLogs((prev) => [
      ...prev.slice(-199),
      { id: `${Date.now()}-${Math.random()}`, time: formatTime(), dir, text },
    ]);
  }, []);

  const parseSensorLine = useCallback(
    (line: string) => {
      const clean = line.trim();
      if (!clean) return;
      appendLog('RX', clean);

      const update: Partial<SensorReadings> = {};
      clean.split(',').forEach((part) => {
        const [rawKey, rawVal] = part.split(':');
        if (!rawKey || rawVal === undefined) return;
        const key = rawKey.trim().toUpperCase();
        const num = parseFloat(rawVal.trim());
        if (!Number.isNaN(num)) {
          if (key === 'MOIST') update.moisture = Math.min(100, Math.max(0, num));
          if (key === 'TEMP') update.temp = num;
          if (key === 'HUM') update.humidity = Math.min(100, Math.max(0, num));
          if (key === 'LUX') update.lux = Math.max(0, num);
          if (key === 'PH') update.ph = Math.min(14, Math.max(0, num));
          if (key === 'EC') update.ec = Math.max(0, num);
        }
        if (key === 'PUMP') {
          setPumpActive(rawVal.trim().toUpperCase() === 'ON');
        }
      });

      if (Object.keys(update).length > 0) {
        setSensors((prev) => ({ ...prev, ...update }));
      }
    },
    [appendLog]
  );

  const sendBluetoothCommand = useCallback(
    async (cmd: string) => {
      const clean = cmd.trim();
      if (!clean) return;
      appendLog('TX', clean);

      if (bleWriteCharRef.current) {
        try {
          const encoder = new TextEncoder();
          await bleWriteCharRef.current.writeValue(encoder.encode(`${clean}\n`));
        } catch (err) {
          appendLog('ERR', `TX failed: ${err instanceof Error ? err.message : 'Write error'}`);
        }
      } else if (appMode === 'demo') {
        setTimeout(() => {
          if (clean === 'STATUS') {
            parseSensorLine(
              `MOIST:${sensors.moisture},TEMP:${sensors.temp},HUM:${sensors.humidity},LUX:${sensors.lux},PH:${sensors.ph},EC:${sensors.ec}`
            );
          } else if (clean === 'PUMP_ON') {
            setPumpActive(true);
            appendLog('RX', 'ACK:PUMP_ON,RELAY:HIGH');
          } else if (clean === 'PUMP_OFF') {
            setPumpActive(false);
            appendLog('RX', 'ACK:PUMP_OFF,RELAY:LOW');
          } else if (clean === 'AUTO') {
            setIrrigationMode('auto');
            appendLog('RX', 'ACK:MODE_SMART_AUTO');
          } else if (clean === 'MANUAL') {
            setIrrigationMode('manual');
            appendLog('RX', 'ACK:MODE_MANUAL');
          } else {
            appendLog('RX', `ECHO:${clean}`);
          }
        }, 200);
      }
    },
    [appendLog, appMode, parseSensorLine, sensors]
  );

  // Demo Mode gentle telemetry drift around selected plant profile
  useEffect(() => {
    if (appMode !== 'demo' || btStatus === 'connected') return;
    const interval = setInterval(() => {
      setSensors((prev) => {
        const midM = (activePlant.moisture[0] + activePlant.moisture[1]) / 2;
        const midT = (activePlant.temp[0] + activePlant.temp[1]) / 2;
        const midH = (activePlant.humidity[0] + activePlant.humidity[1]) / 2;
        const midL = (activePlant.lux[0] + activePlant.lux[1]) / 2;
        const midP = (activePlant.ph[0] + activePlant.ph[1]) / 2;
        const midE = (activePlant.ec[0] + activePlant.ec[1]) / 2;

        return {
          moisture: Number((prev.moisture + (midM - prev.moisture) * 0.1 + (Math.random() - 0.5) * 0.5).toFixed(1)),
          temp: Number((prev.temp + (midT - prev.temp) * 0.1 + (Math.random() - 0.5) * 0.2).toFixed(1)),
          humidity: Number((prev.humidity + (midH - prev.humidity) * 0.1 + (Math.random() - 0.5) * 0.5).toFixed(1)),
          lux: Math.round(prev.lux + (midL - prev.lux) * 0.1 + (Math.random() - 0.5) * 200),
          ph: Number((prev.ph + (midP - prev.ph) * 0.1 + (Math.random() - 0.5) * 0.04).toFixed(1)),
          ec: Number((prev.ec + (midE - prev.ec) * 0.1 + (Math.random() - 0.5) * 0.04).toFixed(1)),
        };
      });
    }, 4000);
    return () => clearInterval(interval);
  }, [appMode, btStatus, activePlant]);

  // 15s Smart Water Pulse countdown
  useEffect(() => {
    if (pulseSecondsLeft <= 0) return;
    const timer = setTimeout(() => {
      const next = pulseSecondsLeft - 1;
      setPulseSecondsLeft(next);
      setReservoirLiters((liters) => Math.max(0, Number((liters - 0.15).toFixed(1))));
      if (appMode === 'demo') {
        setSensors((s) => ({ ...s, moisture: Math.min(95, Number((s.moisture + 0.4).toFixed(1))) }));
      }
      if (next === 0) {
        setPumpActive(false);
        setLitersSaved((saved) => Number((saved + 1.8).toFixed(1)));
        void sendBluetoothCommand('PUMP_OFF');
      }
    }, 1000);
    return () => clearTimeout(timer);
  }, [pulseSecondsLeft, appMode, sendBluetoothCommand]);

  const triggerWaterPulse = useCallback(() => {
    if (reservoirLiters < 2) {
      appendLog('ERR', 'Reservoir too low. Refill tank before pumping.');
      return;
    }
    setPumpActive(true);
    setPulseSecondsLeft(15);
    void sendBluetoothCommand('PUMP_ON');
  }, [reservoirLiters, appendLog, sendBluetoothCommand]);

  // Auto-irrigation trigger when moisture drops below plant minimum
  useEffect(() => {
    if (irrigationMode !== 'auto') return;
    if (sensors.moisture < activePlant.moisture[0] && !pumpActive && reservoirLiters > 5 && pulseSecondsLeft === 0) {
      triggerWaterPulse();
    }
  }, [sensors.moisture, irrigationMode, activePlant, pumpActive, reservoirLiters, pulseSecondsLeft, triggerWaterPulse]);

  const disconnectBluetooth = () => {
    if (bleDeviceRef.current?.gatt?.connected) {
      bleDeviceRef.current.gatt.disconnect();
    }
    setBtStatus('disconnected');
    setBtDeviceName('');
    bleWriteCharRef.current = null;
  };

  const connectBluetooth = async () => {
    if (btStatus === 'connected') {
      disconnectBluetooth();
      return;
    }
    const nav = navigator as WebBluetoothNavigator;
    if (!nav.bluetooth) {
      appendLog('ERR', 'Web Bluetooth requires Chrome or Edge over HTTPS / localhost.');
      setActiveTab('terminal');
      return;
    }

    try {
      setBtStatus('connecting');
      appendLog('SYS', 'Scanning for ESP32 BLE UART / HC-05 / HC-06 / HM-10...');
      const device = await nav.bluetooth.requestDevice({
        acceptAllDevices: true,
        optionalServices: [NORDIC_UART_SERVICE, HM10_SERVICE],
      });
      bleDeviceRef.current = device;

      device.addEventListener('gattserverdisconnected', () => {
        setBtStatus('disconnected');
        setBtDeviceName('');
        bleWriteCharRef.current = null;
        appendLog('SYS', `Disconnected from ${device.name || 'Bluetooth Device'}.`);
      });

      if (!device.gatt) {
        throw new Error('Selected device does not expose a GATT server.');
      }

      const server = await device.gatt.connect();
      let rxChar: BleGattCharacteristic;
      let txChar: BleGattCharacteristic;

      try {
        const nordic = await server.getPrimaryService(NORDIC_UART_SERVICE);
        rxChar = await nordic.getCharacteristic(NORDIC_UART_RX);
        txChar = await nordic.getCharacteristic(NORDIC_UART_TX);
      } catch {
        const hm10 = await server.getPrimaryService(HM10_SERVICE);
        rxChar = await hm10.getCharacteristic(HM10_CHAR);
        txChar = rxChar;
      }

      bleWriteCharRef.current = txChar;
      await rxChar.startNotifications();
      const decoder = new TextDecoder('utf-8');
      rxChar.addEventListener('characteristicvaluechanged', (event) => {
        const chunk = decoder.decode(event.target.value);
        rxBufferRef.current += chunk;
        const lines = rxBufferRef.current.split(/\r?\n/);
        rxBufferRef.current = lines.pop() || '';
        lines.forEach(parseSensorLine);
      });

      setBtDeviceName(device.name || 'ESP32 / HC-06');
      setBtStatus('connected');
      setAppMode('live');
      appendLog('SYS', `Connected to ${device.name || 'BLE Module'}. Streaming live telemetry.`);
    } catch (err) {
      setBtStatus('disconnected');
      appendLog('ERR', `Bluetooth connection cancelled or failed: ${err instanceof Error ? err.message : 'Unknown error'}`);
    }
  };

  const exportLogs = (format: 'csv' | 'txt') => {
    const content =
      format === 'csv'
        ? ['Time,Direction,Payload', ...terminalLogs.map((l) => `${l.time},${l.dir},"${l.text.replace(/"/g, '""')}"`)].join('\n')
        : terminalLogs.map((l) => `[${l.time}] [${l.dir}] ${l.text}`).join('\n');
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `agrosmart-serial-log.${format}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const filteredPlants = useMemo(() => {
    return plants.filter((p) => {
      const catMatch = plantCategory === 'All' || p.category === plantCategory;
      const query = plantSearch.toLowerCase();
      const searchMatch =
        p.name.toLowerCase().includes(query) || p.scientific.toLowerCase().includes(query);
      return catMatch && searchMatch;
    });
  }, [plants, plantCategory, plantSearch]);

  const navItems: Array<{
    id: NavTabId;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: string;
    badgeCls?: string;
  }> = [
    { id: 'dashboard', label: 'Home Dashboard', icon: LayoutDashboard },
    { id: 'plants', label: 'Select Your Plant', icon: Leaf },
    {
      id: 'detector',
      label: 'Requirement Detector',
      icon: Activity,
      badge: 'CORE',
      badgeCls: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border border-emerald-500/30',
    },
    {
      id: 'irrigation',
      label: 'Water Supply & Irrigation',
      icon: Droplets,
      badge: 'NEW',
      badgeCls: 'bg-cyan-500/15 text-cyan-700 dark:text-cyan-400 border border-cyan-500/30',
    },
    { id: 'terminal', label: 'Sensor & BT Terminal', icon: Terminal },
    { id: 'report', label: 'Plant Health Report', icon: FileBarChart2 },
    { id: 'assistant', label: 'Plant Care Assistant', icon: Bot },
    { id: 'learn', label: 'Learn to Grow', icon: GraduationCap },
    { id: 'about', label: 'About Our Project', icon: Info },
  ];

  const metricCards = [
    {
      label: 'Soil Moisture',
      value: `${effectiveSensors.moisture.toFixed(1)}%`,
      target: `${activePlant.moisture[0]}–${activePlant.moisture[1]}%`,
      score: healthMetrics.moisture,
      icon: Droplets,
      iconColor: 'text-emerald-600 dark:text-emerald-400',
    },
    {
      label: 'Temperature',
      value: `${effectiveSensors.temp.toFixed(1)}°C`,
      target: `${activePlant.temp[0]}–${activePlant.temp[1]}°C`,
      score: healthMetrics.temp,
      icon: Thermometer,
      iconColor: 'text-amber-600 dark:text-amber-400',
    },
    {
      label: 'Air Humidity',
      value: `${effectiveSensors.humidity.toFixed(0)}%`,
      target: `${activePlant.humidity[0]}–${activePlant.humidity[1]}%`,
      score: healthMetrics.humidity,
      icon: Wind,
      iconColor: 'text-cyan-600 dark:text-cyan-400',
    },
    {
      label: 'Sunlight Intensity',
      value: `${Math.round(effectiveSensors.lux).toLocaleString()} Lux`,
      target: `${(activePlant.lux[0] / 1000).toFixed(0)}k–${(activePlant.lux[1] / 1000).toFixed(0)}k Lux`,
      score: healthMetrics.lux,
      icon: Sun,
      iconColor: 'text-yellow-600 dark:text-yellow-400',
    },
    {
      label: 'Soil pH',
      value: effectiveSensors.ph.toFixed(1),
      target: `${activePlant.ph[0]}–${activePlant.ph[1]}`,
      score: healthMetrics.ph,
      icon: FlaskConical,
      iconColor: 'text-purple-600 dark:text-purple-400',
    },
    {
      label: 'Soil EC',
      value: `${effectiveSensors.ec.toFixed(1)} mS/cm`,
      target: `${activePlant.ec[0]}–${activePlant.ec[1]} mS/cm`,
      score: healthMetrics.ec,
      icon: Zap,
      iconColor: 'text-teal-600 dark:text-teal-400',
    },
  ];

  return (
    <div className="min-h-screen flex bg-[#F4F8F6] dark:bg-[#0A0F0D] text-slate-900 dark:text-slate-100 transition-colors duration-200">
      {/* Mobile Sidebar Overlay */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Left Sidebar */}
      <aside
        className={`fixed lg:static inset-y-0 left-0 z-50 w-72 border-r border-emerald-200 dark:border-emerald-900/40 bg-white dark:bg-[#0D1411] flex flex-col transform transition-transform duration-200 ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="p-5 border-b border-emerald-100 dark:border-emerald-900/40 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-500/35 flex items-center justify-center text-[#10B981]">
              <Sprout className="w-6 h-6" />
            </div>
            <div>
              <div className="font-bold tracking-tight text-base whitespace-nowrap">
                AGROSMART <span className="text-[#10B981]">V2.5</span>
              </div>
              <span className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border border-emerald-500/30">
                <CheckCircle2 className="w-3 h-3" /> Installed App
              </span>
            </div>
          </div>
          <button
            onClick={() => setMobileMenuOpen(false)}
            className="lg:hidden p-1.5 text-slate-500 dark:text-slate-400 cursor-pointer"
            aria-label="Close navigation menu"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Real-time Plant Health Progress */}
        <div className="mx-4 mt-4 p-4 rounded-xl border border-emerald-200 dark:border-emerald-900/40 bg-[#F4F8F6] dark:bg-[#121A16]">
          <div className="flex items-center justify-between text-xs font-semibold mb-2">
            <span className="text-slate-600 dark:text-slate-400">Plant Health</span>
            <span className="text-[#10B981] font-mono tabular-nums">{healthMetrics.total} / 100</span>
          </div>
          <div className="w-full h-2.5 rounded-full bg-emerald-100 dark:bg-emerald-950/70 overflow-hidden">
            <div
              className="h-full bg-[#10B981] rounded-full transition-all duration-300"
              style={{ width: `${healthMetrics.total}%` }}
            />
          </div>
          <div className="mt-2 flex items-center justify-between text-xs">
            <span className="text-slate-600 dark:text-slate-400 truncate">{activePlant.name}</span>
            <span className={`font-bold ${grade.color}`}>{grade.label}</span>
          </div>
        </div>

        {/* Navigation Menu */}
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1" aria-label="Primary navigation">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id);
                  setMobileMenuOpen(false);
                }}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#10B981]/15 text-emerald-700 dark:text-[#10B981] border border-[#10B981]/30'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 hover:text-slate-900 dark:hover:text-slate-100 border border-transparent'
                }`}
              >
                <span className="flex items-center gap-3 truncate">
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </span>
                {item.badge && (
                  <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded shrink-0 ${item.badgeCls}`}>
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="px-5 py-3.5 border-t border-emerald-100 dark:border-emerald-900/40 text-xs text-slate-500 dark:text-slate-400">
          ESP32 &amp; Arduino UNO BLE Ready
        </div>
      </aside>

      {/* Main Content Shell */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Header Bar */}
        <header className="sticky top-0 z-30 border-b border-emerald-200 dark:border-emerald-900/40 bg-white/95 dark:bg-[#0D1411]/95 backdrop-blur px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 rounded-lg border border-emerald-200 dark:border-emerald-900/50 bg-[#F4F8F6] dark:bg-[#121A16] cursor-pointer"
              aria-label="Open navigation menu"
            >
              <Menu className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-emerald-200 dark:border-emerald-900/50 bg-[#F4F8F6] dark:bg-[#121A16]">
              <Leaf className="w-4 h-4 text-[#10B981] shrink-0" />
              <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 whitespace-nowrap">
                {currentLang.monitoring}:
              </span>
              <select
                value={selectedPlantId}
                onChange={(e) => setSelectedPlantId(e.target.value)}
                aria-label="Active monitored plant"
                className="bg-transparent text-sm font-semibold focus:outline-none cursor-pointer"
              >
                {plants.map((p) => (
                  <option key={p.id} value={p.id} className="bg-white dark:bg-[#121A16] text-slate-900 dark:text-white">
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* 22 Scheduled Languages of India + English */}
            <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-emerald-200 dark:border-emerald-900/50 bg-[#F4F8F6] dark:bg-[#121A16] text-xs">
              <Globe className="w-3.5 h-3.5 text-[#10B981] shrink-0" />
              <select
                value={langCode}
                onChange={(e) => setLangCode(e.target.value)}
                aria-label="Select Language"
                className="bg-transparent font-medium focus:outline-none max-w-[148px] cursor-pointer"
              >
                {LANGUAGES.map((l) => (
                  <option key={l.code} value={l.code} className="bg-white dark:bg-[#121A16] text-slate-900 dark:text-white">
                    {l.name} ({l.native})
                  </option>
                ))}
              </select>
            </div>

            {/* Bluetooth Connection Pill */}
            <button
              onClick={() => void connectBluetooth()}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold border whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                btStatus === 'connected'
                  ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-700 dark:text-emerald-300'
                  : btStatus === 'connecting'
                  ? 'bg-amber-500/20 border-amber-500/50 text-amber-700 dark:text-amber-300'
                  : 'border-emerald-200 dark:border-emerald-900/50 bg-[#F4F8F6] dark:bg-[#121A16] hover:border-[#10B981]'
              }`}
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  btStatus === 'connected'
                    ? 'bg-emerald-500 animate-pulse'
                    : btStatus === 'connecting'
                    ? 'bg-amber-400 animate-ping'
                    : 'bg-rose-500'
                }`}
              />
              {btStatus === 'connected' ? (
                <>
                  <BluetoothConnected className="w-3.5 h-3.5" />
                  <span>Connected to {btDeviceName}</span>
                </>
              ) : btStatus === 'connecting' ? (
                <>
                  <Bluetooth className="w-3.5 h-3.5" />
                  <span>Connecting...</span>
                </>
              ) : (
                <>
                  <BluetoothOff className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />
                  <span>Connect Bluetooth</span>
                </>
              )}
            </button>

            {/* Demo vs Live Mode Toggle */}
            <button
              onClick={() => setAppMode((m) => (m === 'demo' ? 'live' : 'demo'))}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border whitespace-nowrap shrink-0 cursor-pointer ${
                appMode === 'demo'
                  ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-700 dark:text-emerald-400'
                  : 'bg-cyan-500/15 border-cyan-500/40 text-cyan-700 dark:text-cyan-400'
              }`}
            >
              {appMode === 'demo' ? 'Demo Mode' : 'Live Bluetooth'}
            </button>

            {/* Hardware Wiring Modal Trigger */}
            <button
              onClick={() => setShowWiringModal(true)}
              className="p-2 rounded-lg border border-emerald-200 dark:border-emerald-900/50 bg-[#F4F8F6] dark:bg-[#121A16] hover:border-[#10B981] cursor-pointer"
              title="Hardware Wiring Diagram"
              aria-label="Hardware Wiring Diagram"
            >
              <Cpu className="w-4 h-4 text-[#10B981]" />
            </button>

            {/* Dark/Light Theme Toggle */}
            <button
              onClick={() => setDarkMode((d) => !d)}
              className="p-2 rounded-lg border border-emerald-200 dark:border-emerald-900/50 bg-[#F4F8F6] dark:bg-[#121A16] hover:border-[#10B981] cursor-pointer"
              title="Toggle Dark / Light Theme"
              aria-label="Toggle Dark or Light Theme"
            >
              {darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-700" />}
            </button>
          </div>
        </header>

        {/* Active View Viewport */}
        <main className="flex-1 p-4 md:p-6 max-w-7xl w-full mx-auto space-y-6">
          {/* 1. HOME DASHBOARD */}
          {activeTab === 'dashboard' && (
            <div className="space-y-6">
              <section className="rounded-xl border border-emerald-200 dark:border-emerald-900/40 bg-white dark:bg-[#121A16] p-6">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
                  <div>
                    <p className="text-xs font-semibold text-emerald-700 dark:text-[#10B981]">
                      {activePlant.name} ({activePlant.scientific}) · Status:{' '}
                      {overallNormal ? currentLang.normal : currentLang.attention}
                    </p>
                    <h1 className="text-2xl md:text-3xl font-bold tracking-tight mt-1 text-balance">
                      {currentLang.welcome}
                    </h1>
                    <p className="mt-1.5 text-sm max-w-2xl text-slate-600 dark:text-slate-400">
                      Real-time microclimate telemetry, requirement detection, and automated BLE irrigation calibrated for{' '}
                      <strong className="text-slate-900 dark:text-slate-100">{activePlant.name}</strong>.
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2.5 shrink-0">
                    <button
                      onClick={() => setActiveTab('detector')}
                      className="px-4 py-2.5 rounded-lg bg-[#10B981] hover:bg-emerald-600 text-slate-950 font-semibold text-sm flex items-center gap-2 whitespace-nowrap cursor-pointer"
                    >
                      <Activity className="w-4 h-4" /> Check Requirement Detector
                    </button>
                    <button
                      onClick={() => setActiveTab('irrigation')}
                      className="px-4 py-2.5 rounded-lg border border-emerald-200 dark:border-emerald-900/50 bg-[#F4F8F6] dark:bg-[#0A0F0D] hover:border-[#10B981] font-semibold text-sm flex items-center gap-2 whitespace-nowrap cursor-pointer"
                    >
                      <Droplets className="w-4 h-4 text-cyan-600 dark:text-cyan-400" /> Water Supply &amp; Pump
                    </button>
                    <button
                      onClick={() => setActiveTab('plants')}
                      className="px-4 py-2.5 rounded-lg border border-emerald-200 dark:border-emerald-900/50 bg-[#F4F8F6] dark:bg-[#0A0F0D] hover:border-[#10B981] font-semibold text-sm flex items-center gap-2 whitespace-nowrap cursor-pointer"
                    >
                      <Leaf className="w-4 h-4 text-[#10B981]" /> Change Plant
                    </button>
                  </div>
                </div>
              </section>

              {/* 6 Live Sensor Metric Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                {metricCards.map((m) => {
                  const Icon = m.icon;
                  const ok = m.score === 100;
                  return (
                    <article
                      key={m.label}
                      className="rounded-xl border border-emerald-200 dark:border-emerald-900/40 bg-white dark:bg-[#121A16] p-5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-3">
                          <div className={`p-2.5 rounded-lg bg-[#F4F8F6] dark:bg-[#0A0F0D] ${m.iconColor}`}>
                            <Icon className="w-5 h-5" />
                          </div>
                          <div>
                            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">{m.label}</p>
                            <p className="text-2xl font-bold font-mono tabular-nums tracking-tight mt-0.5">
                              {m.value}
                            </p>
                          </div>
                        </div>
                        <span
                          className={`text-xs font-semibold ${
                            ok ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600 dark:text-amber-400'
                          }`}
                        >
                          {ok ? '● Optimal' : '▲ Check'}
                        </span>
                      </div>

                      <div className="mt-4">
                        <div className="flex justify-between text-xs mb-1.5">
                          <span className="text-slate-500 dark:text-slate-400">Target: {m.target}</span>
                          <span className="font-mono tabular-nums font-semibold text-[#10B981]">{m.score}%</span>
                        </div>
                        <div className="w-full h-1.5 rounded-full bg-emerald-100 dark:bg-emerald-950/70 overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all duration-300 ${
                              ok ? 'bg-[#10B981]' : 'bg-amber-500'
                            }`}
                            style={{ width: `${m.score}%` }}
                          />
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>

              {/* Auto-Shuffled Student Team & Inspirational Mentors */}
              <section className="rounded-xl border border-emerald-200 dark:border-emerald-900/40 bg-white dark:bg-[#121A16] p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="space-y-1.5">
                  <p className="text-xs font-semibold text-emerald-700 dark:text-[#10B981]">
                    Student Innovators (Auto-Shuffled Order)
                  </p>
                  <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                    {shuffledStudents.map((name, idx) => `${idx + 1}. ${name}`).join(' · ')}
                  </p>
                  <p className="text-xs text-slate-600 dark:text-slate-400">
                    Inspired by Principal <strong className="text-slate-900 dark:text-slate-200">{INSPIRATIONAL_MENTORS.principal}</strong> &amp; Teachers{' '}
                    <strong className="text-slate-900 dark:text-slate-200">{INSPIRATIONAL_MENTORS.teachers.join(', ')}</strong>
                  </p>
                </div>
                <button
                  onClick={() => setActiveTab('about')}
                  className="px-3.5 py-2 rounded-lg border border-emerald-200 dark:border-emerald-900/50 bg-[#F4F8F6] dark:bg-[#0A0F0D] hover:border-[#10B981] text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
                >
                  View Team &amp; Mentors
                </button>
              </section>
            </div>
          )}

          {/* 2. SELECT YOUR PLANT */}
          {activeTab === 'plants' && (
            <div className="space-y-6">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-bold tracking-tight">Select Your Plant</h2>
                  <p className="text-sm text-slate-600 dark:text-slate-400">
                    Choose from {plants.length} pre-configured botanical profiles or add a custom plant.
                  </p>
                </div>
                <button
                  onClick={() => setShowAddPlantModal(true)}
                  className="px-4 py-2.5 rounded-lg bg-[#10B981] hover:bg-emerald-600 text-slate-950 font-semibold text-sm inline-flex items-center gap-2 whitespace-nowrap cursor-pointer"
                >
                  <Plus className="w-4 h-4" /> Add Custom Plant
                </button>
              </div>

              <div className="flex flex-col lg:flex-row gap-3">
                <div className="flex items-center gap-2 px-3.5 py-2 rounded-lg border border-emerald-200 dark:border-emerald-900/40 bg-white dark:bg-[#121A16] flex-1">
                  <Search className="w-4 h-4 text-slate-400 shrink-0" />
                  <input
                    type="text"
                    value={plantSearch}
                    onChange={(e) => setPlantSearch(e.target.value)}
                    placeholder="Search plants by common or scientific name..."
                    className="bg-transparent w-full text-sm focus:outline-none"
                  />
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {PLANT_CATEGORIES.map((cat) => (
                    <button
                      key={cat}
                      onClick={() => setPlantCategory(cat)}
                      className={`px-3 py-1.5 rounded-full text-xs font-semibold border whitespace-nowrap cursor-pointer transition-colors ${
                        plantCategory === cat
                          ? 'bg-[#10B981] text-slate-950 border-[#10B981]'
                          : 'border-emerald-200 dark:border-emerald-900/40 bg-white dark:bg-[#121A16] text-slate-600 dark:text-slate-400 hover:border-[#10B981]'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              {filteredPlants.length === 0 ? (
                <div className="rounded-xl border border-emerald-200 dark:border-emerald-900/40 bg-white dark:bg-[#121A16] p-8 text-center">
                  <p className="text-sm text-slate-600 dark:text-slate-400">
                    No plants match &ldquo;{plantSearch}&rdquo;. Try clearing your filter or add a custom plant.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                  {filteredPlants.map((plant) => {
                    const isSelected = plant.id === selectedPlantId;
                    return (
                      <article
                        key={plant.id}
                        className={`rounded-xl border p-5 flex flex-col justify-between bg-white dark:bg-[#121A16] ${
                          isSelected
                            ? 'border-[#10B981] ring-1 ring-[#10B981]/40'
                            : 'border-emerald-200 dark:border-emerald-900/40'
                        }`}
                      >
                        <div>
                          <div className="text-xs text-emerald-700 dark:text-[#10B981] font-medium">
                            {plant.category} · <span className="italic text-slate-500 dark:text-slate-400">{plant.scientific}</span>
                          </div>
                          <h3 className="text-lg font-bold mt-1">{plant.name}</h3>

                          <div className="grid grid-cols-2 gap-y-1.5 gap-x-3 mt-4 py-3 border-y border-emerald-100 dark:border-emerald-900/40 text-xs font-mono tabular-nums">
                            <div>
                              <span className="text-slate-500 dark:text-slate-400">Moisture:</span>{' '}
                              <strong>{plant.moisture[0]}–{plant.moisture[1]}%</strong>
                            </div>
                            <div>
                              <span className="text-slate-500 dark:text-slate-400">Temp:</span>{' '}
                              <strong>{plant.temp[0]}–{plant.temp[1]}°C</strong>
                            </div>
                            <div>
                              <span className="text-slate-500 dark:text-slate-400">Sunlight:</span>{' '}
                              <strong>{(plant.lux[0] / 1000).toFixed(0)}k–{(plant.lux[1] / 1000).toFixed(0)}k Lux</strong>
                            </div>
                            <div>
                              <span className="text-slate-500 dark:text-slate-400">Soil pH:</span>{' '}
                              <strong>{plant.ph[0]}–{plant.ph[1]}</strong>
                            </div>
                          </div>

                          <p className="mt-3 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                            <strong className="text-emerald-700 dark:text-[#10B981]">Botanical Fact:</strong> {plant.fact}
                          </p>
                        </div>

                        <button
                          onClick={() => {
                            setSelectedPlantId(plant.id);
                            setActiveTab('dashboard');
                          }}
                          className={`mt-4 w-full py-2.5 rounded-lg font-semibold text-sm flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer ${
                            isSelected
                              ? 'bg-emerald-500/15 text-emerald-700 dark:text-[#10B981] border border-[#10B981]/40'
                              : 'bg-[#10B981] hover:bg-emerald-600 text-slate-950'
                          }`}
                        >
                          {isSelected ? <Check className="w-4 h-4" /> : <Sprout className="w-4 h-4" />}
                          {isSelected ? `Monitoring ${plant.name}` : `Monitor ${plant.name}`}
                        </button>
                      </article>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* 3. REQUIREMENT DETECTOR */}
          {activeTab === 'detector' && (
            <div className="space-y-6">
              <section className="rounded-xl border border-emerald-200 dark:border-emerald-900/40 bg-white dark:bg-[#121A16] p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-3 text-xs font-semibold">
                    <span className="text-emerald-700 dark:text-[#10B981]">CORE DETECTOR</span>
                    <span aria-hidden="true" className="text-slate-400">·</span>
                    <span
                      className={
                        overallNormal
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : 'text-rose-600 dark:text-rose-400'
                      }
                    >
                      STATUS: {overallNormal ? currentLang.normal : currentLang.attention}
                    </span>
                  </div>
                  <h2 className="text-2xl font-bold mt-1">Requirement Detector — {activePlant.name}</h2>
                  <p className="text-sm text-slate-600 dark:text-slate-400">
                    Compares live sensor readings against {activePlant.name} biological target ranges.
                  </p>
                </div>

                <button
                  onClick={() => {
                    setSimEnabled((prev) => !prev);
                    setSimSensors({ ...sensors });
                  }}
                  className={`px-4 py-2.5 rounded-lg text-sm font-semibold border flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer ${
                    simEnabled
                      ? 'bg-[#10B981] text-slate-950 border-[#10B981]'
                      : 'border-emerald-200 dark:border-emerald-900/50 bg-[#F4F8F6] dark:bg-[#0A0F0D] hover:border-[#10B981]'
                  }`}
                >
                  <Sliders className="w-4 h-4" />
                  {simEnabled ? 'Simulation Lab: Active' : 'Student Simulation Lab'}
                </button>
              </section>

              {/* Student Simulation Lab */}
              {simEnabled && (
                <section className="rounded-xl border border-[#10B981]/50 bg-white dark:bg-[#121A16] p-5 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h3 className="font-bold text-lg flex items-center gap-2">
                        <Sliders className="w-4 h-4 text-[#10B981]" />
                        Interactive Student Simulation Lab
                      </h3>
                      <p className="text-xs text-slate-600 dark:text-slate-400">
                        Adjust sliders to test environmental stress on {activePlant.name} (Simulated Health:{' '}
                        <strong className="font-mono tabular-nums text-[#10B981]">{healthMetrics.total}/100</strong>).
                      </p>
                    </div>
                    <button
                      onClick={() => setSimSensors({ ...sensors })}
                      className="px-3 py-1.5 rounded-lg border border-emerald-200 dark:border-emerald-900/50 bg-[#F4F8F6] dark:bg-[#0A0F0D] text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" /> Reset to Live
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {(
                      [
                        { key: 'moisture', label: 'Soil Moisture (%)', min: 0, max: 100, step: 1 },
                        { key: 'temp', label: 'Temperature (°C)', min: 0, max: 50, step: 0.5 },
                        { key: 'humidity', label: 'Air Humidity (%)', min: 0, max: 100, step: 1 },
                        { key: 'lux', label: 'Sunlight Intensity (Lux)', min: 0, max: 80000, step: 500 },
                        { key: 'ph', label: 'Soil pH', min: 3.5, max: 9.5, step: 0.1 },
                        { key: 'ec', label: 'Soil EC (mS/cm)', min: 0.1, max: 5.0, step: 0.1 },
                      ] as const
                    ).map((slider) => (
                      <div
                        key={slider.key}
                        className="p-3.5 rounded-lg border border-emerald-100 dark:border-emerald-900/40 bg-[#F4F8F6] dark:bg-[#0A0F0D]"
                      >
                        <div className="flex justify-between text-xs font-semibold mb-2">
                          <span>{slider.label}</span>
                          <span className="font-mono tabular-nums text-[#10B981]">{simSensors[slider.key]}</span>
                        </div>
                        <input
                          type="range"
                          min={slider.min}
                          max={slider.max}
                          step={slider.step}
                          value={simSensors[slider.key]}
                          onChange={(e) =>
                            setSimSensors((prev) => ({
                              ...prev,
                              [slider.key]: parseFloat(e.target.value),
                            }))
                          }
                          className="w-full accent-[#10B981] cursor-pointer"
                        />
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {/* Actionable Diagnostic Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {diagnostics.map((d) => {
                  const done = !!completedAdvice[d.key];
                  return (
                    <article
                      key={d.key}
                      className="rounded-xl border border-emerald-200 dark:border-emerald-900/40 bg-white dark:bg-[#121A16] p-5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-2">
                            {d.ok ? (
                              <CheckCircle2 className="w-5 h-5 text-[#10B981] shrink-0" />
                            ) : (
                              <AlertTriangle className="w-5 h-5 text-amber-500 dark:text-amber-400 shrink-0" />
                            )}
                            <h3 className="font-bold">{d.label}</h3>
                          </div>
                          <p className="text-xs mt-1 text-slate-600 dark:text-slate-400 font-mono tabular-nums">
                            Reading: <strong className="text-slate-900 dark:text-slate-100">{d.value}</strong> · Target:{' '}
                            {d.target}
                          </p>
                        </div>

                        <span
                          className={`text-xs font-bold whitespace-nowrap ${
                            d.ok ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600 dark:text-amber-400'
                          }`}
                        >
                          {d.ok ? 'NORMAL' : d.low ? 'TOO LOW' : 'TOO HIGH'}
                        </span>
                      </div>

                      <p className={`mt-3 text-sm leading-relaxed ${done ? 'line-through opacity-50' : ''}`}>
                        {d.advice}
                      </p>

                      {!d.ok && (
                        <label className="mt-4 inline-flex items-center gap-2 text-xs font-semibold text-emerald-700 dark:text-[#10B981] cursor-pointer">
                          <input
                            type="checkbox"
                            checked={done}
                            onChange={() =>
                              setCompletedAdvice((prev) => ({ ...prev, [d.key]: !prev[d.key] }))
                            }
                            className="rounded accent-[#10B981]"
                          />
                          Mark Completed
                        </label>
                      )}
                    </article>
                  );
                })}
              </div>
            </div>
          )}

          {/* 4. WATER SUPPLY & IRRIGATION */}
          {activeTab === 'irrigation' && (
            <IrrigationView
              activePlant={activePlant}
              sensors={sensors}
              irrigationMode={irrigationMode}
              setIrrigationMode={setIrrigationMode}
              reservoirLiters={reservoirLiters}
              onRefillReservoir={() => setReservoirLiters(200)}
              waterSource={waterSource}
              setWaterSource={setWaterSource}
              pumpActive={pumpActive}
              onToggleManualPump={() => {
                const next = !pumpActive;
                setPumpActive(next);
                void sendBluetoothCommand(next ? 'PUMP_ON' : 'PUMP_OFF');
              }}
              pulseSecondsLeft={pulseSecondsLeft}
              onTriggerWaterPulse={triggerWaterPulse}
              litersSaved={litersSaved}
              onSendCommand={(cmd) => void sendBluetoothCommand(cmd)}
            />
          )}

          {/* 5. SENSOR MONITORING & BLUETOOTH SERIAL TERMINAL */}
          {activeTab === 'terminal' && (
            <BluetoothTerminalView
              btStatus={btStatus}
              onConnectBluetooth={() => void connectBluetooth()}
              sensors={sensors}
              terminalLogs={terminalLogs}
              onClearLogs={() => setTerminalLogs([])}
              onExportLogs={exportLogs}
              onSendCommand={(cmd) => void sendBluetoothCommand(cmd)}
              onSimulatePacket={parseSensorLine}
            />
          )}

          {/* 6. PLANT HEALTH REPORT */}
          {activeTab === 'report' && (
            <HealthReportView
              activePlant={activePlant}
              sensors={effectiveSensors}
              healthMetrics={healthMetrics}
            />
          )}

          {/* 7. PLANT CARE ASSISTANT */}
          {activeTab === 'assistant' && (
            <PlantCareAssistantView
              activePlant={activePlant}
              sensors={effectiveSensors}
              healthScore={healthMetrics.total}
              currentLang={currentLang}
              issueLabels={issueList.map((i) => `${i.label} (${i.low ? 'low' : 'high'})`)}
            />
          )}

          {/* 8. LEARN TO GROW */}
          {activeTab === 'learn' && <LearnToGrowView />}

          {/* 9. ABOUT OUR PROJECT */}
          {activeTab === 'about' && (
            <AboutProjectView
              students={shuffledStudents}
              onReshuffle={() => setShuffledStudents((prev) => shuffleTeamMembers(prev))}
            />
          )}
        </main>
      </div>

      {/* Modals */}
      <HardwareWiringModal open={showWiringModal} onClose={() => setShowWiringModal(false)} />
      <AddCustomPlantModal
        open={showAddPlantModal}
        onClose={() => setShowAddPlantModal(false)}
        onAddPlant={(newPlant) => {
          setPlants((prev) => [newPlant, ...prev]);
          setSelectedPlantId(newPlant.id);
        }}
      />
    </div>
  );
}
