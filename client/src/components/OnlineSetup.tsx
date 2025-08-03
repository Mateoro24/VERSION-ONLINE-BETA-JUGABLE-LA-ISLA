import React, { useState, useEffect } from "react";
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

interface GameRoom {
  id: string;
  hostName: string;
  numTeams: number;
  playersPerTeam: number;
  totalPlanks: number;
  currentPlayers: number;
  maxPlayers: number;
  createdAt: string;
}

interface RoomDetails {
  id: string;
  hostName: string;
  numTeams: number;
  playersPerTeam: number;
  totalPlanks: number;
  players: Array<{
    id: string;
    name: string;
    isHost: boolean;
  }>;
  currentPlayers: number;
  maxPlayers: number;
  status: string;
  gameState?: {
    currentTurnIndex: number;
    currentPlayerId: string;
    currentRound: number;
    turnOrder: string[];
    teams: Array<{
      id: string;
      color: string;
      planksToIsland: number;
      distanceToIsland: number;
      players: string[];
    }>;
    diceHistory: Array<{
      playerId: string;
      playerName: string;
      diceValue: number;
      effect: string;
      timestamp: string;
    }>;
    winningTeam?: string;
  };
}

interface OnlineSetupProps {
  user: HabboUser;
  onStartGame: (config: {
    numTeams: number;
    playersPerTeam: number;
    totalPlanks: number;
    isHost: boolean;
    playerNames?: string[];
    playerTypes?: ('player' | 'npc')[];
    roomId?: string;
    gameState?: any;
  }) => void;
  onBack: () => void;
}

