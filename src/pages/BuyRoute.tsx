import { getRouteApi } from "@tanstack/react-router";
import BuyProductLandingPage from "@/pages/BuyProductLandingPage";
import BuyLanding from "@/pages/BuyLanding";

const routeApi = getRouteApi("/buy/$slug");

export default function BuyRoute() {
  const { kind } = routeApi.useLoaderData();
  if (kind === "product") {
    return <BuyProductLandingPage />;
  }
  return <BuyLanding />;
}
