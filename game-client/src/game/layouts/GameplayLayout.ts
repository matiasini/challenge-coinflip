import { ScaleMode } from '../../framework/layout/LayoutConfig.ts';
import type { LayoutConfig } from '../../framework/layout/LayoutConfig.ts';

export const GameplayLayout =
    {
        balance:
            {
                portrait:
                    {
                        x: 0.5,
                        y: 0.08,
                        width: 0.75,
                        scaleMode: ScaleMode.Width,
                        maxScale: 1
                    },
                landscape:
                    {
                        x: 0.18,
                        y: 0.10,
                        width: 0.28,
                        height: 0.15,
                        scaleMode: ScaleMode.Fit,
                        maxScale: 1
                    }
            } satisfies LayoutConfig,

        coin:
            {
                portrait:
                    {
                        x: 0.5,
                        y: 0.32,
                        width: 0.60,
                        height: 0.28,
                        scaleMode: ScaleMode.Fit,
                        maxScale: 1.6
                    },
                landscape:
                    {
                        x: 0.28,
                        y: 0.53,
                        width: 0.45,
                        height: 0.65,
                        scaleMode: ScaleMode.Fit,
                        maxScale: 1.6
                    }
            } satisfies LayoutConfig
    };