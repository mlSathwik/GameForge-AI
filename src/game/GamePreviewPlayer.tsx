import React from 'react';
import type { GameConfig, GameTelemetry } from '../types/game';
import { getInteractionCategory } from '../data/presets';
import { PhaserGameCanvas } from './PhaserGameCanvas';
import { NoCommandGameCanvas } from './NoCommandGameCanvas';

interface GamePreviewPlayerProps {
  config: GameConfig;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onTelemetry: (telemetry: GameTelemetry) => void;
  onGameOverScore?: (score: number) => void;
}

export const GamePreviewPlayer: React.FC<GamePreviewPlayerProps> = ({
  config,
  soundEnabled,
  onToggleSound,
  onTelemetry,
  onGameOverScore,
}) => {
  const category = getInteractionCategory(config.genre, config.interactionType);

  if (category === 'no-command') {
    return (
      <NoCommandGameCanvas
        config={config}
        soundEnabled={soundEnabled}
        onToggleSound={onToggleSound}
        onTelemetry={onTelemetry}
        onGameOverScore={onGameOverScore}
      />
    );
  }

  return (
    <PhaserGameCanvas
      config={config}
      soundEnabled={soundEnabled}
      onToggleSound={onToggleSound}
      onTelemetry={onTelemetry}
      onGameOverScore={onGameOverScore}
    />
  );
};
