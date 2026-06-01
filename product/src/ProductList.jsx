import React from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { selectProduct, addToCart } from './features/productSlice';
import './ProductList.css';

const ProductList = () => {
  const products = useSelector((state) => state.products?.items || []);
  const cart = useSelector((state) => state.products?.cart || []);
  const dispatch = useDispatch();
  let navigate;
  try {
    navigate = useNavigate();
  } catch (e) {
    navigate = () => {};
  }

  const handleViewDetails = (productId) => {
    dispatch(selectProduct(productId));
    if (navigate) {
      navigate(`/products/${productId}`);
    }
  };

  const handleAddToCart = (product) => {
    dispatch(addToCart(product));
  };

  const cartItemCount = cart.reduce((total, item) => total + item.quantity, 0);

  return (
    <div className="product-list">
      <div className="product-header">
        <h1>Product Catalog</h1>
        <div className="cart-badge">
          🛒 Cart ({cartItemCount})
        </div>
      </div>

      <div className="products-grid">
        {products.map((product) => (
          <div key={product.id} className="product-card">
            <div className="product-image">{product.image}</div>
            <h3>{product.name}</h3>
            <p className="category">{product.category}</p>
            <p className="description">{product.description}</p>
            <div className="product-footer">
              <span className="price">${product.price}</span>
              <span className="stock">Stock: {product.stock}</span>
            </div>
            <div className="product-actions">
              <button 
                className="btn-view"
                onClick={() => handleViewDetails(product.id)}
              >
                View Details
              </button>
              <button 
                className="btn-add-cart"
                onClick={() => handleAddToCart(product)}
              >
                Add to Cart
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ProductList;
