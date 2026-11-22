export type ExchangeRate = {
  base: "USD";
  target: "IDR";
  value: number;
  updatedAt: string;
  isFallback: boolean;
};

const dummyRate: ExchangeRate = {
  base: "USD",
  target: "IDR",
  value: 16250,
  updatedAt: new Intl.DateTimeFormat("id-ID", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date()),
  isFallback: true,
};

export async function fetchExchangeRate(): Promise<ExchangeRate> {
  try {
    await new Promise((resolve) => window.setTimeout(resolve, 450));

    return {
      ...dummyRate,
      updatedAt: new Intl.DateTimeFormat("id-ID", {
        dateStyle: "medium",
        timeStyle: "short",
      }).format(new Date()),
    };
  } catch {
    return dummyRate;
  }
}

export function formatIdr(value: number) {
  return new Intl.NumberFormat("id-ID", {
    maximumFractionDigits: 0,
  }).format(value);
}
