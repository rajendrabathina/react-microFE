import React, { useState } from 'react';
import { useSelector } from 'react-redux';
import PaymentForm from './PaymentForm';
import './Payment.css';

const Payment = () => {
  const paymentMethods = useSelector((state) => state.payment?.paymentMethods || []);
  const transactions = useSelector((state) => state.payment?.transactions || []);
  const [showPaymentForm, setShowPaymentForm] = useState(false);

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  return (
    <div className="payment">
      <h1>Payment & Transactions</h1>

      {showPaymentForm ? (
        <div className="payment-form-section">
          <button
            className="btn-back"
            onClick={() => setShowPaymentForm(false)}
          >
            ← Back to Payment Overview
          </button>
          <PaymentForm onCancel={() => setShowPaymentForm(false)} />
        </div>
      ) : (
        <>
          <div className="payment-methods-section">
            <div className="section-header">
              <h2>Payment Methods</h2>
              <button
                className="btn-add-method"
                onClick={() => setShowPaymentForm(true)}
              >
                + Add Payment Method
              </button>
            </div>

            <div className="payment-methods-grid">
              {paymentMethods.map((method) => (
                <div key={method.id} className="payment-method-card">
                  <div className="card-brand">
                    {method.brand === 'Visa' ? '💳' : '💳'}
                    <span>{method.brand}</span>
                  </div>
                  <div className="card-number">
                    •••• •••• •••• {method.last4}
                  </div>
                  {method.isDefault && (
                    <span className="default-badge">Default</span>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="make-payment-section">
            <div className="section-header">
              <h2>Make a Payment</h2>
            </div>
            <button
              className="btn-make-payment"
              onClick={() => setShowPaymentForm(true)}
            >
              💰 Make a Payment
            </button>
          </div>

          <div className="transactions-section">
            <h2>Recent Transactions</h2>
            <div className="transactions-list">
              {transactions.map((transaction) => (
                <div key={transaction.id} className="transaction-item">
                  <div className="transaction-info">
                    <div className="transaction-description">
                      {transaction.description}
                    </div>
                    <div className="transaction-date">
                      {formatDate(transaction.date)}
                    </div>
                  </div>
                  <div className="transaction-details">
                    <div className="transaction-amount">
                      ${transaction.amount.toFixed(2)}
                    </div>
                    <span className={`transaction-status ${transaction.status}`}>
                      {transaction.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default Payment;
