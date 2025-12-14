import { useRoute, Link } from "wouter";
import { useState, useEffect } from "react";
import LandingLayout from "@/components/layout/LandingLayout";
import { Calendar, Clock, ArrowLeft, Tag, Facebook, Linkedin, ChevronRight, Check, Copy } from "lucide-react";
import { LandingButton } from "@/components/ui/landing-button";
import authorAvatarUrl from "@assets/Frame_157_1765716993309.jpg";

const XIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" className={className} fill="currentColor">
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
  </svg>
);

function ShareButtons({ title }: { title: string }) {
  const [copied, setCopied] = useState(false);
  const currentUrl = typeof window !== 'undefined' ? window.location.href : '';
  const encodedUrl = encodeURIComponent(currentUrl);
  const encodedTitle = encodeURIComponent(title);

  const shareOnFacebook = () => {
    window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`, '_blank', 'width=600,height=400');
  };

  const shareOnX = () => {
    window.open(`https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodedTitle}`, '_blank', 'width=600,height=400');
  };

  const shareOnLinkedIn = () => {
    window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`, '_blank', 'width=600,height=400');
  };

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(currentUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  return (
    <div className="flex items-center gap-3 mb-8 pb-8 border-b border-white/10">
      <span className="text-sm text-gray-400">Share this article:</span>
      <div className="flex items-center gap-2">
        <button 
          onClick={shareOnFacebook}
          className="p-2 rounded-full bg-white/5 border border-white/10 hover:bg-blue-600/20 hover:border-blue-500/30 transition-colors group" 
          data-testid="share-facebook"
          title="Share on Facebook"
        >
          <Facebook className="h-4 w-4 text-gray-400 group-hover:text-blue-500 transition-colors" />
        </button>
        <button 
          onClick={shareOnX}
          className="p-2 rounded-full bg-white/5 border border-white/10 hover:bg-white/20 hover:border-white/30 transition-colors group" 
          data-testid="share-x"
          title="Share on X"
        >
          <XIcon className="h-4 w-4 text-gray-400 group-hover:text-white transition-colors" />
        </button>
        <button 
          onClick={shareOnLinkedIn}
          className="p-2 rounded-full bg-white/5 border border-white/10 hover:bg-blue-700/20 hover:border-blue-600/30 transition-colors group" 
          data-testid="share-linkedin"
          title="Share on LinkedIn"
        >
          <Linkedin className="h-4 w-4 text-gray-400 group-hover:text-blue-600 transition-colors" />
        </button>
        <button 
          onClick={copyLink}
          className="p-2 rounded-full bg-white/5 border border-white/10 hover:bg-primary/20 hover:border-primary/30 transition-colors group" 
          data-testid="share-copy"
          title={copied ? "Copied!" : "Copy link"}
        >
          {copied ? (
            <Check className="h-4 w-4 text-green-500" />
          ) : (
            <Copy className="h-4 w-4 text-gray-400 group-hover:text-primary transition-colors" />
          )}
        </button>
      </div>
    </div>
  );
}

function ReadingProgressBar() {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const updateProgress = () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const scrollPercent = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
      setProgress(Math.min(scrollPercent, 100));
    };

    window.addEventListener('scroll', updateProgress, { passive: true });
    updateProgress();

    return () => window.removeEventListener('scroll', updateProgress);
  }, []);

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 h-1 bg-black/50 backdrop-blur-sm md:hidden">
      <div 
        className="h-full bg-gradient-to-r from-primary via-amber-500 to-primary transition-all duration-150 ease-out"
        style={{ 
          width: `${progress}%`,
          boxShadow: '0 0 10px rgba(249, 115, 22, 0.5), 0 0 20px rgba(249, 115, 22, 0.3)'
        }}
      />
    </div>
  );
}

