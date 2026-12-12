
export type ContentCollection = 'posts' | 'projects' | 'pages';
export type EntryCardStyle = 'article' | 'showcase' | 'compact';
export type EntryListLayout = 'stack' | 'grid';
export type EntryGridColumns = 1 | 2 | 3;
export type HomeSectionConfig = {
  enabled: boolean;
  limit: number;
  featuredOnly?: boolean;
  title: string;
};

export const contentTypes = {
  posts: {
    collection: 'posts',
    path: '/posts/',
    icon: 'lucide:file-text',
    label: 'Beiträge',
    showMeta: true,
    cardStyle: 'article',
    listLayout: 'stack',
    gridColumns: 1,
    home: {
      enabled: true,
      limit: 5,
      title: 'Neueste Beiträge'
    }
  }
  /*projects: {
    collection: 'projects',
    path: '/projects/',
    icon: 'lucide:layers',
    label: 'Projekte',
    showMeta: true,
    cardStyle: 'showcase',
    listLayout: 'grid',
    gridColumns: 3,
    home: {
      enabled: true,
      limit: 3,
      featuredOnly: true,
      title: 'Ausgewählte Projekte'
    }
  }*/
} satisfies Record<string, {
  collection: ContentCollection;
  path: string;
  icon: string;
  label: string;
  showMeta: boolean;
  cardStyle: EntryCardStyle;
  listLayout: EntryListLayout;
  gridColumns: EntryGridColumns;
  home?: HomeSectionConfig;
}>;

export type ContentTypeId = keyof typeof contentTypes;
