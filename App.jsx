import React, { useState, useEffect, useRef } from 'react';

// --- Constantes de Tempo (em segundos) ---
const FOCUS_TIME = 25 * 60; // 25 minutos para foco
const SHORT_BREAK_TIME = 5 * 60; // 5 minutos para pausa curta
const LONG_BREAK_TIME = 30 * 60; // 30 minutos para pausa longa (atualizado)

// --- URL para o som do alarme ---
const ALARM_SOUND_URL = 'https://actions.google.com/sounds/v1/alarms/alarm_clock.ogg';

export default function App() {
  // --- Estados do Componente ---
  const [mode, setMode] = useState('FOCUS'); // Controla o modo atual
  const [time, setTime] = useState(FOCUS_TIME); // Tempo restante no cronômetro
  const [isActive, setIsActive] = useState(false); // Controla se o cronômetro está ativo
  const [pomodoroCount, setPomodoroCount] = useState(0); // Contador de pomodoros concluídos
  
  // --- Referência para o elemento de áudio ---
  const audioRef = useRef(null);

  // --- Efeito para inicializar o áudio ---
  useEffect(() => {
    audioRef.current = new Audio(ALARM_SOUND_URL);
  }, []);

  // --- Função para tocar o som de alarme ---
  const playSound = () => {
    if (audioRef.current) {
      audioRef.current.play().catch(error => console.error("Erro ao tocar o som:", error));
    }
  };

  // --- Efeito principal do Cronômetro ---
  useEffect(() => {
    let interval = null;

    // A contagem regressiva só acontece se o timer estiver ativo e com tempo
    if (isActive && time > 0) {
      interval = setInterval(() => {
        setTime(prevTime => prevTime - 1);
      }, 1000);
    } 
    // Lógica para quando o tempo acaba
    else if (isActive && time === 0) {
      playSound(); // Toca o alarme

      // Se um ciclo de FOCO terminou
      if (mode === 'FOCUS') {
        const newPomodoroCount = pomodoroCount + 1;
        setPomodoroCount(newPomodoroCount);
        
        // Decide se a próxima pausa é longa (após 3 pomodoros) ou curta
        if (newPomodoroCount % 3 === 0) {
          setMode('LONG_BREAK');
          setTime(LONG_BREAK_TIME);
        } else {
          setMode('SHORT_BREAK');
          setTime(SHORT_BREAK_TIME);
        }
      } 
      // Se um ciclo de PAUSA terminou, volta para o FOCO
      else {
        setMode('FOCUS');
        setTime(FOCUS_TIME);
      }
    }

    // --- Limpeza do Efeito ---
    // Limpa o intervalo para evitar execuções indesejadas
    return () => clearInterval(interval);
  }, [isActive, time, mode, pomodoroCount]);

  // --- Função para Formatar o Tempo ---
  const formatTime = (seconds) => {
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // --- Funções de Controle Manual ---
  const handleToggle = () => {
    setIsActive(!isActive);
  };

  const handleReset = () => {
    setIsActive(false);
    // Reseta o contador de pomodoros se o usuário resetar durante o foco
    if (mode === 'FOCUS') {
        setPomodoroCount(0);
    }
    handleModeChange(mode); // Re-aplica o tempo do modo atual
  };

  // Altera o modo manualmente e para o timer
  const handleModeChange = (newMode) => {
    setMode(newMode);
    setIsActive(false);
    if (newMode === 'FOCUS') setTime(FOCUS_TIME);
    else if (newMode === 'SHORT_BREAK') setTime(SHORT_BREAK_TIME);
    else setTime(LONG_BREAK_TIME);
  };

  // --- Estilos ---
  const styles = {
    container: {
      flex: 1,
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'center',
      alignItems: 'center',
      padding: '20px',
      height: '100vh',
      backgroundColor: mode === 'FOCUS' ? '#d95550' : (mode === 'SHORT_BREAK' ? '#4c9195' : '#457ca3'),
      transition: 'background-color 0.5s',
      fontFamily: 'sans-serif',
      color: '#fff',
    },
    modeContainer: {
      display: 'flex',
      flexDirection: 'row',
      marginBottom: '20px',
    },
    modeButton: {
      padding: '10px 15px',
      borderRadius: '20px',
      margin: '0 5px',
      border: '1px solid #fff',
      color: '#fff',
      fontSize: '16px',
      fontWeight: 'bold',
      backgroundColor: 'transparent',
      cursor: 'pointer',
    },
    activeMode: {
      backgroundColor: 'rgba(255, 255, 255, 0.3)',
    },
    timerContainer: {
      border: '5px solid #fff',
      width: '280px',
      height: '280px',
      borderRadius: '50%',
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      marginBottom: '20px',
    },
    timerText: {
      fontSize: '72px',
      fontWeight: 'bold',
    },
    pomodoroCounter: {
        fontSize: '18px',
        marginBottom: '20px',
    },
    buttonContainer: {
      display: 'flex',
      flexDirection: 'row',
    },
    button: {
      backgroundColor: '#fff',
      padding: '15px 30px',
      borderRadius: '25px',
      margin: '0 10px',
      fontSize: '18px',
      fontWeight: 'bold',
      color: '#d95550',
      border: 'none',
      cursor: 'pointer',
    },
  };

  return (
    <div style={styles.container}>
      <div style={styles.modeContainer}>
        <button onClick={() => handleModeChange('FOCUS')} style={{...styles.modeButton, ...(mode === 'FOCUS' && styles.activeMode)}}>
          Foco
        </button>
        <button onClick={() => handleModeChange('SHORT_BREAK')} style={{...styles.modeButton, ...(mode === 'SHORT_BREAK' && styles.activeMode)}}>
          Pausa Curta
        </button>
        <button onClick={() => handleModeChange('LONG_BREAK')} style={{...styles.modeButton, ...(mode === 'LONG_BREAK' && styles.activeMode)}}>
          Pausa Longa
        </button>
      </div>

      <div style={styles.timerContainer}>
        <span style={styles.timerText}>{formatTime(time)}</span>
      </div>
      
      <div style={styles.pomodoroCounter}>
        Pomodoros Concluídos: {pomodoroCount}
      </div>

      <div style={styles.buttonContainer}>
        <button style={styles.button} onClick={handleToggle}>
          {isActive ? 'Pausar' : 'Iniciar'}
        </button>
        <button style={styles.button} onClick={handleReset}>
          Resetar
        </button>
      </div>
    </div>
  );
}
