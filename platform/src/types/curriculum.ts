export type ScreenKind =
  | 'orientation'
  | 'teaching'
  | 'watch-out'
  | 'checkpoint'
  | 'quiz'
  | 'exercise'
  | 'cumulative'
  | 'recap'
  | 'glossary'
  | 'complete';

export type ContentBlock =
  | { type: 'heading'; level: 3 | 4 | 5 | 6; text: string; id: string }
  | { type: 'paragraph'; text: string }
  | { type: 'list'; ordered: boolean; items: string[] }
  | { type: 'code'; language: string; code: string; caption?: string }
  | { type: 'table'; headers: string[]; rows: string[][]; caption?: string }
  | {
      type: 'callout';
      variant: 'watch-out' | 'handles-well' | 'adds-cost' | 'different-approach' | 'forward-pointer' | 'disclaimer' | 'takeaway' | 'info';
      title: string;
      body: string[];
    }
  | {
      type: 'tabs';
      title?: string;
      tabs: { label: string; content: string[]; fields?: { key: string; value: string }[] }[];
    }
  | {
      type: 'flip-cards';
      title?: string;
      cards: { front: string; subtitle?: string; fields: { key: string; value: string }[] }[];
    }
  | {
      type: 'transcript';
      title: string;
      entries: { speaker: string; text: string; kind: 'user' | 'claude' | 'system' | 'action' | 'error' }[];
    }
  | {
      type: 'glossary-list';
      items: { term: string; definition: string }[];
    }
  | {
      type: 'divider';
    };

export interface CourseScreen {
  id: string;              // e.g. "m3-s02"
  moduleId: string;        // e.g. "m3"
  code: string;            // e.g. "S02" or "CERT"
  title: string;
  kind: ScreenKind;
  topicCluster: string;    // e.g. "Permission Modes & Human Gates"
  durationMin: number;
  wordCount: number;
  blocks: ContentBlock[];
  rawMarkdown: string;
  relatedLabIds: string[];
}

export interface TopicCluster {
  id: string;
  title: string;
  screenIds: string[];
}

export interface CourseModule {
  id: string;              // "m1" .. "m5"
  number: number;          // 1 .. 5
  shortLabel: string;      // "M1" .. "M5"
  title: string;
  subtitle: string;
  description: string;
  sourceFile: string;
  sourceUrl: string;
  totalMinutes: number;
  clusters: TopicCluster[];
  screens: CourseScreen[];
}

export interface GlossaryEntry {
  id: string;
  term: string;
  definition: string;
  moduleId: string;
  moduleTitle: string;
  screenId: string;
}

export interface ReferenceTableEntry {
  id: string;
  moduleId: string;
  moduleTitle: string;
  screenId: string;
  screenTitle: string;
  topicCluster: string;
  title: string;
  headers: string[];
  rows: string[][];
}

export interface CurriculumData {
  generatedAt: string;
  modules: CourseModule[];
  totalScreens: number;
  totalWords: number;
  totalTables: number;
}
