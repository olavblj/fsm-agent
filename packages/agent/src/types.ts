import { z } from 'zod'
import type { MachineDefinition, StateMachine } from '@fsm-agent/fsm'
import type { ModelMessage, LanguageModel } from 'ai'

/**
 * Agent configuration
 */
export const AgentConfig = z.object({
  name: z.string().min(1),
  model: z.custom<LanguageModel>(),
  systemPrompt: z.string().optional(),
  maxSteps: z.number().positive().default(10),
})
export type AgentConfig = z.infer<typeof AgentConfig>

/**
 * Resource that agents can manipulate
 */
export const Resource = z.object({
  id: z.string().min(1),
  type: z.string().min(1),
  data: z.record(z.unknown()),
  version: z.number().default(0),
})
export type Resource = z.infer<typeof Resource>

/**
 * Action result from an agent step
 */
export const ActionResult = z.object({
  success: z.boolean(),
  event: z.string().optional(),
  payload: z.record(z.unknown()).optional(),
  message: z.string().optional(),
})
export type ActionResult = z.infer<typeof ActionResult>

/**
 * Agent execution context
 */
export interface AgentContext {
  machine: StateMachine
  resources: Map<string, Resource>
  messages: ModelMessage[]
  step: number
}

/**
 * Agent run result
 */
export interface AgentRunResult {
  success: boolean
  finalState: string
  stepsExecuted: number
  messages: ModelMessage[]
  error?: string
}