function ArticleSEO({ article }: { article: NewsArticle }) {
  const currentUrl = typeof window !== 'undefined' ? window.location.href : `https://hp-chiptuningfiles.com/news/${article.id}`;
  
  return (
    <>
      <title>{article.title} | HP Chiptuningfiles News</title>
      <meta name="description" content={article.excerpt} />
      <meta property="og:type" content="article" />
      <meta property="og:title" content={article.title} />
      <meta property="og:description" content={article.excerpt} />
      <meta property="og:image" content={article.image} />
      <meta property="og:url" content={currentUrl} />
      <meta property="og:site_name" content="HP Chiptuningfiles" />
      <meta property="article:published_time" content={article.date} />
      <meta property="article:author" content="HP Chiptuningfiles" />
      <meta property="article:section" content={article.category} />
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={article.title} />
      <meta name="twitter:description" content={article.excerpt} />
      <meta name="twitter:image" content={article.image} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({
        "@context": "https://schema.org",
        "@type": "Article",
        "headline": article.title,
        "description": article.excerpt,
        "image": article.image,
        "author": {
          "@type": "Organization",
          "name": "HP Chiptuningfiles"
        },
        "publisher": {
          "@type": "Organization",
          "name": "HP Chiptuningfiles",
          "logo": {
            "@type": "ImageObject",
            "url": "https://hp-chiptuningfiles.com/logo.png"
          }
        },
        "datePublished": article.date,
        "mainEntityOfPage": {
          "@type": "WebPage",
          "@id": currentUrl
        }
      })}} />
    </>
  );
}

interface NewsArticle {
  id: string;
  title: string;
  excerpt: string;
  content: string;
  category: string;
  date: string;
  readTime: string;
  image: string;
  author: string;
  authorRole: string;
}