export default function OnlineSetup({ user, onStartGame, onBack }: OnlineSetupProps) {
  const [mode, setMode] = useState<'select' | 'host' | 'join' | 'room-browser'>('select');
  const [numTeams, setNumTeams] = useState(3);
  const [playersPerTeam, setPlayersPerTeam] = useState(2);
  const [totalPlanks, setTotalPlanks] = useState(6);
  const [searching, setSearching] = useState(false);
  const [playersInRoom, setPlayersInRoom] = useState<string[]>([]);
  const [error, setError] = useState("");
  const [currentRoomId, setCurrentRoomId] = useState<string | null>(null);
  const [availableRooms, setAvailableRooms] = useState<GameRoom[]>([]);
  const [currentRoomDetails, setCurrentRoomDetails] = useState<RoomDetails | null>(null);
  const [loading, setLoading] = useState(false);

  const fetchAvailableRooms = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/rooms/list');
      const data = await response.json();

      if (response.ok) {
        setAvailableRooms(data.rooms);
        if (data.rooms.length === 0) {
          setError("No hay partidas disponibles. Sé el primero en crear una.");
        } else {
          setError("");
        }
      } else {
        setError("Error al cargar las partidas disponibles.");
      }
    } catch (error) {
      console.error('Error fetching rooms:', error);
      setError("Error de conexión al servidor.");
    } finally {
      setLoading(false);
    }
  };

  const handleSearchGame = () => {
    setMode('room-browser');
    fetchAvailableRooms();
  };

  const handleJoinRoom = async (roomId: string) => {
    try {
      setLoading(true);
      const response = await fetch(`/api/rooms/${roomId}/join`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          playerId: user.uniqueId,
          playerName: user.name
        })
      });

      const data = await response.json();

      if (response.ok) {
        setCurrentRoomId(roomId);
        await fetchRoomDetails(roomId);
        setMode('join');
        setError("");
      } else {
        setError(data.error || "Error al unirse a la partida.");
      }
    } catch (error) {
      console.error('Error joining room:', error);
      setError("Error de conexión al servidor.");
    } finally {
      setLoading(false);
    }
  };

  const fetchRoomDetails = async (roomId: string) => {
    try {
      const response = await fetch(`/api/rooms/${roomId}`);
      const data = await response.json();

      if (response.ok) {
        console.log('Room details updated:', data);
        setCurrentRoomDetails(data);
        setPlayersInRoom(data.players.map((p: any) => p.name));

        // If game has started, immediately transition
        if (data.status === 'playing' && data.gameState) {
          console.log('Game started detected in fetchRoomDetails, transitioning...');
          const playerNames = data.players.map((p: any) => p.name);
          const playerTypes = data.players.map(() => 'player'); // All players are real in online mode

          setTimeout(() => {
            onStartGame({
              numTeams: data.numTeams,
              playersPerTeam: data.playersPerTeam,
              totalPlanks: data.totalPlanks,
              isHost: data.players.find((p: any) => p.isHost)?.id === user.uniqueId,
              playerNames,
              playerTypes,
              roomId,
              gameState: data.gameState
            });
          }, 100);
        }
      }
    } catch (error) {
      console.error('Error fetching room details:', error);
    }
  };

  const handleHostGame = async () => {
    // Validation
    if (numTeams < 3) {
      setError("Mínimo 3 equipos requeridos");
      return;
    }
    if (playersPerTeam < 2) {
      setError("Mínimo 2 jugadores por equipo requeridos");
      return;
    }

    try {
      setLoading(true);
      const response = await fetch('/api/rooms/create', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          hostId: user.uniqueId,
          hostName: user.name,
          numTeams,
          playersPerTeam
        })
      });

      const data = await response.json();

      if (response.ok) {
        setCurrentRoomId(data.room.id);
        setTotalPlanks(data.room.totalPlanks);
        setError("");
        setMode('host');
        setPlayersInRoom([user.name]);
        // Start polling for room updates
        startRoomPolling(data.room.id);
      } else {
        setError(data.error || "Error al crear la partida.");
      }
    } catch (error) {
      console.error('Error creating room:', error);
      setError("Error de conexión al servidor.");
    } finally {
      setLoading(false);
    }
  };

  // Polling for room updates when hosting or in a room
  const startRoomPolling = (roomId: string) => {
    // Clear any existing interval
    if ((window as any).roomPollingInterval) {
      clearInterval((window as any).roomPollingInterval);
    }

    const interval = setInterval(async () => {
      if (mode === 'host' || mode === 'join') {
        await fetchRoomDetails(roomId);

        // Get the latest room details from state
        const latestRoom = currentRoomDetails;
        if (latestRoom && latestRoom.status === 'playing' && latestRoom.gameState) {
          clearInterval(interval);
          delete (window as any).roomPollingInterval;
          console.log('Game started detected, transitioning to game...', latestRoom);

          // Start the game for this player
          const playerNames = latestRoom.players.map(p => p.name);
          const playerTypes = latestRoom.players.map(() => 'player' as const); // All players are real in online mode

          onStartGame({
            numTeams: latestRoom.numTeams,
            playersPerTeam: latestRoom.playersPerTeam,
            totalPlanks: latestRoom.totalPlanks,
            isHost: latestRoom.players.find(p => p.isHost)?.id === user.uniqueId,
            playerNames,
            playerTypes,
            roomId,
            gameState: latestRoom.gameState
          });
        }
      } else {
        clearInterval(interval);
        delete (window as any).roomPollingInterval;
      }
    }, 2000); // Poll every 2 seconds

    // Store interval reference for cleanup
    (window as any).roomPollingInterval = interval;

    // Cleanup on unmount
    return () => {
      clearInterval(interval);
      delete (window as any).roomPollingInterval;
    };
  };

  useEffect(() => {
    if (currentRoomId && (mode === 'host' || mode === 'join')) {
      const cleanup = startRoomPolling(currentRoomId);
      return cleanup;
    }
  }, [currentRoomId, mode, currentRoomDetails]);

  // Cleanup polling on component unmount
  useEffect(() => {
    return () => {
      if ((window as any).roomPollingInterval) {
        clearInterval((window as any).roomPollingInterval);
        delete (window as any).roomPollingInterval;
      }
    };
  }, []);

  const handleStartHostedGame = async () => {
    if (!currentRoomId) {
      setError("Error: No se encontró la sala.");
      return;
    }

    try {
      setLoading(true);
      const response = await fetch(`/api/rooms/${currentRoomId}/start`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          hostId: user.uniqueId
        })
      });

      const data = await response.json();

      if (response.ok) {
        setError("");
        // Need to get the latest room details with player information
        const roomResponse = await fetch(`/api/rooms/${currentRoomId}`);
        const roomData = await roomResponse.json();

        if (roomResponse.ok && roomData.gameState) {
          const playerNames = roomData.players.map((p: any) => p.name);
          const playerTypes = roomData.players.map(() => 'player' as const);

          onStartGame({
            numTeams,
            playersPerTeam,
            totalPlanks,
            isHost: true,
            playerNames,
            playerTypes,
            roomId: currentRoomId,
            gameState: roomData.gameState
          });
        } else {
          setError("Error al obtener el estado del juego.");
        }
      } else {
        setError(data.error || "Error al iniciar la partida.");
      }
    } catch (error) {
      console.error('Error starting game:', error);
      setError("Error de conexión al servidor.");
    } finally {
      setLoading(false);
    }
  };

  const renderRoomBrowser = () => (
    <div className="space-y-6 max-w-2xl mx-auto px-4">
      <div className="text-center mb-6">
        <h3 className="text-xl pixel-text font-bold text-white mb-3" style={{ textShadow: '2px 2px 0px #000000', fontSize: '18px' }}>
          PARTIDAS DISPONIBLES
        </h3>
        <Button 
          onClick={fetchAvailableRooms}
          disabled={loading}
          className="px-5 py-2 text-sm pixel-text font-bold text-white"
          style={{
            background: loading ? '#666666' : '#228B22',
            border: '2px solid #006400',
            borderRadius: '0px',
            imageRendering: 'pixelated',
            textShadow: '1px 1px 0px #000000',
            boxShadow: loading ? 'none' : '0px 3px 0px #006400',
            transform: loading ? 'translateY(1px)' : 'none',
            minWidth: '150px',
            minHeight: '40px',
            fontSize: '14px'
          }}
        >
          {loading ? "ACTUALIZANDO..." : "ACTUALIZAR"}
        </Button>
      </div>

      {availableRooms.length === 0 ? (
        <div 
          className="p-6 text-center mx-auto"
          style={{
            background: '#FFFFFF',
            border: '2px solid #8B4513',
            borderRadius: '0px',
            imageRendering: 'pixelated'
          }}
        >
          <p className="text-amber-900 pixel-text font-bold mb-3 text-base">
            {loading ? "BUSCANDO PARTIDAS..." : "NO HAY PARTIDAS DISPONIBLES"}
          </p>
          <p className="text-amber-700 text-xs pixel-text">
            Sé el primero en crear una nueva partida
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {availableRooms.map((room) => (
            <div 
              key={room.id} 
              className="p-4"
              style={{
                background: '#FFFFFF',
                border: '2px solid #8B4513',
                borderRadius: '0px',
                imageRendering: 'pixelated'
              }}
            >
              <div className="flex justify-between items-center">
                <div className="flex-1">
                  <h4 className="pixel-text font-bold text-amber-900 mb-2" style={{ fontSize: '16px' }}>
                    SALA DE {room.hostName}
                  </h4>
                  <div className="grid grid-cols-3 gap-3 text-center text-xs">
                    <div className="text-amber-800 pixel-text font-bold">
                      <div className="mb-1">CÓDIGO:</div>
                      <div className="text-sm">{room.id}</div>
                    </div>
                    <div className="text-amber-800 pixel-text font-bold">
                      <div className="mb-1">EQUIPOS:</div>
                      <div className="text-sm">{room.numTeams}</div>
                    </div>
                    <div className="text-amber-800 pixel-text font-bold">
                      <div className="mb-1">JUGADORES:</div>
                      <div className="text-sm">{room.currentPlayers}/{room.maxPlayers}</div>
                    </div>
                  </div>
                </div>
                <Button 
                  onClick={() => handleJoinRoom(room.id)}
                  disabled={loading || room.currentPlayers >= room.maxPlayers}
                  className="ml-4 px-4 py-2 text-sm pixel-text font-bold text-white"
                  style={{
                    background: (loading || room.currentPlayers >= room.maxPlayers) ? '#666666' : '#FF6600',
                    border: '2px solid #CC4400',
                    borderRadius: '0px',
                    imageRendering: 'pixelated',
                    textShadow: '1px 1px 0px #000000',
                    boxShadow: (loading || room.currentPlayers >= room.maxPlayers) ? 'none' : '0px 3px 0px #CC4400',
                    transform: (loading || room.currentPlayers >= room.maxPlayers) ? 'translateY(1px)' : 'none',
                    minWidth: '100px',
                    minHeight: '35px',
                    fontSize: '14px'
                  }}
                >
                  {room.currentPlayers >= room.maxPlayers ? "COMPLETA" : "UNIRSE"}
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="flex justify-center space-x-4 mt-6">
        <Button 
          onClick={() => setMode('select')}
          className="px-4 py-2 text-sm pixel-text font-bold text-white"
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
            minWidth: '120px',
            minHeight: '35px',
            fontSize: '14px',
            transition: 'transform 0.1s'
          }}
          onMouseDown={(e) => e.currentTarget.style.transform = 'translateY(2px)'}
          onMouseUp={(e) => e.currentTarget.style.transform = 'translateY(0px)'}
          onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0px)'}
        >
          ← VOLVER AL MENÚ
        </Button>

        <Button 
          onClick={() => setMode('host')}
          className="px-4 py-2 text-sm pixel-text font-bold text-white"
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
            minWidth: '140px',
            minHeight: '35px',
            fontSize: '14px',
            transition: 'transform 0.1s'
          }}
          onMouseDown={(e) => e.currentTarget.style.transform = 'translateY(2px)'}
          onMouseUp={(e) => e.currentTarget.style.transform = 'translateY(0px)'}
          onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0px)'}
        >
          <div className="flex items-center justify-center space-x-1">
            <img 
              src="/assets/afitrion.png" 
              alt="Host Icon"
              style={{ imageRendering: 'pixelated' }}
            />
            <span>CREAR PARTIDA</span>
          </div>
        </Button>
      </div>
    </div>
  );

  const renderJoinedRoom = () => {
    if (!currentRoomDetails) return null;

    return (
      <div className="space-y-4 max-w-xl mx-auto px-4">
        <div className="text-center mb-4">
          <h3 className="text-xl pixel-text font-bold text-white mb-3" style={{ textShadow: '2px 2px 0px #000000', fontSize: '18px' }}>
            SALA DE {currentRoomDetails.hostName}
          </h3>
          <p className="text-white pixel-text font-bold text-sm" style={{ textShadow: '1px 1px 0px #000000' }}>
            CÓDIGO: {currentRoomDetails.id}
          </p>
        </div>

        {/* Game Configuration Display */}
        <div className="grid grid-cols-2 gap-6 max-w-md mx-auto mb-6">
          <div className="text-center">
            <div 
              className="h-12 flex flex-col items-center justify-center p-3"
              style={{
                background: '#FFFFFF',
                border: '2px solid #8B4513',
                borderRadius: '0px',
                imageRendering: 'pixelated'
              }}
            >
              <div className="text-amber-900 pixel-text font-bold text-lg">
                {currentRoomDetails.numTeams}
              </div>
              <div className="text-amber-700 text-xs pixel-text font-bold">
                EQUIPOS
              </div>
            </div>
          </div>
          <div className="text-center">
            <div 
              className="h-12 flex flex-col items-center justify-center p-3"
              style={{
                background: '#FFFFFF',
                border: '2px solid #8B4513',
                borderRadius: '0px',
                imageRendering: 'pixelated'
              }}
            >
              <div className="text-amber-900 pixel-text font-bold text-lg">
                {currentRoomDetails.playersPerTeam}
              </div>
              <div className="text-amber-700 text-xs pixel-text font-bold">
                POR EQUIPO
              </div>
            </div>
          </div>
        </div>

        {/* Players in room */}
        <div className="mb-4">
          <h4 className="text-sm pixel-text font-bold text-white mb-3 text-center" style={{ textShadow: '2px 2px 0px #000000', fontSize: '14px' }}>
            JUGADORES ({currentRoomDetails.currentPlayers}/{currentRoomDetails.maxPlayers})
          </h4>
          <div 
            className="p-3 min-h-24 mx-auto"
            style={{
              background: '#FFFFFF',
              border: '2px solid #8B4513',
              borderRadius: '0px',
              imageRendering: 'pixelated'
            }}
          >
            <div className="grid grid-cols-3 gap-2">
              {currentRoomDetails.players.map((player) => (
                <div 
                  key={player.id}
                  className="p-2 text-center pixel-text font-bold text-xs"
                  style={{
                    background: player.isHost ? '#FFD700' : '#F4E4BC',
                    border: `1px solid ${player.isHost ? '#FF8C00' : '#8B4513'}`,
                    borderRadius: '0px',
                    color: '#8B4513'
                  }}
                >
                  {player.name} {player.isHost && "(HOST)"}
                </div>
              ))}
              {/* Show empty slots */}
              {Array.from({ length: currentRoomDetails.maxPlayers - currentRoomDetails.currentPlayers }, (_, index) => (
                <div 
                  key={`empty-${index}`}
                  className="p-2 text-center pixel-text font-bold text-amber-600 text-xs"
                  style={{
                    background: '#EEEEEE',
                    border: '1px dashed #CCCCCC',
                    borderRadius: '0px'
                  }}
                >
                  ESPERANDO...
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="text-center mb-4">
          <p className="text-white text-sm pixel-text font-bold mb-3" style={{ textShadow: '1px 1px 0px #000000', fontSize: '12px' }}>
            {currentRoomDetails.currentPlayers < currentRoomDetails.maxPlayers 
              ? `ESPERANDO ${currentRoomDetails.maxPlayers - currentRoomDetails.currentPlayers} JUGADOR(ES) MÁS...`
              : "¡SALA COMPLETA! EL HOST PUEDE INICIAR LA PARTIDA."
            }
          </p>
        </div>

        <div className="flex justify-center">
          <Button 
            onClick={() => {
              setMode('room-browser');
              fetchAvailableRooms();
            }}
            className="px-4 py-2 text-sm pixel-text font-bold text-white"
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
              minWidth: '150px',
              minHeight: '35px',
              fontSize: '14px',
              transition: 'transform 0.1s'
            }}
            onMouseDown={(e) => e.currentTarget.style.transform = 'translateY(2px)'}
            onMouseUp={(e) => e.currentTarget.style.transform = 'translateY(0px)'}
            onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0px)'}
          >
            ← SALIR DE LA SALA
          </Button>
        </div>
      </div>
    );
  };

  const renderModeSelection = () => (
    <div className="space-y-4">
      <div className="flex flex-col items-center space-y-6">
        <Button 
          onClick={handleSearchGame}
          disabled={searching}
          className="w-72 h-12 text-base pixel-text font-bold text-white relative"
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
            opacity: searching ? 0.6 : 1
          }}
          onMouseDown={(e) => !searching && (e.currentTarget.style.transform = 'translateY(2px)')}
          onMouseUp={(e) => !searching && (e.currentTarget.style.transform = 'translateY(0px)')}
          onMouseLeave={(e) => !searching && (e.currentTarget.style.transform = 'translateY(0px)')}
        >
          <div className="flex items-center justify-center space-x-2">
            {searching ? (
              <>
                <img 
                  src="/assets/buscar partida.png" 
                  alt="Search Icon"
                  style={{ imageRendering: 'pixelated' }}
                />
                <span>BUSCANDO...</span>
              </>
            ) : (
              <>
                <img 
                  src="/assets/buscar partida.png" 
                  alt="Search Icon"
                  style={{ imageRendering: 'pixelated' }}
                />
                <span>BUSCAR PARTIDA</span>
              </>
            )}
          </div>
        </Button>

        <Button 
          onClick={() => setMode('host')}
          className="w-72 h-12 text-base pixel-text font-bold text-white relative"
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
            transition: 'transform 0.1s'
          }}
          onMouseDown={(e) => e.currentTarget.style.transform = 'translateY(2px)'}
          onMouseUp={(e) => e.currentTarget.style.transform = 'translateY(0px)'}
          onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0px)'}
        >
          <div className="flex items-center justify-center space-x-2">
            <img 
              src="/assets/afitrion.png" 
              alt="Host Icon"
              style={{ imageRendering: 'pixelated' }}
            />
            <span>SER ANFITRIÓN</span>
          </div>
        </Button>
      </div>

      <div className="text-center">
        <p className="text-base pixel-text font-bold text-white mb-2" style={{ textShadow: '2px 2px 0px #000000', fontSize: '16px' }}>JUGANDO COMO: {user.name}</p>
        <p className="text-sm mt-2 text-white" style={{ textShadow: '1px 1px 0px #000000', fontSize: '12px' }}>
          BUSCAR PARTIDA: Se une a una sala existente<br/>
          SER ANFITRIÓN: Crea una nueva sala de juego
        </p>
      </div>
    </div>
  );

  const renderHostSetup = () => {
    const requiredPlayers = numTeams * playersPerTeam;
    const canStartGame = currentRoomDetails ? currentRoomDetails.currentPlayers >= currentRoomDetails.maxPlayers : false;

    return (
      <div className="space-y-3 max-w-xl mx-auto px-2">
        <div className="text-center mb-2">
          <h3 className="text-lg pixel-text font-bold text-white mb-1" style={{ textShadow: '2px 2px 0px #000000', fontSize: '20px' }}>
            CONFIGURANDO SALA
          </h3>
          {currentRoomId && (() => {
            const canStartGameHere = currentRoomDetails ? currentRoomDetails.currentPlayers >= currentRoomDetails.maxPlayers : false;
            return (
              <div className="mb-1">
                <p className="text-white text-xs pixel-text font-bold mb-1" style={{ textShadow: '1px 1px 0px #000000', fontSize: '14px' }}>
                  {canStartGameHere 
                    ? "¡SALA COMPLETA! PUEDES INICIAR LA PARTIDA."
                    : `ESPERANDO ${requiredPlayers - (currentRoomDetails ? currentRoomDetails.currentPlayers : 1)} JUGADOR(ES) MÁS...`
                  }
                </p>
                <p className="text-white pixel-text font-bold text-sm" style={{ textShadow: '1px 1px 0px #000000', fontSize: '16px' }}>
                  CÓDIGO: {currentRoomId}
                </p>
              </div>
            );
          })()}
        </div>

        {/* Configuration Display (Read-only when room is created) */}
        <div className="grid grid-cols-2 gap-4 max-w-md mx-auto mb-3">
          <div className="text-center">
            <Label className="text-white pixel-text font-bold text-sm block mb-2" style={{ textShadow: '2px 2px 0px #000000', fontSize: '16px' }}>
              NÚMERO DE EQUIPOS
            </Label>
            {currentRoomId ? (
              <div 
                className="h-10 text-base pixel-text font-bold flex items-center justify-center text-amber-900"
                style={{
                  background: '#F0F0F0',
                  border: '2px solid #8B4513',
                  borderRadius: '0px',
                  imageRendering: 'pixelated'
                }}
              >
                {numTeams}
              </div>
            ) : (
              <Input
                type="number"
                min="3"
                max="6"
                value={numTeams}
                onChange={(e) => setNumTeams(parseInt(e.target.value) || 3)}
                className="text-amber-900 h-10 text-base pixel-text font-bold text-center"
                style={{
                  background: '#FFFFFF',
                  border: '2px solid #8B4513',
                  borderRadius: '0px',
                  imageRendering: 'pixelated',
                  fontSize: '16px'
                }}
              />
            )}
          </div>

          <div className="text-center">
            <Label className="text-white pixel-text font-bold text-sm block mb-2" style={{ textShadow: '2px 2px 0px #000000', fontSize: '16px' }}>
              JUGADORES POR EQUIPO
            </Label>
            {currentRoomId ? (
              <div 
                className="h-10 text-base pixel-text font-bold flex items-center justify-center text-amber-900"
                style={{
                  background: '#F0F0F0',
                  border: '2px solid #8B4513',
                  borderRadius: '0px',
                  imageRendering: 'pixelated'
                }}
              >
                {playersPerTeam}
              </div>
            ) : (
              <Input
                type="number"
                min="2"
                max="4"
                value={playersPerTeam}
                onChange={(e) => setPlayersPerTeam(parseInt(e.target.value) || 2)}
                className="text-amber-900 h-10 text-base pixel-text font-bold text-center"
                style={{
                  background: '#FFFFFF',
                  border: '2px solid #8B4513',
                  borderRadius: '0px',
                  imageRendering: 'pixelated',
                  fontSize: '16px'
                }}
              />
            )}
          </div>


        </div>

        {/* Players in room - List format */}
        <div className="mb-1">
          <h4 className="text-sm pixel-text font-bold text-white mb-1 text-center" style={{ textShadow: '2px 2px 0px #000000', fontSize: '14px' }}>
            JUGADORES EN SALA ({currentRoomDetails ? currentRoomDetails.currentPlayers : 1}/{requiredPlayers})
          </h4>
          <div 
            className="p-1 mx-auto max-h-24 overflow-y-auto"
            style={{
              background: '#FFFFFF',
              border: '2px solid #8B4513',
              borderRadius: '0px',
              imageRendering: 'pixelated'
            }}
          >
            <div className="space-y-1">
              {/* Header */}
              <div className="grid grid-cols-4 gap-1 p-1 text-xs pixel-text font-bold border-b border-amber-400" style={{ color: '#8B4513', fontSize: '12px' }}>
                <div>JUGADOR</div>
                <div className="text-center">NIV</div>
                <div className="text-center">ROL</div>
                <div className="text-center">VIC</div>
              </div>
              
              {/* Current players */}
              {currentRoomDetails ? currentRoomDetails.players.map((player, index) => {
                // Generate consistent stats based on player name hash
                const nameHash = player.name.split('').reduce((a, b) => a + b.charCodeAt(0), 0);
                const level = (nameHash % 50) + 1;
                const victories = (nameHash % 25) + (player.isHost ? 5 : 0);
                
                return (
                  <div 
                    key={player.id}
                    className="grid grid-cols-4 gap-1 p-1 text-xs pixel-text font-bold"
                    style={{
                      background: player.isHost ? '#FFE4B5' : '#F8F8F8',
                      border: `1px solid ${player.isHost ? '#FF8C00' : '#D4D4D4'}`,
                      borderRadius: '0px',
                      color: '#8B4513',
                      fontSize: '10px'
                    }}
                  >
                    <div className="truncate">{player.name}</div>
                    <div className="text-center">{level}</div>
                    <div className="text-center">{player.isHost ? 'HOST' : 'INV'}</div>
                    <div className="text-center">{victories}</div>
                  </div>
                );
              }) : (
                <div 
                  className="grid grid-cols-4 gap-1 p-1 text-xs pixel-text font-bold"
                  style={{
                    background: '#FFE4B5',
                    border: '1px solid #FF8C00',
                    borderRadius: '0px',
                    color: '#8B4513',
                    fontSize: '10px'
                  }}
                >
                  <div className="truncate">{user.name}</div>
                  <div className="text-center">25</div>
                  <div className="text-center">HOST</div>
                  <div className="text-center">12</div>
                </div>
              )}
              
              {/* Empty slots */}
              {Array.from({ 
                length: Math.max(0, requiredPlayers - (currentRoomDetails ? currentRoomDetails.currentPlayers : 1))
              }, (_, index) => (
                <div 
                  key={`empty-${index}`}
                  className="grid grid-cols-4 gap-1 p-1 text-xs pixel-text font-bold"
                  style={{
                    background: '#F0F0F0',
                    border: '1px dashed #CCCCCC',
                    borderRadius: '0px',
                    color: '#999999',
                    fontSize: '10px'
                  }}
                >
                  <div>Esperando...</div>
                  <div className="text-center">-</div>
                  <div className="text-center">-</div>
                  <div className="text-center">-</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Action Buttons - moved much higher */}
        <div className="flex space-x-3 justify-center mt-1">
          {!currentRoomId ? (
            <>
              <Button 
                onClick={() => setMode('select')}
                disabled={loading}
                className="px-3 py-2 text-sm pixel-text font-bold text-white"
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
                  opacity: loading ? 0.6 : 1,
                  minWidth: '110px',
                  minHeight: '32px',
                  fontSize: '13px',
                  transition: 'transform 0.1s'
                }}
                onMouseDown={(e) => e.currentTarget.style.transform = 'translateY(2px)'}
                onMouseUp={(e) => e.currentTarget.style.transform = 'translateY(0px)'}
                onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0px)'}
              >
                ← CANCELAR
              </Button>

              <Button 
                onClick={handleHostGame}
                disabled={loading}
                className="px-3 py-2 text-sm pixel-text font-bold text-white"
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
                  opacity: loading ? 0.6 : 1,
                  transform: loading ? 'translateY(2px)' : 'none',
                  minWidth: '130px',
                  minHeight: '32px',
                  fontSize: '13px',
                  transition: 'transform 0.1s'
                }}
                onMouseDown={(e) => e.currentTarget.style.transform = 'translateY(2px)'}
                onMouseUp={(e) => e.currentTarget.style.transform = 'translateY(0px)'}
                onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0px)'}
              >
                <div className="flex items-center justify-center space-x-1">
                  {loading ? (
                    <span>CREANDO...</span>
                  ) : (
                    <>
                      <img 
                        src="/assets/afitrion.png" 
                        alt="Host Icon"
                        style={{ imageRendering: 'pixelated' }}
                      />
                      <span>CREAR SALA</span>
                    </>
                  )}
                </div>
              </Button>
            </>
          ) : (
            <>
              <Button 
                onClick={() => {
                  setMode('select');
                  setCurrentRoomId(null);
                  setCurrentRoomDetails(null);
                }}
                className="px-2 py-2 text-sm pixel-text font-bold text-white"
                style={{
                  backgroundImage: `url('/assets/TABLA HORIZONTAL.png')`,
                  backgroundSize: '100% 100%',
                  backgroundPosition: 'center',
                  backgroundRepeat: 'no-repeat',
                  border: 'none',
                  borderRadius: '0px',
                  imageRendering: 'pixelated',
                  textShadow: '1px 1px 0px #000000',
                  boxShadow: 'none',
                  minWidth: '85px',
                  minHeight: '26px',
                  fontSize: '10px'
                }}
              >
                CERRAR SALA
              </Button>
            </>
          )}
        </div>
      </div>
    );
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
      <Card className="w-full max-w-6xl max-h-[90vh] overflow-hidden relative z-10 flex flex-col justify-start"
            style={{
              backgroundImage: `url('/assets/FONDO DE LA PANTALLA.png')`,
              backgroundSize: '100% 100%',
              backgroundPosition: 'center',
              backgroundRepeat: 'no-repeat',
              border: 'none',
              borderRadius: '0px',
              imageRendering: 'pixelated',
              boxShadow: 'none',
              minHeight: '600px',
              height: '85vh',
              width: '90vw',
              padding: '60px 40px 30px 40px'
            }}>
        <CardHeader className="text-center py-0 px-4">
          <div className="relative mb-0 text-center">
            <img 
              src="/assets/titulo del juego.png"
              alt="LA ISLA - Título del juego"
              className="max-h-10 w-auto object-contain mx-auto mb-1"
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
                fontSize: '16px',
                boxShadow: 'none'
              }}
            >
              <div className="flex items-center justify-center space-x-2">
                <img 
                  src="/assets/SALVAVIDAS.png" 
                  alt="Online Mode Icon"
                  style={{ imageRendering: 'pixelated' }}
                />
                <span>MODO EN LÍNEA</span>
                <img 
                  src="/assets/SALVAVIDAS.png" 
                  alt="Online Mode Icon"
                  style={{ imageRendering: 'pixelated' }}
                />
              </div>
            </div>
          </div>
        </CardHeader>

        <CardContent className="px-8 py-2 space-y-3 flex-1 flex flex-col" style={{ margin: '0 auto', maxWidth: '95%' }}>
          {error && (
            <Alert style={{
              background: '#4A4A4A',
              border: '3px solid #2A2A2A',
              borderRadius: '0px',
              imageRendering: 'pixelated',
              padding: '12px'
            }}>
              <AlertDescription className="flex items-center space-x-3">
                <img 
                  src="/assets/ICONO MENSAJE IMPORTANTE.png" 
                  alt="Warning Icon"
                  style={{ imageRendering: 'pixelated' }}
                />
                <span className="text-yellow-300 pixel-text font-bold text-sm">
                  {error}
                </span>
              </AlertDescription>
            </Alert>
          )}

          {/* Non-room states */}
          {!currentRoomId && (
            <>
              {mode === 'select' && renderModeSelection()}
              {mode === 'host' && renderHostSetup()}
              {mode === 'room-browser' && renderRoomBrowser()}
              {mode === 'join' && renderJoinedRoom()}
              
              {/* Back button for non-room states */}
              <div className="flex justify-center mt-auto pt-1">
                <Button 
                  onClick={onBack}
                  className="px-4 py-2 text-sm pixel-text font-bold text-white"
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
                    minWidth: '140px',
                    minHeight: '35px',
                    fontSize: '13px'
                  }}
                  onMouseDown={(e) => e.currentTarget.style.transform = 'translateY(2px)'}
                  onMouseUp={(e) => e.currentTarget.style.transform = 'translateY(0px)'}
                  onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0px)'}
                >
                  ← VOLVER AL MENÚ
                </Button>
              </div>
            </>
          )}

          {/* Room created state - Intelligent layout */}
          {currentRoomId && (() => {
            const canStartGameHere = currentRoomDetails ? currentRoomDetails.currentPlayers >= currentRoomDetails.maxPlayers : false;
            const requiredPlayers = numTeams * playersPerTeam;
            
            return (
              <div className="flex flex-col space-y-2 h-full">
                {/* Top Section: Status and Room Info */}
                <div className="text-center space-y-1">
                  <p className="text-white text-sm pixel-text font-bold" style={{ textShadow: '1px 1px 0px #000000', fontSize: '11px' }}>
                    {canStartGameHere 
                      ? "¡SALA COMPLETA! PUEDES INICIAR LA PARTIDA."
                      : `ESPERANDO ${requiredPlayers - (currentRoomDetails ? currentRoomDetails.currentPlayers : 1)} JUGADOR(ES) MÁS...`
                    }
                  </p>
                  <p className="text-white pixel-text font-bold" style={{ textShadow: '2px 2px 0px #000000', fontSize: '14px' }}>
                    CÓDIGO: {currentRoomId}
                  </p>
                </div>

                {/* Middle Section: Two column layout */}
                <div className="grid grid-cols-2 gap-8 flex-1">
                  {/* Left Column: Configuration */}
                  <div className="space-y-2">
                    <h3 className="text-white pixel-text font-bold text-center mb-2" style={{ textShadow: '2px 2px 0px #000000', fontSize: '16px' }}>
                      CONFIGURACIÓN DE SALA
                    </h3>
                    
                    <div className="space-y-2">
                      <div>
                        <label className="block text-white pixel-text font-bold mb-1" style={{ textShadow: '2px 2px 0px #000000', fontSize: '14px' }}>
                          NÚMERO DE EQUIPOS:
                        </label>
                        <div 
                          className="w-full p-1 text-center pixel-text font-bold"
                          style={{
                            background: '#FFFFFF',
                            border: '2px solid #8B4513',
                            borderRadius: '0px',
                            color: '#8B4513',
                            imageRendering: 'pixelated',
                            fontSize: '14px'
                          }}
                        >
                          {numTeams}
                        </div>
                      </div>

                      <div>
                        <label className="block text-white pixel-text font-bold mb-1" style={{ textShadow: '2px 2px 0px #000000', fontSize: '14px' }}>
                          JUGADORES POR EQUIPO:
                        </label>
                        <div 
                          className="w-full p-1 text-center pixel-text font-bold"
                          style={{
                            background: '#FFFFFF',
                            border: '2px solid #8B4513',
                            borderRadius: '0px',
                            color: '#8B4513',
                            imageRendering: 'pixelated',
                            fontSize: '14px'
                          }}
                        >
                          {playersPerTeam}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Right Column: Players List */}
                  <div className="space-y-2">
                    <h3 className="text-white pixel-text font-bold text-center mb-2" style={{ textShadow: '2px 2px 0px #000000', fontSize: '16px' }}>
                      JUGADORES EN SALA ({currentRoomDetails ? currentRoomDetails.currentPlayers : 1}/{requiredPlayers})
                    </h3>
                    
                    <div 
                      className="p-2 overflow-y-auto"
                      style={{
                        background: '#FFFFFF',
                        border: '2px solid #8B4513',
                        borderRadius: '0px',
                        imageRendering: 'pixelated',
                        maxHeight: '140px',
                        minHeight: '100px'
                      }}
                    >
                      <div className="space-y-2">
                        {/* Header */}
                        <div className="grid grid-cols-4 gap-2 p-2 text-sm pixel-text font-bold border-b-2 border-amber-400" style={{ color: '#8B4513', fontSize: '10px' }}>
                          <div>JUGADOR</div>
                          <div className="text-center">NIV</div>
                          <div className="text-center">ROL</div>
                          <div className="text-center">VIC</div>
                        </div>

                        {/* Players */}
                        {currentRoomDetails && currentRoomDetails.players ? currentRoomDetails.players.map((player) => {
                          const nameHash = player.name.split('').reduce((a, b) => a + b.charCodeAt(0), 0);
                          const level = (nameHash % 50) + 1;
                          const victories = (nameHash % 25) + (player.isHost ? 5 : 0);
                          
                          return (
                            <div 
                              key={player.id}
                              className="grid grid-cols-4 gap-2 p-2 text-sm pixel-text font-bold rounded"
                              style={{
                                background: player.isHost ? '#FFE4B5' : '#F8F8F8',
                                border: `2px solid ${player.isHost ? '#FF8C00' : '#D4D4D4'}`,
                                borderRadius: '0px',
                                color: '#8B4513',
                                fontSize: '10px'
                              }}
                            >
                              <div className="truncate font-bold">{player.name}</div>
                              <div className="text-center">{level}</div>
                              <div className="text-center">{player.isHost ? 'HOST' : 'INV'}</div>
                              <div className="text-center">{victories}</div>
                            </div>
                          );
                        }) : (
                          <div 
                            className="grid grid-cols-4 gap-2 p-2 text-sm pixel-text font-bold"
                            style={{
                              background: '#FFE4B5',
                              border: '2px solid #FF8C00',
                              borderRadius: '0px',
                              color: '#8B4513',
                              fontSize: '10px'
                            }}
                          >
                            <div className="truncate font-bold">{user.name}</div>
                            <div className="text-center">25</div>
                            <div className="text-center">HOST</div>
                            <div className="text-center">12</div>
                          </div>
                        )}
                        
                        {/* Empty slots */}
                        {Array.from({ 
                          length: Math.max(0, requiredPlayers - (currentRoomDetails ? currentRoomDetails.currentPlayers : 1))
                        }, (_, index) => (
                          <div 
                            key={`empty-${index}`}
                            className="grid grid-cols-4 gap-2 p-2 text-sm pixel-text font-bold"
                            style={{
                              background: '#F0F0F0',
                              border: '2px dashed #CCCCCC',
                              borderRadius: '0px',
                              color: '#999999',
                              fontSize: '10px'
                            }}
                          >
                            <div>Esperando...</div>
                            <div className="text-center">-</div>
                            <div className="text-center">-</div>
                            <div className="text-center">-</div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Bottom Section: Action Buttons */}
                <div className="flex justify-center space-x-6 mt-auto">
                  <Button 
                    onClick={() => {
                      setMode('select');
                      setCurrentRoomId(null);
                      setCurrentRoomDetails(null);
                    }}
                    className="px-3 py-1 text-sm pixel-text font-bold text-white"
                    style={{
                      backgroundImage: `url('/assets/TABLA HORIZONTAL.png')`,
                      backgroundSize: '100% 100%',
                      backgroundPosition: 'center',
                      backgroundRepeat: 'no-repeat',
                      border: 'none',
                      borderRadius: '0px',
                      imageRendering: 'pixelated',
                      textShadow: '1px 1px 0px #000000',
                      boxShadow: 'none',
                      minHeight: '32px',
                      minWidth: '120px',
                      fontSize: '12px'
                    }}
                  >
                    CERRAR SALA
                  </Button>

                  <Button 
                    onClick={onBack}
                    className="px-3 py-1 text-sm pixel-text font-bold text-white"
                    style={{
                      backgroundImage: `url('/assets/TABLA HORIZONTAL.png')`,
                      backgroundSize: '100% 100%',
                      backgroundPosition: 'center',
                      backgroundRepeat: 'no-repeat',
                      border: 'none',
                      borderRadius: '0px',
                      imageRendering: 'pixelated',
                      textShadow: '1px 1px 0px #000000',
                      boxShadow: 'none',
                      transition: 'transform 0.1s',
                      minHeight: '32px',
                      minWidth: '120px',
                      fontSize: '12px'
                    }}
                    onMouseDown={(e) => e.currentTarget.style.transform = 'translateY(2px)'}
                    onMouseUp={(e) => e.currentTarget.style.transform = 'translateY(0px)'}
                    onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0px)'}
                  >
                    VOLVER AL MENÚ
                  </Button>

                  <Button 
                    onClick={handleStartHostedGame}
                    disabled={!canStartGameHere || loading}
                    className="px-3 py-1 text-sm pixel-text font-bold text-white"
                    style={{
                      backgroundImage: `url('/assets/TABLA HORIZONTAL.png')`,
                      backgroundSize: '100% 100%',
                      backgroundPosition: 'center',
                      backgroundRepeat: 'no-repeat',
                      border: 'none',
                      borderRadius: '0px',
                      imageRendering: 'pixelated',
                      textShadow: '1px 1px 0px #000000',
                      boxShadow: 'none',
                      opacity: (!canStartGameHere || loading) ? 0.6 : 1,
                      minHeight: '32px',
                      minWidth: '120px',
                      fontSize: '12px'
                    }}
                  >
                    {loading ? "INICIANDO..." : "🎮 INICIAR"}
                  </Button>
                </div>
              </div>
            );
          })()}
        </CardContent>
      </Card>
    </div>
  );
}