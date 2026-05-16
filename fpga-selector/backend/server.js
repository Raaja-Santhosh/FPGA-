import express from 'express';
import cors from 'cors';
import bodyParser from 'body-parser';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, '.env') });

const app = express();
app.use(cors());
app.use(bodyParser.json({ limit: '1mb' }));

const GOOGLE_API_KEY = process.env.GOOGLE_API_KEY || '';
const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY || '';
const OPENROUTER_MODEL = process.env.OPENROUTER_MODEL || 'openai/gpt-4o-mini';
const COHERE_API_KEY = process.env.COHERE_API_KEY || '';
const COHERE_MODEL = process.env.COHERE_MODEL || 'command-r';
const NIM_API_KEY = process.env.NIM_API_KEY || '';
const NIM_MODEL = process.env.NIM_MODEL || 'nvidia/llama-3.1-nemotron-70b-instruct';
const CEREBRAS_API_KEY = process.env.CEREBRAS_API_KEY || '';
const CEREBRAS_MODEL = process.env.CEREBRAS_MODEL || 'llama3.1-70b-instruct';
const PORT = process.env.PORT || 3001;

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    providers: {
      google: Boolean(GOOGLE_API_KEY),
      openrouter: Boolean(OPENROUTER_API_KEY),
      cohere: Boolean(COHERE_API_KEY),
      nim: Boolean(NIM_API_KEY),
      cerebras: Boolean(CEREBRAS_API_KEY)
    }
  });
});

const callGoogleGemini = async (prompt) => {
  console.log("Using Google Key:", GOOGLE_API_KEY.substring(0, 10) + "...");
  const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash-latest:generateContent?key=${GOOGLE_API_KEY}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] })
  });
  if (!response.ok) throw new Error(`Google API error: ${response.status}`);
  const data = await response.json();
  return data.candidates?.[0]?.content?.parts?.[0]?.text || 'No response';
};

const callCerebras = async (prompt) => {
  const response = await fetch('https://api.cerebras.ai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${CEREBRAS_API_KEY}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      model: CEREBRAS_MODEL,
      messages: [{ role: 'user', content: prompt }],
      max_tokens: 200,
      temperature: 0.7
    })
  });
  if (!response.ok) {
    const errText = await response.text().catch(() => '');
    throw new Error(`Cerebras API error ${response.status}: ${errText}`);
  }
  const data = await response.json();
  return data.choices?.[0]?.message?.content || 'No response';
};

const callNIM = async (prompt) => {
  const response = await fetch('https://integrate.api.nvidia.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${NIM_API_KEY}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      model: NIM_MODEL,
      messages: [{ role: 'user', content: prompt }],
      max_tokens: 200,
      temperature: 0.7
    })
  });
  if (!response.ok) {
    const errText = await response.text().catch(() => '');
    throw new Error(`NIM API error ${response.status}: ${errText}`);
  }
  const data = await response.json();
  return data.choices?.[0]?.message?.content || 'No response';
};

// Removed OpenAI and Anthropic providers per user request

const callOpenRouter = async (prompt) => {
  const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      model: OPENROUTER_MODEL,
      messages: [{ role: 'user', content: prompt }],
      max_tokens: 200,
      temperature: 0.7
    })
  });
  if (!response.ok) throw new Error(`OpenRouter API error: ${response.status}`);
  const data = await response.json();
  return data.choices?.[0]?.message?.content || 'No response';
};

const callCohere = async (prompt) => {
  const response = await fetch('https://api.cohere.com/v1/chat', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${COHERE_API_KEY}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      model: COHERE_MODEL,
      message: prompt,
      temperature: 0.7,
      max_tokens: 200
    })
  });
  if (!response.ok) {
    const errText = await response.text().catch(() => '');
    throw new Error(`Cohere API error ${response.status}: ${errText}`);
  }
  const data = await response.json();
  return data.text || data.message || 'No response';
};

