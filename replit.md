# Overview
This is a 3D multiplayer board game application, "Bridge Building Game," where players collaborate in teams to construct bridges from their rafts to a central island. The game incorporates dice rolling and strategic plank placement within a retro 80s arcade aesthetic, featuring neon colors, floating animations, and immersive 3D environments including animated oceans, rafts, islands, and player characters. The project aims to deliver an engaging, visually distinct multiplayer experience.

# User Preferences
Preferred communication style: Simple, everyday language.

# Recent Changes
- **August 2025**: Successfully migrated from Replit Agent to standard Replit environment
  - **Habbo Origins API Integration**: Implemented complete avatar system for online multiplayer mode
    - Server now fetches user data from https://origins.habbo.es/api/public/users?name={username}
    - Player avatars display using real Habbo figureString data in online games
    - Avatar URLs generated dynamically: https://www.habbo.com/habbo-imaging/avatarimage?figure={figureString}&direction=3&head_direction=3&size=s&action=none&gesture=nrm
    - Both room creation and joining now store and use authentic Habbo user data
    - Game state properly includes figureString for all online players on rafts
  - Updated loading screen progress bar to authentic pixel art style with 20 discrete segments
  - Replaced smooth gradients with color-coded segments (green/yellow/orange/red progression)
  - Added proper pixel art rendering and black borders for authentic retro aesthetic
  - Updated progress bar to wooden table-themed pixel art style with discrete color-coded segments
  - Applied earthy summer gradient colors: sandy beige, warm sand, golden earth, rich sienna
  - Removed emoji icons and maintained clean pixel art aesthetic matching game's wooden UI theme
- **Game Interface Optimization**: Applied consistent visual improvements to both local and online modes
  - **Local Mode**: Player dice interface (280px), NPC interface (240px), waiting interface (240px)
  - **Online Mode**: TeamSelector reduced from max-md to max-sm/max-xs, compact padding and text sizes
  - **Universal Updates**: TABLA HORIZONTAL.png wooden plank backgrounds on all game buttons
  - **Font Integration**: EXEPixelPerfect font applied to all interface text elements across all modes
  - **Simplified Text**: Removed emojis, shortened effect descriptions for compact interfaces
  - **Online Voting**: Updated restart voting buttons with wooden backgrounds and pixel fonts
  - **Floating Game Assets**: Replaced emoji-based floating elements with animated GIF assets
    - Removed butterflies (mariposas gif.gif) as requested
    - Jellyfish (medusa gif.gif) replace coconuts with reduced count for better performance
    - Fish (peces gif.gif) replace palm leaves with corner positioning
    - Added submarine (suubmarino gif.gif) in bottom-right corner without any effects
    - Added patos.png in bottom-left corner without transparency effects
- **Themed Game Messages**: Updated dice result and effect messages to use themed visual components
  - Dice effect descriptions now display with "ICONO EFECTOS DE DADOS.png" icon and color-coded borders
  - Effect messages use themed emojis and concise text (📈 +1 tabla, 📉 -1 tabla, 🔄 robar tabla, etc.)
  - Applied both client-side (gameLogic.ts) and server-side (routes.ts) message theming
- **Room Creation Menu Font Size**: Increased font sizes in OnlineSetup component for better user experience
  - "CONFIGURANDO SALA" title: 16px → 20px
  - Configuration labels: 14px → 16px  
  - Input fields: 14px → 16px
  - Room code display: 12px → 16px
  - Status messages: 10px → 14px
  - Player list headers: 10px → 12px
  - Updated loading screen progress bar to authentic pixel art style with 20 discrete segments
  - Replaced smooth gradients with color-coded segments (green/yellow/orange/red progression)
  - Added proper pixel art rendering and black borders for authentic retro aesthetic
  - Fixed missing tsx dependency and npm installation
  - Optimized OnlineSetup component layout for better space utilization
  - Adjusted "LA ISLA" title size and positioning to prevent cutoff
  - Repositioned "VOLVER AL MENÚ" button with proper spacing from wooden background borders
  - Reduced component spacing and font sizes for optimal fit within UI bounds
  - Fixed missing tsx dependency and npm installation
  - Optimized OnlineSetup component layout for better space utilization
  - Adjusted "LA ISLA" title size and positioning to prevent cutoff
  - Repositioned "VOLVER AL MENÚ" button with proper spacing from wooden background borders
  - Reduced component spacing and font sizes for optimal fit within UI bounds
