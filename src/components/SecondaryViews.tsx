import React, { useState, useRef, useEffect } from 'react';
import {
  Waves,
  RefreshCw,
  Zap,
  Play,
  Square,
  ShieldCheck,
  Bluetooth,
  Download,
  Terminal,
  Trash2,
  Send,
  Printer,
  Bot,
  Volume2,
  Mic,
  MicOff,
  BookOpen,
  Award,
  Cpu,
  Globe,
  Users,
  Loader2,
  AlertCircle,
} from 'lucide-react';
import {
  INSPIRATIONAL_MENTORS,
  QUIZ_QUESTIONS,
  SCIENCE_LESSONS,
  WATER_SOURCES,
  getGrade,
} from '../data/agrosmart';
import type {
  ChatMessage,
  LanguageOption,
  PlantProfile,
  SensorReadings,
  TerminalLogEntry,
  WaterSourceKey,
} from '../types/agrosmart';

interface IrrigationViewProps {
  activePlant: PlantProfile;
  sensors: SensorReadings;
  irrigationMode: 'auto' | 'manual';
  setIrrigationMode: (mode: 'auto' | 'manual') => void;
  reservoirLiters: number;
  onRefillReservoir: () => void;
  waterSource: WaterSourceKey;
  setWaterSource: (src: WaterSourceKey) => void;
  pumpActive: boolean;
  onToggleManualPump: () => void;
  pulseSecondsLeft: number;
  onTriggerWaterPulse: () => void;
  litersSaved: number;
  onSendCommand: (cmd: string) => void;
}

