import { memo, useState, useEffect, useCallback } from "react";
import { Star, ChevronDown, ChevronUp, Quote, Send, BadgeCheck } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { submitReviewWithEmail } from "@/lib/reviews.functions";

interface Review {
  id: string;
  reviewer_name: string;
  product_name: string;
  rating: number;
  review_text: string;
  created_at: string;
}

function StarRating({ rating, interactive, onRate }: { rating: number; interactive?: boolean; onRate?: (r: number) => void }) {
  return (
    <div className="flex gap-0.5" role={interactive ? "radiogroup" : "img"} aria-label={interactive ? "Select a star rating" : `Rated ${rating} out of 5 stars`}>
      {Array.from({ length: 5 }).map((_, i) => {
        const star = (
          <Star
            className={`w-4 h-4 ${
              i < rating ? "fill-secondary text-secondary" : "fill-muted text-muted"
            } ${interactive ? "hover:text-secondary transition-colors" : ""}`}
            aria-hidden="true"
          />
        );
        if (!interactive) return <span key={i}>{star}</span>;
        return (
          <button
            key={i}
            type="button"
            role="radio"
            aria-checked={rating === i + 1}
            aria-label={`Rate ${i + 1} star${i === 0 ? "" : "s"}`}
            className="cursor-pointer bg-transparent border-0 p-0 leading-none"
            onClick={() => onRate?.(i + 1)}
          >
            {star}
          </button>
        );
      })}
    </div>
  );
}

