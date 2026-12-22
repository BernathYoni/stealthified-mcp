# Stealthified MCP Server

Official zero-dependency **Model Context Protocol (MCP)** server for **[Stealthified](https://stealthified.com)** — the AI humanizer with **real built-in GPTZero detection** across 13 languages.

Use Stealthified directly inside **Claude Desktop**, **Cursor**, **Windsurf**, and any MCP-compatible AI agent to rewrite stiff AI drafts into natural human prose and verify every output on independent **GPTZero**.

- **Website:** [https://stealthified.com](https://stealthified.com)
- **Developer API Docs & Pricing:** [https://stealthified.com/ai-humanizer-api](https://stealthified.com/ai-humanizer-api)
- **API Keys Dashboard:** [https://stealthified.com/api-dashboard](https://stealthified.com/api-dashboard)
- **Open 1,485-Rewrite GPTZero Statistics (CC-BY-4.0):** [https://stealthified.com/ai-detection-statistics-2026](https://stealthified.com/ai-detection-statistics-2026)
- **Node.js & Python SDK:** [github.com/BernathYoni/stealthified-sdk](https://github.com/BernathYoni/stealthified-sdk) (`npm install stealthified` / `pip install stealthified`)

---

## Exposed MCP Tools

| Tool | Endpoint | Pricing | Description |
| --- | --- | --- | --- |
| `humanize_text` | `POST /v1/humanize` | $0.28 / 1,000 input words | Rewrites AI text (20–2,500 words) naturally across 13 languages + returns live GPTZero verification scores |
| `detect_ai_text` | `POST /v1/detect` | $0.02 / 1,000 input words | Standalone independent GPTZero AI probability scan (25–2,500 words) |

---

## Quick Setup (Claude Desktop / Cursor)

```json
{
  "mcpServers": {
    "stealthified": {
      "command": "node",
      "args": ["/path/to/stealthified-mcp/server.mjs"],
      "env": {
        "STEALTHIFIED_API_KEY": "your_api_key_from_stealthified_api_dashboard"
      }
    }
  }
}
```

## License

MIT

## Try & Inspect on Glama

[![BernathYoni/stealthified-mcp MCP server](https://glama.ai/mcp/servers/BernathYoni/stealthified-mcp/badges/score.svg)](https://glama.ai/mcp/servers/BernathYoni/stealthified-mcp)

Visit our [Glama MCP Server listing](https://glama.ai/mcp/servers/BernathYoni/stealthified-mcp) to browse `stealthified_humanize` and `stealthified_detect`, check quality scores, or test online with [MCP Inspector](https://glama.ai/mcp/inspector).
