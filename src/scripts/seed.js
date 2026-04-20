import { navQueue } from '../queue/queue.js';

const schemes = [119528, 120503]; // sample

for (const code of schemes) {
  await navQueue.add('update', { schemeCode: code });
}
