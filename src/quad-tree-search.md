# Quadtree for Proximity Search

**Quadtree** is a hierarchical data structure that recursively divides 2D space into four quadrants. It’s especially useful for spatial indexing, since it allows efficient lookup of nearby points by progressively narrowing the search area.

## How it Works

- We build a quadtree from all known points using their lat/lon as coordinates.
- To find nearby neighbors, we search the quadrant containing the target and walk the tree to nearby quadrants if needed.
- We then calculate actual distances to refine and rank the nearest neighbors.

## Pros

- Fast spatial indexing for large datasets
- Naturally balances clusters and sparse areas
- Easy to visualize and debug

## Cons

- More complex to implement than KD-tree
- Performance can degrade with highly irregular or sparse data