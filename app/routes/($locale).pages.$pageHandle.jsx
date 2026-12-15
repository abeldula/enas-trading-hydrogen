import {json} from '@shopify/remix-oxygen';
import {useLoaderData} from '@remix-run/react';
import {useState} from 'react';
import invariant from 'tiny-invariant';
import {getSeoMeta} from '@shopify/hydrogen';

import {PageHeader, Heading, Section, Text} from '~/components/Text';
import {routeHeaders} from '~/data/cache';
import {seoPayload} from '~/lib/seo.server';

export const headers = routeHeaders;

// ============================================================================
// DATA DESK: INSIGHTS & DAILY PUBLICATIONS
// ============================================================================
const INSIGHTS_POSTS = [
  {
    id: 'post-1',
    title: 'Global Supply Chain Trends in EV Motors & Components',
    date: 'July 19, 2026',
    excerpt: 'An look at cross-border logistics shifts, pricing forecasts, and emerging sourcing markets for high-efficiency electric motors this quarter.',
    videoUrl: '/supply-chain-video.mp4', 
    category: 'EV Motors',
    fullContent: `The global market for electric vehicle (EV) synchronous motors is undergoing an unprecedented structural transition. Our latest research indicates that manufacturing hubs across East Asia are accelerating output, yet cross-border maritime bottlenecks continue to add variability to lead times.`
  },
  {
    id: 'post-2',
    title: 'The Future of Strategic Consulting for Cross-Border E-Commerce',
    date: 'July 15, 2026',
    excerpt: 'Leveraging Fortune 500 methodologies to optimize international distribution networks, mitigate tariff exposure, and scale global consumer operations.',
    videoUrl: '', 
    category: 'Consulting Services',
    fullContent: `Scaling an independent e-commerce framework past regional boundaries demands a precise structural framework. Applying enterprise-level consulting methodologies allows mid-market operators to systematically uncover logistics leakage and optimize capital efficiency.`
  }
];

const POSTS_PER_PAGE = 2;

/**
 * @param {LoaderFunctionArgs}
 */
export async function loader({request, params, context}) {
  invariant(params.pageHandle, 'Missing page handle');
  const handle = params.pageHandle.toLowerCase();

  // Route interception table to bypass Shopify API for customized dashboard pages
  const staticHandles = ['insights', 'consulting-services', 'about-us', 'our-services', 'contact-us'];
  
  if (staticHandles.includes(handle)) {
    const titles = {
      'insights': 'Corporate Insights & Trends',
      'consulting-services': 'B2B Business Consulting & Global Advisory',
      'about-us': 'About Our Enterprise',
      'our-services': 'Our Core Operational Services',
      'contact-us': 'Establish Global Communication'
    };
    const mockPage = { title: titles[handle], body: '' };
    const seo = seoPayload.page({page: mockPage, url: request.url});
    return json({page: mockPage, seo, pageType: handle});
  }

  // Fallback database lookup for regular Shopify pages
  const {page} = await context.storefront.query(PAGE_QUERY, {
    variables: {
      handle: params.pageHandle,
      language: context.storefront.i18n.language,
    },
  });

  if (!page) {
    throw new Response(null, {status: 404});
  }

  const seo = seoPayload.page({page, url: request.url});
  return json({page, seo, pageType: 'shopify-default'});
}

/**
 * @param {Class<loader>>}
 */
export const meta = ({matches}) => {
  return getSeoMeta(...matches.map((match) => match.data.seo));
};

