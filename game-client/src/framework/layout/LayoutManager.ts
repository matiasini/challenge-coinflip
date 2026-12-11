import { Container } from 'pixi.js';

import { ScaleMode } from './LayoutConfig.ts';
import type { LayoutConfig, LayoutProperties } from './LayoutConfig.ts';

import { Orientation } from './ViewportManager.ts';
import type { ViewportInfo } from './ViewportManager.ts';

interface LayoutEntry
{
    element: Container;
    config: LayoutConfig;

    originalWidth: number;
    originalHeight: number;

    originalScaleX: number;
    originalScaleY: number;
}

export class LayoutManager
{
    private readonly entries = new Map<Container, LayoutEntry>();

    private viewport: ViewportInfo;

    constructor(viewport: ViewportInfo)
    {
        this.viewport = viewport;
    }

    public addElement(element: Container, config: LayoutConfig): void
    {
        const bounds = element.getLocalBounds();

        const entry: LayoutEntry =
            {
                element: element,
                config: config,

                originalWidth: bounds.width,
                originalHeight: bounds.height,

                originalScaleX: element.scale.x,
                originalScaleY: element.scale.y
            };

        this.entries.set(element, entry);

        this.applyLayout(entry);
    }

    public removeElement(element: Container): void
    {
        this.entries.delete(element);
    }

    public update(viewport: ViewportInfo): void
    {
        this.viewport = viewport;

        for (const entry of this.entries.values())
        {
            this.applyLayout(entry);
        }
    }

    private applyLayout(entry: LayoutEntry): void
    {
        let config = entry.config.portrait;

        if (this.viewport.orientation === Orientation.Landscape)
        {
            if (entry.config.landscape)
            {
                config = entry.config.landscape;
            }
        }

        const element = entry.element;

        // Position
        const x = this.viewport.width * config.x + (config.offsetX ?? 0);
        const y = this.viewport.height * config.y + (config.offsetY ?? 0);

        element.position.set(x, y);

        // Scale mode
        const mode = config.scaleMode ?? ScaleMode.Original;

        // Preserve original scale
        if (mode === ScaleMode.Original)
        {
            element.scale.set(entry.originalScaleX, entry.originalScaleY);

            return;
        }

        // Validate original dimensions
        if (entry.originalWidth <= 0 || entry.originalHeight <= 0)
        {
            return;
        }

        // Calculate target dimensions
        const targetWidth = this.viewport.width * (config.width ?? 1);
        const targetHeight = this.viewport.height * (config.height ?? 1);

        const widthScale = targetWidth / entry.originalWidth;
        const heightScale = targetHeight / entry.originalHeight;

        // Non-uniform scaling
        if (mode === ScaleMode.Stretch)
        {
            const scaleX = this.clampScale(widthScale, config);
            const scaleY = this.clampScale(heightScale, config);

            element.scale.set(scaleX, scaleY);

            return;
        }

        // Uniform scaling
        let scale = 1;

        switch (mode)
        {
            case ScaleMode.Width:
                scale = widthScale;
                break;

            case ScaleMode.Height:
                scale = heightScale;
                break;

            case ScaleMode.Fit:
                scale = Math.min(widthScale, heightScale);
                break;

            case ScaleMode.Cover:
                scale = Math.max(widthScale, heightScale);
                break;
        }

        scale = this.clampScale(scale, config);

        element.scale.set(scale);
    }

    private clampScale(value: number, config: LayoutProperties): number
    {
        const minScale = config.minScale ?? 0;
        const maxScale = config.maxScale ?? Infinity;

        return Math.max(minScale, Math.min(maxScale, value));
    }
    
    public destroy(): void
    {
        this.entries.clear();
    }
}