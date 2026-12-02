#!/usr/bin/env node
import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';
import { checkAvailability, fetchSnapshotText } from '../services/waybackClient.js';

const server = new Server(
  { name: 'necrolink-wayback', version: '1.0.0' },
  { capabilities: { tools: {} } }
);

server.setRequestHandler(ListToolsRequestSchema, async () => ({
  tools: [
    {
      name: 'wayback_check',
      description:
        'Check whether a URL has an archived snapshot in the Wayback Machine. Returns availability status and snapshot URL if found.',
      inputSchema: {
        type: 'object',
        properties: {
          url: { type: 'string', description: 'The URL to check in the Wayback Machine' },
        },
        required: ['url'],
      },
    },
    {
      name: 'wayback_fetch_text',
      description:
        'Fetch the plain text content from a Wayback Machine snapshot URL. Strips scripts, styles, nav, and returns clean page text.',
      inputSchema: {
        type: 'object',
        properties: {
          snapshotUrl: {
            type: 'string',
            description: 'The Wayback Machine snapshot URL to fetch text from',
          },
        },
        required: ['snapshotUrl'],
      },
    },
  ],
}));

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  if (name === 'wayback_check') {
    const url = (args as Record<string, string>).url;
    const result = await checkAvailability(url);
    return {
      content: [{ type: 'text', text: JSON.stringify(result, null, 2) }],
    };
  }

  if (name === 'wayback_fetch_text') {
    const snapshotUrl = (args as Record<string, string>).snapshotUrl;
    const result = await fetchSnapshotText(snapshotUrl);
    return {
      content: [{ type: 'text', text: JSON.stringify(result, null, 2) }],
    };
  }

  throw new Error(`Unknown tool: ${name}`);
});

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error('[mcp] NecroLink Wayback MCP server running on stdio');
}

main().catch(console.error);
