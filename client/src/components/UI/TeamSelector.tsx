import React from "react";
import { useBridgeGame, Team } from "../../lib/stores/useBridgeGame";
import { Card, CardContent, CardHeader, CardTitle } from "./card";
import { Button } from "./button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./select";

export default function TeamSelector() {
  const { 
    pendingDiceEffect, 
    applySelectedTeamEffect, 
    setPendingDiceEffect, 
    currentPlayer, 
    isOnlineGame, 
    authenticatedUser 
  } = useBridgeGame();
  const [selectedTeamId, setSelectedTeamId] = React.useState<string>("");
  const [autoSelectTimer, setAutoSelectTimer] = React.useState<number>(0);

  // Debug logging
  React.useEffect(() => {
    console.log('TEAM SELECTOR STATE CHANGE:', {
      pendingDiceEffect: !!pendingDiceEffect,
      needsTeamSelection: pendingDiceEffect?.needsTeamSelection,
      availableTeams: pendingDiceEffect?.availableTeams?.length,
      selectedTeamId
    });
  }, [pendingDiceEffect, selectedTeamId]);

  // Check if current user is the one who needs to make the decision
  const isCurrentPlayerTurn = isOnlineGame 
    ? currentPlayer?.id === authenticatedUser?.uniqueId || currentPlayer?.serverId === authenticatedUser?.uniqueId
    : true; // In local games, always show to the human player

  // Auto-select timer - only for current player
  React.useEffect(() => {
    let countdown: NodeJS.Timeout | null = null;
    
    if (pendingDiceEffect?.needsTeamSelection && isCurrentPlayerTurn) {
      setAutoSelectTimer(10); // Reduced from 20 to 10 seconds
      
      countdown = setInterval(() => {
        setAutoSelectTimer(prev => {
          console.log('Timer countdown:', prev); // Debug logging
          if (prev <= 1) {
            if (countdown) clearInterval(countdown);
            // Auto-select random team using setTimeout to avoid render issues
            setTimeout(() => {
              const randomTeamId = pendingDiceEffect.availableTeams[
                Math.floor(Math.random() * pendingDiceEffect.availableTeams.length)
              ]?.id;
              console.log('Auto-selecting team:', randomTeamId); // Debug logging
              if (randomTeamId) {
                applySelectedTeamEffect(randomTeamId);
              }
            }, 0);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      setAutoSelectTimer(0);
    }

    return () => {
      if (countdown) clearInterval(countdown);
    };
  }, [pendingDiceEffect?.needsTeamSelection, isCurrentPlayerTurn]);

  console.log('TEAM SELECTOR RENDER CHECK:', {
    hasPendingDiceEffect: !!pendingDiceEffect,
    needsTeamSelection: pendingDiceEffect?.needsTeamSelection,
    selectionType: pendingDiceEffect?.selectionType,
    diceResult: pendingDiceEffect?.diceResult,
    isCurrentPlayerTurn
  });

  if (!pendingDiceEffect?.needsTeamSelection) {
    console.log('TEAM SELECTOR NOT SHOWING - Missing pending dice effect');
    return null;
  }

  console.log('TEAM SELECTOR PERMISSION CHECK:', {
    isOnlineGame,
    currentPlayerId: currentPlayer?.id,
    currentPlayerServerId: currentPlayer?.serverId,
    authenticatedUserId: authenticatedUser?.uniqueId,
    isCurrentPlayerTurn
  });

  const getEffectDescription = () => {
    switch (pendingDiceEffect.selectionType) {
      case 'steal':
        return "ROBAR 1 TABLA DE OTRO EQUIPO";
      case 'give':
        return "TU EQUIPO + EQUIPO SELECCIONADO GANAN 1 TABLA";
      case 'switch':
        return "INTERCAMBIAR TODAS LAS TABLAS";
      case 'donate':
        return "DAR 1 TABLA NUEVA AL EQUIPO SELECCIONADO";
      default:
        return "SELECCIONAR EQUIPO OBJETIVO";
    }
  };

  const getDiceIcon = (value: number) => {
    const icons = { 1: "🎯", 2: "🔄", 3: "🤝", 4: "↔️", 5: "❌", 6: "🎁" };
    return icons[value as keyof typeof icons] || "🎲";
  };

  const handleConfirmSelection = () => {
    if (selectedTeamId) {
      setAutoSelectTimer(0); // Clear timer when manually confirming
      console.log('CONFIRMING TEAM SELECTION:', {
        selectedTeamId,
        pendingDiceEffect,
        availableTeams: pendingDiceEffect?.availableTeams
      });
      applySelectedTeamEffect(selectedTeamId);
      // Reset selection after applying
      setSelectedTeamId("");
    } else {
      console.log('NO TEAM SELECTED - cannot confirm');
    }
  };

  const handleCancel = () => {
    setAutoSelectTimer(0); // Clear timer when cancelling
    console.log('Cancelling team selection');
    setPendingDiceEffect(null);
  };

  const getTeamColor = (color: string) => {
    const colorMap: { [key: string]: string } = {
      'rojo': '#ef4444',
      'azul': '#3b82f6', 
      'verde': '#22c55e',
      'amarillo': '#eab308',
      'púrpura': '#a855f7',
      'naranja': '#f97316'
    };
    return colorMap[color.toLowerCase()] || '#6b7280';
  };

  // Show waiting message for other players - reduced size
  if (!isCurrentPlayerTurn) {
    return (
      <div className="absolute inset-0 flex items-center justify-center bg-black/70 z-[9999] pointer-events-none">
        <Card className="bg-black/90 border-2 border-cyan-400 max-w-xs w-full mx-4 relative">
          <CardHeader className="p-3">
            <CardTitle className="text-cyan-400 text-center flex items-center justify-center gap-2">
              <span className="text-lg">⏳</span>
              <span className="pixel-text font-bold text-sm">ESPERANDO</span>
            </CardTitle>
            <p className="text-yellow-300 text-center pixel-text font-bold text-xs">
              {currentPlayer?.name || 'Jugador'} decidiendo...
            </p>
          </CardHeader>
          
          <CardContent className="space-y-3 p-3">
            <div className="text-center">
              <div className="text-cyan-300 pixel-text text-xs mb-1">
                DADO: {pendingDiceEffect.diceResult}
              </div>
              <div className="text-gray-400 pixel-text text-xs">
                {getEffectDescription()}
              </div>
            </div>
            
            {/* Animated waiting indicator */}
            <div className="flex justify-center items-center space-x-1">
              <div className="animate-bounce bg-cyan-400 rounded-full w-1 h-1" style={{ animationDelay: '0ms' }}></div>
              <div className="animate-bounce bg-cyan-400 rounded-full w-1 h-1" style={{ animationDelay: '150ms' }}></div>
              <div className="animate-bounce bg-cyan-400 rounded-full w-1 h-1" style={{ animationDelay: '300ms' }}></div>
            </div>
            
            <div className="text-center text-gray-500 pixel-text text-xs">
              ESPERA SU SELECCIÓN
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Show team selection interface for current player - reduced size
  return (
    <div className="absolute inset-0 flex items-center justify-center bg-black/70 z-[9999] pointer-events-auto">
      <Card className="bg-black/90 border-2 border-yellow-400 max-w-sm w-full mx-4 relative pointer-events-auto">
        <CardHeader className="p-3">
          <CardTitle className="text-yellow-400 text-center flex items-center justify-center gap-2">
            <span className="text-lg">{pendingDiceEffect.diceResult}</span>
            <span className="pixel-text font-bold text-sm">RESULTADO</span>
          </CardTitle>
          <p className="text-cyan-300 text-center pixel-text text-xs mb-2">
            {getEffectDescription()}
          </p>
          {/* Auto-select countdown timer */}
          <div className="text-red-400 text-center pixel-text text-xs font-bold animate-pulse bg-red-900/20 rounded p-1 border border-red-600">
            AUTO: {autoSelectTimer}s
          </div>
        </CardHeader>
        
        <CardContent className="space-y-3 p-3">
          <div>
            <label className="text-white pixel-text font-bold text-xs mb-2 block">
              SELECCIONA EQUIPO:
            </label>
            
            <div className="grid gap-1">
              {pendingDiceEffect.availableTeams.map((team: Team) => (
                <button
                  key={team.id}
                  onClick={() => {
                    console.log('TEAM BUTTON CLICKED:', {
                      teamId: team.id,
                      teamColor: team.color,
                      currentSelected: selectedTeamId
                    });
                    setSelectedTeamId(team.id);
                  }}
                  type="button"
                  className={`
                    flex items-center gap-2 p-2 rounded transition-all cursor-pointer pointer-events-auto border
                    ${selectedTeamId === team.id 
                      ? 'border-yellow-400 bg-yellow-400/20 text-yellow-300' 
                      : 'border-gray-600 bg-gray-800 text-white hover:bg-gray-700'
                    }
                  `}
                >
                  <div 
                    className="w-3 h-3 rounded-full border border-gray-400 flex-shrink-0"
                    style={{ backgroundColor: getTeamColor(team.color) }}
                  />
                  <div className="flex-1 text-left">
                    <div className="pixel-text font-bold text-xs">EQUIPO {team.color.toUpperCase()}</div>
                    <div className="pixel-text text-xs text-gray-400">
                      {team.planksToIsland}/{team.distanceToIsland} TABLAS
                    </div>
                  </div>
                  {selectedTeamId === team.id && (
                    <div className="text-yellow-400 text-sm">✓</div>
                  )}
                </button>
              ))}
            </div>
          </div>

          {pendingDiceEffect.selectionType === 'steal' && (
            <div className="bg-red-900/30 border border-red-600 rounded p-1">
              <p className="text-red-300 pixel-text text-xs">
                SI NO TIENE TABLAS, PIERDES EFECTO
              </p>
            </div>
          )}

          {pendingDiceEffect.selectionType === 'donate' && (
            <div className="bg-orange-900/30 border border-orange-600 rounded p-1">
              <p className="text-orange-300 pixel-text text-xs">
                NECESITAS 1+ TABLA PARA DONAR
              </p>
            </div>
          )}

          <div className="flex gap-1">
            <Button
              onClick={handleConfirmSelection}
              disabled={!selectedTeamId}
              className="flex-1 pixel-text font-bold text-xs py-2 transition-all relative overflow-hidden border-none"
              style={{
                backgroundImage: `url('/assets/TABLA HORIZONTAL.png')`,
                backgroundSize: '100% 100%',
                backgroundPosition: 'center',
                backgroundRepeat: 'no-repeat',
                imageRendering: 'pixelated',
                color: selectedTeamId ? '#FFFFFF' : '#666666',
                textShadow: '1px 1px 0px #000000',
                filter: selectedTeamId ? 'none' : 'brightness(0.6)'
              }}
              type="button"
            >
              ✓ CONFIRMAR
            </Button>
            
            <Button
              onClick={handleCancel}
              className="flex-1 pixel-text font-bold text-xs py-2 transition-all relative overflow-hidden border-none"
              style={{
                backgroundImage: `url('/assets/TABLA HORIZONTAL.png')`,
                backgroundSize: '100% 100%',
                backgroundPosition: 'center',
                backgroundRepeat: 'no-repeat',
                imageRendering: 'pixelated',
                color: '#FFFFFF',
                textShadow: '1px 1px 0px #000000',
                filter: 'hue-rotate(180deg)'
              }}
              type="button"
            >
              ✗ CANCELAR
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}