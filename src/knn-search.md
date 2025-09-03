# KNN Search with Haversine Distance

**KNN (k-nearest neighbors)** is a simple and intuitive algorithm for proximity-based classification. It requires no preprocessing, tree-building, or indexing—just raw data and a distance metric.

## How it Works

- Store a list of known customer points, each with latitude, longitude, and service availability.
- To estimate service for a new location, calculate the haversine distance to every known point.
- Select the three closest neighbors and let them “vote” on whether the target likely has service.

## Pros

- Easy to implement and understand
- No indexing or tree-building required
- Flexible and adaptable to dynamic datasets
- Works with any distance metric (haversine, Euclidean, etc.)

## Cons

- Slower than indexed approaches (`O(n)` lookup)
- Doesn’t scale well with large datasets
- Sensitive to outliers and uneven point distribution
- Accuracy depends heavily on the value of *k* and point density