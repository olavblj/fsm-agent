// Agent runtime
export { runAgent, createAgent } from './agent.js'

// Types
export {
  AgentConfig,
  Resource,
  ActionResult,
} from './types.js'

export type {
  AgentContext,
  AgentRunResult,
} from './types.js'

// Re-export FSM types for convenience
export {
  createMachine,
  StateMachine,
  MachineDefinition,
  StateDefinition,
  Transition,
  Event,
} from '@fsm-agent/fsm'
