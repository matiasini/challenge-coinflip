import { Assets } from 'pixi.js';

import { AbstractState } from '../../framework/AbstractState.ts';
import type { GameEngine } from '../../framework/GameEngine.ts';
import { GameLayer } from '../../framework/GameLayers.ts';
import { Loader } from '../../framework/ui/Loader.ts';

import { AssetBundle } from '../GameAssets.ts';
import { GameStateId } from '../GameStateId.ts';
import { LoadingLayout } from '../layouts/LoadingLayout.ts';

export class LoadingState extends AbstractState
{
    private loader!: Loader;

    constructor(engine: GameEngine)
    {
        super(GameStateId.Loading, engine);
    }

    public init(): void
    {
        this.createLoader();

        this.loadAssets().catch((error) =>
        {
            this.loader.setText('Loading failed');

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
                text: 'Loading assets...',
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

        // await new Promise(resolve => setTimeout(resolve, 20000));
        
        this.onLoadComplete();
    }

    private onLoadComplete(): void
    {
        this.loader.setProgress(1, false);

        this.changeState(GameStateId.MainMenu);
    }
}