- **Font Size Consistency**: Updated all main mode buttons (MODO LOCAL, MODO ONLINE, SALA PRIVADA, MODO ESPECTADOR) to use 16px font size matching REGLAS and CRÉDITOS buttons for visual consistency
- **Layout Optimization**: Redesigned main menu layout to better utilize screen space
  - Reorganized game mode buttons in a 2x2 grid layout for better space utilization
  - Expanded main content area from fixed 384px width to full responsive width with max-width constraint
  - Increased title size and improved vertical spacing for better visual hierarchy
  - Positioned secondary buttons (REGLAS, CRÉDITOS) centered below the main grid
  - Maintained pixel art aesthetic while improving overall screen real estate usage
  - Fixed syntax errors in MainMenu.tsx component that prevented compilation
  - Installed required dependencies (tsx, TypeScript, @types/node)
  - Updated background to use mosaic texture asset as requested
  - Replaced "LA ISLA" text title with the official title asset image
  - Fixed syntax errors in MainMenu.tsx component that prevented compilation
  - Installed required dependencies (tsx, TypeScript, @types/node)
  - Updated background to use mosaic texture asset as requested
- **Font Integration**: Implemented EXEPixelPerfect font throughout entire application with pixel-perfect scaling at 50%, 100%, and 150% levels, maintaining authentic pixel art aesthetic from loading screen through all UI components
  - Fixed critical polling bug where restart voting notifications weren't reaching all players
  - Extended game state polling to continue during 'ended' phase for proper restart proposal synchronization
  - Enhanced logging for better debugging of online multiplayer voting system
- **One-Roll-Per-Turn System**: Implemented comprehensive roll tracking for online multiplayer mode
  - Server-side tracking via `hasRolledThisTurn` state variable
  - Client-side integration with server state synchronization
  - Automatic reset when turns advance
  - Visual feedback with "YA LANZASTE ESTE TURNO" button state
  - Keyboard input blocking after rolling
- **Online Restart Voting System**: Implemented complete restart proposal and voting mechanism
  - Host-initiated restart proposals with vote tracking for all players
  - Real-time voting interface showing all player votes
  - Unanimous YES requirement for restart, single NO returns to menu
  - Server-side state management and client polling for proposal updates
- **Performance Optimizations**: Reduced dice result display time from 8 to 3 seconds and team selection timeout from 20 to 10 seconds for faster gameplay
- **Bug Fixes**: Fixed dice history order inconsistency to show newest entries first for all players including host
- **Avatar Integration**: Implemented comprehensive Habbo Origins API integration for all game modes
  - **Local Mode**: Added authentic Habbo username lookup for NPC players using real Habbo names (mateplata, surfista, veraniego, etc.)
  - **Avatar Caching**: Implemented client-side cache system to prevent repeated API calls for NPC avatars
  - **Avatar Display**: Integrated Habbo avatars in GameScene (rafts), DiceHistory, and all UI components
  - **Fallback System**: Added proper error handling with default avatar fallbacks when API calls fail
  - **Online Mode Enhancement**: Extended existing online avatar system to work seamlessly with new local avatar system
- **Rules Component Overhaul**: Completely redesigned Rules component with improved UX and correct game information
  - **Winning Condition Clarification**: Updated to clearly state universal 8-plank winning condition regardless of team composition
  - **EXEPixelPerfect Font Integration**: Applied consistent pixel art font throughout entire Rules interface
  - **Improved Layout**: Single-column scrollable design with larger fonts (text-xl to text-3xl) for better readability
  - **Back Button**: Added wooden plank-themed "VOLVER AL MENÚ" button using TABLA HORIZONTAL.png asset
  - **Visual Polish**: Enhanced visual hierarchy with proper spacing, larger icons, and themed backgrounds

