import React, { useState, useEffect, useRef } from 'react';
import { useAgeSliderStore, type AgeGroup } from '../../store/useAgeSliderStore';
import { useWebSpeech } from '../../hooks/useWebSpeech';

const AGE_GROUPS: readonly AgeGroup[] = ['KG', 'Elementary', 'Middle', 'High', 'College', 'Adult'];

export const HackerTerminal: React.FC<{ onComplete: () => void }> = ({ onComplete }) => {
  const { ageGroup, setAgeGroup } = useAgeSliderStore();
  const { speak } = useWebSpeech();
  const [input, setInput] = useState('');
  const [output, setOutput] = useState<string[]>([
    'SYSTEM READY (Offline Mode).',
    'Thinking Bridge Language Assessment Engine v20.0',
    `Current Age Group: ${ageGroup}`,
    '',
    'Commands: "start", "level <KG|Elementary|Middle|High|College|Adult>", "help", "clear", "exit".',
  ]);
  const terminalRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (terminalRef.current) {
      terminalRef.current.scrollTop = terminalRef.current.scrollHeight;
    }
  }, [output]);

  const handleCommand = (rawCmd: string) => {
    const cmd = rawCmd.trim();
    if (!cmd) return;
    const lower = cmd.toLowerCase();

    if (lower === 'clear') {
      setOutput(['SYSTEM READY (Offline Mode).']);
      setInput('');
      return;
    }

    if (lower === 'exit') {
      setInput('');
      onComplete();
      return;
    }

    setOutput((prev) => [...prev, `> ${cmd}`]);

    if (lower === 'help') {
      setOutput((prev) => [
        ...prev,
        'Available offline commands:',
        '  start                Run quick level calibration',
        '  level <group>        Set age track (KG, Elementary, Middle, High, College, Adult)',
        '  clear                Clear terminal output',
        '  exit                 Return to app',
      ]);
    } else if (lower === 'start') {
      const nextMsg = `Assessment ready. Active track remains "${ageGroup}". Use "level <group>" to switch tracks anytime.`;
      setOutput((prev) => [...prev, nextMsg]);
      speak('Starting assessment.', 'en-US');
    } else if (lower.startsWith('level ')) {
      const requested = cmd.slice(6).trim().toLowerCase();
      const matched = AGE_GROUPS.find((g) => g.toLowerCase() === requested);
      if (matched) {
        setAgeGroup(matched);
        const msg = `Track updated to: ${matched}`;
        setOutput((prev) => [...prev, msg]);
        speak(msg, 'en-US');
      } else {
        setOutput((prev) => [
          ...prev,
          `ERROR: Unknown track "${cmd.slice(6).trim()}". Choose one of: ${AGE_GROUPS.join(', ')}`,
        ]);
      }
    } else {
      setOutput((prev) => [
        ...prev,
        'Note: Full Python WASM runtime is not bundled offline in this build. Type "help" for built-in commands.',
      ]);
    }

    setInput('');
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleCommand(input);
    }
  };

  return (
    <div className="min-h-[100dvh] bg-black text-green-500 font-mono p-4 pt-safe pb-safe flex flex-col" dir="ltr">
      <div className="flex justify-between items-center mb-4 border-b border-green-900 pb-2">
        <h1 className="text-xl font-bold tracking-widest text-green-400">THINKING BRIDGE :: TERMINAL</h1>
        <button
          type="button"
          onClick={onComplete}
          className="min-h-[48px] px-4 py-1 border border-green-500 text-green-500 hover:bg-green-500 hover:text-black transition-colors font-bold rounded-sm uppercase tracking-wider text-sm cursor-pointer"
        >
          EXIT
        </button>
      </div>

      <div ref={terminalRef} className="flex-1 overflow-y-auto mb-4 space-y-1.5 p-2 bg-black/50 rounded">
        {output.map((line, i) => (
          <div
            key={i}
            className={`
              ${line.startsWith('>') ? 'text-green-300 font-bold' : ''}
              ${line.startsWith('ERROR') ? 'text-red-500' : ''}
              ${line.startsWith('SYSTEM READY') ? 'text-green-400 font-bold' : ''}
            `}
          >
            {line}
          </div>
        ))}
      </div>

      <div className="flex items-center border-t border-green-900 pt-3 bg-black">
        <span className="mr-3 font-bold text-green-400">{'>'}</span>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          className="flex-1 min-h-[48px] bg-transparent outline-none text-green-400 placeholder-green-900/50 font-mono text-lg"
          placeholder="Type 'start' or 'help'..."
          autoFocus
          spellCheck={false}
        />
      </div>
    </div>
  );
};
