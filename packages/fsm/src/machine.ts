import type { MachineDefinition, MachineState, Event, Transition } from './types.js'

export interface MachineOptions {
  onTransition?: (from: string, to: string, event: string) => void
  onError?: (error: Error) => void
}

export class StateMachine {
  private definition: MachineDefinition
  private state: MachineState
  private options: MachineOptions
  private stateMap: Map<string, typeof this.definition.states[number]>
  private transitionMap: Map<string, Transition[]>

  constructor(definition: MachineDefinition, options: MachineOptions = {}) {
    this.definition = definition
    this.options = options

    // Build state lookup map
    this.stateMap = new Map(
      definition.states.map(s => [s.id, s])
    )

    // Build transition lookup map (keyed by "from:event")
    this.transitionMap = new Map()
    for (const t of definition.transitions) {
      const key = `${t.from}:${t.event}`
      const existing = this.transitionMap.get(key) ?? []
      this.transitionMap.set(key, [...existing, t])
    }

    // Initialize state
    this.state = {
      currentState: definition.initial,
      context: definition.context ?? {},
      history: [],
    }
  }

  get currentState(): string {
    return this.state.currentState
  }

  get context(): Record<string, unknown> {
    return { ...this.state.context }
  }

  get history() {
    return [...this.state.history]
  }

  /**
   * Get available transitions from current state
   */
  getAvailableTransitions(): Transition[] {
    return this.definition.transitions.filter(
      t => t.from === this.state.currentState
    )
  }

  /**
   * Check if a transition is valid from current state
   */
  canTransition(eventType: string): boolean {
    const key = `${this.state.currentState}:${eventType}`
    const transitions = this.transitionMap.get(key) ?? []

    return transitions.some(t => {
      if (t.guard) {
        return t.guard(this.state.context)
      }
      return true
    })
  }

  /**
   * Send an event to the machine, potentially triggering a transition
   */
  async send(event: Event): Promise<boolean> {
    const key = `${this.state.currentState}:${event.type}`
    const transitions = this.transitionMap.get(key) ?? []

    // Find first valid transition
    const transition = transitions.find(t => {
      if (t.guard) {
        return t.guard(this.state.context)
      }
      return true
    })

    if (!transition) {
      return false
    }

    try {
      // Execute onExit for current state
      const currentStateDef = this.stateMap.get(this.state.currentState)
      if (currentStateDef?.onExit) {
        await currentStateDef.onExit(this.state.context)
      }

      // Update context with event payload
      if (event.payload) {
        this.state.context = { ...this.state.context, ...event.payload }
      }

      // Record transition
      const from = this.state.currentState
      this.state.history.push({
        from,
        to: transition.to,
        event: event.type,
        timestamp: Date.now(),
      })

      // Update current state
      this.state.currentState = transition.to

      // Execute onEnter for new state
      const newStateDef = this.stateMap.get(transition.to)
      if (newStateDef?.onEnter) {
        await newStateDef.onEnter(this.state.context)
      }

      // Notify listener
      this.options.onTransition?.(from, transition.to, event.type)

      return true
    } catch (error) {
      this.options.onError?.(error as Error)
      return false
    }
  }

  /**
   * Reset the machine to initial state
   */
  reset(): void {
    this.state = {
      currentState: this.definition.initial,
      context: this.definition.context ?? {},
      history: [],
    }
  }

  /**
   * Serialize machine state for persistence
   */
  serialize(): MachineState {
    return JSON.parse(JSON.stringify(this.state))
  }

  /**
   * Restore machine state from serialized data
   */
  restore(state: MachineState): void {
    this.state = state
  }
}

/**
 * Create a new state machine from a definition
 */
export function createMachine(
  definition: MachineDefinition,
  options?: MachineOptions
): StateMachine {
  return new StateMachine(definition, options)
}
