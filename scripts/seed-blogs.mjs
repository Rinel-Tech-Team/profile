import { createClient } from "@supabase/supabase-js";
import { readFileSync } from "fs";

// Parse .env.local manually
function loadEnv() {
  try {
    const content = readFileSync(".env.local", "utf8");
    const env = {};
    content.split("\n").forEach((line) => {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) return;
      const equalsIdx = trimmed.indexOf("=");
      if (equalsIdx !== -1) {
        const key = trimmed.slice(0, equalsIdx).trim();
        let value = trimmed.slice(equalsIdx + 1).trim();
        if (value.startsWith('"') && value.endsWith('"')) {
          value = value.slice(1, -1);
        }
        env[key] = value;
      }
    });
    return env;
  } catch (e) {
    return process.env;
  }
}

const envConfig = loadEnv();
const supabaseUrl = envConfig.NEXT_PUBLIC_SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = envConfig.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.error("Error: Supabase environment variables missing.");
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseAnonKey);

const sampleBlogs = [
  {
    title: "Optimizing React Performance for Large Scale B2B Applications",
    slug: "optimizing-react-performance-for-large-scale-b2b-applications",
    excerpt: "Learn the core strategies we use at Rinel Tech to ensure dashboards and data-heavy web applications remain responsive, smooth, and memory-efficient.",
    category_slug: "web-development",
    author_name: "Daniel Rinel",
    status: "published",
    seo_title: "Optimizing React Performance for Large Scale B2B Applications | Rinel Tech",
    seo_description: "Strategies and best practices for optimizing React applications in data-intensive B2B environments.",
    content: `
<h2>Introduction</h2>
<p>Building high-performance B2B applications with React requires careful consideration of render cycles, state management, and asset loading. In data-heavy dashboards, unnecessary re-renders can quickly lead to laggy user experiences.</p>

<h2>1. Component Memoization & Selector Fine-Tuning</h2>
<p>Utilizing <code>useMemo</code> and <code>useCallback</code> strategically prevents expensive recalculations and child component re-renders. Avoid passing inline object literals or anonymous functions as props to heavy components.</p>

<h2>2. Virtualization for Large Datasets</h2>
<p>When rendering tables or lists with hundreds of rows, rendering every DOM node creates severe performance bottlenecks. Windowing libraries ensure only visible items are rendered.</p>

<h2>3. Code Splitting and Lazy Loading</h2>
<p>Reduce initial bundle size by splitting routes and modal dialogs using dynamic imports. This dramatically improves First Contentful Paint (FCP) and Time to Interactive (TTI).</p>

<h2>Conclusion</h2>
<p>Performance optimization is an ongoing process. By continuously auditing application bottlenecks, Rinel Tech ensures enterprise applications remain fast and reliable.</p>
    `
  },
  {
    title: "Legacy System Modernization for a Major Logistics Firm",
    slug: "legacy-system-modernization-for-a-major-logistics-firm",
    excerpt: "A detailed breakdown of how we migrated a decade-old monolithic architecture to a robust, scalable microservices cloud infrastructure with zero downtime.",
    category_slug: "case-study",
    author_name: "Rinel Tech Team",
    status: "published",
    seo_title: "Legacy System Modernization Case Study | Rinel Tech Nusantara",
    seo_description: "Case study on migrating a monolithic logistics software to cloud microservices with zero downtime.",
    content: `
<h2>The Challenge</h2>
<p>Our client, a leading national logistics and supply chain enterprise, was hindered by a 10-year-old monolithic application. Peak season traffic spikes caused frequent server timeouts and database deadlocks.</p>

<h2>The Solution</h2>
<p>Rinel Tech designed a gradual Strangler Fig migration pattern to incrementally replace legacy endpoints with modern microservices deployed on Kubernetes.</p>

<h2>Key Architecture Highlights</h2>
<ul>
  <li><strong>Database Decoupling:</strong> Migrated from a single massive database to isolated Postgres databases per service.</li>
  <li><strong>Event-Driven Communication:</strong> Implemented asynchronous messaging for order processing and status updates.</li>
  <li><strong>API Gateway:</strong> Centralized authentication, rate limiting, and traffic routing.</li>
</ul>

<h2>Results & Business Impact</h2>
<p>System throughput increased by 300%, average API response times dropped from 1.2s to 45ms, and server operational costs were reduced by 40%.</p>
    `
  },
  {
    title: "Rinel Tech CEO Speaks at Asia Tech Summit 2024",
    slug: "rinel-tech-ceo-speaks-at-asia-tech-summit-2024",
    excerpt: "Key takeaways from our keynote presentation on the impact of AI-driven analytics on traditional enterprise software workflows in Southeast Asia.",
    category_slug: "company-updates",
    author_name: "Media Relations",
    status: "published",
    seo_title: "Rinel Tech CEO Speaks at Asia Tech Summit 2024 | News",
    seo_description: "Highlights from Rinel Tech CEO presentation on AI analytics in enterprise software.",
    content: `
<h2>Asia Tech Summit 2024 Keynote</h2>
<p>At Asia Tech Summit 2024, Rinel Tech shared insights on integrating generative AI and predictive analytics directly into core enterprise software systems.</p>

<h2>Key Takeaways</h2>
<blockquote>"Artificial Intelligence in enterprise software is no longer about replacing human workflows, but amplifying decision-making speed and accuracy at scale."</blockquote>

<p>The session showcased real-world implementations where natural language interfaces allowed business executives to query complex ERP databases effortlessly.</p>

<h2>Looking Ahead</h2>
<p>Rinel Tech continues to invest heavily in modern AI-assisted development tools and cloud-native solutions for clients across Southeast Asia.</p>
    `
  },
  {
    title: "Implementing Zero Trust Architecture in Hybrid Cloud",
    slug: "implementing-zero-trust-architecture-in-hybrid-cloud",
    excerpt: "Why perimeter defense is no longer enough and how to build a robust security model that protects sensitive enterprise data in a distributed environment.",
    category_slug: "cloud-devops",
    author_name: "DevOps Engineering Team",
    status: "published",
    seo_title: "Implementing Zero Trust Architecture in Hybrid Cloud | Rinel Tech",
    seo_description: "Guide to implementing Zero Trust security principles in hybrid cloud enterprise environments.",
    content: `
<h2>What is Zero Trust Security?</h2>
<p>Zero Trust operates on the principle of <em>"Never Trust, Always Verify"</em>. Every access request—regardless of whether it originates inside or outside the network perimeter—must be authenticated and authorized.</p>

<h2>Core Pillars of Zero Trust Implementation</h2>
<ol>
  <li><strong>Identity & Access Management (IAM):</strong> Enforce strict RBAC and Multi-Factor Authentication (MFA).</li>
  <li><strong>Micro-segmentation:</strong> Restrict lateral network movement by isolating workloads in dedicated virtual subnets.</li>
  <li><strong>Continuous Monitoring & Audit Logs:</strong> Track every API call and database query in real time.</li>
</ol>

<h2>Conclusion</h2>
<p>Adopting Zero Trust is a journey that drastically minimizes attack surfaces and safeguards sensitive corporate assets in hybrid cloud environments.</p>
    `
  },
  {
    title: "Building Scalable Cross-Platform Mobile Apps with Flutter and Node.js",
    slug: "building-scalable-cross-platform-mobile-apps-with-flutter-and-nodejs",
    excerpt: "Best practices for structuring Flutter mobile applications paired with high-concurrency Node.js microservices for seamless cross-platform performance.",
    category_slug: "mobile-development",
    author_name: "Mobile Dev Team",
    status: "published",
    seo_title: "Building Scalable Flutter & Node.js Mobile Apps | Rinel Tech",
    seo_description: "Best practices for cross-platform Flutter development paired with Node.js microservices.",
    content: `
<h2>Why Flutter and Node.js?</h2>
<p>Combining Flutter's expressive UI engine with Node.js's non-blocking I/O backend provides an ideal stack for delivering high-performance cross-platform mobile applications rapidly.</p>

<h2>Key Architecture Practices</h2>
<ul>
  <li><strong>Clean Architecture & BLoC:</strong> Keep business logic strictly separated from UI widgets for maintainability and automated unit testing.</li>
  <li><strong>Offline First Caching:</strong> Use SQLite or Hive for local data storage to allow seamless offline UX.</li>
  <li><strong>WebSocket Real-time Sync:</strong> Pair Node.js WebSockets for instant push notifications and status synchronization.</li>
</ul>

<h2>Conclusion</h2>
<p>By enforcing clear architectural boundaries, Flutter and Node.js empower developers to ship feature-rich mobile apps across iOS and Android with single codebase efficiency.</p>
    `
  }
];

