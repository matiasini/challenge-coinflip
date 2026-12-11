import { Assets } from 'pixi.js';
import '@pixi/sound';

import heroUrl from '../assets/hero.png';
import clickUrl from '../assets/audio/SFX_Match_Magical_1.wav';

export enum ImageId
{
    Hero = 'image_hero'
}

export enum AudioId
{
    Click = 'audio_click'
}

export enum AssetBundle
{
    Main = 'main'
}

export class GameAssets
{
    public static register(): void
    {
        Assets.addBundle(AssetBundle.Main,
            {
                [ImageId.Hero]: heroUrl,
                [AudioId.Click]: clickUrl
            });
    }
}