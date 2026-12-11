export enum Orientation
{
    Portrait,
    Landscape
}

export interface ViewportInfo
{
    readonly width: number;
    readonly height: number;
    readonly aspectRatio: number;
    readonly orientation: Orientation;
}

export class ViewportManager
{
    private viewport: ViewportInfo;

    private readonly responsive: boolean;
    private readonly onChanged: (viewport: ViewportInfo) => void;

    constructor(width: number, height: number, responsive: boolean, onChanged: (viewport: ViewportInfo) => void)
    {
        this.responsive = responsive;
        this.onChanged = onChanged;

        if (this.responsive)
        {
            width = window.innerWidth;
            height = window.innerHeight;

            window.addEventListener('resize', this.onResize);
        }

        this.viewport = this.createViewport(width, height);
    }

    private createViewport(width: number, height: number): ViewportInfo
    {
        let orientation = Orientation.Portrait;

        if (width >= height)
        {
            orientation = Orientation.Landscape;
        }

        return {
            width,
            height,
            aspectRatio: width / height,
            orientation
        };
    }

    private readonly onResize = (): void =>
    {
        const width = window.innerWidth;
        const height = window.innerHeight;

        if (width === this.viewport.width && height === this.viewport.height)
        {
            return;
        }

        this.viewport = this.createViewport(width, height);

        this.onChanged(this.viewport);
    };

    public get info(): ViewportInfo
    {
        return this.viewport;
    }

    public destroy(): void
    {
        window.removeEventListener('resize', this.onResize);
    }
}