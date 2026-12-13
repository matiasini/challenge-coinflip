import { Graphics } from 'pixi.js';
import { gsap } from 'gsap';

export class Spinner extends Graphics
{
    constructor()
    {
        super();
        this.arc(0, 0, 11.5, 0, Math.PI * 1.5).stroke({ width: 3, color: 0x102344, cap: 'round' });
        this.visible = false;
        this.eventMode = 'none';
    }

    public start(): void
    {
        if (this.visible)
        {
            return;
        }

        this.visible = true;
        this.rotation = 0;
        gsap.to(this, { rotation: Math.PI * 2, duration: 0.75, ease: 'none', repeat: -1 });
    }

    public stop(): void
    {
        gsap.killTweensOf(this);
        this.visible = false;
    }

    public override destroy(options?: Parameters<Graphics['destroy']>[0]): void
    {
        this.stop();
        super.destroy(options);
    }
}
