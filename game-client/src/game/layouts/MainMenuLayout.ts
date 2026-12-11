import { ScaleMode } from '../../framework/layout/LayoutConfig.ts';
import type { LayoutConfig } from '../../framework/layout/LayoutConfig.ts';

export const MainMenuLayout =
    {
        hero:
            {
                portrait:
                    {
                        x: 0.5,
                        y: 0.35,
                        width: 0.65,
                        height: 0.40,
                        scaleMode: ScaleMode.Fit
                    },
                landscape:
                    {
                        x: 0.30,
                        y: 0.5,
                        width: 0.45,
                        height: 0.65,
                        scaleMode: ScaleMode.Fit
                    }
            } satisfies LayoutConfig,

        playButton:
            {
                portrait:
                    {
                        x: 0.5,
                        y: 0.80,
                        width: 0.40,
                        scaleMode: ScaleMode.Width
                    },
                landscape:
                    {
                        x: 0.75,
                        y: 0.5,
                        height: 0.30,
                        scaleMode: ScaleMode.Height
                    }
            } satisfies LayoutConfig
    };