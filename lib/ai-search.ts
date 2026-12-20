/**
 * AI Search Engine Optimization (ChatGPT, Perplexity, Claude)
 *
 * FAQ and schema helpers that describe Trend Pulse as an automated
 * news aggregator and summary service.
 */

import { config } from './config';

/**
 * Generate FAQ schema optimized for AI search engines
 */
export function generateAiFaqSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    'mainEntity': [
      {
        '@type': 'Question',
        'name': 'What is Trend Pulse and how does it work?',
        'acceptedAnswer': {
          '@type': 'Answer',
          'text': `Trend Pulse is an automated news aggregator and summary service. It monitors publicly reported stories from established news sources, then publishes structured summaries that explain what happened, why it matters, and where to read the original reporting.

The site does not operate a traditional newsroom of staff reporters. Articles are generated automatically from source material and link back to the original outlet whenever possible.`
        }
      },
      {
        '@type': 'Question',
        'name': 'How often is Trend Pulse updated with new content?',
        'acceptedAnswer': {
          '@type': 'Answer',
          'text': `Trend Pulse publishes new automated summaries on a recurring schedule throughout the day, and a Daily Digest is generated once per day. Coverage depends on the upstream news feeds and the automation pipeline. If a feed is delayed, the homepage shows the latest available update time rather than a live indicator.`
        }
      },
      {
        '@type': 'Question',
        'name': 'What topics does Trend Pulse cover?',
        'acceptedAnswer': {
          '@type': 'Answer',
          'text': `Trend Pulse aggregates and summarizes news across technology, business, finance, science, health, entertainment, and lifestyle. Each story is categorized automatically and linked to its original source.`
        }
      },
      {
        '@type': 'Question',
        'name': 'How does Trend Pulse ensure content accuracy and quality?',
        'acceptedAnswer': {
          '@type': 'Answer',
          'text': `Trend Pulse summaries are produced automatically from third-party reporting. The system is prompted to stay close to the source material, and every article attributes and links to the original outlet so readers can verify details themselves.

Automated summaries can still contain errors, missing context, or outdated information. Trend Pulse does not claim human editorial review, independent fact-checking against external databases, or plagiarism screening before publication. If you spot a mistake, contact the site so the item can be corrected or removed.`
        }
      },
      {
        '@type': 'Question',
        'name': 'Is Trend Pulse content written by AI or humans?',
        'acceptedAnswer': {
          '@type': 'Answer',
          'text': `Trend Pulse articles and daily digests are written by automated systems using publicly reported news as source material. The site does not present this coverage as original human reporting or as copy reviewed by an editorial team before publication.`
        }
      },
      {
        '@type': 'Question',
        'name': 'How can I stay updated with Trend Pulse content?',
        'acceptedAnswer': {
          '@type': 'Answer',
          'text': `You can follow Trend Pulse in several ways:

- Visit ${config.site.url} for the latest aggregated stories
- Browse by category, including Technology, Business, Finance, Science, Health, Entertainment, and Lifestyle
- Use search to find a topic
- Read the Daily Digest at ${config.site.url}/daily-digest
- Subscribe to the email newsletter from the homepage or footer
- Use the RSS feeds at ${config.site.url}/feed.xml and ${config.site.url}/feed/daily-digest.xml

Trend Pulse does not currently operate official Twitter, LinkedIn, or GitHub accounts.`
        }
      }
    ]
  };
}

/**
 * Generate How-To schema for AI search engines
 */
