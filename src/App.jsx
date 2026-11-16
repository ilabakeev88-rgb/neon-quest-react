import { useEffect, useRef, useState } from 'react'
import './App.css'

const CELL_SIZE = 20
const COIN_POINTS = 10
const GAME_DURATION = 60

function App() {
  const playgroundRef = useRef(null)

  const [player, setPlayer] = useState({ x: 0, y: 0 })
  const [coin, setCoin] = useState({ x: 60, y: 60 })

  const [score, setScore] = useState(0)
  const [collected, setCollected] = useState(0)
  const [bestScore, setBestScore] = useState(0)

  const [timeLeft, setTimeLeft] = useState(GAME_DURATION)
  const [gameActive, setGameActive] = useState(true)

  // Создание монеты в случайной свободной клетке
  function generateCoin(currentPlayer) {
    const playground = playgroundRef.current

    if (!playground) {
      return { x: 60, y: 60 }
    }

    const maxX =
        Math.floor((playground.clientWidth - CELL_SIZE) / CELL_SIZE)
        * CELL_SIZE

    const maxY =
        Math.floor((playground.clientHeight - CELL_SIZE) / CELL_SIZE)
        * CELL_SIZE

    let newCoin

    do {
      newCoin = {
        x: Math.floor(Math.random() * (maxX / CELL_SIZE + 1))
            * CELL_SIZE,
        y: Math.floor(Math.random() * (maxY / CELL_SIZE + 1))
            * CELL_SIZE
      }
    } while (
        newCoin.x === currentPlayer.x &&
        newCoin.y === currentPlayer.y
        )

    return newCoin
  }

  // Движение персонажа
  function movePlayer(dx, dy) {
    if (!gameActive) return

    const playground = playgroundRef.current

    if (!playground) return

    const maxX =
        Math.floor((playground.clientWidth - CELL_SIZE) / CELL_SIZE)
        * CELL_SIZE

    const maxY =
        Math.floor((playground.clientHeight - CELL_SIZE) / CELL_SIZE)
        * CELL_SIZE

    const newPlayer = {
      x: player.x + dx,
      y: player.y + dy
    }

    // Проверка границ игрового поля
    if (
        newPlayer.x < 0 ||
        newPlayer.y < 0 ||
        newPlayer.x > maxX ||
        newPlayer.y > maxY
    ) {
      return
    }

    setPlayer(newPlayer)

    // Проверка сбора монеты
    if (
        newPlayer.x === coin.x &&
        newPlayer.y === coin.y
    ) {
      const newScore = score + COIN_POINTS

      setScore(newScore)
      setCollected(previous => previous + 1)
      setBestScore(previous => Math.max(previous, newScore))

      setCoin(generateCoin(newPlayer))
    }
  }

  // Управление с клавиатуры
  useEffect(() => {
    function handleKeyDown(event) {
      const directions = {
        ArrowUp: [0, -CELL_SIZE],
        ArrowLeft: [-CELL_SIZE, 0],
        ArrowRight: [CELL_SIZE, 0],
        ArrowDown: [0, CELL_SIZE]
      }

      const direction = directions[event.key]

      if (direction) {
        event.preventDefault()
        movePlayer(direction[0], direction[1])
      }
    }

    document.addEventListener('keydown', handleKeyDown)

    return () => {
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [player, coin, score, gameActive])

  // Таймер
  useEffect(() => {
    if (!gameActive) return

    const timer = setInterval(() => {
      setTimeLeft(previous => Math.max(0, previous - 1))
    }, 1000)

    return () => clearInterval(timer)
  }, [gameActive])

  // Завершение игры
  useEffect(() => {
    if (timeLeft === 0) {
      setGameActive(false)
    }
  }, [timeLeft])

  // Перезапуск игры
  function restartGame() {
    const initialPlayer = { x: 0, y: 0 }

    setPlayer(initialPlayer)
    setCoin(generateCoin(initialPlayer))

    setScore(0)
    setCollected(0)
    setTimeLeft(GAME_DURATION)

    setGameActive(true)
  }


  return (
      <main className="game-container">

        <header className="game-header">
          <div className="brand">
            <h1>Neon Quest<span>.</span></h1>
          </div>

          <div className="status">
            <span className="status-dot"></span>
            {gameActive ? 'ИГРА ИДЁТ' : 'ИГРА ОКОНЧЕНА'}
          </div>
        </header>

        <section className="game-card">

          <div className="game-info">
            <div>
              <p className="label">ТВОЙ СЧЁТ</p>
              <div className="score">
                <span key={score}>{score}</span>
                <span className="score-icon">◈</span>
              </div>
            </div>

            <div className="coin-counter">
              <span className="coin-small"></span>
              <div>
                <p className="label">СОБРАНО</p>
                <p className="coin-count">{collected} монет</p>
              </div>
            </div>
          </div>

          <div className="extra-stats">
            <div>
              <span>РЕКОРД</span>
              <strong>{bestScore}</strong>
            </div>

            <div>
              <span>ОСТАЛОСЬ</span>
              <strong className={timeLeft <= 10 ? 'timer-warning' : ''}>
                {timeLeft} сек.
              </strong>
            </div>
          </div>

          <div className="board-wrapper">
            <div className="playground" ref={playgroundRef}>

              <div
                  className="player"
                  style={{
                    left: `${player.x}px`,
                    top: `${player.y}px`
                  }}
              >
                <div className="player-core"></div>
              </div>

              <div
                  className="coin"
                  aria-label="Монета"
                  style={{
                    left: `${coin.x}px`,
                    top: `${coin.y}px`
                  }}
              >
                <div className="coin-inner"></div>
              </div>

              {!gameActive && (
                  <div className="game-overlay">
                    <div className="game-over-content">
                      <h2>ИГРА ОКОНЧЕНА</h2>
                      <p>Твой результат: {score}</p>

                      <button
                          className="restart-button"
                          onClick={restartGame}
                      >
                        ИГРАТЬ СНОВА
                      </button>
                    </div>
                  </div>
              )}
            </div>
          </div>

          <div className="controls-section">
            <div className="controls-heading">
              <div>
                <h2>Управление</h2>
                <p>Выбери направление</p>
              </div>

              <span className="keyboard-label">
                        ИЛИ ИСПОЛЬЗУЙ СТРЕЛКИ
                    </span>
            </div>

            <div className="controls">
              <button
                  className="control-button up"
                  aria-label="Вверх"
                  onClick={() => movePlayer(0, -CELL_SIZE)}
                  disabled={!gameActive}
              >
                ↑
              </button>

              <button
                  className="control-button left"
                  aria-label="Влево"
                  onClick={() => movePlayer(-CELL_SIZE, 0)}
                  disabled={!gameActive}
              >
                ←
              </button>

              <button
                  className="control-button down"
                  aria-label="Вниз"
                  onClick={() => movePlayer(0, CELL_SIZE)}
                  disabled={!gameActive}
              >
                ↓
              </button>

              <button
                  className="control-button right"
                  aria-label="Вправо"
                  onClick={() => movePlayer(CELL_SIZE, 0)}
                  disabled={!gameActive}
              >
                →
              </button>
            </div>
          </div>

        </section>

      </main>
  )

}

export default App
