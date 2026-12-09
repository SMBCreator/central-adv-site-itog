import items from "../../../data/kktu.json";
import meta from "../../../data/kktu.meta.json";
import { groupSections, type KktuItem } from "./calc/kktu";
import type { ToolFaq } from "./registry";

export function getKktuData() {
  const list = items as KktuItem[];
  return { items: list, sections: groupSections(list), meta };
}

export const KKTU_FAQ: ToolFaq[] = [
  { q: "Что такое ККТУ?", a: "Классификатор категорий товаров и услуг, который используется при маркировке рекламы: код категории указывается при передаче данных о креативе в ЕРИР." },
  { q: "Чем ККТУ отличается от ОКВЭД?", a: "ОКВЭД описывает виды деятельности организации, ККТУ описывает объект рекламирования: товар или услугу в конкретном креативе." },
  { q: "Какой уровень кода указывать?", a: "Указывайте код 3-го уровня, например 17.3.4. Если подходящей категории нет, выбирают «Прочие товары и услуги» (30.15.1) с описанием объекта." },
];
