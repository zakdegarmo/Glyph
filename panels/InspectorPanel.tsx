
import React from 'react';
import * as THREE from 'three';
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js';

import { FontUploader } from '../components/FontUploader';
import { Button } from '../components/Button';
import { Slider } from '../components/Slider';
import { DownloadIcon, InfoIcon, LoadingIcon, RefreshIcon, SlidersIcon, StarIcon } from '../components/icons';
import { GenerationTechnique, GeneratedData } from '../types';
import { FavoritesPanel } from './FavoritesPanel';
import type { GenerationMode } from '../App';


interface InspectorPanelProps {
    fontFile: File | null;
    setFontFile: (file: File | null) => void;
    isFontLoading: boolean;
    error: string | null;
    fontLoaded: boolean;
    generationMode: GenerationMode;
    setGenerationMode: (mode: GenerationMode) => void;
    inputText: string;
    setInputText: (text: string) => void;
    technique: GenerationTechnique;
    setTechnique: (technique: GenerationTechnique) => void;
    extrudeSettings: any;
    setExtrudeSettings: (settings: any) => void;
    latheSettings: any;
    setLatheSettings: (settings: any) => void;
    gridSettings: any;
    setGridSettings: (settings: any) => void;
    handleGenerate: () => void;
    modelRef: React.RefObject<THREE.Group>;
    generatedData: GeneratedData | null;
    isLoading: boolean;
    favorites: string[];
    onAddFavorite: (text: string) => void;
    availableGlyphs: string[];
}

