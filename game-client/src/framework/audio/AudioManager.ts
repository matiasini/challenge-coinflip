import { Assets } from 'pixi.js';
import { sound } from '@pixi/sound';
import type { Sound } from '@pixi/sound';

export class AudioManager
{
    private soundVolume: number = 1;
    private musicVolume: number = 1;

    private currentMusic: Sound | null = null;
    private readonly soundEffects = new Set<Sound>();

    public play(id: string): void
    {
        const audio = this.getAudio(id);

        this.soundEffects.add(audio);

        audio.volume = this.soundVolume;

        audio.play(
            {
                loop: false,
                singleInstance: false
            });
    }

    public playMusic(id: string, loop: boolean = true): void
    {
        const audio = this.getAudio(id);

        if (this.currentMusic === audio)
        {
            return;
        }

        this.stopMusic();

        this.currentMusic = audio;
        this.currentMusic.volume = this.musicVolume;

        this.currentMusic.play(
            {
                loop: loop,
                singleInstance: true
            });
    }

    public stopMusic(): void
    {
        this.currentMusic?.stop();
        this.currentMusic = null;
    }

    public stop(id: string): void
    {
        const audio = this.getAudio(id);

        audio.stop();

        if (this.currentMusic === audio)
        {
            this.currentMusic = null;
        }
    }

    public stopAll(): void
    {
        sound.stopAll();

        this.currentMusic = null;
    }

    public setSoundVolume(volume: number): void
    {
        this.soundVolume = this.clampVolume(volume);

        for (const audio of this.soundEffects)
        {
            audio.volume = this.soundVolume;
        }
    }

    public setMusicVolume(volume: number): void
    {
        this.musicVolume = this.clampVolume(volume);

        if (this.currentMusic)
        {
            this.currentMusic.volume = this.musicVolume;
        }
    }

    public get isMuted(): boolean
    {
        return sound.context.muted;
    }

    public setMuted(muted: boolean): void
    {
        if (muted)
        {
            sound.muteAll();
        }
        else
        {
            sound.unmuteAll();
        }
    }

    private getAudio(id: string): Sound
    {
        const audio = Assets.get<Sound>(id);

        if (!audio)
        {
            throw new Error(`Audio not loaded: ${id}`);
        }

        return audio;
    }

    private clampVolume(volume: number): number
    {
        return Math.max(0, Math.min(1, volume));
    }
}