async function seed() {
  console.log("🚀 Starting Blog Seeding Process...");

  // 1. Fetch Categories from database
  const { data: categories, error: catErr } = await supabase.from("blog_categories").select("*");
  if (catErr) {
    console.error("Failed to fetch categories:", catErr);
    process.exit(1);
  }

  const categoryMap = new Map((categories || []).map((c) => [c.slug, c.id]));

  for (const blogData of sampleBlogs) {
    const { category_slug, ...postData } = blogData;
    const categoryId = categoryMap.get(category_slug);

    console.log(`Inserting: "${postData.title}"...`);

    // Insert post
    const { data: insertedPost, error: postErr } = await supabase
      .from("blog_posts")
      .upsert(
        {
          ...postData,
          publish_date: new Date().toISOString(),
          view_count: Math.floor(Math.random() * 50) + 15,
        },
        { onConflict: "slug" }
      )
      .select()
      .single();

    if (postErr) {
      console.error(`Failed to insert "${postData.title}":`, postErr);
      continue;
    }

    // Link category if categoryId exists
    if (categoryId && insertedPost) {
      await supabase.from("blog_post_categories").upsert({
        post_id: insertedPost.id,
        category_id: categoryId,
      });
    }

    console.log(`✅ Successfully seeded: "${postData.title}"`);
  }

  console.log("🎉 All 5 blogs successfully seeded!");
  process.exit(0);
}

seed();
