import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { getProduct, getReviews, createReview, updateReview, deleteReview } from '../services/api';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Card, CardContent } from '../components/ui/card';
import { Separator } from '../components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '../components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '../components/ui/alert-dialog';
import { Input } from '../components/ui/input';
import { Textarea } from '../components/ui/textarea';
import { Label } from '../components/ui/label';
import { Heart, ShoppingCart, Star, Minus, Plus, Truck, Shield, RotateCcw, ChevronLeft, Edit, Trash2 } from 'lucide-react';
import { formatCurrency } from '../lib/utils';

const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { cartItems, addToCart, updateQuantity } = useCart();
  const { user, isAuthenticated } = useAuth();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [addedToCart, setAddedToCart] = useState(false);
  const [selectedImage, setSelectedImage] = useState(0);
  
  // Review state
  const [reviews, setReviews] = useState([]);
  const [reviewsLoading, setReviewsLoading] = useState(false);
  const [reviewError, setReviewError] = useState('');
  const [isReviewDialogOpen, setIsReviewDialogOpen] = useState(false);
  const [editingReview, setEditingReview] = useState(null);
  const [reviewForm, setReviewForm] = useState({
    rating: 0,
    title: '',
    comment: '',
  });
  const [deleteReviewId, setDeleteReviewId] = useState(null);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);

  // Check if product is in cart
  const cartItem = product ? cartItems.find((item) => item.id === product.id) : null;
  const isInCart = !!cartItem;
  const cartQuantity = cartItem?.quantity || 0;
  
  // Check stock availability
  const stockCount = product?.stock || 0;
  const availableStock = stockCount - cartQuantity; // Available stock considering what's in cart
  const inStock = stockCount > 0 && availableStock > 0;
  
  // Check if user has already reviewed
  const userReview = reviews.find((r) => r.userId === user?.id);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        setLoading(true);
        setError('');
        const response = await getProduct(id);
        setProduct(response.data.data);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load product. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [id]);

  useEffect(() => {
    const fetchReviews = async () => {
      if (!id) return;
      try {
        setReviewsLoading(true);
        setReviewError('');
        const response = await getReviews(id);
        setReviews(response.data.data || []);
      } catch (err) {
        setReviewError('Failed to load reviews');
      } finally {
        setReviewsLoading(false);
      }
    };

    fetchReviews();
  }, [id]);

  const handleAddToCart = async () => {
    if (product) {
      const result = await addToCart(product, quantity);
      if (result.success) {
        setAddedToCart(true);
        setTimeout(() => setAddedToCart(false), 2000);
      } else {
        setError(result.error || 'Failed to add item to cart');
        setTimeout(() => setError(''), 3000);
      }
    }
  };

  const handleIncreaseCart = async () => {
    if (product) {
      // Check if we can increase quantity
      if (availableStock <= 0) {
        setError('Insufficient stock available');
        setTimeout(() => setError(''), 3000);
        return;
      }
      
      if (isInCart) {
        if (cartQuantity < availableStock) {
          updateQuantity(product.id, cartQuantity + 1);
        } else {
          setError('Cannot add more items. Insufficient stock available');
          setTimeout(() => setError(''), 3000);
        }
      } else {
        const result = await addToCart(product, 1);
        if (!result.success) {
          setError(result.error || 'Failed to add item to cart');
          setTimeout(() => setError(''), 3000);
        }
      }
    }
  };

  const handleDecreaseCart = () => {
    if (product && isInCart) {
      if (cartQuantity > 1) {
        updateQuantity(product.id, cartQuantity - 1);
      } else {
        updateQuantity(product.id, 0); // This will remove from cart
      }
    }
  };

  const handleStarClick = (rating) => {
    setReviewForm((prev) => ({ ...prev, rating }));
  };

  const handleReviewInputChange = (e) => {
    const { name, value } = e.target;
    setReviewForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleOpenReviewDialog = (review = null) => {
    if (review) {
      setEditingReview(review);
      setReviewForm({
        rating: review.rating,
        title: review.title || '',
        comment: review.comment || '',
      });
    } else {
      setEditingReview(null);
      setReviewForm({
        rating: 0,
        title: '',
        comment: '',
      });
    }
    setIsReviewDialogOpen(true);
  };

  const handleCloseReviewDialog = () => {
    setIsReviewDialogOpen(false);
    setEditingReview(null);
    setReviewForm({
      rating: 0,
      title: '',
      comment: '',
    });
  };

  const handleSubmitReview = async () => {
    if (!reviewForm.rating || !reviewForm.title || !reviewForm.comment) {
      setReviewError('Please fill in all fields');
      return;
    }

    try {
      setReviewError('');
      if (editingReview) {
        // Update existing review
        await updateReview(editingReview.id, {
          rating: reviewForm.rating,
          title: reviewForm.title,
          comment: reviewForm.comment,
        });
      } else {
        // Create new review
        await createReview({
          productId: id,
          rating: reviewForm.rating,
          title: reviewForm.title,
          comment: reviewForm.comment,
        });
      }
      
      // Refresh reviews and product
      const reviewsResponse = await getReviews(id);
      setReviews(reviewsResponse.data.data || []);
      
      const productResponse = await getProduct(id);
      setProduct(productResponse.data.data);
      
      handleCloseReviewDialog();
    } catch (err) {
      setReviewError(err.response?.data?.message || 'Failed to save review. Please try again.');
    }
  };

  const handleDeleteReviewClick = (reviewId) => {
    setDeleteReviewId(reviewId);
    setIsDeleteDialogOpen(true);
  };

  const handleDeleteReview = async () => {
    if (!deleteReviewId) return;

    try {
      setReviewError('');
      await deleteReview(deleteReviewId);
      
      // Refresh reviews and product
      const reviewsResponse = await getReviews(id);
      setReviews(reviewsResponse.data.data || []);
      
      const productResponse = await getProduct(id);
      setProduct(productResponse.data.data);
      
      setIsDeleteDialogOpen(false);
      setDeleteReviewId(null);
    } catch (err) {
      setReviewError(err.response?.data?.message || 'Failed to delete review. Please try again.');
      setIsDeleteDialogOpen(false);
      setDeleteReviewId(null);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen">
        <Navbar />
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="flex items-center justify-center py-12">
            <div className="text-muted-foreground">Loading product...</div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen">
        <Navbar />
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="rounded-md bg-destructive/10 p-4 text-destructive mb-4">{error}</div>
          <Button variant="secondary" onClick={() => navigate('/products')}>
            Back to Products
          </Button>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen">
        <Navbar />
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="rounded-md bg-destructive/10 p-4 text-destructive mb-4">Product not found</div>
          <Button variant="secondary" onClick={() => navigate('/products')}>
            Back to Products
          </Button>
        </div>
      </div>
    );
  }

  const rating = product.rating || 0;
  const reviewCount = product.reviewCount || 0;
  const images = product.images || [];

  return (
    <div className="min-h-screen">
      <Navbar />

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <div className="mb-6 flex items-center gap-2 text-sm text-muted-foreground">
          <Link to="/products" className="hover:text-foreground">
            Home
          </Link>
          <span>/</span>
          <Link to="/products" className="hover:text-foreground">
            Products
          </Link>
          <span>/</span>
          <span className="text-foreground">{product.name}</span>
        </div>

        {/* Back Button */}
        <Button variant="ghost" size="sm" onClick={() => navigate('/products')} className="mb-6">
          <ChevronLeft className="mr-2 h-4 w-4" />
          Back to Products
        </Button>

        <div className="grid gap-8 lg:grid-cols-2">
          {/* Product Images */}
          <div>
            <div className="overflow-hidden rounded-lg border border-border bg-muted">
              {images.length > 0 ? (
                <img
                  src={images[selectedImage] || images[0]}
                  alt={product.name}
                  className="aspect-square w-full object-cover"
                />
              ) : (
                <div className="flex aspect-square w-full items-center justify-center text-muted-foreground">
                  No Image
                </div>
              )}
            </div>
            {images.length > 1 && (
              <div className="mt-4 grid grid-cols-3 gap-4">
                {images.map((image, index) => (
                  <button
                    key={index}
                    onClick={() => setSelectedImage(index)}
                    className={`overflow-hidden rounded-lg border-2 transition-colors ${
                      selectedImage === index ? "border-foreground" : "border-border"
                    }`}
                  >
                    <img
                      src={image}
                      alt={`${product.name} view ${index + 1}`}
                      className="aspect-square w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Info */}
          <div>
            <div className="mb-4 flex items-start justify-between">
              <div>
                <Badge variant="secondary" className="mb-2">
                  {product.categoryId || 'Uncategorized'}
                </Badge>
                <h1 className="text-3xl font-bold tracking-tight">{product.name}</h1>
              </div>
              <Button size="icon" variant="ghost">
                <Heart className="h-5 w-5" />
              </Button>
            </div>

            {rating > 0 && (
              <div className="mb-4 flex items-center gap-2">
                <div className="flex items-center">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`h-4 w-4 ${
                        i < Math.floor(rating) ? "fill-current text-yellow-500" : "text-muted"
                      }`}
                    />
                  ))}
                </div>
                <span className="text-sm font-medium">{rating.toFixed(1)}</span>
                {reviewCount > 0 && (
                  <span className="text-sm text-muted-foreground">({reviewCount} reviews)</span>
                )}
              </div>
            )}

            <div className="mb-6 flex items-baseline gap-3">
              <span className="text-4xl font-bold">{formatCurrency(product.price)}</span>
              {product.compareAtPrice && (
                <>
                  <span className="text-xl text-muted-foreground line-through">{formatCurrency(product.compareAtPrice)}</span>
                  <Badge variant="destructive">Save {formatCurrency(product.compareAtPrice - product.price)}</Badge>
                </>
              )}
            </div>

            {product.description && (
              <p className="mb-6 text-muted-foreground leading-relaxed">{product.description}</p>
            )}

            {/* Stock Status */}
            <div className="mb-6">
              {inStock ? (
                <div className="flex items-center gap-2 text-sm">
                  <div className="h-2 w-2 rounded-full bg-green-500" />
                  <span className="font-medium text-green-600 dark:text-green-400">In Stock</span>
                  {stockCount > 0 && (
                    <span className="text-muted-foreground">({stockCount} units available)</span>
                  )}
                </div>
              ) : (
                <div className="flex items-center gap-2 text-sm">
                  <div className="h-2 w-2 rounded-full bg-destructive" />
                  <span className="font-medium text-destructive">Out of Stock</span>
                </div>
              )}
            </div>

            {/* Quantity Selector - Only show if not in cart */}
            {!isInCart && (
              <div className="mb-6 flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium">Quantity:</span>
                  <div className="flex items-center rounded-lg border border-border">
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      disabled={!inStock}
                    >
                      <Minus className="h-4 w-4" />
                    </Button>
                    <span className="w-12 text-center font-medium">{quantity}</span>
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={() => setQuantity(Math.min(availableStock || 99, quantity + 1))}
                      disabled={!inStock || quantity >= availableStock}
                    >
                      <Plus className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>
            )}

            {/* Cart Quantity Controls - Show if in cart */}
            {isInCart && (
              <div className="mb-6 flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium">In Cart:</span>
                  <div className="flex items-center rounded-lg border border-border">
                    <Button
                      size="icon"
                      variant="outline"
                      onClick={handleDecreaseCart}
                      disabled={!inStock}
                      className="h-8 w-8"
                    >
                      <Minus className="h-3 w-3" />
                    </Button>
                    <span className="w-8 text-center text-sm font-medium">{cartQuantity}</span>
                    <Button
                      size="icon"
                      variant="outline"
                      onClick={handleIncreaseCart}
                      disabled={!inStock}
                      className="h-8 w-8"
                    >
                      <Plus className="h-3 w-3" />
                    </Button>
                  </div>
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="mb-8 flex gap-3">
              {isInCart ? (
                <div className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-border px-4 py-3">
                  <Button
                    size="icon"
                    variant="outline"
                    onClick={handleDecreaseCart}
                    disabled={!inStock}
                    className="h-8 w-8"
                  >
                    <Minus className="h-3 w-3" />
                  </Button>
                  <span className="w-8 text-center text-sm font-medium">{cartQuantity}</span>
                  <Button
                    size="icon"
                    variant="outline"
                    onClick={handleIncreaseCart}
                    disabled={!inStock}
                    className="h-8 w-8"
                  >
                    <Plus className="h-3 w-3" />
                  </Button>
                </div>
              ) : (
                <Button size="lg" className="flex-1" disabled={!inStock} onClick={handleAddToCart}>
                  {inStock ? (
                    <>
                      <ShoppingCart className="mr-2 h-5 w-5" />
                      {addedToCart ? '✓ Added to Cart!' : 'Add to Cart'}
                    </>
                  ) : (
                    'Out of Stock'
                  )}
                </Button>
              )}
              <Button size="lg" variant="outline" disabled={!inStock}>
                Buy Now
              </Button>
            </div>

            <Separator className="my-6" />

            {/* Features */}
            {product.specifications && Object.keys(product.specifications).length > 0 && (
              <div className="mb-6">
                <h3 className="mb-3 font-semibold">Key Features:</h3>
                <ul className="grid gap-2 sm:grid-cols-2">
                  {Object.entries(product.specifications).slice(0, 6).map(([key, value], index) => (
                    <li key={index} className="flex items-start gap-2 text-sm">
                      <div className="mt-0.5 h-1.5 w-1.5 rounded-full bg-foreground" />
                      <span><strong>{key}:</strong> {value}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <Separator className="my-6" />

            {/* Benefits */}
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-muted">
                  <Truck className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-medium">Free Shipping</p>
                  <p className="text-xs text-muted-foreground">On orders over $50</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-muted">
                  <Shield className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-medium">2 Year Warranty</p>
                  <p className="text-xs text-muted-foreground">Manufacturer guarantee</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-muted">
                  <RotateCcw className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-medium">30-Day Returns</p>
                  <p className="text-xs text-muted-foreground">Easy returns policy</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Tabs Section */}
        <div className="mt-16">
          <Tabs defaultValue={product.specifications && Object.keys(product.specifications).length > 0 ? "specifications" : "reviews"} className="w-full">
            <TabsList className="grid w-full max-w-md grid-cols-2">
              <TabsTrigger value="specifications" disabled={!product.specifications || Object.keys(product.specifications).length === 0}>
                Specifications
              </TabsTrigger>
              <TabsTrigger value="reviews">Reviews ({reviews.length})</TabsTrigger>
            </TabsList>

            {product.specifications && Object.keys(product.specifications).length > 0 && (
              <TabsContent value="specifications" className="mt-6">
                <Card>
                  <CardContent className="p-6">
                    <dl className="grid gap-4 sm:grid-cols-2">
                      {Object.entries(product.specifications).map(([key, value]) => (
                        <div key={key} className="flex flex-col gap-1">
                          <dt className="text-sm font-medium text-muted-foreground">{key}</dt>
                          <dd className="text-sm font-medium">{value}</dd>
                        </div>
                      ))}
                    </dl>
                  </CardContent>
                </Card>
              </TabsContent>
            )}

            <TabsContent value="reviews" className="mt-6">
              <div className="space-y-6">
                {/* Write Review Button */}
                {isAuthenticated && !userReview && (
                  <div className="flex justify-end">
                    <Button onClick={() => handleOpenReviewDialog()}>Write Review</Button>
                  </div>
                )}

                {/* Reviews List */}
                {reviewsLoading ? (
                  <Card>
                    <CardContent className="p-6">
                      <p className="text-muted-foreground">Loading reviews...</p>
                    </CardContent>
                  </Card>
                ) : reviews.length === 0 ? (
                  <Card>
                    <CardContent className="p-6">
                      <p className="text-muted-foreground">
                        No reviews yet. {isAuthenticated && !userReview && 'Be the first to review this product!'}
                      </p>
                    </CardContent>
                  </Card>
                ) : (
                  <div className="space-y-4">
                    {reviews.map((review) => {
                      const isOwnReview = review.userId === user?.id;
                      return (
                        <Card key={review.id}>
                          <CardContent className="p-6">
                            <div className="mb-3 flex items-start justify-between">
                              <div>
                                <div className="flex items-center gap-2">
                                  <p className="font-semibold">
                                    {user?.id === review.userId
                                      ? `${user.firstName || ''} ${user.lastName || ''}`.trim() || 'You'
                                      : `User ${review.userId.slice(-4)}`}
                                  </p>
                                  {review.verifiedPurchase && (
                                    <Badge variant="secondary" className="text-xs">
                                      Verified Purchase
                                    </Badge>
                                  )}
                                </div>
                                {review.title && (
                                  <p className="mt-1 font-medium">{review.title}</p>
                                )}
                                <p className="text-sm text-muted-foreground">
                                  {formatDate(review.createdAt)}
                                </p>
                              </div>
                              <div className="flex items-center gap-1">
                                {[...Array(5)].map((_, i) => (
                                  <Star
                                    key={i}
                                    className={`h-4 w-4 ${
                                      i < review.rating
                                        ? 'fill-current text-yellow-500'
                                        : 'text-muted'
                                    }`}
                                  />
                                ))}
                              </div>
                            </div>
                            <p className="text-sm leading-relaxed">{review.comment}</p>
                            {isOwnReview && (
                              <div className="mt-4 flex gap-2">
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => handleOpenReviewDialog(review)}
                                >
                                  <Edit className="mr-2 h-3 w-3" />
                                  Edit
                                </Button>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => handleDeleteReviewClick(review.id)}
                                >
                                  <Trash2 className="mr-2 h-3 w-3" />
                                  Delete
                                </Button>
                              </div>
                            )}
                          </CardContent>
                        </Card>
                      );
                    })}
                  </div>
                )}
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </div>

      {/* Review Dialog - Always available for creating/editing */}
      {isAuthenticated && (
        <Dialog open={isReviewDialogOpen} onOpenChange={setIsReviewDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{editingReview ? 'Edit Review' : 'Write a Review'}</DialogTitle>
              <DialogDescription>
                {editingReview ? 'Update your review' : 'Share your experience with this product'}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label>Rating</Label>
                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => handleStarClick(star)}
                      className="focus:outline-none"
                    >
                      <Star
                        className={`h-6 w-6 ${
                          star <= reviewForm.rating
                            ? 'fill-current text-yellow-500'
                            : 'text-muted-foreground'
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="review-title-edit">Title</Label>
                <Input
                  id="review-title-edit"
                  name="title"
                  value={reviewForm.title}
                  onChange={handleReviewInputChange}
                  placeholder="Review title"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="review-comment-edit">Comment</Label>
                <Textarea
                  id="review-comment-edit"
                  name="comment"
                  value={reviewForm.comment}
                  onChange={handleReviewInputChange}
                  placeholder="Write your review..."
                  className="min-h-[100px]"
                  required
                />
              </div>
              {reviewError && (
                <div className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">
                  {reviewError}
                </div>
              )}
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={handleCloseReviewDialog}>
                Cancel
              </Button>
              <Button onClick={handleSubmitReview}>
                {editingReview ? 'Update Review' : 'Submit Review'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}

      {/* Delete Review Confirmation Dialog */}
      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Review</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this review? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setDeleteReviewId(null)}>
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteReview} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default ProductDetail;
