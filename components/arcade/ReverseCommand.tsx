
'use client'

import { useEffect, useEffectEvent, useRef, useState } from 'react'
import type { GameProps } from './shared'

const GAME_TIME = 60_000
const INITIAL_RESPONSE_TIME = 2200
const MIN_RESPONSE_TIME = 750
const SPEED_STEP = 100
const TICK_RATE = 100

const DIRECTIONS = [
  { name: 'LEFT', symbol: '←', opposite: 'RIGHT' },
  { name: 'RIGHT', symbol: '→', opposite: 'LEFT' },
  { name: 'UP', symbol: '↑', opposite: 'DOWN' },
  { name: 'DOWN', symbol: '↓', opposite: 'UP' },
] as const

type Direction = (typeof DIRECTIONS)[number]['name']

type GameState = {
  score: number
  elapsed: number
  responseRemaining: number
  responseDuration: number
  command: Direction
  finished: boolean
}

type Phase = 'intro' | 'playing' | 'over'

const randomDirection = (): Direction => {
  return DIRECTIONS[
    Math.floor(Math.random() * DIRECTIONS.length)
  ].name
}

const getOpposite = (direction: Direction): Direction => {
  return DIRECTIONS.find(
    (item) => item.name === direction,
  )!.opposite
}

const createInitialState = (): GameState => ({
  score: 0,
  elapsed: 0,
  responseRemaining: INITIAL_RESPONSE_TIME,
  responseDuration: INITIAL_RESPONSE_TIME,
  command: randomDirection(),
  finished: false,
})