const newsArticles: Record<string, NewsArticle> = {
  "1": {
    id: "1",
    title: "New Stage 2+ Tuning Files Now Available for BMW M Series",
    excerpt: "We've expanded our tuning database with advanced Stage 2+ files for the latest BMW M2, M3, and M4 models.",
    content: `We are excited to announce the expansion of our tuning database with advanced Stage 2+ files specifically developed for the latest BMW M Series vehicles, including the M2, M3, and M4 models.

Our engineering team has spent months perfecting these tuning files to ensure maximum performance gains while maintaining complete reliability and drivability. With our Stage 2+ tuning solution, you can expect up to 30% more power and torque compared to the factory settings.

## Key Features

- **Optimized Fuel Maps**: Carefully calibrated fuel injection timing for improved combustion efficiency
- **Boost Pressure Optimization**: Enhanced turbo boost curves for linear power delivery
- **Ignition Timing**: Advanced ignition timing maps for maximum performance
- **Rev Limit Adjustment**: Extended rev limit for track applications
- **Launch Control**: Improved launch control parameters for better acceleration

## Supported Models

The following BMW M Series models are now fully supported:

1. **BMW M2 Competition (F87)** - S55 Engine
2. **BMW M3 (G80)** - S58 Engine  
3. **BMW M4 (G82/G83)** - S58 Engine
4. **BMW M2 (G87)** - S58 Engine

## Performance Gains

Our Stage 2+ tuning files deliver impressive performance improvements:

| Model | Stock Power | Stage 2+ Power | Gain |
|-------|-------------|----------------|------|
| M2 Competition | 410 HP | 530 HP | +120 HP |
| M3 G80 | 510 HP | 650 HP | +140 HP |
| M4 G82 | 510 HP | 650 HP | +140 HP |

## Requirements

For optimal results with our Stage 2+ files, we recommend the following hardware modifications:

- High-flow downpipe (catted or catless)
- Performance air intake system
- Charge pipe upgrade
- Optional: Intercooler upgrade for sustained high-performance driving

## How to Order

Simply log in to your HP Chiptuningfiles account, upload your original ECU file, and select Stage 2+ as your tuning option. Our engineers will process your file within our standard turnaround time.

Contact our support team if you have any questions about compatibility or requirements for your specific vehicle.`,
    category: "Product Update",
    date: "December 12, 2024",
    readTime: "3 min read",
    image: "https://images.unsplash.com/photo-1617531653332-bd46c24f2068?w=1200&q=80",
    author: "HP Engineering Team",
    authorRole: "Product Development",
  },
  "2": {
    id: "2",
    title: "HP Chiptuningfiles Celebrates 25 Years of Excellence",
    excerpt: "This year marks our 25th anniversary in the chiptuning industry.",
    content: `This year marks a significant milestone for HP Chiptuningfiles as we celebrate our 25th anniversary in the chiptuning industry. What started as a small operation in Belgium has grown into one of the world's leading chiptuning file service providers.

## Our Journey

Founded in 1999, HP Chiptuningfiles began with a simple mission: to provide professional-grade tuning files to automotive tuners worldwide. Over the past 25 years, we have:

- Served over **25,000 professional partners** across the globe
- Processed more than **2 million tuning file orders**
- Developed tuning solutions for over **50,000 vehicle variants**
- Built a team of dedicated engineers and support specialists

## Thank You to Our Partners

None of this would have been possible without the trust and support of our partners. From small independent tuning shops to large automotive businesses, your loyalty has been the foundation of our success.

We've grown together, learned together, and pushed the boundaries of what's possible in ECU tuning. Every challenge you've brought to us has made us better, and every success story has motivated us to do more.

## Looking Ahead

As we celebrate this milestone, we're not resting on our laurels. Our commitment to innovation continues with:

- **Expanded ECU Support**: Continuous additions to our supported ECU library
- **Faster Turnaround**: Investment in automation to reduce processing times
- **Enhanced Quality**: New testing protocols for even more reliable tuning files
- **Better Tools**: Upcoming improvements to our portal and ordering system

## Special Anniversary Offers

To thank our partners, we're offering exclusive promotions throughout this anniversary year:

- **25% Extra Credits** on all credit purchases during December
- **Free Priority Processing** for long-standing partners
- **Exclusive Webinars** featuring our senior engineers

## Join Our Celebration

We invite all our partners to share their success stories with us. Tag us on social media with #HP25Years and share how HP Chiptuningfiles has helped grow your business.

Here's to another 25 years of innovation, partnership, and automotive excellence!`,
    category: "Company News",
    date: "December 8, 2024",
    readTime: "5 min read",
    image: "https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?w=1200&q=80",
    author: "HP Chiptuningfiles",
    authorRole: "Management",
  },
  "3": {
    id: "3",
    title: "Mercedes-AMG 4.0 V8 Biturbo: Complete Tuning Guide",
    excerpt: "Discover the full potential of the M177/M178 engine.",
    content: `The Mercedes-AMG 4.0L V8 Biturbo engine, known internally as the M177 (longitudinal) and M178 (transverse) is one of the most impressive powerplants in modern automotive engineering. In this comprehensive guide, we'll explore how to unlock its full potential through professional ECU tuning.

## Engine Overview

The M177/M178 engine family features:

- **Displacement**: 3,982 cc
- **Configuration**: V8 with hot-inside-V turbo placement
- **Boost Pressure**: Up to 1.4 bar (stock)
- **Output Range**: 476 HP to 730 HP (depending on variant)

## Tuning Potential

Our engineering team has developed optimized tuning files for all variants of this engine. Here's what you can expect:

### Stage 1 Tuning

Perfect for vehicles with no hardware modifications:

- Power gains of 50-80 HP
- Torque gains of 80-120 Nm
- Improved throttle response
- Enhanced fuel efficiency at cruise

### Stage 2 Tuning

For vehicles with performance exhaust and intake upgrades:

- Power gains of 100-150 HP
- Torque gains of 150-200 Nm
- Optimized boost curves
- Enhanced sound characteristics

## Supported Models

Our tuning files are available for:

1. **Mercedes-AMG GT (C190/R190)**
2. **Mercedes-AMG C63 (W205)**
3. **Mercedes-AMG E63 (W213)**
4. **Mercedes-AMG S63 (W222)**
5. **Mercedes-AMG GLC63 (X253/C253)**
6. **Mercedes-AMG GLE63 (W167)**

## Technical Considerations

When tuning the M177/M178 engine, our engineers pay special attention to:

- **Cylinder-specific fuel trims** for optimal combustion
- **Turbo protection limits** to ensure longevity
- **Transmission integration** for seamless power delivery
- **Exhaust temperature management**

## Best Practices

For optimal results, we recommend:

1. Use quality fuel (minimum 98 RON / 93 AKI)
2. Ensure the engine is in good mechanical condition
3. Consider upgraded spark plugs for Stage 2+
4. Regular oil changes with AMG-spec lubricants

## Order Your File

Ready to unlock the potential of your Mercedes-AMG? Log in to your HP Chiptuningfiles account and upload your original ECU file today.`,
    category: "Technical",
    date: "December 5, 2024",
    readTime: "8 min read",
    image: "https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?w=1200&q=80",
    author: "Technical Team",
    authorRole: "Engineering",
  },
  "4": {
    id: "4",
    title: "New ECU Support: Bosch MG1CS089 Now Available",
    excerpt: "We've added full read/write support for the Bosch MG1CS089 ECU.",
    content: `We're pleased to announce that HP Chiptuningfiles now offers full support for the Bosch MG1CS089 ECU, one of the most common engine control units found in recent VAG group vehicles.

## About the MG1CS089

The Bosch MG1CS089 is a state-of-the-art engine control unit featuring:

- **Advanced encryption**: Latest Bosch security protocols
- **Multi-core processor**: High-speed ECU operations
- **Wide application**: Used across VW, Audi, Skoda, and SEAT vehicles

## Supported Applications

Our tuning files for the MG1CS089 cover:

### Volkswagen
- Golf 8 GTI / R
- Tiguan 2.0 TSI
- Arteon 2.0 TSI

### Audi
- A3/S3 (8Y)
- A4/A5 2.0 TFSI
- Q3/Q5 2.0 TFSI

### Skoda
- Octavia RS
- Superb 2.0 TSI

### SEAT
- Leon Cupra
- Ateca 2.0 TSI

## Tuning Options Available

All our standard tuning options are available for this ECU:

- **Stage 1**: Optimized for stock hardware
- **Stage 2**: For vehicles with performance modifications
- **DSG Tuning**: Available for compatible transmissions
- **Special Functions**: DPF, EGR, AdBlue solutions

## How to Read/Write

The MG1CS089 can be accessed via:

1. **OBD**: Using compatible tools (check with your tool manufacturer)
2. **Bench**: Direct connection to the ECU
3. **Boot Mode**: For full backup and recovery

## Order Today

Simply select your vehicle in our portal and upload your original file. Our engineers will have your custom tuning file ready within our standard turnaround time.

Questions? Contact our support team for assistance.`,
    category: "Product Update",
    date: "November 28, 2024",
    readTime: "2 min read",
    image: "https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?w=1200&q=80",
    author: "Product Team",
    authorRole: "ECU Development",
  },
  "5": {
    id: "5",
    title: "Winter Special: Double Credits on All Purchases",
    excerpt: "Get double credits on all credit purchases during our winter promotion.",
    content: `The holiday season is here, and we're celebrating with our biggest promotion of the year! For a limited time, get **DOUBLE CREDITS** on all credit purchases at HP Chiptuningfiles.

## Promotion Details

- **Offer**: 100% bonus credits on all purchases
- **Valid**: Until December 31st, 2024
- **Minimum Purchase**: No minimum required
- **Maximum Bonus**: Unlimited

## How It Works

1. Log in to your HP Chiptuningfiles account
2. Navigate to the Credits section
3. Purchase any credit package
4. Receive double the credits automatically!

### Example

| Purchase | Normal Credits | Bonus Credits | Total |
|----------|---------------|---------------|-------|
| 50 Credits | 50 | +50 | 100 |
| 100 Credits | 100 | +100 | 200 |
| 250 Credits | 250 | +250 | 500 |

## Why Stock Up Now?

This is the perfect time to build up your credit balance:

- **No Expiration**: Credits never expire
- **Best Value**: Get the most out of your investment
- **Ready for 2025**: Start the new year fully stocked

## Terms & Conditions

- Offer valid for new credit purchases only
- Cannot be combined with other promotions
- Bonus credits added automatically at checkout
- Valid until December 31st, 2024, 23:59 CET

## Don't Miss Out!

This offer won't last forever. Stock up on credits now and enjoy double the value on every purchase.

Visit your account dashboard to take advantage of this limited-time offer!`,
    category: "Promotion",
    date: "November 25, 2024",
    readTime: "1 min read",
    image: "https://images.unsplash.com/photo-1544636331-e26879cd4d9b?w=1200&q=80",
    author: "Marketing Team",
    authorRole: "Promotions",
  },
  "6": {
    id: "6",
    title: "Understanding DPF and EGR Solutions: Best Practices",
    excerpt: "A comprehensive guide to DPF and EGR tuning solutions.",
    content: `Diesel Particulate Filters (DPF) and Exhaust Gas Recirculation (EGR) systems are important emission control components in modern diesel vehicles. This guide provides comprehensive information about these systems and the tuning solutions available.

## Understanding DPF Systems

The Diesel Particulate Filter is designed to capture and store exhaust soot to prevent harmful emissions. Key points:

### How DPF Works

1. **Capture Phase**: Soot particles are trapped in the filter
2. **Regeneration**: Accumulated soot is burned off at high temperatures
3. **Monitoring**: ECU tracks filter saturation and triggers regeneration

### Common DPF Issues

- Excessive short-trip driving preventing regeneration
- Faulty sensors causing unnecessary warnings
- Clogged filters requiring replacement
- Failed regeneration attempts

## Understanding EGR Systems

The EGR system recirculates a portion of exhaust gases back into the engine intake to reduce NOx emissions:

### EGR Benefits

- Lower combustion temperatures
- Reduced NOx emissions
- Improved fuel economy in some conditions

### EGR Challenges

- Carbon buildup in intake manifold
- Reduced engine efficiency
- Potential for increased soot production

## Tuning Solutions

HP Chiptuningfiles offers solutions for vehicles where DPF or EGR systems have been physically removed for off-road or competition use:

### Important Considerations

1. **Legal Requirements**: Understand local regulations
2. **Physical Removal**: Software must match hardware changes
3. **Error Code Management**: Prevent dashboard warnings
4. **Engine Protection**: Maintain safe operating parameters

## Best Practices

When working with DPF/EGR solutions:

- Always verify customer's intended use
- Ensure physical modifications are complete
- Document all changes thoroughly
- Test thoroughly before delivery

## Professional Approach

Our engineering team approaches every request professionally:

- Complete error code suppression
- Optimized engine maps for modified configuration
- Full documentation provided
- Support for any follow-up questions

## Contact Us

Have questions about DPF or EGR solutions? Our technical support team is here to help. Contact us through your account dashboard or reach out via WhatsApp.`,
    category: "Technical",
    date: "November 20, 2024",
    readTime: "10 min read",
    image: "https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=1200&q=80",
    author: "Technical Team",
    authorRole: "Diesel Specialist",
  },
};

