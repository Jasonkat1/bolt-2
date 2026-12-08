import { AuthProvider } from "@/contexts/AuthContext";
import Reviews from "@/components/Reviews";

export default function ReviewsWithAuth() {
  return (
    <AuthProvider>
      <Reviews />
    </AuthProvider>
  );
}