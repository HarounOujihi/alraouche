import type { Voucher } from "@/types/schema";

const base = {
  idOrg: "org-al-raouche",
  idEtb: "al-raouche",
  description: null,
  maxUsageCount: null,
  maxUsagePerClient: null,
  usedCount: 0,
  buyQuantity: null,
  getQuantity: null,
  getPercent: null,
  startDate: "2026-12-01T00:00:00.000Z",
  endDate: "2027-06-30T23:59:59.000Z",
  isActive: true,
  isAutoApply: false,
  idClient: null,
  idArticle: null,
} satisfies Partial<Voucher>;

export const vouchers: Voucher[] = [
  {
    ...base,
    id: "vch-raouche15",
    code: "RAOUCHE15",
    designation: "-15 % sur la commande",
    type: "PERCENTAGE",
    value: 15,
    minOrderAmount: null,
  },
  {
    ...base,
    id: "vch-bienvenue",
    code: "BIENVENUE",
    designation: "5 DT offerts dès 30 DT",
    type: "FIXED_AMOUNT",
    value: 5,
    minOrderAmount: 30,
  },
  {
    ...base,
    id: "vch-livraison",
    code: "LIVRAISON",
    designation: "Livraison offerte dès 40 DT",
    type: "FREE_SHIPPING",
    value: 0,
    minOrderAmount: 40,
  },
];
