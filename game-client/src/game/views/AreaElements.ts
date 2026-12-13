import { Sprite, Text } from 'pixi.js';
import { Button } from '../../framework/ui/Button.ts';
import { AudioId, type ImageId } from '../GameAssets.ts';

export function image(id: ImageId, width: number, height: number, x: number, y: number): Sprite
{
    const sprite = Sprite.from(id);
    sprite.anchor.set(0.5);
    sprite.setSize(width, height);
    sprite.position.set(x, y);

    return sprite;
}

export function label(text: string, x: number, y: number, fontSize: number, fill = 0xffda88): Text
{
    const view = new Text({ text, style: { fontFamily: 'Arial', fontSize, fill, fontWeight: 'bold', letterSpacing: 0.6 } });
    view.anchor.set(0.5);
    view.position.set(x, y);

    return view;
}

export function button(background: Sprite, text: string, fontSize: number, onTap?: () => void): Button
{
    return new Button(
    {
        background,
        text,
        textStyle: { fontFamily: 'Arial', fontSize, stroke: { color: 0x182541, width: 3 } },
        tapSound: AudioId.Click,
        onTap
    });
}
