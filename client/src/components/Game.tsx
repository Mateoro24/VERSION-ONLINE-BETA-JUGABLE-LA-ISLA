import { useState } from "react";
import AuthScreen from "./AuthScreen";
import MainMenu from "./MainMenu";
import LocalSetup from "./LocalSetup";
import OnlineSetup from "./OnlineSetup";
import GameSetup from "./GameSetup";
import GameScene from "./GameScene";
import Rules from "./Rules";
import { useBridgeGame } from "../lib/stores/useBridgeGame";

interface HabboUser {
  uniqueId: string;
  name: string;
  figureString: string;
  motto: string;
}

export default function Game() {
  const { gamePhase, setAuthenticatedUser, authenticatedUser, initializeGame, initializeOnlineGame, resetToMenu } = useBridgeGame();
  const [currentView, setCurrentView] = useState<'auth' | 'menu' | 'local-setup' | 'online-setup' | 'game' | 'rules' | 'credits'>('auth');

  const handleAuthSuccess = (user: HabboUser, mode: 'online' | 'offline') => {
    setAuthenticatedUser(user, mode);
    setCurrentView('menu');
  };

  const handleGameModeSelect = (mode: 'local' | 'online' | 'private' | 'spectator') => {
    console.log('Selected game mode:', mode);
    if (mode === 'local') {
      setCurrentView('local-setup');
    } else if (mode === 'online') {
      setCurrentView('online-setup');
    } else {
      // For private and spectator modes, show a placeholder for now
      setCurrentView('game');
    }
  };

  const handleStartLocalGame = (config: {
    numTeams: number;
    playersPerTeam: number;
    totalPlanks: number;
    playerNames: string[];
    playerTypes: ('player' | 'npc')[];
  }) => {
    console.log('Starting local game with config:', config);
    // Initialize the game with local configuration
    initializeGame(config.playersPerTeam, config.numTeams, config.playerNames, config.playerTypes);
    setCurrentView('game');
  };

  const handleStartOnlineGame = (config: {
    numTeams: number;
    playersPerTeam: number;
    totalPlanks: number;
    isHost: boolean;
    playerNames?: string[];
    playerTypes?: ('player' | 'npc')[];
    roomId?: string;
    gameState?: any;
  }) => {
    console.log('Starting online game with config:', config);
    
    if (config.gameState && config.playerNames && config.playerTypes && config.roomId) {
      // Initialize online multiplayer game with server state
      initializeOnlineGame(
        config.playersPerTeam, 
        config.numTeams, 
        config.playerNames, 
        config.playerTypes,
        config.roomId,
        config.gameState
      );
    } else {
      // Fallback to local game
      initializeGame(config.playersPerTeam, config.numTeams, config.playerNames || []);
    }
    
    setCurrentView('game');
  };

  const handleBackToMenu = () => {
    // Reset game state but maintain authentication
    resetToMenu();
    setCurrentView('menu');
  };

  const handleShowRules = () => {
    console.log('Show rules clicked');
    setCurrentView('rules');
  };

  const handleShowCredits = () => {
    console.log('Show credits clicked');
    setCurrentView('credits');
  };

  return (
    <div className="w-full h-full relative">
      {currentView === 'auth' && <AuthScreen onAuthSuccess={handleAuthSuccess} />}
      {currentView === 'menu' && authenticatedUser && (
        <MainMenu 
          user={authenticatedUser}
          onGameModeSelect={handleGameModeSelect}
          onShowRules={handleShowRules}
          onShowCredits={handleShowCredits}
        />
      )}
      {currentView === 'local-setup' && authenticatedUser && (
        <LocalSetup 
          user={authenticatedUser}
          onStartGame={handleStartLocalGame}
          onBack={() => setCurrentView('menu')}
        />
      )}
      {currentView === 'online-setup' && authenticatedUser && (
        <OnlineSetup 
          user={authenticatedUser}
          onStartGame={handleStartOnlineGame}
          onBack={() => setCurrentView('menu')}
        />
      )}
      {currentView === 'rules' && (
        <Rules onBackToMenu={() => setCurrentView('menu')} />
      )}
      {currentView === 'credits' && (
        <div className="w-full h-full flex items-center justify-center"
             style={{
               backgroundImage: `url('/assets/fondo mosaico.png')`,
               backgroundRepeat: 'repeat',
               imageRendering: 'pixelated'
             }}>
          <div className="text-center pixel-text pixel-scale-150">
            <h1 className="text-4xl font-bold text-yellow-300 mb-4"
                style={{ textShadow: '3px 3px 0px #000000' }}>
              CRÉDITOS
            </h1>
            <p className="text-white text-xl mb-8">¡Próximamente!</p>
            <button 
              onClick={() => setCurrentView('menu')}
              className="px-6 py-3 bg-amber-600 text-white font-bold rounded-lg hover:bg-amber-700"
            >
              VOLVER AL MENÚ
            </button>
          </div>
        </div>
      )}
      {currentView === 'game' && (
        <>
          {gamePhase === 'setup' && <GameSetup />}
          {(gamePhase === 'playing' || gamePhase === 'ended') && <GameScene onBackToMenu={handleBackToMenu} />}
        </>
      )}
    </div>
  );
}