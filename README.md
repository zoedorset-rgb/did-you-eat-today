# Did You Eat Today? — V1.3.0 Final

Built on the user's V1.2 package. Preserves the original 764 foods, 16 categories, and V1.2 random category comment library.

## V1.3 behavior
- Page 1: choose meal and category; display the new category comment.
- Page 2: show compact meal/category strip, draw a dish, show its image when a URL exists, and display Krueger's comment.
- Dish-specific comments: randomly rotate between the original text in column L and the additional text in column P.
- If a dish has no dish-specific comments, randomly select from the original V1.2 category comment pool.
- Back to selection and redraw are supported.
- "Let Krueger choose" chooses an eligible category and draws automatically.
- No draw history is stored.
- Image URLs from column T are attached to their corresponding Austrian dishes. Additional images can be added later in `data/v13_content.json` under `dish_images`, and the same URL should also be set on the corresponding food's `image` field in `data/food_catalog.json`.

## Upload
Upload the *contents* of `did-you-eat-today-v1` to the GitHub repository root, preserving folder structure.
