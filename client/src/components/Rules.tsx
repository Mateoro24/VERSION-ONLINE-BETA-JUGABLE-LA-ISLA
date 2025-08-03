import { Button } from "./UI/button";

interface RulesProps {
  onBackToMenu: () => void;
}

export default function Rules({ onBackToMenu }: RulesProps) {
  return (
    <div 
      className="w-full h-full relative overflow-hidden"
      style={{
        backgroundImage: `url('/assets/fondo mosaico.png')`,
        backgroundRepeat: 'repeat',
        imageRendering: 'pixelated',
        fontFamily: 'EXEPixelPerfect, monospace'
      }}
    >
      {/* Back to Menu Button */}
      <div className="absolute top-4 left-4 z-50">
        <button
          onClick={onBackToMenu}
          className="relative group"
          style={{
            backgroundImage: `url('/assets/TABLA HORIZONTAL.png')`,
            backgroundSize: 'contain',
            backgroundRepeat: 'no-repeat',
            backgroundPosition: 'center',
            width: '200px',
            height: '60px',
            imageRendering: 'pixelated',
            border: 'none',
            cursor: 'pointer'
          }}
        >
          <span 
            className="absolute inset-0 flex items-center justify-center text-white font-bold text-lg"
            style={{ 
              textShadow: '2px 2px 0px #000000',
              fontFamily: 'EXEPixelPerfect, monospace'
            }}
          >
            VOLVER AL MENÚ
          </span>
        </button>
      </div>

      {/* Main rules container with scroll */}
      <div className="w-full h-full flex flex-col items-center justify-start pt-20 pb-8">
        <div className="w-full max-w-4xl mx-auto px-6">
          
          {/* Rules header */}
          <div className="flex items-center justify-center space-x-4 mb-8">
            <img 
              src="/assets/reglas o dudas.png" 
              alt="Rules Icon"
              className="w-16 h-16"
              style={{ imageRendering: 'pixelated' }}
            />
            <h1 className="text-5xl font-bold text-yellow-300"
                style={{ 
                  textShadow: '3px 3px 0px #000000',
                  letterSpacing: '2px',
                  fontFamily: 'EXEPixelPerfect, monospace'
                }}>
              REGLAS DEL JUEGO
            </h1>
            <img 
              src="/assets/reglas o dudas.png" 
              alt="Rules Icon"
              className="w-16 h-16"
              style={{ imageRendering: 'pixelated' }}
            />
          </div>

          {/* Scrollable content container */}
          <div 
            className="max-h-[70vh] overflow-y-auto pr-4"
            style={{
              scrollbarWidth: 'thin',
              scrollbarColor: '#8B4513 #F4E4BC'
            }}
          >
            {/* Single unified rules section */}
            <div 
              className="w-full p-8 mb-6"
              style={{
                background: '#F4E4BC',
                border: '6px solid #8B4513',
                borderRadius: '0px',
                imageRendering: 'pixelated',
                boxShadow: '8px 8px 0px #654321'
              }}
            >
              {/* Game Objective Section */}
              <div className="mb-8">
                <div className="flex items-center space-x-4 mb-6">
                  <img 
                    src="/assets/ISLA PEQUEÑA.png" 
                    alt="Island Icon"
                    className="w-12 h-12"
                    style={{ imageRendering: 'pixelated' }}
                  />
                  <h2 className="text-3xl font-bold text-amber-900" style={{ fontFamily: 'EXEPixelPerfect, monospace' }}>
                    OBJETIVO DEL JUEGO
                  </h2>
                </div>
                <p className="text-amber-900 text-xl leading-relaxed mb-4" style={{ fontFamily: 'EXEPixelPerfect, monospace' }}>
                  <strong>¡Construye un puente hacia la isla!</strong> Colabora con tu equipo para ser los primeros en conectar vuestra balsa con la isla central.
                </p>
                <p className="text-amber-900 text-xl leading-relaxed mb-6" style={{ fontFamily: 'EXEPixelPerfect, monospace' }}>
                  <strong>CONDICIÓN DE VICTORIA:</strong> El primer equipo que complete exactamente <strong>8 TABLAS</strong> en su puente ganará la partida, sin importar el número de equipos o jugadores.
                </p>
              </div>

              {/* How to Play Section */}
              <div className="mb-8">
                <div className="flex items-center space-x-4 mb-6">
                  <img 
                    src="/assets/DADO CERRADO.png" 
                    alt="Dice Icon"
                    className="w-12 h-12"
                    style={{ imageRendering: 'pixelated' }}
                  />
                  <h2 className="text-3xl font-bold text-amber-900" style={{ fontFamily: 'EXEPixelPerfect, monospace' }}>
                    CÓMO JUGAR
                  </h2>
                </div>
                <div className="text-amber-900 text-xl space-y-4" style={{ fontFamily: 'EXEPixelPerfect, monospace' }}>
                  <p><strong>1.</strong> Los jugadores se turnan para lanzar el dado</p>
                  <p><strong>2.</strong> Cada resultado tiene efectos diferentes sobre las tablas</p>
                  <p><strong>3.</strong> Usa las tablas ganadas para construir tu puente hacia la isla</p>
                  <p><strong>4.</strong> ¡Coopera con tu equipo para llegar a las 8 tablas primero!</p>
                </div>
              </div>

              {/* Dice Effects Section */}
              <div className="mb-8">
                <div className="flex items-center space-x-4 mb-6">
                  <img 
                    src="/assets/ICONO EFECTOS DE DADOS.png" 
                    alt="Dice Effects Icon"
                    className="w-12 h-12"
                    style={{ imageRendering: 'pixelated' }}
                  />
                  <h2 className="text-3xl font-bold text-amber-900" style={{ fontFamily: 'EXEPixelPerfect, monospace' }}>
                    EFECTOS DEL DADO
                  </h2>
                </div>
                <div className="text-amber-900 text-lg space-y-4" style={{ fontFamily: 'EXEPixelPerfect, monospace' }}>
                  <div className="flex items-center space-x-4">
                    <img src="/assets/DADO 1.png" alt="Dice 1" className="w-10 h-10" style={{ imageRendering: 'pixelated' }} />
                    <span><strong>1:</strong> Tu equipo pierde 1 tabla</span>
                  </div>
                  <div className="flex items-center space-x-4">
                    <img src="/assets/DADO 2.png" alt="Dice 2" className="w-10 h-10" style={{ imageRendering: 'pixelated' }} />
                    <span><strong>2:</strong> Robas 1 tabla de otro equipo</span>
                  </div>
                  <div className="flex items-center space-x-4">
                    <img src="/assets/DADO 3.png" alt="Dice 3" className="w-10 h-10" style={{ imageRendering: 'pixelated' }} />
                    <span><strong>3:</strong> Tu equipo gana 1 tabla</span>
                  </div>
                  <div className="flex items-center space-x-4">
                    <img src="/assets/DADO 4.png" alt="Dice 4" className="w-10 h-10" style={{ imageRendering: 'pixelated' }} />
                    <span><strong>4:</strong> Tu equipo + otro equipo ganan 1 tabla cada uno</span>
                  </div>
                  <div className="flex items-center space-x-4">
                    <img src="/assets/DADO 5.png" alt="Dice 5" className="w-10 h-10" style={{ imageRendering: 'pixelated' }} />
                    <span><strong>5:</strong> Intercambias todas las tablas con otro equipo</span>
                  </div>
                  <div className="flex items-center space-x-4">
                    <img src="/assets/DADO 6.png" alt="Dice 6" className="w-10 h-10" style={{ imageRendering: 'pixelated' }} />
                    <span><strong>6:</strong> Das 1 tabla nueva a otro equipo</span>
                  </div>
                </div>
              </div>

              {/* Game Controls Section */}
              <div className="mb-8">
                <div className="flex items-center space-x-4 mb-6">
                  <img 
                    src="/assets/Finger_push.gif" 
                    alt="Controls Icon"
                    className="w-12 h-12"
                    style={{ imageRendering: 'pixelated' }}
                  />
                  <h2 className="text-3xl font-bold text-amber-900" style={{ fontFamily: 'EXEPixelPerfect, monospace' }}>
                    CONTROLES
                  </h2>
                </div>
                <div className="text-amber-900 text-xl space-y-4" style={{ fontFamily: 'EXEPixelPerfect, monospace' }}>
                  <p><strong>ESPACIO:</strong> Lanzar dado en tu turno</p>
                  <p><strong>ENTER:</strong> Confirmar acción</p>
                  <p><strong>ESC:</strong> Cancelar acción</p>
                  <p><strong>CLICK:</strong> Interactuar con botones</p>
                </div>
              </div>

              {/* Victory Conditions Section */}
              <div className="mb-6">
                <div className="flex items-center space-x-4 mb-6">
                  <img 
                    src="/assets/PROGRESO TABLA.png" 
                    alt="Victory Icon"
                    className="w-12 h-12"
                    style={{ imageRendering: 'pixelated' }}
                  />
                  <h2 className="text-3xl font-bold text-amber-900" style={{ fontFamily: 'EXEPixelPerfect, monospace' }}>
                    CONDICIONES DE VICTORIA
                  </h2>
                </div>
                <div className="text-amber-900 text-xl space-y-4" style={{ fontFamily: 'EXEPixelPerfect, monospace' }}>
                  <p>✅ <strong>Para ganar:</strong> Tu equipo debe conseguir exactamente <strong>8 TABLAS</strong></p>
                  <p>🎯 <strong>Regla universal:</strong> Siempre son 8 tablas, independientemente del número de equipos</p>
                  <p>🤝 <strong>Trabajo en equipo:</strong> Todos los miembros del equipo ganador celebran juntos</p>
                  <p>⚡ <strong>Final de partida:</strong> La partida termina en el momento que un equipo alcanza las 8 tablas</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}