export const TentGuideShopUrl = "https://nobi.ai/shop?utm_source=owned_guide&utm_medium=tent_decision&utm_campaign=tent_capacity_20261130";

/** Turn a shopper's own pad measurements into questions to verify on each tent listing. */
export function calculateTentFitBrief({ partySize, padWidths, gearInside, distanceMiles }) {
  const count = Number(partySize);
  const widths = String(padWidths).split(",").map(value => value.trim());
  const miles = Number(distanceMiles);
  const errors = {};

  if (!Number.isInteger(count) || count < 1 || count > 4) errors.partySize = "Choose 1 to 4 sleepers.";
  if (widths.some(value => !/^\d+(?:\.\d+)?$/.test(value)) || widths.some(value => Number(value) <= 0 || Number(value) > 60)) {
    errors.padWidths = "Enter each pad width in inches, separated by commas, up to 60 inches per pad.";
  } else if (!errors.partySize && widths.length !== count) {
    errors.padWidths = `Enter exactly ${count} pad width${count === 1 ? "" : "s"}.`;
  }
  if (gearInside !== "yes" && gearInside !== "no") errors.gearInside = "Choose where your gear will go.";
  if (String(distanceMiles).trim() === "" || !Number.isFinite(miles) || miles < 0 || miles > 100) {
    errors.distanceMiles = "Enter a walking distance from 0 to 100 miles.";
  }
  if (Object.keys(errors).length) return { errors };

  const combinedWidth = widths.reduce((total, width) => total + Number(width), 0);
  const brief = [
    `${count} sleeper${count === 1 ? "" : "s"}; pads ${widths.join(" + ")} inches (${combinedWidth} inches combined).`,
    `Gear: ${gearInside === "yes" ? "inside the sleeping area" : "outside the sleeping area or in a vestibule"}.`,
    `Walking distance: ${miles} mile${miles === 1 ? "" : "s"}.`,
    `Check the usable floor width at the pad positions, the floor length and taper, and the exact variant's packed weight. ${gearInside === "yes" ? "Allow additional floor room for gear." : "Check vestibule dimensions and protection if gear will be kept there."}`,
  ].join("\n");

  return { errors: {}, combinedWidth, brief };
}
