import React, { useState } from 'react';
import { Cpu, X } from 'lucide-react';
import { PLANT_CATEGORIES, WIRING_CONNECTIONS } from '../data/agrosmart';
import type { PlantProfile } from '../types/agrosmart';

interface WiringModalProps {
  open: boolean;
  onClose: () => void;
}

export function HardwareWiringModal({ open, onClose }: WiringModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Hardware Wiring Guide"
    >
      <div className="w-full max-w-3xl rounded-xl border border-emerald-200 dark:border-emerald-900/50 bg-white dark:bg-[#121A16] text-slate-900 dark:text-slate-100 p-6 max-h-[90vh] overflow-y-auto shadow-2xl">
        <div className="flex items-center justify-between pb-4 border-b border-emerald-100 dark:border-emerald-900/40">
          <div className="flex items-center gap-2.5">
            <Cpu className="w-5 h-5 text-[#10B981]" />
            <h3 className="text-lg font-bold">ESP32 &amp; Arduino UNO Hardware Wiring</h3>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white cursor-pointer"
            aria-label="Close hardware wiring modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="overflow-x-auto mt-4">
          <table className="w-full text-xs text-left border-collapse">
            <thead>
              <tr className="border-b border-emerald-200 dark:border-emerald-900/50 text-[#10B981]">
                <th className="py-2.5 pr-3 font-semibold">Sensor / Module</th>
                <th className="py-2.5 pr-3 font-semibold">ESP32 Pin</th>
                <th className="py-2.5 pr-3 font-semibold">Arduino UNO</th>
                <th className="py-2.5 font-semibold">Power</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-emerald-100 dark:divide-emerald-900/30">
              {WIRING_CONNECTIONS.map((row) => (
                <tr key={row.module} className="hover:bg-emerald-50/60 dark:hover:bg-emerald-950/20">
                  <td className="py-2.5 pr-3 font-medium">{row.module}</td>
                  <td className="py-2.5 pr-3 font-mono text-emerald-700 dark:text-emerald-400">{row.esp32}</td>
                  <td className="py-2.5 pr-3 font-mono text-cyan-700 dark:text-cyan-400">{row.arduino}</td>
                  <td className="py-2.5 text-slate-600 dark:text-slate-400">{row.power}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-5 pt-4 border-t border-emerald-100 dark:border-emerald-900/40 space-y-2 text-xs text-slate-600 dark:text-slate-300">
          <p>
            <strong className="text-slate-900 dark:text-white">Serial Packet Format (9600 / 115200 baud):</strong>{' '}
            <code className="font-mono text-emerald-700 dark:text-[#10B981] bg-emerald-50 dark:bg-[#0A0F0D] px-2 py-0.5 rounded">
              MOIST:64,TEMP:24.2,HUM:62,LUX:36558,PH:6.5,EC:1.8
            </code>
          </p>
          <p className="text-slate-500 dark:text-slate-400">
            Browser Web Bluetooth connects to BLE GATT UART services (ESP32 Nordic UART or HM-10 / HC-06 BLE bridge modules).
            Supported commands from dashboard: <code className="font-mono">STATUS</code>, <code className="font-mono">PUMP_ON</code>,{' '}
            <code className="font-mono">PUMP_OFF</code>, and <code className="font-mono">AUTO</code>.
          </p>
        </div>
      </div>
    </div>
  );
}

interface AddPlantModalProps {
  open: boolean;
  onClose: () => void;
  onAddPlant: (plant: PlantProfile) => void;
}

export function AddCustomPlantModal({ open, onClose, onAddPlant }: AddPlantModalProps) {
  const [form, setForm] = useState({
    name: '',
    scientific: '',
    category: 'Vegetable' as PlantProfile['category'],
    moistureMin: 50,
    moistureMax: 70,
    tempMin: 18,
    tempMax: 28,
    humidityMin: 45,
    humidityMax: 75,
    luxMin: 15000,
    luxMax: 40000,
    phMin: 6.0,
    phMax: 7.0,
    ecMin: 1.0,
    ecMax: 2.0,
    fact: '',
  });

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    const id = `${form.name.trim().toLowerCase().replace(/\s+/g, '-')}-${Date.now()}`;
    onAddPlant({
      id,
      name: form.name.trim(),
      scientific: form.scientific.trim() || 'Custom botanical cultivar',
      category: form.category,
      moisture: [Math.min(form.moistureMin, form.moistureMax), Math.max(form.moistureMin, form.moistureMax)],
      temp: [Math.min(form.tempMin, form.tempMax), Math.max(form.tempMin, form.tempMax)],
      humidity: [Math.min(form.humidityMin, form.humidityMax), Math.max(form.humidityMin, form.humidityMax)],
      lux: [Math.min(form.luxMin, form.luxMax), Math.max(form.luxMin, form.luxMax)],
      ph: [Math.min(form.phMin, form.phMax), Math.max(form.phMin, form.phMax)],
      ec: [Math.min(form.ecMin, form.ecMax), Math.max(form.ecMin, form.ecMax)],
      fact: form.fact.trim() || 'Custom plant profile monitored via AGROSMART V2.5.',
    });
    setForm({
      name: '',
      scientific: '',
      category: 'Vegetable',
      moistureMin: 50,
      moistureMax: 70,
      tempMin: 18,
      tempMax: 28,
      humidityMin: 45,
      humidityMax: 75,
      luxMin: 15000,
      luxMax: 40000,
      phMin: 6.0,
      phMax: 7.0,
      ecMin: 1.0,
      ecMax: 2.0,
      fact: '',
    });
    onClose();
  };

  const inputCls =
    'w-full px-3 py-2 rounded-lg border border-emerald-200 dark:border-emerald-900/50 bg-[#F4F8F6] dark:bg-[#0A0F0D] text-slate-900 dark:text-slate-100 text-sm focus:outline-none focus:border-[#10B981]';

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Add Custom Plant"
    >
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-lg rounded-xl border border-emerald-200 dark:border-emerald-900/50 bg-white dark:bg-[#121A16] text-slate-900 dark:text-slate-100 p-6 space-y-4 max-h-[90vh] overflow-y-auto shadow-2xl"
      >
        <div className="flex items-center justify-between pb-3 border-b border-emerald-100 dark:border-emerald-900/40">
          <h3 className="text-lg font-bold">Add Custom Plant Profile</h3>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white cursor-pointer"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Plant Name</label>
            <input
              required
              placeholder="e.g., Hibiscus"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className={inputCls}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Scientific Name</label>
            <input
              placeholder="e.g., Hibiscus rosa-sinensis"
              value={form.scientific}
              onChange={(e) => setForm({ ...form, scientific: e.target.value })}
              className={inputCls}
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Category</label>
            <select
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value as PlantProfile['category'] })}
              className={inputCls}
            >
              {PLANT_CATEGORIES.filter((c) => c !== 'All').map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs text-slate-600 dark:text-slate-400 mb-1">Moisture Min–Max (%)</label>
            <div className="flex gap-2">
              <input
                type="number"
                value={form.moistureMin}
                onChange={(e) => setForm({ ...form, moistureMin: Number(e.target.value) })}
                className={inputCls}
              />
              <input
                type="number"
                value={form.moistureMax}
                onChange={(e) => setForm({ ...form, moistureMax: Number(e.target.value) })}
                className={inputCls}
              />
            </div>
          </div>

          <div>
            <label className="block text-xs text-slate-600 dark:text-slate-400 mb-1">Temperature Min–Max (°C)</label>
            <div className="flex gap-2">
              <input
                type="number"
                value={form.tempMin}
                onChange={(e) => setForm({ ...form, tempMin: Number(e.target.value) })}
                className={inputCls}
              />
              <input
                type="number"
                value={form.tempMax}
                onChange={(e) => setForm({ ...form, tempMax: Number(e.target.value) })}
                className={inputCls}
              />
            </div>
          </div>

          <div>
            <label className="block text-xs text-slate-600 dark:text-slate-400 mb-1">Humidity Min–Max (%)</label>
            <div className="flex gap-2">
              <input
                type="number"
                value={form.humidityMin}
                onChange={(e) => setForm({ ...form, humidityMin: Number(e.target.value) })}
                className={inputCls}
              />
              <input
                type="number"
                value={form.humidityMax}
                onChange={(e) => setForm({ ...form, humidityMax: Number(e.target.value) })}
                className={inputCls}
              />
            </div>
          </div>

          <div>
            <label className="block text-xs text-slate-600 dark:text-slate-400 mb-1">Sunlight Min–Max (Lux)</label>
            <div className="flex gap-2">
              <input
                type="number"
                value={form.luxMin}
                onChange={(e) => setForm({ ...form, luxMin: Number(e.target.value) })}
                className={inputCls}
              />
              <input
                type="number"
                value={form.luxMax}
                onChange={(e) => setForm({ ...form, luxMax: Number(e.target.value) })}
                className={inputCls}
              />
            </div>
          </div>

          <div>
            <label className="block text-xs text-slate-600 dark:text-slate-400 mb-1">Soil pH Min–Max</label>
            <div className="flex gap-2">
              <input
                type="number"
                step="0.1"
                value={form.phMin}
                onChange={(e) => setForm({ ...form, phMin: Number(e.target.value) })}
                className={inputCls}
              />
              <input
                type="number"
                step="0.1"
                value={form.phMax}
                onChange={(e) => setForm({ ...form, phMax: Number(e.target.value) })}
                className={inputCls}
              />
            </div>
          </div>

          <div>
            <label className="block text-xs text-slate-600 dark:text-slate-400 mb-1">Soil EC Min–Max (mS/cm)</label>
            <div className="flex gap-2">
              <input
                type="number"
                step="0.1"
                value={form.ecMin}
                onChange={(e) => setForm({ ...form, ecMin: Number(e.target.value) })}
                className={inputCls}
              />
              <input
                type="number"
                step="0.1"
                value={form.ecMax}
                onChange={(e) => setForm({ ...form, ecMax: Number(e.target.value) })}
                className={inputCls}
              />
            </div>
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs text-slate-600 dark:text-slate-400 mb-1">Botanical Fact</label>
            <textarea
              placeholder="Interesting plant biology fact..."
              value={form.fact}
              onChange={(e) => setForm({ ...form, fact: e.target.value })}
              rows={2}
              className={inputCls}
            />
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg border border-emerald-200 dark:border-emerald-900/50 text-sm font-medium cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-4 py-2 rounded-lg bg-[#10B981] hover:bg-emerald-600 text-slate-950 font-semibold text-sm cursor-pointer"
          >
            Save &amp; Monitor Plant
          </button>
        </div>
      </form>
    </div>
  );
}
