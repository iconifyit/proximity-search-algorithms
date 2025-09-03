# Delaunay Triangulation for Proximity Search

**Delaunay triangulation** connects a set of points to form a mesh of triangles such that no point is inside the circumcircle of any triangle. This tends to avoid skinny triangles and creates a good basis for spatial interpolation.

## How it Works

- We build a Delaunay triangulation from all known addresses.
- For a given target address, we locate the triangle that contains it (if any).
- We then average the service values at the triangle's corners to estimate availability.

## Pros

- Excellent for interpolation-based estimation
- Naturally models "territories" of known points
- Can be more accurate than nearest-neighbor for certain datasets

## Cons

- Slower to build and search
- Requires a mesh library or manual triangle math
- Can fail if the target point lies outside the convex hull