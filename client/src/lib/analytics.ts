declare global {
  interface Window {
    dataLayer: any[];
    gtag: (...args: any[]) => void;
  }
}

// Generate or retrieve visitor and session IDs
const getVisitorId = (): string => {
  let visitorId = localStorage.getItem('hp_visitor_id');
  if (!visitorId) {
    visitorId = 'v_' + Math.random().toString(36).substring(2) + Date.now().toString(36);
    localStorage.setItem('hp_visitor_id', visitorId);
  }
  return visitorId;
};

const getSessionId = (): string => {
  let sessionId = sessionStorage.getItem('hp_session_id');
  if (!sessionId) {
    sessionId = 's_' + Math.random().toString(36).substring(2) + Date.now().toString(36);
    sessionStorage.setItem('hp_session_id', sessionId);
  }
  return sessionId;
};

// Internal analytics tracking
const trackInternal = async (eventType: string, data: Record<string, any> = {}) => {
  try {
    const sessionId = getSessionId();
    const visitorId = getVisitorId();
    
    await fetch('/api/analytics/track', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({
        sessionId,
        visitorId,
        eventType,
        language: navigator.language || 'en',
        ...data
      })
    });
  } catch (error) {
    // Silent fail for analytics
  }
};

// Track pricing flow events
export const trackPricingFlow = async (data: {
  flowType: string;
  stepName: string;
  stepNumber: number;
  action: 'view' | 'submit' | 'bounce' | 'complete';
  bundleId?: number;
  bundleName?: string;
  bundleCredits?: number;
  bundlePrice?: number;
  metadata?: Record<string, any>;
}) => {
  try {
    const sessionId = getSessionId();
    
    await fetch('/api/analytics/pricing-flow', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({
        sessionId,
        ...data
      })
    });
  } catch (error) {
    // Silent fail for analytics
  }
};

export const initGA = () => {
  const measurementId = import.meta.env.VITE_GA_MEASUREMENT_ID;

  if (!measurementId) {
    console.warn('Missing required Google Analytics key: VITE_GA_MEASUREMENT_ID');
    return;
  }

  const script1 = document.createElement('script');
  script1.async = true;
  script1.src = `https://www.googletagmanager.com/gtag/js?id=${measurementId}`;
  document.head.appendChild(script1);

  const script2 = document.createElement('script');
  script2.textContent = `
    window.dataLayer = window.dataLayer || [];
    function gtag(){dataLayer.push(arguments);}
    gtag('js', new Date());
    gtag('config', '${measurementId}');
  `;
  document.head.appendChild(script2);
};

export const trackPageView = (url: string, title?: string) => {
  // Track to internal system
  trackInternal('page_view', { 
    pagePath: url, 
    pageTitle: title || document.title,
    referrer: document.referrer 
  });
  
  // Track to GA
  if (typeof window === 'undefined' || !window.gtag) return;
  
  const measurementId = import.meta.env.VITE_GA_MEASUREMENT_ID;
  if (!measurementId) return;
  
  window.gtag('config', measurementId, {
    page_path: url
  });
};

export const trackEvent = (
  action: string, 
  category?: string, 
  label?: string, 
  value?: number
) => {
  // Track to internal system
  trackInternal('custom_event', { 
    metadata: { action, category, label, value } 
  });
  
  // Track to GA
  if (typeof window === 'undefined' || !window.gtag) return;
  
  window.gtag('event', action, {
    event_category: category,
    event_label: label,
    value: value,
  });
};

// Export session/visitor IDs for components that need them
export const getAnalyticsIds = () => ({
  sessionId: getSessionId(),
  visitorId: getVisitorId()
});
