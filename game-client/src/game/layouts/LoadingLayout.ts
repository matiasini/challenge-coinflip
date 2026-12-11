import { ScaleMode } from '../../framework/layout/LayoutConfig.ts';
import type { LayoutConfig } from '../../framework/layout/LayoutConfig.ts';

export const LoadingLayout =
    {
        loader:
            {
                portrait:
                    {
                        x: 0.5,
                        y: 0.75,
                        width: 0.80,
                        scaleMode: ScaleMode.Width,
                        maxScale: 1.5
                    },
                landscape:
                    {
                        x: 0.5,
                        y: 0.75,
                        width: 0.45,
                        scaleMode: ScaleMode.Width,
                        maxScale: 1.5
                    }
            } satisfies LayoutConfig
    };