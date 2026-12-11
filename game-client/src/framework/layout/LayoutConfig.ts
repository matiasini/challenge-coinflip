export enum ScaleMode
{
    /** Preserves the original scale of the element. */
    Original,

    /** Scales uniformly relative to the viewport width. */
    Width,

    /** Scales uniformly relative to the viewport height. */
    Height,

    /** Scales uniformly to fit inside the target area. */
    Fit,

    /** Scales uniformly to completely cover the target area. */
    Cover,

    /** Scales both axes independently, allowing distortion. */
    Stretch
}

export interface LayoutProperties
{
    x: number;
    y: number;

    offsetX?: number;
    offsetY?: number;

    width?: number;
    height?: number;

    scaleMode?: ScaleMode;

    minScale?: number;
    maxScale?: number;
}

export interface LayoutConfig
{
    portrait: LayoutProperties;
    landscape?: LayoutProperties;
}