app.post('/api/llm/compare', async (req, res) => {
  try {
    const { code, analysis, recommendations } = req.body || {};
    const prompt = `Analyze this Verilog code and suggest the best FPGA board.

Verilog Code:
${code || ''}

Analysis Results:
${JSON.stringify(analysis || {}, null, 2)}

Board Recommendations:
${JSON.stringify(recommendations || [], null, 2)}

Provide a concise recommendation in this exact format:

Best Board - [specific FPGA board name]
Concluding Statement - [brief 1-2 sentence explanation of why this board is best for this circuit]

Be specific about the board name and keep the explanation concise but technical.`;

    const results = [];
    const errors = [];

    if (GOOGLE_API_KEY) {
      try {
        const response = await callGoogleGemini(prompt);
        results.push({ provider: 'Google Gemini', response, success: true });
      } catch (err) {
        errors.push({ provider: 'Google Gemini', error: err.message });
      }
    }

    // OpenAI and Anthropic removed per user request

    if (OPENROUTER_API_KEY) {
      try {
        const response = await callOpenRouter(prompt);
        results.push({ provider: 'OpenRouter', response, success: true });
      } catch (err) {
        errors.push({ provider: 'OpenRouter', error: err.message });
      }
    }

    if (COHERE_API_KEY) {
      try {
        const response = await callCohere(prompt);
        results.push({ provider: 'Cohere', response, success: true });
      } catch (err) {
        errors.push({ provider: 'Cohere', error: err.message });
      }
    }

    if (NIM_API_KEY) {
      try {
        const response = await callNIM(prompt);
        results.push({ provider: 'NVIDIA NIM', response, success: true });
      } catch (err) {
        errors.push({ provider: 'NVIDIA NIM', error: err.message });
      }
    }

    if (CEREBRAS_API_KEY) {
      try {
        const response = await callCerebras(prompt);
        results.push({ provider: 'Cerebras', response, success: true });
      } catch (err) {
        errors.push({ provider: 'Cerebras', error: err.message });
      }
    }

    res.json({ success: true, results, errors, totalResponses: results.length });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.post('/api/llm/analyze', async (req, res) => {
  try {
    if (!GOOGLE_API_KEY) {
      return res.status(500).json({ success: false, error: 'Google API key not configured' });
    }

    const { code, analysis, recommendations, userQuestion } = req.body || {};
    const prompt = `You are an expert FPGA and Verilog assistant. Analyze the following Verilog code and suggest the best FPGA board.

Verilog Code:
${code || ''}

Analysis Results:
${JSON.stringify(analysis || {}, null, 2)}

Board Recommendations:
${JSON.stringify(recommendations || [], null, 2)}

Based on the code complexity, resource requirements, and analysis results, provide a concise recommendation in this exact format:

Best Board - [specific FPGA board name]
Concluding Statement - [brief 1-2 sentence explanation of why this board is best for this circuit]

Be specific about the board name and keep the explanation concise but technical.`;

    const response = await callGoogleGemini(prompt);
    res.json({ success: true, answer: response });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.post('/api/llm/modify', async (req, res) => {
  try {
    if (!GOOGLE_API_KEY) {
      return res.status(500).json({ success: false, error: 'Google API key not configured' });
    }

    const { code, instruction } = req.body || {};
    const prompt = `You are an expert Verilog engineer.
    
    Current Code:
    ${code || ''}

    Instruction:
    ${instruction || 'Optimize this code'}

    Output ONLY the modified Verilog code. Do not include markdown formatting or explanations outside the code block.`;

    const response = await callGoogleGemini(prompt);
    // Clean up response if it contains markdown code blocks
    const cleanResponse = response.replace(/\`\`\`verilog/g, '').replace(/\`\`\`/g, '').trim();

    res.json({ success: true, code: cleanResponse });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.post('/api/llm/estimate', async (req, res) => {
  try {
    if (!GOOGLE_API_KEY) {
      return res.status(500).json({ success: false, error: 'Google API key not configured' });
    }

    const { code } = req.body || {};
    const prompt = `You are a synthesis tool expert. Analyze this Verilog code and estimate the resource usage for a Xilinx Artix-7 FPGA.

    Code:
    ${code || ''}

    Provide the result in this strict JSON format:
    {
      "estimated_luts": <number>,
      "estimated_ffs": <number>,
      "explanation": "<short reasoning>"
    }
    
    Do not include any other text.`;

    const response = await callGoogleGemini(prompt);
    // clean potential markdown
    const jsonStr = response.replace(/\`\`\`json/g, '').replace(/\`\`\`/g, '').trim();
    const json = JSON.parse(jsonStr);

    res.json({ success: true, ...json });
  } catch (err) {
    console.error("Estimation Error:", err);
    res.status(500).json({ success: false, error: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`Backend listening on http://localhost:${PORT}`);
  console.log(`Google: ${GOOGLE_API_KEY ? 'Yes' : 'No'} | OpenRouter: ${OPENROUTER_API_KEY ? 'Yes' : 'No'} | Cohere: ${COHERE_API_KEY ? 'Yes' : 'No'} | NIM: ${NIM_API_KEY ? 'Yes' : 'No'} | Cerebras: ${CEREBRAS_API_KEY ? 'Yes' : 'No'}`);
});