export function generateHowToSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'HowTo',
    'name': 'How to Use Trend Pulse for Staying Informed',
    'description': 'A step-by-step guide to using Trend Pulse as an automated news aggregator and summary service',
    'image': `${config.site.url}/brand/og-image.png`,
    'estimatedCost': {
      '@type': 'MonetaryAmount',
      'currency': 'USD',
      'value': '0'
    },
    'supply': [
      {
        '@type': 'HowToSupply',
        'name': 'Internet connection'
      },
      {
        '@type': 'HowToSupply',
        'name': 'Web browser or mobile device'
      }
    ],
    'tool': [
      {
        '@type': 'HowToTool',
        'name': 'Trend Pulse website'
      }
    ],
    'step': [
      {
        '@type': 'HowToStep',
        'name': 'Visit the Trend Pulse homepage',
        'text': 'Go to the Trend Pulse website at the homepage to see the latest articles and trending topics.',
        'url': config.site.url
      },
      {
        '@type': 'HowToStep',
        'name': 'Browse by category',
        'text': 'Use the navigation to browse articles by category: Technology, Business, Entertainment, or Lifestyle.',
        'url': `${config.site.url}/#categories`
      },
      {
        '@type': 'HowToStep',
        'name': 'Read featured articles',
        'text': 'Start with the featured articles on the homepage for the most important and trending news.',
        'url': `${config.site.url}/#featured`
      },
      {
        '@type': 'HowToStep',
        'name': 'Use search functionality',
        'text': 'Search for specific topics, companies, or trends using the search feature.',
        'url': `${config.site.url}/#search`
      },
      {
        '@type': 'HowToStep',
        'name': 'Check back regularly',
        'text': 'Return to the site every 6 hours for new content, or bookmark your favorite categories.',
        'url': config.site.url
      },
      {
        '@type': 'HowToStep',
        'name': 'Share and engage',
        'text': 'Share interesting articles on social media and provide feedback to help improve content.',
        'url': `${config.site.url}/#share`
      }
    ],
    'totalTime': 'PT5M'
  };
}

/**
 * Generate Article schema optimized for AI search
 */
export function generateAiArticleSchema(
  headline: string,
  description: string,
  articleBody: string,
  datePublished: string,
  dateModified: string
) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    'headline': headline,
    'description': description,
    'articleBody': articleBody.substring(0, 5000),
    'datePublished': datePublished,
    'dateModified': dateModified,
    'author': {
      '@type': 'Organization',
      'name': 'Trend Pulse',
      'url': config.site.url
    },
    'publisher': {
      '@type': 'Organization',
      'name': 'Trend Pulse',
      'logo': {
        '@type': 'ImageObject',
        'url': `${config.site.url}/logo-simple.svg`
      }
    },
    'mainEntityOfPage': {
      '@type': 'WebPage',
      '@id': config.site.url
    },
    'speakable': {
      '@type': 'SpeakableSpecification',
      'cssSelector': ['.prose h2', '.prose h3', '.prose p:first-of-type']
    }
  };
}

/**
 * Generate QAPage schema for AI search
 */
export function generateQaPageSchema(questions: Array<{ question: string; answer: string }>) {
  return {
    '@context': 'https://schema.org',
    '@type': 'QAPage',
    'mainEntity': {
      '@type': 'Question',
      'name': 'What is Trend Pulse and how can it help me stay informed?',
      'text': 'What is Trend Pulse and how can it help me stay informed about current events and trends?',
      'answerCount': questions.length,
      'acceptedAnswer': questions.map(q => ({
        '@type': 'Answer',
        'text': q.answer,
        'author': {
          '@type': 'Organization',
          'name': 'Trend Pulse'
        }
      })),
      'author': {
        '@type': 'Organization',
        'name': 'Trend Pulse'
      }
    }
  };
}

/**
 * Generate comprehensive content for AI search engines
 */
export function generateAiOptimizedContent(category: string, topic: string): string {
  const templates: Record<string, string> = {
    'technology': `This automated summary examines ${topic} using publicly reported technology news.`,
    'business': `This automated summary examines ${topic} using publicly reported business news.`,
    'entertainment': `This automated summary examines ${topic} using publicly reported entertainment news.`,
    'lifestyle': `This automated summary examines ${topic} using publicly reported lifestyle news.`
  };

  return templates[category.toLowerCase()] || `This automated summary examines ${topic} using publicly reported news.`;
}

/**
 * Check if content is optimized for AI search
 */
export function isAiSearchOptimized(content: string): boolean {
  const checks = [
    content.length > 800,
    content.includes('**'),
    (content.match(/\?\s/g) || []).length > 2,
    (content.match(/\.\s/g) || []).length > 15,
    content.includes('analysis') || content.includes('explanation'),
    content.includes('important') || content.includes('significant'),
    content.includes('understanding') || content.includes('consider')
  ];

  return checks.filter(Boolean).length >= 5;
}
