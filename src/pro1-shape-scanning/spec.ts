import { pro1Part, type Pro1PartSpec } from '@/pro1';

/**
 * The grid version ("· ชุดเดิม") keeps the review's 40 items. The Pro 1 part
 * itself now points at the picture version (pro1-shape-field, 50 items).
 */
export const SPEC: Pro1PartSpec = { ...pro1Part('shape-scanning'), testId: 'pro1-shape-scanning', items: 40 };
