export type CarClass = 1 | 2 | 3;

export const CAR_CLASS_LABEL: Record<CarClass, string> = {
  1: "I класс · седаны, хэтчбеки",
  2: "II класс · кроссоверы, универсалы",
  3: "III класс · внедорожники, минивэны",
};

export interface PricedService {
  priceClass1: number;
  priceClass2: number;
  priceClass3: number;
}

export function priceForClass(
  service: PricedService,
  carClass: CarClass,
): number {
  switch (carClass) {
    case 1:
      return service.priceClass1;
    case 2:
      return service.priceClass2;
    case 3:
      return service.priceClass3;
  }
}

export function totalPrice(
  services: PricedService[],
  carClass: CarClass,
): number {
  return services.reduce((sum, s) => sum + priceForClass(s, carClass), 0);
}

const rub = new Intl.NumberFormat("ru-RU");
export const formatRub = (value: number) => `от ${rub.format(value)} ₽`;