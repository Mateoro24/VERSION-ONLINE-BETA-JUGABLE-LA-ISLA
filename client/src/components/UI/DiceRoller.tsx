import { useState, useEffect } from "react";
import { useKeyboardControls } from "@react-three/drei";
import { useBridgeGame } from "../../lib/stores/useBridgeGame";
import { useAudio } from "../../lib/stores/useAudio";
import { Card, CardContent } from "./card";
import { Button } from "./button";

export default function DiceRoller() {
  const { rollDice, currentPlayer, gamePhase, isNPCTurn, npcAction, isOnlineGame, authenticatedUser, pendingDiceEffect, hasRolledThisTurn: globalHasRolledThisTurn } = useBridgeGame();
  const { playHit } = useAudio();
  const [isRolling, setIsRolling] = useState(false);
  const [diceValue, setDiceValue] = useState<number | null>(null);
  const [rollAnimation, setRollAnimation] = useState(0);
  const [autoRollTimer, setAutoRollTimer] = useState<number>(0);
  const [autoRollActive, setAutoRollActive] = useState(false);
  const [localHasRolledThisTurn, setLocalHasRolledThisTurn] = useState(false);
  
  // Use server state for online games BUT also check local state for immediate blocking
  const hasRolledThisTurn = isOnlineGame ? (globalHasRolledThisTurn || localHasRolledThisTurn) : localHasRolledThisTurn;

  // Keyboard controls
  const [subscribeKeys, getKeys] = useKeyboardControls();

  useEffect(() => {
    const unsubscribe = subscribeKeys(
      (state) => state.rollDice,
      (pressed) => {
        if (pressed && gamePhase === 'playing' && currentPlayer && !isRolling && !currentPlayer.isNPC && !isNPCTurn && !hasRolledThisTurn) {
          handleRollDice();
        }
      }
    );

    return unsubscribe;
  }, [gamePhase, currentPlayer, isRolling, isNPCTurn]);

  // Clear dice state when team selection is completed
  useEffect(() => {
    if (!pendingDiceEffect && diceValue !== null && !isRolling) {
      // Only clear dice after a longer delay to avoid conflicts
      const timer = setTimeout(() => {
        setDiceValue(null);
        setRollAnimation(0);
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [pendingDiceEffect, diceValue, isRolling]);

  // Reset local hasRolledThisTurn when turn changes
  useEffect(() => {
    setLocalHasRolledThisTurn(false);
  }, [currentPlayer]);

  // Auto-roll timer for current player
  useEffect(() => {
    console.log('🔄 Auto-roll timer effect triggered:', {
      gamePhase,
      currentPlayer: currentPlayer?.name,
      isNPC: currentPlayer?.isNPC,
      isRolling,
      pendingDiceEffect: !!pendingDiceEffect,
      isNPCTurn,
      hasRolledThisTurn
    });
    
    // Check if we should start the auto-roll timer
    const shouldStartTimer = gamePhase === 'playing' && 
                            currentPlayer && 
                            !currentPlayer.isNPC && 
                            !isRolling && 
                            !pendingDiceEffect && 
                            !isNPCTurn && 
                            !hasRolledThisTurn;
    
    if (shouldStartTimer) {
      // Only start timer for human players in their turn
      const isMyTurn = !isOnlineGame || 
        (authenticatedUser && (
          currentPlayer.id === authenticatedUser.uniqueId || 
          currentPlayer.name === authenticatedUser.name ||
          (currentPlayer as any).serverId === authenticatedUser.uniqueId ||
          (currentPlayer as any).localId === authenticatedUser.uniqueId
        ));

      console.log('🎯 Timer eligibility check:', { isMyTurn, isOnlineGame, authenticatedUser: !!authenticatedUser });

      if (isMyTurn) {
        console.log('⏰ Starting auto-roll timer for 20 seconds');
        setAutoRollActive(true);
        setAutoRollTimer(20);

        const countdown = setInterval(() => {
          setAutoRollTimer(prev => {
            console.log(`⏰ Auto-roll countdown: ${prev - 1}`);
            if (prev <= 1) {
              console.log('🎲 Auto-rolling dice - timer expired!');
              clearInterval(countdown);
              setAutoRollActive(false);
              handleRollDice(); // Auto-roll when timer reaches 0
              return 0;
            }
            return prev - 1;
          });
        }, 1000);

        return () => {
          console.log('🧹 Cleaning up auto-roll timer');
          clearInterval(countdown);
          setAutoRollActive(false);
          setAutoRollTimer(0);
        };
      }
    } else {
      console.log('❌ Not starting timer - conditions not met');
      setAutoRollActive(false);
      setAutoRollTimer(0);
    }
  }, [gamePhase, currentPlayer, isRolling, pendingDiceEffect, isNPCTurn, isOnlineGame, authenticatedUser, hasRolledThisTurn]);

  const handleRollDice = async () => {
    console.log('🎲 ATTEMPTING TO ROLL DICE:', {
      playerName: currentPlayer?.name,
      isOnlineGame,
      hasRolledThisTurn,
      globalHasRolledThisTurn,
      localHasRolledThisTurn,
      isRolling,
      pendingDiceEffect: !!pendingDiceEffect,
      gamePhase,
      isNPCTurn
    });
    
    if (isRolling || gamePhase !== 'playing' || !currentPlayer || isNPCTurn || pendingDiceEffect || hasRolledThisTurn) {
      console.log('❌ Cannot roll - conditions not met');
      return;
    }
    
    // Clear auto-roll timer when manually rolling
    setAutoRollActive(false);
    setAutoRollTimer(0);
    
    // Only allow real players to roll dice manually
    if (currentPlayer.isNPC) return;
    
    // Mark that player has rolled this turn IMMEDIATELY to prevent multiple clicks
    // For offline games, use local state; for online games, use temporary local state until server confirms
    if (!isOnlineGame) {
      setLocalHasRolledThisTurn(true);
    } else {
      // Temporarily block in online games until server response
      setLocalHasRolledThisTurn(true);
    }

    // In online games, only allow the authenticated user to roll when it's their turn
    if (isOnlineGame && authenticatedUser) {
      const isMyTurn = currentPlayer.id === authenticatedUser.uniqueId || 
                      currentPlayer.name === authenticatedUser.name ||
                      (currentPlayer as any).serverId === authenticatedUser.uniqueId ||
                      (currentPlayer as any).localId === authenticatedUser.uniqueId;
      if (!isMyTurn) {
        console.log('Not your turn in online game', { 
          currentPlayerId: currentPlayer.id, 
          currentPlayerName: currentPlayer.name,
          currentPlayerServerId: (currentPlayer as any).serverId,
          currentPlayerLocalId: (currentPlayer as any).localId,
          authenticatedUserId: authenticatedUser.uniqueId,
          authenticatedUserName: authenticatedUser.name
        });
        return;
      }
    }

    setIsRolling(true);
    setDiceValue(null);
    
    // Play sound effect
    playHit();

    // Animate dice rolling
    let animationCount = 0;
    const rollInterval = setInterval(() => {
      setRollAnimation(Math.floor(Math.random() * 6) + 1);
      animationCount++;
      
      if (animationCount >= 15) {
        clearInterval(rollInterval);
        
        // Get final dice result
        const result = Math.floor(Math.random() * 6) + 1;
        setDiceValue(result);
        setRollAnimation(result);
        setIsRolling(false);
        
        // Show dice result for 3 seconds before applying effect (reduced from 8 seconds)
        setTimeout(() => {
          rollDice(result);
          // Reset after a delay to show next turn (unless waiting for team selection)
          setTimeout(() => {
            const state = useBridgeGame.getState();
            if (!state.pendingDiceEffect) {
              setDiceValue(null);
              setRollAnimation(0);
            }
          }, 2000);
        }, 3000);
      }
    }, 150);
  };

  const getDiceDisplay = (value: number, isAnimating: boolean = false) => {
    // Show animation gif while rolling
    if (isAnimating && isRolling) {
      return (
        <img 
          src="/assets/DADO ANIMACION LANZAMIENTO.gif" 
          alt="Dice Rolling" 
          style={{ 
            imageRendering: 'pixelated',
            filter: 'drop-shadow(2px 2px 4px rgba(0,0,0,0.5))'
          }} 
        />
      );
    }
    
    // Show specific dice result images
    if (value >= 1 && value <= 6) {
      return (
        <img 
          src={`/assets/DADO ${value}.png`} 
          alt={`Dice ${value}`} 
          style={{ 
            imageRendering: 'pixelated',
            filter: 'drop-shadow(2px 2px 4px rgba(0,0,0,0.5))'
          }} 
        />
      );
    }
    
    // Show closed dice when ready to roll
    return (
      <img 
        src="/assets/DADO CERRADO.png" 
        alt="Dice Closed" 
        style={{ 
          imageRendering: 'pixelated',
          filter: 'drop-shadow(2px 2px 4px rgba(0,0,0,0.5))'
        }} 
      />
    );
  };

  const getDiceEffect = (value: number) => {
    const effects = {
      1: (
        <div className="flex items-center gap-2 bg-black/80 px-3 py-2 rounded border-2 border-yellow-400">
          <img src="/assets/ICONO EFECTOS DE DADOS.png" alt="" className="w-4 h-4" style={{ imageRendering: 'pixelated' }} />
          <span className="text-green-400 pixel-text font-bold text-xs">AÑADIR 1 TABLA</span>
        </div>
      ),
      2: (
        <div className="flex items-center gap-2 bg-black/80 px-3 py-2 rounded border-2 border-red-400">
          <img src="/assets/ICONO EFECTOS DE DADOS.png" alt="" className="w-4 h-4" style={{ imageRendering: 'pixelated' }} />
          <span className="text-red-400 pixel-text font-bold text-xs">ROBAR 1 TABLA</span>
        </div>
      ),
      3: (
        <div className="flex items-center gap-2 bg-black/80 px-3 py-2 rounded border-2 border-blue-400">
          <img src="/assets/ICONO EFECTOS DE DADOS.png" alt="" className="w-4 h-4" style={{ imageRendering: 'pixelated' }} />
          <span className="text-blue-400 pixel-text font-bold text-xs">AÑADIR 1 + DAR 1</span>
        </div>
      ),
      4: (
        <div className="flex items-center gap-2 bg-black/80 px-3 py-2 rounded border-2 border-purple-400">
          <img src="/assets/ICONO EFECTOS DE DADOS.png" alt="" className="w-4 h-4" style={{ imageRendering: 'pixelated' }} />
          <span className="text-purple-400 pixel-text font-bold text-xs">INTERCAMBIAR TABLAS</span>
        </div>
      ),
      5: (
        <div className="flex items-center gap-2 bg-black/80 px-3 py-2 rounded border-2 border-orange-400">
          <img src="/assets/ICONO EFECTOS DE DADOS.png" alt="" className="w-4 h-4" style={{ imageRendering: 'pixelated' }} />
          <span className="text-orange-400 pixel-text font-bold text-xs">PERDER 1 TABLA</span>
        </div>
      ),
      6: (
        <div className="flex items-center gap-2 bg-black/80 px-3 py-2 rounded border-2 border-cyan-400">
          <img src="/assets/ICONO EFECTOS DE DADOS.png" alt="" className="w-4 h-4" style={{ imageRendering: 'pixelated' }} />
          <span className="text-cyan-400 pixel-text font-bold text-xs">DAR 1 TABLA NUEVA</span>
        </div>
      )
    };
    return effects[value as keyof typeof effects] || null;
  };

  if (gamePhase !== 'playing' || !currentPlayer) {
    return null;
  }

  // Check if it's the authenticated user's turn in online games
  const isMyTurn = isOnlineGame && authenticatedUser 
    ? currentPlayer.id === authenticatedUser.uniqueId || 
      currentPlayer.name === authenticatedUser.name ||
      (currentPlayer as any).serverId === authenticatedUser.uniqueId ||
      (currentPlayer as any).localId === authenticatedUser.uniqueId
    : !currentPlayer.isNPC; // In offline games, only show for non-NPC players

  // Show NPC turn information - reduced size
  if (isNPCTurn && currentPlayer.isNPC) {
    return (
      <Card className="bg-black/90 border-2 border-purple-400 max-w-[240px]">
        <CardContent className="p-3 text-center">
          <div className="mb-2">
            <div className="text-purple-400 pixel-text font-bold text-sm mb-1">
              TURNO NPC
            </div>
            <div className="text-white pixel-text text-xs mb-1">
              {currentPlayer.name}
            </div>
            <div className="text-purple-300 pixel-text text-xs">
              ({currentPlayer.teamColor})
            </div>
          </div>
          
          <div className="mb-3">
            <div className="mb-1 flex justify-center">
              {npcAction.includes('preparando') && (
                <img 
                  src="/assets/DADO CERRADO.png" 
                  alt="NPC preparing" 
                  className="animate-pulse w-12 h-12"
                  style={{ 
                    imageRendering: 'pixelated',
                    filter: 'drop-shadow(1px 1px 2px rgba(0,0,0,0.5)) hue-rotate(280deg)'
                  }} 
                />
              )}
              {npcAction.includes('lanzando') && (
                <img 
                  src="/assets/DADO ANIMACION LANZAMIENTO.gif" 
                  alt="NPC rolling" 
                  className="animate-bounce w-12 h-12"
                  style={{ 
                    imageRendering: 'pixelated',
                    filter: 'drop-shadow(1px 1px 2px rgba(0,0,0,0.5)) hue-rotate(280deg)'
                  }} 
                />
              )}
            </div>
          </div>

          <div className="w-full p-2 bg-purple-900/30 border border-purple-600 rounded">
            <div className="text-purple-300 pixel-text text-xs">
              {npcAction.includes('preparando') && 'PREPARANDO...'}
              {npcAction.includes('lanzando') && 'LANZANDO...'}
              {npcAction.includes('obtuvo') && 'APLICANDO...'}
              {!npcAction.includes('preparando') && !npcAction.includes('lanzando') && !npcAction.includes('obtuvo') && 'PROCESANDO...'}
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  // If it's not the player's turn, show waiting message - reduced size
  if (!isMyTurn) {
    return (
      <Card className="bg-black/90 border-2 border-orange-400 max-w-[240px]">
        <CardContent className="p-3 text-center">
          <div className="mb-2">
            <div className="text-orange-400 pixel-text font-bold text-sm mb-1">
              ESPERANDO TURNO
            </div>
            <div className="text-white pixel-text text-xs">
              Turno de {currentPlayer.name}
            </div>
            <div className="text-orange-300 pixel-text text-xs mt-1">
              ({currentPlayer.teamColor})
            </div>
          </div>
          
          <div className="mb-3">
            <div className="mb-1 flex justify-center animate-pulse">
              <img 
                src="/assets/DADO CERRADO.png" 
                alt="Waiting for turn" 
                className="w-12 h-12"
                style={{ 
                  imageRendering: 'pixelated',
                  filter: 'drop-shadow(1px 1px 2px rgba(0,0,0,0.5)) brightness(0.7)'
                }} 
              />
            </div>
          </div>

          <div className="w-full p-2 bg-orange-900/30 border border-orange-600 rounded">
            <div className="text-orange-300 pixel-text text-xs">
              ESPERA TU TURNO
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="bg-black/90 border-2 border-cyan-400 max-w-[280px]">
      <CardContent className="p-4 text-center">
        <div className="mb-3">
          <div className="text-cyan-400 pixel-text font-bold text-sm mb-1">
            LANZAR DADO
          </div>
          <div className="text-white pixel-text text-xs">
            Tu turno
          </div>
          <div className="text-cyan-300 pixel-text text-xs mt-1">
            ({currentPlayer.teamColor})
          </div>
          {/* Auto-roll countdown timer */}
          {autoRollActive && autoRollTimer > 0 && (
            <div className="text-red-400 pixel-text text-xs font-bold animate-pulse mt-2 bg-red-900/20 rounded p-1 border border-red-600">
              AUTO: {autoRollTimer}s
            </div>
          )}
        </div>

        <div className="mb-4">
          <div 
            className={`mb-2 transition-all duration-100 flex justify-center ${
              isRolling ? 'animate-bounce' : ''
            }`}
          >
            <div className="w-16 h-16">
              {isRolling ? getDiceDisplay(rollAnimation, true) : 
               diceValue ? getDiceDisplay(diceValue, false) : 
               getDiceDisplay(0)}
            </div>
          </div>
          
          {diceValue && !isRolling && (
            <div className="flex justify-center">
              {getDiceEffect(diceValue)}
            </div>
          )}
        </div>

        <Button
          onClick={handleRollDice}
          disabled={isRolling || hasRolledThisTurn}
          className="w-full pixel-text font-bold text-xs py-2 transition-all relative overflow-hidden border-none"
          style={{
            backgroundImage: `url('/assets/TABLA HORIZONTAL.png')`,
            backgroundSize: '100% 100%',
            backgroundPosition: 'center',
            backgroundRepeat: 'no-repeat',
            imageRendering: 'pixelated',
            color: isRolling || hasRolledThisTurn ? '#666666' : '#FFFFFF',
            textShadow: '1px 1px 0px #000000',
            filter: isRolling || hasRolledThisTurn ? 'brightness(0.6)' : 'none'
          }}
        >
          {isRolling ? 'LANZANDO...' : hasRolledThisTurn ? 'YA LANZASTE' : 'LANZAR (ESPACIO)'}
        </Button>

        {diceValue && !isRolling && (
          <div className="mt-2 text-cyan-400 pixel-text text-xs animate-pulse">
            APLICANDO...
          </div>
        )}
      </CardContent>
    </Card>
  );
}
