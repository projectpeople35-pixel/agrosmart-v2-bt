import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.post('/api/assistant', async (req, res) => {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      res.status(503).json({
        error: 'GEMINI_API_KEY is not configured. Add your key in Settings > Secrets to enable AI plant care replies.',
      });
      return;
    }

    const { message, plant, sensors, healthScore, languageName, languageCode, issues } = req.body ?? {};
    if (typeof message !== 'string' || !message.trim()) {
      res.status(400).json({ error: 'Please enter a question for the Plant Care Assistant.' });
      return;
    }

    try {
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });

      const systemInstruction = [
        'You are the AGROSMART Plant Care Assistant, a concise, practical agronomist and botany tutor.',
        `Always reply naturally in ${typeof languageName === 'string' ? languageName : 'English'} (${typeof languageCode === 'string' ? languageCode : 'en-IN'}).`,
        'Use the live sensor context provided to give specific, actionable advice in 2 to 4 clear sentences (no markdown headers or code blocks).',
        'If a parameter is out of range, explain why it affects the plant (e.g., yellow leaves, root oxygenation, nutrient lockout) and give one immediate fix.',
      ].join(' ');

      const contextBlock = [
        `Active Plant: ${plant?.name ?? 'Unknown'} (${plant?.scientific ?? ''})`,
        `Ideal Ranges -> Moisture: ${plant?.moisture?.join('–')}%, Temp: ${plant?.temp?.join('–')}°C, Humidity: ${plant?.humidity?.join('–')}%, Sunlight: ${plant?.lux?.join('–')} Lux, pH: ${plant?.ph?.join('–')}, EC: ${plant?.ec?.join('–')} mS/cm`,
        `Live Sensor Readings -> Moisture: ${sensors?.moisture}%, Temp: ${sensors?.temp}°C, Humidity: ${sensors?.humidity}%, Sunlight: ${sensors?.lux} Lux, pH: ${sensors?.ph}, EC: ${sensors?.ec} mS/cm`,
        `Calculated Plant Health Score: ${healthScore ?? 0}/100`,
        `Active Alerts: ${Array.isArray(issues) && issues.length > 0 ? issues.join(', ') : 'None (all parameters normal)'}`,
        `User Question: ${message.trim()}`,
      ].join('\n');

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: contextBlock,
        config: {
          systemInstruction,
          thinkingConfig: {
            thinkingLevel: ThinkingLevel.LOW,
          },
        },
      });

      const reply = response.text?.trim();
      if (!reply) {
        res.status(502).json({ error: 'Empty response received from assistant model.' });
        return;
      }

      res.json({ reply });
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to generate plant care response.';
      res.status(500).json({ error: errorMessage });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distPath, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`AGROSMART server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
