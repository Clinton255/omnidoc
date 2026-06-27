import { ToolConfig } from "../types";

export const TOOLS: ToolConfig[] = [
  {
    slug: "merge-pdf",
    title: "Merge PDF",
    desc: "Combine multiple PDF documents into one unified file in seconds with custom page reordering.",
    iconName: "Files",
    category: "organize",
    popular: true,
    badge: "Popular",
    acceptedFiles: ".pdf",
    outputFormat: "PDF Document (.pdf)",
    actionButtonText: "Merge PDFs Now"
  },
  {
    slug: "split-pdf",
    title: "Split PDF",
    desc: "Extract specific page ranges or split a multi-page PDF into separate standalone PDF files.",
    iconName: "Scissors",
    category: "organize",
    acceptedFiles: ".pdf",
    outputFormat: "PDF ZIP Archive / Document (.pdf)",
    actionButtonText: "Split PDF"
  },
  {
    slug: "compress-pdf",
    title: "Compress PDF",
    desc: "Reduce file size drastically while preserving crisp visual quality for sharing and emailing.",
    iconName: "Minimize2",
    category: "optimize",
    popular: true,
    badge: "Best Saver",
    acceptedFiles: ".pdf",
    outputFormat: "Compressed PDF (.pdf)",
    actionButtonText: "Compress PDF"
  },
  {
    slug: "pdf-to-image",
    title: "PDF to Image",
    desc: "Render PDF document pages into high-resolution JPG or PNG images with instant preview.",
    iconName: "Image",
    category: "convert",
    acceptedFiles: ".pdf",
    outputFormat: "High-Res Image (.jpg / .png)",
    actionButtonText: "Convert to JPG"
  },
  {
    slug: "image-to-pdf",
    title: "Image to PDF",
    desc: "Transform JPG, PNG, or WEBP photos and scans into clean, standardized PDF documents.",
    iconName: "FileText",
    category: "convert",
    acceptedFiles: "image/*",
    outputFormat: "Standard PDF (.pdf)",
    actionButtonText: "Generate PDF"
  },
  {
    slug: "pdf-to-word",
    title: "PDF to Word (AI OCR)",
    desc: "Extract document text structure and convert PDFs into clean editable Word / Markdown files.",
    iconName: "FileEdit",
    category: "ai",
    popular: true,
    badge: "AI Powered",
    acceptedFiles: ".pdf",
    outputFormat: "Word Docx / Markdown (.md)",
    actionButtonText: "Convert with AI"
  },
  {
    slug: "word-to-pdf",
    title: "Word to PDF",
    desc: "Instant high-fidelity conversion from Microsoft Word documents to universally readable PDFs.",
    iconName: "ArrowRightLeft",
    category: "convert",
    acceptedFiles: ".docx,.doc,.txt,.md",
    outputFormat: "Portable Document (.pdf)",
    actionButtonText: "Convert to PDF"
  },
  {
    slug: "image-converter",
    title: "Image Format Converter",
    desc: "Fast browser-side batch conversion between PNG, JPG, WEBP, and BMP formats.",
    iconName: "RefreshCw",
    category: "convert",
    acceptedFiles: "image/*",
    outputFormat: "Selected Image Format",
    actionButtonText: "Convert Format"
  }
];

export const PRICING_PLANS = [
  {
    id: "free",
    name: "Free Starter",
    price: "$0",
    period: "forever",
    desc: "Perfect for casual quick document fixes.",
    features: [
      "3 Tool Tasks per Day",
      "Standard Processing Speed",
      "Files up to 15MB",
      "Basic Client-side Encryption",
      "Ad-supported Interface"
    ],
    buttonText: "Current Plan",
    current: true,
    highlight: false
  },
  {
    id: "pro",
    name: "Pro Unlimited",
    price: "$12",
    period: "per month",
    desc: "For freelancers, students, and busy professionals.",
    features: [
      "Unlimited Tasks Every Day",
      "Ultra-Fast Turbo Processing",
      "Files up to 250MB",
      "AI Smart OCR & Summarization",
      "Priority Cloud Rendering",
      "Zero Ads & Custom Watermarking"
    ],
    buttonText: "Upgrade to Pro",
    current: false,
    highlight: true
  },
  {
    id: "enterprise",
    name: "Team & API",
    price: "$49",
    period: "per month",
    desc: "For businesses needing bulk automated document workflows.",
    features: [
      "Everything in Pro Unlimited",
      "Up to 15 Team Members",
      "OmniDoc API Key Access",
      "Dedicated Account Manager",
      "SSO & Custom Domain SLA",
      "Audit Logs & Compliance Export"
    ],
    buttonText: "Contact Sales / Buy",
    current: false,
    highlight: false
  }
];

export const FAQ_ITEMS = [
  {
    q: "Are my uploaded PDF documents secure?",
    a: "Yes! Most tools like Merge, Split, Compress, and Image Converter operate 100% locally in your web browser using WebAssembly and HTML5 Canvas. Your sensitive files never leave your device unless you use our AI OCR Summarizer."
  },
  {
    q: "How does the 3 tasks per day free limit work?",
    a: "Every guest or free account gets 3 successful tool executions per calendar day (UTC). Once you reach 3 conversions, you can upgrade to Pro Unlimited for $12/mo to unlock unrestricted processing."
  },
  {
    q: "Can I cancel my Pro subscription at any time?",
    a: "Absolutely. You can manage your subscription directly from your User Dashboard Billing tab. Canceling reverts your account to the Free tier at the end of the current billing cycle."
  },
  {
    q: "What file sizes do you support?",
    a: "Free accounts can upload documents up to 15MB. Pro and Enterprise subscribers can upload massive documents up to 250MB with multi-threaded browser processing."
  }
];
