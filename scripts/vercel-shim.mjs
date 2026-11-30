// Bundle entry for api/index.mjs. tsc output keeps decorator metadata
// (esbuild alone drops it, which breaks Nest DI).
import entry from '../.vercel-tsc/vercel-entry.js';
export default entry.default ?? entry;
