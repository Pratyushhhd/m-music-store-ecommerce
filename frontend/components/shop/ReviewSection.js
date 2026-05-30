'use client';
import { useState } from 'react';
import api from '@/lib/api';

export default function ReviewSection({ productId, reviews: initialReviews }) {
  const [reviews, setReviews] = useState(initialReviews || []);
  const [rating, setRating] = useState(5);
  const [title, setTitle] = useState('');
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await api.post('/reviews', { productId, rating, title, comment });
      setReviews([res.data, ...reviews]);
      setTitle('');
      setComment('');
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to submit review');
    }
    setSubmitting(false);
  };

  return (
    <div className="mt-16">
      <h2 className="text-2xl font-bold mb-8">Customer Reviews</h2>

      <form onSubmit={handleSubmit} className="card p-6 mb-8">
        <h3 className="font-semibold mb-4">Write a Review</h3>
        <div className="flex gap-2 mb-4">
          {[1,2,3,4,5].map((star) => (
            <button key={star} type="button" onClick={() => setRating(star)} className="text-2xl">
              {star <= rating ? '★' : '☆'}
            </button>
          ))}
        </div>
        <input 
          type="text" 
          placeholder="Review Title" 
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="input-field mb-4"
          required
        />
        <textarea 
          placeholder="Your review..." 
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          className="input-field mb-4"
          rows={4}
          required
        />
        <button type="submit" disabled={submitting} className="btn-primary">
          {submitting ? 'Submitting...' : 'Submit Review'}
        </button>
      </form>

      <div className="space-y-6">
        {reviews.map((review) => (
          <div key={review.id} className="border-b border-neutral-200 pb-6">
            <div className="flex items-center gap-2 mb-2">
              <div className="flex text-amber-400">
                {[...Array(5)].map((_, i) => (
                  <span key={i}>{i < review.rating ? '★' : '☆'}</span>
                ))}
              </div>
              <span className="font-medium">{review.title}</span>
              {review.is_verified_purchase && (
                <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded">Verified Purchase</span>
              )}
            </div>
            <p className="text-neutral-600 mb-2">{review.comment}</p>
            <p className="text-sm text-neutral-400">{review.first_name} {review.last_name}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
