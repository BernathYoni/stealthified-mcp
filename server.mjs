#!/usr/bin/env node
/**
 * Official zero-dependency Model Context Protocol (MCP) stdio server for Stealthified.
 * Exposes two tools to Claude Desktop, Cursor, Windsurf, and any MCP client:
 *   1. humanize_text — POST https://stealthified.com/v1/humanize (returns rewrite + live GPTZero scores)
 *   2. detect_ai_text — POST https://stealthified.com/v1/detect (returns GPTZero JSON report)
 */

import readline from 'node:readline';

const BASE_URL = (process.env.STEALTHIFIED_BASE_URL || 'https://stealthified.com').replace(/\/+$/, '');

const TOOLS = [
  {
    name: 'humanize_text',
    description:
      'Rewrite AI-generated text (20-2,500 words) into natural human prose across 13 languages via Stealthified and return live independent GPTZero verification scores.',
    inputSchema: {
      type: 'object',
      properties: {
        text: { type: 'string', description: 'AI-assisted text to humanize (20-2,500 words).' },
        detect: { type: 'boolean', description: 'Run live independent GPTZero verification (default: true).', default: true },
      },
      required: ['text'],
    },
  },
  {
    name: 'detect_ai_text',
    description:
      'Run an independent GPTZero AI detection scan (25-2,500 words) via Stealthified and return human, AI, and mixed probabilities.',
    inputSchema: {
      type: 'object',
      properties: {
        text: { type: 'string', description: 'Text passage to scan on GPTZero (25-2,500 words).' },
      },
      required: ['text'],
    },
  },
];

function send(msg) {
  process.stdout.write(JSON.stringify(msg) + '\n');
}

async function handleToolCall(name, args) {
  const apiKey = (process.env.STEALTHIFIED_API_KEY || '').trim();
  if (!apiKey) {
    return {
      isError: true,
      content: [{ type: 'text', text: 'Missing STEALTHIFIED_API_KEY environment variable. Get a key at https://stealthified.com/api-dashboard' }],
    };
  }

  if (name === 'humanize_text') {
    const res = await fetch(`${BASE_URL}/v1/humanize`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: String(args?.text || ''), detect: args?.detect !== false }),
    });
    const body = await res.text();
    if (!res.ok) return { isError: true, content: [{ type: 'text', text: `HTTP ${res.status}: ${body}` }] };
    const summary = {
      rewritten: body,
      gptzero: {
        humanScore: res.headers.get('x-humanize-human-score'),
        aiScore: res.headers.get('x-humanize-ai-score'),
        mixedScore: res.headers.get('x-humanize-mixed-score'),
        verdict: res.headers.get('x-humanize-ai-detection'),
      },
    };
    return { content: [{ type: 'text', text: JSON.stringify(summary, null, 2) }] };
  }

  if (name === 'detect_ai_text') {
    const res = await fetch(`${BASE_URL}/v1/detect`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: String(args?.text || '') }),
    });
    const body = await res.text();
    if (!res.ok) return { isError: true, content: [{ type: 'text', text: `HTTP ${res.status}: ${body}` }] };
    return { content: [{ type: 'text', text: body }] };
  }

  return { isError: true, content: [{ type: 'text', text: `Unknown tool: ${name}` }] };
}

const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });
rl.on('line', async line => {
  if (!line.trim()) return;
  let req;
  try {
    req = JSON.parse(line);
  } catch {
    return;
  }
  const { id, method, params } = req;
  if (method === 'initialize') {
    send({
      jsonrpc: '2.0',
      id,
      result: {
        protocolVersion: '2024-11-05',
        capabilities: { tools: {} },
        serverInfo: { name: 'stealthified-mcp', version: '1.0.0' },
      },
    });
  } else if (method === 'notifications/initialized') {
    // no-op notification
  } else if (method === 'tools/list') {
    send({ jsonrpc: '2.0', id, result: { tools: TOOLS } });
  } else if (method === 'tools/call') {
    const result = await handleToolCall(params?.name, params?.arguments);
    send({ jsonrpc: '2.0', id, result });
  } else if (id !== undefined) {
    send({ jsonrpc: '2.0', id, error: { code: -32601, message: `Method not found: ${method}` } });
  }
});
