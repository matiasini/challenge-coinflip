import { ScaleMode } from '../../framework/layout/LayoutConfig.ts';
import type { LayoutConfig } from '../../framework/layout/LayoutConfig.ts';

export const GameplayLayout =
    {
        hero:
            {
                portrait:
                    {
                        x: 0.5,
                        y: 0.5,
                        width: 0.65,
                        height: 0.45,
                        scaleMode: ScaleMode.Fit
                    },
                landscape:
                    {
                        x: 0.5,
                        y: 0.5,
                        width: 0.50,
                        height: 0.65,
                        scaleMode: ScaleMode.Fit
                    }
            } satisfies LayoutConfig,

        backButton:
            {
                portrait:
                    {
                        x: 0.05,
                        y: 0.05,
                        scaleMode: ScaleMode.Original
                    },
                landscape:
                    {
                        x: 0.05,
                        y: 0.05,
                        scaleMode: ScaleMode.Original
                    }
            } satisfies LayoutConfig
    };