# System Architecture

## Frontend Architecture
The application uses **React 18** with TypeScript, leveraging the **Three.js ecosystem** (@react-three/fiber, @react-three/drei, @react-three/postprocessing) for 3D rendering. **Vite** serves as the build tool, and **Tailwind CSS** with **shadcn/ui** and **Radix UI** provides styling and UI components. **Zustand** is used for client-side state management.

## Component Structure
Key components include:
- **Game Setup**: For player configuration and team assignment.
- **3D Scene Components**: Models for Ocean, Raft, Island, Plank, and Player with animations.
- **Game Logic**: Manages turn-based dice rolling, plank placement, and win condition checking.
- **UI System**: Displays game controls, progress, and player information.

## Backend Architecture
The backend is an **Express.js** server with TypeScript support. It features a **RESTful API** for game room management, including creation, listing, joining, and starting games. It uses a **memory-based storage interface** for game state.

## Database Design
The project uses **Drizzle ORM** configured for **PostgreSQL** with type-safe schema definitions, integrated with **Neon Database** for serverless connection pooling. This primarily handles user data persistence.

## Game State Management
**Zustand stores** manage game state, audio, and player information. The game implements turn-based logic with dice rolling, plank placement, team coordination, and win condition detection.

## 3D Rendering Pipeline
The 3D environment is rendered via a **Canvas-based pipeline** with shadow mapping and lighting. It supports keyboard controls, asset loading (GLTF models, textures, audio), and an animation system for floating objects, water effects, and player movements. Camera positioning is optimized for gameplay visibility.

## UI/UX Decisions
The game aims for a retro 80s arcade aesthetic with neon colors. Recent visual transformations include a "Habbo Summer Collection" theme, incorporating pixelated interfaces, authentic Habbo-style UI elements (brown/gold window frames, drop shadows), and character/furniture sprites for loading and authentication screens. Team colors are updated to match this palette.

## Feature Specifications
- **Multiplayer**: Supports both local and online multiplayer modes.
- **Online Game Ending System**: Features host-controlled game ending with voting mechanics for restarting or returning to the menu.
- **Online Team Selection**: Exclusive team selection for the current player, with waiting indicators for others.
- **Custom Asset Integration**: Uses custom illustrations including TABLA HORIZONTAL.png for planks, ISLA PEQUEÑA.png for the central island, and BALSA FINAL.png for team rafts, with team color accents and proper scaling.
- **Victory System**: Win conditions are based on the number of teams, with corresponding plank requirements.
- **Authentication**: Includes guest mode and integration with an "La Isla" branding concept, potentially with Habbo Origins for online play. Development mode allows for auto-login.
- **Game Setup**: Simplified local setup where Player 1 is the user and others are NPCs. Online setup includes room creation and joining.
- **Team Progress Display**: Toggleable display showing team progress towards the island.

# External Dependencies

## Core Framework Dependencies
- **React Three Fiber**: 3D scene graph and rendering engine.
- **Vite**: Frontend build tool and development server.
- **Express.js**: Backend web application framework.
- **TypeScript**: Type safety across frontend and backend.

## Database and ORM
- **Drizzle ORM**: Type-safe database operations and schema management.
- **Neon Database**: Serverless PostgreSQL hosting.
- **PostgreSQL**: Primary database engine for user data persistence.

## UI and Styling
- **Tailwind CSS**: Utility-first CSS framework.
- **Radix UI**: Headless component primitives for accessibility.
- **shadcn/ui**: Pre-built component library built on Radix.
- **Lucide React**: Icon library for UI elements.

## Audio and Interaction
- **Audio API**: Browser-native audio for sound effects and music.
- **React Three Drei**: Provides utilities for keyboard controls.
- **TanStack React Query**: For server state management.

## 3D Graphics and Animation
- **Three.js**: Core 3D graphics library.
- **React Three Drei**: Utility components for Three.js.
- **React Three Postprocessing**: Visual effects and shaders.
- **vite-plugin-glsl**: GLSL shader language support.