export const InspectorPanel: React.FC<InspectorPanelProps> = (props) => {
    const {
        fontFile, setFontFile, isFontLoading, error, fontLoaded,
        generationMode, setGenerationMode, inputText, setInputText,
        technique, setTechnique, extrudeSettings, setExtrudeSettings,
        latheSettings, setLatheSettings, gridSettings, setGridSettings,
        handleGenerate, modelRef, generatedData, isLoading,
        favorites, onAddFavorite, availableGlyphs
    } = props;

    const handleSettingsChange = (
        type: 'extrude' | 'lathe' | 'grid',
        setting: string,
        value: number
    ) => {
        if (type === 'extrude') {
            setExtrudeSettings((prev: any) => ({ ...prev, [setting]: value }));
        } else if (type === 'lathe') {
            setLatheSettings((prev: any) => ({ ...prev, [setting]: value }));
        } else {
            setGridSettings((prev: any) => ({ ...prev, [setting]: value }));
        }
    };

    const handleQuickWord = (word: string) => {
        setInputText(word);
        if (fontLoaded) {
            handleGenerate(); // This will use the new word
        }
    };

    const handleRandomizeSeed = () => {
        setGridSettings((prev: any) => ({ ...prev, seed: Math.random() }));
        if (fontLoaded && (generationMode === 'grid' || generationMode === 'landscape')) {
            handleGenerate();
        }
    };

    const handleDownload = () => {
        const group = modelRef.current;
        if (!group) {
            console.error('Model reference not found for export.');
            return;
        };

        const exporter = new GLTFExporter();
        exporter.parse(
            group,
            (result) => {
                const blob = new Blob([result as ArrayBuffer], { type: 'model/gltf-binary' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                const sanitizedText = (inputText || 'glyph').replace(/[^a-z0-9]/gi, '_').toLowerCase();
                a.download = `${generationMode}_${sanitizedText}.glb`;
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
                URL.revokeObjectURL(url);
            },
            (error) => {
                console.error('An error happened during parsing', error);
            },
            { binary: true }
        );
    };

    return (
        <aside className="w-[380px] flex-shrink-0 bg-bg-light p-6 flex flex-col border-l border-gray-700/50 shadow-lg overflow-y-auto">
            <header className="mb-6">
                <h2 className="text-lg font-semibold text-brand-secondary">Inspector</h2>
                <p className="text-xs text-base-300">Object Properties & Generation Settings</p>
            </header>

            <div className="flex-grow space-y-6">
                <FontUploader onFontFileChange={setFontFile} fontFileName={fontFile?.name || null} />

                {isFontLoading && (
                    <div className="flex items-center justify-center p-4">
                        <LoadingIcon />
                        <span className="ml-3 text-base-200">Parsing font...</span>
                    </div>
                )}

                {error && !isFontLoading && <p className="text-red-400 text-sm text-center mt-4">{error}</p>}

                {fontLoaded && (
                    <div className="space-y-6 animate-fade-in">
                        <GenerationModeSelector generationMode={generationMode} setGenerationMode={setGenerationMode} isLoading={isLoading} />
                        
                        <div>
                            <label htmlFor="glyph-input" className="block text-sm font-medium text-base-200 mb-2">
                                Enter Text
                            </label>
                            <div className="relative flex items-center">
                                <input
                                    id="glyph-input"
                                    type="text"
                                    value={inputText}
                                    onChange={(e) => setInputText(e.target.value)}
                                    className="w-full h-14 bg-bg-dark border-2 border-gray-700 rounded-lg text-white text-2xl text-left font-semibold pl-4 pr-12 focus:ring-2 focus:ring-brand-primary focus:border-brand-primary outline-none transition-all duration-200 disabled:bg-gray-800 disabled:border-gray-700 disabled:cursor-not-allowed disabled:text-gray-500"
                                    placeholder="ALCHEMY"
                                    disabled={isLoading}
                                />
                                <button
                                    onClick={() => onAddFavorite(inputText)}
                                    disabled={isLoading || !inputText.trim()}
                                    className="absolute right-3 text-gray-400 hover:text-white disabled:text-gray-600 disabled:cursor-not-allowed transition-colors"
                                    title="Add to Favorites"
                                >
                                    <StarIcon />
                                </button>
                            </div>
                        </div>

                        {generationMode === 'single' ? (
                            <>
                                <TechniqueSelector technique={technique} setTechnique={setTechnique} isLoading={isLoading} />
                                <GeometrySettings
                                    technique={technique}
                                    extrudeSettings={extrudeSettings}
                                    latheSettings={latheSettings}
                                    handleSettingsChange={handleSettingsChange}
                                    isLoading={isLoading}
                                />
                            </>
                        ) : (
                            <>
                                {generationMode === 'landscape' && <TechniqueSelector technique={technique} setTechnique={setTechnique} isLoading={isLoading} />}
                                <GenerativeSettings gridSettings={gridSettings} handleSettingsChange={handleSettingsChange} handleRandomizeSeed={handleRandomizeSeed} isLoading={isLoading} />
                            </>
                        )}

                        <div className="pt-2">
                            <Button onClick={handleGenerate} className="w-full" variant="primary" disabled={isLoading}>
                                <RefreshIcon />
                                Update Model
                            </Button>
                        </div>

                        <FavoritesPanel
                            favorites={favorites}
                            onWordSelect={handleQuickWord}
                            onAddFavorite={onAddFavorite}
                            isLoading={isLoading}
                            availableGlyphs={availableGlyphs}
                        />

                        {generatedData && (
                            <div className="space-y-4 animate-fade-in pt-4">
                                {generationMode === 'single' && <GenerationDetails generatedData={generatedData} />}
                                <Button onClick={handleDownload} className="w-full" variant="secondary" disabled={isLoading}>
                                    <DownloadIcon />
                                    Download .glb
                                </Button>
                            </div>
                        )}
                    </div>
                )}
            </div>

            <footer className="text-center text-xs text-gray-500 mt-6 pt-6 border-t border-gray-700/50">
                <p>Powered by React and Three.js</p>
            </footer>
        </aside>
    );
};


// Sub-components for the Inspector Panel

const GenerationModeSelector: React.FC<{ generationMode: GenerationMode, setGenerationMode: (m: GenerationMode) => void, isLoading: boolean }> = ({ generationMode, setGenerationMode, isLoading }) => (
    <div>
        <label className="block text-sm font-medium text-base-200 mb-2">Generation Mode</label>
        <div className="flex rounded-md">
            <button
                onClick={() => setGenerationMode('single')}
                className={`w-1/3 py-2 px-4 text-sm font-medium rounded-l-md border border-gray-700 transition-colors focus:outline-none focus:ring-2 focus:ring-brand-primary focus:z-10 ${generationMode === 'single' ? 'bg-brand-primary text-bg-dark border-brand-primary' : 'bg-bg-dark text-base-200 hover:bg-gray-800'}`}
                disabled={isLoading}
            >
                Single
            </button>
            <button
                onClick={() => setGenerationMode('grid')}
                className={`-ml-px w-1/3 py-2 px-4 text-sm font-medium border border-gray-700 transition-colors focus:outline-none focus:ring-2 focus:ring-brand-primary focus:z-10 ${generationMode === 'grid' ? 'bg-brand-primary text-bg-dark border-brand-primary' : 'bg-bg-dark text-base-200 hover:bg-gray-800'}`}
                disabled={isLoading}
            >
                Grid
            </button>
            <button
                onClick={() => setGenerationMode('landscape')}
                className={`-ml-px w-1/3 py-2 px-4 text-sm font-medium rounded-r-md border border-gray-700 transition-colors focus:outline-none focus:ring-2 focus:ring-brand-primary focus:z-10 ${generationMode === 'landscape' ? 'bg-brand-primary text-bg-dark border-brand-primary' : 'bg-bg-dark text-base-200 hover:bg-gray-800'}`}
                disabled={isLoading}
            >
                Landscape
            </button>
        </div>
    </div>
);

const TechniqueSelector: React.FC<{ technique: GenerationTechnique, setTechnique: (t: GenerationTechnique) => void, isLoading: boolean }> = ({ technique, setTechnique, isLoading }) => (
    <div>
        <label className="block text-sm font-medium text-base-200 mb-2">Technique</label>
        <div className="flex rounded-md">
            <button
                onClick={() => setTechnique('Extrude')}
                className={`w-1/2 py-2 px-4 text-sm font-medium rounded-l-md border border-gray-700 transition-colors focus:outline-none focus:ring-2 focus:ring-brand-primary focus:z-10 ${technique === 'Extrude' ? 'bg-brand-primary text-bg-dark border-brand-primary' : 'bg-bg-dark text-base-200 hover:bg-gray-800'}`}
                disabled={isLoading}
            >
                Extrude
            </button>
            <button
                onClick={() => setTechnique('Lathe')}
                className={`-ml-px w-1/2 py-2 px-4 text-sm font-medium rounded-r-md border border-gray-700 transition-colors focus:outline-none focus:ring-2 focus:ring-brand-primary focus:z-10 ${technique === 'Lathe' ? 'bg-brand-primary text-bg-dark border-brand-primary' : 'bg-bg-dark text-base-200 hover:bg-gray-800'}`}
                disabled={isLoading}
            >
                Lathe
            </button>
        </div>
    </div>
);

const GeometrySettings: React.FC<{ technique: GenerationTechnique, extrudeSettings: any, latheSettings: any, handleSettingsChange: any, isLoading: boolean }> = ({ technique, extrudeSettings, latheSettings, handleSettingsChange, isLoading }) => (
    <div className="bg-bg-dark p-4 rounded-lg border border-gray-700/50 space-y-4">
        <div className="flex items-center space-x-3">
            <SlidersIcon />
            <h3 className="font-semibold text-lg text-brand-secondary">Geometry Settings</h3>
        </div>
        {technique === 'Extrude' && (
            <>
                <Slider id="depth" label="Depth" min={1} max={50} step={1} value={extrudeSettings.depth} onChange={(e) => handleSettingsChange('extrude', 'depth', parseFloat(e.target.value))} disabled={isLoading} />
                <Slider id="bevelThickness" label="Bevel Thickness" min={0} max={5} step={0.1} value={extrudeSettings.bevelThickness} onChange={(e) => handleSettingsChange('extrude', 'bevelThickness', parseFloat(e.target.value))} disabled={isLoading} />
                <Slider id="bevelSize" label="Bevel Size" min={0} max={5} step={0.1} value={extrudeSettings.bevelSize} onChange={(e) => handleSettingsChange('extrude', 'bevelSize', parseFloat(e.target.value))} disabled={isLoading} />
            </>
        )}
        {technique === 'Lathe' && (
            <>
                <Slider id="segments" label="Segments" min={3} max={64} step={1} value={latheSettings.segments} onChange={(e) => handleSettingsChange('lathe', 'segments', parseInt(e.target.value))} disabled={isLoading} />
                <Slider id="angle" label="Angle" min={10} max={360} step={1} value={latheSettings.phiLength * (180 / Math.PI)} onChange={(e) => handleSettingsChange('lathe', 'phiLength', parseFloat(e.target.value) * (Math.PI / 180))} disabled={isLoading} />
            </>
        )}
    </div>
);

const GenerativeSettings: React.FC<{ gridSettings: any, handleSettingsChange: any, handleRandomizeSeed: any, isLoading: boolean }> = ({ gridSettings, handleSettingsChange, handleRandomizeSeed, isLoading }) => (
    <div className="bg-bg-dark p-4 rounded-lg border border-gray-700/50 space-y-4">
        <div className="flex items-center space-x-3">
            <SlidersIcon />
            <h3 className="font-semibold text-lg text-brand-secondary">Generative Settings</h3>
        </div>
        <Slider id="noiseScale" label="Noise Scale" min={0.1} max={2} step={0.05} value={gridSettings.noiseScale} onChange={(e) => handleSettingsChange('grid', 'noiseScale', parseFloat(e.target.value))} disabled={isLoading} />
        <Slider id="noiseInfluence" label="Noise Influence" min={0} max={2} step={0.05} value={gridSettings.noiseInfluence} onChange={(e) => handleSettingsChange('grid', 'noiseInfluence', parseFloat(e.target.value))} disabled={isLoading} />
        <Button onClick={handleRandomizeSeed} className="w-full" variant="secondary" disabled={isLoading}>
            <RefreshIcon />
            Randomize Seed
        </Button>
    </div>
);

const GenerationDetails: React.FC<{ generatedData: GeneratedData }> = ({ generatedData }) => (
    <div className="bg-bg-dark p-4 rounded-lg border border-gray-700/50 space-y-4">
        <div className="flex items-center space-x-3">
            <InfoIcon />
            <h3 className="font-semibold text-lg text-brand-secondary">Generation Details</h3>
        </div>
        <p className="text-sm">
            <span className="font-semibold text-base-200">Technique:</span>
            <span className="ml-2 inline-block bg-brand-primary/20 text-brand-secondary px-2 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider">
                {generatedData.technique}
            </span>
        </p>
        <p className="text-xs text-base-300">
            {generatedData.technique === 'Extrude'
                ? 'The 2D outline of the glyphs were extruded to give them depth, creating a solid 3D object.'
                : "The right half of each glyph's outline was spun around a central axis to create this series of rounded 3D objects."
            }
        </p>
    </div>
);
