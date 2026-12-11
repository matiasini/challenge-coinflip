import { ScaleMode } from '../../framework/layout/LayoutConfig.ts';
import type { LayoutConfig } from '../../framework/layout/LayoutConfig.ts';

export const ConnectionLayout =
    {
        statusText:
            {
                portrait:
                    {
                        x: 0.5,
                        y: 0.5,
                        width: 0.65,
                        scaleMode: ScaleMode.Width,
                        maxScale: 1.2
                    },
                landscape:
                    {
                        x: 0.5,
                        y: 0.5,
                        width: 0.35,
                        scaleMode: ScaleMode.Width,
                        maxScale: 1.2
                    }
            } satisfies LayoutConfig
    };