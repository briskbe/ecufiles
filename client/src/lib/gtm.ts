declare global {
  interface Window {
    dataLayer: any[];
  }
}

interface EcommerceItem {
  item_id: string;
  item_name: string;
  item_category?: string;
  item_brand?: string;
  price: number;
  quantity: number;
}

interface PurchaseData {
  transaction_id: string;
  value: number;
  currency: string;
  items: EcommerceItem[];
}

export const gtmPush = (event: string, data: Record<string, any> = {}) => {
  if (typeof window !== "undefined" && window.dataLayer) {
    window.dataLayer.push({
      event,
      ...data,
    });
    console.log(`[GTM] Event pushed: ${event}`, data);
  }
};

export const gtmClearEcommerce = () => {
  if (typeof window !== "undefined" && window.dataLayer) {
    window.dataLayer.push({ ecommerce: null });
  }
};

export const gtmBeginCheckout = (
  packageId: string,
  packageName: string,
  credits: number,
  price: number,
  currency: string = "EUR"
) => {
  gtmClearEcommerce();
  gtmPush("begin_checkout", {
    ecommerce: {
      currency,
      value: price,
      items: [
        {
          item_id: packageId,
          item_name: packageName,
          item_category: "Credits",
          item_brand: "HP Chiptuningfiles",
          price,
          quantity: 1,
        },
      ],
    },
  });
};

export const gtmSubscriptionCheckout = (
  planId: string,
  planName: string,
  price: number,
  currency: string = "EUR"
) => {
  gtmClearEcommerce();
  gtmPush("begin_checkout", {
    ecommerce: {
      currency,
      value: price,
      items: [
        {
          item_id: planId,
          item_name: planName,
          item_category: "Subscription",
          item_brand: "HP Chiptuningfiles",
          price,
          quantity: 1,
        },
      ],
    },
  });
};

export const gtmPurchase = (data: PurchaseData) => {
  gtmClearEcommerce();
  gtmPush("purchase", {
    ecommerce: {
      transaction_id: data.transaction_id,
      value: data.value,
      currency: data.currency,
      items: data.items,
    },
  });
};

export const gtmCreditPurchaseComplete = (
  transactionId: string,
  packageId: string,
  packageName: string,
  credits: number,
  price: number,
  currency: string = "EUR"
) => {
  gtmPurchase({
    transaction_id: transactionId,
    value: price,
    currency,
    items: [
      {
        item_id: packageId,
        item_name: packageName,
        item_category: "Credits",
        item_brand: "HP Chiptuningfiles",
        price,
        quantity: 1,
      },
    ],
  });
};

export const gtmSubscriptionComplete = (
  transactionId: string,
  planId: string,
  planName: string,
  price: number,
  currency: string = "EUR"
) => {
  gtmPurchase({
    transaction_id: transactionId,
    value: price,
    currency,
    items: [
      {
        item_id: planId,
        item_name: planName,
        item_category: "Subscription",
        item_brand: "HP Chiptuningfiles",
        price,
        quantity: 1,
      },
    ],
  });
};

export const gtmSignUp = (method: string = "email") => {
  gtmPush("sign_up", {
    method,
  });
};

export const gtmLogin = (method: string = "email") => {
  gtmPush("login", {
    method,
  });
};

export const gtmFileUpload = (
  vehicleMake: string,
  vehicleModel: string,
  tuningStage: string,
  creditsUsed: number
) => {
  gtmPush("file_order_submitted", {
    vehicle_make: vehicleMake,
    vehicle_model: vehicleModel,
    tuning_stage: tuningStage,
    credits_used: creditsUsed,
    value: creditsUsed,
    currency: "CREDITS",
  });
};

export const gtmViewCreditPackage = (
  packageId: string,
  packageName: string,
  credits: number,
  price: number,
  currency: string = "EUR"
) => {
  gtmClearEcommerce();
  gtmPush("view_item", {
    ecommerce: {
      currency,
      value: price,
      items: [
        {
          item_id: packageId,
          item_name: packageName,
          item_category: "Credits",
          item_brand: "HP Chiptuningfiles",
          price,
          quantity: 1,
        },
      ],
    },
  });
};

export const gtmAddToCart = (
  packageId: string,
  packageName: string,
  price: number,
  currency: string = "EUR"
) => {
  gtmClearEcommerce();
  gtmPush("add_to_cart", {
    ecommerce: {
      currency,
      value: price,
      items: [
        {
          item_id: packageId,
          item_name: packageName,
          item_category: "Credits",
          item_brand: "HP Chiptuningfiles",
          price,
          quantity: 1,
        },
      ],
    },
  });
};

export const gtmSupportTicketCreated = (ticketSubject: string) => {
  gtmPush("support_ticket_created", {
    ticket_subject: ticketSubject,
  });
};

export const gtmPageView = (pagePath: string, pageTitle: string) => {
  gtmPush("page_view", {
    page_path: pagePath,
    page_title: pageTitle,
  });
};

export const gtmFileOrderCompleted = (
  orderId: string,
  vehicleMake: string,
  vehicleModel: string
) => {
  gtmPush("file_order_completed", {
    order_id: orderId,
    vehicle_make: vehicleMake,
    vehicle_model: vehicleModel,
  });
};

export const gtmFileDownloaded = (
  orderId: string,
  vehicleMake: string,
  vehicleModel: string
) => {
  gtmPush("file_downloaded", {
    order_id: orderId,
    vehicle_make: vehicleMake,
    vehicle_model: vehicleModel,
  });
};

export const gtmGenerateLead = (leadType: string = "registration") => {
  gtmPush("generate_lead", {
    lead_type: leadType,
  });
};
