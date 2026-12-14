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
            } satisfies LayoutConfig,
        disconnectionBackdrop:
            {
                portrait:
                    {
                        x: 0,
                        y: 0,
                        width: 1,
                        height: 1,
                        scaleMode: ScaleMode.Stretch
                    }
            } satisfies LayoutConfig,
        disconnectionMessage:
            {
                portrait:
                    {
                        x: 0.5,
                        y: 0.5,
                        width: 0.9,
                        height: 0.9,
                        scaleMode: ScaleMode.Fit,
                        maxScale: 1
                    }
            } satisfies LayoutConfig,
        retryButton:
            {
                portrait:
                    {
                        x: 0.5,
                        y: 0.62,
                        width: 0.52,
                        height: 0.1,
                        scaleMode: ScaleMode.Fit,
                        maxScale: 1.2
                    },
                landscape:
                    {
                        x: 0.5,
                        y: 0.72,
                        width: 0.32,
                        height: 0.16,
                        scaleMode: ScaleMode.Fit,
                        maxScale: 1.2
                    }
            } satisfies LayoutConfig
    };