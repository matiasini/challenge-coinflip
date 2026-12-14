import { Assets } from 'pixi.js';
import '@pixi/sound';

import logoFlipCoinUrl from '../assets/LogoFlipCoin.png';
import buttonMinusUrl from '../assets/buttons/btnMinus.png';
import buttonPlusUrl from '../assets/buttons/btnPlus.png';
import soundOnUrl from '../assets/buttons/btn_soundEnable.png';
import soundOffUrl from '../assets/buttons/btn_soundDisable.png';
import sectionContainerUrl from '../assets/buttons/sectionContainer.png';
import backgroundUrl from '../assets/background.jpg';
import darkContainerUrl from '../assets/darkContainer.png';
import buttonCasinoUrl from '../assets/buttons/btnCasino.png';
import buttonMainGoldUrl from '../assets/buttons/btnMainGold.png';
import buttonMainBlueUrl from '../assets/buttons/btnMainBlue.png';
import coinHeadsUrl from '../assets/coin/HCoin.png';
import coinTailsUrl from '../assets/coin/TCoin.png';
import coinHaloUrl from '../assets/coin/coinHalo.png';
import coinEdgeUrl from '../assets/coin/edgeCoin.png';
import flipUrl from '../assets/audio/sfx_flip.mp3';
import landUrl from '../assets/audio/sfx_land.mp3';
import winUrl from '../assets/audio/sfx_win.mp3';
import clickUrl from '../assets/audio/sfx_tap.mp3';

export enum ImageId
{
    LogoFlipCoin = 'image_logo_flip_coin',
    ButtonMinus = 'image_button_minus',
    ButtonPlus = 'image_button_plus',
    SoundOn = 'image_sound_on',
    SoundOff = 'image_sound_off',
    SectionContainer = 'image_section_container',
    Background = 'image_background',
    DarkContainer = 'image_dark_container',
    ButtonCasino = 'image_button_casino',
    ButtonMainGold = 'image_button_main_gold',
    ButtonMainBlue = 'image_button_main_blue',
    CoinHeads = 'image_coin_heads',
    CoinTails = 'image_coin_tails',
    CoinHalo = 'image_coin_halo',
    CoinEdge = 'image_coin_edge'
}

export enum AudioId
{
    Click = 'audio_click',
    Flip = 'audio_flip',
    Land = 'audio_land',
    Win = 'audio_win'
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
                [ImageId.SoundOn]: soundOnUrl,
                [ImageId.SoundOff]: soundOffUrl,
                [ImageId.SectionContainer]: sectionContainerUrl,
                [ImageId.DarkContainer]: darkContainerUrl,
                [ImageId.ButtonCasino]: buttonCasinoUrl,
                [ImageId.ButtonMainGold]: buttonMainGoldUrl,
                [ImageId.ButtonMainBlue]: buttonMainBlueUrl,
                [ImageId.CoinHeads]: coinHeadsUrl,
                [ImageId.CoinTails]: coinTailsUrl,
                [ImageId.CoinHalo]: coinHaloUrl,
                [ImageId.CoinEdge]: coinEdgeUrl,
                [AudioId.Click]: clickUrl,
                [AudioId.Flip]: flipUrl,
                [AudioId.Land]: landUrl,
                [AudioId.Win]: winUrl
            });
    }
}