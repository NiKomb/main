import { dnsCase } from './dnsCase';
import { viCase } from './vseinstrumentiCase';

const { comparison, counts: { started, saved } } = dnsCase.test;

export const projectResults: Readonly<Partial<Record<string, string>>> = {
  'project-dns': `${saved} из ${started} сохранили сборку\n${comparison.opened} из ${comparison.withCatalog} открыли сравнение`,
  'project-vseinstrumenti': `${viCase.test.success} из ${viCase.test.runs} прошли успешно\n${viCase.test.critical} из ${viCase.test.runs} выбрали курьера без нужного подъёма`,
  'project-preview': '...',
};
