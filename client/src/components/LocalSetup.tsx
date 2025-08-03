import React, { useState } from "react";
import { Button } from "./UI/button";
import { Card, CardContent, CardHeader, CardTitle } from "./UI/card";
import { Input } from "./UI/input";
import { Label } from "./UI/label";
import { Alert, AlertDescription } from "./UI/alert";

interface HabboUser {
  uniqueId: string;
  name: string;
  figureString: string;
  motto: string;
}

interface LocalSetupProps {
  user: HabboUser;
  onStartGame: (config: {
    numTeams: number;
    playersPerTeam: number;
    totalPlanks: number;
    playerNames: string[];
    playerTypes: ('player' | 'npc')[];
  }) => void;
  onBack: () => void;
}

export default function LocalSetup({ user, onStartGame, onBack }: LocalSetupProps) {
  const [numTeams, setNumTeams] = useState(3);
  const [playersPerTeam, setPlayersPerTeam] = useState(2);
  const [totalPlanks, setTotalPlanks] = useState(6);
  const [error, setError] = useState("");

  // Always set planks to 8 regardless of number of teams
  React.useEffect(() => {
    setTotalPlanks(8);
  }, [numTeams]);



  const handleStartGame = () => {
    // Validation
    if (numTeams < 3) {
      setError("Mínimo 3 equipos requeridos");
      return;
    }
    if (playersPerTeam < 2) {
      setError("Mínimo 2 jugadores por equipo requeridos");
      return;
    }
    if (totalPlanks < 5) {
      setError("Mínimo 5 tablas requeridas para ganar");
      return;
    }

    // Generar nombres y tipos automáticamente
    const totalPlayers = numTeams * playersPerTeam;
    
    // Lista de nombres de Habbo para NPCs
    const habboNPCNames = [
      'mateplata', 'surfista', 'veraniego', 'palmera', 'cocodrilo',
      'pescador', 'buceador', 'marinero', 'capitan', 'navegante',
      'explorador', 'aventurero', 'isleno', 'treasure', 'coral'
    ];
    
    const autoPlayerNames = Array(totalPlayers).fill("").map((_, index) => 
      index === 0 ? user.name : habboNPCNames[index - 1] || `NPC${index + 1}`
    );
    const playerTypes = autoPlayerNames.map((_, index) => index === 0 ? 'player' : 'npc');

    setError("");
    onStartGame({
      numTeams,
      playersPerTeam,
      totalPlanks,
      playerNames: autoPlayerNames,
      playerTypes
    });
  };

  return (
    <div 
      className="w-full h-full relative overflow-hidden flex items-center justify-center p-4"
      style={{
        backgroundImage: `url('/assets/fondo mosaico.png')`,
        backgroundRepeat: 'repeat',
        imageRendering: 'pixelated'
      }}
    >

      <Card className="w-full max-w-4xl max-h-[90vh] overflow-hidden relative z-10 flex flex-col justify-center"
            style={{
              backgroundImage: `url('/assets/FONDO DE LA PANTALLA.png')`,
              backgroundSize: 'contain',
              backgroundPosition: 'center',
              backgroundRepeat: 'no-repeat',
              border: 'none',
              borderRadius: '0px',
              imageRendering: 'pixelated',
              boxShadow: 'none',
              minHeight: '550px',
              height: '70vh',
              aspectRatio: '4/3',
              padding: '0'
            }}>
        <CardHeader className="text-center py-3 px-6">
          <div className="relative mb-2 text-center">
            <img 
              src="/assets/titulo del juego.png"
              alt="LA ISLA - Título del juego"
              className="max-h-10 object-contain mx-auto mb-2"
              style={{ imageRendering: 'pixelated' }}
            />
            <div 
              className="px-6 py-2 mx-auto max-w-md font-bold pixel-text"
              style={{
                backgroundImage: `url('/assets/TABLA HORIZONTAL.png')`,
                backgroundSize: '100% 100%',
                backgroundPosition: 'center',
                backgroundRepeat: 'no-repeat',
                border: 'none',
                borderRadius: '0px',
                imageRendering: 'pixelated',
                color: '#FFFFFF',
                textShadow: '2px 2px 0px #000000',
                fontWeight: 'bold',
                fontSize: '18px',
                boxShadow: 'none'
              }}
            >
              <div className="flex items-center justify-center space-x-3">
                <img 
                  src="/assets/SALVAVIDAS.png" 
                  alt="Lifesaver Icon"
                  style={{ imageRendering: 'pixelated' }}
                />
                <span>CONFIGURACIÓN LOCAL</span>
                <img 
                  src="/assets/SALVAVIDAS.png" 
                  alt="Lifesaver Icon"
                  style={{ imageRendering: 'pixelated' }}
                />
              </div>
            </div>
          </div>
          <p className="font-bold pixel-text text-base mb-1" 
             style={{ 
               color: '#FFFFFF',
               textShadow: '2px 2px 0px #000000',
               fontWeight: 'bold',
               fontSize: '14px',
               letterSpacing: '1px',
               background: 'transparent'
             }}>
            CONFIGURA TU PARTIDA LOCAL EN LA ISLA
          </p>
        </CardHeader>
        
        <CardContent className="px-16 py-4 space-y-4" style={{ margin: '0 auto', maxWidth: '85%' }}>
          {/* Game Configuration */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-lg mx-auto">
            <div>
              <Label className="font-bold pixel-text text-base" 
                     style={{ 
                       color: '#FFFFFF',
                       textShadow: '2px 2px 0px #000000',
                       fontWeight: 'bold',
                       fontSize: '16px',
                       background: 'transparent'
                     }}>
                NÚMERO DE EQUIPOS
              </Label>
              <Input
                type="number"
                min="3"
                max="6"
                value={numTeams}
                onChange={(e) => setNumTeams(parseInt(e.target.value) || 3)}
                className="text-amber-900 h-10 text-base pixel-text font-bold mt-1"
                style={{
                  background: '#FFFFFF',
                  border: '2px solid #8B4513',
                  borderRadius: '0px',
                  imageRendering: 'pixelated',
                  boxShadow: 'inset 1px 1px 0px #CCCCCC'
                }}
              />
              <p className="mt-1 font-bold pixel-text text-xs" 
                 style={{ 
                   color: '#FFD700',
                   textShadow: '1px 1px 0px #CC6600',
                   fontWeight: 'bold',
                   background: 'transparent'
                 }}>
                ⚠️ MÍNIMO: 3 EQUIPOS
              </p>
            </div>

            <div>
              <Label className="font-bold pixel-text text-base" 
                     style={{ 
                       color: '#FFFFFF',
                       textShadow: '2px 2px 0px #000000',
                       fontWeight: 'bold',
                       fontSize: '16px',
                       background: 'transparent'
                     }}>
                JUGADORES POR EQUIPO
              </Label>
              <Input
                type="number"
                min="2"
                max="4"
                value={playersPerTeam}
                onChange={(e) => setPlayersPerTeam(parseInt(e.target.value) || 2)}
                className="text-amber-900 h-10 text-base pixel-text font-bold mt-1"
                style={{
                  background: '#FFFFFF',
                  border: '2px solid #8B4513',
                  borderRadius: '0px',
                  imageRendering: 'pixelated',
                  boxShadow: 'inset 1px 1px 0px #CCCCCC'
                }}
              />
              <p className="mt-1 font-bold pixel-text text-xs" 
                 style={{ 
                   color: '#FFD700',
                   textShadow: '1px 1px 0px #CC6600',
                   fontWeight: 'bold',
                   background: 'transparent'
                 }}>
                ⚠️ MÍNIMO: 2 JUGADORES
              </p>
            </div>


          </div>



          {error && (
            <Alert style={{
              background: '#FFE4E1',
              border: '2px solid #FF6B6B',
              borderRadius: '0px',
              imageRendering: 'pixelated'
            }}>
              <AlertDescription className="text-red-800 pixel-text font-bold" style={{  }}>
                {error}
              </AlertDescription>
            </Alert>
          )}

          {/* Action Buttons */}
          <div className="flex space-x-6 justify-center pt-2">
            <Button 
              onClick={onBack}
              className="px-6 py-3 text-base pixel-text font-bold text-white"
              style={{
                backgroundImage: `url('/assets/TABLA HORIZONTAL.png')`,
                backgroundSize: '100% 100%',
                backgroundPosition: 'center',
                backgroundRepeat: 'no-repeat',
                border: 'none',
                borderRadius: '0px',
                imageRendering: 'pixelated',
                textShadow: '2px 2px 0px #000000',
                boxShadow: 'none',
                transition: 'transform 0.1s',
                minWidth: '130px',
                minHeight: '45px'
              }}
              onMouseDown={(e) => e.currentTarget.style.transform = 'translateY(2px)'}
              onMouseUp={(e) => e.currentTarget.style.transform = 'translateY(0px)'}
              onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0px)'}
            >
              ← VOLVER
            </Button>
            
            <Button 
              onClick={handleStartGame}
              className="px-6 py-3 text-base pixel-text font-bold text-white"
              style={{
                backgroundImage: `url('/assets/TABLA HORIZONTAL.png')`,
                backgroundSize: '100% 100%',
                backgroundPosition: 'center',
                backgroundRepeat: 'no-repeat',
                border: 'none',
                borderRadius: '0px',
                imageRendering: 'pixelated',
                textShadow: '2px 2px 0px #000000',
                boxShadow: 'none',
                transition: 'transform 0.1s',
                minWidth: '180px',
                minHeight: '45px'
              }}
              onMouseDown={(e) => e.currentTarget.style.transform = 'translateY(2px)'}
              onMouseUp={(e) => e.currentTarget.style.transform = 'translateY(0px)'}
              onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0px)'}
            >
              <div className="flex items-center justify-center space-x-2">
                <img 
                  src="/assets/INICIAR PARTIDA.png" 
                  alt="Start Game Icon"
                  style={{ imageRendering: 'pixelated' }}
                />
                <span>INICIAR PARTIDA</span>
              </div>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}