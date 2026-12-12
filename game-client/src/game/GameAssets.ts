import { Assets } from 'pixi.js';
import '@pixi/sound';

import logoFlipCoinUrl from '../assets/LogoFlipCoin.png';
import buttonMinusUrl from '../assets/buttons/btnMinus.png';
import buttonPlusUrl from '../assets/buttons/btnPlus.png';
import sectionContainerUrl from '../assets/buttons/sectionContainer.png';
import backgroundUrl from '../assets/buttons/background.png';
import heroUrl from '../assets/hero.png';
import clickUrl from '../assets/audio/SFX_Match_Magical_1.wav';

export enum ImageId
{
    LogoFlipCoin = 'image_logo_flip_coin',
    ButtonMinus = 'image_button_minus',
    ButtonPlus = 'image_button_plus',
    SectionContainer = 'image_section_container',
    Background = 'image_background',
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
        Assets.add({ alias: ImageId.Background, src: backgroundUrl });

        Assets.addBundle(AssetBundle.Main,
            {
                [ImageId.LogoFlipCoin]: logoFlipCoinUrl,
                [ImageId.ButtonMinus]: buttonMinusUrl,
                [ImageId.ButtonPlus]: buttonPlusUrl,
                [ImageId.SectionContainer]: sectionContainerUrl,
                [ImageId.Hero]: heroUrl,
                [AudioId.Click]: clickUrl
            });
    }
}