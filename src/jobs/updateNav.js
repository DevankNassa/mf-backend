import { fetchNav } from '../services/mfapi.js';
import prisma from '../db/prisma.js';

export async function updateNav(schemeCode) {
  const data = await fetchNav(schemeCode);

  for (const d of data) {
    const date = new Date(d.date.split('-').reverse().join('-'));

    await prisma.navHistory.upsert({
      where: {
        schemeCode_date: { schemeCode, date }
      },
      update: {},
      create: {
        schemeCode,
        date,
        nav: parseFloat(d.nav)
      }
    });

    await prisma.latestNav.upsert({
      where: { schemeCode },
      update: { date, nav: parseFloat(d.nav) },
      create: { schemeCode, date, nav: parseFloat(d.nav) }
    });
  }
}