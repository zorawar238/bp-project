// Question 3: Create a ProductCard component with name and price as props.
// Use useState to count how many times "Add to Cart" is clicked.

import { useState } from 'react';

function ProductCard({ name, price }) {
  const [count, setCount] = useState(0);

  return (
    <div style={{ border: '1px solid gray', margin: 10, padding: 10 }}>
      <h2>{name}</h2>
      <p>Price: ₹{price}</p>
      <button onClick={() => setCount(count + 1)}>Add to Cart</button>
      <p>Added to cart: {count} times</p>
    </div>
  );
}

export default function App() {
  return (
    <>
      <h1>Mini Shop</h1>
      <ProductCard name="Laptop" price={55000} />
      <ProductCard name="Headphones" price={1999} />
    </>
  );
}
