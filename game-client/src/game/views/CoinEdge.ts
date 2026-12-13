import { Assets, MeshSimple } from 'pixi.js';
import { ImageId } from '../GameAssets.ts';

// Bend the vertical edge texture around the visible half of the coin.
export class CoinEdge extends MeshSimple
{
    private static readonly ROWS = 32;
    private readonly curve: number[] = [];

    constructor(radius: number)
    {
        const vertices = new Float32Array((CoinEdge.ROWS + 1) * 4);
        const uvs = new Float32Array(vertices.length);
        const indices = new Uint32Array(CoinEdge.ROWS * 6);

        super({ texture: Assets.get(ImageId.CoinEdge), vertices, uvs, indices, topology: 'triangle-list' });

        // Each row has a left and right vertex. Only their X coordinates change.
        for (let row = 0; row <= CoinEdge.ROWS; row++)
        {
            const angle = Math.PI * row / CoinEdge.ROWS;
            const y = -Math.cos(angle);
            this.curve.push(radius * Math.sin(angle));
            vertices.set([0, y * radius, 0, y * radius], row * 4);
            uvs.set([0, (y + 1) / 2, 1, (y + 1) / 2], row * 4);
        }

        // Two triangles connect each pair of neighboring rows.
        for (let row = 0; row < CoinEdge.ROWS; row++)
        {
            const i = row * 2;
            indices.set([i, i + 1, i + 2, i + 2, i + 1, i + 3], row * 6);
        }
    }

    public project(cosine: number, thickness: number): void
    {
        const vertices = this.vertices;
        const half = Math.abs(thickness) / 2;
        for (let row = 0; row < this.curve.length; row++)
        {
            const center = this.curve[row] * cosine;
            vertices[row * 4] = center - half;
            vertices[row * 4 + 2] = center + half;
        }
    }
}
