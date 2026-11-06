export interface NewsArticle {
  id: string;
  title: string;
  description: string;
  content: string;
  category: 'Tech' | 'Business' | 'Sports' | 'Health' | 'General';
  source: string;
  imageUrl: string;
  publishedAt: string;
  timeAgo: string;
  isBreaking?: boolean;
  isTrending?: boolean;
  likes: number;
}

export const CATEGORIES = ['All', 'Tech', 'Business', 'Sports', 'Health'] as const;
export type NewsCategory = typeof CATEGORIES[number];

export const MOCK_NEWS_ARTICLES: NewsArticle[] = [
  {
    id: '1',
    title: 'ISRO successfully launches next-gen satellite for enhanced Earth observation',
    description: 'The Indian Space Research Organisation (ISRO) has successfully launched its latest earth observation satellite.',
    content: 'The Indian Space Research Organisation (ISRO) has successfully launched its latest earth observation satellite, marking a significant step forward in the country\'s space and environmental monitoring capabilities.\n\nThe satellite is expected to provide higher resolution imagery, improved data accuracy, and enhanced capabilities for disaster management, agriculture, and urban planning.\n\nWith multiple advanced sensors and high-speed downlink telemetry, mission control confirms all systems are operating nominally in sun-synchronous orbit.',
    category: 'Tech',
    source: 'ISRO News',
    imageUrl: 'https://images.unsplash.com/photo-1517976487515-5925a073f910?w=800&q=80',
    publishedAt: '2026-10-14T10:00:00Z',
    timeAgo: '2h ago',
    isBreaking: true,
    likes: 1240,
  },
  {
    id: '2',
    title: 'Apple introduces M4 chips with major performance boosts',
    description: 'The new M4 chips bring significant improvements in AI processing, power efficiency, and graphics performance.',
    content: 'Apple has officially introduced its groundbreaking M4 family of processors built upon 3nm architecture. Delivering up to 4x faster neural processing speeds, new thermal efficiency curves, and industry-leading GPU ray tracing.\n\nHardware reviewers and developers alike praise the ultra-low latency memory fabric and next-generation power profiles that set a new benchmark for mobile workstation computing.',
    category: 'Tech',
    source: 'Tech Insider',
    imageUrl: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=800&q=80',
    publishedAt: '2026-10-14T09:00:00Z',
    timeAgo: '3h ago',
    isTrending: true,
    likes: 3120,
  },
  {
    id: '3',
    title: 'Apple unveils iPhone 16 with major AI upgrades',
    description: 'The next generation smartphone arrives with specialized hardware neural blocks and context-aware system intelligence.',
    content: 'Apple has unveiled the iPhone 16 lineup designed with deep on-device model acceleration. With advanced photo enhancement, automated audio scrubbing, and private cloud compute integration, the flagship device is built to redefine daily convenience.',
    category: 'Tech',
    source: 'Apple Newsroom',
    imageUrl: 'https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=800&q=80',
    publishedAt: '2026-10-14T08:00:00Z',
    timeAgo: '4h ago',
    likes: 890,
  },
  {
    id: '4',
    title: 'India clinches series with dominant win in final match',
    description: 'A stellar all-round display secured victory with record bowling figures and disciplined top-order batting.',
    content: 'In a thrilling finale witnessed by over 80,000 roaring fans in the stadium, the national cricket team exhibited sublime composure to seal the bilateral trophy.\n\nOutstanding seam bowling backed up by an unbeaten half-century stand guided the side to a comprehensive triumph with overs to spare.',
    category: 'Sports',
    source: 'Sports Desk',
    imageUrl: 'https://images.unsplash.com/photo-1531415074868-036b1c575351?w=800&q=80',
    publishedAt: '2026-10-14T07:00:00Z',
    timeAgo: '5h ago',
    likes: 4520,
  },
  {
    id: '5',
    title: 'Sensex rises 800 points as global markets rally',
    description: 'Equities climbed steadily powered by strong institutional buying across banking, energy, and IT sectors.',
    content: 'Domestic financial benchmarks surged sharply during Tuesday trade, lifted by buoyant international queues and encouraging quarterly corporate earnings data.\n\nForeign institutional inflows rebounded firmly, spurring broader participation across small and mid-cap indices.',
    category: 'Business',
    source: 'Market Wire',
    imageUrl: 'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=800&q=80',
    publishedAt: '2026-10-14T06:00:00Z',
    timeAgo: '6h ago',
    likes: 670,
  },
  {
    id: '6',
    title: 'New AI model shows human-level reasoning in complex tasks',
    description: 'Researchers announce multi-step deductive breakthrough that solves multi-disciplinary math and code problems.',
    content: 'Leading artificial intelligence labs have demonstrated an innovative reasoning framework capable of recursive chain validation. The system tackles advanced algorithmic challenges and scientific hypotheses with unprecedented precision.',
    category: 'Tech',
    source: 'AI Research Lab',
    imageUrl: 'https://images.unsplash.com/photo-1620712943543-bcc4688e7485?w=800&q=80',
    publishedAt: '2026-10-14T04:00:00Z',
    timeAgo: '8h ago',
    likes: 2150,
  },
  {
    id: '7',
    title: 'OpenAI releases new model with enhanced reasoning',
    description: 'The updated architecture focuses on self-reflection and verified factual synthesis.',
    content: 'Engineers highlight major gains across coding tasks, symbolic logic benchmarks, and system instruction following, reducing hallucinations by nearly 40%.',
    category: 'Tech',
    source: 'TechCrunch',
    imageUrl: 'https://images.unsplash.com/photo-1677442136019-21780ecad995?w=800&q=80',
    publishedAt: '2026-10-14T05:00:00Z',
    timeAgo: '5h ago',
    likes: 1980,
  },
  {
    id: '8',
    title: 'Google DeepMind\'s new AI model can understand videos',
    description: 'Unified multimodal systems now track temporal scene graphs across hours of continuous footage.',
    content: 'By integrating video attention blocks natively into the transformer backbone, researchers unlocked real-time video comprehension, semantic search, and predictive spatial modeling.',
    category: 'Tech',
    source: 'DeepMind Blog',
    imageUrl: 'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=800&q=80',
    publishedAt: '2026-10-14T05:30:00Z',
    timeAgo: '5h ago',
    likes: 3410,
  },
  {
    id: '9',
    title: 'Breakthrough in preventative cardiology boosts longevity',
    description: 'New clinical trials indicate personalized peptide therapies reduce arterial plaque accumulation.',
    content: 'Medical scientists celebrate promising multi-center trial results showing significant reductions in cardiovascular risk markers when pairing early biomarker testing with targeted lipid therapy.',
    category: 'Health',
    source: 'Health Journal',
    imageUrl: 'https://images.unsplash.com/photo-1505751172876-fa1923c5c528?w=800&q=80',
    publishedAt: '2026-10-14T03:00:00Z',
    timeAgo: '9h ago',
    likes: 950,
  }
];

