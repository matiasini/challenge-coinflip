import { Assets, Container, Graphics, Sprite } from 'pixi.js';
import { gsap } from 'gsap';
import { ImageId } from '../GameAssets.ts';
import { CoinSide } from '../gameplay/CoinSide.ts';
import { image } from './AreaElements.ts';
import { CoinEdge } from './CoinEdge.ts';

export class AnimatedCoin extends Container
{
    private static readonly REST_ANGLE = 0.32;
    private readonly body = new Container();
    private readonly face: Sprite;
    private readonly edge: CoinEdge;
    private readonly halo: Sprite;
    private readonly shadow = new Graphics();
    private readonly diameter: number;
    private readonly pose = { angle: AnimatedCoin.REST_ANGLE, lift: 0, flash: 0 };
    private side = CoinSide.Heads;
    private motion?: gsap.core.Timeline;
    private flight?: gsap.core.Timeline;

    constructor(diameter: number)
    {
        super();
        this.diameter = diameter;
        const ground = diameter / 2 + 4;
        this.halo = this.addChild(image(ImageId.CoinHalo, diameter * 1.6, diameter * 0.26, 0, ground));
        this.halo.blendMode = 'add';

        // Layer translucent ellipses for a soft contact shadow without a blur filter.
        this.addChild(this.shadow);
        this.shadow.y = ground;
        for (let i = 1; i <= 8; i++)
        {
            this.shadow.ellipse(0, 0, diameter * i / 16, i).fill({ color: 0x090c20, alpha: 0.13 });
        }

        this.addChild(this.body);
        this.edge = this.body.addChild(new CoinEdge(diameter / 2));
        this.face = this.body.addChild(image(ImageId.CoinHeads, diameter, diameter, 0, 0));
        this.rest();
    }

    // The visible face changes only when the coin passes through its edge.
    private readonly renderPose = (): void =>
    {
        const { angle, lift } = this.pose;
        const cosine = Math.cos(angle);
        const sine = Math.sin(angle);
        const thickness = this.diameter * (73 / 512) * sine * Math.sign(cosine);

        this.edge.project(cosine * Math.sign(sine), thickness);
        this.face.x = -thickness / 2;
        this.face.width = this.diameter * Math.abs(cosine);
        this.face.visible = Math.abs(cosine) > 0.005;
        this.face.texture = Assets.get(cosine >= 0 ? ImageId.CoinHeads : ImageId.CoinTails);

        this.body.y = -lift;
        const altitude = Math.max(0, lift / 28);
        this.shadow.scale.set(1 - altitude * 0.45);
        this.shadow.alpha = 1 - altitude * 0.8;
        this.updateHalo();
    };

    private readonly updateHalo = (): void =>
    {
        const { lift, flash } = this.pose;
        const altitude = Math.max(0, lift / 28);
        this.halo.alpha = 0.74 - altitude * 0.32 + flash * 0.26;
        this.halo.setSize(this.diameter * 1.6 * (1 + flash * 0.15), this.diameter * 0.26);
    };

    private angleFor(side: CoinSide): number
    {
        return AnimatedCoin.REST_ANGLE + (side === CoinSide.Heads ? 0 : Math.PI);
    }

    public rest(): void
    {
        this.motion?.kill();
        this.pose.angle = this.angleFor(this.side);
        this.pose.lift = 0;
        this.pose.flash = 0;
        this.body.rotation = 0.045;
        this.renderPose();
        this.motion = gsap.timeline({ repeat: -1, yoyo: true, onUpdate: this.updateHalo });
        this.motion.to(this.pose, { flash: 0.4, duration: 1.4, ease: 'sine.inOut' });
    }

    public showSide(side: CoinSide): void
    {
        this.side = side;
        this.rest();
        gsap.fromTo(this.body.scale, { x: 1.07, y: 1.07 },
            { x: 1, y: 1, duration: 0.28, ease: 'back.out(1.8)', overwrite: true });
    }

    public startWaiting(): void
    {
        this.motion?.kill();
        this.motion = gsap.timeline({ onUpdate: this.renderPose });
        this.motion.to(this.pose, { lift: 6, duration: 0.22, ease: 'sine.out' });
        this.motion.to(this.pose, {
            lift: 13, angle: this.angleFor(this.side) + 0.18, flash: 0.8,
            duration: 0.7, repeat: -1, yoyo: true, ease: 'sine.inOut'
        });
    }

    public playFlip(result: CoinSide, turbo: boolean, onLand: () => void, onComplete: () => void): void
    {
        this.motion?.kill();
        gsap.killTweensOf(this.body.scale);
        this.body.scale.set(1);

        // Three turns, plus a half turn only if the server chose the opposite face.
        const turns = this.side === result ? 3 : 3.5;
        const target = this.angleFor(this.side) + turns * 2 * Math.PI;
        const timeline = gsap.timeline({ onUpdate: this.renderPose });
        this.flight = timeline;
        timeline.timeScale(turbo ? 3 : 1);

        // Anticipation, ballistic rise and fall, then a short landing bounce.
        timeline.to(this.pose, { lift: -3, flash: 1, duration: 0.12, ease: 'power1.in' });
        timeline.to(this.pose, { lift: 28, flash: 0, duration: 0.65, ease: 'power1.out' });
        timeline.to(this.pose, { lift: 0, flash: 1, duration: 0.65, ease: 'power1.in' });
        timeline.to(this.pose, { lift: 4, duration: 0.1, repeat: 1, yoyo: true, ease: 'power1.out' });
        timeline.to(this.pose, { angle: target, duration: 1.3, ease: 'sine.out' }, 0.12);
        timeline.to(this.body, { rotation: -0.12, duration: 0.65, repeat: 1, yoyo: true, ease: 'sine.inOut' }, 0.12);
        timeline.to(this.body.scale, { x: 1.08, y: 1.08, duration: 0.65, repeat: 1, yoyo: true, ease: 'sine.inOut' }, 0.12);
        timeline.call(onLand, [], 1.42);
        timeline.to(this.pose, { flash: 0, duration: 0.65 }, 1.42);

        // Skip seeks to this same endpoint, including the landing callback.
        timeline.eventCallback('onComplete', () =>
        {
            this.flight = undefined;
            this.side = result;
            this.rest();
            onComplete();
        });
    }

    public skip(): void
    {
        this.flight?.progress(1);
    }

    public override destroy(options?: Parameters<Container['destroy']>[0]): void
    {
        this.motion?.kill();
        this.flight?.kill();
        gsap.killTweensOf(this.body.scale);
        super.destroy(options ?? { children: true });
    }
}