export const Reviews = memo(function Reviews() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [expanded, setExpanded] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({ email: "", reviewer_name: "", product_name: "", rating: 5, review_text: "" });
  
  const { toast } = useToast();
  const { user, session } = useAuth();

  const fetchReviews = useCallback(async () => {
    const { data } = await supabase
      .from("reviews")
      .select("id, reviewer_name, product_name, rating, review_text, created_at")
      .order("created_at", { ascending: false });
    if (data) setReviews(data);
  }, []);

  useEffect(() => {
    fetchReviews();
  }, [fetchReviews]);


  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.reviewer_name.trim() || !formData.product_name.trim() || !formData.review_text.trim()) {
      toast({ title: "Please fill in all fields", variant: "destructive" });
      return;
    }
    if (!user || !session) {
      toast({ title: "Please sign in to leave a review", variant: "destructive" });
      return;
    }
    if (!user?.email && !formData.email.trim()) {
      toast({ title: "Please enter the email you used on your order", variant: "destructive" });
      return;
    }
    if (formData.reviewer_name.length > 100 || formData.product_name.length > 100 || formData.review_text.length > 1000) {
      toast({ title: "One or more fields exceed the maximum length", variant: "destructive" });
      return;
    }

    setIsSubmitting(true);
    try {
      const email = (user?.email ?? formData.email).trim();
      const result = await submitReviewWithEmail({
        data: {
          email,
          reviewer_name: formData.reviewer_name.trim(),
          product_name: formData.product_name.trim(),
          rating: formData.rating,
          review_text: formData.review_text.trim(),
        },
        headers: { Authorization: `Bearer ${session.access_token}` },
      });
      if (!result.ok) {
        toast({
          title: user
            ? "We couldn't find an order on your account"
            : "We couldn't find an order for that email",
          description: user
            ? "Reviews are open to customers who have placed an order with this account."
            : "Please use the email address you placed your order with.",
          variant: "destructive",
        });
        return;
      }
      toast({
        title: "Review submitted! Thank you.",
        description: "It will appear once our team has reviewed it.",
      });
      setFormData({ email: "", reviewer_name: "", product_name: "", rating: 5, review_text: "" });
      setShowForm(false);
      await fetchReviews();
    } catch {
      toast({ title: "Failed to submit review", variant: "destructive" });
    } finally {
      setIsSubmitting(false);
    }
  };

  const visibleReviews = expanded ? reviews : reviews.slice(0, 3);
  const avgRating = reviews.length > 0
    ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
    : "0";

  return (
    <section className="py-16 px-4 md:px-8 w-full max-w-[1440px] 2xl:max-w-[1600px] mx-auto">
      <div className="text-center mb-10">
        <h2 className="afl-display-font text-3xl md:text-4xl font-bold mb-3 text-white">
          Customer Reviews
        </h2>
        {reviews.length > 0 && (
          <div className="flex items-center justify-center gap-3 mb-2">
            <StarRating rating={Math.round(Number(avgRating))} />
            <span className="text-foreground font-semibold text-lg">{avgRating}</span>
            <span className="text-white text-sm">({reviews.length} reviews)</span>
          </div>
        )}
        <p className="text-white max-w-xl mx-auto text-sm">See what our customers are saying.</p>
      </div>

      {/* Submit Review Button */}
      <div className="flex justify-center mb-8">
        <Button
          variant={showForm ? "outline" : "default"}
          onClick={() => setShowForm(!showForm)}
          className="gap-2"
        >
          <Send className="w-4 h-4" />
          {showForm ? "Cancel" : "Leave a Review"}
        </Button>
      </div>

      {/* Review Form */}
      {showForm && (
        <Card className="bg-card border-border mb-8 max-w-lg mx-auto">
          <CardContent className="p-6">
            <form onSubmit={handleSubmit} className="space-y-4">
                {!user && (
                  <div>
                    <label className="text-sm text-muted-foreground mb-1 block">Order Email</label>
                    <Input
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData(p => ({ ...p, email: e.target.value }))}
                      placeholder="Email used on your order"
                      maxLength={255}
                      required
                    />
                    <p className="text-xs text-muted-foreground/60 mt-1">
                      Enter the email you placed your order with — we'll verify it against your purchase.
                    </p>
                  </div>
                )}
                <div>
                  <label className="text-sm text-muted-foreground mb-1 block">Your Name</label>
                  <Input
                    value={formData.reviewer_name}
                    onChange={(e) => setFormData(p => ({ ...p, reviewer_name: e.target.value }))}
                    placeholder="Dr. Jane Smith"
                    maxLength={100}
                    required
                  />
                </div>
                <div>
                  <label className="text-sm text-muted-foreground mb-1 block">Product</label>
                  <Input
                    value={formData.product_name}
                    onChange={(e) => setFormData(p => ({ ...p, product_name: e.target.value }))}
                    placeholder="BPC-157"
                    maxLength={100}
                    required
                  />
                </div>
                <div>
                  <label className="text-sm text-muted-foreground mb-1 block">Rating</label>
                  <StarRating rating={formData.rating} interactive onRate={(r) => setFormData(p => ({ ...p, rating: r }))} />
                </div>
                <div>
                  <label className="text-sm text-muted-foreground mb-1 block">Review</label>
                  <Textarea
                    value={formData.review_text}
                    onChange={(e) => setFormData(p => ({ ...p, review_text: e.target.value }))}
                    placeholder="Share your experience..."
                    maxLength={1000}
                    rows={4}
                    required
                  />
                  <p className="text-xs text-muted-foreground/50 mt-1">{formData.review_text.length}/1000</p>
                </div>
                <Button type="submit" disabled={isSubmitting} className="w-full">
                  {isSubmitting ? "Submitting..." : "Submit Review"}
                </Button>
              </form>
          </CardContent>
        </Card>
      )}

      {/* Reviews Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {visibleReviews.map((review) => (
          <Card key={review.id} className="bg-card border-border hover:border-primary/30 transition-colors">
            <CardContent className="p-5">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <div className="flex items-center gap-1.5">
                    <p className="font-semibold text-foreground text-sm">{review.reviewer_name}</p>
                    <BadgeCheck className="w-4 h-4 text-primary shrink-0" />
                  </div>
                  <p className="text-xs text-primary">{review.product_name}</p>
                </div>
                <StarRating rating={review.rating} />
              </div>
              <Quote className="w-4 h-4 text-primary/30 mb-1" />
              <p className="text-muted-foreground text-sm leading-relaxed">{review.review_text}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {reviews.length > 3 && (
        <div className="flex justify-center mt-6">
          <Button variant="ghost" className="text-primary hover:text-primary/80" onClick={() => setExpanded(!expanded)}>
            {expanded ? <>Show Less <ChevronUp className="ml-1 w-4 h-4" /></> : <>Show All Reviews <ChevronDown className="ml-1 w-4 h-4" /></>}
          </Button>
        </div>
      )}
    </section>
  );
});

export default Reviews;
