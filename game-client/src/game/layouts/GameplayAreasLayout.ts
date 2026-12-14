import type { Container } from 'pixi.js';
import { ScaleMode } from '../../framework/layout/LayoutConfig.ts';
import type { LayoutProperties } from '../../framework/layout/LayoutConfig.ts';

export const areaWidth = 360;

// Centers and available space in the two reference viewports.
function portrait(y: number, height: number, width = areaWidth): LayoutProperties
{
    return { x: 0.5, y: y / 844, width: width / 390, height: height / 844, scaleMode: ScaleMode.Fit, maxScale: 1.5 };
}

function landscape(x: number, y: number, width: number, height: number): LayoutProperties
{
    return { x: x / 844, y: y / 390, width: width / 844, height: height / 390, scaleMode: ScaleMode.Fit, maxScale: 1.5 };
}

export const GameplayAreasLayout =
{
    logo: { portrait: portrait(40, 56, 254), landscape: landscape(422, 28, 204, 44) },
    sound:
    {
        portrait: { x: 1, offsetX: -32, y: 40 / 844, width: 36 / 390, height: 36 / 844, scaleMode: ScaleMode.Fit, maxScale: 44 / 128 },
        landscape: { x: 1, offsetX: -32, y: 28 / 390, height: 36 / 390, scaleMode: ScaleMode.Height, maxScale: 44 / 128 }
    },
    balance: { portrait: portrait(119, 78), landscape: landscape(211, 90, 380, 66) },
    coin: { portrait: portrait(316, 296), landscape: landscape(211, 256, 380, 250) },
    controls: { portrait: portrait(653, 362), landscape: landscape(633, 219, 380, 324) }
};

// Fit can be limited by width or maxScale. Align against the actual controls height.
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
