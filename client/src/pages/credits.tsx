import DashboardLayout from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Check, Zap } from "lucide-react";

export default function BuyCredits() {
  return (
    <DashboardLayout>
      <div className="text-center mb-12 mt-4">
        <h1 className="text-4xl font-bold font-display">Buy Credits</h1>
        <p className="text-muted-foreground mt-2 max-w-xl mx-auto">Purchase credits to unlock premium file services. Credits never expire.</p>
      </div>

      <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
        <PricingCard 
          title="Starter" 
          credits={10} 
          price={50} 
          pricePerCredit={5.0}
        />
        <PricingCard 
          title="Professional" 
          credits={50} 
          price={200} 
          pricePerCredit={4.0}
          isPopular
        />
        <PricingCard 
          title="Enterprise" 
          credits={100} 
          price={350} 
          pricePerCredit={3.5}
        />
      </div>

      <div className="mt-16 max-w-3xl mx-auto text-center">
        <h3 className="text-xl font-bold mb-4">Why choose TunedFlow?</h3>
        <div className="grid md:grid-cols-3 gap-6">
          <div className="p-4 rounded-lg bg-muted/30">
            <Zap className="h-6 w-6 text-primary mx-auto mb-2" />
            <h4 className="font-medium">Instant Processing</h4>
            <p className="text-sm text-muted-foreground">Automated tools available 24/7</p>
          </div>
          <div className="p-4 rounded-lg bg-muted/30">
            <Check className="h-6 w-6 text-green-500 mx-auto mb-2" />
            <h4 className="font-medium">Tested Solutions</h4>
            <p className="text-sm text-muted-foreground">Dyno-tested high quality files</p>
          </div>
          <div className="p-4 rounded-lg bg-muted/30">
            <Check className="h-6 w-6 text-blue-500 mx-auto mb-2" />
            <h4 className="font-medium">Support Included</h4>
            <p className="text-sm text-muted-foreground">Expert support for all tickets</p>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}

function PricingCard({ title, credits, price, pricePerCredit, isPopular }: { title: string, credits: number, price: number, pricePerCredit: number, isPopular?: boolean }) {
  return (
    <Card className={`relative flex flex-col ${isPopular ? 'border-primary shadow-2xl shadow-primary/10' : ''}`}>
      {isPopular && (
        <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 bg-primary text-primary-foreground text-xs font-bold rounded-full">
          MOST POPULAR
        </div>
      )}
      <CardHeader className="text-center pb-2">
        <CardTitle className="text-lg font-medium text-muted-foreground">{title}</CardTitle>
        <div className="flex items-baseline justify-center gap-1 mt-4">
          <span className="text-5xl font-bold font-display">€{price}</span>
        </div>
        <CardDescription>€{pricePerCredit.toFixed(2)} per credit</CardDescription>
      </CardHeader>
      <CardContent className="flex-1 text-center mt-4">
        <div className="text-4xl font-bold text-foreground mb-2">{credits}</div>
        <div className="text-sm uppercase tracking-wider text-muted-foreground font-medium">Credits</div>
        
        <ul className="mt-8 space-y-3 text-sm text-left px-4">
          <li className="flex items-center gap-2">
            <Check className="h-4 w-4 text-green-500" />
            <span>Valid forever</span>
          </li>
          <li className="flex items-center gap-2">
            <Check className="h-4 w-4 text-green-500" />
            <span>Instant delivery</span>
          </li>
          <li className="flex items-center gap-2">
            <Check className="h-4 w-4 text-green-500" />
            <span>Full API Access</span>
          </li>
        </ul>
      </CardContent>
      <CardFooter>
        <Button className="w-full h-11" variant={isPopular ? "default" : "outline"}>
          Purchase Now
        </Button>
      </CardFooter>
    </Card>
  );
}