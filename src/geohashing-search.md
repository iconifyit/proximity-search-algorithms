# Geohashing for Proximity Search

**Geohashing** encodes latitude and longitude into a compact base32 string. Nearby points tend to share similar hash prefixes, so spatial proximity becomes a string prefix match.

## How it Works

- We generate a geohash for each known address.
- To search, we geohash the target and look in neighboring cells.
- Then we calculate actual haversine distance to refine the results.

## Pros

- Simple, lightweight spatial index
- Easy to partition and shard
- Works well for coarse grouping

## Cons

- Less precise than KD-tree or triangulation
- May miss closest points across cell boundaries