const relatedArticles = [
  { id: "3", title: "Mercedes-AMG 4.0 V8 Biturbo: Complete Tuning Guide", category: "Technical" },
  { id: "4", title: "New ECU Support: Bosch MG1CS089 Now Available", category: "Product Update" },
  { id: "6", title: "Understanding DPF and EGR Solutions: Best Practices", category: "Technical" },
];

export default function NewsArticlePage() {
  const [, params] = useRoute("/news/:id");
  const articleId = params?.id || "1";
  const article = newsArticles[articleId];

  if (!article) {
    return (
      <LandingLayout>
        <div className="min-h-[60vh] flex items-center justify-center">
          <div className="text-center">
            <h1 className="text-4xl font-bold text-white mb-4">Article Not Found</h1>
            <p className="text-gray-400 mb-8">The article you're looking for doesn't exist.</p>
            <Link href="/news">
              <LandingButton variant="primary">Back to News</LandingButton>
            </Link>
          </div>
        </div>
      </LandingLayout>
    );
  }

  return (
    <LandingLayout>
      <ArticleSEO article={article} />
      <ReadingProgressBar />
      <article className="relative">
        <div className="relative h-[50vh] min-h-[400px] overflow-hidden">
          <img
            src={article.image}
            alt={article.title}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent" />
          
          <div className="absolute inset-0 flex items-end">
            <div className="w-full max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">
              <Link href="/news" className="inline-flex items-center gap-2 text-gray-300 hover:text-white transition-colors mb-6 group">
                <ArrowLeft className="h-4 w-4 group-hover:-translate-x-1 transition-transform" />
                Back to News
              </Link>
              
              <div className="flex items-center gap-3 mb-4">
                <span className="px-3 py-1 bg-gradient-to-r from-primary to-amber-500 text-black text-xs font-bold rounded-full uppercase tracking-wide">
                  {article.category}
                </span>
              </div>
              
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white mb-6 leading-tight">
                {article.title}
              </h1>
              
              <div className="flex flex-wrap items-center gap-4 text-sm text-gray-300">
                <div className="flex items-center gap-2">
                  <img 
                    src={authorAvatarUrl} 
                    alt="HP Chiptuningfiles" 
                    className="w-10 h-10 rounded-full object-cover border border-primary/30"
                  />
                  <div>
                    <div className="font-medium text-white">HP Chiptuningfiles</div>
                    <div className="text-xs text-gray-400">Engineering Team</div>
                  </div>
                </div>
                <span className="w-1 h-1 rounded-full bg-gray-600" />
                <span className="flex items-center gap-1.5">
                  <Calendar className="h-4 w-4" />
                  {article.date}
                </span>
                <span className="w-1 h-1 rounded-full bg-gray-600" />
                <span className="flex items-center gap-1.5">
                  <Clock className="h-4 w-4" />
                  {article.readTime}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="relative bg-gradient-to-b from-black to-gray-900">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
            <ShareButtons title={article.title} />

            <div className="prose prose-invert prose-lg max-w-none
              prose-headings:text-white prose-headings:font-bold
              prose-h2:text-2xl prose-h2:mt-10 prose-h2:mb-4 prose-h2:border-l-4 prose-h2:border-primary prose-h2:pl-4
              prose-h3:text-xl prose-h3:mt-8 prose-h3:mb-3 prose-h3:text-gray-100
              prose-p:text-gray-300 prose-p:leading-relaxed
              prose-strong:text-white prose-strong:font-semibold
              prose-ul:text-gray-300 prose-ol:text-gray-300
              prose-li:marker:text-primary
              prose-a:text-primary prose-a:no-underline hover:prose-a:underline
              prose-table:border-white/10
              prose-th:bg-white/5 prose-th:text-white prose-th:font-semibold prose-th:px-4 prose-th:py-2
              prose-td:border-white/10 prose-td:px-4 prose-td:py-2 prose-td:text-gray-300
            ">
              {article.content.split('\n\n').map((paragraph, index) => {
                if (paragraph.startsWith('## ')) {
                  return <h2 key={index}>{paragraph.replace('## ', '')}</h2>;
                }
                if (paragraph.startsWith('### ')) {
                  return <h3 key={index}>{paragraph.replace('### ', '')}</h3>;
                }
                if (paragraph.startsWith('| ')) {
                  const rows = paragraph.split('\n').filter(row => row.trim());
                  const headerRow = rows[0];
                  const dataRows = rows.slice(2);
                  const headers = headerRow.split('|').filter(h => h.trim());
                  
                  return (
                    <div key={index} className="overflow-x-auto my-6">
                      <table className="w-full border-collapse border border-white/10 rounded-lg overflow-hidden">
                        <thead>
                          <tr className="bg-white/5">
                            {headers.map((header, i) => (
                              <th key={i} className="px-4 py-3 text-left text-white font-semibold border-b border-white/10">
                                {header.trim()}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {dataRows.map((row, rowIndex) => {
                            const cells = row.split('|').filter(c => c.trim());
                            return (
                              <tr key={rowIndex} className="border-b border-white/5 hover:bg-white/5">
                                {cells.map((cell, cellIndex) => (
                                  <td key={cellIndex} className="px-4 py-3 text-gray-300">
                                    {cell.trim()}
                                  </td>
                                ))}
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  );
                }
                if (paragraph.startsWith('- ') || paragraph.startsWith('1. ')) {
                  const items = paragraph.split('\n');
                  const isOrdered = paragraph.startsWith('1. ');
                  const ListTag = isOrdered ? 'ol' : 'ul';
                  return (
                    <ListTag key={index} className={isOrdered ? 'list-decimal' : 'list-disc'}>
                      {items.map((item, i) => (
                        <li key={i}>{item.replace(/^[-\d]+\.\s*|\*\*([^*]+)\*\*/g, (match, p1) => p1 || '').replace(/^- /, '')}</li>
                      ))}
                    </ListTag>
                  );
                }
                return <p key={index} dangerouslySetInnerHTML={{ 
                  __html: paragraph
                    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
                    .replace(/\*([^*]+)\*/g, '<em>$1</em>')
                }} />;
              })}
            </div>

            <div className="mt-12 pt-8 border-t border-white/10">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm text-gray-400 flex items-center gap-2">
                  <Tag className="h-4 w-4" />
                  Tags:
                </span>
                {['Chiptuning', 'ECU', article.category, 'Performance'].map((tag) => (
                  <span
                    key={tag}
                    className="px-3 py-1 bg-white/5 border border-white/10 rounded-full text-xs text-gray-300 hover:border-primary/30 hover:text-primary transition-colors cursor-pointer"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        <section className="relative py-16 bg-gray-900/50">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl font-bold text-white mb-8">Related Articles</h2>
            
            <div className="grid sm:grid-cols-3 gap-6">
              {relatedArticles.filter(a => a.id !== articleId).slice(0, 3).map((related) => (
                <Link
                  key={related.id}
                  href={`/news/${related.id}`}
                  className="group p-5 bg-gradient-to-br from-white/5 to-white/[0.02] border border-white/10 rounded-xl hover:border-primary/30 transition-all"
                  data-testid={`related-article-${related.id}`}
                >
                  <span className="text-xs text-primary font-medium">{related.category}</span>
                  <h3 className="text-white font-medium mt-2 group-hover:text-primary transition-colors line-clamp-2">
                    {related.title}
                  </h3>
                  <span className="flex items-center gap-1 text-sm text-gray-400 mt-3 group-hover:text-primary transition-colors">
                    Read more <ChevronRight className="h-4 w-4" />
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        <section className="relative py-16 overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-primary/10 via-amber-500/5 to-primary/10" />
          
          <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h2 className="text-2xl sm:text-3xl font-bold text-white mb-4">
              Ready to Get Started?
            </h2>
            <p className="text-gray-400 mb-8 max-w-xl mx-auto">
              Join over 25,000 professional tuners worldwide. Create your account and start ordering premium tuning files today.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/auth?register=true" asChild>
                <LandingButton variant="primary" glow data-testid="button-signup-article">
                  Buy tuning files
                </LandingButton>
              </Link>
              <Link href="/news" asChild>
                <LandingButton variant="secondary" data-testid="button-back-news">
                  More Articles
                </LandingButton>
              </Link>
            </div>
          </div>
        </section>
      </article>
    </LandingLayout>
  );
}
