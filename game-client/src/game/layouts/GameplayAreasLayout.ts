import type { Container } from 'pixi.js';
import { ScaleMode } from '../../framework/layout/LayoutConfig.ts';
import type { LayoutConfig } from '../../framework/layout/LayoutConfig.ts';

export const areaWidth = 360;

// Positions and available sizes are fractions of the viewport. Offsets are in pixels.
export const GameplayAreasLayout =
{
    logo:
    {
        portrait:
        {
            x: 0.5,
            y: 0.04739,
            width: 0.65128,
            height: 0.06635,
            scaleMode: ScaleMode.Fit,
            maxScale: 1.5
        },
        landscape:
        {
            x: 0.5,
            y: 0.07179,
            width: 0.24171,
            height: 0.11282,
            scaleMode: ScaleMode.Fit,
            maxScale: 1.5
        }
    },
    sound:
    {
        portrait:
        {
            x: 1,
            offsetX: -32,
            y: 0.04739,
            width: 0.09231,
            height: 0.04265,
            scaleMode: ScaleMode.Fit,
            maxScale: 0.34375
        },
        landscape:
        {
            x: 1,
            offsetX: -32,
            y: 0.07179,
            height: 0.09231,
            scaleMode: ScaleMode.Height,
            maxScale: 0.34375
        }
    },
    balance:
    {
        portrait:
        {
            x: 0.5,
            y: 0.141,
            width: 0.92308,
            height: 0.09242,
            scaleMode: ScaleMode.Fit,
            maxScale: 1.5
        },
        landscape:
        {
            x: 0.25,
            y: 0.23077,
            width: 0.45024,
            height: 0.16923,
            scaleMode: ScaleMode.Fit,
            maxScale: 1.5
        }
    },
    coin:
    {
        portrait:
        {
            x: 0.5,
            y: 0.37441,
            width: 0.92308,
            height: 0.35071,
            scaleMode: ScaleMode.Fit,
            maxScale: 1.5
        },
        landscape:
        {
            x: 0.25,
            y: 0.65641,
            width: 0.45024,
            height: 0.64103,
            scaleMode: ScaleMode.Fit,
            maxScale: 1.5
        }
    },
    controls:
    {
        portrait:
        {
            x: 0.5,
            y: 0.7737,
            width: 0.92308,
            height: 0.42891,
            scaleMode: ScaleMode.Fit,
            maxScale: 1.5
        },
        landscape:
        {
            x: 0.75,
            y: 0.56154,
            width: 0.45024,
            height: 0.83077,
            scaleMode: ScaleMode.Fit,
            maxScale: 1.5
        }
    },
} satisfies Record<string, LayoutConfig>;

// When width or maxScale limits the controls, align the left column to their visible height.
export function alignLandscapeAreas(balance: Container, coin: Container, controls: Container): void
{
    const height = controls.height;
    const gap = height * (8 / 324);
    const scale = (height - gap) / (balance.getLocalBounds().height + coin.getLocalBounds().height);

    balance.scale.set(scale);
    coin.scale.set(scale);
    balance.y = controls.y - (height - balance.height) / 2;
    coin.y = controls.y + (height - coin.height) / 2;
}
