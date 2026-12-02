import { useState } from 'react';
import Nutrient from './Nutrient';
import { useFoodContext } from '../lib/foodContext';
import { weightToGrams } from '../lib/helpers';

export default function Food({ data }) {
  const { eat } = useFoodContext();
  const [eating, setEating] = useState(false);
  const nutrients = data.foodNutrients || [];

  function eatFood(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const grams = weightToGrams(form.get('quantity'), form.get('unit'));
    if (!Number.isFinite(grams) || grams <= 0) return;
    eat(data, grams);
    setEating(false);
  }

  return <article className="food row">
    <div className="food title">
      {data.brandName} {data.description}<br />
      {data.servingSize} {data.servingSizeUnit}
    </div>
    {eating ? <form onSubmit={eatFood}>
      <label>Quantity <input type="number" name="quantity" min="0" step="any" required /></label>
      <label>Unit <select name="unit">
        {['g', 'kg', 'lb', 'oz', 'mg'].map(unit => <option key={unit}>{unit}</option>)}
      </select></label>
      <button>Ate</button>
    </form> : <button onClick={() => setEating(true)}>Eat</button>}
    <details className="nutrient details">
      <summary>Nutrients</summary>
      {nutrients.map((n, i) => <Nutrient key={n.foodNutrientId ?? `${n.nutrientId}-${i}`} data={n} />)}
    </details>
  </article>;
}
