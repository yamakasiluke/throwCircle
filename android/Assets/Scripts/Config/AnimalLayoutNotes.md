# Animal Layout

Use three targets to mirror the current prototype:

- Peaches: `(-2.7, 0.56, -6.4)` score `120`
- Biscuit: `(0.0, 0.62, -7.6)` score `160`
- Mochi: `(2.8, 0.56, -6.9)` score `140`

Attach `AnimalTarget` to each target root.

Recommended collider setup:

- Main body collider for ring proximity and physical presence
- Small trigger collider at collar/neck position for scoring

The scaffold code expects the scoring collider reference to be assigned in `AnimalTarget`.
