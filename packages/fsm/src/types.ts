import { z } from 'zod'

/**
 * Core FSM type definitions using Zod for runtime validation
 */

// State identifier
export const StateId = z.string().min(1)
export type StateId = z.infer<typeof StateId>

// Event that can trigger transitions
export const Event = z.object({
  type: z.string().min(1),
  payload: z.record(z.unknown()).optional(),
})
export type Event = z.infer<typeof Event>

// Transition between states
export const Transition = z.object({
  from: StateId,
  to: StateId,
  event: z.string().min(1),
  guard: z.function().args(z.unknown()).returns(z.boolean()).optional(),
})
export type Transition = z.infer<typeof Transition>

// State definition
export const StateDefinition = z.object({
  id: StateId,
  onEnter: z.function().args(z.unknown()).returns(z.promise(z.void())).optional(),
  onExit: z.function().args(z.unknown()).returns(z.promise(z.void())).optional(),
  meta: z.record(z.unknown()).optional(),
})
export type StateDefinition = z.infer<typeof StateDefinition>

// Machine definition
export const MachineDefinition = z.object({
  id: z.string().min(1),
  initial: StateId,
  states: z.array(StateDefinition),
  transitions: z.array(Transition),
  context: z.record(z.unknown()).optional(),
})
export type MachineDefinition = z.infer<typeof MachineDefinition>

// Machine instance state
export const MachineState = z.object({
  currentState: StateId,
  context: z.record(z.unknown()),
  history: z.array(z.object({
    from: StateId,
    to: StateId,
    event: z.string(),
    timestamp: z.number(),
  })),
})
export type MachineState = z.infer<typeof MachineState>
