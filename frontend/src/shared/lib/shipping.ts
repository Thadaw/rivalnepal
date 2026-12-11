/** Delivery fees shown to shoppers; the backend re-validates totals at order time. */
export const SHIPPING_FEES = {
  valley: 100,
  outside: 200,
} as const;

export type DeliveryArea = keyof typeof SHIPPING_FEES;

export const DELIVERY_AREAS: {
  value: DeliveryArea;
  label: string;
  note: string;
}[] = [
  { value: "valley", label: "Damauli & Pokhara area", note: "Damauli, Pokhara, Tanahun, Kaski" },
  { value: "outside", label: "Outside the area", note: "Everywhere else in Nepal" },
];

export const deliveryFeeLabel = () => `Rs ${SHIPPING_FEES.valley} local · Rs ${SHIPPING_FEES.outside} outside`;
