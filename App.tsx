
import React, { useState, useRef, useEffect, useCallback } from 'react';
import * as THREE from 'three';

import { useGlyphGenerator } from './hooks/useGlyphGenerator';
import { Viewer3D, CameraMode } from './components/Viewer3D';
import { HierarchyPanel } from './panels/HierarchyPanel';
import { InspectorPanel } from './panels/InspectorPanel';
import { ConsolePanel, ConsoleMessage } from './panels/ConsolePanel';
import { LoadingIcon } from './components/icons';
import { backendService } from './services/backendService';
import { GenerationTechnique } from './types';

export type GenerationMode = 'single' | 'grid' | 'landscape';

const App: React.FC = () => {
  // 3D Generation State
  const [inputText, setInputText] = useState<string>('ALCHEMY');
  const [fontFile, setFontFile] = useState<File | null>(null);
  const [technique, setTechnique] = useState<GenerationTechnique>('Extrude');
  const [generationMode, setGenerationMode] = useState<GenerationMode>('landscape');
  
  const [extrudeSettings, setExtrudeSettings] = useState({ depth: 8, bevelThickness: 1, bevelSize: 0.5 });
  const [latheSettings, setLatheSettings] = useState({ segments: 16, phiLength: Math.PI * 2 });
  const [gridSettings, setGridSettings] = useState({ noiseScale: 0.5, noiseInfluence: 0.5, seed: Math.random() });

  const [cameraMode, setCameraMode] = useState<CameraMode>('orbit');
  
  // Favorites State
  const [favorites, setFavorites] = useState<string[]>(['ALCHEMY', 'SOL', 'LUNA', 'AQUA', 'MAGIC']);

  const { generatedData, generate, isLoading, error, fontLoaded, isFontLoading, loadFont, availableGlyphs } = useGlyphGenerator();
  const modelRef = useRef<THREE.Group>(null);
  const isFirstLoad = useRef(true);

  // Console State
  const [consoleMessages, setConsoleMessages] = useState<ConsoleMessage[]>([]);
  const [isProcessingCommand, setIsProcessingCommand] = useState(false);

  // Initial greeting
  useEffect(() => {
    setConsoleMessages([{ type: 'system', text: 'MyOS 3D Environment Initialized. Awaiting directives.' }]);
  }, []);

  const handleAddFavorite = useCallback((text: string) => {
    const trimmedText = text.trim();
    if (trimmedText && !favorites.includes(trimmedText)) {
      setFavorites(prev => [trimmedText, ...prev]);
    }
  }, [favorites]);

  const handleSendCommand = async (command: string) => {
    setConsoleMessages(prev => [...prev, { type: 'command', text: command }]);
    setIsProcessingCommand(true);
    try {
      const response = await backendService.sendMessage(command);
      setConsoleMessages(prev => [...prev, { type: 'response', text: response.payload }]);
    } catch (err: any) {
      setConsoleMessages(prev => [...prev, { type: 'error', text: err.message }]);
    } finally {
      setIsProcessingCommand(false);
    }
  };

  useEffect(() => {
    if (fontFile) {
      isFirstLoad.current = true;
      loadFont(fontFile);
    }
  }, [fontFile, loadFont]);

  // Effect for the very first generation upon font load
  useEffect(() => {
    if (isFirstLoad.current && fontLoaded) {
      isFirstLoad.current = false;
      if (inputText.trim()) {
        generate(inputText, { extrude: extrudeSettings, lathe: latheSettings }, technique, generationMode);
      }
    }
  }, [fontLoaded, generate, inputText, extrudeSettings, latheSettings, technique, generationMode]);

  const handleGenerate = useCallback(() => {
    if (inputText.trim() && fontLoaded) {
      generate(inputText, { extrude: extrudeSettings, lathe: latheSettings }, technique, generationMode);
    }
  }, [inputText, fontLoaded, generate, extrudeSettings, latheSettings, technique, generationMode]);

  return (
    <div className="flex flex-col h-screen w-full bg-bg-dark font-sans text-base-100">
      <header className="flex-shrink-0 bg-bg-light border-b border-gray-700/50 px-6 py-2 flex items-center shadow-md z-20">
        <h1 className="text-xl font-bold text-brand-primary">MyOS 3D IDE</h1>
      </header>
      
      <div className="flex flex-grow overflow-hidden">
        <HierarchyPanel />

        <main className="flex-grow flex flex-col relative" style={{ minWidth: 0 }}>
          <div className="flex-grow relative">
            {isLoading && !generatedData && (
              <div className="absolute inset-0 flex items-center justify-center bg-bg-dark/50 z-10">
                  <LoadingIcon />
              </div>
            )}
            <div className="w-full h-full relative">
              <Viewer3D 
                generatedData={generatedData}
                modelRef={modelRef}
                cameraMode={cameraMode}
                setCameraMode={setCameraMode}
                generationMode={generationMode}
                gridSettings={gridSettings}
              />
            </div>
          </div>
          <ConsolePanel 
            messages={consoleMessages} 
            onSendCommand={handleSendCommand}
            isProcessing={isProcessingCommand}
          />
        </main>
        
        <InspectorPanel
            fontFile={fontFile}
            setFontFile={setFontFile}
            isFontLoading={isFontLoading}
            error={error}
            fontLoaded={fontLoaded}
            generationMode={generationMode}
            setGenerationMode={setGenerationMode}
            inputText={inputText}
            setInputText={setInputText}
            technique={technique}
            setTechnique={setTechnique}
            extrudeSettings={extrudeSettings}
            setExtrudeSettings={setExtrudeSettings}
            latheSettings={latheSettings}
            setLatheSettings={setLatheSettings}
            gridSettings={gridSettings}
            setGridSettings={setGridSettings}
            handleGenerate={handleGenerate}
            modelRef={modelRef}
            generatedData={generatedData}
            isLoading={isLoading}
            favorites={favorites}
            onAddFavorite={handleAddFavorite}
            availableGlyphs={availableGlyphs}
        />
      </div>
    </div>
  );
};

export default App;
