USDA FoodData Central — upstream API references

API guide and key policy: https://fdc.nal.usda.gov/api-guide
Official OpenAPI (interactive): https://app.swaggerhub.com/apis/fdcnal/food-data_central_api/1.0.1
Official OpenAPI (JSON): https://api.swaggerhub.com/apis/fdcnal/food-data_central_api/1.0.1

This app exercises POST https://api.nal.usda.gov/fdc/v1/foods/search?api_key=DEMO_KEY
with Content-Type: application/json and a body such as {"query":"Cheddar cheese","pageSize":5}.
DEMO_KEY is the default. A user may enter a personal key at runtime; never configure a private key in the build.

Live compatibility check: a POST of the body above returned HTTP 200, five foods,
and search metadata including totalHits, currentPage, totalPages, and foodSearchCriteria.
The first match was CHEDDAR CHEESE (fdcId 2057648); foodNutrients entries had
nutrientName, value, and unitName. IDs, rankings and counts may change.
A cross-origin OPTIONS preflight allowed POST and content-type with origin *.
