import { Assets } from 'pixi.js';

import { AbstractState } from '../../framework/AbstractState.ts';
import { GameLayer } from '../../framework/GameLayers.ts';
import { Loader } from '../../framework/ui/Loader.ts';

import { AssetBundle } from '../GameAssets.ts';
import { markStartup, StartupMilestone } from '../StartupTiming.ts';
import { GameStateId } from '../GameStateId.ts';
import { LoadingLayout } from '../layouts/LoadingLayout.ts';
import { GameTexts } from '../config/GameTexts.ts';

export class LoadingState extends AbstractState
{
    private loader!: Loader;

    constructor()
    {
        super(GameStateId.Loading);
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
                backgroundColor: 0x20365a,
                fillColor: 0xffda88,
                text: GameTexts.getText(GameTexts.Loading),
                showPercentage: true
            });

        this.addElement(this.loader, GameLayer.UI, LoadingLayout.loader);
    }

    private async loadAssets(): Promise<void>
    {
        await Assets.loadBundle(AssetBundle.Main, (progress) =>
        {
            this.loader.setProgress(progress);
        });

        markStartup(StartupMilestone.AssetsReady);
        this.onLoadComplete();
    }

    private onLoadComplete(): void
    {
        this.loader.setProgress(1, false);

        this.changeState(GameStateId.Connection);
    }
}