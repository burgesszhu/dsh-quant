import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { Context } from '@deepseek-ai/cordis'
import SystemPrompt from '@deepseek-ai/dsh-system-prompt'
import ToolRuntime from '@deepseek-ai/dsh-tools'
import { apply } from '../src/index.js'

interface ToolManifest {
  toolCount: number
  tools: Array<{ name: string; description: string; parameters: unknown }>
}

test('mcp/tools.json matches the runtime tool registry', async () => {
  const ctx = new Context()
  try {
    await ctx.plugin(SystemPrompt)
    await ctx.plugin(ToolRuntime)
    await ctx.plugin({ name: 'dsh-quant', inject: ['tools'], apply })

    const runtime = ctx.tools.schemas().map(s => ({
      name: s.name,
      description: s.description,
      parameters: s.parameters ?? {},
    }))
    const manifest = JSON.parse(
      readFileSync(new URL('../mcp/tools.json', import.meta.url), 'utf8'),
    ) as ToolManifest

    assert.equal(manifest.toolCount, runtime.length)
    assert.deepEqual(
      manifest.tools.slice().sort((a, b) => a.name.localeCompare(b.name)),
      runtime.slice().sort((a, b) => a.name.localeCompare(b.name)),
    )
  } finally {
    await ctx.fiber.dispose()
  }
})
