import { generateText, stepCountIs, type ModelMessage, type Tool } from 'ai'
import { z } from 'zod'
import { createMachine, type MachineDefinition } from '@fsm-agent/fsm'
import type { AgentConfig, AgentContext, AgentRunResult, Resource } from './types.js'

/**
 * Create tools for state machine navigation
 */
function createFSMTools(ctx: AgentContext): Record<string, Tool> {
  return {
    getCurrentState: {
      description: 'Get the current state of the state machine',
      inputSchema: z.object({}),
      execute: async () => ({
        state: ctx.machine.currentState,
        context: ctx.machine.context,
      }),
    },

    getAvailableTransitions: {
      description: 'Get available transitions from the current state',
      inputSchema: z.object({}),
      execute: async () => ({
        transitions: ctx.machine.getAvailableTransitions().map(t => ({
          event: t.event,
          target: t.to,
        })),
      }),
    },

    sendEvent: {
      description: 'Send an event to trigger a state transition',
      inputSchema: z.object({
        type: z.string().describe('The event type to send'),
        payload: z.record(z.unknown()).optional().describe('Optional payload data'),
      }),
      execute: async ({ type, payload }: { type: string; payload?: Record<string, unknown> }) => {
        const success = await ctx.machine.send({ type, payload })
        return {
          success,
          newState: ctx.machine.currentState,
          context: ctx.machine.context,
        }
      },
    },

    getResource: {
      description: 'Get a resource by ID',
      inputSchema: z.object({
        id: z.string().describe('Resource ID'),
      }),
      execute: async ({ id }: { id: string }) => {
        const resource = ctx.resources.get(id)
        return resource ?? { error: `Resource ${id} not found` }
      },
    },

    updateResource: {
      description: 'Update a resource',
      inputSchema: z.object({
        id: z.string().describe('Resource ID'),
        data: z.record(z.unknown()).describe('Data to merge into resource'),
      }),
      execute: async ({ id, data }: { id: string; data: Record<string, unknown> }) => {
        const resource = ctx.resources.get(id)
        if (!resource) {
          return { error: `Resource ${id} not found` }
        }
        const updated: Resource = {
          ...resource,
          data: { ...resource.data, ...data },
          version: resource.version + 1,
        }
        ctx.resources.set(id, updated)
        return { success: true, resource: updated }
      },
    },

    listResources: {
      description: 'List all available resources',
      inputSchema: z.object({}),
      execute: async () => ({
        resources: Array.from(ctx.resources.values()).map(r => ({
          id: r.id,
          type: r.type,
        })),
      }),
    },
  }
}

/**
 * Run an agent on a state machine
 */
export async function runAgent(
  config: AgentConfig,
  machineDefinition: MachineDefinition,
  task: string,
  initialResources: Resource[] = []
): Promise<AgentRunResult> {
  const machine = createMachine(machineDefinition)

  const ctx: AgentContext = {
    machine,
    resources: new Map(initialResources.map(r => [r.id, r])),
    messages: [],
    step: 0,
  }

  const tools = createFSMTools(ctx)

  const systemPrompt = config.systemPrompt ?? `You are an AI agent navigating a state machine.

Your goal is to accomplish the given task by:
1. Understanding the current state and available transitions
2. Deciding which events to send based on the task requirements
3. Manipulating resources as needed
4. Continuing until the task is complete or you reach a terminal state

Always check the current state and available transitions before acting.`

  const messages: ModelMessage[] = [
    {
      role: 'user',
      content: `Task: ${task}

Current state: ${machine.currentState}
Available resources: ${initialResources.map(r => r.id).join(', ') || 'none'}

Please accomplish this task by navigating the state machine and manipulating resources as needed.`,
    },
  ]

  try {
    while (ctx.step < config.maxSteps) {
      ctx.step++

      const result = await generateText({
        model: config.model,
        system: systemPrompt,
        messages,
        tools,
        stopWhen: stepCountIs(5), // Allow multiple tool calls per step
      })

      // Add assistant response to messages
      messages.push({
        role: 'assistant',
        content: result.text || '[Tool calls executed]',
      })

      // Check if we're done (no more tool calls or explicit completion)
      if (result.finishReason === 'stop' && result.text) {
        // Agent has finished with a text response
        break
      }

      // Check for terminal state or completion indicators
      const availableTransitions = machine.getAvailableTransitions()
      if (availableTransitions.length === 0) {
        // Terminal state reached
        break
      }
    }

    return {
      success: true,
      finalState: machine.currentState,
      stepsExecuted: ctx.step,
      messages,
    }
  } catch (error) {
    return {
      success: false,
      finalState: machine.currentState,
      stepsExecuted: ctx.step,
      messages,
      error: error instanceof Error ? error.message : String(error),
    }
  }
}

/**
 * Create a reusable agent instance
 */
export function createAgent(config: AgentConfig) {
  return {
    run: (
      machineDefinition: MachineDefinition,
      task: string,
      resources?: Resource[]
    ) => runAgent(config, machineDefinition, task, resources),
  }
}
