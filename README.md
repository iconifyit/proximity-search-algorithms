# Proximity Search Algorithms

Minimal implementations and short summaries (pros/cons) for common spatial search techniques. Each algorithm has a `*.md` overview and a matching `*.js` reference implementation in `src/`.

## Algorithms

- **K-Nearest Neighbors (KNN)** — [src/knn-search.md](./src/knn-search.md) - [src/knn-search.js](./src/knn-search.js)
- **KD-Tree** — [src/kd-tree-search.md](./src/kd-tree-search.md) - [src/kd-tree-search.js](./src/kd-tree-search.js)
- **Geohash** — [src/geohashing-search.md](./src/geohashing-search.md) - [src/geohashing-search.js](./src/geohashing-search.js)
- **Quadtree** — [src/quad-tree-search.md](./src/quad-tree-search.md) - [src/quad-tree-search.js](./src/quad-tree-search.js)
- **Delaunay Triangulation** — [src/delaunay-triangulation-search.md](./src/delaunay-triangulation-search.md) - [src/delaunay-triangulation-search.js](./src/delaunay-triangulation-search.js)

## Usage / Setup

1. Clone the repository
   ```bash
   git clone https://github.com/scott/proximity-search-algorithms.git
   cd proximity-search-algorithms
   npm install
   ```

2. Run examples for each algorithm:
   ```bash
   npm run kdtree
   npm run geohash
   npm run quadtree
   npm run delaunay
   ```

## License

MIT