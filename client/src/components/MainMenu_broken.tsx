import { useState } from "react";
import { Button } from "./UI/button";
import { Card, CardContent, CardHeader, CardTitle } from "./UI/card";

interface HabboUser {
  uniqueId: string;
  name: string;
  figureString: string;
  motto: string;
}

interface MainMenuProps {
  user: HabboUser;
  onGameModeSelect: (mode: 'local' | 'online' | 'private' | 'spectator') => void;
  onShowRules: () => void;
  onShowCredits: () => void;
}

export default function MainMenu({ user, onGameModeSelect, onShowRules, onShowCredits }: MainMenuProps) {
  // Mock stats for now - later will come from database
  const playerStats = {
    gamesPlayed: 42,
    firstPlaces: 8,
    totalScore: 1337,
    level: 12
  };

  return (
    <div 
      className="w-full h-full relative overflow-hidden"
      style={{
        background: '#0066CC',
        backgroundImage: `
          repeating-linear-gradient(
            0deg,
            #0066CC 0px,
            #0066CC 8px,
            #0077DD 8px,
            #0077DD 16px
          ),
          repeating-linear-gradient(
            90deg,
            transparent 0px,
            transparent 7px,
            rgba(255,255,255,0.05) 7px,
            rgba(255,255,255,0.05) 8px
          )
        `,
        imageRendering: 'pixelated'
      }}
    >
      {/* Pixel art ocean floor */}
      <div className="absolute bottom-0 w-full h-48" 
           style={{
             background: `
               repeating-linear-gradient(
                 90deg,
                 #0044AA 0px, #0044AA 16px,
                 #0055BB 16px, #0055BB 32px,
                 #0066CC 32px, #0066CC 48px,
                 #0055BB 48px, #0055BB 64px
               )
             `,
             imageRendering: 'pixelated'
           }}>
      </div>

      

      {/* Bubbles */}
      <div className="absolute top-1/4 left-1/6 w-4 h-4 bg-white rounded-full opacity-60 animate-bounce" 
           style={{ imageRendering: 'pixelated', animationDelay: '0s' }}></div>
      <div className="absolute top-1/3 right-1/4 w-3 h-3 bg-white rounded-full opacity-50 animate-bounce" 
           style={{ imageRendering: 'pixelated', animationDelay: '1s' }}></div>
      <div className="absolute top-1/2 left-1/3 w-2 h-2 bg-white rounded-full opacity-70 animate-bounce" 
           style={{ imageRendering: 'pixelated', animationDelay: '2s' }}></div>

      {/* Main content container */}
      <div className="flex h-full">
        {/* Left side - Player profile */}
        <div className="w-80 p-6 flex flex-col">
          <Card className="shadow-xl"
                style={{
                  background: '#F4E4BC',
                  border: '4px solid #8B4513',
                  borderRadius: '0px',
                  imageRendering: 'pixelated',
                  boxShadow: '8px 8px 0px #654321'
                }}>
            <CardHeader className="text-center pb-4">
              <div className="flex flex-col items-center space-y-3">
                <img 
                  src={`https://www.habbo.com/habbo-imaging/avatarimage?figure=${user.figureString}&gender=M&direction=2&head_direction=2&action=gesture=sml&size=l`}
                  alt={`Avatar de ${user.name}`}
                  className="bg-white p-2"
                  style={{ 
                    imageRendering: 'pixelated',
                    border: '3px solid #8B4513',
                    borderRadius: '0px'
                  }}
                />
                <h3 className="text-xl pixel-text font-bold text-amber-900 pixel-text pixel-scale-150">{user.name}</h3>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="grid grid-cols-2 gap-3 text-amber-900 pixel-text font-bold pixel-text pixel-scale-100">
                <div className="text-center p-2" 
                     style={{
                       backgroundImage: `url('/assets/RECUADROS DE MADERA.png')`,
                       backgroundSize: '100% 100%',
                       backgroundPosition: 'center',
                       backgroundRepeat: 'no-repeat',
                       border: 'none',
                       borderRadius: '0px',
                       imageRendering: 'pixelated',
                       boxShadow: 'none'
                     }}>
                  <div className="text-2xl pixel-text font-bold pixel-scale-100" style={{ textShadow: '2px 2px 0px #000000' }}>{playerStats.gamesPlayed}</div>
                  <div className="text-xs pixel-text pixel-scale-50" style={{ textShadow: '2px 2px 0px #000000' }}>PARTIDAS</div>
                </div>
                <div className="text-center p-2" 
                     style={{
                       backgroundImage: `url('/assets/RECUADROS DE MADERA.png')`,
                       backgroundSize: '100% 100%',
                       backgroundPosition: 'center',
                       backgroundRepeat: 'no-repeat',
                       border: 'none',
                       borderRadius: '0px',
                       imageRendering: 'pixelated',
                       boxShadow: 'none'
                     }}>
                  <div className="text-2xl pixel-text font-bold pixel-scale-100" style={{ textShadow: '2px 2px 0px #000000' }}>{playerStats.firstPlaces}</div>
                  <div className="text-xs pixel-text pixel-scale-50" style={{ textShadow: '2px 2px 0px #000000' }}>1ER LUGAR</div>
                </div>
                <div className="text-center p-2" 
                     style={{
                       backgroundImage: `url('/assets/RECUADROS DE MADERA.png')`,
                       backgroundSize: '100% 100%',
                       backgroundPosition: 'center',
                       backgroundRepeat: 'no-repeat',
                       border: 'none',
                       borderRadius: '0px',
                       imageRendering: 'pixelated',
                       boxShadow: 'none'
                     }}>
                  <div className="text-2xl pixel-text font-bold pixel-scale-100" style={{ textShadow: '2px 2px 0px #000000' }}>{playerStats.totalScore}</div>
                  <div className="text-xs pixel-text pixel-scale-50" style={{ textShadow: '2px 2px 0px #000000' }}>PUNTAJE</div>
                </div>
                <div className="text-center p-2" 
                     style={{
                       backgroundImage: `url('/assets/RECUADROS DE MADERA.png')`,
                       backgroundSize: '100% 100%',
                       backgroundPosition: 'center',
                       backgroundRepeat: 'no-repeat',
                       border: 'none',
                       borderRadius: '0px',
                       imageRendering: 'pixelated',
                       boxShadow: 'none'
                     }}>
                  <div className="text-2xl pixel-text font-bold pixel-scale-100" style={{ textShadow: '2px 2px 0px #000000' }}>Nv.{playerStats.level}</div>
                  <div className="text-xs pixel-text pixel-scale-50" style={{ textShadow: '2px 2px 0px #000000' }}>NIVEL</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Center - Main menu */}
        <div className="flex-1 flex flex-col items-center justify-center p-6">
          <div className="text-center space-y-8 w-full">
            {/* Game title - Large and centered */}
            <div className="relative mb-12">
              <img 
                src="/assets/titulo del juego.png"
                alt="LA ISLA - Título del juego"
                className="w-full max-w-2xl h-auto object-contain mx-auto"
                style={{
                  imageRendering: 'pixelated',
                  transform: 'scale(1.2)'
                }}
              />
            </div>

            {/* Game mode buttons */}
            <div className="space-y-8"></div>
              <Button 
                onClick={() => onGameModeSelect('local')}
                className="w-80 h-16 text-xl pixel-text font-bold text-white relative pixel-scale-150"
                style={{
                  backgroundImage: `url('/assets/TABLA HORIZONTAL.png')`,
                  backgroundSize: '100% 100%',
                  backgroundPosition: 'center',
                  backgroundRepeat: 'no-repeat',
                  border: 'none',
                  borderRadius: '0px',
                  imageRendering: 'pixelated',
                  fontSize: '18px',
                  textShadow: '2px 2px 0px #000000',
                  boxShadow: 'none',
                  transition: 'transform 0.1s'
                }}
                onMouseDown={(e) => e.currentTarget.style.transform = 'translateY(3px)'}
                onMouseUp={(e) => e.currentTarget.style.transform = 'translateY(0px)'}
                onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0px)'}
              >
                MODO LOCAL
              </Button>

              <Button 
                onClick={() => onGameModeSelect('online')}
                className="w-80 h-16 text-xl pixel-text font-bold text-white relative pixel-scale-150"
                style={{
                  backgroundImage: `url('/assets/TABLA HORIZONTAL.png')`,
                  backgroundSize: '100% 100%',
                  backgroundPosition: 'center',
                  backgroundRepeat: 'no-repeat',
                  border: 'none',
                  borderRadius: '0px',
                  imageRendering: 'pixelated',
                  fontSize: '18px',
                  textShadow: '2px 2px 0px #000000',
                  boxShadow: 'none',
                  transition: 'transform 0.1s'
                }}
                onMouseDown={(e) => e.currentTarget.style.transform = 'translateY(3px)'}
                onMouseUp={(e) => e.currentTarget.style.transform = 'translateY(0px)'}
                onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0px)'}
              >
                MODO EN LÍNEA
              </Button>

              <Button 
                onClick={() => onGameModeSelect('private')}
                className="w-80 h-16 text-xl pixel-text font-bold text-white relative pixel-scale-150"
                style={{
                  backgroundImage: `url('/assets/TABLA HORIZONTAL.png')`,
                  backgroundSize: '100% 100%',
                  backgroundPosition: 'center',
                  backgroundRepeat: 'no-repeat',
                  border: 'none',
                  borderRadius: '0px',
                  imageRendering: 'pixelated',
                  fontSize: '18px',
                  textShadow: '2px 2px 0px #000000',
                  boxShadow: 'none',
                  transition: 'transform 0.1s'
                }}
                onMouseDown={(e) => e.currentTarget.style.transform = 'translateY(3px)'}
                onMouseUp={(e) => e.currentTarget.style.transform = 'translateY(0px)'}
                onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0px)'}
              >
                PARTIDA PRIVADA
              </Button>

              <Button 
                onClick={() => onGameModeSelect('spectator')}
                className="w-80 h-16 text-xl pixel-text font-bold text-white relative pixel-scale-150"
                style={{
                  backgroundImage: `url('/assets/TABLA HORIZONTAL.png')`,
                  backgroundSize: '100% 100%',
                  backgroundPosition: 'center',
                  backgroundRepeat: 'no-repeat',
                  border: 'none',
                  borderRadius: '0px',
                  imageRendering: 'pixelated',
                  fontSize: '18px',
                  textShadow: '2px 2px 0px #000000',
                  boxShadow: 'none',
                  transition: 'transform 0.1s'
                }}
                onMouseDown={(e) => e.currentTarget.style.transform = 'translateY(3px)'}
                onMouseUp={(e) => e.currentTarget.style.transform = 'translateY(0px)'}
                onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0px)'}
              >
                MODO ESPECTADOR
              </Button>
            </div>

            {/* Secondary buttons */}
            <div className="flex space-x-6 justify-center">
              <Button 
                onClick={onShowRules}
                className="w-32 h-12 text-lg pixel-text font-bold text-white pixel-scale-100"
                style={{
                  backgroundImage: `url('/assets/RECUADROS DE MADERA.png')`,
                  backgroundSize: '100% 100%',
                  backgroundPosition: 'center',
                  backgroundRepeat: 'no-repeat',
                  border: 'none',
                  borderRadius: '0px',
                  imageRendering: 'pixelated',
                  fontSize: '16px',
                  textShadow: '2px 2px 0px #000000',
                  boxShadow: 'none',
                  transition: 'transform 0.1s'
                }}
                onMouseDown={(e) => e.currentTarget.style.transform = 'translateY(2px)'}
                onMouseUp={(e) => e.currentTarget.style.transform = 'translateY(0px)'}
                onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0px)'}
              >
                REGLAS
              </Button>

              <Button 
                onClick={onShowCredits}
                className="w-32 h-12 text-lg pixel-text font-bold text-white pixel-scale-100"
                style={{
                  backgroundImage: `url('/assets/RECUADROS DE MADERA.png')`,
                  backgroundSize: '100% 100%',
                  backgroundPosition: 'center',
                  backgroundRepeat: 'no-repeat',
                  border: 'none',
                  borderRadius: '0px',
                  imageRendering: 'pixelated',
                  fontSize: '16px',
                  textShadow: '2px 2px 0px #000000',
                  boxShadow: 'none',
                  transition: 'transform 0.1s'
                }}
                onMouseDown={(e) => e.currentTarget.style.transform = 'translateY(2px)'}
                onMouseUp={(e) => e.currentTarget.style.transform = 'translateY(0px)'}
                onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0px)'}
              >
                CRÉDITOS
              </Button>
            </div>
          </div>
        </div>

        {/* Right side - space for future content or decorative elements */}
        <div className="w-80 p-6 flex flex-col items-center justify-center">
          <div className="text-center text-amber-900 p-4 pixel-text pixel-scale-50"
               style={{
                 background: '#F4E4BC',
                 border: '3px solid #8B4513',
                 borderRadius: '0px',
                 imageRendering: 'pixelated',
                 boxShadow: '4px 4px 0px #654321'
               }}>
            <p className="text-xs pixel-text font-bold mb-2">LA ISLA PUEDE USAR LAS</p>
            <p className="text-xs pixel-text font-bold mb-1">MARCAS COMERCIALES Y</p>
            <p className="text-xs pixel-text font-bold mb-1">PROPIEDAD INTELECTUAL</p>
            <p className="text-xs pixel-text font-bold mb-1">DE HABBO, LO CUAL ESTÁ</p>
            <p className="text-xs pixel-text font-bold">PERMITIDO POR LA POLÍTICA</p>
            <p className="text-xs pixel-text font-bold">DEL SITIO DE FANS DE HABBO</p>
          </div>
        </div>
      </div>
    </div>
  );
}