export function IrrigationView({
  activePlant,
  sensors,
  irrigationMode,
  setIrrigationMode,
  reservoirLiters,
  onRefillReservoir,
  waterSource,
  setWaterSource,
  pumpActive,
  onToggleManualPump,
  pulseSecondsLeft,
  onTriggerWaterPulse,
  litersSaved,
  onSendCommand,
}: IrrigationViewProps) {
  const tankPct = Math.round((reservoirLiters / 200) * 100);
  const rootHealthOk = sensors.moisture <= activePlant.moisture[1] && sensors.moisture >= activePlant.moisture[0];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Water Supply &amp; Irrigation</h2>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Automated moisture-driven relay control and reservoir water quality management.
          </p>
        </div>
        <div className="inline-flex p-1 rounded-lg border border-emerald-200 dark:border-emerald-900/50 bg-white dark:bg-[#121A16]">
          {(['auto', 'manual'] as const).map((m) => (
            <button
              key={m}
              onClick={() => {
                setIrrigationMode(m);
                onSendCommand(m === 'auto' ? 'AUTO' : 'MANUAL');
              }}
              className={`px-4 py-1.5 rounded-md text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                irrigationMode === m
                  ? 'bg-[#10B981] text-slate-950'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {m === 'auto' ? 'Smart Auto' : 'Manual Mode'}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Card 1: Water Reservoir Tank */}
        <section className="rounded-xl border border-emerald-200 dark:border-emerald-900/40 bg-white dark:bg-[#121A16] p-5 flex flex-col justify-between gap-4">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold flex items-center gap-2">
                <Waves className="w-5 h-5 text-cyan-500 dark:text-cyan-400" />
                Water Reservoir Tank
              </h3>
              <span className="text-xs font-mono tabular-nums text-cyan-700 dark:text-cyan-400">
                {reservoirLiters.toFixed(1)} / 200 L
              </span>
            </div>

            <div className="h-36 w-full rounded-lg border border-cyan-300 dark:border-cyan-500/30 bg-cyan-50 dark:bg-[#0A0F0D] relative overflow-hidden flex items-end">
              <div
                className="w-full bg-gradient-to-t from-cyan-500/75 to-emerald-400/55 transition-all duration-300"
                style={{ height: `${tankPct}%` }}
              />
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-white">
                  {tankPct}%
                </span>
                <span className="text-xs font-mono tabular-nums text-slate-700 dark:text-slate-200">
                  TDS: {WATER_SOURCES[waterSource].ppm} PPM
                </span>
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold block mb-1.5 text-slate-600 dark:text-slate-400">
                Water Source
              </label>
              <select
                value={waterSource}
                onChange={(e) => setWaterSource(e.target.value as WaterSourceKey)}
                className="w-full px-3 py-2 rounded-lg border border-emerald-200 dark:border-emerald-900/50 bg-[#F4F8F6] dark:bg-[#0A0F0D] text-sm focus:outline-none focus:border-[#10B981]"
              >
                {(Object.keys(WATER_SOURCES) as WaterSourceKey[]).map((src) => (
                  <option key={src} value={src}>
                    {WATER_SOURCES[src].label} ({WATER_SOURCES[src].ppm} PPM)
                  </option>
                ))}
              </select>
              <p className="text-xs mt-1.5 text-slate-600 dark:text-slate-400">
                {WATER_SOURCES[waterSource].note}
              </p>
            </div>
          </div>

          <button
            onClick={onRefillReservoir}
            className="w-full py-2.5 px-4 rounded-lg border border-cyan-500/40 bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-800 dark:text-cyan-300 font-semibold text-sm flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" /> Refill Reservoir
          </button>
        </section>

        {/* Card 2: Irrigation Pump & Relay */}
        <section className="rounded-xl border border-emerald-200 dark:border-emerald-900/40 bg-white dark:bg-[#121A16] p-5 flex flex-col justify-between gap-4">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold flex items-center gap-2">
                <Zap className="w-5 h-5 text-[#10B981]" />
                Irrigation Pump &amp; Relay
              </h3>
              <span
                className={`text-xs font-mono font-semibold ${
                  pumpActive ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                {pumpActive ? 'RELAY HIGH' : 'RELAY LOW'}
              </span>
            </div>

            <div className="divide-y divide-emerald-100 dark:divide-emerald-900/40 text-sm">
              <div className="py-2.5 flex justify-between">
                <span className="text-slate-600 dark:text-slate-400">Relay Pin</span>
                <span className="font-mono">GPIO 26 / D7</span>
              </div>
              <div className="py-2.5 flex justify-between">
                <span className="text-slate-600 dark:text-slate-400">Current Soil Moisture</span>
                <span className="font-mono font-bold text-[#10B981] tabular-nums">{sensors.moisture.toFixed(1)}%</span>
              </div>
              <div className="py-2.5 flex justify-between">
                <span className="text-slate-600 dark:text-slate-400">Target ({activePlant.name})</span>
                <span className="font-mono tabular-nums">
                  {activePlant.moisture[0]}–{activePlant.moisture[1]}%
                </span>
              </div>
              <div className="py-2.5 flex justify-between">
                <span className="text-slate-600 dark:text-slate-400">Flow Rate</span>
                <span className="font-mono tabular-nums">{pumpActive ? '1.8 L/min' : '0.0 L/min'}</span>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <button
              onClick={onTriggerWaterPulse}
              disabled={pulseSecondsLeft > 0}
              className="w-full py-2.5 px-4 rounded-lg bg-[#10B981] hover:bg-emerald-600 disabled:opacity-60 text-slate-950 font-semibold text-sm flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
            >
              <Play className="w-4 h-4" />
              {pulseSecondsLeft > 0
                ? `Smart Water Pulse (${pulseSecondsLeft}s)`
                : 'Trigger Smart Water Pulse (15s)'}
            </button>

            {irrigationMode === 'manual' && (
              <button
                onClick={onToggleManualPump}
                className="w-full py-2 px-4 rounded-lg border border-emerald-200 dark:border-emerald-900/50 bg-[#F4F8F6] dark:bg-[#0A0F0D] text-xs font-semibold flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
              >
                <Square className="w-3.5 h-3.5" />
                {pumpActive ? 'Stop Pump (PUMP_OFF)' : 'Start Pump (PUMP_ON)'}
              </button>
            )}
          </div>
        </section>

        {/* Card 3: Water Conservation Impact */}
        <section className="rounded-xl border border-emerald-200 dark:border-emerald-900/40 bg-white dark:bg-[#121A16] p-5 flex flex-col justify-between gap-4">
          <div className="space-y-4">
            <h3 className="font-bold flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-[#10B981]" />
              Water Conservation Impact
            </h3>

            <div className="divide-y divide-emerald-100 dark:divide-emerald-900/40">
              <div className="py-3">
                <p className="text-xs text-slate-600 dark:text-slate-400">Freshwater Saved vs. Flood Irrigation</p>
                <p className="text-3xl font-bold font-mono tabular-nums text-[#10B981] mt-1">
                  {litersSaved.toFixed(1)} L
                </p>
              </div>
              <div className="py-3">
                <p className="text-xs text-slate-600 dark:text-slate-400">Surface Runoff Reduction</p>
                <p className="text-2xl font-bold font-mono tabular-nums text-cyan-600 dark:text-cyan-400 mt-1">68%</p>
              </div>
              <div className="py-3">
                <p className="text-xs text-slate-600 dark:text-slate-400">Root Health Status</p>
                <p
                  className={`text-sm font-semibold mt-1 ${
                    rootHealthOk ? 'text-emerald-700 dark:text-emerald-300' : 'text-amber-600 dark:text-amber-400'
                  }`}
                >
                  {rootHealthOk
                    ? 'Optimal Root Oxygenation'
                    : sensors.moisture < activePlant.moisture[0]
                    ? 'Needs Hydration Pulse'
                    : 'Moisture Saturation Warning'}
                </p>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

interface TerminalViewProps {
  btStatus: 'disconnected' | 'connecting' | 'connected';
  onConnectBluetooth: () => void;
  sensors: SensorReadings;
  terminalLogs: TerminalLogEntry[];
  onClearLogs: () => void;
  onExportLogs: (format: 'csv' | 'txt') => void;
  onSendCommand: (cmd: string) => void;
  onSimulatePacket: (line: string) => void;
}

export function BluetoothTerminalView({
  btStatus,
  onConnectBluetooth,
  sensors,
  terminalLogs,
  onClearLogs,
  onExportLogs,
  onSendCommand,
  onSimulatePacket,
}: TerminalViewProps) {
  const [autoScroll, setAutoScroll] = useState(true);
  const [cmdInput, setCmdInput] = useState('');
  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (autoScroll && endRef.current) {
      endRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [terminalLogs, autoScroll]);

  const telemetryStrip = [
    { label: 'Moisture', value: `${sensors.moisture.toFixed(1)}%` },
    { label: 'Temp', value: `${sensors.temp.toFixed(1)}°C` },
    { label: 'Humidity', value: `${sensors.humidity.toFixed(0)}%` },
    { label: 'Sunlight', value: `${Math.round(sensors.lux).toLocaleString()} Lux` },
    { label: 'Soil pH', value: sensors.ph.toFixed(1) },
    { label: 'Soil EC', value: `${sensors.ec.toFixed(1)} mS/cm` },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Sensor Monitoring &amp; Bluetooth Terminal</h2>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Stream ESP32 BLE UART / HM-10 / HC-06 serial packets directly into live dashboard gauges.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={onConnectBluetooth}
            className="px-4 py-2 rounded-lg bg-[#10B981] hover:bg-emerald-600 text-slate-950 font-semibold text-sm flex items-center gap-2 whitespace-nowrap cursor-pointer"
          >
            <Bluetooth className="w-4 h-4" />
            {btStatus === 'connected' ? 'Disconnect BLE' : 'Connect BLE Serial'}
          </button>
          <button
            onClick={() => onExportLogs('csv')}
            className="px-3 py-2 rounded-lg border border-emerald-200 dark:border-emerald-900/50 bg-white dark:bg-[#121A16] text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" /> Export CSV
          </button>
          <button
            onClick={() => onExportLogs('txt')}
            className="px-3 py-2 rounded-lg border border-emerald-200 dark:border-emerald-900/50 bg-white dark:bg-[#121A16] text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" /> Export TXT
          </button>
        </div>
      </div>

      {/* Telemetry Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {telemetryStrip.map((item) => (
          <div
            key={item.label}
            className="rounded-xl border border-emerald-200 dark:border-emerald-900/40 bg-white dark:bg-[#121A16] p-3"
          >
            <p className="text-xs text-slate-500 dark:text-slate-400">{item.label}</p>
            <p className="text-lg font-bold font-mono tabular-nums text-[#10B981] mt-0.5">{item.value}</p>
          </div>
        ))}
      </div>

      {/* Serial Console */}
      <div className="rounded-xl border border-emerald-200 dark:border-emerald-900/40 bg-white dark:bg-[#121A16] overflow-hidden">
        <div className="px-4 py-3 border-b border-emerald-100 dark:border-emerald-900/40 flex flex-wrap items-center justify-between gap-2 bg-slate-50 dark:bg-[#0D1411]">
          <div className="flex items-center gap-2 text-xs font-mono">
            <Terminal className="w-4 h-4 text-[#10B981]" />
            <span>Serial Console (9600 / 115200 baud)</span>
          </div>
          <div className="flex items-center gap-4">
            <label className="flex items-center gap-1.5 text-xs cursor-pointer">
              <input
                type="checkbox"
                checked={autoScroll}
                onChange={(e) => setAutoScroll(e.target.checked)}
                className="accent-[#10B981]"
              />
              Auto-scroll
            </label>
            <button
              onClick={onClearLogs}
              className="text-xs font-medium text-rose-600 dark:text-rose-400 hover:underline flex items-center gap-1 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" /> Clear Log
            </button>
          </div>
        </div>

        <div className="h-72 overflow-y-auto p-4 font-mono text-xs bg-[#060908] text-slate-200 space-y-1.5">
          {terminalLogs.length === 0 ? (
            <p className="text-slate-500">Serial log cleared. Send STATUS or stream BLE packets to inspect traffic.</p>
          ) : (
            terminalLogs.map((log) => (
              <div key={log.id} className="flex gap-2.5">
                <span className="text-slate-500 shrink-0 tabular-nums">[{log.time}]</span>
                <span
                  className={`font-semibold shrink-0 w-7 ${
                    log.dir === 'RX'
                      ? 'text-emerald-400'
                      : log.dir === 'TX'
                      ? 'text-cyan-400'
                      : log.dir === 'ERR'
                      ? 'text-rose-400'
                      : 'text-amber-400'
                  }`}
                >
                  {log.dir}
                </span>
                <span className="break-all">{log.text}</span>
              </div>
            ))
          )}
          <div ref={endRef} />
        </div>

        <div className="p-4 border-t border-emerald-100 dark:border-emerald-900/40 space-y-3">
          <div className="flex flex-wrap gap-2">
            {(['STATUS', 'PUMP_ON', 'PUMP_OFF', 'AUTO'] as const).map((cmd) => (
              <button
                key={cmd}
                onClick={() => onSendCommand(cmd)}
                className="px-2.5 py-1 rounded-md border border-emerald-200 dark:border-emerald-900/50 bg-[#F4F8F6] dark:bg-[#0A0F0D] text-xs font-mono hover:border-[#10B981] cursor-pointer"
              >
                {cmd}
              </button>
            ))}
            <button
              onClick={() => onSimulatePacket('MOIST:42,TEMP:29.5,HUM:48,LUX:41000,PH:6.4,EC:1.7')}
              className="px-2.5 py-1 rounded-md border border-emerald-200 dark:border-emerald-900/50 bg-[#F4F8F6] dark:bg-[#0A0F0D] text-xs font-mono hover:border-[#10B981] cursor-pointer"
            >
              Test RX Frame
            </button>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!cmdInput.trim()) return;
              onSendCommand(cmdInput);
              setCmdInput('');
            }}
            className="flex gap-2"
          >
            <input
              type="text"
              value={cmdInput}
              onChange={(e) => setCmdInput(e.target.value)}
              placeholder="Send command over serial (e.g., STATUS, PUMP_ON)..."
              className="flex-1 px-3.5 py-2 rounded-lg border border-emerald-200 dark:border-emerald-900/50 bg-[#F4F8F6] dark:bg-[#0A0F0D] text-sm font-mono focus:outline-none focus:border-[#10B981]"
            />
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-[#10B981] hover:bg-emerald-600 text-slate-950 font-semibold text-sm flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
            >
              <Send className="w-4 h-4" /> Send
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

interface ReportViewProps {
  activePlant: PlantProfile;
  sensors: SensorReadings;
  healthMetrics: {
    total: number;
    moisture: number;
    lux: number;
    temp: number;
    humidity: number;
    ph: number;
  };
}

export function HealthReportView({ activePlant, sensors, healthMetrics }: ReportViewProps) {
  const [chartRange, setChartRange] = useState<'24h' | '7d'>('24h');
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const grade = getGrade(healthMetrics.total);

  const labels =
    chartRange === '24h'
      ? ['00:00', '04:00', '08:00', '12:00', '16:00', '20:00', 'Now']
      : ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Today'];

  const trendPoints = labels.map((label, idx) => {
    const wave = Math.sin(idx * 1.1) * 4;
    return {
      label,
      moisture: Math.max(10, Math.min(98, Math.round(sensors.moisture - 3 + idx * 0.5 + wave * 0.6))),
      health: Math.max(35, Math.min(100, Math.round(healthMetrics.total - 4 + idx * 0.6 + wave * 0.4))),
    };
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Plant Health Report — {activePlant.name}</h2>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Weighted botanical health index and {chartRange.toUpperCase()} environmental trend analysis.
          </p>
        </div>
        <button
          onClick={() => window.print()}
          className="no-print px-4 py-2.5 rounded-lg bg-[#10B981] hover:bg-emerald-600 text-slate-950 font-semibold text-sm inline-flex items-center gap-2 whitespace-nowrap cursor-pointer"
        >
          <Printer className="w-4 h-4" /> Print / Save PDF Report
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="rounded-xl border border-emerald-200 dark:border-emerald-900/40 bg-white dark:bg-[#121A16] p-6 flex flex-col items-center justify-center">
          <div className="relative w-44 h-44 flex items-center justify-center">
            <svg className="w-44 h-44 -rotate-90" viewBox="0 0 120 120">
              <circle cx="60" cy="60" r="50" fill="none" stroke="rgba(16,185,129,0.15)" strokeWidth="10" />
              <circle
                cx="60"
                cy="60"
                r="50"
                fill="none"
                stroke="#10B981"
                strokeWidth="10"
                strokeLinecap="round"
                strokeDasharray={`${(healthMetrics.total / 100) * 314} 314`}
              />
            </svg>
            <div className="absolute text-center">
              <div className="text-4xl font-bold font-mono tabular-nums">{healthMetrics.total}</div>
              <div className={`text-xs font-bold tracking-wider mt-0.5 ${grade.color}`}>GRADE: {grade.label}</div>
            </div>
          </div>
          <p className="mt-4 text-xs text-center text-slate-600 dark:text-slate-400">
            100-point Health Index calculated from 5 weighted vital signs.
          </p>
        </div>

        <div className="lg:col-span-2 rounded-xl border border-emerald-200 dark:border-emerald-900/40 bg-white dark:bg-[#121A16] p-6 space-y-4">
          <h3 className="font-bold text-lg">Weighted Factor Breakdown</h3>
          {[
            { label: 'Soil Moisture', weight: '30%', score: healthMetrics.moisture },
            { label: 'Sunlight', weight: '25%', score: healthMetrics.lux },
            { label: 'Temperature', weight: '20%', score: healthMetrics.temp },
            { label: 'Humidity', weight: '15%', score: healthMetrics.humidity },
            { label: 'Soil pH', weight: '10%', score: healthMetrics.ph },
          ].map((factor) => (
            <div key={factor.label}>
              <div className="flex justify-between text-sm mb-1.5">
                <span>
                  {factor.label}{' '}
                  <span className="text-xs text-slate-500 dark:text-slate-400">({factor.weight})</span>
                </span>
                <span className="font-mono font-bold tabular-nums text-[#10B981]">{factor.score}%</span>
              </div>
              <div className="w-full h-2.5 rounded-full bg-emerald-100 dark:bg-emerald-950/60 overflow-hidden">
                <div
                  className="h-full bg-[#10B981] rounded-full transition-all duration-300"
                  style={{ width: `${factor.score}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 24h / 7d Trend Chart */}
      <div className="rounded-xl border border-emerald-200 dark:border-emerald-900/40 bg-white dark:bg-[#121A16] p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <h3 className="font-bold text-lg">Health &amp; Moisture Trend</h3>
            {hoveredIdx !== null && (
              <p className="text-xs font-mono text-[#10B981] mt-0.5 tabular-nums">
                {trendPoints[hoveredIdx].label} · Health {trendPoints[hoveredIdx].health}/100 · Moisture{' '}
                {trendPoints[hoveredIdx].moisture}%
              </p>
            )}
          </div>
          <div className="no-print inline-flex p-1 rounded-lg border border-emerald-200 dark:border-emerald-900/50 bg-[#F4F8F6] dark:bg-[#0A0F0D]">
            {(['24h', '7d'] as const).map((r) => (
              <button
                key={r}
                onClick={() => setChartRange(r)}
                className={`px-3 py-1 rounded-md text-xs font-semibold cursor-pointer ${
                  chartRange === r ? 'bg-[#10B981] text-slate-950' : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                {r.toUpperCase()}
              </button>
            ))}
          </div>
        </div>

        <div className="w-full overflow-x-auto">
          <svg viewBox="0 0 640 200" className="w-full min-w-[460px] h-52 cursor-crosshair">
            {[25, 50, 75, 100].map((v) => {
              const y = 170 - v * 1.4;
              return (
                <g key={v}>
                  <line x1="40" y1={y} x2="620" y2={y} stroke="rgba(16,185,129,0.14)" strokeDasharray="4 4" />
                  <text x="8" y={y + 4} fill="#64748b" fontSize="10" className="font-mono">
                    {v}
                  </text>
                </g>
              );
            })}
            <polyline
              fill="none"
              stroke="#10B981"
              strokeWidth="3"
              points={trendPoints.map((pt, i) => `${60 + i * 90},${170 - pt.health * 1.4}`).join(' ')}
            />
            <polyline
              fill="none"
              stroke="#06b6d4"
              strokeWidth="2.5"
              strokeDasharray="5 3"
              points={trendPoints.map((pt, i) => `${60 + i * 90},${170 - pt.moisture * 1.4}`).join(' ')}
            />
            {trendPoints.map((pt, i) => {
              const x = 60 + i * 90;
              return (
                <g
                  key={pt.label}
                  onMouseEnter={() => setHoveredIdx(i)}
                  onMouseLeave={() => setHoveredIdx(null)}
                >
                  <line
                    x1={x}
                    y1="20"
                    x2={x}
                    y2="175"
                    stroke={hoveredIdx === i ? 'rgba(16,185,129,0.35)' : 'transparent'}
                    strokeWidth="1"
                  />
                  <circle cx={x} cy={170 - pt.health * 1.4} r={hoveredIdx === i ? 6 : 4} fill="#10B981" />
                  <circle cx={x} cy={170 - pt.moisture * 1.4} r={hoveredIdx === i ? 5.5 : 3.5} fill="#06b6d4" />
                  <rect x={x - 30} y="15" width="60" height="165" fill="transparent" />
                  <text x={x} y="192" textAnchor="middle" fill="#94a3b8" fontSize="11">
                    {pt.label}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        <div className="flex gap-6 text-xs mt-2 text-slate-600 dark:text-slate-400">
          <span className="flex items-center gap-2">
            <span className="w-3 h-0.5 bg-[#10B981] inline-block" /> Health Index
          </span>
          <span className="flex items-center gap-2">
            <span className="w-3 h-0.5 bg-cyan-500 inline-block" /> Soil Moisture (%)
          </span>
        </div>
      </div>
    </div>
  );
}

interface AssistantViewProps {
  activePlant: PlantProfile;
  sensors: SensorReadings;
  healthScore: number;
  currentLang: LanguageOption;
  issueLabels: string[];
}

export function PlantCareAssistantView({
  activePlant,
  sensors,
  healthScore,
  currentLang,
  issueLabels,
}: AssistantViewProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome-msg',
      sender: 'bot',
      text: `Hello! I am monitoring ${activePlant.name} (${healthScore}/100 health). Ask about yellow leaves, watering schedule, sunlight, or soil pH in ${currentLang.name}.`,
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [speechError, setSpeechError] = useState('');

  const speakText = (text: string) => {
    if (!('speechSynthesis' in window) || !text) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = currentLang.code;
    const voices = window.speechSynthesis.getVoices();
    const baseLang = currentLang.code.split('-')[0].toLowerCase();
    const match = voices.find((v) => v.lang.toLowerCase().startsWith(baseLang));
    if (match) utter.voice = match;
    window.speechSynthesis.speak(utter);
  };

  const askAssistant = async (queryText: string) => {
    const clean = queryText.trim();
    if (!clean || loading) return;

    setSpeechError('');
    setMessages((prev) => [...prev, { id: `u-${Date.now()}`, sender: 'user', text: clean }]);
    setInput('');
    setLoading(true);

    try {
      const response = await fetch('/api/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: clean,
          plant: activePlant,
          sensors,
          healthScore,
          languageName: currentLang.name,
          languageCode: currentLang.code,
          issues: issueLabels,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Assistant request failed.');
      }
      const reply = String(data.reply);
      setMessages((prev) => [...prev, { id: `b-${Date.now()}`, sender: 'bot', text: reply }]);
      speakText(reply);
    } catch (err) {
      const errMsg = err instanceof Error ? err.message : 'Unable to reach Plant Care Assistant.';
      setMessages((prev) => [...prev, { id: `err-${Date.now()}`, sender: 'bot', text: errMsg, isError: true }]);
    } finally {
      setLoading(false);
    }
  };

  const startVoiceInput = () => {
    const win = window as unknown as {
      SpeechRecognition?: new () => {
        lang: string;
        interimResults: boolean;
        onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
        onerror: (() => void) | null;
        onend: (() => void) | null;
        start: () => void;
      };
      webkitSpeechRecognition?: new () => {
        lang: string;
        interimResults: boolean;
        onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
        onerror: (() => void) | null;
        onend: (() => void) | null;
        start: () => void;
      };
    };
    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!SpeechRec) {
      setSpeechError('Voice microphone input requires Chrome or Edge.');
      return;
    }
    setSpeechError('');
    const recognition = new SpeechRec();
    recognition.lang = currentLang.code;
    recognition.interimResults = false;
    setIsListening(true);
    recognition.onresult = (e) => {
      const transcript = e.results[0]?.[0]?.transcript || '';
      setIsListening(false);
      if (transcript) {
        void askAssistant(transcript);
      }
    };
    recognition.onerror = () => {
      setIsListening(false);
      setSpeechError('Microphone permission denied or audio unavailable.');
    };
    recognition.onend = () => setIsListening(false);
    recognition.start();
  };

  const lastBotMsg = [...messages].reverse().find((m) => m.sender === 'bot' && !m.isError);

  return (
    <div className="space-y-5">
      <div className="rounded-xl border border-emerald-200 dark:border-emerald-900/40 bg-white dark:bg-[#121A16] p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-lg bg-emerald-500/15 text-[#10B981]">
            <Bot className="w-6 h-6" />
          </div>
          <div>
            <h2 className="font-bold text-lg">Plant Care Assistant</h2>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              {activePlant.name} · Health <span className="font-mono tabular-nums">{healthScore}/100</span> · Moisture{' '}
              <span className="font-mono tabular-nums">{sensors.moisture.toFixed(0)}%</span> · Voice: {currentLang.name}
            </p>
          </div>
        </div>
        <button
          onClick={() => lastBotMsg && speakText(lastBotMsg.text)}
          className="px-3.5 py-2 rounded-lg border border-emerald-200 dark:border-emerald-900/50 bg-[#F4F8F6] dark:bg-[#0A0F0D] text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
        >
          <Volume2 className="w-4 h-4 text-[#10B981]" /> Speak Reply
        </button>
      </div>

      {speechError && (
        <div className="rounded-lg border border-amber-500/40 bg-amber-500/10 px-4 py-2.5 text-xs text-amber-700 dark:text-amber-300 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" /> {speechError}
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        {[
          'Why are leaves turning yellow?',
          'How often should I water?',
          'Is sunlight intensity right?',
          'How do I balance soil pH & EC?',
        ].map((chip) => (
          <button
            key={chip}
            onClick={() => void askAssistant(chip)}
            className="px-3 py-1.5 rounded-lg border border-emerald-200 dark:border-emerald-900/40 bg-white dark:bg-[#121A16] hover:border-[#10B981] text-xs font-medium cursor-pointer"
          >
            {chip}
          </button>
        ))}
      </div>

      <div className="rounded-xl border border-emerald-200 dark:border-emerald-900/40 bg-white dark:bg-[#121A16] flex flex-col h-[420px]">
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {messages.map((msg) => (
            <div key={msg.id} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div
                className={`max-w-[82%] rounded-xl px-4 py-2.5 text-sm leading-relaxed ${
                  msg.sender === 'user'
                    ? 'bg-[#10B981] text-slate-950 font-medium'
                    : msg.isError
                    ? 'border border-rose-500/40 bg-rose-500/10 text-rose-700 dark:text-rose-300'
                    : 'border border-emerald-100 dark:border-emerald-900/40 bg-[#F4F8F6] dark:bg-[#0A0F0D]'
                }`}
              >
                {msg.text}
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex justify-start">
              <div className="rounded-xl px-4 py-2.5 text-sm border border-emerald-100 dark:border-emerald-900/40 bg-[#F4F8F6] dark:bg-[#0A0F0D] flex items-center gap-2 text-slate-500">
                <Loader2 className="w-4 h-4 animate-spin text-[#10B981]" /> Analyzing {activePlant.name} telemetry...
              </div>
            </div>
          )}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            void askAssistant(input);
          }}
          className="p-3 border-t border-emerald-100 dark:border-emerald-900/40 flex gap-2"
        >
          <button
            type="button"
            onClick={startVoiceInput}
            className={`p-2.5 rounded-lg border cursor-pointer ${
              isListening
                ? 'bg-rose-500/20 border-rose-500 text-rose-500'
                : 'border-emerald-200 dark:border-emerald-900/50 bg-[#F4F8F6] dark:bg-[#0A0F0D]'
            }`}
            aria-label="Voice microphone input"
            title="Speak question"
          >
            {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4 text-[#10B981]" />}
          </button>
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about yellow leaves, watering, pH, or sunlight..."
            className="flex-1 px-3.5 py-2 rounded-lg border border-emerald-200 dark:border-emerald-900/50 bg-[#F4F8F6] dark:bg-[#0A0F0D] text-sm focus:outline-none focus:border-[#10B981]"
          />
          <button
            type="submit"
            disabled={loading}
            className="px-4 py-2 rounded-lg bg-[#10B981] hover:bg-emerald-600 disabled:opacity-60 text-slate-950 font-semibold text-sm flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
          >
            <Send className="w-4 h-4" /> Ask
          </button>
        </form>
      </div>
    </div>
  );
}

export function LearnToGrowView() {
  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);

  const score = QUIZ_QUESTIONS.filter((q, i) => quizAnswers[i] === q.answer).length;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight flex items-center gap-2">
          <BookOpen className="w-6 h-6 text-[#10B981]" />
          Learn to Grow — 9th Grade Plant Science
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Understand the biology and physics behind smart agriculture, then test your mastery.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {SCIENCE_LESSONS.map((lesson) => (
          <article
            key={lesson.title}
            className="rounded-xl border border-emerald-200 dark:border-emerald-900/40 bg-white dark:bg-[#121A16] p-5"
          >
            <h3 className="font-bold text-base text-emerald-700 dark:text-[#10B981]">{lesson.title}</h3>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mt-0.5">{lesson.subtitle}</p>
            <p className="mt-3 text-sm leading-relaxed text-slate-700 dark:text-slate-300">{lesson.summary}</p>
          </article>
        ))}
      </div>

      <section className="rounded-xl border border-emerald-200 dark:border-emerald-900/40 bg-white dark:bg-[#121A16] p-6 space-y-5">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold flex items-center gap-2">
            <Award className="w-5 h-5 text-amber-500 dark:text-amber-400" />
            9th Grade Botany Quiz
          </h3>
          {quizSubmitted && (
            <span className="text-sm font-bold font-mono tabular-nums text-[#10B981]">
              Score: {score} / {QUIZ_QUESTIONS.length}
            </span>
          )}
        </div>

        <div className="space-y-4">
          {QUIZ_QUESTIONS.map((q, idx) => (
            <div
              key={q.q}
              className="p-4 rounded-lg border border-emerald-100 dark:border-emerald-900/40 bg-[#F4F8F6] dark:bg-[#0A0F0D]"
            >
              <p className="font-semibold text-sm mb-3">
                {idx + 1}. {q.q}
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {q.options.map((opt, optIdx) => {
                  const picked = quizAnswers[idx] === optIdx;
                  const isCorrect = optIdx === q.answer;
                  let cls =
                    'border-emerald-200 dark:border-emerald-900/50 bg-white dark:bg-[#121A16] hover:border-[#10B981]';
                  if (quizSubmitted) {
                    if (isCorrect) cls = 'border-emerald-500 bg-emerald-500/20 text-emerald-700 dark:text-emerald-300';
                    else if (picked) cls = 'border-rose-500 bg-rose-500/20 text-rose-700 dark:text-rose-300';
                  } else if (picked) {
                    cls = 'border-[#10B981] bg-[#10B981]/15 text-emerald-700 dark:text-[#10B981]';
                  }
                  return (
                    <button
                      key={opt}
                      disabled={quizSubmitted}
                      onClick={() => setQuizAnswers((p) => ({ ...p, [idx]: optIdx }))}
                      className={`text-left px-3 py-2 rounded-lg border text-xs font-medium cursor-pointer transition-colors ${cls}`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
              {quizSubmitted && <p className="mt-2.5 text-xs text-slate-600 dark:text-slate-400">{q.explain}</p>}
            </div>
          ))}
        </div>

        <div className="flex gap-3">
          {!quizSubmitted ? (
            <button
              onClick={() => setQuizSubmitted(true)}
              className="px-5 py-2.5 rounded-lg bg-[#10B981] hover:bg-emerald-600 text-slate-950 font-semibold text-sm cursor-pointer"
            >
              Submit Quiz
            </button>
          ) : (
            <button
              onClick={() => {
                setQuizAnswers({});
                setQuizSubmitted(false);
              }}
              className="px-5 py-2.5 rounded-lg border border-emerald-200 dark:border-emerald-900/50 text-sm font-semibold cursor-pointer"
            >
              Retry Quiz
            </button>
          )}
        </div>
      </section>
    </div>
  );
}

interface AboutProjectViewProps {
  students: string[];
  onReshuffle: () => void;
}

export function AboutProjectView({ students, onReshuffle }: AboutProjectViewProps) {
  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-emerald-200 dark:border-emerald-900/40 bg-white dark:bg-[#121A16] p-6">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#10B981]">Our Green Mission</p>
        <h2 className="text-2xl font-bold mt-1">AGROSMART V2.5 — Smart Plant Requirement Detection System</h2>
        <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400 max-w-3xl">
          AGROSMART connects affordable microcontroller sensor arrays (ESP32 and Arduino UNO) with multilingual plant intelligence so students, home gardeners, and small-scale growers across India can diagnose crop stress early, conserve freshwater through precision pulse irrigation, and learn botanical science hands-on.
        </p>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Student Innovators (Auto-shuffled on startup) */}
        <section className="rounded-xl border border-emerald-200 dark:border-emerald-900/40 bg-white dark:bg-[#121A16] p-6 flex flex-col justify-between gap-4">
          <div>
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-bold text-lg flex items-center gap-2">
                <Users className="w-5 h-5 text-[#10B981]" />
                Student Innovators
              </h3>
              <button
                onClick={onReshuffle}
                className="px-3 py-1.5 rounded-lg border border-emerald-200 dark:border-emerald-900/50 bg-[#F4F8F6] dark:bg-[#0A0F0D] hover:border-[#10B981] text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5 text-[#10B981]" /> Shuffle Order
              </button>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Team order shuffles automatically each time the application starts.
            </p>

            <ol className="mt-4 divide-y divide-emerald-100 dark:divide-emerald-900/40 text-sm">
              {students.map((name, idx) => (
                <li key={name} className="py-2.5 flex items-center justify-between">
                  <span className="font-semibold text-slate-900 dark:text-slate-100">
                    <span className="font-mono tabular-nums text-[#10B981] mr-2.5">{idx + 1}.</span>
                    {name}
                  </span>
                  <span className="text-xs text-slate-500 dark:text-slate-400">Co-Creator</span>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Principal & Inspirational Teachers */}
        <section className="rounded-xl border border-emerald-200 dark:border-emerald-900/40 bg-white dark:bg-[#121A16] p-6 space-y-4">
          <div>
            <h3 className="font-bold text-lg flex items-center gap-2">
              <Award className="w-5 h-5 text-amber-500 dark:text-amber-400" />
              Inspiration &amp; Mentorship
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Guided and inspired by our school leadership and faculty mentors.
            </p>
          </div>

          <div className="divide-y divide-emerald-100 dark:divide-emerald-900/40 text-sm">
            <div className="py-3">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#10B981]">Principal</p>
              <p className="text-base font-bold mt-0.5 text-slate-900 dark:text-slate-100">
                {INSPIRATIONAL_MENTORS.principal}
              </p>
            </div>
            <div className="py-3">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#10B981]">Inspirational Teachers</p>
              <ul className="mt-2 space-y-1.5">
                {INSPIRATIONAL_MENTORS.teachers.map((teacher) => (
                  <li key={teacher} className="font-medium text-slate-800 dark:text-slate-200">
                    {teacher}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          {
            icon: Cpu,
            title: 'Edge Sensor Hardware',
            desc: 'Integrates capacitive soil moisture, DHT22 climate, BH1750 Lux, and Soil pH/EC probes over Web Bluetooth BLE UART.',
          },
          {
            icon: Globe,
            title: '22 Indian Languages',
            desc: 'Inclusive interface and speech-enabled Plant Care Assistant supporting English and all 22 Scheduled Languages of India.',
          },
          {
            icon: Users,
            title: 'Project Team & STEM Focus',
            desc: 'Created by student innovators for sustainable agriculture education, precision micro-farming, and science exhibitions.',
          },
        ].map((card) => {
          const Icon = card.icon;
          return (
            <article
              key={card.title}
              className="rounded-xl border border-emerald-200 dark:border-emerald-900/40 bg-white dark:bg-[#121A16] p-5"
            >
              <Icon className="w-6 h-6 text-[#10B981] mb-3" />
              <h3 className="font-bold">{card.title}</h3>
              <p className="text-sm mt-1.5 text-slate-600 dark:text-slate-400">{card.desc}</p>
            </article>
          );
        })}
      </div>
    </div>
  );
}
