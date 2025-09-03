# KD-Tree for Proximity Search

**A KD-tree (k-dimensional tree)** is a binary space-partitioning data structure used for organizing points in a k-dimensional space — in this case, 2D latitude and longitude. It’s a classic choice for nearest-neighbor queries.

## How it Works

- We build a balanced KD-tree from known addresses, alternating between latitude and longitude at each tree level.
- To estimate service for a new address, we perform a k-nearest neighbors (KNN) search to find the three closest known points.
- These three neighbors then “vote” on whether service is likely available at the target.

## Pros

- Very fast nearest-neighbor search
- Ideal for small to medium datasets with frequent lookups
- Easy to reason about and implement recursively

## Cons

- Insertions and deletions are expensive (tree must remain balanced)
- Performance can degrade in higher dimensions
- Less useful for interpolation (unlike triangulation)