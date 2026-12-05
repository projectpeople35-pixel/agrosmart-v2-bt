export type PlantCategory =
  | 'All'
  | 'Vegetable'
  | 'Herb'
  | 'Flowering'
  | 'Indoor Foliage'
  | 'Medicinal'
  | 'Succulent';

export interface PlantProfile {
  id: string;
  name: string;
  scientific: string;
  category: Exclude<PlantCategory, 'All'>;
  moisture: [number, number];
  temp: [number, number];
  humidity: [number, number];
  lux: [number, number];
  ph: [number, number];
  ec: [number, number];
  fact: string;
}

export interface SensorReadings {
  moisture: number;
  temp: number;
  humidity: number;
  lux: number;
  ph: number;
  ec: number;
}

export interface LanguageOption {
  code: string;
  name: string;
  native: string;
  welcome: string;
  monitoring: string;
  normal: string;
  attention: string;
}

export type WaterSourceKey = 'Rainwater' | 'Municipal' | 'Borewell';

export interface TerminalLogEntry {
  id: string;
  time: string;
  dir: 'RX' | 'TX' | 'SYS' | 'ERR';
  text: string;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'bot';
  text: string;
  isError?: boolean;
}

export interface DiagnosticItem {
  key: keyof SensorReadings;
  label: string;
  value: string;
  target: string;
  low: boolean;
  high: boolean;
  ok: boolean;
  advice: string;
}

export interface BleGattCharacteristic {
  startNotifications: () => Promise<BleGattCharacteristic>;
  writeValue: (value: BufferSource) => Promise<void>;
  addEventListener: (
    type: string,
    listener: (event: Event & { target: { value: DataView } }) => void
  ) => void;
}

export interface BleGattService {
  getCharacteristic: (uuid: string) => Promise<BleGattCharacteristic>;
}

export interface BleGattServer {
  connected: boolean;
  connect: () => Promise<BleGattServer>;
  disconnect: () => void;
  getPrimaryService: (uuid: string) => Promise<BleGattService>;
}

export interface BleDevice {
  name?: string;
  gatt?: BleGattServer;
  addEventListener: (type: string, listener: () => void) => void;
}

export interface WebBluetoothNavigator extends Navigator {
  bluetooth?: {
    requestDevice: (options: {
      acceptAllDevices?: boolean;
      optionalServices?: string[];
    }) => Promise<BleDevice>;
  };
}

export interface SpeechRecognitionInstance {
  lang: string;
  interimResults: boolean;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
}

export interface SpeechWindow extends Window {
  SpeechRecognition?: new () => SpeechRecognitionInstance;
  webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
}
