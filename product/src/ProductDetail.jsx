import React from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useParams, useNavigate } from 'react-router-dom';
import { addToCart } from './features/productSlice';
import './ProductDetail.css';

const ProductDetail = () => {
  let id;
  let navigate;
  try {
    const params = useParams();
    id = params.id;
    navigate = useNavigate();
  } catch (e) {
    id = '1';
    navigate = () => {};
  }
  const products = useSelector((state) => state.products?.items || []);
  const dispatch = useDispatch();

  const product = products.find(p => p.id === parseInt(id));

  if (!product) {
    return (
      <div className="product-detail">
        <h2>Product not found</h2>
        <button onClick={() => navigate('/products')}>Back to Products</button>
      </div>
    );
  }

  const handleAddToCart = () => {
    dispatch(addToCart(product));
    alert('Product added to cart!');
  };

  return (
    <div className="product-detail">
      <button className="btn-back" onClick={() => navigate('/products')}>
        ← Back to Products
      </button>

      <div className="detail-container">
        <div className="detail-image">{product.image}</div>
        
        <div className="detail-info">
          <span className="detail-category">{product.category}</span>
          <h1>{product.name}</h1>
          <p className="detail-price">${product.price}</p>
          
          <div className="detail-description">
            <h3>Description</h3>
            <p>{product.description}</p>
          </div>

          <div className="detail-stock">
            <p>Availability: <strong>{product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}</strong></p>
          </div>

          <div className="detail-actions">
            <button 
              className="btn-add-to-cart-large"
              onClick={handleAddToCart}
              disabled={product.stock === 0}
            >
              {product.stock > 0 ? 'Add to Cart' : 'Out of Stock'}
            </button>
            <button 
              className="btn-buy-now"
              onClick={() => navigate('/payment')}
              disabled={product.stock === 0}
            >
              Buy Now
            </button>
          </div>

          <div className="detail-features">
            <h3>Features</h3>
            <ul>
              <li>High quality materials</li>
              <li>1 year warranty</li>
              <li>Free shipping on orders over $50</li>
              <li>30-day return policy</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetail;
