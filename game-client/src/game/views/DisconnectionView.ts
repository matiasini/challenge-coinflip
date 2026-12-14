import { Container, Graphics, Rectangle } from 'pixi.js';
import type { AbstractState } from '../../framework/AbstractState.ts';
import { GameLayer } from '../../framework/GameLayers.ts';
import { ConnectionLayout } from '../layouts/ConnectionLayout.ts';
import { GameTexts } from '../config/GameTexts.ts';
import { label } from './AreaElements.ts';

export class DisconnectionView
{
    constructor(state: AbstractState)
    {
        const backdrop = new Graphics();
        // The layout scales the backdrop and its local hit area together.
        backdrop.rect(0, 0, 1, 1).fill({ color: 0x030a18, alpha: 0.88 });
        backdrop.hitArea = new Rectangle(0, 0, 1, 1);
        backdrop.eventMode = 'static';

        state.addElement(backdrop, GameLayer.Popup, ConnectionLayout.disconnectionBackdrop);

        const message = new Container();
        message.eventMode = 'none';
        message.addChild(label(GameTexts.getText(GameTexts.ConnectionLost), 0, -18, 28));
        message.addChild(label(GameTexts.getText(GameTexts.ReloadGame), 0, 18, 16, 0xffffff));
        state.addElement(message, GameLayer.Popup, ConnectionLayout.disconnectionMessage);
    }
}
