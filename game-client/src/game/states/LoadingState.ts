import { Assets, Sprite } from 'pixi.js';

import type { ViewportInfo } from '../../framework/layout/ViewportManager.ts';
import { AbstractState } from '../../framework/AbstractState.ts';
import { GameLayer } from '../../framework/GameLayers.ts';
import { Loader } from '../../framework/ui/Loader.ts';

import { AssetBundle, ImageId } from '../GameAssets.ts';
import { markStartup, StartupMilestone } from '../StartupTiming.ts';
import { GameStateId } from '../GameStateId.ts';
import { LoadingLayout } from '../layouts/LoadingLayout.ts';
import { GameTexts } from '../config/GameTexts.ts';

export class LoadingState extends AbstractState
{
    private background?: Sprite;

    private loader!: Loader;

    constructor()
    {
        super(GameStateId.Loading);
    }

    protected override onResize(viewport: ViewportInfo): void
    {
        this.background?.setSize(viewport);
    }

    public init(): void
    {
        this.createLoader();

        this.loadAssets().catch((error) =>
        {
            this.loader.setText(GameTexts.getText(GameTexts.LoadingFailed));

            console.error(error);
        });
    }

    private createLoader(): void
    {
        this.loader = new Loader(
            {
                width: 400,
                height: 24,
                backgroundColor: 0x393949,
                fillColor: 0x398ee2,
                text: GameTexts.getText(GameTexts.Loading),
                showPercentage: true
            });

        this.addElement(this.loader, GameLayer.UI, LoadingLayout.loader);
    }

    private async loadAssets(): Promise<void>
    {
        const background = Assets.load(ImageId.Background).then(texture =>
        {
            this.background = this.addElement(new Sprite(texture), GameLayer.Background);
            this.background.setSize(this.engine.viewport.info);
        });

        const main = Assets.loadBundle(AssetBundle.Main, (progress) =>
        {
            this.loader.setProgress(progress);
        });

        await Promise.all([background, main]);
        
        markStartup(StartupMilestone.AssetsReady);
        this.onLoadComplete();
    }

    private onLoadComplete(): void
    {
        this.loader.setProgress(1, false);

        this.changeState(GameStateId.Connection);
    }
}