import type { PersonBreakdown, PersonItemShare, ReceiptData } from "../types/receipt";
import { formatRupiah } from "./formatters";

export function calculateSplit(
  receipt: ReceiptData,
  participants: string[],
  payerName: string
): {
  breakdowns: PersonBreakdown[];
  effectiveTotal: number;
  itemsSubtotal: number;
} {
  const safeParticipants = participants.length > 0 ? participants : ["Aku"];
  const activePayer = safeParticipants.includes(payerName) ? payerName : safeParticipants[0];

  const itemsSubtotal = receipt.items.reduce((sum, item) => sum + item.total_price, 0);
  const effectiveTotal =
    receipt.total > 0
      ? receipt.total
      : Math.max(0, itemsSubtotal + receipt.tax + receipt.service_charge - receipt.discount);

  // Sum of item prices that actually have at least one assignee
  const assignedItemsTotal = receipt.items.reduce(
    (sum, item) => (item.assignedTo.length > 0 ? sum + item.total_price : sum),
    0
  );

  const rawByPerson = safeParticipants.map((name) => {
    const personItems: PersonItemShare[] = [];
    let personSubtotal = 0;

    for (const item of receipt.items) {
      if (item.assignedTo.includes(name) && item.assignedTo.length > 0) {
        const shareAmount = item.total_price / item.assignedTo.length;
        personSubtotal += shareAmount;
        personItems.push({
          itemId: item.id,
          name: item.name,
          qty: item.qty,
          fullPrice: item.total_price,
          sharedCount: item.assignedTo.length,
          shareAmount,
        });
      }
    }

    const ratio =
      assignedItemsTotal > 0 ? personSubtotal / assignedItemsTotal : 1 / safeParticipants.length;

    const taxShare = receipt.tax * ratio;
    const serviceShare = receipt.service_charge * ratio;
    const discountShare = receipt.discount * ratio;

    // If receipt.total differs slightly from itemsSubtotal + tax + service - discount,
    // distribute proportionally so every person's exactTotal sums up cleanly to effectiveTotal.
    const formulaTotal = assignedItemsTotal + receipt.tax + receipt.service_charge - receipt.discount;
    const rawExact = personSubtotal + taxShare + serviceShare - discountShare;
    const exactTotal =
      formulaTotal > 0 && effectiveTotal !== formulaTotal
        ? rawExact * (effectiveTotal / formulaTotal)
        : rawExact;

    const roundedNearest100 = Math.round(exactTotal / 100) * 100;

    return {
      name,
      isPayer: name === activePayer,
      items: personItems,
      itemsSubtotal: personSubtotal,
      taxShare,
      serviceShare,
      discountShare,
      exactTotal,
      roundedNearest100,
    };
  });

  const nonPayersSum = rawByPerson
    .filter((p) => !p.isPayer)
    .reduce((sum, p) => sum + p.roundedNearest100, 0);

  const breakdowns: PersonBreakdown[] = rawByPerson.map((p) => {
    if (!p.isPayer) {
      return {
        name: p.name,
        isPayer: false,
        items: p.items,
        itemsSubtotal: p.itemsSubtotal,
        taxShare: p.taxShare,
        serviceShare: p.serviceShare,
        discountShare: p.discountShare,
        exactTotal: p.exactTotal,
        roundedTotal: p.roundedNearest100,
        roundingAdjustment: p.roundedNearest100 - Math.round(p.exactTotal),
        finalAmount: p.roundedNearest100,
      };
    }

    const payerFinal = effectiveTotal - nonPayersSum;
    return {
      name: p.name,
      isPayer: true,
      items: p.items,
      itemsSubtotal: p.itemsSubtotal,
      taxShare: p.taxShare,
      serviceShare: p.serviceShare,
      discountShare: p.discountShare,
      exactTotal: p.exactTotal,
      roundedTotal: p.roundedNearest100,
      roundingAdjustment: payerFinal - Math.round(p.exactTotal),
      finalAmount: payerFinal,
    };
  });

  return {
    breakdowns,
    effectiveTotal,
    itemsSubtotal,
  };
}

export function buildShareMessage(
  receipt: ReceiptData,
  breakdowns: PersonBreakdown[],
  total: number,
  payerName: string
): string {
  const merchant = receipt.merchant.trim() || "Restoran";
  const date = receipt.date.trim() || "-";

  const lines: string[] = [
    `E-tungan ${merchant} - ${date}`,
    "",
    ...breakdowns.map((person) => `${person.name}: ${formatRupiah(person.finalAmount)}`),
    "",
    `Total: ${formatRupiah(total)}`,
    `Transfer ke: ${payerName}`,
  ];

  return lines.join("\n");
}
