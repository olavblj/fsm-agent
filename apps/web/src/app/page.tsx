'use client'

import { motion } from 'framer-motion'

export default function Home() {
  return (
    <main className="min-h-screen p-8">
      <div className="max-w-4xl mx-auto">
        <motion.h1
          className="text-4xl font-bold mb-4"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          FSM Agent
        </motion.h1>

        <motion.p
          className="text-lg text-gray-400 mb-8"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
        >
          Create, test, and validate agentic state machines that manipulate
          common resources.
        </motion.p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <FeatureCard
            title="Define"
            description="Create state machines with typed states, events, and transitions"
            delay={0.3}
          />
          <FeatureCard
            title="Visualize"
            description="See your state machines come to life with interactive diagrams"
            delay={0.4}
          />
          <FeatureCard
            title="Test"
            description="Run AI agents through your state machines to validate behavior"
            delay={0.5}
          />
        </div>

        <motion.div
          className="mt-12 p-6 bg-zinc-900 rounded-lg border border-zinc-800"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
        >
          <h2 className="text-xl font-semibold mb-4">Quick Start</h2>
          <pre className="text-sm text-gray-300 overflow-x-auto">
{`import { createMachine } from '@fsm-agent/fsm'
import { createAgent } from '@fsm-agent/agent'

const machine = createMachine({
  id: 'order',
  initial: 'pending',
  states: [
    { id: 'pending' },
    { id: 'processing' },
    { id: 'completed' },
  ],
  transitions: [
    { from: 'pending', to: 'processing', event: 'START' },
    { from: 'processing', to: 'completed', event: 'FINISH' },
  ],
})`}
          </pre>
        </motion.div>
      </div>
    </main>
  )
}

function FeatureCard({
  title,
  description,
  delay,
}: {
  title: string
  description: string
  delay: number
}) {
  return (
    <motion.div
      className="p-6 bg-zinc-900 rounded-lg border border-zinc-800"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
      whileHover={{ scale: 1.02 }}
    >
      <h3 className="text-lg font-semibold mb-2">{title}</h3>
      <p className="text-gray-400 text-sm">{description}</p>
    </motion.div>
  )
}
