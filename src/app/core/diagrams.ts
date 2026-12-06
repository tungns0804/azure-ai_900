/**
 * Chủ đề nào có hình minh hoạ nào. Tách khỏi components/diagram.ts để màn Học kiến thức
 * chỉ cần biết TÊN hình — phần vẽ (SVG) được tải lười bằng @defer khi cuộn tới.
 *
 * Which topic shows which diagram. Kept apart from the drawing code so it can be lazy-loaded.
 */

export type DiagramName =
  | 'timeline'
  | 'ai901-weights'
  | 'workload-input'
  | 'rai-six'
  | 'ml-types'
  | 'train-split'
  | 'confusion'
  | 'transformer'
  | 'cv-tasks'
  | 'search-pipeline'
  | 'text-analysis'
  | 'speech'
  | 'rag'
  | 'agent'
  | 'content-understanding'
  | 'plan-gantt'
  | 'foundry-lab'
  | 'exam-week';

export const TOPIC_DIAGRAMS: Record<string, DiagramName[]> = {
  /* d1 */
  'w-overview': ['workload-input'],
  'w-cv': ['cv-tasks'],
  'w-nlp': ['text-analysis'],
  'w-conversational': ['agent'],
  'w-doc': ['content-understanding'],
  'w-search': ['search-pipeline'],
  'rai-overview': ['rai-six'],
  /* d2 */
  'ml-techniques': ['ml-types'],
  'ml-regression': ['ml-types'],
  'ml-classification': ['ml-types'],
  'ml-clustering': ['ml-types'],
  'ml-train-validate': ['train-split'],
  'ml-evaluate': ['confusion'],
  'ml-transformer': ['transformer'],
  /* d3 */
  'cv-classification': ['cv-tasks'],
  'cv-object-detection': ['cv-tasks'],
  'cv-ocr': ['cv-tasks'],
  'cv-face': ['cv-tasks'],
  /* d4 */
  'nlp-keyphrase': ['text-analysis'],
  'nlp-entity': ['text-analysis'],
  'nlp-sentiment': ['text-analysis'],
  'nlp-language-detect': ['text-analysis'],
  'nlp-language-service': ['text-analysis'],
  'nlp-speech': ['speech'],
  'nlp-speech-service': ['speech'],
  /* d5 */
  'gen-models': ['transformer'],
  'gen-prompt': ['rag'],
  'gen-foundry': ['agent'],
};
