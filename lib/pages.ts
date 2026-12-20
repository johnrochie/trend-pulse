import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';

export interface CmsPage {
  title: string;
  description?: string;
  slug?: string;
  content: string;
}

export function readCmsPage(slug: string, fallback: CmsPage): CmsPage {
  try {
    const filePath = path.join(process.cwd(), 'content', 'pages', `${slug}.md`);
    const fileContent = fs.readFileSync(filePath, 'utf8');
    const { data, content } = matter(fileContent);
    return {
      title: (data.title as string) || fallback.title,
      description: (data.description as string) || fallback.description,
      slug: (data.slug as string) || slug,
      content: content || fallback.content,
    };
  } catch {
    return fallback;
  }
}