export function ReverseCommand({
  autoStart,
  onScore,
  onOver,
}: GameProps) {
  const [phase, setPhase] = useState<Phase>(
    autoStart ? 'playing' : 'intro',
  )

  const [view, setView] = useState<GameState>(createInitialState)

  const gameRef = useRef<GameState>(createInitialState())
  const phaseRef = useRef<Phase>(autoStart ? 'playing' : 'intro')

  const finishGame = useEffectEvent((note: string) => {
    const current = gameRef.current

    if (current.finished) return

    const finalState = {
      ...current,
      finished: true,
    }

    gameRef.current = finalState
    phaseRef.current = 'over'

    setView(finalState)
    setPhase('over')

    onOver(
      finalState.score,
      `${note} You correctly reversed ${finalState.score} commands.`,
    )
  })

  const start = () => {
    const initial = createInitialState()

    gameRef.current = initial
    phaseRef.current = 'playing'

    setView(initial)
    setPhase('playing')
    onScore(0)
  }

  const selectDirection = (selected: Direction) => {
    if (phaseRef.current !== 'playing') return

    const current = gameRef.current

    if (current.finished) return

    const correctAnswer = getOpposite(current.command)

    if (selected !== correctAnswer) {
      finishGame(
        `Incorrect response! The opposite of ${current.command} was ${correctAnswer}.`,
      )
      return
    }

    const nextScore = current.score + 1

    const nextDuration = Math.max(
      MIN_RESPONSE_TIME,
      INITIAL_RESPONSE_TIME - nextScore * SPEED_STEP,
    )

    const nextState: GameState = {
      ...current,
      score: nextScore,
      command: randomDirection(),
      responseDuration: nextDuration,
      responseRemaining: nextDuration,
    }

    gameRef.current = nextState
    setView(nextState)
    onScore(nextScore)
  }

  // End the game if the player runs out of time.
  const tick = useEffectEvent(() => {
    const current = gameRef.current

    if (current.finished || phaseRef.current !== 'playing') return

    const nextElapsed = current.elapsed + TICK_RATE
    const nextRemaining = current.responseRemaining - TICK_RATE

    if (nextElapsed >= GAME_TIME) {
      finishGame('60 seconds are up!')
      return
    }

    if (nextRemaining <= 0) {
      finishGame('Too slow! You missed the response window.')
      return
    }

    const nextState = {
      ...current,
      elapsed: nextElapsed,
      responseRemaining: nextRemaining,
    }

    gameRef.current = nextState
    setView(nextState)
  })

  useEffect(() => {
    if (phase !== 'playing') return

    const interval = window.setInterval(tick, TICK_RATE)

    return () => window.clearInterval(interval)
  }, [phase])

  // Keyboard controls.
  const handleKey = useEffectEvent((event: KeyboardEvent) => {
    if (
      (event.target as Element | null)?.closest?.(
        'input, textarea, select, [role="dialog"]',
      )
    ) return

    const keyMap: Record<string, Direction | undefined> = {
      ArrowLeft: 'LEFT',
      ArrowRight: 'RIGHT',
      ArrowUp: 'UP',
      ArrowDown: 'DOWN',
    }

    const direction = keyMap[event.key]

    if (direction) {
      event.preventDefault()
      selectDirection(direction)
    }
  })

  useEffect(() => {
    const listener = (event: KeyboardEvent) => handleKey(event)

    window.addEventListener('keydown', listener)

    return () => window.removeEventListener('keydown', listener)
  }, [])

  const currentCommand = DIRECTIONS.find(
    (item) => item.name === view.command,
  )!

  const responsePercent =
    (view.responseRemaining / view.responseDuration) * 100

  const gameTimeLeft = Math.max(
    0,
    (GAME_TIME - view.elapsed) / 1000,
  )

  if (phase === 'intro') {
    return (
      <div className="flex flex-col items-center text-center gap-4 py-3 w-full">
        <p className="text-7xl sm:text-8xl text-cyan-300 font-pixel">
          ⇄
        </p>

        <h3 className="font-pixel text-2xl sm:text-3xl text-white">
          REVERSE COMMAND
        </h3>

        <p className="max-w-md text-base sm:text-lg text-white/80 leading-relaxed">
          Follow the opposite of every direction shown.
          LEFT means press RIGHT. UP means press DOWN.
          Respond before the signal disappears.
          Commands get faster as your score increases.
          One mistake or missed command ends the game.
        </p>

        <button
          type="button"
          onClick={start}
          className="px-7 py-3 rounded-lg bg-cyan-400 text-slate-950 font-pixel hover:bg-cyan-300 transition-colors"
        >
          START
        </button>
      </div>
    )
  }

  if (phase === 'over') {
    return (
      <div className="flex flex-col items-center justify-center gap-5 py-6 text-center">
        <p className="text-6xl">⚡</p>

        <h3 className="font-pixel text-2xl sm:text-3xl text-red-300">
          COMMAND FAILED
        </h3>

        <div>
          <p className="text-white/60 text-sm">
            CORRECT COMMANDS
          </p>

          <p className="font-pixel text-5xl text-cyan-300 tabular-nums">
            {view.score}
          </p>
        </div>

        <p className="text-white/65 text-sm">
          Survival time: {(view.elapsed / 1000).toFixed(1)} seconds
        </p>

        <button
          type="button"
          onClick={start}
          className="px-7 py-3 rounded-lg bg-cyan-400 text-slate-950 font-pixel hover:bg-cyan-300 transition-colors"
        >
          TRY AGAIN
        </button>
      </div>
    )
  }

  return (
    <div className="flex flex-col items-center gap-4 w-full">

      {/* Score and remaining time */}
      <div className="w-full max-w-md flex justify-between items-center font-pixel">
        <div>
          <p className="text-white/55 text-xs sm:text-sm">
            SCORE
          </p>
          <p className="text-cyan-300 text-2xl tabular-nums">
            {view.score}
          </p>
        </div>

        <div className="text-right">
          <p className="text-white/55 text-xs sm:text-sm">
            TIME LEFT
          </p>
          <p className="text-purple-300 text-2xl tabular-nums">
            {gameTimeLeft.toFixed(1)}s
          </p>
        </div>
      </div>

      {/* Response countdown */}
      <div className="w-full max-w-md">
        <div className="flex justify-between text-xs sm:text-sm text-white/65 mb-2">
          <span>RESPONSE WINDOW</span>
          <span>
            {(view.responseRemaining / 1000).toFixed(1)}s
          </span>
        </div>

        <div className="w-full h-2.5 rounded-full bg-white/10 overflow-hidden">
          <div
            className="h-full rounded-full bg-cyan-400 transition-none"
            style={{ width: `${responsePercent}%` }}
          />
        </div>
      </div>

      {/* Command display */}
      <div className="w-full max-w-md rounded-xl border border-purple-400/40 bg-purple-400/5 p-4 sm:p-5 text-center">
        <p className="text-white/65 text-sm font-pixel mb-2">
          REVERSE THIS COMMAND
        </p>

        <p className="font-pixel text-xl sm:text-2xl text-purple-300">
          {currentCommand.name}
        </p>

        <p className="text-7xl sm:text-8xl text-cyan-300 font-pixel leading-none py-2">
          {currentCommand.symbol}
        </p>

        <p className="text-white/55 text-sm">
          Press the opposite direction!
        </p>
      </div>

      {/* Direction controls */}
      <div className="grid grid-cols-3 gap-2 sm:gap-3 w-full max-w-xs">
        <div />

        <button
          type="button"
          onClick={() => selectDirection('UP')}
          className="min-h-16 rounded-lg border-2 border-cyan-400/50 bg-cyan-400/10 text-3xl text-white hover:bg-cyan-400/25 active:scale-95 transition-all touch-manipulation select-none"
          aria-label="Up"
        >
          ↑
        </button>

        <div />

        <button
          type="button"
          onClick={() => selectDirection('LEFT')}
          className="min-h-16 rounded-lg border-2 border-cyan-400/50 bg-cyan-400/10 text-3xl text-white hover:bg-cyan-400/25 active:scale-95 transition-all touch-manipulation select-none"
          aria-label="Left"
        >
          ←
        </button>

        <button
          type="button"
          onClick={() => selectDirection('DOWN')}
          className="min-h-16 rounded-lg border-2 border-cyan-400/50 bg-cyan-400/10 text-3xl text-white hover:bg-cyan-400/25 active:scale-95 transition-all touch-manipulation select-none"
          aria-label="Down"
        >
          ↓
        </button>

        <button
          type="button"
          onClick={() => selectDirection('RIGHT')}
          className="min-h-16 rounded-lg border-2 border-cyan-400/50 bg-cyan-400/10 text-3xl text-white hover:bg-cyan-400/25 active:scale-95 transition-all touch-manipulation select-none"
          aria-label="Right"
        >
          →
        </button>
      </div>

      <p className="text-white/55 text-xs sm:text-sm text-center">
        Use the arrow keys or tap the opposite direction.
      </p>
    </div>
  )
}