export default function Page() {
  const {page, pageType} = useLoaderData();
  const [expandedPosts, setExpandedPosts] = useState({});
  const [currentPage, setCurrentPage] = useState(1);

  // --------------------------------------------------------------------------
  // INTERACTIVE BOARD 1: INSIGHTS & BLOG EDITOR
  // --------------------------------------------------------------------------
  if (pageType === 'insights') {
    const totalPages = Math.ceil(INSIGHTS_POSTS.length / POSTS_PER_PAGE);
    const indexOfLastPost = currentPage * POSTS_PER_PAGE;
    const indexOfFirstPost = indexOfLastPost - POSTS_PER_PAGE;
    const currentPosts = INSIGHTS_POSTS.slice(indexOfFirstPost, indexOfLastPost);

    return (
      <Section className="py-12 px-6 md:px-8 lg:px-12 max-w-7xl mx-auto">
        <div className="border-b border-primary/10 pb-8 mb-12">
          <Heading as="h1" size="display" className="font-bold mb-4">{page.title}</Heading>
          <Text as="p" size="lead" className="opacity-70 max-w-3xl">
            Your daily source for global market analysis, trade strategies, and technological innovations.
          </Text>
        </div>
        <div className="grid grid-cols-1 gap-16">
          {currentPosts.map((post) => (
            <article key={post.id} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start border-b border-primary/5 pb-12">
              <div className="lg:col-span-7 space-y-4">
                <Text className="text-xs font-semibold text-primary/60 uppercase">{post.category} • {post.date}</Text>
                <Heading as="h2" size="lead" className="font-bold text-2xl">{post.title}</Heading>
                <Text as="p" size="copy" className="opacity-80">{post.excerpt}</Text>
                <div className={`overflow-hidden transition-all duration-300 ${expandedPosts[post.id] ? 'max-h-[1000px] pt-4' : 'max-h-0'}`}>
                  <div className="bg-primary/5 rounded-lg p-5 border border-primary/5 text-sm whitespace-pre-line">{post.fullContent}</div>
                </div>
                <div className="pt-2">
                  <button onClick={() => setExpandedPosts(prev => ({...prev, [post.id]: !prev[post.id]}))} className="text-sm font-bold border-b-2 border-primary pb-0.5">
                    {expandedPosts[post.id] ? 'Collapse Analysis ↑' : 'Read Full Insight →'}
                  </button>
                </div>
              </div>
              <div className="lg:col-span-5 w-full">
                {post.videoUrl && (
                  <div className="relative w-full aspect-video rounded-lg overflow-hidden shadow-lg border border-primary/10">
                    <video className="w-full h-full object-cover" src={post.videoUrl} controls preload="metadata" playsInline />
                  </div>
                )}
              </div>
            </article>
          ))}
        </div>
      </Section>
    );
  }

  // --------------------------------------------------------------------------
  // INTERACTIVE BOARD 2: CONSULTING SERVICES
  // --------------------------------------------------------------------------
  if (pageType === 'consulting-services') {
    return (
      <Section className="py-12 px-6 md:px-8 lg:px-12 max-w-5xl mx-auto space-y-12">
        <div className="border-b border-primary/10 pb-6">
          <Heading as="h1" size="display" className="font-bold">{page.title}</Heading>
          <Text size="lead" className="opacity-70 mt-4">Elevating corporate operational efficiency across cross-border markets through actionable management architectures.</Text>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="p-6 bg-primary/5 rounded-lg border border-primary/5 space-y-3">
            <Heading as="h3" className="font-bold text-xl">Cross-Border E-Commerce Advisory</Heading>
            <Text className="opacity-80">Full audit roadmaps covering supply-chain infrastructure, global logistics management, and digital optimization nodes.</Text>
          </div>
          <div className="p-6 bg-primary/5 rounded-lg border border-primary/5 space-y-3">
            <Heading as="h3" className="font-bold text-xl">Supply Resiliency & Sourcing</Heading>
            <Text className="opacity-80">Strategic alignment framework matching global enterprise demands with reliable manufacturer ecosystems in component fields.</Text>
          </div>
        </div>
      </Section>
    );
  }

  // --------------------------------------------------------------------------
  // INTERACTIVE BOARD 3: ABOUT US
  // --------------------------------------------------------------------------
  if (pageType === 'about-us') {
    return (
      <Section className="py-12 px-6 md:px-8 lg:px-12 max-w-4xl mx-auto space-y-8">
        <Heading as="h1" size="display" className="font-bold border-b border-primary/10 pb-6">{page.title}</Heading>
        <div className="prose dark:prose-invert text-base leading-relaxed space-y-6 opacity-90">
          <p className="text-lg font-medium">We sit at the strategic intersection of industrial trade supply channels and cross-border commercial acceleration.</p>
          <p>Founded on principles of extreme operational precision and analytical business consulting, our group bridges production ecosystems with modern corporate requirements.</p>
        </div>
      </Section>
    );
  }

  // --------------------------------------------------------------------------
  // INTERACTIVE BOARD 4: OUR SERVICES
  // --------------------------------------------------------------------------
  if (pageType === 'our-services') {
    return (
      <Section className="py-12 px-6 md:px-8 lg:px-12 max-w-5xl mx-auto space-y-8">
        <Heading as="h1" size="display" className="font-bold border-b border-primary/10 pb-6">{page.title}</Heading>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {['Global Sourcing Solutions', 'Strategic Management Consulting', 'Digital Commerce Systems'].map((service, idx) => (
            <div key={idx} className="p-6 border border-primary/10 rounded-lg space-y-2">
              <Heading as="h4" className="font-bold text-lg">{service}</Heading>
              <Text className="opacity-70 text-sm">Targeted execution designed to protect corporate operating margins and scale international deployment paths.</Text>
            </div>
          ))}
        </div>
      </Section>
    );
  }

  // --------------------------------------------------------------------------
  // INTERACTIVE BOARD 5: CONTACT US
  // --------------------------------------------------------------------------
  if (pageType === 'contact-us') {
    return (
      <Section className="py-12 px-6 md:px-8 lg:px-12 max-w-xl mx-auto space-y-8">
        <div className="text-center space-y-3">
          <Heading as="h1" size="display" className="font-bold">{page.title}</Heading>
          <Text className="opacity-70">Reach our global advisory board desk for alliance inquiries and consulting appointments.</Text>
        </div>
        <form className="space-y-4 bg-primary/5 p-8 rounded-xl border border-primary/5" onSubmit={(e) => e.preventDefault()}>
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider mb-2 opacity-70">Corporate Entity Name</label>
            <input type="text" className="w-full bg-contrast border border-primary/10 rounded-md p-3 text-sm focus:outline-none focus:border-primary/40" placeholder="Company Ltd." />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider mb-2 opacity-70">Email Communication Desk</label>
            <input type="email" className="w-full bg-contrast border border-primary/10 rounded-md p-3 text-sm focus:outline-none focus:border-primary/40" placeholder="executive@company.com" />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider mb-2 opacity-70">Brief Engagement Memo</label>
            <textarea rows="4" className="w-full bg-contrast border border-primary/10 rounded-md p-3 text-sm focus:outline-none focus:border-primary/40" placeholder="Outline of scope..."></textarea>
          </div>
          <button type="submit" className="w-full bg-primary text-contrast font-bold text-sm p-3.5 rounded-md hover:opacity-90 transition-opacity">
            Submit Corporate Inquiry
          </button>
        </form>
      </Section>
    );
  }

  // Standard fallback
  return (
    <PageHeader heading={page.title}>
      <div dangerouslySetInnerHTML={{__html: page.body}} className="prose dark:prose-invert" />
    </PageHeader>
  );
}

const PAGE_QUERY = `#graphql
  query PageDetails($language: LanguageCode, $handle: String!)
  @inContext(language: $language) {
    page(handle: $handle) {
      id
      title
      body
      seo { description title }
    }
  }
`;