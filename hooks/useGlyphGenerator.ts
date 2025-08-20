import { useState, useCallback } from 'react';
import * as opentype from 'opentype.js';
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { GeneratedData, GenerationTechnique } from '../types';
import type { GenerationMode } from '../App';

interface GenerationSettings {
  extrude: {
    depth: number;
    bevelThickness: number;
    bevelSize: number;
  },
  lathe: {
    segments: number;
    phiLength: number;
  }
}

export const useGlyphGenerator = () => {
  const [font, setFont] = useState<opentype.Font | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [generatedData, setGeneratedData] = useState<GeneratedData | null>(null);
  const [fontLoaded, setFontLoaded] = useState<boolean>(false);
  const [isFontLoading, setIsFontLoading] = useState<boolean>(false);
  const [availableGlyphs, setAvailableGlyphs] = useState<string[]>([]);
  
  const loadFont = useCallback(async (fontFile: File) => {
    if (!fontFile) return;
    setIsFontLoading(true);
    setFontLoaded(false);
    setFont(null);
    setGeneratedData(null);
    setError(null);
    setAvailableGlyphs([]);

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const fontBuffer = e.target?.result as ArrayBuffer;
        if (!fontBuffer) throw new Error("Could not read file.");
        const loadedFont = opentype.parse(fontBuffer);
        setFont(loadedFont);
        setFontLoaded(true);

        const glyphs: string[] = [];
        for (let i = 0; i < loadedFont.numGlyphs; i++) {
            const glyph = loadedFont.glyphs.get(i);
            if (glyph.unicode && glyph.path && glyph.path.commands.length > 0) {
                // Filter out non-printable control characters and private use areas to keep the list clean.
                if ((glyph.unicode >= 33) && (glyph.unicode < 0xE000 || glyph.unicode > 0xF8FF)) {
                    glyphs.push(String.fromCharCode(glyph.unicode));
                }
            }
        }
        glyphs.sort();
        setAvailableGlyphs(glyphs);

      } catch (err: any) {
        console.error('Font loading failed:', err);
        setError(err.message || 'Failed to parse font file. Make sure it is a valid .ttf or .otf file.');
        setFont(null);
        setFontLoaded(false);
        setAvailableGlyphs([]);
      } finally {
        setIsFontLoading(false);
      }
    };
    reader.onerror = () => {
      setError('Failed to read font file.');
      setIsFontLoading(false);
    };
    reader.readAsArrayBuffer(fontFile);
  }, []);
  
  const generate = useCallback((text: string, settings: GenerationSettings, technique: GenerationTechnique, mode: GenerationMode) => {
    if (!font) {
      setError('Font not loaded yet.');
      return;
    }
    if (!text) {
      setError('Please enter text to generate.');
      return;
    }

    setIsLoading(true);
    setError(null);
    
    setTimeout(() => {
      try {
        const geometries: THREE.BufferGeometry[] = [];
        let currentX = 0;
        const fontSize = 72;

        for (const char of text) {
          const glyphPath = font.getPath(char, 0, 0, fontSize);
          const advanceWidth = font.getAdvanceWidth(char, fontSize);

          if (glyphPath.commands.length > 0) {
            const path = new THREE.ShapePath();
            for (const cmd of glyphPath.commands) {
              switch (cmd.type) {
                case 'M': path.moveTo(cmd.x, cmd.y); break;
                case 'L': path.lineTo(cmd.x, cmd.y); break;
                case 'C': path.bezierCurveTo(cmd.x1, cmd.y1, cmd.x2, cmd.y2, cmd.x, cmd.y); break;
                case 'Q': path.quadraticCurveTo(cmd.x1, cmd.y1, cmd.x, cmd.y); break;
                case 'Z': if (path.currentPath) path.currentPath.closePath(); break;
              }
            }
            
            const shapes = path.toShapes(true);
            if (shapes.length > 0) {
              let charGeometry: THREE.BufferGeometry;

              if (technique === 'Lathe') {
                const points = shapes[0].getSpacedPoints(32);
                const lathePoints = points
                  .filter(p => p.x >= 0)
                  .sort((a, b) => b.y - a.y);

                if (lathePoints.length > 1) {
                  const first = lathePoints[0];
                  const last = lathePoints[lathePoints.length - 1];
                  if (first.x !== 0) lathePoints.unshift(new THREE.Vector2(0, first.y));
                  if (last.x !== 0) lathePoints.push(new THREE.Vector2(0, last.y));

                  charGeometry = new THREE.LatheGeometry(
                    lathePoints, 
                    settings.lathe.segments, 
                    0, 
                    settings.lathe.phiLength
                  );
                } else {
                  // Skip this character if it can't be lathed
                  currentX += advanceWidth;
                  continue;
                }
              } else {
                const extrudeSettings = {
                  steps: 1,
                  depth: settings.extrude.depth,
                  bevelEnabled: true,
                  bevelThickness: settings.extrude.bevelThickness,
                  bevelSize: settings.extrude.bevelSize,
                  bevelOffset: 0,
                  bevelSegments: 2,
                };
                charGeometry = new THREE.ExtrudeGeometry(shapes, extrudeSettings);
              }
              
              charGeometry.center();

              // For single/grid mode, we translate before merging
              if(mode !== 'landscape') {
                charGeometry.translate(currentX + (advanceWidth / 2), 0, 0);
              }
              
              geometries.push(charGeometry);
            }
          }
          currentX += advanceWidth;
        }

        if (geometries.length === 0) {
          throw new Error(`No renderable characters found in "${text}".`);
        }

        if (mode === 'landscape') {
            setGeneratedData({
                geometry: geometries, // Return array of geometries
                technique
            });
        } else {
            const mergedGeometry = mergeGeometries(geometries);
            mergedGeometry.scale(1, -1, 1);
            mergedGeometry.center();
            mergedGeometry.computeVertexNormals();
            
            setGeneratedData({
              geometry: mergedGeometry,
              technique
            });
        }
        
      } catch (err: any) {
        setError(`Generation failed for '${text}'. ${err.message || ''}`);
        setGeneratedData(null);
      } finally {
        setIsLoading(false);
      }
    }, 10);

  }, [font]);

  return { generatedData, generate, isLoading, error, fontLoaded, isFontLoading, loadFont, availableGlyphs };
};