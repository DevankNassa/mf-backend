import prisma from '../db/prisma.js';

export default async function (fastify) {
  fastify.get('/:schemeCode', async (req) => {
    const code = Number(req.params.schemeCode);
    return prisma.navHistory.findMany({
      where: { schemeCode: code },
      orderBy: { date: 'asc' }
    });
  });

  fastify.get('/:schemeCode/latest', async (req) => {
    const code = Number(req.params.schemeCode);
    return prisma.latestNav.findUnique({ where: { schemeCode: code } });
  });
};
